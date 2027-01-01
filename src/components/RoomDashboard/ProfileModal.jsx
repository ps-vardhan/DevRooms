import { Avatar } from "@mui/material";
import { Camera, UserPen, X } from "lucide-react";
import { DevroomCard } from "../ui/DevroomCard.jsx";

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
  fileInputRef,
}) {
  if (!customizingProfile) return null;

  return (
    <div
      className="customization-modal-overlay"
      onClick={() => !loading && setCustomizingProfile(false)}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        background: "rgba(5, 7, 12, 0.72)",
        backdropFilter: "blur(6px)",
      }}>
      <div
        className="customization-modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "560px",
          height: "auto",
          padding: 0,
          background: "transparent",
          border: "none",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.65)",
        }}>
        <DevroomCard
          name="Customize Profile"
          icon={<UserPen size={16} />}
          color="#7c3aed"
          headerActions={
            <button
              type="button"
              disabled={loading}
              onClick={() => setCustomizingProfile(false)}
              title="Close"
              style={{
                background: "transparent",
                border: "none",
                color: "rgba(255, 255, 255, 0.5)",
                fontSize: "13px",
                cursor: loading ? "not-allowed" : "pointer",
                padding: "2px 6px",
                lineHeight: 1,
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "rgba(255, 255, 255, 0.5)")
              }>
              <X size={16} />
            </button>
          }>
          <div style={{ padding: "28px 32px", textAlign: "left" }}>
            {notification && (
              <div
                className={`notification ${notification.type}`}
                style={{ marginBottom: "18px", fontSize: "13px" }}>
                {notification.message}
              </div>
            )}
            <form
              onSubmit={handleSaveProfile}
              style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "20px",
                }}>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setProfileAvatarUrl(reader.result);
                      };
                      reader.readAsDataURL(file);
                    }
                    e.target.value = "";
                  }}
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    position: "relative",
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                  title="Click to upload photo">
                  <Avatar
                    src={profileAvatarUrl}
                    alt={profileDisplayName}
                    sx={{
                      width: 72,
                      height: 72,
                      fontSize: "24px",
                      fontWeight: "700",
                      bgcolor: "#7c3aed",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.4)",
                      transition: "opacity 0.2s",
                      "&:hover": { opacity: 0.8 },
                    }}>
                    {getInitials({
                      displayName: profileDisplayName,
                      name: currentUser?.name,
                    })}
                  </Avatar>
                  <span
                    style={{
                      position: "absolute",
                      bottom: -2,
                      right: -2,
                      width: "22px",
                      height: "22px",
                      borderRadius: "50%",
                      background: "#111827",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      color: "#c4b5fd",
                      fontSize: "10px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}>
                    <Camera size={12} />
                  </span>
                </div>

                <div
                  className="form-group"
                  style={{ flex: 1, gap: "6px", margin: 0 }}>
                  <label
                    className="form-label"
                    style={{
                      fontSize: "11px",
                      color: "rgba(255, 255, 255, 0.55)",
                      fontWeight: "600",
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}>
                    Display Name
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      background: "rgba(255, 255, 255, 0.03)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                      borderRadius: "8px",
                      color: "#fff",
                      fontSize: "14px",
                      padding: "11px 14px",
                    }}
                    value={profileDisplayName}
                    onChange={(e) => setProfileDisplayName(e.target.value)}
                    placeholder="Enter Display name"
                  />
                </div>
              </div>{" "}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  paddingTop: "16px",
                  borderTop: "1px solid rgba(255, 255, 255, 0.06)",
                }}>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => setCustomizingProfile(false)}
                  style={{
                    background: "transparent",
                    border: "1px solid rgba(255, 255, 255, 0.12)",
                    color: "rgba(255, 255, 255, 0.8)",
                    fontSize: "13px",
                    fontWeight: 500,
                    padding: "9px 18px",
                    borderRadius: "8px",
                    cursor: loading ? "not-allowed" : "pointer",
                    opacity: loading ? 0.6 : 1,
                  }}>
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="submit-btn"
                  style={{
                    margin: 0,
                    width: "auto",
                    fontSize: "13px",
                    fontWeight: 600,
                    padding: "9px 20px",
                    borderRadius: "8px",
                    border: "none",
                    boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)",
                    opacity: loading ? 0.7 : 1,
                    cursor: loading ? "not-allowed" : "pointer",
                  }}>
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </DevroomCard>
      </div>
    </div>
  );
}

