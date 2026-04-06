import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { useToast } from "../context/ToastContext";
import { ALL_CATEGORIES } from "../data/mockData";
import { X } from "lucide-react";

export default function TransactionModal() {
  const { state, dispatch } = useApp();
  const { addToast } = useToast();
  const { modalOpen, editingTx } = state;
  const [form, setForm] = useState({
    desc: "",
    amount: "",
    type: "expense",
    category: "Food",
    date: new Date().toISOString().slice(0, 10),
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (modalOpen) {
      if (editingTx)
        setForm({
          desc: editingTx.desc,
          amount: editingTx.amount,
          type: editingTx.type,
          category: editingTx.category,
          date: editingTx.date,
        });
      else
        setForm({
          desc: "",
          amount: "",
          type: "expense",
          category: "Food",
          date: new Date().toISOString().slice(0, 10),
        });
      setError("");
    }
  }, [modalOpen, editingTx]);

  if (!modalOpen) return null;
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const save = () => {
    if (!form.desc.trim()) return setError("Please enter a description.");
    const amount = parseFloat(form.amount);
    if (isNaN(amount) || amount <= 0)
      return setError("Please enter a valid amount.");
    if (!form.date) return setError("Please select a date.");
    const payload = {
      desc: form.desc.trim(),
      amount,
      type: form.type,
      category: form.category,
      date: form.date,
    };
    if (editingTx) {
      dispatch({ type: "UPDATE_TX", payload: { ...editingTx, ...payload } });
      addToast("Transaction updated", "success");
    } else {
      dispatch({ type: "ADD_TX", payload });
      addToast("Transaction added", "success");
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) dispatch({ type: "CLOSE_MODAL" });
      }}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.72)",
        backdropFilter: "blur(5px)",
        zIndex: 200,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-light)",
          borderRadius: "var(--radius)",
          width: 480,
          maxWidth: "94vw",
          boxShadow: "var(--shadow-lg)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "18px 22px",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <h3
            style={{
              fontFamily: "Playfair Display, serif",
              fontSize: "1.08rem",
              color: "var(--text-primary)",
            }}
          >
            {editingTx ? "Edit Transaction" : "Add Transaction"}
          </h3>
          <button
            onClick={() => dispatch({ type: "CLOSE_MODAL" })}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--text-muted)",
              padding: "4px 8px",
              display: "flex",
              alignItems: "center",
            }}
          >
            <X size={16} />
          </button>
        </div>
        <div
          style={{
            padding: "18px 22px",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <F label="Description">
            <input
              value={form.desc}
              onChange={(e) => set("desc", e.target.value)}
              placeholder="e.g. Grocery shopping"
              style={inp}
            />
          </F>
          <div style={{ display: "flex", gap: 12 }}>
            <F label="Amount ($)" style={{ flex: 1 }}>
              <input
                type="number"
                value={form.amount}
                onChange={(e) => set("amount", e.target.value)}
                placeholder="0.00"
                min="0"
                step="0.01"
                style={inp}
              />
            </F>
            <F label="Type" style={{ flex: 1 }}>
              <select
                value={form.type}
                onChange={(e) => set("type", e.target.value)}
                style={inp}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </F>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <F label="Category" style={{ flex: 1 }}>
              <select
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
                style={inp}
              >
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </F>
            <F label="Date" style={{ flex: 1 }}>
              <input
                type="date"
                value={form.date}
                onChange={(e) => set("date", e.target.value)}
                style={inp}
              />
            </F>
          </div>
          {error && (
            <div
              style={{
                fontSize: "0.78rem",
                color: "var(--accent-red)",
                fontFamily: "DM Mono, monospace",
              }}
            >
              {error}
            </div>
          )}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
            padding: "14px 22px",
            borderTop: "1px solid var(--border)",
          }}
        >
          <button
            onClick={() => dispatch({ type: "CLOSE_MODAL" })}
            style={{
              background: "none",
              border: "1px solid var(--border-light)",
              color: "var(--text-secondary)",
              padding: "8px 18px",
              borderRadius: "var(--radius-sm)",
              fontSize: "0.82rem",
              cursor: "pointer",
              fontFamily: "DM Sans, sans-serif",
            }}
          >
            Cancel
          </button>
          <button
            onClick={save}
            style={{
              background: "var(--accent-gold)",
              color: "#1a1200",
              border: "none",
              padding: "8px 20px",
              borderRadius: "var(--radius-sm)",
              fontSize: "0.82rem",
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "DM Sans, sans-serif",
            }}
          >
            Save Transaction
          </button>
        </div>
      </div>
    </div>
  );
}
function F({ label, children, style = {} }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5, ...style }}>
      <label
        style={{
          fontSize: "0.68rem",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          color: "var(--text-muted)",
          fontFamily: "DM Mono, monospace",
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}
const inp = {
  background: "var(--bg-elevated)",
  border: "1px solid var(--border-light)",
  color: "var(--text-primary)",
  padding: "9px 11px",
  borderRadius: "var(--radius-sm)",
  fontSize: "0.84rem",
  outline: "none",
  fontFamily: "DM Sans, sans-serif",
  width: "100%",
  appearance: "none",
  WebkitAppearance: "none",
};
