import React from 'react';

export default function SessionList({
    rooms,
    fetchRooms,
    currentUser,
    handleDeleteRoom,
    handleJoinClick,
    formatTime
}) {
    return (
        <div className="devroom-card">
            <div className="devroom-card-info" style={{
                padding: '28px',
                minHeight: '410px',
                display: 'flex',
                flexDirection: 'column',
                textAlign: 'left'
            }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                    <h4 style={{ margin: 0, fontSize: '20px', fontWeight: '800', background: 'linear-gradient(135deg, #7c3aed 0%, #000000 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                        SESSIONS
                    </h4>
                    <button onClick={fetchRooms} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#9ca3af', padding: '4px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.8 }}>
                            <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                        </svg>
                    </button>
                </div>

                {/* Room list layout */}
                {rooms.length === 0 ? (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', gap: '16px', padding: '40px 0' }}>
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.25, color: '#c084fc' }}>
                            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                            <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                            <path d="m10 13 2 2 4-4" />
                        </svg>
                        <div style={{ textAlign: 'center' }}>
                            <span style={{ fontSize: '14.5px', fontWeight: '600', color: '#f3f4f6', display: 'block', marginBottom: '4px' }}>No active rooms yet</span>
                            <span style={{ fontSize: '13px', color: '#9ca3af' }}>Create a session to begin live coding.</span>
                        </div>
                    </div>
                ) : (
                    <div className="rooms-list-scroll" style={{ maxHeight: '420px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '4px' }}>
                        {rooms.map(room => {
                            const isUserHost = room.hostId && currentUser && room.hostId._id === currentUser._id;
                            return (
                                <div key={room.roomId} className="room-item-row" style={{
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'center', 
                                    padding: '16px 20px', 
                                    background: 'rgba(255, 255, 255, 0.02)', 
                                    borderRadius: '12px', 
                                    border: room.status !== 'finished' ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid rgba(255, 255, 255, 0.05)',
                                    transition: 'all 0.2s ease',
                                    boxSizing: 'border-box'
                                }}>
                                    <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        <div style={{ fontWeight: '600', color: '#fff', fontSize: '15px' }}>
                                            {room.name}
                                        </div>
                                        
                                        <div style={{ fontSize: '12.5px', color: '#9ca3af', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                            {/* Small Avatar icon */}
                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.6 }}>
                                                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                                                <circle cx="12" cy="7" r="4" />
                                            </svg>
                                            <span>{room.hostId ? (room.hostId.displayName || room.hostId.firstName) : 'Unknown'}</span>
                                            <span style={{ opacity: 0.3 }}>•</span>
                                            {room.status === 'finished' ? (
                                                <span>Ended {formatTime(room.updatedAt)}</span>
                                            ) : (
                                                <span>Started {formatTime(room.createdAt)}</span>
                                            )}
                                            
                                            {/* Finished Badge Stats */}
                                            {room.status === 'finished' && (
                                                <>
                                                    <span style={{ opacity: 0.3 }}>•</span>
                                                    <span style={{
                                                        fontSize: '11px',
                                                        background: 'rgba(192, 132, 252, 0.1)',
                                                        color: '#c084fc',
                                                        padding: '2px 8px',
                                                        borderRadius: '4px',
                                                        fontWeight: '600'
                                                    }}>
                                                        {(room.sessionMetadata && room.sessionMetadata.language) || 'JavaScript'}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action buttons on right */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        {room.status === 'finished' ? (
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span style={{
                                                    fontSize: '11px',
                                                    color: '#9ca3af',
                                                    background: 'rgba(255, 255, 255, 0.06)',
                                                    padding: '4px 10px',
                                                    borderRadius: '6px',
                                                    fontWeight: '600'
                                                }}>
                                                    Finished
                                                </span>

                                                {/* Hover Trash Button for Host */}
                                                {isUserHost && (
                                                    <button 
                                                        onClick={() => handleDeleteRoom(room.roomId)}
                                                        className="delete-room-btn"
                                                        title="Delete Room"
                                                        style={{
                                                            background: 'none',
                                                            border: 'none',
                                                            cursor: 'pointer',
                                                            padding: '6px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center'
                                                        }}
                                                    >
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M3 6h18" />
                                                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                                        </svg>
                                                    </button>
                                                )}
                                            </div>
                                        ) : (
                                            <button 
                                                onClick={() => handleJoinClick(room.roomId)}
                                                className="join-session-btn"
                                                style={{
                                                    background: 'rgba(16, 185, 129, 0.08)',
                                                    border: '1px solid rgba(16, 185, 129, 0.25)',
                                                    borderRadius: '8px',
                                                    padding: '6px 14px',
                                                    color: '#10b981',
                                                    fontSize: '12px',
                                                    fontWeight: '700',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s ease',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '4px'
                                                }}
                                            >
                                                <span>▷</span> Live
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
