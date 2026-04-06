// src/pages/Budgets.jsx
import React, { useState, useMemo } from "react";
import Card from "../components/Card";
import { CardSkeleton, ShimmerStyles } from "../components/Skeleton";
import Tooltip from "../components/Tooltip";
import { useBudget } from "../context/BudgetContext";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { fmt } from "../hooks/useFinance";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "../data/mockData";
import { Pencil, Check, X, RotateCcw } from "lucide-react";

const BUDGETABLE = [
  "Housing",
  "Food",
  "Transport",
  "Healthcare",
  "Entertainment",
  "Shopping",
  "Utilities",
];

function BudgetRow({ category, budget, spent, isAdmin }) {
  const { setBudget } = useBudget();
  const { addToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [hov, setHov] = useState(false);

  const color = CATEGORY_COLORS[category] || "#828ca0";
  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const over = budget > 0 && spent > budget;
  const barColor = over
    ? "var(--accent-red)"
    : pct > 80
      ? "var(--accent-gold)"
      : color;

  const save = () => {
    const v = parseFloat(draft);
    if (isNaN(v) || v < 0) {
      addToast("Enter a valid amount", "error");
      return;
    }
    setBudget(category, v);
    addToast(`${category} budget updated to ${fmt(v)}`, "success");
    setEditing(false);
  };

  const editBtn = (
    <button
      onClick={
        isAdmin
          ? () => {
              setDraft(budget.toString());
              setEditing(true);
            }
          : undefined
      }
      aria-label={`Edit ${category} budget`}
      style={{
        background: "none",
        border: `1px solid ${isAdmin ? "var(--accent-gold)44" : "var(--border)"}`,
        color: isAdmin ? "var(--accent-gold)" : "var(--text-muted)",
        borderRadius: 5,
        cursor: isAdmin ? "pointer" : "not-allowed",
        padding: "3px 6px",
        display: "flex",
        alignItems: "center",
        gap: 4,
        fontSize: "0.72rem",
        fontFamily: "DM Sans, sans-serif",
        opacity: isAdmin ? 1 : 0.4,
        transition: "all 0.2s ease",
      }}
    >
      <Pencil size={11} /> {isAdmin ? "Edit" : ""}
    </button>
  );

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: "16px 22px",
        borderBottom: "1px solid var(--border)",
        background: hov ? "var(--bg-card-hover)" : "transparent",
        transition: "background 0.18s ease",
      }}
    >
      {/* Row top: icon + name + status + edit */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 10,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: color + "22",
            fontSize: "1rem",
            transform: hov ? "scale(1.08)" : "scale(1)",
            transition: "transform 0.2s ease",
          }}
        >
          {CATEGORY_ICONS[category] || "📦"}
        </div>
        <span
          style={{
            fontWeight: 500,
            fontSize: "0.88rem",
            color: "var(--text-primary)",
            flex: 1,
          }}
        >
          {category}
        </span>

        {/* Status badge */}
        <span
          style={{
            fontSize: "0.68rem",
            padding: "3px 9px",
            borderRadius: 20,
            fontFamily: "DM Mono, monospace",
            fontWeight: 500,
            flexShrink: 0,
            background: over
              ? "rgba(240,96,96,0.12)"
              : pct > 80
                ? "rgba(201,168,76,0.12)"
                : "rgba(62,207,142,0.12)",
            color: over
              ? "var(--accent-red)"
              : pct > 80
                ? "var(--accent-gold)"
                : "var(--accent-green)",
          }}
        >
          {over ? "Over budget" : pct > 80 ? "Near limit" : "On track"}
        </span>

        {/* Edit / confirm */}
        {editing ? (
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <input
              autoFocus
              type="number"
              min="0"
              step="10"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") save();
                if (e.key === "Escape") setEditing(false);
              }}
              style={{
                width: 80,
                background: "var(--bg-elevated)",
                border: "1px solid var(--accent-gold)",
                borderRadius: 6,
                color: "var(--text-primary)",
                padding: "4px 8px",
                fontSize: "0.82rem",
                outline: "none",
                fontFamily: "DM Mono, monospace",
              }}
            />
            <button
              onClick={save}
              style={{
                background: "none",
                border: "1px solid #3ecf8e44",
                color: "#3ecf8e",
                borderRadius: 5,
                cursor: "pointer",
                padding: "4px 6px",
                display: "flex",
                alignItems: "center",
                transition: "all 0.2s",
              }}
            >
              <Check size={12} />
            </button>
            <button
              onClick={() => setEditing(false)}
              style={{
                background: "none",
                border: "1px solid #f0606044",
                color: "#f06060",
                borderRadius: 5,
                cursor: "pointer",
                padding: "4px 6px",
                display: "flex",
                alignItems: "center",
                transition: "all 0.2s",
              }}
            >
              <X size={12} />
            </button>
          </div>
        ) : isAdmin ? (
          editBtn
        ) : (
          <Tooltip text="Only admins can perform this action">
            {editBtn}
          </Tooltip>
        )}
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom: 8 }}>
        <div
          style={{
            height: 6,
            background: "var(--bg-elevated)",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${pct}%`,
              background: barColor,
              borderRadius: 3,
              transition: "width 0.8s cubic-bezier(0.4,0,0.2,1)",
            }}
          />
        </div>
      </div>

      {/* Row bottom: spent / budget / pct */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: "0.75rem",
          fontFamily: "DM Mono, monospace",
        }}
      >
        <span style={{ color: "var(--text-muted)" }}>
          {pct.toFixed(0)}% used
        </span>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span
            style={{
              color: over ? "var(--accent-red)" : "var(--text-secondary)",
            }}
          >
            Spent: <strong>{fmt(spent)}</strong>
          </span>
          <span style={{ color: "var(--text-muted)" }}>
            Budget:{" "}
            <strong style={{ color: "var(--text-secondary)" }}>
              {fmt(budget)}
            </strong>
          </span>
          {over && (
            <span style={{ color: "var(--accent-red)" }}>
              Over by {fmt(Math.abs(budget - spent))}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// Skeleton row matching the new layout
function BudgetRowSkeleton() {
  return (
    <div
      style={{ padding: "16px 22px", borderBottom: "1px solid var(--border)" }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 10,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            background: "var(--bg-elevated)",
            backgroundImage:
              "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.6s infinite linear",
            flexShrink: 0,
          }}
        />
        <div
          style={{
            flex: 1,
            height: 12,
            borderRadius: 4,
            background: "var(--bg-elevated)",
            backgroundImage:
              "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.6s infinite linear",
          }}
        />
        <div
          style={{
            width: 70,
            height: 22,
            borderRadius: 20,
            background: "var(--bg-elevated)",
            backgroundImage:
              "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.6s infinite linear",
          }}
        />
      </div>
      <div
        style={{
          height: 6,
          borderRadius: 3,
          background: "var(--bg-elevated)",
          backgroundImage:
            "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 1.6s infinite linear",
          marginBottom: 8,
        }}
      />
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div
          style={{
            width: 60,
            height: 10,
            borderRadius: 4,
            background: "var(--bg-elevated)",
            backgroundImage:
              "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.6s infinite linear",
          }}
        />
        <div
          style={{
            width: 120,
            height: 10,
            borderRadius: 4,
            background: "var(--bg-elevated)",
            backgroundImage:
              "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.6s infinite linear",
          }}
        />
      </div>
    </div>
  );
}

export default function Budgets() {
  const { budgets, resetBudgets } = useBudget();
  const { state, loading } = useApp();
  const { addToast } = useToast();
  const isAdmin = state.role === "admin";

  const monthSpend = useMemo(() => {
    const now = new Date();
    const map = {};
    state.transactions
      .filter((t) => {
        const d = new Date(t.date);
        return (
          t.type === "expense" &&
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      })
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + t.amount;
      });
    return map;
  }, [state.transactions]);

  const totalBudget = BUDGETABLE.reduce((s, c) => s + (budgets[c] || 0), 0);
  const totalSpent = BUDGETABLE.reduce((s, c) => s + (monthSpend[c] || 0), 0);
  const overCount = BUDGETABLE.filter(
    (c) => (monthSpend[c] || 0) > (budgets[c] || 0),
  ).length;

  const handleReset = () => {
    if (window.confirm("Reset all budgets to defaults?")) {
      resetBudgets();
      addToast("Budgets reset to defaults", "info");
    }
  };

  return (
    <div
      className="page-pad"
      style={{
        padding: "26px 28px",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        animation: "fadeUp 0.3s ease",
      }}
    >
      <ShimmerStyles />
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        .budget-summary { display: grid; grid-template-columns: repeat(3,1fr); gap: 14px; }
        @media(max-width:600px) { .budget-summary { grid-template-columns: 1fr !important; gap: 10px; } }
      `}</style>

      {/* Summary cards */}
      <div className="budget-summary">
        {loading
          ? [1, 2, 3].map((i) => <CardSkeleton key={i} />)
          : [
              {
                label: "Total Monthly Budget",
                value: fmt(totalBudget),
                color: "var(--accent-blue)",
              },
              {
                label: "Spent This Month",
                value: fmt(totalSpent),
                color:
                  totalSpent > totalBudget
                    ? "var(--accent-red)"
                    : "var(--accent-green)",
              },
              {
                label: "Categories Over Budget",
                value: `${overCount}`,
                color:
                  overCount > 0 ? "var(--accent-red)" : "var(--accent-green)",
              },
            ].map(({ label, value, color }) => (
              <Card
                key={label}
                style={{
                  padding: "18px 22px",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 2.5,
                    background: `linear-gradient(90deg,${color},transparent)`,
                  }}
                />
                <div
                  style={{
                    fontSize: "0.68rem",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--text-muted)",
                    fontFamily: "DM Mono, monospace",
                    marginBottom: 8,
                  }}
                >
                  {label}
                </div>
                <div
                  style={{
                    fontFamily: "Playfair Display, serif",
                    fontSize: "1.8rem",
                    fontWeight: 600,
                    color,
                  }}
                >
                  {value}
                </div>
              </Card>
            ))}
      </div>

      {/* Budget rows */}
      <Card>
        {loading
          ? BUDGETABLE.map((_, i) => <BudgetRowSkeleton key={i} />)
          : BUDGETABLE.map((cat) => (
              <BudgetRow
                key={cat}
                category={cat}
                budget={budgets[cat] || 0}
                spent={monthSpend[cat] || 0}
                isAdmin={isAdmin}
              />
            ))}

        {!loading && (
          <div
            style={{
              padding: "14px 22px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
            }}
          >
            {!isAdmin && (
              <p
                style={{
                  fontSize: "0.76rem",
                  color: "var(--text-muted)",
                  fontFamily: "DM Mono, monospace",
                  margin: 0,
                }}
              >
                ◈ Switch to{" "}
                <strong style={{ color: "var(--accent-gold)" }}>Admin</strong>{" "}
                to edit budgets
              </p>
            )}
            <div style={{ marginLeft: "auto" }}>
              <Tooltip
                text={!isAdmin ? "Only admins can perform this action" : ""}
              >
                <button
                  onClick={isAdmin ? handleReset : undefined}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    background: "none",
                    border: "1px solid var(--border-light)",
                    color: "var(--text-muted)",
                    padding: "7px 14px",
                    borderRadius: "var(--radius-sm)",
                    fontSize: "0.78rem",
                    cursor: isAdmin ? "pointer" : "not-allowed",
                    fontFamily: "DM Sans, sans-serif",
                    opacity: isAdmin ? 1 : 0.4,
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (isAdmin) {
                      e.currentTarget.style.borderColor = "var(--accent-red)";
                      e.currentTarget.style.color = "var(--accent-red)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-light)";
                    e.currentTarget.style.color = "var(--text-muted)";
                  }}
                >
                  <RotateCcw size={12} /> Reset Defaults
                </button>
              </Tooltip>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
