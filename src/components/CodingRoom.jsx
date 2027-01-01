import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Video, X } from "lucide-react";
import { Languages } from "../constants.js";
import { useMediasoup } from "../hooks/useMediasoup.js";
import { SharedDocContext } from "../providers/YjsContext.jsx";
import CanvasWorkspace from "./CodingRoom/CanvasWorkspace.jsx";
import CodeWorkspace from "./CodingRoom/CodeWorkspace.jsx";
import DescriptionWorkspace from "./CodingRoom/DescriptionWorkspace.jsx";
import Header from "./CodingRoom/Header.jsx";
import MediaPane from "./CodingRoom/MediaPane.jsx";
import ProfileModal from "./RoomDashboard/ProfileModal.jsx";
import FlowingLinesBackground from "./ui/FlowingLinesBackground.jsx";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const getInitials = (user) => {
  const name = user?.displayName || user?.name || "";
  if (!name.trim()) return "U";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0]?.toUpperCase() || "";
  const last =
    parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : "";
  return first + last || first || "U";
};

export default function CodingRoom({
  roomId,
  roomPassword,
  currentUser,
  onLeaveRoom,
  onUpdateUser,
}) {
  const [isMediaOpen, setIsMediaOpen] = useState(false);
  const {
    doc: sharedDoc,
    users = [],
    role,
    canvasWriters = [],
    allowStudentCanvas,
    refreshPermissions,
    roomPassword: contextRoomPassword,
  } = useContext(SharedDocContext);

  const effectiveRoomPassword = roomPassword || contextRoomPassword || "";

  const isHost = role === "teacher" || role === "host";

  const {
    isConnected: isMediaConnected,
    isMicOn,
    isCamOn,
    localStream,
    remoteStreams,
    toggleMic,
    toggleCam,
  } = useMediasoup({
    roomId,
    userId: currentUser?._id || currentUser?.id || currentUser?.displayName,
  });
  const canEditCanvas =
    isHost ||
    allowStudentCanvas === true ||
    (Array.isArray(canvasWriters) && canvasWriters.includes(currentUser?._id));

  const [editorLanguage, setEditorLanguage] = useState("Language");
  const [activeView, setActiveView] = useState("canvas"); // 'canvas' | 'code'

  const [problemDescription, setProblemDescription] = useState("");
  const [case1Input, setCase1Input] = useState("");
  const [case1Output, setCase1Output] = useState("");
  const [case2Input, setCase2Input] = useState("");
  const [case2Output, setCase2Output] = useState("");

  const [testPassedCount, setTestPassedCount] = useState(0);
  const testTotalCount = 2;
  const [executionError, setExecutionError] = useState(
    "Run the code to see output",
  );
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [runStatus, setRunStatus] = useState("idle"); // 'idle' | 'running' | 'success' | 'failed'
  const [hasRunCode, setHasRunCode] = useState(false);
  const [hasUsedAiReview, setHasUsedAiReview] = useState(false);
  const [aiOverviewText, setAiOverviewText] = useState("");
  const [isLoadingAiOverview, setIsLoadingAiOverview] = useState(false);

  const [activeSpeakers] = useState({});

  const [customizingProfile, setCustomizingProfile] = useState(false);
  const [profileDisplayName, setProfileDisplayName] = useState("");
  const [profileAvatarUrl, setProfileAvatarUrl] = useState("");
  const [profileNotification, setProfileNotification] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const fileInputRef = useRef(null);

  const canvasCleanupRef = useRef(null);
  const dragCleanupRef = useRef(null);

  const containerRef = useRef(null);
  const leftStackRef = useRef(null);
  const rightStackRef = useRef(null);
  const hHandleRef = useRef(null);

  const openProfileModal = () => {
    setProfileDisplayName(currentUser?.displayName || currentUser?.name || "");
    setProfileAvatarUrl(currentUser?.avatarUrl || "");
    setProfileNotification(null);
    setCustomizingProfile(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const trimmedName = profileDisplayName.trim();

    if (
      trimmedName !== "" &&
      (trimmedName.length < 2 || trimmedName.length > 50)
    ) {
      setProfileNotification({
        type: "error",
        message: "Display name must be at least 2 characters.",
      });
      return;
    }

    setSavingProfile(true);
    setProfileNotification(null);
    try {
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
      setCustomizingProfile(false);
    } catch (err) {
      setProfileNotification({ type: "error", message: err.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const executeCode = async () => {
    if (!sharedDoc) return;

    const sourceCode = sharedDoc.getText("monaco").toString();

    if (!sourceCode.trim()) {
      setRunStatus("failed");
      setExecutionError("Editor is empty. Write some code before running.");
      return;
    }

    setIsRunningCode(true);
    setRunStatus("running");
    setExecutionError("Running code...");

    try {
      const response = await fetch("http://127.0.0.1:4000/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: sourceCode,
          language: editorLanguage,
          testCases: [
            { input: case1Input, expectedOutput: case1Output },
            { input: case2Input, expectedOutput: case2Output },
          ],
        }),
      });

      const data = await response.json().catch(() => ({}));
      setHasRunCode(true);

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Runner returned an error.",
        );
      }

      const passed = data.passedCount ?? 0;
      const total = data.totalCount ?? testTotalCount;
      setTestPassedCount(passed);

      if (data.success || passed === total) {
        setRunStatus("success");
        setExecutionError(data.output || "All test cases passed.");
      } else {
        setRunStatus("failed");
        setExecutionError(
          data.stderr ||
            data.compile_output ||
            data.error ||
            data.output ||
            "Execution failed.",
        );
      }
    } catch (err) {
      setHasRunCode(true);
      setTestPassedCount(0);
      setRunStatus("failed");
      const isNetworkError =
        err instanceof TypeError || /fetch|network/i.test(err?.message || "");
      setExecutionError(
        isNetworkError
          ? "Local DevRooms Runner is not running on port 4000. Start the Docker container and try again."
          : err.message || "Execution failed.",
      );
    } finally {
      setIsRunningCode(false);
    }
  };

  const handleRunCode = () => executeCode("run");
  const handleSubmitCode = () => executeCode("submit");

  const handleAiReview = async () => {
    if (!hasRunCode || runStatus === "idle") {
      setExecutionError("Run the code once for an AI review.");
      return;
    }
    if (hasUsedAiReview) {
      setAiOverviewText(
        "AI review has been used for this session (limit: 1 per session).",
      );
      return;
    }
    if (!sharedDoc || isLoadingAiOverview) return;

    const sourceCode = sharedDoc.getText("monaco").toString();
    if (!sourceCode.trim()) {
      setExecutionError("Editor is empty. Write code for an AI review.");
      return;
    }

    setIsLoadingAiOverview(true);
    setAiOverviewText("");

    try {
      const response = await fetch(
        `/api/rooms/${encodeURIComponent(roomId)}/ai-review`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            sourceCode,
            language: editorLanguage,
            problemDescription,
            runStatus,
            executionOutput: executionError,
          }),
        },
      );

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || "Failed to generate AI review.");
      }

      setHasUsedAiReview(true);
      setAiOverviewText(
        data.data?.review || data.review || "No review returned.",
      );
    } catch (err) {
      setAiOverviewText(err.message || "Failed to generate AI review.");
    } finally {
      setIsLoadingAiOverview(false);
    }
  };

  const handlePushDescription = () => {
    if (!isHost || !sharedDoc) return;

    let formattedDesc = problemDescription.trim();
    if (!/input format:/i.test(formattedDesc)) {
      formattedDesc +=
        "\n\nInput Format:\nLine 1: integer n. Line 2: n space-separated integers.";
    }
    if (!/output format:/i.test(formattedDesc)) {
      formattedDesc +=
        "\n\nOutput Format:\nPrint the expected result to stdout.";
    }
    if (formattedDesc !== problemDescription) {
      setProblemDescription(formattedDesc);
    }

    const yDescMap = sharedDoc.getMap("description-data");
    sharedDoc.transact(() => {
      yDescMap.set("problemDescription", formattedDesc);
      yDescMap.set("case1Input", case1Input);
      yDescMap.set("case1Output", case1Output);
      yDescMap.set("case2Input", case2Input);
      yDescMap.set("case2Output", case2Output);
    });
  };

  useEffect(() => {
    if (!sharedDoc) return;
    const yDescMap = sharedDoc.getMap("description-data");

    const syncFromMap = () => {
      const desc = yDescMap.get("problemDescription");
      const c1In = yDescMap.get("case1Input");
      const c1Out = yDescMap.get("case1Output");
      const c2In = yDescMap.get("case2Input");
      const c2Out = yDescMap.get("case2Output");

      if (desc !== undefined) setProblemDescription(desc);
      if (c1In !== undefined) setCase1Input(c1In);
      if (c1Out !== undefined) setCase1Output(c1Out);
      if (c2In !== undefined) setCase2Input(c2In);
      if (c2Out !== undefined) setCase2Output(c2Out);
    };

    syncFromMap();

    const handleObserve = (event) => {
      if (event.transaction.local) return;
      syncFromMap();
    };

    yDescMap.observe(handleObserve);
    return () => yDescMap.unobserve(handleObserve);
  }, [sharedDoc]);

  const cleanupWorkspace = useCallback(() => {
    canvasCleanupRef.current?.();
    dragCleanupRef.current?.();
  }, []);

  useEffect(() => cleanupWorkspace, [cleanupWorkspace]);


  const prioritizedUsers = useMemo(() => {
    const getPriorityScore = (u) => {
      const uid = u.userId || u._id || u.id;
      if (u.role === "teacher" || u.role === "host") return 1;
      if (activeSpeakers[uid]) return 2;
      if (Array.isArray(canvasWriters) && canvasWriters.includes(uid)) return 3;
      return 4;
    };
    return [...users].sort((a, b) => getPriorityScore(a) - getPriorityScore(b));
  }, [users, activeSpeakers, canvasWriters]);

  const captureAndUploadSessionPdf = async () => {
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const canvasEl = document.querySelector(".tl-container");
      const editorEl = document.querySelector(".monaco-editor");
      const targets = [
        { el: canvasEl, label: "Canvas" },
        { el: editorEl, label: "Code Editor" },
      ].filter((t) => t.el && t.el.offsetWidth > 0 && t.el.offsetHeight > 0);

      if (targets.length === 0) return;

      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();

      for (let i = 0; i < targets.length; i++) {
        if (i > 0) pdf.addPage();
        const captured = await html2canvas(targets[i].el, {
          backgroundColor: "#0f172a",
          scale: 1.5,
          useCORS: true,
          logging: false,
        });
        const imgData = captured.toDataURL("image/png");
        const ratio = Math.min((pageW - 16) / captured.width, (pageH - 22) / captured.height);
        const w = captured.width * ratio;
        const h = captured.height * ratio;
        pdf.setFontSize(11);
        pdf.text(targets[i].label, 8, 10);
        pdf.addImage(imgData, "PNG", 8, 14, w, h);
      }

      const pdfBlob = pdf.output("blob");
      await fetch(`/api/rooms/${encodeURIComponent(roomId)}/pdf`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/pdf" },
        body: pdfBlob,
      });
    } catch (err) {
      console.error("Failed to capture/upload session PDF:", err);
    }
  };

  const handleLeave = async () => {
    await captureAndUploadSessionPdf();
    try {
      await fetch(`/api/rooms/${encodeURIComponent(roomId)}/leave`, {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Error leaving room on backend:", err);
    }
    onLeaveRoom();
  };

  const startResize = (handleRef, onMove) => (e) => {
    e.preventDefault();
    const handle = handleRef.current;
    handle?.classList.add("active");

    const handleMouseUp = () => {
      handle?.classList.remove("active");
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", handleMouseUp);
      dragCleanupRef.current = null;
    };

    dragCleanupRef.current = handleMouseUp;
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseDownH = (e) => {
    const containerRect = containerRef.current.getBoundingClientRect();
    startResize(hHandleRef, (moveEvent) => {
      const newWidth = clamp(
        moveEvent.clientX - containerRect.left,
        120,
        containerRect.width - 120,
      );
      if (leftStackRef.current) {
        leftStackRef.current.style.width = `${newWidth}px`;
      }
    })(e);
  };


  return (
    <div
      className="coding-room-root"
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        width: "100vw",
        background: "#090a10",
        overflow: "hidden",
        position: "relative",
      }}>
      <FlowingLinesBackground />
      <Header
        roomId={roomId}
        roomPassword={effectiveRoomPassword}
        isHost={isHost}
        currentUser={currentUser}
        users={users}
        onLeaveRoom={handleLeave}
        onOpenProfile={openProfileModal}
        allowStudentCanvas={allowStudentCanvas}
        refreshPermissions={refreshPermissions}
        activeView={activeView}
        onToggleView={() =>
          setActiveView((prev) => (prev === "canvas" ? "code" : "canvas"))
        }
        isMicMuted={!isMicOn}
        isAudioConnected={isMediaConnected}
        onToggleMic={toggleMic}
        isVideoOff={!isCamOn}
        onToggleVideo={toggleCam}
        prioritizedUsers={prioritizedUsers}
        activeSpeakers={activeSpeakers}
      />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          position: "relative",
          zIndex: 1,
          paddingTop: "8px",
          boxSizing: "border-box",
        }}>
        <div
          ref={containerRef}
          className="experiment-layout-flex"
          style={{ height: "100%", width: "100%" }}>
          <div
            ref={leftStackRef}
            id="left-stack"
            style={{
              width: "65%",
              minWidth: "120px",
              display: "flex",
              flexDirection: "column",
            }}>
            {activeView === "canvas" ? (
              <CanvasWorkspace
                sharedDoc={sharedDoc}
                canvasCleanupRef={canvasCleanupRef}
                readOnly={!canEditCanvas}
              />
            ) : (
              <>
                <div
                  id="left-top"
                  style={{
                    flex: 1,
                    minHeight: "80px",
                    display: "flex",
                    flexDirection: "column",
                  }}>
                  <CodeWorkspace
                    editorLanguage={editorLanguage}
                    setEditorLanguage={setEditorLanguage}
                    isRunningCode={isRunningCode}
                    runStatus={runStatus}
                    handleRunCode={handleRunCode}
                    handleSubmitCode={handleSubmitCode}
                    languagesList={Languages}
                    testPassedCount={testPassedCount}
                    testTotalCount={testTotalCount}
                    isLoadingAiOverview={isLoadingAiOverview}
                    aiOverviewText={aiOverviewText}
                    setAiOverviewText={setAiOverviewText}
                    setIsLoadingAiOverview={setIsLoadingAiOverview}
                    aiReviewUsed={hasUsedAiReview}
                    executionError={executionError}
                    handleAiReview={handleAiReview}
                  />
                </div>
              </>
            )}
          </div>

          <div
            ref={hHandleRef}
            className="resize-handle-h"
            onMouseDown={handleMouseDownH}>
            <div className="handle-bar-h" />
          </div>

          <div
            ref={rightStackRef}
            id="right-stack"
            style={{
              flex: 1,
              minWidth: "120px",
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              overflow: "hidden",
            }}>
            <div
              id="right-top"
              style={{
                position: "relative",
                flex: 1,
                minHeight: 0,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}>
              <DescriptionWorkspace
                isHost={isHost}
                problemDescription={problemDescription}
                setProblemDescription={setProblemDescription}
                case1Input={case1Input}
                setCase1Input={setCase1Input}
                case1Output={case1Output}
                setCase1Output={setCase1Output}
                case2Input={case2Input}
                setCase2Input={setCase2Input}
                case2Output={case2Output}
                setCase2Output={setCase2Output}
                handlePushDescription={handlePushDescription}
              />

              {isMediaOpen ? (
                <div
                  style={{
                    position: "absolute",
                    bottom: "16px",
                    right: "36px",
                    width: "340px",
                    height: "220px",
                    zIndex: 50,
                    boxShadow: "0 16px 40px rgba(0, 0, 0, 0.65)",
                    borderRadius: "12px",
                  }}>
                  <button
                    type="button"
                    onClick={() => setIsMediaOpen(false)}
                    title="Minimize Video"
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "12px",
                      zIndex: 55,
                      background: "rgba(255, 255, 255, 0.08)",
                      border: "1px solid rgba(255, 255, 255, 0.16)",
                      borderRadius: "6px",
                      color: "#e2e8f0",
                      width: "24px",
                      height: "24px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                    }}>
                    <X size={14} />
                  </button>
                  <MediaPane
                    isCamOn={isCamOn}
                    isMicOn={isMicOn}
                    isAudioConnected={isMediaConnected}
                    onToggleCam={toggleCam}
                    onToggleMic={toggleMic}
                    localStream={localStream}
                    remoteStreams={remoteStreams}
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsMediaOpen(true)}
                  title="Open Video & Audio"
                  style={{
                    position: "absolute",
                    bottom: "16px",
                    right: "36px",
                    zIndex: 50,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 14px",
                    borderRadius: "9999px",
                    background: "rgba(17, 24, 39, 0.92)",
                    border: "1px solid rgba(16, 185, 129, 0.45)",
                    color: "#a7f3d0",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    boxShadow: "0 10px 25px rgba(0, 0, 0, 0.5)",
                  }}>
                  <Video size={16} />
                  <span>Video</span>
                </button>
              )}
            </div>
          </div>
        </div>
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
        notification={profileNotification}
        loading={savingProfile}
        fileInputRef={fileInputRef}
      />
    </div>
  );
}
