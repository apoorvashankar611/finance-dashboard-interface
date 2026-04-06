import React, { createContext, useContext, useState, useCallback } from "react";
const ToastContext = createContext(null);
const COLORS = {
  success: "#3ecf8e",
  error: "#f06060",
  info: "#c9a84c",
  warning: "#c9a84c",
};
const ICONS = { success: "✓", error: "✕", info: "◎", warning: "⚠" };

function ToastItem({ toast, onRemove }) {
  const [visible, setVisible] = useState(false);
  React.useEffect(() => {
    const r = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(r);
  }, []);
  return (
    <div
      onClick={() => onRemove(toast.id)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "var(--bg-elevated)",
        border: "1px solid var(--border-light)",
        borderLeft: `3px solid ${COLORS[toast.type] || COLORS.info}`,
        borderRadius: "var(--radius-sm)",
        padding: "11px 16px",
        boxShadow: "var(--shadow)",
        fontSize: "0.83rem",
        color: "var(--text-primary)",
        cursor: "pointer",
        pointerEvents: "auto",
        minWidth: 220,
        maxWidth: 340,
        userSelect: "none",
        transform: visible ? "translateY(0)" : "translateY(20px)",
        opacity: visible ? 1 : 0,
        transition:
          "transform 0.25s cubic-bezier(0.4,0,0.2,1),opacity 0.25s ease",
      }}
    >
      <span
        style={{ color: COLORS[toast.type], fontWeight: 700, flexShrink: 0 }}
      >
        {ICONS[toast.type] || "◎"}
      </span>
      {toast.message}
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((message, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      3000,
    );
  }, []);
  const removeToast = useCallback(
    (id) => setToasts((prev) => prev.filter((t) => t.id !== id)),
    [],
  );
  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div
        style={{
          position: "fixed",
          bottom: 28,
          right: 28,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          zIndex: 9999,
          pointerEvents: "none",
        }}
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export function useToast() {
  return useContext(ToastContext);
}
