import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { getAllTransactions } from "../../service/Auth Operations/DashboardOperations";
import { TableSkeleton } from "../common/LoadingSkeleton";
import EmptyState from "../common/EmptyState";
import { Receipt, Search, Filter, Calendar, AlertTriangle, CheckCircle2 } from "lucide-react";

const AdminTransactions = () => {
  const { token } = useSelector((state) => state.user);
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    fetchTransactions();
  }, [statusFilter]);

  const fetchTransactions = async () => {
    setIsLoading(true);
    const params = {};
    if (statusFilter !== "All") params.status = statusFilter;
    if (searchQuery.trim()) params.search = searchQuery.trim();

    const data = await getAllTransactions(token, params);
    setTransactions(data || []);
    setIsLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTransactions();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif font-black text-2xl text-[#172033]">
            Circulation Ledger ({transactions.length})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Complete audit trail of volume borrowings, return timestamps, and assessed fines.
          </p>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl p-4 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <form onSubmit={handleSearch} className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by book title, author, borrower name or email..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-xs text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50"
          />
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <Filter className="w-4 h-4 text-[#64748B]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-xs font-semibold text-[#172033] focus:outline-none"
          >
            <option value="All">Status: All Records</option>
            <option value="Active">Active Loans Only</option>
            <option value="Returned">Returned Volumes</option>
            <option value="Overdue">Overdue Loans</option>
          </select>
        </div>
      </div>

      {/* Transactions Data Table */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={7} cols={6} />
        ) : transactions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs modern-table">
              <thead className="bg-[#FAF7F0] border-b border-[#EFE9DC] text-[#172033]">
                <tr>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">Volume</th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">Borrower</th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">Borrowed Date</th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">Due Date</th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">Returned Date</th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">Status / Fine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DC]">
                {transactions.map((t) => {
                  const book = t.book || {};
                  const userObj = t.userId || {};
                  const isReturned = !!t.returnedDate;
                  const isOverdue = t.dynamicStatus === "Overdue";

                  return (
                    <tr key={t._id} className="hover:bg-[#FAF7F0] transition-colors">
                      {/* Book */}
                      <td className="py-3 font-bold text-[#172033]">
                        <div className="line-clamp-1">{book.title || "Unknown Book"}</div>
                        <div className="text-[11px] font-normal text-[#64748B]">{book.author}</div>
                      </td>

                      {/* Borrower */}
                      <td className="py-3">
                        <div className="font-semibold text-[#172033]">{userObj.username || "Reader"}</div>
                        <div className="text-[11px] text-[#64748B]">{userObj.email}</div>
                      </td>

                      {/* Borrowed Date */}
                      <td className="py-3 text-[#64748B]">
                        {new Date(t.borrowedDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>

                      {/* Due Date */}
                      <td className="py-3">
                        <span
                          className={`font-semibold ${
                            !isReturned && isOverdue ? "text-[#991B1B]" : "text-[#172033]"
                          }`}
                        >
                          {new Date(t.dueDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </td>

                      {/* Returned Date */}
                      <td className="py-3 text-[#64748B]">
                        {t.returnedDate ? (
                          new Date(t.returnedDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        ) : (
                          <span className="text-[#917114] font-semibold">Active Loan</span>
                        )}
                      </td>

                      {/* Status & Fine */}
                      <td className="py-3">
                        {isReturned ? (
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F1F8F4] text-[#204B37] border border-[#DEEFE4]">
                              Returned
                            </span>
                            {t.fine > 0 && (
                              <span className="font-mono font-bold text-[#991B1B]">
                                ₹{t.fine} ({t.fineStatus})
                              </span>
                            )}
                          </div>
                        ) : isOverdue ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FDF2F4] text-[#991B1B] border border-[#F2ADB7]">
                            <AlertTriangle className="w-3 h-3" />
                            Overdue (₹{t.dynamicFine})
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FCF9EE] text-[#917114] border border-[#E4CA77]">
                            Active ({t.daysRemaining}d left)
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Receipt}
            title="No Circulation Records Found"
            message="No transactions match the selected filter criteria."
          />
        )}
      </div>
    </div>
  );
};

export default AdminTransactions;
