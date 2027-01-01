import { Avatar } from "@mui/material";

export default function Header({
  currentUser,
  getInitials,
  setProfileDisplayName,
  setProfileAvatarUrl,
  setNotification,
  setCustomizingProfile,
  onLogout,
}) {
  const displayName = currentUser?.displayName || currentUser?.name || "User";
  return (
    <header
      className="devroom-navbar"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "16px",
        marginBottom: "14px",
        paddingBottom: "10px",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
      }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: "3px",
          flexWrap: "wrap",
        }}>
        <h1
          className="devrooms-title-text"
          style={{ margin: 0, fontSize: "28px", lineHeight: 1.05 }}>
          DEVROOMS
        </h1>
        <span
          style={{
            fontSize: "13.5px",
            fontWeight: 500,
            letterSpacing: "0.03em",
            color: "rgba(192, 132, 252, 0.8)",
          }}>
          Code Together, Learn Faster.
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <button
          type="button"
          onClick={() => {
            setProfileDisplayName(currentUser?.displayName || "");
            setProfileAvatarUrl(currentUser?.avatarUrl || "");
            setNotification(null);
            setCustomizingProfile(true);
          }}
          className="navbar-profile-btn logout-3d-btn"
          style={{
            height: "38px",
            padding: "0 14px 0 6px",
            borderRadius: "12px",
            display: "inline-flex",
            alignItems: "center",
            background: "rgba(124, 58, 237, 0.12)",
            border: "1px solid rgba(167, 139, 250, 0.35)",
          }}>
          <span
            className="logout-btn-glow"
            style={{ borderRadius: "12px" }}></span>
          <Avatar
            src={currentUser?.avatarUrl}
            alt={displayName}
            sx={{
              width: 26,
              height: 26,
              borderRadius: "8px",
              fontSize: "11px",
              fontWeight: "700",
              bgcolor: "#7c3aed",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              marginRight: "9px",
            }}>
            {getInitials(currentUser)}
          </Avatar>
          <span
            style={{
              fontSize: "13.5px",
              color: "#fff",
              fontWeight: "600",
            }}>
            {displayName}
          </span>
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="navbar-logout-btn logout-3d-btn"
          style={{
            height: "38px",
            padding: "0 16px",
            borderRadius: "12px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "13.5px",
            fontWeight: "600",
            color: "#fca5a5",
            background: "rgba(239, 68, 68, 0.12)",
            border: "1px solid rgba(248, 113, 113, 0.38)",
            boxShadow: "0 4px 14px rgba(239, 68, 68, 0.15)",
          }}>
          <span className="logout-btn-glow"></span>
          LogOut
        </button>
      </div>
    </header>
  );
}
