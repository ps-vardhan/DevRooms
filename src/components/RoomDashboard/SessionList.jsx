import { Download, FileCheck, RefreshCw, Trash2, User } from "lucide-react";

export default function SessionList({
  rooms,
  fetchRooms,
  currentUser,
  handleDeleteRoom,
  handleJoinClick,
  formatTime,
}) {
  return (
    <div
      className="devroom-card"
      style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div
        className="devroom-card-info"
        style={{
          flex: 1,
          minHeight: 0,
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          textAlign: "left",
        }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
          }}>
          <h4
            style={{
              margin: 0,
              fontSize: "20px",
              fontWeight: "800",
              background: "linear-gradient(135deg, #7c3aed 0%, #c084fc 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: "1.5px",
              textTransform: "uppercase",
            }}>
            SESSION HISTORY
          </h4>
          <button
            onClick={fetchRooms}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "#9ca3af",
              padding: "4px",
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
            <RefreshCw size={15} strokeWidth={2.5} style={{ opacity: 0.8 }} />
          </button>
        </div>

        {rooms.length === 0 ? (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "#9ca3af",
              gap: "16px",
              padding: "40px 0",
            }}>
            <FileCheck
              size={48}
              strokeWidth={1.5}
              style={{ opacity: 0.25, color: "#c084fc" }}
            />
            <div style={{ textAlign: "center" }}>
              <span
                style={{
                  fontSize: "14.5px",
                  fontWeight: "600",
                  color: "#f3f4f6",
                  display: "block",
                  marginBottom: "4px",
                }}>
                No Active Sessions.
              </span>
              <span style={{ fontSize: "13px", color: "#9ca3af" }}>
                Create a New Session to begin.
              </span>
            </div>
          </div>
        ) : (
          <div
            className="rooms-list-scroll"
            style={{
              flex: 1,
              minHeight: 0,
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              paddingRight: "4px",
            }}>
            {rooms.map((room) => {
              const currentUserId = String(
                currentUser?._id || currentUser?.id || "",
              );
              const roomHostId = String(room.hostId?._id || room.hostId || "");
              const isUserHost = Boolean(
                currentUserId && roomHostId && roomHostId === currentUserId,
              );
              return (
                <div
                  key={room.roomId}
                  className="room-item-row"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "16px 20px",
                    background: "rgba(255, 255, 255, 0.02)",
                    borderRadius: "12px",
                    border:
                      room.status !== "finished"
                        ? "1px solid rgba(16, 185, 129, 0.25)"
                        : "1px solid rgba(255, 255, 255, 0.05)",
                    transition: "all 0.2s ease",
                    boxSizing: "border-box",
                  }}>
                  <div
                    style={{
                      textAlign: "left",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}>
                    <div
                      style={{
                        fontWeight: "600",
                        color: "#fff",
                        fontSize: "15px",
                      }}>
                      {room.name}
                    </div>

                    <div
                      style={{
                        fontSize: "12.5px",
                        color: "#9ca3af",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        flexWrap: "wrap",
                      }}>
                      <User size={12} style={{ opacity: 0.6 }} />
                      <span>
                        {room.hostId
                          ? room.hostId.displayName || room.hostId.name
                          : "Unknown"}
                      </span>
                      <span style={{ opacity: 0.3 }}>â€¢</span>
                      {room.status === "finished" ? (
                        <span>Ended {formatTime(room.updatedAt)}</span>
                      ) : (
                        <span>Active {formatTime(room.createdAt)}</span>
                      )}

                      {room.status === "finished" && (
                        <>
                          <span style={{ opacity: 0.3 }}>â€¢</span>
                          <span
                            style={{
                              fontSize: "11px",
                              background: "rgba(192, 132, 252, 0.1)",
                              color: "#c084fc",
                              padding: "2px 8px",
                              borderRadius: "4px",
                              fontWeight: "600",
                            }}>
                            {(room.sessionMetadata &&
                              room.sessionMetadata.language) ||
                              "JavaScript"}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                    }}>
                    {room.status === "finished" ? (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}>
                        <span
                          style={{
                            fontSize: "11px",
                            color: "#9ca3af",
                            background: "rgba(255, 255, 255, 0.06)",
                            padding: "4px 10px",
                            borderRadius: "6px",
                            fontWeight: "600",
                          }}>
                          Ended
                        </span>

                        {room.pdfPath && (
                          <a
                            href={`/api/rooms/${encodeURIComponent(room.roomId)}/pdf`}
                            download
                            title="Download Session PDF"
                            style={{
                              background: "rgba(192, 132, 252, 0.12)",
                              border: "1px solid rgba(192, 132, 252, 0.3)",
                              borderRadius: "6px",
                              color: "#c084fc",
                              padding: "5px 8px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              textDecoration: "none",
                            }}>
                            <Download size={14} />
                          </a>
                        )}

                        {isUserHost && (
                          <button
                            onClick={() => handleDeleteRoom(room.roomId)}
                            className="delete-room-btn"
                            title="Delete Room"
                            style={{
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              padding: "6px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ) : (
                      <button
                        onClick={() => handleJoinClick(room.roomId)}
                        className="join-session-btn"
                        style={{
                          background: "rgba(16, 185, 129, 0.08)",
                          border: "1px solid rgba(16, 185, 129, 0.25)",
                          borderRadius: "8px",
                          padding: "6px 14px",
                          color: "#10b981",
                          fontSize: "12px",
                          fontWeight: "700",
                          cursor: "pointer",
                          transition: "all 0.2s ease",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}>
                        <span>â–·</span> Active
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
