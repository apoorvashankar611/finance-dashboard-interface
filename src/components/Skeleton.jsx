// src/components/Skeleton.jsx
import React from "react";

/* Reusable animated skeleton block */
export default function Skeleton({
  width = "100%",
  height = 16,
  borderRadius = 6,
  style = {},
}) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius,
        background: "var(--bg-elevated)",
        backgroundImage:
          "linear-gradient(90deg, var(--bg-elevated) 0%, var(--border-light) 50%, var(--bg-elevated) 100%)",
        backgroundSize: "200% 100%",
        animation: "shimmer 1.6s infinite linear",
        flexShrink: 0,
        ...style,
      }}
    />
  );
}

/* Card skeleton - matches summary card layout */
export function CardSkeleton() {
  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius)",
        padding: "20px 22px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Skeleton width={80} height={10} style={{ marginBottom: 12 }} />
      <Skeleton
        width={130}
        height={28}
        borderRadius={8}
        style={{ marginBottom: 10 }}
      />
      <Skeleton width={100} height={10} />
    </div>
  );
}

/* Chart skeleton */
export function ChartSkeleton({ height = 220 }) {
  return (
    <div
      style={{
        width: "100%",
        height,
        borderRadius: 8,
        background: "var(--bg-elevated)",
        backgroundImage:
          "linear-gradient(90deg, var(--bg-elevated) 0%, var(--border-light) 50%, var(--bg-elevated) 100%)",
        backgroundSize: "200% 100%",
        animation: "shimmer 1.6s infinite linear",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          opacity: 0.3,
        }}
      >
        <div style={{ fontSize: "2rem" }}>◎</div>
        <div
          style={{
            fontSize: "0.75rem",
            fontFamily: "DM Mono, monospace",
            color: "var(--text-muted)",
          }}
        >
          Loading chart…
        </div>
      </div>
    </div>
  );
}

/* Table skeleton - shows fake rows */
export function TableSkeleton({ rows = 6 }) {
  return (
    <div style={{ padding: "0 0 8px" }}>
      {/* fake header */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "120px 1fr 130px 90px 110px",
          gap: 16,
          padding: "14px 18px",
          borderBottom: "1px solid var(--border)",
        }}
      >
        {[80, 0, 90, 60, 80].map((w, i) => (
          <Skeleton key={i} width={w || "100%"} height={10} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          style={{
            display: "grid",
            gridTemplateColumns: "120px 1fr 130px 90px 110px",
            gap: 16,
            padding: "14px 18px",
            borderBottom: "1px solid var(--border)",
            opacity: 1 - i * 0.1,
          }}
        >
          <Skeleton width={90} height={12} />
          <Skeleton width="80%" height={12} />
          <Skeleton width={80} height={20} borderRadius={20} />
          <Skeleton width={60} height={20} borderRadius={20} />
          <Skeleton width={70} height={12} />
        </div>
      ))}
    </div>
  );
}

/* Global shimmer keyframes — inject once */
export function ShimmerStyles() {
  return (
    <style>{`
      @keyframes shimmer {
        0%   { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `}</style>
  );
}
