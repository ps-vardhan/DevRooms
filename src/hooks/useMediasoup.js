import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { Device } from "mediasoup-client";

export function useMediasoup({ roomId, userId }) {
  const [isConnected, setIsConnected] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  const [isCamOn, setIsCamOn] = useState(false);
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState([]);

  const socketRef = useRef(null);
  const deviceRef = useRef(null);
  const sendTransportRef = useRef(null);
  const recvTransportRef = useRef(null);
  const audioProducerRef = useRef(null);
  const videoProducerRef = useRef(null);
  const localStreamRef = useRef(null);

  const consumeProducer = useCallback(
    async ({ producerId, peerUserId, kind }) => {
      const socket = socketRef.current;
      const device = deviceRef.current;
      const recvTransport = recvTransportRef.current;
      if (!socket || !device || !recvTransport) return;

      const res = await new Promise((resolve) => {
        socket.emit(
          "sfu:consume",
          {
            roomId,
            transportId: recvTransport.id,
            producerId,
            rtpCapabilities: device.rtpCapabilities,
          },
          resolve
        );
      });
      if (res?.error) return;

      const consumer = await recvTransport.consume({
        id: res.id,
        producerId: res.producerId,
        kind: res.kind,
        rtpParameters: res.rtpParameters,
      });

      socket.emit("sfu:resumeConsumer", { consumerId: consumer.id });

      const stream = new MediaStream([consumer.track]);
      setRemoteStreams((prev) => [
        ...prev.filter((s) => s.producerId !== producerId),
        { producerId, peerUserId, kind: kind || res.kind, stream },
      ]);
    },
    [roomId]
  );

  useEffect(() => {
    if (!roomId) return;
    let cancelled = false;

    const socket = io(window.location.origin, { withCredentials: true });
    socketRef.current = socket;

    const init = async () => {
      try {
        socket.emit("sfu:joinRoom", { roomId, userId });

        const capRes = await new Promise((resolve) => {
          socket.emit("sfu:getRouterRtpCapabilities", { roomId }, resolve);
        });
        if (cancelled || capRes?.error) return;

        const device = new Device();
        await device.load({ routerRtpCapabilities: capRes.rtpCapabilities });
        deviceRef.current = device;

        const sendParams = await new Promise((resolve) => {
          socket.emit("sfu:createWebRtcTransport", { roomId }, resolve);
        });
        if (cancelled || sendParams?.error) return;

        const sendTransport = device.createSendTransport(sendParams);
        sendTransport.on("connect", ({ dtlsParameters }, cb, errback) => {
          socket.emit(
            "sfu:connectTransport",
            { transportId: sendTransport.id, dtlsParameters },
            (r) => (r?.error ? errback(new Error(r.error)) : cb())
          );
        });
        sendTransport.on("produce", ({ kind, rtpParameters, appData }, cb, errback) => {
          socket.emit(
            "sfu:produce",
            { roomId, transportId: sendTransport.id, kind, rtpParameters, appData },
            (r) => (r?.error ? errback(new Error(r.error)) : cb({ id: r.id }))
          );
        });
        sendTransportRef.current = sendTransport;

        const recvParams = await new Promise((resolve) => {
          socket.emit("sfu:createWebRtcTransport", { roomId }, resolve);
        });
        if (cancelled || recvParams?.error) return;

        const recvTransport = device.createRecvTransport(recvParams);
        recvTransport.on("connect", ({ dtlsParameters }, cb, errback) => {
          socket.emit(
            "sfu:connectTransport",
            { transportId: recvTransport.id, dtlsParameters },
            (r) => (r?.error ? errback(new Error(r.error)) : cb())
          );
        });
        recvTransportRef.current = recvTransport;

        setIsConnected(true);

        socket.emit("sfu:getProducers", { roomId }, (list = []) => {
          list.forEach((item) => consumeProducer(item));
        });
      } catch (err) {
        console.error("useMediasoup init error:", err);
      }
    };

    init();

    socket.on("sfu:newProducer", (item) => consumeProducer(item));
    socket.on("sfu:producerClosed", ({ producerId }) => {
      setRemoteStreams((prev) => prev.filter((s) => s.producerId !== producerId));
    });

    return () => {
      cancelled = true;
      audioProducerRef.current?.close();
      videoProducerRef.current?.close();
      sendTransportRef.current?.close();
      recvTransportRef.current?.close();
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      socket.disconnect();
      setIsConnected(false);
    };
  }, [roomId, userId, consumeProducer]);

  const toggleMic = useCallback(async () => {
    if (!sendTransportRef.current) return;
    if (isMicOn && audioProducerRef.current) {
      audioProducerRef.current.pause();
      setIsMicOn(false);
      return;
    }
    if (audioProducerRef.current) {
      audioProducerRef.current.resume();
      setIsMicOn(true);
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const track = stream.getAudioTracks()[0];
    audioProducerRef.current = await sendTransportRef.current.produce({ track });
    setIsMicOn(true);
  }, [isMicOn]);

  const toggleCam = useCallback(async () => {
    if (!sendTransportRef.current) return;
    if (isCamOn && videoProducerRef.current) {
      videoProducerRef.current.pause();
      setIsCamOn(false);
      return;
    }
    if (videoProducerRef.current) {
      videoProducerRef.current.resume();
      setIsCamOn(true);
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    localStreamRef.current = stream;
    setLocalStream(stream);
    const track = stream.getVideoTracks()[0];
    videoProducerRef.current = await sendTransportRef.current.produce({ track });
    setIsCamOn(true);
  }, [isCamOn]);

  return {
    isConnected,
    isMicOn,
    isCamOn,
    localStream,
    remoteStreams,
    toggleMic,
    toggleCam,
  };
}
