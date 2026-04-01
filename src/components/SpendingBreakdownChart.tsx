import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Transaction } from "../Dashboard";

interface Props {
  transactions: Transaction[];
}

const COLORS = ["#4f46e5", "#10b981", "#f43f5e", "#f59e0b", "#8b5cf6", "#06b6d4", "#ec4899", "#84cc16"];

export function SpendingBreakdownChart({ transactions }: Props) {
  const expenses = transactions.filter((t) => t.type === "expense");
  const categoryMap: Record<string, number> = {};
  for (const tx of expenses) {
    categoryMap[tx.category] = (categoryMap[tx.category] || 0) + tx.amount;
  }

  const data = Object.entries(categoryMap)
    .sort(([, a], [, b]) => b - a)
    .map(([name, value]) => ({ name, value }));

  const fmt = (v: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);

  if (data.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 shadow-sm h-80 flex items-center justify-center">
        <p className="text-gray-400 dark:text-gray-500">No expense data</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 shadow-sm">
      <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">Spending Breakdown</h3>
      <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">By category</p>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={85}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [fmt(value as number), "Amount"]}
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
