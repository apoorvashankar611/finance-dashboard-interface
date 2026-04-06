export const CATEGORY_ICONS = {
  Housing: "🏠",
  Food: "🍽️",
  Transport: "🚗",
  Healthcare: "🏥",
  Entertainment: "🎬",
  Shopping: "🛍️",
  Utilities: "⚡",
  Salary: "💼",
  Investment: "📈",
  Freelance: "💻",
  Other: "📦",
};
export const CATEGORY_COLORS = {
  Housing: "#4f8ef7",
  Food: "#3ecf8e",
  Transport: "#ffb43c",
  Healthcare: "#f06060",
  Entertainment: "#9b72f7",
  Shopping: "#ff78b4",
  Utilities: "#50dcdc",
  Salary: "#3ecf8e",
  Investment: "#c9a84c",
  Freelance: "#e8c970",
  Other: "#828ca0",
};
export const ALL_CATEGORIES = [
  "Housing",
  "Food",
  "Transport",
  "Healthcare",
  "Entertainment",
  "Shopping",
  "Utilities",
  "Salary",
  "Investment",
  "Freelance",
  "Other",
];
const rand = (min, max) =>
  Math.round((Math.random() * (max - min) + min) * 100) / 100;
const randDate = (year, month, d1, d2) => {
  const d = new Date(year, month, Math.floor(Math.random() * (d2 - d1) + d1));
  return d.toISOString().split("T")[0];
};
export function generateMockTransactions() {
  const txns = [];
  let id = 1;
  const now = new Date();
  const incomeTypes = [
    { desc: "Monthly Salary", cat: "Salary", min: 4200, max: 4800 },
    { desc: "Freelance Project", cat: "Freelance", min: 500, max: 1800 },
    { desc: "Investment Return", cat: "Investment", min: 100, max: 600 },
    { desc: "Side Consulting", cat: "Freelance", min: 300, max: 900 },
  ];
  const expenseTypes = [
    { desc: "Rent Payment", cat: "Housing", min: 1100, max: 1100, freq: 1 },
    { desc: "Grocery Store", cat: "Food", min: 60, max: 200, freq: 6 },
    { desc: "Restaurant Dining", cat: "Food", min: 25, max: 90, freq: 5 },
    { desc: "Gas Station", cat: "Transport", min: 40, max: 80, freq: 4 },
    { desc: "Uber / Ride", cat: "Transport", min: 12, max: 35, freq: 3 },
    { desc: "Netflix", cat: "Entertainment", min: 15, max: 15, freq: 1 },
    { desc: "Spotify", cat: "Entertainment", min: 10, max: 10, freq: 1 },
    { desc: "Cinema Tickets", cat: "Entertainment", min: 20, max: 55, freq: 2 },
    { desc: "Online Shopping", cat: "Shopping", min: 30, max: 250, freq: 3 },
    { desc: "Clothing Store", cat: "Shopping", min: 50, max: 300, freq: 1 },
    { desc: "Electric Bill", cat: "Utilities", min: 80, max: 140, freq: 1 },
    { desc: "Internet Bill", cat: "Utilities", min: 50, max: 70, freq: 1 },
    { desc: "Doctor Visit", cat: "Healthcare", min: 40, max: 120, freq: 1 },
    { desc: "Pharmacy", cat: "Healthcare", min: 15, max: 60, freq: 2 },
    { desc: "Coffee Shop", cat: "Food", min: 4, max: 18, freq: 8 },
    { desc: "Online Course", cat: "Entertainment", min: 30, max: 100, freq: 1 },
  ];
  for (let m = 0; m < 6; m++) {
    const date = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const yr = date.getFullYear(),
      mo = date.getMonth();
    txns.push({
      id: id++,
      desc: "Monthly Salary",
      category: "Salary",
      type: "income",
      amount: rand(4200, 4800),
      date: randDate(yr, mo, 1, 5),
    });
    for (const t of incomeTypes.slice(1)) {
      if (Math.random() > 0.5)
        txns.push({
          id: id++,
          desc: t.desc,
          category: t.cat,
          type: "income",
          amount: rand(t.min, t.max),
          date: randDate(yr, mo, 5, 25),
        });
    }
    for (const t of expenseTypes) {
      const count = Math.max(1, t.freq + Math.floor(Math.random() * 2 - 1));
      for (let i = 0; i < count; i++) {
        if (t.freq === 1 || Math.random() > 0.2)
          txns.push({
            id: id++,
            desc: t.desc,
            category: t.cat,
            type: "expense",
            amount: rand(t.min, t.max),
            date: randDate(yr, mo, 1, 28),
          });
      }
    }
  }
  return txns.sort((a, b) => new Date(b.date) - new Date(a.date));
}
