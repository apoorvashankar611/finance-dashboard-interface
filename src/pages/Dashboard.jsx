// src/pages/Dashboard.jsx
import React from "react";
import Card from "../components/Card";
import {
  CardSkeleton,
  ChartSkeleton,
  ShimmerStyles,
} from "../components/Skeleton";
import EmptyState, { EmptyChart } from "../components/EmptyState";
import { useApp } from "../context/AppContext";
import {
  useSummary,
  useChartData,
  fmt,
  fmtShort,
  fmtDate,
} from "../hooks/useFinance";
import { CATEGORY_ICONS, CATEGORY_COLORS } from "../data/mockData";
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

// ── Custom Tooltip ────────────────────────────────────────────────────────────
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "rgba(24,28,38,0.97)",
        border: "1px solid var(--border-light)",
        borderRadius: 8,
        padding: "10px 14px",
      }}
    >
      <div
        style={{
          fontSize: "0.7rem",
          color: "var(--text-muted)",
          fontFamily: "DM Mono, monospace",
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      {payload.map((p) => (
        <div
          key={p.name}
          style={{
            fontSize: "0.82rem",
            color: p.color,
            fontFamily: "DM Mono, monospace",
            marginBottom: 2,
          }}
        >
          {p.name}: {fmt(p.value)}
        </div>
      ))}
    </div>
  );
};

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div
      style={{
        background: "rgba(24,28,38,0.97)",
        border: "1px solid var(--border-light)",
        borderRadius: 8,
        padding: "8px 12px",
        fontSize: "0.8rem",
        color: CATEGORY_COLORS[d.name] || "#828ca0",
        fontFamily: "DM Mono, monospace",
      }}
    >
      {d.name}: {fmt(d.value)} ({d.payload.pct}%)
    </div>
  );
};

// ── Summary Card ─────────────────────────────────────────────────────────────
function SummaryCard({
  label,
  value,
  trend,
  trendPositiveIsGood = true,
  sub,
  accentColor,
}) {
  const [hov, setHov] = React.useState(false);
  const trendGood =
    trend === null ? null : trendPositiveIsGood ? trend > 0 : trend < 0;
  const TrendIcon =
    trend === null ? Minus : trend > 0 ? TrendingUp : TrendingDown;

  return (
    <Card
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: "20px 22px",
        position: "relative",
        overflow: "hidden",
        transform: hov
          ? "translateY(-2px) scale(1.01)"
          : "translateY(0) scale(1)",
        boxShadow: hov ? "0 8px 32px rgba(0,0,0,0.3)" : "none",
        transition:
          "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
        cursor: "default",
        borderColor: hov ? "var(--border-light)" : "var(--border)",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 2.5,
          background: `linear-gradient(90deg,${accentColor},transparent)`,
          borderRadius: "var(--radius) var(--radius) 0 0",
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
          fontSize: "1.85rem",
          fontWeight: 600,
          color: "var(--text-primary)",
          lineHeight: 1.1,
          marginBottom: 6,
        }}
      >
        {value}
      </div>
      {trend !== null && trend !== undefined ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontSize: "0.75rem",
            fontFamily: "DM Mono, monospace",
            color: trendGood ? "var(--accent-green)" : "var(--accent-red)",
          }}
        >
          <TrendIcon size={12} />
          {Math.abs(trend)}% vs prev period
        </div>
      ) : (
        <div
          style={{
            fontSize: "0.75rem",
            color: "var(--text-muted)",
            marginTop: 4,
          }}
        >
          {sub}
        </div>
      )}
      {sub && trend !== null && trend !== undefined && (
        <div
          style={{
            fontSize: "0.73rem",
            color: "var(--text-muted)",
            marginTop: 4,
          }}
        >
          {sub}
        </div>
      )}
    </Card>
  );
}

// ── Transaction Row ───────────────────────────────────────────────────────────
function TxRow({ tx }) {
  const [hov, setHov] = React.useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "9px 10px",
        borderRadius: "var(--radius-sm)",
        background: hov ? "var(--bg-elevated)" : "transparent",
        transition: "background 0.18s ease",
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
          fontSize: "1rem",
          background: (CATEGORY_COLORS[tx.category] || "#828ca0") + "22",
          transition: "transform 0.18s ease",
          transform: hov ? "scale(1.08)" : "scale(1)",
        }}
      >
        {CATEGORY_ICONS[tx.category] || "📦"}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: "0.84rem",
            color: "var(--text-primary)",
            fontWeight: 500,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {tx.desc}
        </div>
        <div
          style={{
            fontSize: "0.7rem",
            color: "var(--text-muted)",
            fontFamily: "DM Mono, monospace",
            marginTop: 1,
          }}
        >
          {tx.category} · {fmtDate(tx.date)}
        </div>
      </div>
      <span
        style={{
          fontSize: "0.62rem",
          padding: "2px 7px",
          borderRadius: 20,
          fontFamily: "DM Mono, monospace",
          fontWeight: 500,
          background:
            tx.type === "income"
              ? "rgba(62,207,142,0.12)"
              : "rgba(240,96,96,0.12)",
          color:
            tx.type === "income" ? "var(--accent-green)" : "var(--accent-red)",
        }}
      >
        {tx.type}
      </span>
      <div
        style={{
          fontFamily: "DM Mono, monospace",
          fontSize: "0.86rem",
          fontWeight: 500,
          color:
            tx.type === "income"
              ? "var(--accent-green)"
              : "var(--text-primary)",
          flexShrink: 0,
        }}
      >
        {tx.type === "income" ? "+" : "−"}
        {fmt(tx.amount)}
      </div>
    </div>
  );
}

// ── Dashboard ────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { state, dispatch, loading } = useApp();
  const {
    income,
    expense,
    balance,
    savings,
    incomeCount,
    expenseCount,
    trends,
    txns,
  } = useSummary();
  const { monthly, byCategory } = useChartData();
  const recent = txns.slice(0, 8);
  const hasChartData = monthly.length > 0;
  const hasPieData = byCategory.length > 0;
  const noData = !loading && state.transactions.length === 0;

  // Full empty-state when ALL transactions are deleted
  if (noData) {
    return (
      <div
        className="page-pad"
        style={{
          padding: "26px 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "70vh",
          animation: "fadeUp 0.3s ease",
        }}
      >
        <ShimmerStyles />
        <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}`}</style>
        <div style={{ textAlign: "center", maxWidth: 380 }}>
          <div style={{ fontSize: "4rem", marginBottom: 20 }}>💸</div>
          <h2
            style={{
              fontFamily: "Playfair Display, serif",
              fontSize: "1.6rem",
              fontWeight: 600,
              color: "var(--text-primary)",
              marginBottom: 10,
            }}
          >
            No transactions yet
          </h2>
          <p
            style={{
              fontSize: "0.85rem",
              color: "var(--text-muted)",
              fontFamily: "DM Mono, monospace",
              lineHeight: 1.7,
              marginBottom: 28,
            }}
          >
            Your dashboard is empty. Add your first transaction to see your
            balance, charts, and insights come to life.
          </p>
          {state.role === "admin" ? (
            <button
              onClick={() => dispatch({ type: "OPEN_MODAL", payload: null })}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "var(--accent-gold)",
                color: "#1a1200",
                border: "none",
                padding: "11px 28px",
                borderRadius: "var(--radius-sm)",
                fontSize: "0.88rem",
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "DM Sans, sans-serif",
                boxShadow: "0 4px 20px rgba(201,168,76,0.3)",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow =
                  "0 6px 28px rgba(201,168,76,0.4)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 4px 20px rgba(201,168,76,0.3)";
              }}
            >
              + Add First Transaction
            </button>
          ) : (
            <p
              style={{
                fontSize: "0.75rem",
                color: "var(--text-muted)",
                fontFamily: "DM Mono, monospace",
              }}
            >
              Switch to{" "}
              <strong style={{ color: "var(--accent-gold)" }}>Admin</strong> in
              the sidebar to add transactions.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 20,
        padding: "26px 28px",
        animation: "fadeUp 0.3s ease",
      }}
    >
      <ShimmerStyles />
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        .dash-summary-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; }
        .dash-charts-row   { display: flex; gap: 14px; }
        @media(max-width:1100px) { .dash-charts-row { flex-direction: column !important; } }
        @media(max-width:900px)  { .dash-summary-grid { grid-template-columns: repeat(2,1fr) !important; } }
        @media(max-width:480px)  { .dash-summary-grid { grid-template-columns: 1fr !important; } }
      `}</style>

      {/* Summary Cards */}
      <div className="dash-summary-grid">
        {loading ? (
          [1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <SummaryCard
              label="Total Balance"
              value={fmt(balance)}
              trend={trends.balance}
              sub={`${incomeCount + expenseCount} transactions`}
              accentColor="var(--accent-gold)"
            />
            <SummaryCard
              label="Total Income"
              value={fmt(income)}
              trend={trends.income}
              sub={`${incomeCount} transactions`}
              accentColor="var(--accent-green)"
              trendPositiveIsGood
            />
            <SummaryCard
              label="Total Expenses"
              value={fmt(expense)}
              trend={trends.expense}
              sub={`${expenseCount} transactions`}
              accentColor="var(--accent-red)"
              trendPositiveIsGood={false}
            />
            <SummaryCard
              label="Savings Rate"
              value={`${savings.toFixed(1)}%`}
              trend={null}
              sub="of income saved"
              accentColor="var(--accent-blue)"
            />
          </>
        )}
      </div>

      {/* Charts */}
      <div className="dash-charts-row">
        {/* Area chart */}
        <Card style={{ flex: 3, padding: "22px 20px 16px" }}>
          <div style={{ marginBottom: 16 }}>
            <div
              style={{
                fontSize: "0.65rem",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "var(--accent-gold)",
                fontFamily: "DM Mono, monospace",
                marginBottom: 3,
              }}
            >
              Time Series
            </div>
            <h3
              style={{
                fontFamily: "Playfair Display, serif",
                fontSize: "1rem",
                fontWeight: 600,
                color: "var(--text-primary)",
              }}
            >
              Balance Trend
            </h3>
          </div>
          {loading ? (
            <ChartSkeleton height={220} />
          ) : !hasChartData ? (
            <EmptyChart height={220} />
          ) : (
            <div style={{ animation: "fadeIn 0.5s ease" }}>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart
                  data={monthly}
                  margin={{ top: 4, right: 8, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="gI" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3ecf8e" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3ecf8e" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="#f06060"
                        stopOpacity={0.15}
                      />
                      <stop offset="95%" stopColor="#f06060" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(39,45,63,0.7)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{
                      fill: "#505870",
                      fontSize: 10,
                      fontFamily: "DM Mono",
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{
                      fill: "#505870",
                      fontSize: 10,
                      fontFamily: "DM Mono",
                    }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={fmtShort}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="#3ecf8e"
                    fill="url(#gI)"
                    strokeWidth={2}
                    dot={{
                      r: 3,
                      fill: "#3ecf8e",
                      strokeWidth: 2,
                      stroke: "#181c26",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="expense"
                    name="Expenses"
                    stroke="#f06060"
                    fill="url(#gE)"
                    strokeWidth={2}
                    dot={{
                      r: 3,
                      fill: "#f06060",
                      strokeWidth: 2,
                      stroke: "#181c26",
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
              <div
                style={{
                  display: "flex",
                  gap: 16,
                  marginTop: 10,
                  justifyContent: "center",
                }}
              >
                {[
                  ["Income", "#3ecf8e"],
                  ["Expenses", "#f06060"],
                ].map(([l, c]) => (
                  <span
                    key={l}
                    style={{
                      fontSize: "0.7rem",
                      fontFamily: "DM Mono, monospace",
                      color: c,
                    }}
                  >
                    ● {l}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Donut */}
        <Card style={{ flex: 2, padding: "22px 20px 16px" }}>
          <div style={{ marginBottom: 16 }}>
            <div
              style={{
                fontSize: "0.65rem",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "var(--accent-gold)",
                fontFamily: "DM Mono, monospace",
                marginBottom: 3,
              }}
            >
              Breakdown
            </div>
            <h3
              style={{
                fontFamily: "Playfair Display, serif",
                fontSize: "1rem",
                fontWeight: 600,
                color: "var(--text-primary)",
              }}
            >
              By Category
            </h3>
          </div>
          {loading ? (
            <ChartSkeleton height={180} />
          ) : !hasPieData ? (
            <EmptyChart height={180} />
          ) : (
            <div style={{ animation: "fadeIn 0.5s ease" }}>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={byCategory}
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={78}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {byCategory.map((e, i) => (
                      <Cell
                        key={i}
                        fill={(CATEGORY_COLORS[e.name] || "#828ca0") + "cc"}
                        stroke={CATEGORY_COLORS[e.name] || "#828ca0"}
                        strokeWidth={1.5}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 5,
                  marginTop: 6,
                }}
              >
                {byCategory.slice(0, 5).map((c) => (
                  <div
                    key={c.name}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: "0.73rem",
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 7,
                        color: "var(--text-secondary)",
                      }}
                    >
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: CATEGORY_COLORS[c.name] || "#828ca0",
                          flexShrink: 0,
                        }}
                      />
                      {c.name}
                    </span>
                    <span
                      style={{
                        fontFamily: "DM Mono, monospace",
                        color: "var(--text-muted)",
                        fontSize: "0.68rem",
                      }}
                    >
                      {c.pct}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card style={{ padding: "20px 22px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <h3
            style={{
              fontFamily: "Playfair Display, serif",
              fontSize: "1rem",
              fontWeight: 600,
              color: "var(--text-primary)",
            }}
          >
            Recent Transactions
          </h3>
          {!loading && recent.length > 0 && (
            <button
              onClick={() =>
                dispatch({ type: "SET_VIEW", payload: "transactions" })
              }
              style={{
                fontSize: "0.76rem",
                color: "var(--accent-gold)",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontFamily: "DM Mono, monospace",
                letterSpacing: "0.02em",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.7")}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
            >
              View All →
            </button>
          )}
        </div>

        {loading ? (
          // Skeleton rows
          Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "9px 10px",
                opacity: 1 - i * 0.12,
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
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <div
                  style={{
                    height: 12,
                    width: "55%",
                    background: "var(--bg-elevated)",
                    backgroundImage:
                      "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 1.6s infinite linear",
                    borderRadius: 4,
                  }}
                />
                <div
                  style={{
                    height: 10,
                    width: "30%",
                    background: "var(--bg-elevated)",
                    backgroundImage:
                      "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 1.6s infinite linear",
                    borderRadius: 4,
                  }}
                />
              </div>
              <div
                style={{
                  height: 12,
                  width: 60,
                  background: "var(--bg-elevated)",
                  backgroundImage:
                    "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
                  backgroundSize: "200% 100%",
                  animation: "shimmer 1.6s infinite linear",
                  borderRadius: 4,
                }}
              />
            </div>
          ))
        ) : recent.length === 0 ? (
          <EmptyState
            icon="💸"
            title="No transactions yet"
            subtitle="Start by adding your first transaction to see it here"
            action={
              state.role === "admin"
                ? {
                    label: "Add Transaction",
                    onClick: () =>
                      dispatch({ type: "OPEN_MODAL", payload: null }),
                  }
                : null
            }
            style={{ padding: "40px 20px" }}
          />
        ) : (
          recent.map((tx) => <TxRow key={tx.id} tx={tx} />)
        )}
      </Card>
    </div>
  );
}
