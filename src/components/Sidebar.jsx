// src/components/Sidebar.jsx
import React from "react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Lightbulb,
  Target,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { id: "dashboard", label: "Overview", Icon: LayoutDashboard, key: "1" },
  { id: "transactions", label: "Transactions", Icon: ArrowLeftRight, key: "2" },
  { id: "insights", label: "Insights", Icon: Lightbulb, key: "3" },
  { id: "budgets", label: "Budgets", Icon: Target, key: "4" },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { state, dispatch } = useApp();
  const { addToast } = useToast();

  const navigate = (view) => {
    dispatch({ type: "SET_VIEW", payload: view });
    onClose?.();
  };

  // ① Role switch with toast feedback
  const setRole = (role) => {
    if (role === state.role) return; // no-op if same role
    dispatch({ type: "SET_ROLE", payload: role });
    addToast(
      role === "admin"
        ? "🔓 Switched to Admin mode"
        : "👁 Switched to Viewer mode",
      role === "admin" ? "success" : "info",
    );
  };

  return (
    <aside
      className={`sidebar-aside${mobileOpen ? " open" : ""}`}
      style={{
        width: "var(--sidebar-w)",
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 200,
        transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1)",
        overflowY: "auto",
      }}
    >
      {/* ── Logo + mobile close ─────────────────────────── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "24px 20px 20px",
          borderBottom: "1px solid var(--border)",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              fontSize: "1.4rem",
              color: "var(--accent-gold)",
              lineHeight: 1,
            }}
          >
            ◈
          </span>
          <span
            style={{
              fontFamily: "Playfair Display, serif",
              fontSize: "1.3rem",
              fontWeight: 600,
              color: "var(--text-primary)",
            }}
          >
            Ledger
          </span>
        </div>
        <button
          onClick={onClose}
          aria-label="Close sidebar"
          className="sidebar-close-btn"
          style={{
            display: "none" /* shown via CSS on mobile */,
            background: "none",
            border: "none",
            color: "var(--text-muted)",
            cursor: "pointer",
            padding: 4,
            borderRadius: 6,
            transition: "color 0.2s",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.color = "var(--text-primary)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = "var(--text-muted)")
          }
        >
          <X size={18} />
        </button>
      </div>

      {/* ── Nav items ───────────────────────────────────── */}
      <nav
        style={{
          flex: 1,
          padding: "14px 10px",
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {NAV_ITEMS.map(({ id, label, Icon, key }) => {
          const active = state.currentView === id;
          return (
            <button
              key={id}
              onClick={() => navigate(id)}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 13px",
                borderRadius: "var(--radius-sm)",
                background: active ? "var(--accent-gold-dim)" : "transparent",
                border: "none",
                cursor: "pointer",
                width: "100%",
                color: active ? "var(--accent-gold)" : "var(--text-secondary)",
                fontSize: "0.88rem",
                fontFamily: "DM Sans, sans-serif",
                fontWeight: active ? 500 : 400,
                transition: "all 0.2s ease",
                position: "relative",
              }}
              onMouseEnter={(e) => {
                if (!active)
                  e.currentTarget.style.background = "var(--bg-elevated)";
              }}
              onMouseLeave={(e) => {
                if (!active) e.currentTarget.style.background = "transparent";
              }}
            >
              {active && (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    top: "20%",
                    bottom: "20%",
                    width: 2.5,
                    background: "var(--accent-gold)",
                    borderRadius: "0 2px 2px 0",
                  }}
                />
              )}
              <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Icon size={15} style={{ opacity: 0.85, flexShrink: 0 }} />
                {label}
              </span>
              <kbd
                style={{
                  fontSize: "0.6rem",
                  fontFamily: "DM Mono, monospace",
                  color: "var(--text-muted)",
                  background: "var(--bg-elevated)",
                  padding: "1px 5px",
                  borderRadius: 4,
                  border: "1px solid var(--border)",
                  pointerEvents: "none",
                }}
              >
                {key}
              </kbd>
            </button>
          );
        })}

        {/* Shortcuts hint */}
        <div
          style={{
            marginTop: 12,
            padding: "10px 13px",
            borderRadius: "var(--radius-sm)",
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
          }}
        >
          <div
            style={{
              fontSize: "0.6rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "var(--text-muted)",
              fontFamily: "DM Mono, monospace",
              marginBottom: 8,
            }}
          >
            Shortcuts
          </div>
          {[
            ["N", "New transaction"],
            ["Esc", "Close modal"],
            ["1–4", "Navigate"],
          ].map(([k, d]) => (
            <div
              key={k}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 5,
              }}
            >
              <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                {d}
              </span>
              <kbd
                style={{
                  fontSize: "0.6rem",
                  fontFamily: "DM Mono, monospace",
                  background: "var(--bg-card)",
                  color: "var(--text-secondary)",
                  padding: "1px 6px",
                  borderRadius: 4,
                  border: "1px solid var(--border-light)",
                }}
              >
                {k}
              </kbd>
            </div>
          ))}
        </div>
      </nav>

      {/* ── Footer ──────────────────────────────────────── */}
      <div
        style={{
          padding: "14px 14px 20px",
          borderTop: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          flexShrink: 0,
        }}
      >
        {/* ② Role toggle with clear visual + toast */}
        <div>
          <div
            style={{
              fontSize: "0.62rem",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "var(--text-muted)",
              fontFamily: "DM Mono, monospace",
              marginBottom: 7,
            }}
          >
            Access Level
          </div>
          <div
            style={{
              display: "flex",
              background: "var(--bg-primary)",
              borderRadius: 8,
              padding: 3,
              gap: 2,
            }}
          >
            {["admin", "viewer"].map((role) => (
              <button
                key={role}
                onClick={() => setRole(role)}
                aria-pressed={state.role === role}
                style={{
                  flex: 1,
                  border: "none",
                  cursor: "pointer",
                  padding: "7px 8px",
                  borderRadius: 6,
                  background:
                    state.role === role ? "var(--accent-gold)" : "transparent",
                  color:
                    state.role === role ? "#1a1200" : "var(--text-secondary)",
                  fontSize: "0.75rem",
                  fontFamily: "DM Sans, sans-serif",
                  fontWeight: state.role === role ? 600 : 400,
                  textTransform: "capitalize",
                  transition: "all 0.2s ease",
                  letterSpacing: "0.01em",
                }}
              >
                {role === "admin" ? "🔓 Admin" : "👁 Viewer"}
              </button>
            ))}
          </div>
        </div>

        {/* User avatar */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "var(--accent-gold-dim)",
              border: "1px solid var(--accent-gold)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.7rem",
              fontWeight: 600,
              color: "var(--accent-gold)",
              fontFamily: "DM Mono, monospace",
              flexShrink: 0,
            }}
          >
            JD
          </div>
          <div>
            <div
              style={{
                fontSize: "0.82rem",
                fontWeight: 500,
                color: "var(--text-primary)",
              }}
            >
              Jamie Doe
            </div>
            <div
              style={{
                fontSize: "0.68rem",
                color: "var(--text-muted)",
                fontFamily: "DM Mono, monospace",
              }}
            >
              {state.role === "admin" ? "Administrator" : "View Only"}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar-close-btn { display: flex !important; }
        }
      `}</style>
    </aside>
  );
}
