import { useCallback, useEffect, useRef, useState } from "react";
import Header from "./RoomDashboard/Header.jsx";
import ProfileModal from "./RoomDashboard/ProfileModal.jsx";
import SessionCreator from "./RoomDashboard/SessionCreator.jsx";
import SessionList from "./RoomDashboard/SessionList.jsx";
import FlowingLinesBackground from "./ui/FlowingLinesBackground.jsx";

export default function RoomDashboard({
  onJoinRoom,
  onLogout,
  currentUser,
  onUpdateUser,
}) {
  const [rooms, setRooms] = useState([]);
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomPassword, setNewRoomPassword] = useState("");
  const [directRoomId, setDirectRoomId] = useState("");
  const [joinRoomPassword, setJoinRoomPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  const [customizingProfile, setCustomizingProfile] = useState(false);
  const [profileDisplayName, setProfileDisplayName] = useState("");
  const [profileAvatarUrl, setProfileAvatarUrl] = useState("");

  const roomNameInputRef = useRef(null);
  const fileInputRef = useRef(null);

  const fetchRooms = useCallback(async () => {
    try {
      const response = await fetch("/api/rooms", {
        credentials: "include",
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setRooms(data.data || []);
      }
    } catch (err) {
      console.error("Error fetching rooms:", err);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchRooms();
      }
    }, 8000);
    return () => clearInterval(interval);
  }, [fetchRooms]);

  useEffect(() => {
    if (roomNameInputRef.current) {
      roomNameInputRef.current.focus();
    }
  }, []);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    const trimmedName = newRoomName.trim();
    const trimmedPassword = newRoomPassword.trim();

    if (trimmedName.length < 5) {
      setNotification({
        type: "error",
        message: "Session name is too short.",
      });
      return;
    }
    if (trimmedName.length > 50) {
      setNotification({
        type: "error",
        message: "Session name is too long.",
      });
      return;
    }
    if (!trimmedPassword) {
      setNotification({
        type: "error",
        message: "Session password is required.",
      });
      return;
    }

    setLoading(true);
    setNotification(null);

    try {
      const response = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: trimmedName,
          password: trimmedPassword,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || "Failed to create session.");
      }

      setNewRoomName("");
      setNewRoomPassword("");
      onJoinRoom(data.data.roomId, trimmedPassword);
    } catch (err) {
      setNotification({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const joinRoomWithPassword = async (roomId, password) => {
    const cleanId = roomId.replace(/^#/, "").trim();
    const cleanPassword = password.trim();

    if (!cleanId || !cleanPassword) {
      setNotification({
        type: "error",
        message: "Both SessionID and password are required to join.",
      });
      return;
    }

    setLoading(true);
    setNotification(null);

    try {
      setDirectRoomId("");
      setJoinRoomPassword("");
      onJoinRoom(cleanId, cleanPassword);
    } catch (err) {
      setNotification({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClick = (roomId) => {
    setDirectRoomId(roomId);
    setJoinRoomPassword("");
    setNotification({
      type: "info",
      message: `Enter password for session #${roomId} Join.`,
    });
  };

  const handleJoinDirect = async (e) => {
    e.preventDefault();
    await joinRoomWithPassword(directRoomId, joinRoomPassword);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const trimmedName = profileDisplayName.trim();

    if (
      trimmedName !== "" &&
      (trimmedName.length < 2 || trimmedName.length > 50)
    ) {
      setNotification({
        type: "error",
        message: "Display name must be atleast 2 chars.",
      });
      return;
    }

    try {
      setLoading(true);
      setNotification(null);
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          displayName: trimmedName,
          avatarUrl: profileAvatarUrl,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || "Failed to update profile.");
      }

      onUpdateUser?.(data.data);
      await fetchRooms();
      setCustomizingProfile(false);
    } catch (err) {
      setNotification({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!window.confirm("Do you want to delete this room?")) return;
    try {
      const response = await fetch(`/api/rooms/${encodeURIComponent(roomId)}`, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        setNotification({ type: "success", message: "Room Deleted." });
        fetchRooms();
      } else {
        throw new Error(data.message || "Failed to delete room.");
      }
    } catch (err) {
      setNotification({ type: "error", message: err.message });
    }
  };

  const getInitials = (user) => {
    if (!user) return "U";
    const name = user.displayName || user.name;
    if (name) {
      const parts = name.trim().split(/\s+/);
      const first = parts[0] ? parts[0][0].toUpperCase() : "";
      const last =
        parts.length > 1 ? parts[parts.length - 1][0].toUpperCase() : "";
      return first + last || first || "U";
    }
    return "U";
  };

  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      <FlowingLinesBackground />
      <div
        className="devroom-dashboard"
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          maxWidth: "1080px",
          margin: "0 auto",
          padding: "18px 20px",
          boxSizing: "border-box",
        }}>
        <Header
          currentUser={currentUser}
          getInitials={getInitials}
          setProfileDisplayName={setProfileDisplayName}
          setProfileAvatarUrl={setProfileAvatarUrl}
          setNotification={setNotification}
          setCustomizingProfile={setCustomizingProfile}
          onLogout={onLogout}
        />

        {notification && !customizingProfile && (
          <div
            className={`notification ${notification.type}`}
            style={{ marginBottom: "24px", textAlign: "left" }}>
            {notification.message}
          </div>
        )}

        <div
          className="dashboard-grid-layout"
          style={{
            display: "grid",
            gridTemplateColumns: "1.1fr 1.9fr",
            gap: "28px",
            alignItems: "start",
          }}>
          <SessionCreator
            newRoomName={newRoomName}
            setNewRoomName={setNewRoomName}
            newRoomPassword={newRoomPassword}
            setNewRoomPassword={setNewRoomPassword}
            directRoomId={directRoomId}
            setDirectRoomId={setDirectRoomId}
            joinRoomPassword={joinRoomPassword}
            setJoinRoomPassword={setJoinRoomPassword}
            handleCreateRoom={handleCreateRoom}
            handleJoinDirect={handleJoinDirect}
            loading={loading}
            roomNameInputRef={roomNameInputRef}
          />

          <SessionList
            rooms={rooms}
            fetchRooms={fetchRooms}
            currentUser={currentUser}
            handleDeleteRoom={handleDeleteRoom}
            handleJoinClick={handleJoinClick}
            formatTime={formatTime}
          />
        </div>

        <ProfileModal
          customizingProfile={customizingProfile}
          setCustomizingProfile={setCustomizingProfile}
          profileDisplayName={profileDisplayName}
          setProfileDisplayName={setProfileDisplayName}
          profileAvatarUrl={profileAvatarUrl}
          setProfileAvatarUrl={setProfileAvatarUrl}
          currentUser={currentUser}
          getInitials={getInitials}
          handleSaveProfile={handleSaveProfile}
          notification={notification}
          loading={loading}
          fileInputRef={fileInputRef}
        />
      </div>
    </>
  );
}


