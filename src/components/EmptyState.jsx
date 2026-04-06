// src/components/EmptyState.jsx
import React from "react";

export default function EmptyState({
  icon = "◎",
  title = "No data",
  subtitle = "",
  action = null, // { label, onClick }
  style = {},
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "60px 24px",
        textAlign: "center",
        animation: "fadeUp 0.3s ease",
        ...style,
      }}
    >
      {/* Icon ring */}
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: "50%",
          background: "var(--bg-elevated)",
          border: "1px dashed var(--border-light)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.6rem",
          marginBottom: 18,
          opacity: 0.6,
        }}
      >
        {icon}
      </div>

      <p
        style={{
          fontFamily: "Playfair Display, serif",
          fontSize: "1.05rem",
          fontWeight: 600,
          color: "var(--text-secondary)",
          marginBottom: 6,
        }}
      >
        {title}
      </p>

      {subtitle && (
        <p
          style={{
            fontSize: "0.78rem",
            color: "var(--text-muted)",
            fontFamily: "DM Mono, monospace",
            marginBottom: action ? 22 : 0,
            maxWidth: 280,
            lineHeight: 1.5,
          }}
        >
          {subtitle}
        </p>
      )}

      {action && (
        <button
          onClick={action.onClick}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            background: "var(--accent-gold)",
            color: "#1a1200",
            border: "none",
            padding: "9px 22px",
            borderRadius: "var(--radius-sm)",
            fontSize: "0.82rem",
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "DM Sans, sans-serif",
            transition: "all 0.2s ease",
            boxShadow: "0 2px 12px rgba(201,168,76,0.25)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow =
              "0 4px 20px rgba(201,168,76,0.35)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow =
              "0 2px 12px rgba(201,168,76,0.25)";
          }}
          onMouseDown={(e) =>
            (e.currentTarget.style.transform = "translateY(0) scale(0.98)")
          }
          onMouseUp={(e) =>
            (e.currentTarget.style.transform = "translateY(-1px)")
          }
        >
          + {action.label}
        </button>
      )}
    </div>
  );
}

/* Compact empty chart placeholder */
export function EmptyChart({ height = 220 }) {
  return (
    <div
      style={{
        width: "100%",
        height,
        borderRadius: 8,
        border: "1px dashed var(--border)",
        background: "var(--bg-elevated)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        opacity: 0.6,
      }}
    >
      {/* SVG graph outline placeholder */}
      <svg
        width="120"
        height="50"
        viewBox="0 0 120 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <polyline
          points="0,40 20,28 40,32 60,10 80,20 100,14 120,18"
          stroke="var(--border-light)"
          strokeWidth="2"
          strokeDasharray="4 3"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="0"
          y1="48"
          x2="120"
          y2="48"
          stroke="var(--border)"
          strokeWidth="1"
        />
      </svg>
      <p
        style={{
          fontSize: "0.75rem",
          color: "var(--text-muted)",
          fontFamily: "DM Mono, monospace",
        }}
      >
        No data for selected period
      </p>
    </div>
  );
}
