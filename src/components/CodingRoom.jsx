import React, { useState, useEffect, useRef, useContext } from 'react';
import { SharedDocContext } from '../providers/YjsContext.jsx';
import { Languages } from '../constants.js';
import Header from './CodingRoom/Header.jsx';
import CodeWorkspace from './CodingRoom/CodeWorkspace.jsx';
import CanvasWorkspace from './CodingRoom/CanvasWorkspace.jsx';
import TestOutputFeed from './CodingRoom/TestOutputFeed.jsx';
import DescriptionWorkspace from './CodingRoom/DescriptionWorkspace.jsx';

export default function CodingRoom({ roomId, currentUser, onLeaveRoom }) {
    const { doc: sharedDoc, users } = useContext(SharedDocContext);
    console.log("Connected users:", users);

    const [isHost, setIsHost] = useState(false);
    const [loading, setLoading] = useState(true);
    const [editorLanguage, setEditorLanguage] = useState('javascript');
    const [problemDescription, setProblemDescription] = useState(
        `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.`
    );
    const [case1Input, setCase1Input] = useState('nums = [2,7,11,15], target = 9');
    const [case1Output, setCase1Output] = useState('[0,1]');
    const [case2Input, setCase2Input] = useState('nums = [3,2,4], target = 6');
    const [case2Output, setCase2Output] = useState('[1,2]');

    // Code execution & AI Review states
    const [testPassedCount, setTestPassedCount] = useState(0);
    const testTotalCount = 3;
    const [executionError, setExecutionError] = useState('');
    const [isRunningCode, setIsRunningCode] = useState(false);
    const [runStatus, setRunStatus] = useState('idle'); // 'idle' | 'running' | 'success' | 'failed'
    const [aiOverviewText, setAiOverviewText] = useState('');
    const [isLoadingAiOverview, setIsLoadingAiOverview] = useState(false);

    const handleRunCode = () => {
        setIsRunningCode(true);
        setRunStatus('running');
        setExecutionError('');
        setAiOverviewText('');
        
        setTimeout(() => {
            setIsRunningCode(false);
            const succeed = Math.random() > 0.4;
            if (succeed) {
                setTestPassedCount(3);
                setRunStatus('success');
                setExecutionError('All tests passed successfully.\n\nTest Case 1: Success\nTest Case 2: Success\nTest Case 3: Success');
            } else {
                setTestPassedCount(1);
                setRunStatus('failed');
                setExecutionError('Runtime Error: TypeError: Cannot read properties of undefined (reading \'length\')\n    at TwoSum (solution.js:12:21)\n    at Object.<anonymous> (solution.js:25:13)\n    at Module._compile (internal/modules/cjs/loader.js:1137:30)');
            }
        }, 1500);
    };

    const handleSubmitCode = () => {
        setIsRunningCode(true);
        setRunStatus('running');
        setExecutionError('');
        setAiOverviewText('');

        setTimeout(() => {
            setIsRunningCode(false);
            const succeed = Math.random() > 0.3;
            if (succeed) {
                setTestPassedCount(3);
                setRunStatus('success');
                setExecutionError('Submission Accepted!\n\nRuntime: 76 ms (Beats 84.2% of Javascript submissions)\nMemory: 42.1 MB (Beats 91.5% of Javascript submissions)');
            } else {
                setTestPassedCount(2);
                setRunStatus('failed');
                setExecutionError('AssertionError: expected [ 0, 2 ] to deeply equal [ 1, 2 ]\n    at Context.<anonymous> (solution_test.js:18:24)\n    at processImmediate (internal/timers.js:464:21)');
            }
        }, 2000);
    };

    const handleAiReview = () => {
        if (runStatus === 'idle') {
            alert('Please run the code first to generate an AI review.');
            return;
        }
        setIsLoadingAiOverview(true);
        setAiOverviewText('');

        setTimeout(() => {
            setIsLoadingAiOverview(false);
            if (runStatus === 'success') {
                setAiOverviewText('🤖 AI Code Review (Success)\n\n• Algorithm Analysis: Your implementation of the Two Sum algorithm is optimal (using a Single-Pass Hash Map which yields O(N) time complexity and O(N) space complexity).\n• Code Cleanliness: The structure is clean and correctly returns indices. Variable names are descriptive.\n• Improvement: Make sure to check for empty or null inputs at the beginning of the function to ensure robustness.');
            } else {
                setAiOverviewText('🤖 AI Bug Analysis & Review (Failure)\n\n• Error Explanation: The error indicates a TypeError or AssertionError. This occurs when you try to access properties of undefined or return incorrect indices.\n• Potential Cause: Make sure your map logic stores and checks indices correctly (map.has(target - nums[i])).\n• Hint: Verify if you are returning the 0-indexed values in the correct order, and check if your map storage handles 0 values properly.');
            }
        }, 1200);
    };

    const handlePushDescription = () => {
        if (!isHost) {
            alert('Access Denied: Only the session host is authorized to push description updates.');
            return;
        }
        if (!sharedDoc) {
            alert('Yjs not connected.');
            return;
        }
        const yDescMap = sharedDoc.getMap('description-data');
        sharedDoc.transact(() => {
            yDescMap.set('problemDescription', problemDescription);
            yDescMap.set('case1Input', case1Input);
            yDescMap.set('case1Output', case1Output);
            yDescMap.set('case2Input', case2Input);
            yDescMap.set('case2Output', case2Output);
        });
        alert('Description & Test Cases pushed successfully!');
    };

    useEffect(() => {
        if (!sharedDoc) return;
        const yDescMap = sharedDoc.getMap('description-data');

        // Initial fetch from Yjs Map on mount
        const initialDesc = yDescMap.get('problemDescription');
        if (initialDesc !== undefined) setProblemDescription(initialDesc);
        const initialC1In = yDescMap.get('case1Input');
        if (initialC1In !== undefined) setCase1Input(initialC1In);
        const initialC1Out = yDescMap.get('case1Output');
        if (initialC1Out !== undefined) setCase1Output(initialC1Out);
        const initialC2In = yDescMap.get('case2Input');
        if (initialC2In !== undefined) setCase2Input(initialC2In);
        const initialC2Out = yDescMap.get('case2Output');
        if (initialC2Out !== undefined) setCase2Output(initialC2Out);

        const handleObserve = (event) => {
            if (event.transaction.local) return;

            const desc = yDescMap.get('problemDescription');
            const c1In = yDescMap.get('case1Input');
            const c1Out = yDescMap.get('case1Output');
            const c2In = yDescMap.get('case2Input');
            const c2Out = yDescMap.get('case2Output');

            if (desc !== undefined) setProblemDescription(desc);
            if (c1In !== undefined) setCase1Input(c1In);
            if (c1Out !== undefined) setCase1Output(c1Out);
            if (c2In !== undefined) setCase2Input(c2In);
            if (c2Out !== undefined) setCase2Output(c2Out);
        };

        yDescMap.observe(handleObserve);
        return () => {
            yDescMap.unobserve(handleObserve);
        };
    }, [sharedDoc]);

    const canvasCleanupRef = useRef(null);

    useEffect(() => {
        return () => {
            if (canvasCleanupRef.current) {
                canvasCleanupRef.current();
            }
        };
    }, []);

    const containerRef = useRef(null);
    const leftPanelRef = useRef(null);
    const leftBottomRef = useRef(null);
    const rightStackRef = useRef(null);
    const rightTopRef = useRef(null);

    const hHandleRef = useRef(null);
    const vHandleRef = useRef(null);
    const vHandleLeftRef = useRef(null);

    const handleLeave = async () => {
        try {
            await fetch(`/api/rooms/${roomId}/leave`, { method: 'POST' });
        } catch (err) {
            console.error("Error leaving room on backend:", err);
        }
        onLeaveRoom();
    };

    useEffect(() => {
        fetch(`/api/rooms/${roomId}`)
            .then(res => res.json())
            .then(data => {
                if (data.data) {
                    setIsHost(data.data.isHost);
                }
            })
            .catch(err => console.error("Error fetching room details:", err))
            .finally(() => setLoading(false));
    }, [roomId]);

    // Resizer dragging handlers
    const handleMouseDownH = (e) => {
        e.preventDefault();
        const handle = hHandleRef.current;
        if (handle) handle.classList.add('active');

        const containerRect = containerRef.current.getBoundingClientRect();

        const handleMouseMove = (moveEvent) => {
            let newWidth = moveEvent.clientX - containerRect.left;
            if (newWidth < 60) newWidth = 60;
            if (newWidth > containerRect.width - 60) newWidth = containerRect.width - 60;
            
            if (leftPanelRef.current) {
                leftPanelRef.current.style.width = `${newWidth}px`;
            }
        };

        const handleMouseUp = () => {
            if (handle) handle.classList.remove('active');
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    const handleMouseDownV = (e) => {
        e.preventDefault();
        const handle = vHandleRef.current;
        if (handle) handle.classList.add('active');

        const stackRect = rightStackRef.current.getBoundingClientRect();

        const handleMouseMove = (moveEvent) => {
            let newHeight = moveEvent.clientY - stackRect.top;
            if (newHeight < 60) newHeight = 60;
            if (newHeight > stackRect.height - 60) newHeight = stackRect.height - 60;
            
            if (rightTopRef.current) {
                rightTopRef.current.style.height = `${newHeight}px`;
            }
        };

        const handleMouseUp = () => {
            if (handle) handle.classList.remove('active');
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    const handleMouseDownVLeft = (e) => {
        e.preventDefault();
        const handle = vHandleLeftRef.current;
        if (handle) handle.classList.add('active');

        const leftRect = leftPanelRef.current.getBoundingClientRect();
        const handleRect = vHandleLeftRef.current.getBoundingClientRect();

        const handleMouseMove = (moveEvent) => {
            let newBottomHeight = leftRect.bottom - moveEvent.clientY - (handleRect.height / 2);
            const minBottomHeight = 60;
            const maxBottomHeight = leftRect.height / 2;
            
            if (newBottomHeight < minBottomHeight) newBottomHeight = minBottomHeight;
            if (newBottomHeight > maxBottomHeight) newBottomHeight = maxBottomHeight;
            
            if (leftBottomRef.current) {
                leftBottomRef.current.style.height = `${newBottomHeight}px`;
            }
        };

        const handleMouseUp = () => {
            if (handle) handle.classList.remove('active');
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    if (loading) {
        return (
            <div className="auth-page-wrapper loading-state">
                <div className="spinner" style={{ borderTopColor: '#c084fc', width: '48px', height: '48px' }}></div>
            </div>
        );
    }

    return (
        <div className="coding-room-root" style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            width: '100vw',
            background: '#000',
            overflow: 'hidden',
            position: 'relative'
        }}>
            {/* Header Navigation Bar */}
            <Header 
                roomId={roomId}
                isHost={isHost}
                currentUser={currentUser}
                users={users}
                handleLeave={handleLeave}
            />

            {/* Rain Background Overlay Container */}
            <div className="session-hidden-bg">
                {/* Main Resizable Panel Layout */}
                <div ref={containerRef} className="experiment-layout-flex">
                    {/* Left Column: Code Workspace & Test Output Feed */}
                    <div ref={leftPanelRef} id="left-panel" style={{ width: '60%', minWidth: '60px', display: 'flex', flexDirection: 'column' }}>
                        <div id="left-top" style={{ flex: 1, minHeight: '60px', display: 'flex', flexDirection: 'column' }}>
                            <CodeWorkspace 
                                editorLanguage={editorLanguage}
                                setEditorLanguage={setEditorLanguage}
                                isRunningCode={isRunningCode}
                                runStatus={runStatus}
                                handleRunCode={handleRunCode}
                                handleSubmitCode={handleSubmitCode}
                                languagesList={Languages}
                            />
                        </div>

                        <div ref={vHandleLeftRef} className="resize-handle-v" id="v-handle-left" onMouseDown={handleMouseDownVLeft}>
                            <div className="handle-bar-v"></div>
                        </div>

                        <div ref={leftBottomRef} id="left-bottom" style={{ height: '220px', minHeight: '60px', flexShrink: 0, padding: '0 0.5px 0.5px 0.5px', width: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
                            <TestOutputFeed 
                                runStatus={runStatus}
                                testPassedCount={testPassedCount}
                                testTotalCount={testTotalCount}
                                isLoadingAiOverview={isLoadingAiOverview}
                                aiOverviewText={aiOverviewText}
                                executionError={executionError}
                                handleAiReview={handleAiReview}
                                setAiOverviewText={setAiOverviewText}
                                setIsLoadingAiOverview={setIsLoadingAiOverview}
                            />
                        </div>
                    </div>

                    <div ref={hHandleRef} className="resize-handle-h" id="h-handle" onMouseDown={handleMouseDownH}>
                        <div className="handle-bar-h"></div>
                    </div>

                    {/* Right Column: Canvas Workspace & Description Workspace */}
                    <div ref={rightStackRef} id="right-stack" style={{ flex: 1, minWidth: '60px', display: 'flex', flexDirection: 'column' }}>
                        <div ref={rightTopRef} id="right-top" style={{ height: '50%', minHeight: '60px', display: 'flex', flexDirection: 'column' }}>
                            <CanvasWorkspace 
                                sharedDoc={sharedDoc}
                                canvasCleanupRef={canvasCleanupRef}
                            />
                        </div>

                        <div ref={vHandleRef} className="resize-handle-v" id="v-handle" onMouseDown={handleMouseDownV}>
                            <div className="handle-bar-v"></div>
                        </div>

                        <div id="right-bottom" style={{ flex: 1, minHeight: '60px', display: 'flex', flexDirection: 'column' }}>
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
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
