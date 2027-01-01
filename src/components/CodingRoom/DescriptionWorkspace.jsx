import { CloudUpload, FileText } from "lucide-react";
import { DevroomCard, ResizableCardWrapper } from "../ui/DevroomCard.jsx";

export default function DescriptionWorkspace({
  isHost,
  problemDescription,
  setProblemDescription,
  case1Input,
  setCase1Input,
  case1Output,
  setCase1Output,
  case2Input,
  setCase2Input,
  case2Output,
  setCase2Output,
  handlePushDescription,
}) {
  return (
    <div
      style={{
        paddingTop: "7px",
        paddingRight: "25px",
        height: "700px",
      }}>
      <ResizableCardWrapper style={{ padding: "0 0 5px 0" }}>
        <DevroomCard
          name="Description"
          icon={<FileText size={16} />}
          color="#3b82f6"
          fontSize="20px"
          style={{ overflow: "hidden" }}
          headerActions={
            isHost ? (
              <button
                style={{
                  backgroundColor: "#0f172a",
                  color: "#93c5fd",
                  border: "1px solid #3b82f6",
                  borderBottomWidth: "3px",
                  fontWeight: "600",
                  fontSize: "13px",
                  padding: "4px 12px",
                  borderRadius: "15px",
                  outline: "none",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  whiteSpace: "nowrap",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderTopWidth = "3px";
                  e.currentTarget.style.borderBottomWidth = "1px";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderTopWidth = "1px";
                  e.currentTarget.style.borderBottomWidth = "3px";
                }}
                onClick={handlePushDescription}>
                <CloudUpload
                  size={14}
                  style={{
                    color: "#3b82f6",
                    marginRight: "6px",
                  }}
                />
                Push Problem
              </button>
            ) : null
          }>
          <div
            style={{
              width: "100%",
              height: "100%",
              padding: "16px",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "stretch",
              justifyContent: "flex-start",
              overflowY: "auto",
            }}>
            <div
              style={{
                fontSize: "15px",
                fontWeight: 600,
                color: "#fff",
                marginBottom: "10px",
                textAlign: "left",
              }}>
              Problem Description
            </div>

            <textarea
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              readOnly={!isHost}
              disabled={!isHost}
              style={{
                width: "100%",
                height: "300px",
                background: isHost
                  ? "rgba(255, 255, 255, 0.02)"
                  : "rgba(255, 255, 255, 0.01)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                borderRadius: "8px",
                padding: "12px 14px",
                color: isHost
                  ? "rgba(255, 255, 255, 0.9)"
                  : "rgba(255, 255, 255, 0.5)",
                fontSize: "13px",
                lineHeight: "1.6",
                fontFamily: "inherit",
                resize: "none",
                outline: "none",
                boxSizing: "border-box",
                marginBottom: "16px",
                flexShrink: 0,
                cursor: isHost ? "text" : "not-allowed",
              }}
            />

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                textAlign: "left",
                flexShrink: 0,
              }}>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "rgba(255, 255, 255, 0.7)",
                }}>
                Sample Test Case
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}>
                <div
                  style={{
                    background: "rgba(255, 255, 255, 0.01)",
                    border: "1px solid rgba(255, 255, 255, 0.04)",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    fontSize: "12px",
                    fontFamily: "monospace",
                    color: "rgba(255, 255, 255, 0.8)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}>
                    <strong
                      style={{
                        color: "#3b82f6",
                        minWidth: "55px",
                        userSelect: "none",
                      }}>
                      Input:
                    </strong>
                    <input
                      type="text"
                      value={case1Input}
                      onChange={(e) => setCase1Input(e.target.value)}
                      readOnly={!isHost}
                      disabled={!isHost}
                      style={{
                        background: isHost
                          ? "rgba(255, 255, 255, 0.02)"
                          : "rgba(255, 255, 255, 0.01)",
                        border: "1px solid rgba(255, 255, 255, 0.05)",
                        borderRadius: "4px",
                        padding: "4px 8px",
                        color: isHost ? "#fff" : "rgba(255, 255, 255, 0.5)",
                        fontFamily: "monospace",
                        fontSize: "12px",
                        outline: "none",
                        flex: 1,
                        boxSizing: "border-box",
                        cursor: isHost ? "text" : "not-allowed",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}>
                    <strong
                      style={{
                        color: "#10b981",
                        minWidth: "55px",
                        userSelect: "none",
                      }}>
                      Output:
                    </strong>
                    <input
                      type="text"
                      value={case1Output}
                      onChange={(e) => setCase1Output(e.target.value)}
                      readOnly={!isHost}
                      disabled={!isHost}
                      style={{
                        background: isHost
                          ? "rgba(255, 255, 255, 0.02)"
                          : "rgba(255, 255, 255, 0.01)",
                        border: "1px solid rgba(255, 255, 255, 0.05)",
                        borderRadius: "4px",
                        padding: "4px 8px",
                        color: isHost ? "#fff" : "rgba(255, 255, 255, 0.5)",
                        fontFamily: "monospace",
                        fontSize: "12px",
                        outline: "none",
                        flex: 1,
                        boxSizing: "border-box",
                        cursor: isHost ? "text" : "not-allowed",
                      }}
                    />
                  </div>
                </div>
                <div
                  style={{
                    background: "rgba(255, 255, 255, 0.01)",
                    border: "1px solid rgba(255, 255, 255, 0.04)",
                    borderRadius: "6px",
                    padding: "8px 12px",
                    fontSize: "12px",
                    fontFamily: "monospace",
                    color: "rgba(255, 255, 255, 0.8)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  }}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}>
                    <strong
                      style={{
                        color: "#3b82f6",
                        minWidth: "55px",
                        userSelect: "none",
                      }}>
                      Input:
                    </strong>
                    <input
                      type="text"
                      value={case2Input}
                      onChange={(e) => setCase2Input(e.target.value)}
                      readOnly={!isHost}
                      disabled={!isHost}
                      style={{
                        background: isHost
                          ? "rgba(255, 255, 255, 0.02)"
                          : "rgba(255, 255, 255, 0.01)",
                        border: "1px solid rgba(255, 255, 255, 0.05)",
                        borderRadius: "4px",
                        padding: "4px 8px",
                        color: isHost ? "#fff" : "rgba(255, 255, 255, 0.5)",
                        fontFamily: "monospace",
                        fontSize: "12px",
                        outline: "none",
                        flex: 1,
                        boxSizing: "border-box",
                        cursor: isHost ? "text" : "not-allowed",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}>
                    <strong
                      style={{
                        color: "#10b981",
                        minWidth: "55px",
                        userSelect: "none",
                      }}>
                      Output:
                    </strong>
                    <input
                      type="text"
                      value={case2Output}
                      onChange={(e) => setCase2Output(e.target.value)}
                      readOnly={!isHost}
                      disabled={!isHost}
                      style={{
                        background: isHost
                          ? "rgba(255, 255, 255, 0.02)"
                          : "rgba(255, 255, 255, 0.01)",
                        border: "1px solid rgba(255, 255, 255, 0.05)",
                        borderRadius: "4px",
                        padding: "4px 8px",
                        color: isHost ? "#fff" : "rgba(255, 255, 255, 0.5)",
                        fontFamily: "monospace",
                        fontSize: "12px",
                        outline: "none",
                        flex: 1,
                        boxSizing: "border-box",
                        cursor: isHost ? "text" : "not-allowed",
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DevroomCard>
      </ResizableCardWrapper>
    </div>
  );
}
