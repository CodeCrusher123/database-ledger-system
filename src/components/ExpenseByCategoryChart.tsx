import { useOutletContext } from "react-router-dom";
import type { OutletContextType } from "./Dashboard";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const formatRupees = (cents: number) =>
  `₹${(cents / 100).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

const formatCategoryName = (name: string) =>
  name.charAt(0).toUpperCase() + name.slice(1);

export function ExpenseByCategoryChart() {
  const { transactions, selectedAccountId, categoriesMap } =
    useOutletContext<OutletContextType>();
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

  return (
    <div className="expense-chart-card">
      <div className="expense-chart-header">
        <div>
          <h3 className="expense-chart-title">Expenses by Category</h3>
          <p className="expense-chart-description">
            Breakdown of your spending
          </p>
        </div>
      </div>

      <div className="expense-chart-container">
        {chartData.length === 0 ? (
          <div className="expense-chart-empty">No expense data available.</div>
        ) : (
          <ResponsiveContainer
            width="100%"
            height={Math.max(220, chartData.length * 55)}
          >
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{
                top: 5,
                right: 25,
                left: 5,
                bottom: 5,
              }}
            >
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 3"
                horizontal={false}
              />

              <XAxis
                type="number"
                tickFormatter={(value) => (value / 100).toLocaleString()}
                tick={{ fill: "var(--muted)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                type="category"
                dataKey="category"
                width={110}
                tick={{
                  fill: "var(--primary)",
                  fontSize: 13,
                  fontWeight: 600,
                  fontFamily: "inherit",
                }}
                tickFormatter={formatCategoryName}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                cursor={false}
                formatter={(value) => [formatRupees(Number(value)), "Expenses"]}
                contentStyle={{
                  backgroundColor: "var(--tooltip-bg)",
                  border: "1px solid var(--tooltip-border)",
                  borderRadius: "10px",
                  color: "var(--tooltip-text)",
                  backdropFilter: "blur(8px)",
                  boxShadow: "var(--tooltip-shadow)",
                }}
                labelStyle={{ color: "var(--tooltip-text)" }}
              />

              <Bar
                dataKey="total"
                fill="var(--primary)"
                radius={[0, 6, 6, 0]}
                barSize={25}
                activeBar={false}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
