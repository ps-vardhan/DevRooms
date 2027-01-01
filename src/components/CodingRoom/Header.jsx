import Avatar from "@mui/material/Avatar";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Info,
  Lock,
  Mic,
  MicOff,
  SquarePen,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

const getInitials = (user) => {
  const name = user?.displayName || user?.name || "";
  if (!name.trim()) return "U";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0]?.toUpperCase() || "";
  const last =
    parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : "";
  return first + last || first || "U";
};

export default function Header({
  roomId,
  roomPassword = "",
  isHost,
  currentUser,
  users = [],
  onLeaveRoom,
  onOpenProfile,
  allowStudentCanvas = false,
  refreshPermissions,
  activeView = "canvas",
  onToggleView,
  prioritizedUsers = [],
  activeSpeakers = {},
}) {
  const [participantOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);
  const copyTimeoutRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  const currentUserId = String(currentUser?._id || currentUser?.id || "");
  const participantList =
    prioritizedUsers.length > 0 ? prioritizedUsers : users;
  const otherUsers = users.filter(
    (user) => user?.userId && String(user.userId) !== currentUserId,
  );

  const speakerList = prioritizedUsers.length > 0 ? prioritizedUsers : users;

  const activeSpeakerCount = speakerList.filter((u) => {
    const uid = u?.userId || u?._id || u?.id;
    return Boolean(activeSpeakers[uid]);
  }).length;

  const runParticipantAction = async (
    targetUserId,
    actionPath,
    actionSuffix = "",
  ) => {
    const response = await fetch(
      `/api/rooms/${encodeURIComponent(roomId)}${actionPath}${encodeURIComponent(targetUserId)}${actionSuffix}`,
      { method: "POST", credentials: "include" },
    );
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      alert(data.message || "Participant action failed.");
      return;
    }
    await refreshPermissions?.();
  };

  const toggleCanvasAccess = async () => {
    const response = await fetch(
      `/api/rooms/${encodeURIComponent(roomId)}/canvas/toggle`,
      { method: "POST", credentials: "include" },
    );
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      alert(data.message || "Canvas permission update failed.");
      return;
    }
    await refreshPermissions?.();
  };

  const handleCopyInvite = async () => {
    if (!roomId) return;
    const inviteText = roomPassword
      ? `ID: ${roomId}\nPassword: ${roomPassword}`
      : `ID: ${roomId}`;
    try {
      await navigator.clipboard?.writeText(inviteText);
      setInviteCopied(true);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = setTimeout(() => setInviteCopied(false), 1500);
    } catch (err) {
      console.error("Failed to copy session invite:", err);
    }
  };

  return (
    <header className="experiment-header">
      <div className="header-inner">
        <div className="header-left">
          <div
            className="logo-container"
            style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
            <img
              src="/collaboration.png"
              alt="Devrooms Icon"
              style={{
                width: "40px",
                height: "40px",
                marginRight: "10px",
                borderRadius: "9px",
                objectFit: "contain",
              }}
            />
            <span className="logo">Devrooms</span>
          </div>

          <div
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
            }}
            onMouseEnter={() => setInfoOpen(true)}
            onMouseLeave={() => setInfoOpen(false)}>
            <button
              type="button"
              onClick={() => setInfoOpen((prev) => !prev)}
              aria-label="Session Info"
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "50%",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                border: infoOpen
                  ? "1px solid rgba(192, 132, 252, 0.7)"
                  : "1px solid rgba(255, 255, 255, 0.16)",
                background: infoOpen
                  ? "rgba(168, 85, 247, 0.22)"
                  : "rgba(255, 255, 255, 0.06)",
                color: "#c084fc",
                fontSize: "13px",
                transition: "all 0.15s ease",
              }}>
              <Info size={14} />
            </button>

            {infoOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  paddingTop: "8px",
                  zIndex: 200,
                }}>
                <div
                  style={{
                    width: "260px",
                    background: "#111827",
                    border: "1px solid rgba(192, 132, 252, 0.35)",
                    borderRadius: "12px",
                    padding: "12px",
                    boxShadow: "0 14px 36px rgba(0, 0, 0, 0.6)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                    }}>
                    <span
                      style={{
                        fontSize: "10px",
                        color: "#9ca3af",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}>
                      Room ID
                    </span>
                    <span
                      style={{
                        fontSize: "12px",
                        fontFamily: "monospace",
                        color: "#f3f4f6",
                        wordBreak: "break-all",
                      }}>
                      {roomId}
                    </span>
                  </div>

                  {roomPassword && (
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px",
                      }}>
                      <span
                        style={{
                          fontSize: "10px",
                          color: "#9ca3af",
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                        }}>
                        Password
                      </span>
                      <span
                        style={{
                          fontSize: "12px",
                          fontFamily: "monospace",
                          color: "#d8b4fe",
                          wordBreak: "break-all",
                        }}>
                        {roomPassword}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyInvite}
                    style={{
                      width: "100%",
                      padding: "7px 12px",
                      borderRadius: "10px",
                      border: inviteCopied
                        ? "1px solid rgba(16, 185, 129, 0.6)"
                        : "1px solid rgba(192, 132, 252, 0.5)",
                      background: inviteCopied
                        ? "rgba(16, 185, 129, 0.18)"
                        : "rgba(168, 85, 247, 0.22)",
                      color: inviteCopied ? "#6ee7b7" : "#e9d5ff",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                      transition: "all 0.15s ease",
                    }}>
                    {inviteCopied ? <Check size={14} /> : <Copy size={14} />}
                    <span>
                      {inviteCopied ? "Copied Invite!" : "Copy Invite"}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {isHost ? (
            <>
              <button
                type="button"
                onClick={onOpenProfile}
                title="Edit Profile"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  color: "#ef4444",
                  background: "rgba(239, 68, 68, 0.1)",
                  border: "3px solid rgba(239, 68, 68, 0.3)",
                  padding: "3px 10px 3px 4px",
                  borderRadius: "15px",
                  fontSize: "15px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}>
                <Avatar
                  src={currentUser?.avatarUrl || ""}
                  alt={currentUser?.displayName || currentUser?.name || "Host"}
                  sx={{
                    width: 25,
                    height: 25,
                    fontSize: "13px",
                    fontWeight: 700,
                    bgcolor: "#7a40de",
                    border: "2px solid rgba(239, 152, 152, 0.5)",
                  }}>
                  {getInitials(currentUser)}
                </Avatar>
                <span>
                  {currentUser?.displayName || currentUser?.name || "Host"}
                </span>
              </button>

              <div style={{ position: "relative", display: "inline-flex" }}>
                <button
                  type="button"
                  onClick={() => setDrawerOpen((prev) => !prev)}
                  title="Participants & Audio"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "4px 10px",
                    borderRadius: "25px",
                    border:
                      activeSpeakerCount > 0 || drawerOpen
                        ? "3px solid rgba(192, 132, 252, 0.7)"
                        : "3px solid rgba(16, 185, 129, 0.45)",
                    background:
                      activeSpeakerCount > 0 || drawerOpen
                        ? "rgba(168, 85, 247, 0.25)"
                        : "rgba(16, 185, 129, 0.14)",
                    color:
                      activeSpeakerCount > 0 || drawerOpen
                        ? "#e9d5ff"
                        : "#6ee7b7",
                    fontSize: "15px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}>
                  <Users size={15} />
                  <span>{participantList.length}</span>
                  {drawerOpen ? (
                    <ChevronUp size={15} style={{ opacity: 0.8 }} />
                  ) : (
                    <ChevronDown size={15} style={{ opacity: 0.8 }} />
                  )}
                </button>

                {drawerOpen && (
                  <div
                    style={{
                      position: "absolute",
                      top: "calc(100% + 8px)",
                      right: 0,
                      width: "290px",
                      maxHeight: "380px",
                      overflowY: "auto",
                      zIndex: 200,
                      background: "#111827",
                      border: "3px solid rgba(192, 132, 252, 0.35)",
                      borderRadius: "12px",
                      padding: "10px",
                      boxShadow: "0 14px 36px rgba(0, 0, 0, 0.6)",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}>
                    {isHost && (
                      <button
                        type="button"
                        onClick={toggleCanvasAccess}
                        style={{
                          width: "100%",
                          marginBottom: "4px",
                          color: allowStudentCanvas ? "#6ee7b7" : "#d1d5db",
                          border: allowStudentCanvas
                            ? "1px solid rgba(16, 185, 129, 0.55)"
                            : "1px solid rgba(255, 255, 255, 0.16)",
                          background: allowStudentCanvas
                            ? "rgba(16, 185, 129, 0.16)"
                            : "rgba(255, 255, 255, 0.05)",
                          borderRadius: "20px",
                          padding: "7px 10px",
                          cursor: "pointer",
                          fontSize: "11.5px",
                          fontWeight: 600,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "6px",
                        }}>
                        {allowStudentCanvas ? (
                          <SquarePen size={14} />
                        ) : (
                          <Lock size={14} />
                        )}
                        <span style={{ fontSize: "15px" }}>
                          {allowStudentCanvas
                            ? "Disable Student Access"
                            : "Allow Student Access"}
                        </span>
                      </button>
                    )}

                    {participantList.length === 0 ? (
                      <div
                        style={{
                          color: "rgba(255,255,255,0.5)",
                          fontSize: "15px",
                          padding: "8px",
                          textAlign: "center",
                        }}>
                        No participants connected.
                      </div>
                    ) : (
                      participantList.map((participant, index) => {
                        const uid =
                          participant.userId ||
                          participant._id ||
                          participant.id ||
                          index;
                        const isSpeaking = Boolean(activeSpeakers[uid]);
                        const isTeacher =
                          participant.role === "teacher" ||
                          participant.role === "host";
                        const isSelf = String(uid) === currentUserId;

                        return (
                          <div
                            key={uid}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "8px",
                              padding: "7px 9px",
                              borderRadius: "9px",
                              background: isSpeaking
                                ? "rgba(192, 132, 252, 0.16)"
                                : "rgba(255, 255, 255, 0.03)",
                              border: isSpeaking
                                ? "1px solid rgba(192, 132, 252, 0.55)"
                                : "1px solid rgba(255, 255, 255, 0.06)",
                            }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                minWidth: 0,
                              }}>
                              {isSpeaking ? (
                                <Mic
                                  size={12}
                                  style={{
                                    color: "#c084fc",
                                    flexShrink: 0,
                                  }}
                                />
                              ) : (
                                <MicOff
                                  size={12}
                                  style={{
                                    color: "#6b7280",
                                    flexShrink: 0,
                                  }}
                                />
                              )}
                              <span
                                style={{
                                  color: "#f3f4f6",
                                  fontSize: "12px",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                }}>
                                {participant.displayName ||
                                  participant.name ||
                                  "Participant"}
                              </span>
                              {isTeacher && (
                                <span
                                  style={{
                                    fontSize: "9.5px",
                                    padding: "1px 6px",
                                    borderRadius: "6px",
                                    background: "rgba(192, 132, 252, 0.25)",
                                    color: "#e9d5ff",
                                    flexShrink: 0,
                                  }}>
                                  Host
                                </span>
                              )}
                            </div>

                            {isHost && !isSelf && participant.userId && (
                              <button
                                type="button"
                                onClick={() =>
                                  runParticipantAction(
                                    participant.userId,
                                    "/kick/",
                                  )
                                }
                                style={{
                                  color: "#ef4444",
                                  border: "1px solid rgba(239, 68, 68, 0.6)",
                                  background: "transparent",
                                  borderRadius: "8px",
                                  padding: "3px 8px",
                                  cursor: "pointer",
                                  fontSize: "10px",
                                  fontWeight: 600,
                                  flexShrink: 0,
                                }}>
                                Kick
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>

              {participantOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: "44px",
                    right: "110px",
                    width: "280px",
                    maxHeight: "360px",
                    overflowY: "auto",
                    zIndex: 100,
                    background: "#111827",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "10px",
                    padding: "10px",
                    boxShadow: "0 12px 32px rgba(0, 0, 0, 0.55)",
                  }}>
                  <button
                    type="button"
                    onClick={toggleCanvasAccess}
                    style={{
                      width: "100%",
                      marginBottom: "8px",
                      color: "#10b981",
                      border: "1px solid currentColor",
                      background: "transparent",
                      borderRadius: "12px",
                      padding: "6px 8px",
                      cursor: "pointer",
                      fontSize: "11px",
                      fontWeight: 600,
                    }}>
                    {allowStudentCanvas
                      ? "Disable student drawing"
                      : "Allow student drawing"}
                  </button>

                  {otherUsers.length === 0 ? (
                    <div
                      style={{
                        color: "rgba(255,255,255,0.5)",
                        fontSize: "12px",
                        padding: "6px 8px",
                      }}>
                      No other participants.
                    </div>
                  ) : (
                    otherUsers.map((user) => (
                      <div
                        key={user.userId}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "8px",
                          padding: "8px",
                          borderBottom: "1px solid rgba(255,255,255,0.06)",
                        }}>
                        <span style={{ color: "#fff", fontSize: "12px" }}>
                          {user.displayName || user.name}
                        </span>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            type="button"
                            onClick={() =>
                              runParticipantAction(user.userId, "/kick/")
                            }
                            style={{
                              color: "#ef4444",
                              border: "1px solid #ef4444",
                              background: "transparent",
                              borderRadius: "12px",
                              padding: "4px 8px",
                              cursor: "pointer",
                              fontSize: "10px",
                            }}>
                            Kick
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenProfile}
              title="Edit Profile"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                color: "#10b981",
                background: "rgba(16, 185, 129, 0.1)",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                padding: "3px 10px 3px 4px",
                borderRadius: "15px",
                fontSize: "11px",
                fontWeight: 600,
                cursor: "pointer",
              }}>
              <Avatar
                src={currentUser?.avatarUrl || ""}
                alt={currentUser?.displayName || currentUser?.name || "Me"}
                sx={{
                  width: 22,
                  height: 22,
                  fontSize: "10px",
                  fontWeight: 700,
                  bgcolor: "#7c3aed",
                  border: "1px solid rgba(16, 185, 129, 0.5)",
                }}>
                {getInitials(currentUser)}
              </Avatar>
              <span>
                {currentUser?.displayName || currentUser?.name || "Me"}
              </span>
            </button>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "13px" }}>
          <button
            type="button"
            onClick={onToggleView}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              color: "#e9d5ff",
              background: "rgba(168, 85, 247, 0.2)",
              border: "3px solid rgba(192, 132, 252, 0.45)",
              padding: "4px 12px",
              borderRadius: "20px",
              fontSize: "15px",
              fontWeight: 600,
              cursor: "pointer",
            }}>
            {activeView === "canvas" ? "Editor" : "Canvas"}
          </button>

          <button
            type="button"
            onClick={onLeaveRoom}
            className="btn-end-session">
            <span className="logout-btn-glow" />
            {isHost ? "End Session" : "Leave"}
          </button>
        </div>
      </div>
    </header>
  );
}
