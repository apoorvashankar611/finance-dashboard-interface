// src/pages/Transactions.jsx
import React, { useMemo, useState } from "react";
import Card from "../components/Card";
import { TableSkeleton, ShimmerStyles } from "../components/Skeleton";
import EmptyState from "../components/EmptyState";
import Tooltip from "../components/Tooltip";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { useFilteredTransactions, fmt, fmtDate } from "../hooks/useFinance";
import { CATEGORY_ICONS, CATEGORY_COLORS } from "../data/mockData";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

const PAGE_SIZE = 12;

function Badge({ type }) {
  return (
    <span
      style={{
        fontSize: "0.62rem",
        padding: "2px 8px",
        borderRadius: 20,
        fontFamily: "DM Mono, monospace",
        letterSpacing: "0.05em",
        fontWeight: 500,
        background:
          type === "income" ? "rgba(62,207,142,0.12)" : "rgba(240,96,96,0.12)",
        color: type === "income" ? "var(--accent-green)" : "var(--accent-red)",
      }}
    >
      {type}
    </span>
  );
}

function CategoryPill({ category }) {
  const color = CATEGORY_COLORS[category] || "#828ca0";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontSize: "0.75rem",
        padding: "3px 9px",
        borderRadius: 20,
        background: color + "22",
        color,
      }}
    >
      {CATEGORY_ICONS[category] || "📦"} {category}
    </span>
  );
}

// Admin-aware action button — disabled with tooltip in viewer mode
function ActionBtn({ children, onClick, danger, disabled, tooltipText }) {
  const [hov, setHov] = useState(false);
  const btn = (
    <button
      onClick={disabled ? undefined : onClick}
      onMouseEnter={() => !disabled && setHov(true)}
      onMouseLeave={() => setHov(false)}
      aria-label={disabled ? tooltipText : undefined}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        background: "none",
        border: `1px solid ${disabled ? "var(--border)" : hov ? (danger ? "var(--accent-red)" : "var(--accent-gold)") : "var(--border-light)"}`,
        color: disabled
          ? "var(--text-muted)"
          : hov
            ? danger
              ? "var(--accent-red)"
              : "var(--accent-gold)"
            : "var(--text-muted)",
        padding: "4px 10px",
        borderRadius: 6,
        fontSize: "0.72rem",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        transition: "all 0.2s ease",
        fontFamily: "DM Sans, sans-serif",
      }}
    >
      {children}
    </button>
  );

  if (disabled && tooltipText) {
    return <Tooltip text={tooltipText}>{btn}</Tooltip>;
  }
  return btn;
}

function PageBtn({ children, onClick, disabled, active }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        minWidth: 30,
        height: 30,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: `1px solid ${active ? "var(--accent-gold)" : hov ? "var(--border-light)" : "var(--border)"}`,
        background: active ? "var(--accent-gold-dim)" : "transparent",
        color: active
          ? "var(--accent-gold)"
          : disabled
            ? "var(--text-muted)"
            : "var(--text-secondary)",
        borderRadius: 6,
        cursor: disabled ? "not-allowed" : "pointer",
        fontSize: "0.78rem",
        fontFamily: "DM Mono, monospace",
        transition: "all 0.2s ease",
        opacity: disabled ? 0.4 : 1,
        padding: "0 6px",
      }}
    >
      {children}
    </button>
  );
}

export default function Transactions() {
  const { state, dispatch, loading } = useApp();
  const { addToast } = useToast();
  const allFiltered = useFilteredTransactions();
  const isAdmin = state.role === "admin";
  const [page, setPage] = useState(1);

  const categories = useMemo(
    () => [...new Set(state.transactions.map((t) => t.category))].sort(),
    [state.transactions],
  );

  const hasActiveFilters =
    state.filters.search || state.filters.category || state.filters.type;

  const setFilter = (key, val) => {
    setPage(1);
    dispatch({ type: "SET_FILTERS", payload: { [key]: val } });
  };

  const clearFilters = () => {
    setPage(1);
    dispatch({
      type: "SET_FILTERS",
      payload: { search: "", category: "", type: "" },
    });
  };

  const totalPages = Math.max(1, Math.ceil(allFiltered.length / PAGE_SIZE));
  const paginated = allFiltered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleDelete = (id) => {
    if (window.confirm("Delete this transaction?")) {
      dispatch({ type: "DELETE_TX", payload: id });
      addToast("Transaction deleted", "info");
      if (paginated.length === 1 && page > 1) setPage((p) => p - 1);
    }
  };

  return (
    <div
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
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        .tx-row:hover td { background: var(--bg-card-hover) !important; }
        .tx-row td { transition: background 0.18s ease; }
        @media(max-width:700px) {
          .hide-mobile { display: none !important; }
          .toolbar-wrap { flex-direction: column !important; }
        }
      `}</style>

      {/* Toolbar */}
      <div
        className="toolbar-wrap"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", gap: 9, flexWrap: "wrap", flex: 1 }}>
          {/* Search */}
          <div style={{ position: "relative", flex: 1, minWidth: 180 }}>
            <Search
              size={14}
              style={{
                position: "absolute",
                left: 11,
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
                pointerEvents: "none",
              }}
            />
            <input
              type="text"
              placeholder="Search transactions…"
              value={state.filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
              aria-label="Search transactions"
              style={{ ...fStyle, paddingLeft: 32, width: "100%" }}
            />
          </div>

          <select
            value={state.filters.category}
            onChange={(e) => setFilter("category", e.target.value)}
            aria-label="Filter by category"
            style={fStyle}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={state.filters.type}
            onChange={(e) => setFilter("type", e.target.value)}
            aria-label="Filter by type"
            style={fStyle}
          >
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select
            value={state.sort}
            onChange={(e) => {
              dispatch({ type: "SET_SORT", payload: e.target.value });
              setPage(1);
            }}
            aria-label="Sort transactions"
            style={fStyle}
          >
            <option value="date-desc">Date ↓</option>
            <option value="date-asc">Date ↑</option>
            <option value="amount-desc">Amount ↓</option>
            <option value="amount-asc">Amount ↑</option>
          </select>

          {/* Clear filters button */}
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              title="Clear all filters"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                background: "rgba(240,96,96,0.1)",
                border: "1px solid rgba(240,96,96,0.25)",
                color: "var(--accent-red)",
                padding: "7px 12px",
                borderRadius: "var(--radius-sm)",
                fontSize: "0.78rem",
                cursor: "pointer",
                fontFamily: "DM Sans, sans-serif",
                transition: "all 0.2s ease",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(240,96,96,0.18)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "rgba(240,96,96,0.1)")
              }
            >
              <X size={12} /> Clear
            </button>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              fontFamily: "DM Mono, monospace",
              whiteSpace: "nowrap",
            }}
          >
            {loading
              ? "—"
              : `${allFiltered.length} result${allFiltered.length !== 1 ? "s" : ""}`}
          </span>

          {/* Add button — disabled with tooltip for viewer */}
          <Tooltip text={!isAdmin ? "Only admins can perform this action" : ""}>
            <button
              onClick={
                isAdmin
                  ? () => dispatch({ type: "OPEN_MODAL", payload: null })
                  : undefined
              }
              aria-label="Add transaction"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: isAdmin
                  ? "var(--accent-gold)"
                  : "var(--bg-elevated)",
                color: isAdmin ? "#1a1200" : "var(--text-muted)",
                border: isAdmin ? "none" : "1px solid var(--border-light)",
                padding: "8px 16px",
                borderRadius: "var(--radius-sm)",
                fontSize: "0.8rem",
                fontWeight: 600,
                cursor: isAdmin ? "pointer" : "not-allowed",
                fontFamily: "DM Sans, sans-serif",
                whiteSpace: "nowrap",
                opacity: isAdmin ? 1 : 0.5,
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                if (isAdmin) {
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 16px rgba(201,168,76,0.3)";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "none";
              }}
              onMouseDown={(e) => {
                if (isAdmin)
                  e.currentTarget.style.transform = "translateY(0) scale(0.97)";
              }}
              onMouseUp={(e) => {
                if (isAdmin)
                  e.currentTarget.style.transform = "translateY(-1px)";
              }}
            >
              <Plus size={14} /> Add Transaction
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Table */}
      <Card>
        {loading ? (
          <TableSkeleton rows={6} />
        ) : allFiltered.length === 0 ? (
          /* Two distinct empty states */
          hasActiveFilters ? (
            <EmptyState
              icon="🔍"
              title="No matching transactions"
              subtitle="Try adjusting your search or filters"
              action={{ label: "Clear Filters", onClick: clearFilters }}
            />
          ) : (
            <EmptyState
              icon="💸"
              title="No transactions yet"
              subtitle="Start by adding your first transaction"
              action={
                isAdmin
                  ? {
                      label: "Add Transaction",
                      onClick: () =>
                        dispatch({ type: "OPEN_MODAL", payload: null }),
                    }
                  : null
              }
            />
          )
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    {[
                      "Date",
                      "Description",
                      "Category",
                      "Type",
                      "Amount",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className={h === "Category" ? "hide-mobile" : ""}
                        style={{
                          textAlign: "left",
                          padding: "13px 18px",
                          fontSize: "0.65rem",
                          letterSpacing: "0.1em",
                          textTransform: "uppercase",
                          color: "var(--text-muted)",
                          fontFamily: "DM Mono, monospace",
                          fontWeight: 400,
                          borderBottom: "1px solid var(--border)",
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((tx) => (
                    <tr key={tx.id} className="tx-row">
                      <td style={cell}>
                        <span
                          style={{
                            fontFamily: "DM Mono, monospace",
                            fontSize: "0.76rem",
                            color: "var(--text-muted)",
                          }}
                        >
                          {fmtDate(tx.date)}
                        </span>
                      </td>
                      <td
                        style={{
                          ...cell,
                          fontWeight: 500,
                          color: "var(--text-primary)",
                        }}
                      >
                        {tx.desc}
                      </td>
                      <td className="hide-mobile" style={cell}>
                        <CategoryPill category={tx.category} />
                      </td>
                      <td style={cell}>
                        <Badge type={tx.type} />
                      </td>
                      <td
                        style={{
                          ...cell,
                          fontFamily: "DM Mono, monospace",
                          fontWeight: 500,
                          color:
                            tx.type === "income"
                              ? "var(--accent-green)"
                              : "var(--text-primary)",
                        }}
                      >
                        {tx.type === "income" ? "+" : "−"}
                        {fmt(tx.amount)}
                      </td>
                      <td style={cell}>
                        <div style={{ display: "flex", gap: 6 }}>
                          <ActionBtn
                            disabled={!isAdmin}
                            tooltipText="Only admins can perform this action"
                            onClick={() =>
                              dispatch({ type: "OPEN_MODAL", payload: tx })
                            }
                          >
                            <Pencil size={11} /> Edit
                          </ActionBtn>
                          <ActionBtn
                            danger
                            disabled={!isAdmin}
                            tooltipText="Only admins can perform this action"
                            onClick={() => handleDelete(tx.id)}
                          >
                            <Trash2 size={11} /> Delete
                          </ActionBtn>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 18px",
                  borderTop: "1px solid var(--border)",
                }}
              >
                <span
                  style={{
                    fontSize: "0.73rem",
                    color: "var(--text-muted)",
                    fontFamily: "DM Mono, monospace",
                  }}
                >
                  Showing {(page - 1) * PAGE_SIZE + 1}–
                  {Math.min(page * PAGE_SIZE, allFiltered.length)} of{" "}
                  {allFiltered.length}
                </span>
                <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                  <PageBtn
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft size={14} />
                  </PageBtn>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(
                      (p) =>
                        p === 1 || p === totalPages || Math.abs(p - page) <= 1,
                    )
                    .reduce((acc, p, idx, arr) => {
                      if (idx > 0 && arr[idx - 1] !== p - 1) acc.push("…");
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((p, i) =>
                      typeof p === "string" ? (
                        <span
                          key={`e${i}`}
                          style={{
                            padding: "0 4px",
                            color: "var(--text-muted)",
                            fontSize: "0.8rem",
                          }}
                        >
                          …
                        </span>
                      ) : (
                        <PageBtn
                          key={p}
                          onClick={() => setPage(p)}
                          active={page === p}
                        >
                          {p}
                        </PageBtn>
                      ),
                    )}
                  <PageBtn
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    <ChevronRight size={14} />
                  </PageBtn>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}

const fStyle = {
  background: "var(--bg-elevated)",
  border: "1px solid var(--border-light)",
  color: "var(--text-secondary)",
  padding: "7px 28px 7px 10px",
  borderRadius: "var(--radius-sm)",
  fontSize: "0.8rem",
  cursor: "pointer",
  outline: "none",
  fontFamily: "DM Sans, sans-serif",
  appearance: "none",
  WebkitAppearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%23505870'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 9px center",
  transition: "border-color 0.2s ease",
};

const cell = {
  padding: "12px 18px",
  fontSize: "0.82rem",
  color: "var(--text-secondary)",
  borderBottom: "1px solid var(--border)",
  verticalAlign: "middle",
};
