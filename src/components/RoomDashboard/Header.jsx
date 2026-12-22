import React from 'react';
import { Avatar } from '@mui/material';

export default function Header({ 
    currentUser, 
    getInitials, 
    setProfileDisplayName, 
    setProfileAvatarUrl, 
    setNotification, 
    setCustomizingProfile, 
    onLogout 
}) {
    return (
        <div className="devroom-navbar" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '40px',
            paddingBottom: '20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
            <div></div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button 
                    onClick={() => {
                        setProfileDisplayName(currentUser.displayName || '');
                        setProfileAvatarUrl(currentUser.avatarUrl || '');
                        setNotification(null);
                        setCustomizingProfile(true);
                    }} 
                    className="navbar-profile-btn logout-3d-btn"
                    style={{ padding: '6px 16px 6px 6px' }}
                >
                    <span className="logout-btn-glow"></span>
                    <Avatar 
                        src={currentUser.avatarUrl} 
                        alt={currentUser.displayName || currentUser.firstName}
                        sx={{ 
                            width: 28, 
                            height: 28, 
                            fontSize: '11px', 
                            fontWeight: '700', 
                            bgcolor: '#7c3aed',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            marginRight: '8px'
                        }}
                    >
                        {getInitials(currentUser)}
                    </Avatar>
                    <span style={{ fontSize: '13.5px', color: '#fff', fontWeight: '500', marginRight: '6px' }}>
                        {currentUser.displayName ? currentUser.displayName : `${currentUser.firstName} ${currentUser.lastName || ''}`}
                    </span>
                </button>
                <button onClick={onLogout} className="navbar-logout-btn logout-3d-btn">
                    <span className="logout-btn-glow"></span>
                    Log out
                </button>
            </div>
        </div>
    );
}
