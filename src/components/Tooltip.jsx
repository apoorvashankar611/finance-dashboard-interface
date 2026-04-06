// src/components/Tooltip.jsx
import React, { useState } from "react";

export default function Tooltip({ text, children, disabled = false }) {
  const [visible, setVisible] = useState(false);

  return (
    <div
      style={{ position: "relative", display: "inline-flex" }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && text && (
        <div
          style={{
            position: "absolute",
            bottom: "calc(100% + 8px)",
            left: "50%",
            transform: "translateX(-50%)",
            background: "var(--bg-elevated)",
            border: "1px solid var(--border-light)",
            color: "var(--text-secondary)",
            fontSize: "0.7rem",
            fontFamily: "DM Sans, sans-serif",
            padding: "5px 10px",
            borderRadius: 6,
            whiteSpace: "nowrap",
            boxShadow: "var(--shadow)",
            zIndex: 500,
            pointerEvents: "none",
            animation: "fadeIn 0.15s ease",
          }}
        >
          {text}
          {/* arrow */}
          <div
            style={{
              position: "absolute",
              top: "100%",
              left: "50%",
              transform: "translateX(-50%)",
              width: 0,
              height: 0,
              borderLeft: "5px solid transparent",
              borderRight: "5px solid transparent",
              borderTop: "5px solid var(--border-light)",
            }}
          />
        </div>
      )}
    </div>
  );
}
