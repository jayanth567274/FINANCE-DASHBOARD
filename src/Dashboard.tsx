import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { SummaryCards } from "./components/SummaryCards";
import { BalanceTrendChart } from "./components/BalanceTrendChart";
import { SpendingBreakdownChart } from "./components/SpendingBreakdownChart";
import { TransactionsTable } from "./components/TransactionsTable";
import { InsightsSection } from "./components/InsightsSection";
import { TransactionModal } from "./components/TransactionModal";
import { SignOutButton } from "./SignOutButton";
import { Id } from "../convex/_generated/dataModel";
import { toast } from "sonner";

export type Role = "admin" | "viewer";
export type Transaction = {
  _id: Id<"transactions">;
  _creationTime: number;
  date: string;
  description: string;
  amount: number;
  category: string;
  type: "income" | "expense";
  userId: Id<"users">;
};

type Tab = "overview" | "transactions" | "insights";

export function Dashboard() {
  const [role, setRole] = useState<Role>(() => (localStorage.getItem("ff_role") as Role) || "admin");
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("ff_dark") === "true");
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [showModal, setShowModal] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const transactions = useQuery(api.transactions.list) ?? [];
  const seedMutation = useMutation(api.transactions.seed);
  const removeMutation = useMutation(api.transactions.remove);

  useEffect(() => {
    seedMutation();
  }, []);

  useEffect(() => {
    localStorage.setItem("ff_role", role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem("ff_dark", String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const handleDelete = async (id: Id<"transactions">) => {
    if (role !== "admin") return;
    await removeMutation({ id });
    toast.success("Transaction deleted");
  };

  const handleEdit = (tx: Transaction) => {
    if (role !== "admin") return;
    setEditingTx(tx);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingTx(null);
    setShowModal(true);
  };

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "overview", label: "Overview", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
    { id: "transactions", label: "Transactions", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
    { id: "insights", label: "Insights", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transform transition-transform duration-200 lg:relative lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-200 dark:border-gray-800">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">FinanceFlow</span>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                </svg>
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-800 space-y-3">
            {/* Role Switcher */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Role</p>
              <div className="flex gap-1">
                {(["admin", "viewer"] as Role[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => { setRole(r); toast.info(`Switched to ${r} role`); }}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                      role === r
                        ? r === "admin" ? "bg-indigo-600 text-white" : "bg-gray-600 text-white"
                        : "text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                {role === "admin" ? "✏️ Can add & edit" : "👁️ View only"}
              </p>
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                {darkMode ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
                {darkMode ? "Light mode" : "Dark mode"}
              </button>
              <SignOutButton />
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 lg:px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white capitalize">{activeTab}</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400 hidden sm:block">
                {transactions.length} transactions total
              </p>
            </div>
          </div>
          {role === "admin" && (
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="hidden sm:inline">Add Transaction</span>
              <span className="sm:hidden">Add</span>
            </button>
          )}
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {activeTab === "overview" && (
            <div className="space-y-6">
              <SummaryCards transactions={transactions} />
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2">
                  <BalanceTrendChart transactions={transactions} />
                </div>
                <div>
                  <SpendingBreakdownChart transactions={transactions} />
                </div>
              </div>
            </div>
          )}
          {activeTab === "transactions" && (
            <TransactionsTable
              transactions={transactions}
              role={role}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
          {activeTab === "insights" && (
            <InsightsSection transactions={transactions} />
          )}
        </main>
      </div>

      {showModal && (
        <TransactionModal
          transaction={editingTx}
          onClose={() => { setShowModal(false); setEditingTx(null); }}
        />
      )}
    </div>
  );
}
