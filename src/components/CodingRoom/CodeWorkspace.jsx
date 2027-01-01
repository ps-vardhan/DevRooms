import Editor from "@monaco-editor/react";
import { ChevronDown, Code2, Play, Upload } from "lucide-react";
import { useContext, useEffect, useRef, useState } from "react";
import { MonacoBinding } from "y-monaco";
import { SharedDocContext } from "../../providers/YjsContext.jsx";
import { DevroomCard, ResizableCardWrapper } from "../ui/DevroomCard.jsx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/DropdownMenu.jsx";
import TestOutputFeed from "./TestOutputFeed.jsx";

export default function CodeWorkspace({
  editorLanguage,
  setEditorLanguage,
  isRunningCode,
  runStatus,
  handleRunCode,
  handleSubmitCode,
  languagesList,
  testPassedCount,
  testTotalCount,
  isLoadingAiOverview,
  aiOverviewText,
  aiReviewUsed = false,
  executionError,
  consoleOutput,
  handleAiReview,
  setAiOverviewText,
  setIsLoadingAiOverview,
}) {
  const { doc, isSynced, role } = useContext(SharedDocContext);
  const [editor, setEditor] = useState(null);

  const containerRef = useRef(null);
  const [isOutputOpen, setIsOutputOpen] = useState(false);
  const [outputHeight, setOutputHeight] = useState(200);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const model = editor?.getModel();
    if (!doc || !isSynced || !model) return;

    const sharedText = doc.getText("monaco");
    if (!sharedText.length && (role === "teacher" || role === "host")) {
      sharedText.insert(0, languagesList[editorLanguage]?.code || "");
    }

    const binding = new MonacoBinding(sharedText, model, new Set([editor]));
    return () => binding.destroy();
  }, [doc, editor, editorLanguage, isSynced, languagesList, role]);

  useEffect(() => {
    if (runStatus === "running") {
      setIsOutputOpen(true);
    }
  }, [runStatus]);

  const handleDragStart = (e) => {
    e.preventDefault();
    setIsDragging(true);
    const startY = e.clientY;
    const startHeight = outputHeight;
    const maxHeight = containerRef.current
      ? containerRef.current.clientHeight - 40
      : 500;

    const onMouseMove = (moveEvent) => {
      const delta = startY - moveEvent.clientY;
      const nextHeight = Math.min(Math.max(startHeight + delta, 80), maxHeight);
      setOutputHeight(nextHeight);
    };

    const onMouseUp = () => {
      setIsDragging(false);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        paddingTop: "7px",
        paddingLeft: "0px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}>
      <ResizableCardWrapper
        style={{
          padding: "0 0 5px 0",
          height: "100%",
          minHeight: 0,
          boxSizing: "border-box",
        }}>
        <DevroomCard
          name="Code Editor"
          icon={<Code2 size={16} />}
          color="#10b981"
          fontSize="24px"
          style={{ height: "100%", minHeight: 0, overflow: "hidden" }}
          headerActions={
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                minWidth: 0,
                maxWidth: "100%",
                flexWrap: "nowrap",
                overflowX: "hidden", // or "hidden" if you don't want scrolling
                boxSizing: "border-box",
              }}>
              <button
                disabled={isRunningCode}
                style={{
                  backgroundColor: "#271010",
                  color: "#fca5a5",
                  border: "1px solid #ef4444",
                  borderBottomWidth: "3px",
                  fontWeight: "600",
                  fontSize: "14px",
                  padding: "4px 12px",
                  borderRadius: "15px",
                  outline: "none",
                  cursor: isRunningCode ? "not-allowed" : "pointer",
                  transition: "all 0.2s ease",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxSizing: "border-box",
                  opacity: isRunningCode ? 0.6 : 1,
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={(e) => {
                  if (!isRunningCode) {
                    e.currentTarget.style.borderTopWidth = "3px";
                    e.currentTarget.style.borderBottomWidth = "1px";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isRunningCode) {
                    e.currentTarget.style.borderTopWidth = "1px";
                    e.currentTarget.style.borderBottomWidth = "3px";
                  }
                }}
                onClick={handleRunCode}>
                <Play
                  size={15}
                  style={{
                    color: "#ef4444",
                    marginRight: "10px",
                  }}
                />
                {isRunningCode && runStatus === "running"
                  ? "Running..."
                  : "Run"}
              </button>
              <button
                disabled={isRunningCode}
                style={{
                  backgroundColor: "#062d1d",
                  color: "#a7f3d0",
                  border: "1px solid #10b981",
                  borderBottomWidth: "3px",
                  fontWeight: "600",
                  fontSize: "14px",
                  padding: "4px 12px",
                  borderRadius: "15px",
                  outline: "none",
                  cursor: isRunningCode ? "not-allowed" : "pointer",
                  transition: "all 0.2s ease",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxSizing: "border-box",
                  opacity: isRunningCode ? 0.6 : 1,
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={(e) => {
                  if (!isRunningCode) {
                    e.currentTarget.style.borderTopWidth = "3px";
                    e.currentTarget.style.borderBottomWidth = "1px";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isRunningCode) {
                    e.currentTarget.style.borderTopWidth = "1px";
                    e.currentTarget.style.borderBottomWidth = "3px";
                  }
                }}
                onClick={handleSubmitCode}>
                <Upload
                  size={15}
                  style={{
                    color: "#10b981",
                    marginRight: "10px",
                  }}
                />
                Submit
              </button>
            </div>
          }>
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              position: "relative",
              minHeight: 0,
              overflow: "hidden",
            }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "16px",
                padding: "8px 16px",
                background: "#0d0f19",
                borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                color: "rgba(255, 255, 255, 0.6)",
                fontSize: "15px",
                boxSizing: "border-box",
                flexShrink: 0,
              }}>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "rgba(255, 255, 255, 0.8)",
                        fontSize: "15px",
                        fontWeight: 500,
                        outline: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                        padding: 0,
                      }}>
                      <span>
                        {languagesList[editorLanguage]?.label || editorLanguage}
                      </span>
                      <ChevronDown
                        size={12}
                        style={{
                          color: "rgba(255, 255, 255, 0.4)",
                        }}
                      />
                    </button>
                  }
                />
                <DropdownMenuContent className="w-40" align="start">
                  <DropdownMenuGroup>
                    {Object.keys(languagesList).map((langKey) => (
                      <DropdownMenuItem
                        key={langKey}
                        onClick={() => {
                          setEditorLanguage(langKey);
                        }}>
                        {languagesList[langKey].label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <div
              ref={containerRef}
              style={{
                flex: 1,
                minHeight: 0,
                position: "relative",
                width: "100%",
                overflow: "hidden",
              }}>
              <div style={{ width: "100%", height: "100%" }}>
                <Editor
                  height="100%"
                  language={editorLanguage}
                  value={languagesList[editorLanguage]?.code || ""}
                  theme="vs-dark"
                  onMount={setEditor}
                  options={{
                    padding: { bottom: 48 }, // keeps last line visible above collapsed bar
                  }}
                />
              </div>

              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: isOutputOpen ? `${outputHeight}px` : "38px",
                  borderTop: "3px solid rgba(16, 185, 129)",
                  boxShadow: isOutputOpen
                    ? "0 -1px 0 rgba(249, 115, 22, 0.5), 0 -4px 14px rgba(249, 115, 22, 0.28), 0 -14px 36px rgba(0, 0, 0, 0.7)"
                    : "0 -1px 8px rgba(249, 115, 22, 0.25)",
                  zIndex: 20,
                  transition: isDragging
                    ? "none"
                    : "height 0.18s ease, box-shadow 0.18s ease",
                  overflow: "hidden",
                }}>
                <TestOutputFeed
                  runStatus={runStatus}
                  testPassedCount={testPassedCount}
                  testTotalCount={testTotalCount}
                  isLoadingAiOverview={isLoadingAiOverview}
                  aiOverviewText={aiOverviewText}
                  aiReviewUsed={aiReviewUsed}
                  executionError={executionError}
                  consoleOutput={consoleOutput}
                  handleAiReview={handleAiReview}
                  setAiOverviewText={setAiOverviewText}
                  setIsLoadingAiOverview={setIsLoadingAiOverview}
                  isOpen={isOutputOpen}
                  onToggleOpen={() => setIsOutputOpen((prev) => !prev)}
                  onDragStart={handleDragStart}
                />
              </div>
            </div>
          </div>
        </DevroomCard>
      </ResizableCardWrapper>
    </div>
  );
}
