import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import "./App.css";
import RoomDashboard from "./components/RoomDashboard.jsx";
import { YjsProvider } from "./providers/YjsContext.jsx";

const CodingRoom = lazy(() => import("./components/CodingRoom.jsx"));

const safeParseJson = async (response) => {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { message: text || "Server returned an invalid response." };
  }
};

const getInitialRoomId = () => {
  const params = new URLSearchParams(window.location.search);
  return params.get("room") || null;
};

const getInitialRoomPassword = () => {
  return sessionStorage.getItem("devrooms_room_password") || "";
};

function FormField({ id, label, ...inputProps }) {
  return (
    <div className="form-group">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>
      <input id={id} className="form-input" {...inputProps} />
    </div>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState("login"); // 'login' or 'signup'
  const [name, setName] = useState("");
  const [emailId, setEmailId] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [currentRoomId, setCurrentRoomId] = useState(getInitialRoomId);
  const [currentRoomPassword, setCurrentRoomPassword] = useState(
    getInitialRoomPassword,
  );
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [notification, setNotification] = useState(null);

  const updateRoomId = useCallback((roomId, password = "") => {
    setCurrentRoomId(roomId);
    const nextPassword = roomId ? password : "";
    setCurrentRoomPassword(nextPassword);

    if (roomId && nextPassword) {
      sessionStorage.setItem("devrooms_room_password", nextPassword);
    } else if (!roomId) {
      sessionStorage.removeItem("devrooms_room_password");
    }

    const url = new URL(window.location.href);
    if (roomId) {
      url.searchParams.set("room", roomId);
    } else {
      url.searchParams.delete("room");
    }
    window.history.pushState({}, "", url);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const nextRoomId = getInitialRoomId();
      setCurrentRoomId(nextRoomId);
      setCurrentRoomPassword(nextRoomId ? getInitialRoomPassword() : "");
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    fetch("/api/profile", { credentials: "include" })
      .then(async (res) => {
        if (res.ok) return safeParseJson(res);
        throw new Error("No Active Session");
      })
      .then((data) => {
        setUser(data);
      })
      .catch(() => {
      })
      .finally(() => {
        setCheckingSession(false);
      });
  }, []);

  const clearAuthForm = () => {
    setName("");
    setEmailId("");
    setPassword("");
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setNotification(null);
    clearAuthForm();
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setNotification(null);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailId: emailId.trim(), password }),
      });
      const data = await safeParseJson(response);

      if (!response.ok) {
        throw new Error(data.message || "Invalid Email or Password.");
      }

      setUser({
        _id: data._id,
        name: data.name,
        emailId: data.emailId,
        avatarUrl: data.avatarUrl || "",
        displayName: data.displayName || "",
      });
      setPassword("");
      setNotification({
        type: "success",
        message: `Welcome back, ${data.name}!`,
      });
    } catch (err) {
      setNotification({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setNotification(null);

    const cleanName = name.trim();
    if (cleanName.length < 3 || cleanName.length > 50) {
      setNotification({
        type: "error",
        message: "Name must be between 3 and 50 characters.",
      });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          emailId: emailId.trim(),
          password,
        }),
      });
      const data = await safeParseJson(response);

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setNotification({
        type: "success",
        message: "Registered! Logging in",
      });

      const loginResponse = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ emailId: emailId.trim(), password }),
      });
      const loginData = await safeParseJson(loginResponse);

      if (loginResponse.ok) {
        setUser({
          _id: loginData._id,
          name: loginData.name,
          emailId: loginData.emailId,
          avatarUrl: loginData.avatarUrl || "",
          displayName: loginData.displayName || "",
        });
        clearAuthForm();
      } else {
        handleTabChange("login");
      }
    } catch (err) {
      setNotification({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/logout", {
        method: "POST",
        credentials: "include",
      });
      if (response.ok) {
        setUser(null);
        updateRoomId(null); // Clear active room on logout
        setNotification({
          type: "success",
          message: "Logged out!",
        });
      } else {
        throw new Error("Logout failed.");
      }
    } catch (err) {
      setNotification({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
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

  if (user) {
    return (
      <div className="auth-page-wrapper">
        {notification && (
          <div
            className={`notification ${notification.type}`}
            style={{
              position: "fixed",
              top: "16px",
              right: "16px",
              zIndex: 9999,
              maxWidth: "380px",
            }}>
            {notification.message}
          </div>
        )}
        {currentRoomId ? (
          <Suspense
            fallback={
              <div className="auth-page-wrapper loading-state">
                <div className="spinner" />
              </div>
            }>
            <YjsProvider
              roomId={currentRoomId}
              password={currentRoomPassword}
              currentUser={user}
              onForcedLeave={({ reason } = {}) => {
                updateRoomId(null);
                setNotification({
                  type: reason === "Room finished" ? "info" : "error",
                  message:
                    reason === "Room finished"
                      ? "This session has ended."
                      : "You were removed by the teacher.",
                });
              }}>
              <CodingRoom
                roomId={currentRoomId}
                roomPassword={currentRoomPassword}
                currentUser={user}
                onLeaveRoom={() => updateRoomId(null)}
                onUpdateUser={(updatedUser) =>
                  setUser((prev) => ({ ...prev, ...updatedUser }))
                }
              />
            </YjsProvider>
          </Suspense>
        ) : (
          <RoomDashboard
            onJoinRoom={(roomId, password) => updateRoomId(roomId, password)}
            onLogout={handleLogout}
            currentUser={user}
            onUpdateUser={(updatedUser) =>
              setUser((prev) => ({
                ...prev,
                ...updatedUser,
              }))
            }
          />
        )}
      </div>
    );
  }

  return (
    <div className="auth-page-wrapper">
      <div className="spline-wrapper">
        <spline-viewer url="https://prod.spline.design/vXJGfI8PvRdNKeEx/scene.splinecode"></spline-viewer>
      </div>

      <div className="auth-form-side">
        <div className="auth-card">
          <div className="auth-header">
            <h1 className="auth-title">DevRooms</h1>
            <p className="auth-subtitle">Code Together, Learn Faster</p>
          </div>

          <div className="toggle-switch" style={{ margin: "0 auto 28px auto" }}>
            <input
              type="checkbox"
              id="auth-toggle-cb"
              className="checkbox"
              checked={activeTab === "signup"}
              onChange={() =>
                handleTabChange(activeTab === "login" ? "signup" : "login")
              }
            />
            <span className="slider"></span>
            <label
              htmlFor="auth-toggle-cb"
              className="tab-label tab-label-signin">
              Sign In
            </label>
            <label
              htmlFor="auth-toggle-cb"
              className="tab-label tab-label-register">
              Register
            </label>
          </div>

          {notification && (
            <div className={`notification ${notification.type}`}>
              {notification.message}
            </div>
          )}

          {activeTab === "login" ? (
            <form onSubmit={handleLogin} className="auth-form">
              <FormField
                id="login-email"
                label="Email"
                type="email"
                value={emailId}
                onChange={(e) => setEmailId(e.target.value)}
                required
                placeholder="name@example.com"
              />
              <FormField
                id="login-password"
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
              />
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? <span className="spinner"></span> : "Sign In"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="auth-form">
              <FormField
                id="signup-name"
                label="Full Name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                minLength={3}
                maxLength={50}
                required
                placeholder="Your Name"
              />
              <FormField
                id="signup-email"
                label="Email Address"
                type="email"
                value={emailId}
                onChange={(e) => setEmailId(e.target.value)}
                required
                placeholder="name@example.com"
              />
              <FormField
                id="signup-password"
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={15}
                maxLength={72}
                required
                placeholder="Atleast 15 chars"
              />
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? (
                  <span className="spinner"></span>
                ) : (
                  "Register Account"
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
