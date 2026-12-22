import React from 'react';
import Editor from '@monaco-editor/react';
import { ResizableCardWrapper, DevroomCard } from '../ui/DevroomCard.jsx';
import { 
    DropdownMenu, 
    DropdownMenuTrigger, 
    DropdownMenuContent, 
    DropdownMenuGroup, 
    DropdownMenuLabel, 
    DropdownMenuItem, 
    DropdownMenuSeparator 
} from '../ui/DropdownMenu.jsx';

export default function CodeWorkspace({ 
    editorLanguage, 
    setEditorLanguage, 
    isRunningCode, 
    runStatus, 
    handleRunCode, 
    handleSubmitCode, 
    languagesList 
}) {
    return (
        <ResizableCardWrapper style={{ padding: '0 0 5px 0' }}>
            <DevroomCard 
                title="Left Workspace Panel"
                subtitle="Encompasses the primary work environment layout."
                name="Code"
                icon='<i class="fa-solid fa-code"></i>'
                color="#10b981"
                fontSize="24px"
                headerActions={
                    <>
                        <button 
                            disabled={isRunningCode}
                            style={{
                                backgroundColor: '#271010',
                                color: '#fca5a5',
                                border: '1px solid #ef4444',
                                borderBottomWidth: '3px',
                                fontWeight: '600',
                                fontSize: '11px',
                                padding: '4px 12px',
                                borderRadius: '15px',
                                outline: 'none',
                                cursor: isRunningCode ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s ease',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxSizing: 'border-box',
                                opacity: isRunningCode ? 0.6 : 1
                            }}
                            onMouseEnter={(e) => {
                                if (!isRunningCode) {
                                    e.currentTarget.style.borderTopWidth = '3px';
                                    e.currentTarget.style.borderBottomWidth = '1px';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isRunningCode) {
                                    e.currentTarget.style.borderTopWidth = '1px';
                                    e.currentTarget.style.borderBottomWidth = '3px';
                                }
                            }}
                            onClick={handleRunCode}
                        >
                            <i className="fa-solid fa-play" style={{ color: '#ef4444', marginRight: '6px', fontSize: '11px' }}></i>
                            {isRunningCode && runStatus === 'running' ? 'Running...' : 'Run'}
                        </button>
                        <button 
                            disabled={isRunningCode}
                            style={{
                                backgroundColor: '#062d1d',
                                color: '#a7f3d0',
                                border: '1px solid #10b981',
                                borderBottomWidth: '3px',
                                fontWeight: '600',
                                fontSize: '11px',
                                padding: '4px 12px',
                                borderRadius: '15px',
                                outline: 'none',
                                cursor: isRunningCode ? 'not-allowed' : 'pointer',
                                transition: 'all 0.2s ease',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxSizing: 'border-box',
                                opacity: isRunningCode ? 0.6 : 1
                            }}
                            onMouseEnter={(e) => {
                                if (!isRunningCode) {
                                    e.currentTarget.style.borderTopWidth = '3px';
                                    e.currentTarget.style.borderBottomWidth = '1px';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isRunningCode) {
                                    e.currentTarget.style.borderTopWidth = '1px';
                                    e.currentTarget.style.borderBottomWidth = '3px';
                                }
                            }}
                            onClick={handleSubmitCode}
                        >
                            <i className="fa-solid fa-arrow-up-from-bracket" style={{ color: '#10b981', marginRight: '6px', fontSize: '11px' }}></i>
                            Submit
                        </button>
                    </>
                }
            >
                <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                    {/* Sub-header / Toolbar for language selection */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        padding: '8px 16px',
                        background: '#0d0f19',
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        color: 'rgba(255, 255, 255, 0.6)',
                        fontSize: '13px',
                        boxSizing: 'border-box'
                    }}>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                render={
                                    <button style={{
                                        background: 'transparent',
                                        border: 'none',
                                        color: 'rgba(255, 255, 255, 0.8)',
                                        fontSize: '13px',
                                        fontWeight: 500,
                                        outline: 'none',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: 0
                                    }}>
                                        <span>{languagesList[editorLanguage]?.label || editorLanguage}</span>
                                        <i className="fa-solid fa-chevron-down" style={{ fontSize: '10px', color: 'rgba(255, 255, 255, 0.4)' }}></i>
                                    </button>
                                }
                            />
                            <DropdownMenuContent className="w-40" align="start">
                                <DropdownMenuGroup>
                                    <DropdownMenuLabel>Languages</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {Object.keys(languagesList).map((langKey) => (
                                        <DropdownMenuItem 
                                            key={langKey}
                                            onClick={() => {
                                                setEditorLanguage(langKey);
                                            }}
                                        >
                                            {languagesList[langKey].label}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuGroup>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    {/* Editor Container */}
                    <div style={{ flex: 1, position: 'relative', width: '100%' }}>
                        <Editor 
                            height="100%" 
                            language={editorLanguage}
                            value={languagesList[editorLanguage]?.code || ''}
                            theme="vs-dark"
                        />
                    </div>
                </div>
            </DevroomCard>
        </ResizableCardWrapper>
    );
}
