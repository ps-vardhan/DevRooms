import React from 'react';
import { ResizableCardWrapper, DevroomCard } from '../ui/DevroomCard.jsx';

export default function TestOutputFeed({
    runStatus,
    testPassedCount,
    testTotalCount,
    isLoadingAiOverview,
    aiOverviewText,
    executionError,
    handleAiReview,
    setAiOverviewText,
    setIsLoadingAiOverview
}) {
    return (
        <ResizableCardWrapper>
            <DevroomCard 
                title="Test Output Feed"
                subtitle="Execution output and testing metrics."
                name="Test Result"
                icon='<i class="fa-solid fa-terminal"></i>'
                color="#f97316"
                fontSize="14px"
            >
                <div style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    background: '#090b10',
                    color: '#cbd5e1',
                    fontFamily: 'monospace',
                    fontSize: '13px',
                    textAlign: 'left',
                    boxSizing: 'border-box'
                }}>
                    {/* Status Header Bar */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 16px',
                        background: '#0e1117',
                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                        flexShrink: 0
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            {/* Test Cases Count */}
                            <div>
                                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>Passed:</span>{' '}
                                <span style={{ color: runStatus === 'success' ? '#10b981' : (runStatus === 'failed' ? '#ef4444' : '#94a3b8'), fontWeight: 'bold' }}>
                                    {testPassedCount} / {testTotalCount}
                                </span>
                            </div>
                        </div>

                        {/* AI Review Trigger Button */}
                        <button
                            onClick={handleAiReview}
                            disabled={runStatus === 'idle' || isLoadingAiOverview}
                            style={{
                                backgroundColor: '#0f203a',
                                color: '#bfdbfe',
                                border: '1px solid #3b82f6',
                                borderBottomWidth: '3px',
                                fontWeight: '600',
                                fontSize: '11px',
                                padding: '4px 12px',
                                borderRadius: '15px',
                                outline: 'none',
                                cursor: (runStatus === 'idle' || isLoadingAiOverview) ? 'not-allowed' : 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxSizing: 'border-box',
                                opacity: (runStatus === 'idle' || isLoadingAiOverview) ? 0.5 : 1,
                                transition: 'all 0.2s ease'
                            }}
                            onMouseEnter={(e) => {
                                if (runStatus !== 'idle' && !isLoadingAiOverview) {
                                    e.currentTarget.style.borderTopWidth = '3px';
                                    e.currentTarget.style.borderBottomWidth = '1px';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (runStatus !== 'idle' && !isLoadingAiOverview) {
                                    e.currentTarget.style.borderTopWidth = '1px';
                                    e.currentTarget.style.borderBottomWidth = '3px';
                                }
                            }}
                        >
                            {isLoadingAiOverview ? (
                                <>
                                    <i className="fa-solid fa-spinner fa-spin" style={{ marginRight: '6px', fontSize: '11px' }}></i>
                                    Analyzing...
                                </>
                            ) : (
                                <>
                                    <i className="fa-solid fa-wand-magic-sparkles" style={{ color: '#3b82f6', marginRight: '6px', fontSize: '11px' }}></i>
                                    AI Review
                                </>
                            )}
                        </button>
                    </div>

                    {/* Main Content Pane */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', padding: '12px 16px', gap: '12px' }}>
                        {isLoadingAiOverview || aiOverviewText ? (
                            /* AI Review Screen (Overshadows console & metrics) */
                            <div style={{
                                display: 'flex',
                                flexDirection: 'column',
                                height: '100%',
                                position: 'relative'
                            }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    marginBottom: '8px',
                                    flexShrink: 0
                                }}>
                                    <div style={{ color: '#93c5fd', fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <i className="fa-solid fa-wand-magic-sparkles"></i> AI Review Overview
                                    </div>
                                    <button
                                        onClick={() => {
                                            setAiOverviewText('');
                                            setIsLoadingAiOverview(false);
                                        }}
                                        style={{
                                            background: 'transparent',
                                            border: 'none',
                                            color: 'rgba(255, 255, 255, 0.5)',
                                            fontSize: '11px',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px',
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            transition: 'all 0.2s'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
                                        onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)'}
                                    >
                                        <i className="fa-solid fa-arrow-left"></i> Back to Console
                                    </button>
                                </div>

                                <div style={{
                                    flex: 1,
                                    background: 'rgba(59, 130, 246, 0.04)',
                                    border: '1px dashed rgba(59, 130, 246, 0.25)',
                                    borderRadius: '6px',
                                    padding: '12px',
                                    overflowY: 'auto',
                                    boxSizing: 'border-box',
                                    color: '#bfdbfe',
                                    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
                                    fontSize: '13px',
                                    lineHeight: '1.6'
                                }}>
                                    {isLoadingAiOverview ? (
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', height: '100%', color: '#60a5fa' }}>
                                            <i className="fa-solid fa-circle-notch fa-spin" style={{ fontSize: '16px' }}></i>
                                            <span>AI is analyzing your solution code...</span>
                                        </div>
                                    ) : (
                                        <div style={{ whiteSpace: 'pre-wrap' }}>
                                            {aiOverviewText}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            /* Normal Console / Test Cases View */
                            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', textTransform: 'uppercase', marginBottom: '6px' }}>Console Output</div>
                                <textarea
                                    readOnly
                                    value={executionError || (runStatus === 'idle' ? 'No code execution logs yet. Click "Run" or "Submit" to start.' : 'Running code and executing assertions...')}
                                    style={{
                                        width: '100%',
                                        flex: 1,
                                        minHeight: '80px',
                                        background: '#05070a',
                                        border: '1px solid rgba(255,255,255,0.05)',
                                        borderRadius: '4px',
                                        padding: '8px',
                                        color: runStatus === 'failed' ? '#f87171' : (runStatus === 'success' ? '#34d399' : '#94a3b8'),
                                        fontFamily: "'JetBrains Mono', 'Fira Code', 'Source Code Pro', Consolas, Monaco, monospace",
                                        fontSize: '13px',
                                        resize: 'none',
                                        outline: 'none',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </DevroomCard>
        </ResizableCardWrapper>
    );
}
