import { useEffect } from "react";
import { useApp } from "../context/AppContext";
export function useKeyboard() {
  const { state, dispatch } = useApp();
  useEffect(() => {
    const handler = (e) => {
      const tag = document.activeElement?.tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      if (e.key === "Escape" && state.modalOpen)
        dispatch({ type: "CLOSE_MODAL" });
      if (e.key === "n" && !state.modalOpen && state.role === "admin")
        dispatch({ type: "OPEN_MODAL", payload: null });
      if (e.key === "1") dispatch({ type: "SET_VIEW", payload: "dashboard" });
      if (e.key === "2")
        dispatch({ type: "SET_VIEW", payload: "transactions" });
      if (e.key === "3") dispatch({ type: "SET_VIEW", payload: "insights" });
      if (e.key === "4") dispatch({ type: "SET_VIEW", payload: "budgets" });
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [state.modalOpen, state.role, dispatch]);
}
