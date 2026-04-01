import { Transaction } from "../Dashboard";

interface Props {
  transactions: Transaction[];
}

export function SummaryCards({ transactions }: Props) {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  // Current month
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const monthTx = transactions.filter((t) => t.date.startsWith(currentMonth));
  const monthIncome = monthTx.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const monthExpenses = monthTx.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

  const cards = [
    {
      label: "Total Balance",
      value: fmt(balance),
      icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
      color: "indigo",
      sub: `${transactions.length} transactions`,
    },
    {
      label: "Total Income",
      value: fmt(totalIncome),
      icon: "M7 11l5-5m0 0l5 5m-5-5v12",
      color: "emerald",
      sub: `This month: ${fmt(monthIncome)}`,
    },
    {
      label: "Total Expenses",
      value: fmt(totalExpenses),
      icon: "M17 13l-5 5m0 0l-5-5m5 5V6",
      color: "rose",
      sub: `This month: ${fmt(monthExpenses)}`,
    },
    {
      label: "Savings Rate",
      value: totalIncome > 0 ? `${Math.round(((totalIncome - totalExpenses) / totalIncome) * 100)}%` : "—",
      icon: "M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 11h.01M12 11h.01M15 11h.01M4 19h16a2 2 0 002-2V7a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2z",
      color: "violet",
      sub: "Income minus expenses",
    },
  ];

  const colorMap: Record<string, string> = {
    indigo: "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400",
    emerald: "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400",
    rose: "bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400",
    violet: "bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400",
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white dark:bg-gray-900 rounded-2xl p-5 border border-gray-200 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between mb-3">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{card.label}</p>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colorMap[card.color]}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={card.icon} />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
