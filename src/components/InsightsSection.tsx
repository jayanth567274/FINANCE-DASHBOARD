import { useMemo } from "react";
import { Transaction } from "../Dashboard";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { format, parseISO } from "date-fns";

interface Props {
  transactions: Transaction[];
}

export function InsightsSection({ transactions }: Props) {
  const insights = useMemo(() => {
    if (transactions.length === 0) return null;

    const expenses = transactions.filter((t) => t.type === "expense");
    const income = transactions.filter((t) => t.type === "income");

    // Highest spending category
    const catMap: Record<string, number> = {};
    for (const tx of expenses) catMap[tx.category] = (catMap[tx.category] || 0) + tx.amount;
    const topCategory = Object.entries(catMap).sort(([, a], [, b]) => b - a)[0];

    // Monthly comparison
    const monthMap: Record<string, { income: number; expenses: number }> = {};
    for (const tx of transactions) {
      const m = tx.date.slice(0, 7);
      if (!monthMap[m]) monthMap[m] = { income: 0, expenses: 0 };
      if (tx.type === "income") monthMap[m].income += tx.amount;
      else monthMap[m].expenses += tx.amount;
    }
    const months = Object.entries(monthMap).sort(([a], [b]) => a.localeCompare(b));
    const monthData = months.map(([m, v]) => ({
      month: format(parseISO(m + "-01"), "MMM yy"),
      Income: v.income,
      Expenses: v.expenses,
      Net: v.income - v.expenses,
    }));

    // Avg monthly expense
    const totalExpenses = expenses.reduce((s, t) => s + t.amount, 0);
    const avgMonthlyExpense = months.length > 0 ? totalExpenses / months.length : 0;

    // Largest single transaction
    const largest = [...transactions].sort((a, b) => b.amount - a.amount)[0];

    // Most recent month trend
    let trend = "neutral";
    if (months.length >= 2) {
      const last = months[months.length - 1][1];
      const prev = months[months.length - 2][1];
      const lastNet = last.income - last.expenses;
      const prevNet = prev.income - prev.expenses;
      trend = lastNet > prevNet ? "up" : lastNet < prevNet ? "down" : "neutral";
    }

    // Category breakdown for bar chart
    const catData = Object.entries(catMap)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 6)
      .map(([name, value]) => ({ name, value }));

    return { topCategory, monthData, avgMonthlyExpense, largest, trend, catData, months };
  }, [transactions]);

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

  if (!insights) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400 dark:text-gray-500">No data to show insights</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Insight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <InsightCard
          icon="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
          iconColor="text-indigo-500"
          iconBg="bg-indigo-50 dark:bg-indigo-900/20"
          title="Top Spending Category"
          value={insights.topCategory ? insights.topCategory[0] : "—"}
          sub={insights.topCategory ? `${fmt(insights.topCategory[1])} total spent` : ""}
        />
        <InsightCard
          icon="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 19h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z"
          iconColor="text-amber-500"
          iconBg="bg-amber-50 dark:bg-amber-900/20"
          title="Avg Monthly Expenses"
          value={fmt(insights.avgMonthlyExpense)}
          sub={`Over ${insights.months.length} month${insights.months.length !== 1 ? "s" : ""}`}
        />
        <InsightCard
          icon="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
          iconColor="text-rose-500"
          iconBg="bg-rose-50 dark:bg-rose-900/20"
          title="Largest Transaction"
          value={insights.largest ? fmt(insights.largest.amount) : "—"}
          sub={insights.largest ? `${insights.largest.description}` : ""}
        />
        <InsightCard
          icon={insights.trend === "up" ? "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" : insights.trend === "down" ? "M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" : "M5 12h14"}
          iconColor={insights.trend === "up" ? "text-emerald-500" : insights.trend === "down" ? "text-rose-500" : "text-gray-500"}
          iconBg={insights.trend === "up" ? "bg-emerald-50 dark:bg-emerald-900/20" : insights.trend === "down" ? "bg-rose-50 dark:bg-rose-900/20" : "bg-gray-50 dark:bg-gray-800"}
          title="Month-over-Month Trend"
          value={insights.trend === "up" ? "Improving" : insights.trend === "down" ? "Declining" : "Stable"}
          sub="Net balance vs previous month"
        />
        <InsightCard
          icon="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
          iconColor="text-violet-500"
          iconBg="bg-violet-50 dark:bg-violet-900/20"
          title="Total Transactions"
          value={String(transactions.length)}
          sub={`${transactions.filter((t) => t.type === "income").length} income · ${transactions.filter((t) => t.type === "expense").length} expenses`}
        />
        <InsightCard
          icon="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          iconColor="text-cyan-500"
          iconBg="bg-cyan-50 dark:bg-cyan-900/20"
          title="Unique Categories"
          value={String(new Set(transactions.map((t) => t.category)).size)}
          sub="Across all transactions"
        />
      </div>

      {/* Monthly Comparison Bar Chart */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">Monthly Comparison</h3>
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-5">Income vs expenses by month</p>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={insights.monthData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              formatter={(value, name) => [fmt(value as number), name as string]}
              contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "12px", fontSize: "12px" }}
            />
            <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Category Spending Bar */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">Top Spending Categories</h3>
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-5">Ranked by total amount</p>
        <div className="space-y-3">
          {insights.catData.map((cat, i) => {
            const max = insights.catData[0].value;
            const pct = (cat.value / max) * 100;
            const colors = ["bg-indigo-500", "bg-violet-500", "bg-rose-500", "bg-amber-500", "bg-cyan-500", "bg-emerald-500"];
            return (
              <div key={cat.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium text-gray-700 dark:text-gray-300">{cat.name}</span>
                  <span className="text-gray-500 dark:text-gray-400">{fmt(cat.value)}</span>
                </div>
                <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${colors[i % colors.length]}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function InsightCard({
  icon, iconColor, iconBg, title, value, sub,
}: {
  icon: string;
  iconColor: string;
  iconBg: string;
  title: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${iconBg}`}>
        <svg className={`w-5 h-5 ${iconColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
        </svg>
      </div>
      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{title}</p>
      <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{sub}</p>
    </div>
  );
}
