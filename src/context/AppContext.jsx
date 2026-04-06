// src/context/AppContext.jsx
import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
} from "react";
import { generateMockTransactions } from "../data/mockData";

const STORAGE_KEY = "ledger_v2";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return null;
}

function saveState({ transactions, role, theme }) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ transactions, role, theme }),
    );
  } catch (_) {}
}

const saved = loadState();

const initialState = {
  transactions: saved?.transactions || generateMockTransactions(),
  role: saved?.role || "admin",
  theme: saved?.theme || "dark",
  period: 6,
  filters: { search: "", category: "", type: "" },
  sort: "date-desc",
  currentView: "dashboard",
  sidebarCollapsed: false,
  modalOpen: false,
  editingTx: null,
  nextId:
    Math.max(
      ...(saved?.transactions || generateMockTransactions()).map((t) => t.id),
      0,
    ) + 1,
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_VIEW":
      return { ...state, currentView: action.payload };
    case "SET_ROLE":
      return { ...state, role: action.payload };
    case "SET_THEME":
      return { ...state, theme: action.payload };
    case "SET_PERIOD":
      return { ...state, period: action.payload };
    case "SET_FILTERS":
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case "SET_SORT":
      return { ...state, sort: action.payload };
    case "OPEN_MODAL":
      return { ...state, modalOpen: true, editingTx: action.payload ?? null };
    case "CLOSE_MODAL":
      return { ...state, modalOpen: false, editingTx: null };
    case "ADD_TX": {
      const tx = { ...action.payload, id: state.nextId };
      return {
        ...state,
        transactions: [tx, ...state.transactions].sort(
          (a, b) => new Date(b.date) - new Date(a.date),
        ),
        nextId: state.nextId + 1,
        modalOpen: false,
        editingTx: null,
      };
    }
    case "UPDATE_TX": {
      const txns = state.transactions.map((t) =>
        t.id === action.payload.id ? { ...t, ...action.payload } : t,
      );
      return {
        ...state,
        transactions: txns,
        modalOpen: false,
        editingTx: null,
      };
    }
    case "DELETE_TX":
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload),
      };
    default:
      return state;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  // Simulated loading — resolves after 1.2s so skeletons are visible
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    saveState({
      transactions: state.transactions,
      role: state.role,
      theme: state.theme,
    });
  }, [state.transactions, state.role, state.theme]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
  }, [state.theme]);

  return (
    <AppContext.Provider value={{ state, dispatch, loading }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
