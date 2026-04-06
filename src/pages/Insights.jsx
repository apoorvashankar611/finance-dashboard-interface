// src/pages/Insights.jsx
import React from "react";
import Card from "../components/Card";
import {
  CardSkeleton,
  ChartSkeleton,
  ShimmerStyles,
} from "../components/Skeleton";
import { EmptyChart } from "../components/EmptyState";
import { useApp } from "../context/AppContext";
import { useInsights, useChartData, fmt, fmtShort } from "../hooks/useFinance";
import { CATEGORY_COLORS } from "../data/mockData";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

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

function InsightCard({ eyebrow, value, desc, highlight, loading }) {
  const [hov, setHov] = React.useState(false);
  if (loading) return <CardSkeleton />;
  return (
    <Card
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        padding: "22px",
        background: highlight ? "var(--accent-gold-dim)" : "var(--bg-card)",
        borderColor: highlight
          ? "rgba(201,168,76,0.3)"
          : hov
            ? "var(--border-light)"
            : "var(--border)",
        transform: hov ? "translateY(-2px)" : "translateY(0)",
        boxShadow: hov ? "0 6px 24px rgba(0,0,0,0.2)" : "none",
        transition:
          "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
        cursor: "default",
      }}
    >
      <div
        style={{
          fontSize: "0.65rem",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          fontFamily: "DM Mono, monospace",
          color: highlight ? "var(--accent-gold)" : "var(--text-muted)",
          marginBottom: 8,
        }}
      >
        {eyebrow}
      </div>
      <div
        style={{
          fontFamily: "Playfair Display, serif",
          fontSize: "1.65rem",
          fontWeight: 700,
          color: "var(--text-primary)",
          lineHeight: 1.1,
          marginBottom: 6,
        }}
      >
        {value || "—"}
      </div>
      <div
        style={{
          fontSize: "0.75rem",
          color: "var(--text-muted)",
          fontFamily: "DM Mono, monospace",
          lineHeight: 1.4,
        }}
      >
        {desc}
      </div>
    </Card>
  );
}

export default function Insights() {
  const { loading } = useApp();
  const {
    topCat,
    avgMonthlySpend,
    bestMonth,
    bestNet,
    freqPerMonth,
    observations,
  } = useInsights();
  const { monthly, byCategory } = useChartData();
  const maxVal = byCategory[0]?.value || 1;
  const hasMonthly = monthly.length > 0;
  const hasCats = byCategory.length > 0;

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
        .ins-grid   { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; }
        .ins-charts { display: flex; gap: 14px; }
        @media(max-width:1100px) { .ins-charts { flex-direction: column !important; } }
        @media(max-width:900px)  { .ins-grid { grid-template-columns: repeat(2,1fr) !important; } }
        @media(max-width:480px)  { .ins-grid { grid-template-columns: 1fr !important; } }
      `}</style>

      {/* Headline cards */}
      <div className="ins-grid">
        <InsightCard
          loading={loading}
          highlight
          eyebrow="Top Spender"
          value={topCat?.name}
          desc={
            topCat
              ? `${fmt(topCat.value)} · ${topCat.pct}% of expenses`
              : "No expense data yet"
          }
        />
        <InsightCard
          loading={loading}
          eyebrow="Avg. Monthly Spend"
          value={loading ? "" : fmtShort(avgMonthlySpend)}
          desc="across all categories"
        />
        <InsightCard
          loading={loading}
          eyebrow="Best Month"
          value={bestMonth?.month}
          desc={bestNet > -Infinity ? `Net: ${fmt(bestNet)}` : "No data yet"}
        />
        <InsightCard
          loading={loading}
          eyebrow="Avg. Transactions"
          value={loading ? "" : `${freqPerMonth}/mo`}
          desc="transactions per month"
        />
      </div>

      {/* Charts */}
      <div className="ins-charts">
        <Card style={{ flex: 1, padding: "22px 20px 16px" }}>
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
              Monthly
            </div>
            <h3
              style={{
                fontFamily: "Playfair Display, serif",
                fontSize: "1rem",
                fontWeight: 600,
                color: "var(--text-primary)",
              }}
            >
              Income vs Expenses
            </h3>
          </div>
          {loading ? (
            <ChartSkeleton height={240} />
          ) : !hasMonthly ? (
            <EmptyChart height={240} />
          ) : (
            <div style={{ animation: "fadeIn 0.5s ease" }}>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={monthly}
                  margin={{ top: 4, right: 8, left: -10, bottom: 0 }}
                  barGap={3}
                >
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
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="rgba(62,207,142,0.5)"
                    stroke="#3ecf8e"
                    strokeWidth={1.5}
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="expense"
                    name="Expenses"
                    fill="rgba(240,96,96,0.4)"
                    stroke="#f06060"
                    strokeWidth={1.5}
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card style={{ flex: 1, padding: "22px 22px 20px" }}>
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
              Distribution
            </div>
            <h3
              style={{
                fontFamily: "Playfair Display, serif",
                fontSize: "1rem",
                fontWeight: 600,
                color: "var(--text-primary)",
              }}
            >
              Spending by Category
            </h3>
          </div>
          {loading ? (
            <>
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} style={{ marginBottom: 14 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 5,
                    }}
                  >
                    <div
                      style={{
                        height: 10,
                        width: 80,
                        borderRadius: 4,
                        background: "var(--bg-elevated)",
                        backgroundImage:
                          "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
                        backgroundSize: "200% 100%",
                        animation: "shimmer 1.6s infinite linear",
                      }}
                    />
                    <div
                      style={{
                        height: 10,
                        width: 50,
                        borderRadius: 4,
                        background: "var(--bg-elevated)",
                        backgroundImage:
                          "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
                        backgroundSize: "200% 100%",
                        animation: "shimmer 1.6s infinite linear",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      height: 5,
                      background: "var(--bg-elevated)",
                      borderRadius: 3,
                    }}
                  />
                </div>
              ))}
            </>
          ) : !hasCats ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                height: 200,
                gap: 10,
                opacity: 0.5,
              }}
            >
              <div style={{ fontSize: "1.8rem" }}>📊</div>
              <p
                style={{
                  fontSize: "0.78rem",
                  color: "var(--text-muted)",
                  fontFamily: "DM Mono, monospace",
                }}
              >
                No expense data
              </p>
            </div>
          ) : (
            <div style={{ animation: "fadeIn 0.5s ease" }}>
              {byCategory.slice(0, 8).map((c) => (
                <div key={c.name} style={{ marginBottom: 10 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.75rem",
                      marginBottom: 5,
                    }}
                  >
                    <span style={{ color: "var(--text-secondary)" }}>
                      {c.name}
                    </span>
                    <span
                      style={{
                        fontFamily: "DM Mono, monospace",
                        color: "var(--text-muted)",
                      }}
                    >
                      {fmtShort(c.value)}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 5,
                      background: "var(--bg-elevated)",
                      borderRadius: 3,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${((c.value / maxVal) * 100).toFixed(1)}%`,
                        background: CATEGORY_COLORS[c.name] || "#828ca0",
                        borderRadius: 3,
                        transition: "width 0.8s cubic-bezier(0.4,0,0.2,1)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Smart Observations */}
      <Card style={{ padding: "22px 24px" }}>
        <h3
          style={{
            fontFamily: "Playfair Display, serif",
            fontSize: "1rem",
            fontWeight: 600,
            color: "var(--text-primary)",
            marginBottom: 16,
          }}
        >
          ◎ Smart Observations
        </h3>
        {loading ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))",
              gap: 12,
            }}
          >
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                style={{
                  padding: "14px 16px",
                  background: "var(--bg-elevated)",
                  borderRadius: "var(--radius-sm)",
                  borderLeft: "3px solid var(--border-light)",
                }}
              >
                <div
                  style={{
                    height: 8,
                    width: 80,
                    borderRadius: 4,
                    marginBottom: 10,
                    background: "var(--border-light)",
                    backgroundImage:
                      "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 1.6s infinite linear",
                  }}
                />
                <div
                  style={{
                    height: 10,
                    width: "100%",
                    borderRadius: 4,
                    marginBottom: 6,
                    background: "var(--border-light)",
                    backgroundImage:
                      "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 1.6s infinite linear",
                  }}
                />
                <div
                  style={{
                    height: 10,
                    width: "70%",
                    borderRadius: 4,
                    background: "var(--border-light)",
                    backgroundImage:
                      "linear-gradient(90deg,var(--bg-elevated) 0%,var(--border-light) 50%,var(--bg-elevated) 100%)",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 1.6s infinite linear",
                  }}
                />
              </div>
            ))}
          </div>
        ) : observations.length === 0 ? (
          <p
            style={{
              color: "var(--text-muted)",
              fontSize: "0.82rem",
              fontFamily: "DM Mono, monospace",
            }}
          >
            Add more transactions to generate insights.
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))",
              gap: 12,
              animation: "fadeIn 0.4s ease",
            }}
          >
            {observations.map((o, i) => (
              <div
                key={i}
                style={{
                  padding: "14px 16px",
                  background: "var(--bg-elevated)",
                  borderRadius: "var(--radius-sm)",
                  borderLeft: "3px solid var(--accent-gold)",
                  transition: "transform 0.2s ease",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.transform = "translateX(3px)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.transform = "translateX(0)")
                }
              >
                <div
                  style={{
                    fontSize: "0.65rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    fontFamily: "DM Mono, monospace",
                    color: "var(--accent-gold)",
                    marginBottom: 5,
                  }}
                >
                  {o.label}
                </div>
                <p
                  style={{
                    fontSize: "0.8rem",
                    color: "var(--text-secondary)",
                    lineHeight: 1.55,
                  }}
                >
                  {o.text}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
