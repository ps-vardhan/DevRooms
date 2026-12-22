import React from 'react';

export default function Header({ roomId, isHost, currentUser, users, handleLeave }) {
    return (
        <header className="experiment-header">
            <div className="header-inner">
                <div className="header-left">
                    <div className="logo-container" style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                        <img src="/collaboration.png" alt="Devrooms Icon" style={{ width: '22px', height: '22px', marginRight: '8px', borderRadius: '4px', objectFit: 'contain' }} />
                        <span className="logo">Devrooms</span>
                    </div>
                    <span 
                        className="room-id" 
                        style={{ cursor: 'pointer' }}
                        title={`Click to copy Session ID: #${roomId}`}
                        onClick={(e) => {
                            navigator.clipboard.writeText(roomId);
                            const original = e.target.innerText;
                            e.target.innerText = 'Copied!';
                            setTimeout(() => {
                                e.target.innerText = original;
                            }, 1200);
                        }}
                        onMouseEnter={(e) => { e.target.innerText = `#${roomId}` }}
                        onMouseLeave={(e) => { e.target.innerText = 'sessionID' }}
                    >
                        sessionID
                    </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {isHost ? (
                        <>
                            {/* Host red tag with crown icon and name */}
                            <div style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                color: '#ef4444',
                                background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                padding: '4px 10px',
                                borderRadius: '15px',
                                fontSize: '11px',
                                fontWeight: 600,
                                userSelect: 'none'
                            }}>
                                <i className="fa-solid fa-crown" style={{ color: '#ef4444' }}></i>
                                {currentUser?.displayName || currentUser?.firstName || 'Host'}
                            </div>
                            {/* Single green participant badge showing count of participants (excluding host) */}
                            <div style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                color: '#10b981',
                                background: 'rgba(16, 185, 129, 0.1)',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                                padding: '4px 10px',
                                borderRadius: '15px',
                                fontSize: '11px',
                                fontWeight: 600,
                                userSelect: 'none'
                            }}>
                                <i className="fa-solid fa-user" style={{ color: '#10b981' }}></i>
                                {users.filter(u => u.name && u.name !== (currentUser?.displayName || currentUser?.firstName)).length}
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Participant only: green tag, user icon, and name */}
                            <div style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                color: '#10b981',
                                background: 'rgba(16, 185, 129, 0.1)',
                                border: '1px solid rgba(16, 185, 129, 0.3)',
                                padding: '4px 10px',
                                borderRadius: '15px',
                                fontSize: '11px',
                                fontWeight: 600,
                                userSelect: 'none'
                            }}>
                                <i className="fa-solid fa-user" style={{ color: '#10b981' }}></i>
                                {currentUser?.displayName || currentUser?.firstName || 'Me'}
                            </div>
                        </>
                    )}
                    <button className="btn-end-session" onClick={handleLeave}>
                        <span className="logout-btn-glow"></span>
                        {isHost ? 'End Session' : 'Leave'}
                    </button>
                </div>
            </div>
        </header>
    );
}
