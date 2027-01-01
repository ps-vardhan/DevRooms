import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import { useEffect, useRef } from "react";
import { DevroomCard, ResizableCardWrapper } from "../ui/DevroomCard.jsx";

function MediaTile({ stream, muted = false, label }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "#090b12",
        borderRadius: "8px",
        overflow: "hidden",
        border: "2px solid rgba(168, 85, 247, 0.25)",
      }}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
      />
      {label && (
        <span
          style={{
            position: "absolute",
            bottom: "6px",
            left: "8px",
            fontSize: "11px",
            padding: "2px 6px",
            borderRadius: "4px",
            background: "rgba(0,0,0,0.65)",
            color: "#e2e8f0",
          }}>
          {label}
        </span>
      )}
    </div>
  );
}

export default function MediaPane({
  isCamOn,
  isMicOn,
  isAudioConnected = true,
  onToggleCam,
  onToggleMic,
  localStream,
  remoteStreams = [],
}) {
  const videoRemotes = remoteStreams.filter((r) => r.kind === "video");
  const audioRemotes = remoteStreams.filter((r) => r.kind === "audio");
  const hasAnyVideo = (isCamOn && localStream) || videoRemotes.length > 0;

  return (
    <ResizableCardWrapper
      style={{
        width: "100%",
        height: "100%",
        minHeight: 0,
        boxSizing: "border-box",
        padding: 0,
        overflow: "hidden",
      }}>
      <DevroomCard
        name="Video"
        icon={<Video size={16} />}
        color="#10b981"
        fontSize="20px"
        style={{
          width: "100%",
          height: "100%",
          minHeight: 0,
          boxSizing: "border-box",
          overflow: "hidden",
        }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: "10px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            overflow: "hidden",
          }}>
          {audioRemotes.map((r) => (
            <AudioPlayer key={r.producerId} stream={r.stream} />
          ))}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              paddingTop: "2px",
            }}>
            <button
              type="button"
              onClick={onToggleMic}
              disabled={!isAudioConnected}
              title={
                !isAudioConnected
                  ? "Connecting audio..."
                  : isMicOn
                    ? "Mute Mic"
                    : "Unmute Mic"
              }
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                border: isMicOn
                  ? "1px solid rgba(192, 132, 252, 0.6)"
                  : "1px solid rgba(248, 113, 113, 0.45)",
                background: isMicOn
                  ? "rgba(168, 85, 247, 0.25)"
                  : "rgba(239, 68, 68, 0.14)",
                color: isMicOn ? "#e9d5ff" : "#fca5a5",
                cursor: isAudioConnected ? "pointer" : "not-allowed",
                opacity: isAudioConnected ? 1 : 0.6,
              }}>
              {isMicOn ? <Mic size={15} /> : <MicOff size={15} />}
            </button>

            <button
              type="button"
              onClick={onToggleCam}
              disabled={!isAudioConnected}
              title={
                !isAudioConnected
                  ? "Connecting..."
                  : isCamOn
                    ? "Turn Camera Off"
                    : "Turn Camera On"
              }
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                border: isCamOn
                  ? "1px solid rgba(192, 132, 252, 0.6)"
                  : "1px solid rgba(248, 113, 113, 0.45)",
                background: isCamOn
                  ? "rgba(168, 85, 247, 0.25)"
                  : "rgba(239, 68, 68, 0.14)",
                color: isCamOn ? "#e9d5ff" : "#fca5a5",
                cursor: isAudioConnected ? "pointer" : "not-allowed",
                opacity: isAudioConnected ? 1 : 0.6,
              }}>
              {isCamOn ? <Video size={15} /> : <VideoOff size={15} />}
            </button>
          </div>

          {!hasAnyVideo ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: "6px",
                color: "rgba(255,255,255,0.4)",
                fontSize: "12px",
              }}>
              <VideoOff size={20} />
              <span>Camera is off</span>
            </div>
          ) : (
            <div
              style={{
                flex: 1,
                display: "grid",
                gridTemplateColumns:
                  videoRemotes.length + (isCamOn && localStream ? 1 : 0) > 1
                    ? "1fr 1fr"
                    : "1fr",
                gap: "6px",
                minHeight: 0,
              }}>
              {isCamOn && localStream && (
                <MediaTile stream={localStream} muted label="You" />
              )}
              {videoRemotes.map((r) => (
                <MediaTile
                  key={r.producerId}
                  stream={r.stream}
                  label={r.peerUserId}
                />
              ))}
            </div>
          )}
        </div>
      </DevroomCard>
    </ResizableCardWrapper>
  );
}

function AudioPlayer({ stream }) {
  const audioRef = useRef(null);
  useEffect(() => {
    if (audioRef.current && stream) {
      audioRef.current.srcObject = stream;
    }
  }, [stream]);
  return <audio ref={audioRef} autoPlay playsInline />;
}
