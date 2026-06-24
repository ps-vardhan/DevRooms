import React, { useState, useEffect, useRef } from 'react';
import Header from './RoomDashboard/Header.jsx';
import ProfileModal from './RoomDashboard/ProfileModal.jsx';
import SessionCreator from './RoomDashboard/SessionCreator.jsx';
import SessionList from './RoomDashboard/SessionList.jsx';

export default function RoomDashboard({ onJoinRoom, onLogout, currentUser, onUpdateUser }) {
    const [rooms, setRooms] = useState([]);
    const [newRoomName, setNewRoomName] = useState('');
    const [directRoomId, setDirectRoomId] = useState('');
    const [loading, setLoading] = useState(false);
    const [notification, setNotification] = useState(null);

    // Profile Customization Modal States
    const [customizingProfile, setCustomizingProfile] = useState(false);
    const [profileDisplayName, setProfileDisplayName] = useState('');
    const [profileAvatarUrl, setProfileAvatarUrl] = useState('');

    const roomNameInputRef = useRef(null);
    const fileInputRef = useRef(null);

    const fetchRooms = async () => {
        try {
            const response = await fetch('/api/rooms');
            const data = await response.json();
            if (response.ok) {
                setRooms(data.data || []);
            }
        } catch (err) {
            console.error("Error fetching rooms:", err);
        }
    };

    useEffect(() => {
        fetchRooms();
        const interval = setInterval(fetchRooms, 8000);
        return () => clearInterval(interval);
    }, []);

    // QoL: Auto-focus Session name input
    useEffect(() => {
        if (roomNameInputRef.current) {
            roomNameInputRef.current.focus();
        }
    }, []);

    const handleCreateRoom = async (e) => {
        e.preventDefault();
        const trimmedName = newRoomName.trim();
        
        // Zod-like Frontend Validation (min 5, max 50 characters)
        if (trimmedName.length < 5) {
            setNotification({
                type: 'error',
                message: "Session name is too short. It must be at least 5 characters long."
            });
            return;
        }
        if (trimmedName.length > 50) {
            setNotification({
                type: 'error',
                message: "Session name is too long. It must be under 50 characters."
            });
            return;
        }

        setLoading(true);
        setNotification(null);

        try {
            const response = await fetch('/api/rooms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: trimmedName })
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || "Failed to create room.");
            }
            setNewRoomName('');
            onJoinRoom(data.data.roomId);
        } catch (err) {
            setNotification({ type: 'error', message: err.message });
        } finally {
            setLoading(false);
        }
    };

    const handleJoinClick = (roomId) => {
        onJoinRoom(roomId);
    };

    const handleJoinDirect = (e) => {
        e.preventDefault();
        if (!directRoomId.trim()) return;
        onJoinRoom(directRoomId.trim());
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        const trimmedName = profileDisplayName.trim();

        if (trimmedName !== '' && (trimmedName.length < 2 || trimmedName.length > 30)) {
            setNotification({ type: 'error', message: "Display name must be between 2 and 30 characters." });
            return;
        }

        try {
            setLoading(true);
            const response = await fetch('/api/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    displayName: trimmedName,
                    avatarUrl: profileAvatarUrl
                })
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || "Failed to update profile.");
            }

            if (onUpdateUser) {
                onUpdateUser(data.data);
            }

            setCustomizingProfile(false);
        } catch (err) {
            setNotification({ type: 'error', message: err.message });
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteRoom = async (roomId) => {
        if (!window.confirm("Are you sure you want to delete this room?")) return;
        try {
            const response = await fetch(`/api/rooms/${roomId}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (response.ok) {
                setNotification({ type: 'success', message: "Room deleted successfully." });
                fetchRooms();
            } else {
                throw new Error(data.message || "Failed to delete room.");
            }
        } catch (err) {
            setNotification({ type: 'error', message: err.message });
        }
    };

    // Helper to extract initials for avatar
    const getInitials = (user) => {
        if (!user) return 'U';
        if (user.displayName) {
            const parts = user.displayName.trim().split(/\s+/);
            const first = parts[0] ? parts[0][0].toUpperCase() : '';
            const last = parts[1] ? parts[1][0].toUpperCase() : '';
            return first + last || first || 'U';
        }
        const first = user.firstName ? user.firstName[0].toUpperCase() : '';
        const last = user.lastName ? user.lastName[0].toUpperCase() : '';
        return first + last || first || 'U';
    };

    // Helper to format ISO time
    const formatTime = (isoString) => {
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <div className="devroom-dashboard" style={{ width: '100%', maxWidth: '1080px', margin: '0 auto', padding: '30px 20px', boxSizing: 'border-box' }}>
            
            {/* Top Navigation Bar */}
            <Header 
                currentUser={currentUser}
                getInitials={getInitials}
                setProfileDisplayName={setProfileDisplayName}
                setProfileAvatarUrl={setProfileAvatarUrl}
                setNotification={setNotification}
                setCustomizingProfile={setCustomizingProfile}
                onLogout={onLogout}
            />

            {/* Sub-Header Area */}
            <div className="devroom-intro" style={{ textAlign: 'center', marginBottom: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div className="devrooms-title-container devroom-card" style={{ marginBottom: '16px' }}>
                    <div className="devroom-card-info" style={{ padding: '8px 36px', textAlign: 'center' }}>
                        <h1 className="devrooms-title-text">DEVROOMS</h1>
                    </div>
                </div>
                <p style={{ fontSize: '15px', color: '#9CA3AF', margin: '0 0 20px 0' }}>
                    Step into a live session. Code together, learn faster.
                </p>
            </div>

            {notification && (
                <div className={`notification ${notification.type}`} style={{ marginBottom: '24px', textAlign: 'left' }}>
                    {notification.message}
                </div>
            )}

            {/* Two-Column Workspace Layout */}
            <div className="dashboard-grid-layout" style={{ display: 'grid', gridTemplateColumns: '1.1fr 1.9fr', gap: '28px', alignItems: 'start' }}>
                
                {/* Left Column: Create & Join Cards */}
                <SessionCreator 
                    newRoomName={newRoomName}
                    setNewRoomName={setNewRoomName}
                    directRoomId={directRoomId}
                    setDirectRoomId={setDirectRoomId}
                    handleCreateRoom={handleCreateRoom}
                    handleJoinDirect={handleJoinDirect}
                    loading={loading}
                    roomNameInputRef={roomNameInputRef}
                />

                {/* Right Column: Sessions Card */}
                <SessionList 
                    rooms={rooms}
                    fetchRooms={fetchRooms}
                    currentUser={currentUser}
                    handleDeleteRoom={handleDeleteRoom}
                    handleJoinClick={handleJoinClick}
                    formatTime={formatTime}
                />
            </div>

            {/* Custom Profile Customization Glassmorphic Overlay Modal */}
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
    );
}
