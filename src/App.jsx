// src/App.jsx
import React, { useState, useEffect } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { ToastProvider } from "./context/ToastContext";
import { BudgetProvider } from "./context/BudgetContext";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import TransactionModal from "./components/TransactionModal";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Insights from "./pages/Insights";
import Budgets from "./pages/Budgets";
import { useKeyboard } from "./hooks/useKeyboard";

const VIEWS = {
  dashboard: <Dashboard />,
  transactions: <Transactions />,
  insights: <Insights />,
  budgets: <Budgets />,
};

function AppShell() {
  const { state } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  useKeyboard();

  // Close sidebar on view change (mobile)
  useEffect(() => {
    setMobileOpen(false);
  }, [state.currentView]);

  // Close sidebar on resize back to desktop
  useEffect(() => {
    const handler = () => {
      if (window.innerWidth > 768) setMobileOpen(false);
    };
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  return (
    <div style={{ display: "flex", minHeight: "100vh", position: "relative" }}>
      <style>{`
        /* ── Sidebar responsive ── */
        @media (max-width: 768px) {
          .sidebar-aside {
            transform: translateX(-100%);
            transition: transform 0.28s cubic-bezier(0.4,0,0.2,1);
          }
          .sidebar-aside.open {
            transform: translateX(0);
            box-shadow: 0 0 0 100vw rgba(0,0,0,0.5);
          }
          .main-content {
            margin-left: 0 !important;
            max-width: 100vw !important;
          }
        }

        /* ── Page padding responsive ── */
        @media (max-width: 768px) {
          .page-pad { padding: 16px 14px !important; }
        }
        @media (max-width: 480px) {
          .page-pad { padding: 12px 10px !important; }
        }
      `}</style>

      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div
        className="main-content"
        style={{
          marginLeft: "var(--sidebar-w)",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          maxWidth: "calc(100vw - var(--sidebar-w))",
          transition: "margin-left 0.28s ease",
        }}
      >
        <Topbar onMenuToggle={() => setMobileOpen((o) => !o)} />
        <main style={{ flex: 1 }}>
          {VIEWS[state.currentView] || <Dashboard />}
        </main>
      </div>

      <TransactionModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <BudgetProvider>
          <AppShell />
        </BudgetProvider>
      </ToastProvider>
    </AppProvider>
  );
}
