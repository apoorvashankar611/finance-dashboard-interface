import React, { createContext, useContext, useState, useEffect } from "react";
const STORAGE_KEY = "ledger_budgets_v1";
const DEFAULT_BUDGETS = {
  Housing: 1200,
  Food: 600,
  Transport: 300,
  Healthcare: 200,
  Entertainment: 200,
  Shopping: 300,
  Utilities: 150,
};
const BudgetContext = createContext(null);
export function BudgetProvider({ children }) {
  const [budgets, setBudgets] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_BUDGETS;
    } catch (_) {
      return DEFAULT_BUDGETS;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(budgets));
    } catch (_) {}
  }, [budgets]);
  const setBudget = (cat, amt) =>
    setBudgets((prev) => ({ ...prev, [cat]: amt }));
  const resetBudgets = () => setBudgets(DEFAULT_BUDGETS);
  return (
    <BudgetContext.Provider value={{ budgets, setBudget, resetBudgets }}>
      {children}
    </BudgetContext.Provider>
  );
}
export function useBudget() {
  return useContext(BudgetContext);
}
