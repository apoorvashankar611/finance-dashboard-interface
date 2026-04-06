import { useMemo } from "react";
import { useApp } from "../context/AppContext";

export const fmt = (n) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(n);
export const fmtShort = (n) =>
  n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : fmt(n);
export const fmtDate = (s) =>
  new Date(s + "T12:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export const monthLabel = (ym) => {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
};

export function filterByPeriod(txns, months) {
  const from = new Date();
  from.setMonth(from.getMonth() - months + 1);
  from.setDate(1);
  return txns.filter((t) => new Date(t.date) >= from);
}
export function groupByMonth(txns) {
  const map = {};
  txns.forEach((t) => {
    const k = t.date.slice(0, 7);
    if (!map[k]) map[k] = { income: 0, expense: 0 };
    map[k][t.type] += t.amount;
  });
  return map;
}
export function useFilteredTransactions() {
  const { state } = useApp();
  const { transactions, period, filters, sort } = state;
  return useMemo(() => {
    let txns = filterByPeriod(transactions, period);
    if (filters.search) {
      const q = filters.search.toLowerCase();
      txns = txns.filter(
        (t) =>
          t.desc.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q),
      );
    }
    if (filters.category)
      txns = txns.filter((t) => t.category === filters.category);
    if (filters.type) txns = txns.filter((t) => t.type === filters.type);
    return [...txns].sort((a, b) => {
      if (sort === "date-desc") return new Date(b.date) - new Date(a.date);
      if (sort === "date-asc") return new Date(a.date) - new Date(b.date);
      if (sort === "amount-desc") return b.amount - a.amount;
      if (sort === "amount-asc") return a.amount - b.amount;
      return 0;
    });
  }, [transactions, period, filters, sort]);
}
export function useSummary() {
  const { state } = useApp();
  const txns = useMemo(
    () => filterByPeriod(state.transactions, state.period),
    [state.transactions, state.period],
  );
  return useMemo(() => {
    const income = txns
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const expense = txns
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
    const balance = income - expense;
    const savings = income > 0 ? (balance / income) * 100 : 0;
    const incomeCount = txns.filter((t) => t.type === "income").length;
    const expenseCount = txns.filter((t) => t.type === "expense").length;
    const prevFrom = new Date();
    prevFrom.setMonth(prevFrom.getMonth() - state.period * 2);
    prevFrom.setDate(1);
    const periodStart = new Date();
    periodStart.setMonth(periodStart.getMonth() - state.period + 1);
    periodStart.setDate(1);
    const prev = state.transactions.filter((t) => {
      const d = new Date(t.date);
      return d >= prevFrom && d < periodStart;
    });
    const pI = prev
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const pE = prev
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
    const trendPct = (c, p) =>
      p === 0 ? null : +(((c - p) / p) * 100).toFixed(1);
    return {
      income,
      expense,
      balance,
      savings,
      incomeCount,
      expenseCount,
      txns,
      trends: {
        balance: trendPct(balance, pI - pE),
        income: trendPct(income, pI),
        expense: trendPct(expense, pE),
      },
    };
  }, [txns, state.transactions, state.period]);
}
export function useChartData() {
  const { state } = useApp();
  const txns = useMemo(
    () => filterByPeriod(state.transactions, state.period),
    [state.transactions, state.period],
  );
  return useMemo(() => {
    const grouped = groupByMonth(txns);
    const keys = Object.keys(grouped).sort();
    const monthly = keys.map((k) => ({
      month: monthLabel(k),
      income: +grouped[k].income.toFixed(2),
      expense: +grouped[k].expense.toFixed(2),
      net: +(grouped[k].income - grouped[k].expense).toFixed(2),
    }));
    const catMap = {};
    txns
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        catMap[t.category] = (catMap[t.category] || 0) + t.amount;
      });
    const totalExp = Object.values(catMap).reduce((s, v) => s + v, 0);
    const byCategory = Object.entries(catMap)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({
        name,
        value: +value.toFixed(2),
        pct: +((value / totalExp) * 100).toFixed(1),
      }));
    return { monthly, byCategory, totalExp, keys };
  }, [txns]);
}
export function useInsights() {
  const { state } = useApp();
  const txns = useMemo(
    () => filterByPeriod(state.transactions, state.period),
    [state.transactions, state.period],
  );
  const { byCategory, monthly, totalExp } = useChartData();
  return useMemo(() => {
    const topCat = byCategory[0] || null;
    const avgMonthlySpend = monthly.length ? totalExp / monthly.length : 0;
    let bestMonth = null,
      bestNet = -Infinity;
    monthly.forEach((m) => {
      if (m.net > bestNet) {
        bestNet = m.net;
        bestMonth = m;
      }
    });
    const freqPerMonth = monthly.length
      ? (txns.length / monthly.length).toFixed(1)
      : "0";
    const income = txns
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const expense = txns
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
    const savRate = income > 0 ? ((income - expense) / income) * 100 : 0;
    const observations = [];
    observations.push({
      label: "Savings Rate",
      text:
        savRate >= 20
          ? `Your ${savRate.toFixed(0)}% savings rate is excellent — well above the recommended 20%.`
          : savRate >= 10
            ? `Your ${savRate.toFixed(0)}% savings rate is moderate. Try targeting 20%+.`
            : `Your ${savRate.toFixed(0)}% savings rate needs attention. Review discretionary spending.`,
    });
    if (topCat)
      observations.push({
        label: "Largest Category",
        text: `${topCat.name} is your biggest spend at ${fmt(topCat.value)}, making up ${topCat.pct}% of expenses.`,
      });
    if (monthly.length >= 2) {
      const last = monthly[monthly.length - 1],
        prev = monthly[monthly.length - 2];
      const chg =
        prev.expense > 0
          ? ((last.expense - prev.expense) / prev.expense) * 100
          : 0;
      if (chg > 15)
        observations.push({
          label: "Expense Spike",
          text: `Expenses jumped ${chg.toFixed(0)}% last month. Check recent transactions.`,
        });
      else if (chg < -10)
        observations.push({
          label: "Positive Trend",
          text: `Expenses dropped ${Math.abs(chg).toFixed(0)}% month-over-month. Great work!`,
        });
    }
    const foodAmt = byCategory.find((c) => c.name === "Food")?.value || 0;
    if (foodAmt && totalExp > 0 && (foodAmt / totalExp) * 100 > 25)
      observations.push({
        label: "Food Spending",
        text: `Food is ${((foodAmt / totalExp) * 100).toFixed(0)}% of expenses. Meal prepping could help.`,
      });
    const entAmt =
      byCategory.find((c) => c.name === "Entertainment")?.value || 0;
    if (entAmt > 0)
      observations.push({
        label: "Entertainment",
        text: `You spent ${fmt(entAmt)} on entertainment. ${entAmt / (monthly.length || 1) > 150 ? "Consider reviewing subscriptions." : "This looks reasonable."}`,
      });
    return {
      topCat,
      avgMonthlySpend,
      bestMonth,
      bestNet,
      freqPerMonth,
      observations: observations.slice(0, 6),
    };
  }, [txns, byCategory, monthly, totalExp]);
}
