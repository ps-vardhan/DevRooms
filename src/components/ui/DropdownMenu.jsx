import React, { useEffect, useRef, useState } from "react";

export function DropdownMenu({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const childrenWithProps = React.Children.map(children, (child) => {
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
    <div
      ref={containerRef}
      style={{ position: "relative", display: "inline-block" }}>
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
    },
  });
}

export function DropdownMenuContent({
  isOpen,
  setIsOpen,
  className,
  style,
  align,
  children,
}) {
  if (!isOpen) return null;
  return (
    <div
      className={className}
      style={{
        position: "absolute",
        top: "100%",
        left: align === "end" ? "auto" : 0,
        right: align === "end" ? 0 : "auto",
        marginTop: "6px",
        zIndex: 100,
        background: "linear-gradient(180deg, #1b1f30 0%, #131622 100%)",
        backdropFilter: "blur(12px)",
        border: "1px solid rgba(255, 255, 255, 0.16)",
        borderRadius: "8px",
        boxShadow:
          "0 14px 36px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        padding: "6px",
        minWidth: "160px",
        display: "flex",
        flexDirection: "column",
        gap: "2px",
        boxSizing: "border-box",
        ...style,
      }}>
      {React.Children.map(children, (child) => {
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
    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
      {React.Children.map(children, (child) => {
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
    <div
      style={{
        padding: "6px 10px 4px",
        fontSize: "11px",
        fontWeight: 700,
        color: "#94a3b8",
        textTransform: "uppercase",
        letterSpacing: "0.06em",
        userSelect: "none",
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
        padding: "7px 10px",
        borderRadius: "5px",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.4 : 1,
        fontSize: "13px",
        fontWeight: 500,
        color: "#e2e8f0",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        transition: "background 0.15s ease, color 0.15s ease",
        whiteSpace: "nowrap",
        userSelect: "none",
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.background = "rgba(16, 185, 129, 0.16)";
          e.currentTarget.style.color = "#ffffff";
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.color = "#e2e8f0";
        }
      }}>
      {children}
    </div>
  );
}

export function DropdownMenuSeparator() {
  return (
    <div
      style={{
        height: "1px",
        background: "rgba(255, 255, 255, 0.12)",
        margin: "5px 2px",
      }}
    />
  );
}
