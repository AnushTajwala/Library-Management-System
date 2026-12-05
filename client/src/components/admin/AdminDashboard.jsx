import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  getDashboardStats,
  getDashboardCharts,
  getDashboardRecent,
} from "../../service/Auth Operations/DashboardOperations";
import StatCard from "../common/StatCard";
import { StatCardSkeleton, TableSkeleton } from "../common/LoadingSkeleton";
import {
  Library,
  BookOpen,
  BookmarkCheck,
  Users,
  AlertTriangle,
  Coins,
  ArrowRight,
  TrendingUp,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";

const COLORS = ["#172033", "#6E2638", "#C9A227", "#2F6B4F", "#36598E", "#8C354C", "#D97706"];

const AdminDashboard = () => {
  const { token } = useSelector((state) => state.user);
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadDashboardData();
    }
  }, [token]);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [statsData, chartsData, recentData] = await Promise.all([
        getDashboardStats(token),
        getDashboardCharts(token),
        getDashboardRecent(token),
      ]);
      setStats(statsData);
      setCharts(chartsData);
      setRecentTransactions(recentData);
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* 1. Header Welcome Bar */}
      <div className="bg-[#172033] text-[#FFFDF9] rounded-2xl p-6 sm:p-8 shadow-vintage relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="relative z-10 space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A227]/20 border border-[#C9A227]/40 text-[#C9A227] text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Central Library Operations
          </div>
          <h2 className="font-serif font-black text-2xl sm:text-3xl text-[#FFFDF9]">
            Administrative Dashboard
          </h2>
          <p className="text-sm text-[#C5D3E7] max-w-lg">
            Real-time telemetry on book circulation, active loans, overdue accounts, and library membership.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap gap-3">
          <Link
            to="/admin/add-book"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#DFBF50] text-[#172033] font-bold text-xs shadow-gold transition-all"
          >
            <BookOpen className="w-4 h-4" />
            Add New Volume
          </Link>
          <Link
            to="/admin/transactions"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#232F48] hover:bg-[#2B4571] text-[#FFFDF9] font-bold text-xs border border-[#C5D3E7]/20 transition-all"
          >
            Circulation Ledger
          </Link>
        </div>
      </div>

      {/* 2. Key KPI Metric Cards (6 Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => <StatCardSkeleton key={i} />)
        ) : (
          <>
            <StatCard
              title="Total Books"
              value={stats?.totalBooks || 0}
              subtitle={`${stats?.totalTitles || 0} unique titles`}
              icon={Library}
              colorScheme="navy"
            />
            <StatCard
              title="Available"
              value={stats?.availableBooks || 0}
              subtitle="Ready to borrow"
              icon={BookOpen}
              colorScheme="forest"
            />
            <StatCard
              title="Borrowed"
              value={stats?.borrowedBooks || 0}
              subtitle="Currently in circulation"
              icon={BookmarkCheck}
              colorScheme="gold"
            />
            <StatCard
              title="Members"
              value={stats?.totalMembers || 0}
              subtitle="Registered readers"
              icon={Users}
              colorScheme="navy"
            />
            <StatCard
              title="Overdue"
              value={stats?.overdueBooks || 0}
              subtitle="Past return deadline"
              icon={AlertTriangle}
              colorScheme="burgundy"
            />
            <StatCard
              title="Fines Due"
              value={`₹${stats?.pendingFines || 0}`}
              subtitle={`₹${stats?.collectedFines || 0} collected`}
              icon={Coins}
              colorScheme="amber"
            />
          </>
        )}
      </div>

      {/* 3. Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Borrowing Trend Line Chart (8 Cols) */}
        <div className="lg:col-span-8 bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Circulation Activity
              </span>
              <h3 className="font-serif font-bold text-lg text-[#172033]">
                7-Day Borrow & Return Velocity
              </h3>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#172033]" />
                Borrowed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#2F6B4F]" />
                Returned
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            {charts?.borrowingActivity && charts.borrowingActivity.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={charts.borrowingActivity}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="borrowGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#172033" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#172033" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="returnGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2F6B4F" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#2F6B4F" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    stroke="#94A3B8"
                    fontSize={11}
                  />
                  <YAxis
                    tickLine={false}
                    stroke="#94A3B8"
                    fontSize={11}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFDF9",
                      borderColor: "#E5DEC9",
                      borderRadius: "0.75rem",
                      boxShadow: "0 10px 25px -5px rgba(23, 32, 51, 0.1)",
                      fontSize: "12px",
                      fontWeight: "bold",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="borrowed"
                    stroke="#172033"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#borrowGrad)"
                    name="Borrowed Volumes"
                  />
                  <Area
                    type="monotone"
                    dataKey="returned"
                    stroke="#2F6B4F"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#returnGrad)"
                    name="Returned Volumes"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#64748B]">
                No borrowing activity recorded in the last 7 days.
              </div>
            )}
          </div>
        </div>

        {/* Books by Genre Donut Chart (4 Cols) */}
        <div className="lg:col-span-4 bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Catalog Breakdown
            </span>
            <h3 className="font-serif font-bold text-lg text-[#172033] mb-4">
              Inventory by Genre
            </h3>
          </div>

          <div className="h-56 w-full relative">
            {charts?.genreStats && charts.genreStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={charts.genreStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="count"
                  >
                    {charts.genreStats.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFDF9",
                      borderColor: "#E5DEC9",
                      borderRadius: "0.5rem",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#64748B]">
                No genre data available.
              </div>
            )}
          </div>

          {/* Genre Legend Pills */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EFE9DC] max-h-24 overflow-y-auto">
            {charts?.genreStats?.slice(0, 5).map((g, idx) => (
              <span
                key={g.name}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1E293B]"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                />
                {g.name} ({g.count})
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Secondary Row: Top Borrowed Books & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Borrowed Books Bar Chart (5 Cols) */}
        <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl p-6 shadow-sm">
          <div className="mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Reader Favorites
            </span>
            <h3 className="font-serif font-bold text-lg text-[#172033]">
              Most Borrowed Volumes
            </h3>
          </div>

          <div className="h-64 w-full">
            {charts?.mostBorrowedBooks && charts.mostBorrowedBooks.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={charts.mostBorrowedBooks}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 40, bottom: 5 }}
                >
                  <XAxis type="number" allowDecimals={false} fontSize={11} />
                  <YAxis
                    type="category"
                    dataKey="title"
                    fontSize={11}
                    width={80}
                    tickFormatter={(val) =>
                      val.length > 12 ? `${val.substring(0, 10)}...` : val
                    }
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFDF9",
                      borderColor: "#E5DEC9",
                      borderRadius: "0.5rem",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="borrowCount"
                    fill="#C9A227"
                    radius={[0, 6, 6, 0]}
                    name="Times Borrowed"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[#64748B]">
                No borrowing frequency data yet.
              </div>
            )}
          </div>
        </div>

        {/* Live Recent Transactions (7 Cols) */}
        <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Live Stream
                </span>
                <h3 className="font-serif font-bold text-lg text-[#172033]">
                  Recent Circulation Activity
                </h3>
              </div>
              <Link
                to="/admin/transactions"
                className="text-xs font-bold text-[#6E2638] hover:text-[#172033] flex items-center gap-1"
              >
                Full Ledger <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentTransactions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs modern-table">
                  <thead className="bg-[#FAF7F0] text-[#64748B] border-b border-[#EFE9DC]">
                    <tr>
                      <th className="py-2">Member</th>
                      <th className="py-2">Volume</th>
                      <th className="py-2">Date</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE9DC]">
                    {recentTransactions.slice(0, 5).map((t) => (
                      <tr key={t._id} className="hover:bg-[#FAF7F0]">
                        <td className="font-bold text-[#172033] py-2.5">
                          {t.userId?.username || "Reader"}
                        </td>
                        <td className="text-[#1E293B] py-2.5 truncate max-w-[140px]">
                          {t.book?.title || "Volume"}
                        </td>
                        <td className="text-[#64748B] py-2.5">
                          {new Date(t.borrowedDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </td>
                        <td className="py-2.5">
                          {t.returnedDate ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F1F8F4] text-[#204B37]">
                              Returned
                            </span>
                          ) : t.dynamicStatus === "Overdue" ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FDF2F4] text-[#991B1B]">
                              Overdue (₹{t.dynamicFine})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FCF9EE] text-[#917114]">
                              Active Loan
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-xs text-[#64748B] italic py-8 text-center">
                No recent transactions recorded.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
