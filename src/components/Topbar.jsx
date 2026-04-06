// src/components/Topbar.jsx
import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { Menu, Sun, Moon, Download, Shield, Eye, Loader } from "lucide-react";
import { useFilteredTransactions } from "../hooks/useFinance";

const VIEW_TITLES = {
  dashboard: ["Overview", "Financial"],
  transactions: ["Transactions", "Manage"],
  insights: ["Insights", "Analytics"],
  budgets: ["Budgets", "Goals"],
};

export default function Topbar({ onMenuToggle }) {
  const { state, dispatch } = useApp();
  const { addToast } = useToast();
  const [title, eyebrow] =
    VIEW_TITLES[state.currentView] || VIEW_TITLES.dashboard;
  const filtered = useFilteredTransactions();
  const isAdmin = state.role === "admin";

  // ③ Export with "Exporting…" feedback for 1 second
  const [exporting, setExporting] = useState(false);

  const handleExport = () => {
    if (exporting) return;
    setExporting(true);

    // Slight delay so user sees the state change
    setTimeout(() => {
      try {
        const header = "ID,Date,Description,Category,Type,Amount";
        const rows = filtered.map(
          (t) =>
            `${t.id},${t.date},"${t.desc}",${t.category},${t.type},${t.amount.toFixed(2)}`,
        );
        const blob = new Blob([[header, ...rows].join("\n")], {
          type: "text/csv",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `ledger-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        addToast(`Exported ${filtered.length} transactions`, "success");
      } catch (_) {
        addToast("Export failed", "error");
      } finally {
        setExporting(false);
      }
    }, 900);
  };

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 28px",
        background: "var(--bg-secondary)",
        borderBottom: "1px solid var(--border)",
        position: "sticky",
        top: 0,
        zIndex: 50,
        gap: 16,
        flexWrap: "wrap",
      }}
    >
      {/* Left: hamburger + page title */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button
          onClick={onMenuToggle}
          className="menu-toggle"
          aria-label="Toggle sidebar"
          style={{
            display: "none",
            background: "none",
            border: "none",
            color: "var(--text-secondary)",
            cursor: "pointer",
            padding: 4,
            borderRadius: 6,
            transition: "color 0.2s",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.color = "var(--text-primary)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = "var(--text-secondary)")
          }
        >
          <Menu size={20} />
        </button>
        <div>
          <div
            style={{
              fontSize: "0.65rem",
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: "var(--accent-gold)",
              fontFamily: "DM Mono, monospace",
              marginBottom: 2,
            }}
          >
            {eyebrow}
          </div>
          <h1
            style={{
              fontFamily: "Playfair Display, serif",
              fontSize: "1.45rem",
              fontWeight: 600,
              lineHeight: 1,
              color: "var(--text-primary)",
            }}
          >
            {title}
          </h1>
        </div>
      </div>

      {/* Right: role badge + controls */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        {/* ① Role badge in header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 12px",
            borderRadius: 20,
            fontSize: "0.72rem",
            fontFamily: "DM Mono, monospace",
            fontWeight: 500,
            background: isAdmin
              ? "rgba(201,168,76,0.12)"
              : "rgba(130,140,160,0.12)",
            color: isAdmin ? "var(--accent-gold)" : "var(--text-muted)",
            border: `1px solid ${isAdmin ? "rgba(201,168,76,0.25)" : "var(--border)"}`,
            userSelect: "none",
            transition: "all 0.3s ease",
          }}
        >
          {isAdmin ? <Shield size={11} /> : <Eye size={11} />}
          {isAdmin ? "Admin" : "Viewer"}
        </div>

        {/* Period selector */}
        <select
          value={state.period}
          onChange={(e) =>
            dispatch({ type: "SET_PERIOD", payload: +e.target.value })
          }
          aria-label="Select time period"
          style={sel}
        >
          <option value={1}>This Month</option>
          <option value={3}>Last 3 Months</option>
          <option value={6}>Last 6 Months</option>
          <option value={12}>This Year</option>
        </select>

        {/* ③ Export with loading state */}
        <button
          onClick={handleExport}
          disabled={exporting}
          aria-label="Export to CSV"
          className="export-btn-hide"
          style={{
            ...btn,
            opacity: exporting ? 0.75 : 1,
            cursor: exporting ? "not-allowed" : "pointer",
            minWidth: 118,
            justifyContent: "center",
          }}
          onMouseEnter={(e) => {
            if (!exporting) {
              e.currentTarget.style.borderColor = "var(--accent-gold)";
              e.currentTarget.style.color = "var(--accent-gold)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--border-light)";
            e.currentTarget.style.color = "var(--text-secondary)";
          }}
        >
          {exporting ? (
            <>
              <Loader
                size={13}
                style={{ animation: "spin 0.8s linear infinite" }}
              />
              Exporting…
            </>
          ) : (
            <>
              <Download size={13} /> Export CSV
            </>
          )}
        </button>

        {/* Theme toggle */}
        <button
          onClick={() =>
            dispatch({
              type: "SET_THEME",
              payload: state.theme === "dark" ? "light" : "dark",
            })
          }
          title={
            state.theme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          aria-label="Toggle theme"
          style={iconBtn}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "var(--accent-gold)";
            e.currentTarget.style.color = "var(--accent-gold)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--border-light)";
            e.currentTarget.style.color = "var(--text-secondary)";
          }}
        >
          {state.theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>

      <style>{`
        @media(max-width:768px) { .menu-toggle { display: flex !important; } }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>
    </header>
  );
}

const sel = {
  background: "var(--bg-elevated)",
  border: "1px solid var(--border-light)",
  color: "var(--text-secondary)",
  padding: "7px 32px 7px 11px",
  borderRadius: "var(--radius-sm)",
  fontSize: "0.8rem",
  cursor: "pointer",
  outline: "none",
  fontFamily: "DM Sans, sans-serif",
  appearance: "none",
  WebkitAppearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%23505870'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 10px center",
  transition: "border-color 0.2s",
};

const btn = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  background: "var(--bg-elevated)",
  border: "1px solid var(--border-light)",
  color: "var(--text-secondary)",
  padding: "7px 14px",
  borderRadius: "var(--radius-sm)",
  fontSize: "0.8rem",
  fontFamily: "DM Sans, sans-serif",
  transition: "all 0.2s ease",
};

const iconBtn = {
  width: 34,
  height: 34,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "var(--bg-elevated)",
  border: "1px solid var(--border-light)",
  borderRadius: "var(--radius-sm)",
  cursor: "pointer",
  color: "var(--text-secondary)",
  transition: "all 0.2s ease",
};
