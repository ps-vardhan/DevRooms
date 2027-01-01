import mediasoup from "mediasoup";

let worker = null;
const routers = new Map();
const peers = new Map();

const mediaCodecs = [
  {
    kind: "audio",
    mimeType: "audio/opus",
    clockRate: 48000,
    channels: 2,
  },
  {
    kind: "video",
    mimeType: "video/VP8",
    clockRate: 90000,
    parameters: { "x-google-start-bitrate": 1000 },
  },
];

async function getWorker() {
  if (worker) return worker;
  worker = await mediasoup.createWorker({
    logLevel: "warn",
    rtcMinPort: 40000,
    rtcMaxPort: 40100,
  });
  worker.on("died", () => {
    console.error("Mediasoup worker died, exiting...");
    worker = null;
  });
  return worker;
}

async function getOrCreateRouter(roomId) {
  if (routers.has(roomId)) return routers.get(roomId);
  const w = await getWorker();
  const router = await w.createRouter({ mediaCodecs });
  routers.set(roomId, router);
  return router;
}

export function attachMediasoupSocket(io) {
  io.on("connection", (socket) => {
    peers.set(socket.id, {
      roomId: null,
      userId: null,
      transports: new Map(),
      producers: new Map(),
      consumers: new Map(),
    });

    socket.on("sfu:joinRoom", ({ roomId, userId }) => {
      const peer = peers.get(socket.id);
      if (!peer) return;
      peer.roomId = roomId;
      peer.userId = userId;
      socket.join(`sfu:${roomId}`);
    });

    socket.on("sfu:getRouterRtpCapabilities", async ({ roomId }, cb) => {
      try {
        const router = await getOrCreateRouter(roomId);
        cb({ rtpCapabilities: router.rtpCapabilities });
      } catch (err) {
        cb({ error: err.message });
      }
    });

    socket.on("sfu:createWebRtcTransport", async ({ roomId }, cb) => {
      try {
        const router = await getOrCreateRouter(roomId);
        const transport = await router.createWebRtcTransport({
          listenIps: [{ ip: "127.0.0.1", announcedIp: null }],
          enableUdp: true,
          enableTcp: true,
          preferUdp: true,
        });

        const peer = peers.get(socket.id);
        peer?.transports.set(transport.id, transport);

        cb({
          id: transport.id,
          iceParameters: transport.iceParameters,
          iceCandidates: transport.iceCandidates,
          dtlsParameters: transport.dtlsParameters,
        });
      } catch (err) {
        cb({ error: err.message });
      }
    });

    socket.on("sfu:connectTransport", async ({ transportId, dtlsParameters }, cb) => {
      try {
        const peer = peers.get(socket.id);
        const transport = peer?.transports.get(transportId);
        if (!transport) return cb({ error: "Transport not found" });
        await transport.connect({ dtlsParameters });
        cb({ ok: true });
      } catch (err) {
        cb({ error: err.message });
      }
    });

    socket.on("sfu:produce", async ({ roomId, transportId, kind, rtpParameters, appData }, cb) => {
      try {
        const peer = peers.get(socket.id);
        const transport = peer?.transports.get(transportId);
        if (!transport) return cb({ error: "Transport not found" });

        const producer = await transport.produce({ kind, rtpParameters, appData });
        peer.producers.set(producer.id, producer);

        producer.on("transportclose", () => {
          producer.close();
          peer.producers.delete(producer.id);
        });

        socket.to(`sfu:${roomId}`).emit("sfu:newProducer", {
          producerId: producer.id,
          peerUserId: peer.userId || socket.id,
          kind: producer.kind,
        });

        cb({ id: producer.id });
      } catch (err) {
        cb({ error: err.message });
      }
    });

    socket.on("sfu:getProducers", ({ roomId }, cb) => {
      const list = [];
      for (const [sid, p] of peers.entries()) {
        if (sid === socket.id || p.roomId !== roomId) continue;
        for (const producer of p.producers.values()) {
          list.push({
            producerId: producer.id,
            peerUserId: p.userId || sid,
            kind: producer.kind,
          });
        }
      }
      cb(list);
    });

    socket.on("sfu:consume", async ({ roomId, transportId, producerId, rtpCapabilities }, cb) => {
      try {
        const router = await getOrCreateRouter(roomId);
        if (!router.canConsume({ producerId, rtpCapabilities })) {
          return cb({ error: "Cannot consume" });
        }
        const peer = peers.get(socket.id);
        const transport = peer?.transports.get(transportId);
        if (!transport) return cb({ error: "Transport not found" });

        const consumer = await transport.consume({
          producerId,
          rtpCapabilities,
          paused: true,
        });
        peer.consumers.set(consumer.id, consumer);

        consumer.on("transportclose", () => {
          consumer.close();
          peer.consumers.delete(consumer.id);
        });

        cb({
          id: consumer.id,
          producerId,
          kind: consumer.kind,
          rtpParameters: consumer.rtpParameters,
        });
      } catch (err) {
        cb({ error: err.message });
      }
    });

    socket.on("sfu:resumeConsumer", async ({ consumerId }, cb) => {
      try {
        const peer = peers.get(socket.id);
        const consumer = peer?.consumers.get(consumerId);
        if (consumer) await consumer.resume();
        cb?.({ ok: true });
      } catch (err) {
        cb?.({ error: err.message });
      }
    });

    socket.on("disconnect", () => {
      const peer = peers.get(socket.id);
      if (!peer) return;
      for (const producer of peer.producers.values()) {
        if (peer.roomId) {
          socket.to(`sfu:${peer.roomId}`).emit("sfu:producerClosed", {
            producerId: producer.id,
            peerUserId: peer.userId || socket.id,
          });
        }
        producer.close();
      }
      for (const consumer of peer.consumers.values()) consumer.close();
      for (const transport of peer.transports.values()) transport.close();
      peers.delete(socket.id);
    });
  });
}
