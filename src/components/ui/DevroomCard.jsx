import React, { useState, useEffect, useRef } from 'react';

export function useCardCompression() {
    const ref = useRef(null);
    const [isCompressedH, setIsCompressedH] = useState(false);
    const [isCompressedV, setIsCompressedV] = useState(false);

    useEffect(() => {
        if (!ref.current) return;
        const resizeObserver = new ResizeObserver((entries) => {
            for (let entry of entries) {
                const { width, height } = entry.contentRect;
                setIsCompressedH(width <= 65);
                setIsCompressedV(height <= 65);
            }
        });
        resizeObserver.observe(ref.current);
        return () => resizeObserver.disconnect();
    }, []);

    return { ref, isCompressedH, isCompressedV };
}

export function DevroomCard({ title, subtitle, name, icon, color, fontSize, isCompressedH, isCompressedV, headerActions, children }) {
    if (isCompressedH) {
        return (
            <div className="devroom-card">
                <div className="devroom-card-info" style={{ position: 'relative', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    <div className="vertical-tab" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fff' }}>
                        <span style={{ fontSize: '16px', color: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }} dangerouslySetInnerHTML={{ __html: icon }} />
                        <span style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap' }}>{name}</span>
                    </div>
                </div>
            </div>
        );
    }

    if (isCompressedV) {
        const isTestResult = name === 'Test Result';
        return (
            <div className="devroom-card">
                <div className="devroom-card-info" style={{ position: 'relative', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    <div style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: isTestResult ? 'flex-start' : 'center',
                        paddingLeft: isTestResult ? '2%' : '10px',
                        gap: '8px',
                        width: '100%',
                        height: '100%',
                        color: '#fff'
                    }}>
                        <span style={{ fontSize: '16px', color: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }} dangerouslySetInnerHTML={{ __html: icon }} />
                        <span style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.85)', whiteSpace: 'nowrap' }}>{name}</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="devroom-card">
            <div className="devroom-card-info" style={{ padding: 0, display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}>
                {/* Header Band */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                    background: 'rgba(255, 255, 255, 0.02)',
                    width: '100%',
                    boxSizing: 'border-box'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '14px', color: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }} dangerouslySetInnerHTML={{ __html: icon }} />
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255, 255, 255, 0.8)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{name}</span>
                    </div>
                    {headerActions && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {headerActions}
                        </div>
                    )}
                </div>

                {/* Content Area */}
                <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: children ? 'stretch' : 'center',
                    justifyContent: children ? 'stretch' : 'center',
                    padding: children ? 0 : (title === 'Inner Dashboard Panel' ? '12px 20px' : '30px 40px'),
                    textAlign: 'center',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    height: '100%',
                    width: '100%'
                }}>
                    {children ? children : (
                        title === 'Inner Dashboard Panel' ? (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                                <div style={{ fontSize: '14px', fontWeight: 600 }}>{title}</div>
                                <div className="subtitle" style={{ marginTop: '2px', fontSize: '11px' }}>{subtitle}</div>
                            </div>
                        ) : (
                            <>
                                <div style={{ fontSize: fontSize || '20px', fontWeight: 600, textShadow: '0 4px 20px rgba(0, 0, 0, 0.95)' }}>{title}</div>
                                <div className="subtitle">{subtitle}</div>
                            </>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}

export function ResizableCardWrapper({ children, className, style, ...props }) {
    const { ref, isCompressedH, isCompressedV } = useCardCompression();
    
    const childrenWithProps = React.Children.map(children, child => {
        if (React.isValidElement(child)) {
            return React.cloneElement(child, { isCompressedH, isCompressedV });
        }
        return child;
    });

    return (
        <div ref={ref} className={className} style={{ height: '100%', width: '100%', display: 'flex', flexDirection: 'column', ...style }} {...props}>
            {childrenWithProps}
        </div>
    );
}
