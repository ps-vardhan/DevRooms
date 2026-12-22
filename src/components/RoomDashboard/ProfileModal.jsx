import React from 'react';
import { Avatar } from '@mui/material';

export default function ProfileModal({
    customizingProfile,
    setCustomizingProfile,
    profileDisplayName,
    setProfileDisplayName,
    profileAvatarUrl,
    setProfileAvatarUrl,
    currentUser,
    getInitials,
    handleSaveProfile,
    notification,
    loading,
    fileInputRef
}) {
    if (!customizingProfile) return null;

    return (
        <div className="customization-modal-overlay">
            <div className="customization-modal-content devroom-card" style={{ padding: 0 }}>
                <div className="devroom-card-info" style={{ padding: '28px', textAlign: 'left' }}>
                    <h4 style={{ margin: '0 0 16px 0', fontSize: '20px', fontWeight: '800', background: 'linear-gradient(135deg, #7c3aed 0%, #000000 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                        CUSTOMIZE PROFILE
                    </h4>

                    {notification && (
                        <div className={`notification ${notification.type}`} style={{ marginBottom: '16px' }}>
                            {notification.message}
                        </div>
                    )}
                    
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            accept="image/*" 
                            style={{ display: 'none' }} 
                            onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                        setProfileAvatarUrl(reader.result); // Base64 encoding
                                    };
                                    reader.readAsDataURL(file);
                                }
                            }}
                        />
                        <div 
                            onClick={() => fileInputRef.current.click()} 
                            style={{ position: 'relative', cursor: 'pointer' }}
                            title="Click to upload profile photo"
                        >
                            <Avatar 
                                src={profileAvatarUrl} 
                                alt={profileDisplayName}
                                sx={{ 
                                    width: 80, 
                                    height: 80, 
                                    fontSize: '32px', 
                                    fontWeight: '700', 
                                    bgcolor: '#7c3aed',
                                    border: '2px solid rgba(255, 255, 255, 0.2)',
                                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
                                    transition: 'opacity 0.2s',
                                    '&:hover': {
                                        opacity: 0.8
                                    }
                                }}
                            >
                                {getInitials({ displayName: profileDisplayName, firstName: currentUser.firstName, lastName: currentUser.lastName })}
                            </Avatar>
                        </div>
                        
                        <span style={{ fontSize: '13px', color: '#9ca3af', textAlign: 'center' }}>
                            Click the avatar icon to change photo
                        </span>
                    </div>
 
                    <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div className="form-group" style={{ gap: '8px' }}>
                            <label className="form-label" style={{ fontSize: '13px', color: '#9ca3af', fontWeight: '500' }}>Display Name</label>
                            <input 
                                type="text" 
                                className="form-input" 
                                style={{
                                    background: 'rgba(0, 0, 0, 0.2)',
                                    border: '1px solid rgba(255, 255, 255, 0.1)',
                                    color: '#fff',
                                    fontSize: '14.5px',
                                    padding: '12px 14px'
                                }}
                                value={profileDisplayName}
                                onChange={(e) => setProfileDisplayName(e.target.value)}
                                placeholder="Enter your display name"
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                            <button 
                                type="button" 
                                onClick={() => setCustomizingProfile(false)}
                                style={{
                                    flex: 1,
                                    background: 'transparent',
                                    border: '1px solid rgba(255, 255, 255, 0.15)',
                                    color: '#fff',
                                    padding: '12px 0',
                                    borderRadius: '12px',
                                    cursor: 'pointer'
                                }}
                            >
                                Cancel
                            </button>
                            
                            <button 
                                type="submit" 
                                className="submit-btn" 
                                style={{ 
                                    flex: 1, 
                                    margin: 0, 
                                    padding: '12px 0', 
                                    borderRadius: '12px',
                                    border: 'none',
                                    boxShadow: '0 4px 15px rgba(170, 59, 255, 0.25)' 
                                }}
                            >
                                Save Profile
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
