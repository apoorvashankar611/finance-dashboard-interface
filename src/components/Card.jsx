import React from "react";
export default function Card({ children, style = {}, className = "" }) {
  return (
    <div
      className={className}
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        transition: "border-color var(--transition)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
