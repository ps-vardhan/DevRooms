import { HocuspocusProvider } from "@hocuspocus/provider";
import { createContext, useCallback, useEffect, useRef, useState } from "react";
import * as Y from "yjs";
import { SERVER_WS_URL } from "../config.js";

export const SharedDocContext = createContext(null);

const getUserColor = (userId = "") => {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 75%, 60%)`;
};

export const YjsProvider = ({
  roomId,
  password = "",
  currentUser,
  onForcedLeave,
  children,
}) => {
  const [sharedDoc, setSharedDoc] = useState(null);
  const [provider, setProvider] = useState(null);
  const [isSynced, setIsSynced] = useState(false);
  const [users, setUsers] = useState([]);
  const [connectionError, setConnectionError] = useState("");
  const [role, setRole] = useState("student");
  const [canvasWriters, setCanvasWriters] = useState([]);
  const [allowStudentCanvas, setAllowStudentCanvas] = useState(false);

  const onForcedLeaveRef = useRef(onForcedLeave);
  useEffect(() => {
    onForcedLeaveRef.current = onForcedLeave;
  }, [onForcedLeave]);

  const userId = currentUser?._id;
  const displayName =
    currentUser?.displayName || currentUser?.name || "Anonymous";
  const avatarUrl = currentUser?.avatarUrl || "";

  useEffect(() => {
    if (!roomId || !userId) return;

    let active = true;
    setSharedDoc(null);
    setProvider(null);
    setIsSynced(false);
    setConnectionError("");
    setRole("student");
    setCanvasWriters([]);
    setAllowStudentCanvas(false);

    const userColor = getUserColor(userId);
    const sDoc = new Y.Doc();

    const requestTicket = async () => {
      try {
        const response = await fetch(
          `/api/rooms/${encodeURIComponent(roomId)}/ticket`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ password }),
          },
        );
        let data;
        try {
          data = await response.json();
        } catch {
          throw new Error("Unable to read ticket response.");
        }
        if (!response.ok || typeof data.ticket !== "string") {
          throw new Error(data.message || "Unable to join room.");
        }
        if (active) {
          setRole(data.role || "student");
        }
        return data.ticket;
      } catch (err) {
        if (active) {
          setConnectionError(err.message || "Unable to join room.");
        }
        throw err;
      }
    };

    const sharedProvider = new HocuspocusProvider({
      url: `${SERVER_WS_URL}/yjs`,
      name: `room-${roomId}-shared`,
      document: sDoc,
      token: requestTicket,
      onClose: ({ event }) => {
        if (
          active &&
          (event?.code === 4001 || event?.reason === "Room Ended")
        ) {
          onForcedLeaveRef.current?.({ reason: event.reason });
        }
      },
      onAuthenticationFailed: ({ reason }) => {
        console.error("Hocuspocus Authentication failed:", reason);
        if (active) setConnectionError("Room Authentication failed.");
      },
    });
    const handleSynced = ({ state }) => {
      if (active) setIsSynced(state);
    };
    sharedProvider.on("synced", handleSynced);
    if (sharedProvider.synced) setIsSynced(true);

    sharedProvider.awareness.setLocalStateField("user", {
      name: displayName,
      userId,
      role: "student",
      color: userColor,
      avatarUrl,
    });

    fetch(`/api/rooms/${encodeURIComponent(roomId)}`, {
      credentials: "include",
    })
      .then((response) => response.json())
      .then((data) => {
        if (!active || !data?.data) return;
        const resolvedRole = data.data.role || "student";
        setRole(resolvedRole);
        setCanvasWriters(data.data.canvasWriters || []);
        setAllowStudentCanvas(data.data.allowStudentCanvas === true);

        sharedProvider.awareness.setLocalStateField("user", {
          name: displayName,
          userId,
          role: resolvedRole,
          color: userColor,
          avatarUrl,
        });
      })
      .catch(() => {});

    const updateUsers = () => {
      if (!active) return;
      const states = Array.from(sharedProvider.awareness.getStates().values());
      const uniqueUsers = new Map();
      states.forEach((state) => {
        if (state.user?.userId) {
          uniqueUsers.set(state.user.userId, state.user);
        }
      });
      setUsers(Array.from(uniqueUsers.values()));
    };
    sharedProvider.awareness.on("change", updateUsers);
    updateUsers();
    setSharedDoc(sDoc);
    setProvider(sharedProvider);

    return () => {
      active = false;
      sharedProvider.off("synced", handleSynced);
      sharedProvider.awareness.off("change", updateUsers);
      sharedProvider.destroy();
      sDoc?.destroy();
    };
  }, [roomId, userId, displayName, avatarUrl, password]);

  const refreshPermissions = useCallback(async () => {
    const response = await fetch(`/api/rooms/${encodeURIComponent(roomId)}`, {
      credentials: "include",
    });
    const data = await response.json();
    if (response.ok && data.data) {
      setRole(data.data.role || "student");
      setCanvasWriters(data.data.canvasWriters || []);
      setAllowStudentCanvas(data.data.allowStudentCanvas === true);
      return data.data;
    }
    throw new Error(data.message || "Unable to refresh room permissions.");
  }, [roomId]);

  if (connectionError) {
    return (
      <div
        className="auth-page-wrapper loading-state"
        style={{ flexDirection: "column", gap: "16px" }}>
        <p role="alert">{connectionError}</p>
        {onForcedLeave && (
          <button
            type="button"
            className="logout-btn-glow"
            onClick={() => onForcedLeaveRef.current?.()}>
            Back to DashBoard
          </button>
        )}
      </div>
    );
  }

  if (!sharedDoc || !provider) {
    return (
      <div className="auth-page-wrapper loading-state">
        <div
          className="spinner"
          style={{
            borderTopColor: "#c084fc",
            width: "48px",
            height: "48px",
          }}></div>
      </div>
    );
  }

  return (
    <SharedDocContext.Provider
      value={{
        doc: sharedDoc,
        provider,
        isSynced,
        users,
        role,
        canvasWriters,
        allowStudentCanvas,
        refreshPermissions,
        roomPassword: password,
      }}>
      {children}
    </SharedDocContext.Provider>
  );
};


