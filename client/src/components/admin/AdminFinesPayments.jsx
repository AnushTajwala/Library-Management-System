import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  getAdminPayments,
  downloadPaymentReceipt,
} from "../../service/Auth Operations/PaymentOperations";
import StatCard from "../common/StatCard";
import { StatCardSkeleton, TableSkeleton } from "../common/LoadingSkeleton";
import EmptyState from "../common/EmptyState";
import {
  Coins,
  Receipt,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Filter,
  Calendar,
  Download,
  ShieldCheck,
} from "lucide-react";

const AdminFinesPayments = () => {
  const { token } = useSelector((state) => state.user);

  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    if (token) {
      fetchPayments();
    }
  }, [token, statusFilter, methodFilter, startDate, endDate]);

  const fetchPayments = async () => {
    setIsLoading(true);
    const params = {};
    if (searchQuery.trim()) params.search = searchQuery.trim();
    if (statusFilter !== "All") params.status = statusFilter;
    if (methodFilter !== "All") params.method = methodFilter;
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;

    const res = await getAdminPayments(token, params);
    if (res?.success) {
      setStats(res.stats);
      setPayments(res.data || []);
    }
    setIsLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPayments();
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setMethodFilter("All");
    setStartDate("");
    setEndDate("");
  };

  const filteredLocal = payments.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.trim().toLowerCase();
    return (
      p.memberName?.toLowerCase().includes(q) ||
      p.memberEmail?.toLowerCase().includes(q) ||
      p.transactionId?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif font-black text-2xl text-[#172033]">
            Fines &amp; Demo Payments ({filteredLocal.length})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Read-only audit ledger of simulated borrower fine payments, collections, and transaction statuses.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FCF9EE] border border-[#EFE0AA] text-[#8C6618] text-[11px] font-bold shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-[#C9A227]" />
          DEMO PAYMENT LEDGER (READ-ONLY)
        </span>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading && !stats ? (
          Array.from({ length: 4 }).map((_, idx) => <StatCardSkeleton key={idx} />)
        ) : (
          <>
            <StatCard
              title="Total Payments"
              value={stats?.totalPayments || 0}
              subtitle="All recorded demo attempts"
              icon={Receipt}
              colorScheme="navy"
            />
            <StatCard
              title="Collections (Demo)"
              value={`₹${stats?.totalSuccessfulCollections || 0}`}
              subtitle="Successful simulated payments"
              icon={CheckCircle2}
              colorScheme="forest"
            />
            <StatCard
              title="Pending Fines"
              value={`₹${stats?.totalPendingFines || 0}`}
              subtitle={`${stats?.pendingFinesCount || 0} unpaid returned fines`}
              icon={Coins}
              colorScheme="gold"
            />
            <StatCard
              title="Failed Transactions"
              value={stats?.totalFailedTransactions || 0}
              subtitle="Declined demo attempts"
              icon={XCircle}
              colorScheme="burgundy"
            />
          </>
        )}
      </div>

      {/* Filters Bar */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          <form onSubmit={handleSearch} className="relative flex-1">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by member name, email, or transaction ID..."
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-xs text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50"
            />
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[#64748B]" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-xs font-semibold text-[#172033] focus:outline-none"
              >
                <option value="All">Status: All</option>
                <option value="Success">Success</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>

            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-xs font-semibold text-[#172033] focus:outline-none"
            >
              <option value="All">Method: All</option>
              <option value="UPI">UPI</option>
              <option value="Debit Card">Debit Card</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Net Banking">Net Banking</option>
            </select>

            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#64748B]" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="Start Date"
                className="px-2.5 py-1.5 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-xs text-[#172033] focus:outline-none"
              />
              <span className="text-xs text-[#64748B]">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-label="End Date"
                className="px-2.5 py-1.5 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-xs text-[#172033] focus:outline-none"
              />
            </div>

            {(searchQuery ||
              statusFilter !== "All" ||
              methodFilter !== "All" ||
              startDate ||
              endDate) && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-3 py-2 rounded-lg border border-[#E5DEC9] bg-[#FFFDF9] hover:bg-[#FAF7F0] text-xs font-bold text-[#6E2638]"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Read-Only Payment Records Table */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={6} cols={7} />
        ) : filteredLocal.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs modern-table">
              <thead className="bg-[#FAF7F0] border-b border-[#EFE9DC] text-[#172033]">
                <tr>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">
                    Member Name
                  </th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">
                    Member Email
                  </th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">
                    Transaction ID
                  </th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">
                    Amount
                  </th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">
                    Payment Method
                  </th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">
                    Payment Date
                  </th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">
                    Status
                  </th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B] text-right">
                    Receipt
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DC]">
                {filteredLocal.map((p) => (
                  <tr key={p._id} className="hover:bg-[#FAF7F0] transition-colors">
                    <td className="py-3 font-bold text-[#172033]">{p.memberName}</td>
                    <td className="py-3 text-[#64748B]">{p.memberEmail}</td>
                    <td className="py-3 font-mono font-semibold text-[#172033]">
                      {p.transactionId}
                    </td>
                    <td className="py-3 font-mono font-bold text-[#172033]">
                      ₹{p.amount}
                    </td>
                    <td className="py-3 text-[#172033]">{p.paymentMethod} (Demo)</td>
                    <td className="py-3 text-[#64748B]">
                      {new Date(p.paymentDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </td>
                    <td className="py-3">
                      {p.paymentStatus === "Success" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F1F8F4] text-[#204B37] border border-[#DEEFE4]">
                          <CheckCircle2 className="w-3 h-3" />
                          Success
                        </span>
                      ) : p.paymentStatus === "Failed" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FDF2F4] text-[#991B1B] border border-[#F2ADB7]">
                          <XCircle className="w-3 h-3" />
                          Failed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FCF9EE] text-[#8C6618] border border-[#EFE0AA]">
                          <Clock className="w-3 h-3" />
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {p.paymentStatus === "Success" ? (
                        <button
                          type="button"
                          onClick={() => downloadPaymentReceipt(p.transactionId, token)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] hover:bg-[#172033] hover:text-[#FFFDF9] text-[#172033] font-bold transition-colors"
                        >
                          <Download className="w-3 h-3" />
                          PDF
                        </button>
                      ) : (
                        <span className="text-[#94A3B8]">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Receipt}
            title="No Demo Payment Records"
            message="No payment records match your current search or filter criteria."
          />
        )}
      </div>
    </div>
  );
};

export default AdminFinesPayments;
