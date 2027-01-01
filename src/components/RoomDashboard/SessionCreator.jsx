export default function SessionCreator({
  newRoomName,
  setNewRoomName,
  newRoomPassword = "",
  setNewRoomPassword,
  directRoomId,
  setDirectRoomId,
  joinRoomPassword = "",
  setJoinRoomPassword,
  handleCreateRoom,
  handleJoinDirect,
  loading,
  roomNameInputRef,
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        height: "100%",
        overflowY: "auto",
        paddingRight: "4px",
      }}>
      <div className="devroom-card">
        <div
          className="devroom-card-info"
          style={{ padding: "20px", textAlign: "left" }}>
          <h4
            style={{
              margin: "0 0 16px 0",
              fontSize: "20px",
              fontWeight: "800",
              background: "linear-gradient(135deg, #7c3aed 0%, #000000 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: "1.5px",
              textTransform: "uppercase",
            }}>
            CREATE
          </h4>
          <form
            onSubmit={handleCreateRoom}
            style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div className="form-group" style={{ gap: "8px" }}>
              <label
                className="form-label"
                style={{
                  fontSize: "13px",
                  color: "#9ca3af",
                  fontWeight: "500",
                }}>
                Session Name
              </label>
              <input
                ref={roomNameInputRef}
                type="text"
                className="form-input"
                style={{
                  background: "rgba(0, 0, 0, 0.2)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  color: "#fff",
                  fontSize: "14.5px",
                  padding: "12px 14px",
                }}
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                required
                placeholder="e.g. Algorithms"
              />
            </div>

            <div className="form-group" style={{ gap: "8px" }}>
              <label
                className="form-label"
                style={{
                  fontSize: "13px",
                  color: "#9ca3af",
                  fontWeight: "500",
                }}>
                Session Password
              </label>
              <input
                type="password"
                className="form-input"
                style={{
                  background: "rgba(0, 0, 0, 0.2)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  color: "#fff",
                  fontSize: "14.5px",
                  padding: "12px 14px",
                }}
                value={newRoomPassword}
                onChange={(e) => setNewRoomPassword?.(e.target.value)}
                required
                placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
              />
            </div>

            <button
              type="submit"
              className="submit-btn"
              disabled={loading}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                fontSize: "14.5px",
                padding: "12px 0",
                borderRadius: "12px",
                width: "100%",
                cursor: loading ? "not-allowed" : "pointer",
                border: "none",
                boxShadow: "0 4px 15px rgba(170, 59, 255, 0.25)",
              }}>
              {loading ? <div className="spinner"></div> : "+ Create Session"}
            </button>
          </form>
        </div>
      </div>

      <div className="devroom-card">
        <div
          className="devroom-card-info"
          style={{ padding: "28px", textAlign: "left" }}>
          <h4
            style={{
              margin: "0 0 16px 0",
              fontSize: "20px",
              fontWeight: "800",
              background: "linear-gradient(135deg, #7c3aed 0%, #000000 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: "1.5px",
              textTransform: "uppercase",
            }}>
            JOIN
          </h4>
          <form
            onSubmit={handleJoinDirect}
            style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div className="form-group" style={{ gap: "8px" }}>
              <label
                className="form-label"
                style={{
                  fontSize: "13px",
                  color: "#9ca3af",
                  fontWeight: "500",
                }}>
                Session ID
              </label>
              <input
                type="text"
                className="form-input"
                style={{
                  background: "rgba(0, 0, 0, 0.2)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  color: "#fff",
                  fontSize: "14.5px",
                  padding: "12px 14px",
                }}
                value={directRoomId}
                onChange={(e) => setDirectRoomId(e.target.value)}
                required
                placeholder="Session ID here"
              />
            </div>

            <div className="form-group" style={{ gap: "8px" }}>
              <label
                className="form-label"
                style={{
                  fontSize: "13px",
                  color: "#9ca3af",
                  fontWeight: "500",
                }}>
                Session Password
              </label>
              <input
                type="password"
                className="form-input"
                style={{
                  background: "rgba(0, 0, 0, 0.2)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  color: "#fff",
                  fontSize: "14.5px",
                  padding: "12px 14px",
                }}
                value={joinRoomPassword}
                onChange={(e) => setJoinRoomPassword?.(e.target.value)}
                required
                placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
              />
            </div>

            <button
              type="submit"
              className="submit-btn"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                fontSize: "14.5px",
                padding: "12px 0",
                borderRadius: "12px",
                width: "100%",
                cursor: loading ? "not-allowed" : "pointer",
                border: "none",
                boxShadow: "0 4px 15px rgba(170, 59, 255, 0.25)",
              }}>
              âž” Join Session
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

