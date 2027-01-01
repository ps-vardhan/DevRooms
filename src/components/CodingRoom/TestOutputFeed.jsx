import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
  Terminal,
} from "lucide-react";

export default function TestOutputFeed({
  runStatus,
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
  isOpen = true,
  onToggleOpen,
  onDragStart,
}) {
  const isAiButtonDisabled =
    runStatus === "idle" ||
    runStatus === "running" ||
    isLoadingAiOverview ||
    aiReviewUsed;

  const getFallbackConsoleText = () => {
    if (executionError) return executionError;
    if (consoleOutput) return consoleOutput;
    if (runStatus === "idle") {
      return "No code execution logs yet.";
    }
    if (runStatus === "running") {
      return "Running code and executing...";
    }
    if (runStatus === "success") {
      return `All ${testPassedCount} / ${testTotalCount} test cases passed.`;
    }
    return "Finished exc with errors.";
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#090b10",
        color: "#cbd5e1",
        fontFamily: "monospace",
        fontSize: "13px",
        textAlign: "left",
        boxSizing: "border-box",
        overflow: "hidden",
      }}>
      <div
        onMouseDown={isOpen ? onDragStart : undefined}
        style={{
          height: "38px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 14px",
          background: "#0e1117",
          borderBottom: isOpen ? "1px solid rgba(255,255,255,0.08)" : "none",
          flexShrink: 0,
          cursor: isOpen ? "ns-resize" : "pointer",
          userSelect: "none",
          boxSizing: "border-box",
        }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              color: "#f97316",
              fontSize: "18px",
              fontWeight: 600,
              fontFamily: "system-ui, sans-serif",
            }}>
            <Terminal size={18} />
            Output
          </span>
          <div>
            <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px" }}>
              Passed:
            </span>{" "}
            <span
              style={{
                color:
                  runStatus === "success"
                    ? "#10b981"
                    : runStatus === "failed"
                      ? "#ef4444"
                      : "#94a3b8",
                fontWeight: "bold",
              }}>
              {testPassedCount} / {testTotalCount}
            </span>
          </div>
        </div>

        <div
          style={{ display: "flex", alignItems: "center", gap: "8px" }}
          onMouseDown={(e) => e.stopPropagation()} // keep clicks from starting a drag
        >
          <button
            onClick={handleAiReview}
            disabled={isAiButtonDisabled}
            title={
              aiReviewUsed
                ? "AI Review used for this session"
                : "Run AI Code Review"
            }
            style={{
              backgroundColor: "#0f203a",
              color: "#bfdbfe",
              border: "3px solid #4c8aef",
              borderBottomWidth: "2px",
              fontWeight: "600",
              fontSize: "13px",
              padding: "3px 10px",
              borderRadius: "15px",
              outline: "none",
              cursor: isAiButtonDisabled ? "not-allowed" : "pointer",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              boxSizing: "border-box",
              opacity: isAiButtonDisabled ? 0.5 : 1,
              transition: "all 0.2s ease",
            }}>
            {isLoadingAiOverview ? (
              <>
                <Loader2
                  size={12}
                  className="animate-spin"
                  style={{ marginRight: "6px" }}
                />
                Analyzing...
              </>
            ) : aiReviewUsed ? (
              <>
                <Check
                  size={12}
                  style={{
                    color: "#60a5fa",
                    marginRight: "6px",
                  }}
                />
                Review Used
              </>
            ) : (
              <>
                <Sparkles
                  size={15}
                  style={{
                    color: "#3b82f6",
                    marginRight: "10px",
                  }}
                />
                AI Review
              </>
            )}
          </button>
          {onToggleOpen && (
            <button
              onClick={onToggleOpen}
              title={isOpen ? "Collapse Output" : "Expand Output"}
              style={{
                background: "transparent",
                border: "none",
                color: "rgba(255,255,255,0.6)",
                cursor: "pointer",
                padding: "4px 6px",
                borderRadius: "4px",
                fontSize: "12px",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = "rgba(255,255,255,0.6)")
              }>
              {isOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
            </button>
          )}
        </div>
      </div>

      {isOpen && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            padding: "12px 16px",
            overflow: "hidden",
            position: "relative",
            boxSizing: "border-box",
          }}>
          {isLoadingAiOverview || aiOverviewText ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                minHeight: 0,
              }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "6px",
                }}>
                <div
                  style={{
                    color: "#93c5fd",
                    fontSize: "11px",
                    fontWeight: "bold",
                    textTransform: "uppercase",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}>
                  <Sparkles size={14} /> AI Review
                  Overview
                </div>

                <button
                  onClick={() => {
                    setAiOverviewText("");
                    setIsLoadingAiOverview(false);
                  }}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "rgba(255, 255, 255, 0.5)",
                    fontSize: "11px",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "2px 6px",
                    borderRadius: "4px",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.color = "rgba(255, 255, 255, 0.5)")
                  }>
                  <ArrowLeft size={12} /> Back to Console
                </button>
              </div>

              <div
                style={{
                  flex: 1,
                  background: "rgba(59, 130, 246, 0.04)",
                  border: "1px dashed rgba(59, 130, 246, 0.25)",
                  borderRadius: "6px",
                  padding: "12px",
                  overflowY: "auto",
                  boxSizing: "border-box",
                  color: "#bfdbfe",
                  fontFamily:
                    "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                  fontSize: "13px",
                  lineHeight: "1.6",
                }}>
                {isLoadingAiOverview ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "10px",
                      height: "100%",
                      color: "#60a5fa",
                    }}>
                    <Loader2 size={16} className="animate-spin" />
                    AI is analyzing your code...
                  </div>
                ) : (
                  <div style={{ whiteSpace: "pre-wrap" }}>{aiOverviewText}</div>
                )}
              </div>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                flex: 1,
                minHeight: 0,
              }}>
              <div
                style={{
                  color: "rgba(255, 255, 255, 0.3)",
                  fontSize: "11px",
                  textTransform: "uppercase",
                  marginBottom: "6px",
                }}>
                Console Output
              </div>

              {executionError &&
              executionError.includes("Local DevRooms Runner") ? (
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    gap: "10px",
                    padding: "12px",
                    background: "rgba(239, 68, 68, 0.06)",
                    border: "1px dashed rgba(239, 68, 68, 0.3)",
                    borderRadius: "6px",
                    color: "#fca5a5",
                    fontSize: "13px",
                  }}>
                  <div>{executionError}</div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}>
                    <code
                      style={{
                        background: "#05070a",
                        padding: "6px 10px",
                        borderRadius: "4px",
                        fontSize: "11px",
                        color: "#e2e8f0",
                        border: "1px solid rgba(255,255,255,0.08)",
                      }}>
                      docker run -d -p 127.0.0.1:4000:4000 --name devrooms-runner --memory=&quot;256m&quot; --cpus=&quot;1&quot; devrooms-runner:latest
                    </code>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(
                          'docker run -d -p 127.0.0.1:4000:4000 --name devrooms-runner --memory="256m" --cpus="1" devrooms-runner:latest'
                        );
                      }}
                      style={{
                        padding: "6px 12px",
                        borderRadius: "4px",
                        border: "1px solid rgba(255,255,255,0.16)",
                        background: "rgba(255,255,255,0.08)",
                        color: "#f8fafc",
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}>
                      Copy Docker Command
                    </button>
                  </div>
                </div>
              ) : (
                <textarea
                  readOnly
                  value={getFallbackConsoleText()}
                  style={{
                    width: "100%",
                    flex: 1,
                    minHeight: "80px",
                    background: "#05070a",
                    border: "1px solid rgba(255, 255, 255, 0.05)",
                    borderRadius: "4px",
                    padding: "8px",
                    color:
                      runStatus === "failed"
                        ? "#f87171"
                        : runStatus === "success"
                          ? "#34d399"
                          : "#94a3b8",
                    fontFamily:
                      "'JetBrains Mono', 'Fira Code', 'Source Code Pro', Consolas, Monaco, monospace",
                    fontSize: "13px",
                    resize: "none",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
