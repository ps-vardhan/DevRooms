import React, { useState, useEffect, useRef } from 'react';

// Lightweight dropdown menu implementation
export function DropdownMenu({ children }) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const childrenWithProps = React.Children.map(children, child => {
        if (React.isValidElement(child)) {
            if (child.type === DropdownMenuTrigger) {
                return React.cloneElement(child, { isOpen, setIsOpen });
            }
            if (child.type === DropdownMenuContent) {
                return React.cloneElement(child, { isOpen, setIsOpen });
            }
        }
        return child;
    });

    return (
        <div ref={containerRef} style={{ position: 'relative', display: 'inline-block' }}>
            {childrenWithProps}
        </div>
    );
}

export function DropdownMenuTrigger({ isOpen, setIsOpen, render, children }) {
    const element = render || children;
    return React.cloneElement(element, {
        onClick: (e) => {
            e.preventDefault();
            setIsOpen(!isOpen);
        }
    });
}

export function DropdownMenuContent({ isOpen, setIsOpen, className, style, align, children }) {
    if (!isOpen) return null;
    return (
        <div 
            className={className} 
            style={{
                position: 'absolute',
                top: '100%',
                left: align === 'end' ? 'auto' : 0,
                right: align === 'end' ? 0 : 'auto',
                marginTop: '6px',
                zIndex: 100,
                background: '#0d0f19',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '6px',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
                padding: '4px',
                minWidth: '140px',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                boxSizing: 'border-box',
                ...style
            }}
        >
            {React.Children.map(children, child => {
                if (React.isValidElement(child)) {
                    return React.cloneElement(child, { setIsOpen });
                }
                return child;
            })}
        </div>
    );
}

export function DropdownMenuGroup({ children, setIsOpen }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {React.Children.map(children, child => {
                if (React.isValidElement(child)) {
                    return React.cloneElement(child, { setIsOpen });
                }
                return child;
            })}
        </div>
    );
}

export function DropdownMenuLabel({ children }) {
    return (
        <div style={{
            padding: '6px 12px',
            fontSize: '11px',
            fontWeight: 600,
            color: 'rgba(255, 255, 255, 0.4)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            userSelect: 'none'
        }}>
            {children}
        </div>
    );
}

export function DropdownMenuItem({ onClick, setIsOpen, children, disabled }) {
    const handleClick = (e) => {
        if (disabled) return;
        if (onClick) onClick(e);
        if (setIsOpen) setIsOpen(false);
    };

    return (
        <div 
            onClick={handleClick}
            style={{
                padding: '6px 12px',
                borderRadius: '4px',
                cursor: disabled ? 'not-allowed' : 'pointer',
                opacity: disabled ? 0.4 : 1,
                fontSize: '13px',
                color: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'background 0.2s',
                whiteSpace: 'nowrap',
                userSelect: 'none'
            }}
            onMouseEnter={(e) => {
                if (!disabled) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                    e.currentTarget.style.color = '#fff';
                }
            }}
            onMouseLeave={(e) => {
                if (!disabled) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)';
                }
            }}
        >
            {children}
        </div>
    );
}

export function DropdownMenuSeparator() {
    return (
        <div style={{
            height: '1px',
            background: 'rgba(255, 255, 255, 0.08)',
            margin: '4px 0'
        }} />
    );
}
