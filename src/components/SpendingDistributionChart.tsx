import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { OutletContextType } from "./Dashboard";
import {
  PieChart,
  Pie,
  Legend,
  Tooltip,
  ResponsiveContainer,
  Sector,
  type PieSectorShapeProps,
  type LegendPayload,
} from "recharts";

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const formatRupees = (cents: number) =>
  `₹${(cents / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

const formatCategoryName = (name: string) =>
  name.charAt(0).toUpperCase() + name.slice(1);

export function SpendingDistributionChart() {
  const { transactions, selectedAccountId, categoriesMap } =
    useOutletContext<OutletContextType>();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const scopedTransactions =
    transactions.state === "loaded"
      ? transactions.data.filter((trx) =>
          selectedAccountId ? trx.account_id === selectedAccountId : true,
        )
      : [];

  const calculatedExpenseTotals = scopedTransactions.reduce(
    (acc: Record<string, number>, transaction) => {
      if (transaction.amount_cents > 0) return acc;

      const category = transaction.category_id
        ? (categoriesMap.get(transaction.category_id) ?? "Uncategorized")
        : "Uncategorized";

      acc[category] = (acc[category] ?? 0) + Math.abs(transaction.amount_cents);

      return acc;
    },
    {} as Record<string, number>,
  );

  const chartData = Object.entries(calculatedExpenseTotals)
    .map(([category, total]) => ({
      category,
      total,
    }))
    .sort((a, b) => b.total - a.total);

  const totalExpenses = chartData.reduce((sum, item) => sum + item.total, 0);
  const activeItem =
    activeIndex !== null && chartData[activeIndex]
      ? chartData[activeIndex]
      : null;

  const renderCategorySector = (props: PieSectorShapeProps) => {
    const isActive = activeIndex === props.index;
    const isDimmed = activeIndex !== null && !isActive;

    return (
      <Sector
        {...props}
        outerRadius={props.outerRadius}
        fill={COLORS[props.index % COLORS.length]}
        className={`donut-sector ${isActive ? "is-active" : ""} ${
          isDimmed ? "is-dimmed" : ""
        }`}
      />
    );
  };

  const renderDonutLegend = ({
    payload,
  }: {
    payload?: readonly LegendPayload[];
  }) => {
    if (!payload || payload.length === 0) return null;

    return (
      <div className="donut-legend">
        {payload.map((entry, index) => {
          const item = chartData[index];
          if (!item) return null;

          const percentage =
            totalExpenses > 0
              ? ((item.total / totalExpenses) * 100).toFixed(1)
              : "0.0";
          const isActive = activeIndex === index;
          const isDimmed = activeIndex !== null && !isActive;
          const swatchColor = COLORS[index % COLORS.length];

          return (
            <button
              key={entry.value ?? item.category}
              type="button"
              className={`donut-legend-item ${isActive ? "is-active" : ""} ${
                isDimmed ? "is-dimmed" : ""
              }`}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
              onFocus={() => setActiveIndex(index)}
              onBlur={() => setActiveIndex(null)}
            >
              <span
                className="donut-legend-dot"
                style={{ backgroundColor: swatchColor }}
              />
              <span className="donut-legend-name">
                {formatCategoryName(item.category)}
              </span>
              <span className="donut-legend-share">{percentage}%</span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="category-chart-card">
      <div className="category-chart-header">
        <div>
          <h3 className="category-chart-title">Spending Distribution</h3>
          <p className="category-chart-description">
            Share of expenses by category
          </p>
        </div>
      </div>

      <div className="category-chart-container">
        {chartData.length === 0 ? (
          <div className="expense-chart-empty">No expense data available.</div>
        ) : (
          <div className="donut-chart-wrapper">
            <ResponsiveContainer width="100%" height={340}>
              <PieChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                <Pie
                  data={chartData}
                  dataKey="total"
                  nameKey="category"
                  cx="50%"
                  cy="44%"
                  innerRadius={68}
                  outerRadius={100}
                  paddingAngle={3}
                  stroke="var(--surface)"
                  strokeWidth={3}
                  shape={renderCategorySector}
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                />

                <Tooltip
                  wrapperClassName="category-chart-tooltip"
                  formatter={(value, name) => [
                    formatRupees(Number(value)),
                    formatCategoryName(String(name ?? "")),
                  ]}
                  contentStyle={{
                    backgroundColor: "var(--tooltip-bg)",
                    border: "1px solid var(--tooltip-border)",
                    borderRadius: "10px",
                    color: "var(--tooltip-text)",
                    backdropFilter: "blur(8px)",
                    boxShadow: "var(--tooltip-shadow)",
                  }}
                />

                <Legend content={renderDonutLegend} position="bottom" />
              </PieChart>
            </ResponsiveContainer>

            <div className="donut-center-label">
              <div className="donut-center-title">
                {activeItem
                  ? formatCategoryName(activeItem.category)
                  : "Total Spent"}
              </div>
              <div className="donut-center-value">
                {activeItem
                  ? formatRupees(activeItem.total)
                  : formatRupees(totalExpenses)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
