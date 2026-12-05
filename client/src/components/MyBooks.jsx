import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  getIssuedBooks,
  returnBook,
} from "../service/Auth Operations/BookOperations";
import { apiConnector } from "../service/apiConnector";
import { endpoints } from "../service/apis";
import ConfirmationModal from "./common/ConfirmationModal";
import EmptyState from "./common/EmptyState";
import { TableSkeleton } from "./common/LoadingSkeleton";
import {
  BookmarkCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  Calendar,
  Coins,
  History,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

const MyBooks = () => {
  const { user, token } = useSelector((state) => state.user);
  const [activeTab, setActiveTab] = useState("active"); // "active" | "history"
  const [activeLoans, setActiveLoans] = useState([]);
  const [historyLoans, setHistoryLoans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [returningBook, setReturningBook] = useState(null);
  const [isProcessingReturn, setIsProcessingReturn] = useState(false);

  useEffect(() => {
    if (user?._id && token) {
      fetchUserLoans();
    }
  }, [user, token]);

  const fetchUserLoans = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch active loans
      const activeData = await getIssuedBooks(user._id, token);
      setActiveLoans(activeData || []);

      // 2. Fetch full transaction history
      const headers = { Authorization: `Bearer ${token}` };
      const historyRes = await apiConnector(
        "GET",
        `${endpoints.getTransactions}/get=${user._id}`,
        null,
        headers,
        null
      );
      if (historyRes?.data?.data) {
        setHistoryLoans(historyRes.data.data);
      }
    } catch (err) {
      console.error("Error fetching loans:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmReturn = async () => {
    if (!returningBook) return;
    setIsProcessingReturn(true);
    try {
      const bookId = returningBook.book?._id || returningBook.book;
      const res = await returnBook(bookId, user._id, token, returningBook._id);
      if (res?.success) {
        setReturningBook(null);
        fetchUserLoans();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessingReturn(false);
    }
  };

  const overdueCount = activeLoans.filter(
    (l) => l.dynamicStatus === "Overdue"
  ).length;

  const pendingFinesTotal = historyLoans
    .filter((item) => item.returnedDate && item.fine > 0 && item.fineStatus === "Pending")
    .reduce((sum, item) => sum + item.fine, 0);

  return (
    <div className="min-h-screen bg-[#F8F5EE] py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Top Banner */}
      <div className="mb-8 border-b border-[#E5DEC9] pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6E2638] mb-1">
              <BookmarkCheck className="w-3.5 h-3.5" />
              Personal Reading Archive
            </div>
            <h1 className="font-serif font-black text-3xl sm:text-4xl text-[#172033] tracking-tight">
              My Borrowed Volumes
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              Track due dates, remaining loan days, and return active volumes.
            </p>
          </div>

          {/* Overdue Warning / Pending Fines Callout */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {pendingFinesTotal > 0 && (
              <Link
                to="/fines-payments"
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-xs font-bold shadow-sm transition-colors"
              >
                <Coins className="w-4 h-4 text-[#C9A227]" />
                <span>Pay Pending Fines (₹{pendingFinesTotal})</span>
              </Link>
            )}
            {overdueCount > 0 && (
              <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FDF2F4] border border-[#F2ADB7] text-[#991B1B] text-xs font-bold shrink-0 shadow-sm animate-pulse">
                <AlertTriangle className="w-4 h-4 text-[#991B1B]" />
                <span>
                  {overdueCount} {overdueCount === 1 ? "Book" : "Books"} Overdue!
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="flex items-center gap-2 border-b border-[#E5DEC9] mb-8">
        <button
          onClick={() => setActiveTab("active")}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === "active"
              ? "border-[#172033] text-[#172033] bg-[#FFFDF9] rounded-t-lg"
              : "border-transparent text-[#64748B] hover:text-[#172033]"
          }`}
        >
          <BookOpen className="w-4 h-4 text-[#C9A227]" />
          Currently Borrowed ({activeLoans.length})
        </button>

        <button
          onClick={() => setActiveTab("history")}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === "history"
              ? "border-[#172033] text-[#172033] bg-[#FFFDF9] rounded-t-lg"
              : "border-transparent text-[#64748B] hover:text-[#172033]"
          }`}
        >
          <History className="w-4 h-4 text-[#6E2638]" />
          Borrowing History ({historyLoans.length})
        </button>
      </div>

      {/* Tab Content: Active Loans */}
      {activeTab === "active" && (
        <div>
          {isLoading ? (
            <TableSkeleton rows={4} cols={5} />
          ) : activeLoans.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeLoans.map((loan) => {
                const book = loan.book || {};
                const isOverdue = loan.dynamicStatus === "Overdue";
                const isDueSoon = loan.dynamicStatus === "Due Soon";

                return (
                  <div
                    key={loan._id}
                    className={`vintage-card rounded-2xl p-5 flex flex-col sm:flex-row gap-5 border transition-all ${
                      isOverdue
                        ? "border-[#F2ADB7] bg-[#FFFDF9]"
                        : isDueSoon
                        ? "border-[#E4CA77] bg-[#FFFDF9]"
                        : "border-[#EFE9DC] bg-[#FFFDF9]"
                    }`}
                  >
                    {/* Book Thumbnail */}
                    <div className="w-24 h-32 sm:w-28 sm:h-36 rounded-xl overflow-hidden bg-[#F4EFE6] border border-[#E5DEC9] shrink-0 mx-auto sm:mx-0 shadow-sm">
                      <img
                        src={
                          book.bookImage ||
                          "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600"
                        }
                        alt={book.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.src =
                            "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600";
                        }}
                      />
                    </div>

                    {/* Book & Timeline Details */}
                    <div className="flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        {/* Status Badge */}
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          {isOverdue ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FDF2F4] text-[#991B1B] border border-[#F2ADB7]">
                              <AlertTriangle className="w-3 h-3" />
                              {loan.overdueDays} {loan.overdueDays === 1 ? "day" : "days"} Overdue
                            </span>
                          ) : isDueSoon ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FCF9EE] text-[#917114] border border-[#E4CA77]">
                              <Clock className="w-3 h-3" />
                              Due in {loan.daysRemaining} {loan.daysRemaining === 1 ? "day" : "days"}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F1F8F4] text-[#204B37] border border-[#DEEFE4]">
                              <CheckCircle2 className="w-3 h-3" />
                              {loan.daysRemaining} days remaining
                            </span>
                          )}

                          {isOverdue && loan.dynamicFine > 0 && (
                            <span className="text-xs font-bold text-[#991B1B] font-mono">
                              Fine: ₹{loan.dynamicFine}
                            </span>
                          )}
                        </div>

                        <h3 className="font-serif font-bold text-lg text-[#172033] line-clamp-1">
                          {book.title || "Book Title"}
                        </h3>
                        <p className="text-xs font-medium text-[#64748B]">
                          by {book.author || "Author"}
                        </p>
                      </div>

                      {/* Dates Grid */}
                      <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#FAF7F0] p-2.5 rounded-lg border border-[#EFE9DC]">
                        <div>
                          <span className="text-[#64748B] block">Borrowed:</span>
                          <span className="font-bold text-[#172033]">
                            {new Date(loan.borrowedDate).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                        <div>
                          <span className="text-[#64748B] block">Due Date:</span>
                          <span
                            className={`font-bold ${
                              isOverdue ? "text-[#991B1B]" : "text-[#172033]"
                            }`}
                          >
                            {new Date(loan.dueDate).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      </div>

                      {/* Return CTA */}
                      <button
                        onClick={() => setReturningBook(loan)}
                        className={`w-full py-2 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm ${
                          isOverdue
                            ? "bg-[#991B1B] hover:bg-[#7F1D1D] text-[#FFFDF9]"
                            : "bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9]"
                        }`}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Return This Book
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={BookmarkCheck}
              title="No Active Book Loans"
              message="You currently have no borrowed books. Explore our catalog and borrow your next read!"
              actionText="Browse Library Catalog"
              onAction={() => (window.location.href = "/books")}
              quote='"Books are a uniquely portable magic." — Stephen King'
            />
          )}
        </div>
      )}

      {/* Tab Content: Borrowing History */}
      {activeTab === "history" && (
        <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl shadow-sm overflow-hidden">
          {isLoading ? (
            <TableSkeleton rows={5} cols={5} />
          ) : historyLoans.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm modern-table">
                <thead className="bg-[#FAF7F0] border-b border-[#EFE9DC] text-[#172033]">
                  <tr>
                    <th className="font-bold text-xs uppercase text-[#64748B]">Volume</th>
                    <th className="font-bold text-xs uppercase text-[#64748B]">Borrowed</th>
                    <th className="font-bold text-xs uppercase text-[#64748B]">Due Date</th>
                    <th className="font-bold text-xs uppercase text-[#64748B]">Returned</th>
                    <th className="font-bold text-xs uppercase text-[#64748B]">Status / Fine</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE9DC] text-[#1E293B]">
                  {historyLoans.map((item) => {
                    const book = item.book || {};
                    const isReturned = !!item.returnedDate;

                    return (
                      <tr key={item._id} className="hover:bg-[#FAF7F0] transition-colors">
                        <td className="font-bold text-[#172033] flex items-center gap-3">
                          <div className="w-9 h-12 rounded bg-[#F4EFE6] overflow-hidden shrink-0 border border-[#E5DEC9]">
                            <img
                              src={
                                book.bookImage ||
                                "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600"
                              }
                              alt={book.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="line-clamp-1">{book.title || "Unknown Title"}</div>
                            <div className="text-xs font-normal text-[#64748B]">{book.author}</div>
                          </div>
                        </td>
                        <td className="text-xs text-[#64748B]">
                          {new Date(item.borrowedDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>
                        <td className="text-xs text-[#64748B]">
                          {new Date(item.dueDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>
                        <td className="text-xs text-[#64748B]">
                          {item.returnedDate ? (
                            new Date(item.returnedDate).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          ) : (
                            <span className="text-[#917114] font-semibold">Active Loan</span>
                          )}
                        </td>
                        <td>
                          {isReturned ? (
                            <div className="flex items-center gap-2">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F1F8F4] text-[#204B37] border border-[#DEEFE4]">
                                Returned
                              </span>
                              {item.fine > 0 && (
                                <span className="text-xs font-mono text-[#991B1B]">
                                  ₹{item.fine} ({item.fineStatus})
                                </span>
                              )}
                            </div>
                          ) : item.dynamicStatus === "Overdue" ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FDF2F4] text-[#991B1B] border border-[#F2ADB7]">
                              Overdue (₹{item.dynamicFine})
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FCF9EE] text-[#917114] border border-[#E4CA77]">
                              Active ({item.daysRemaining}d left)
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
              icon={History}
              title="No Past Borrowing History"
              message="Your borrowing records will appear here as you borrow and return books."
            />
          )}
        </div>
      )}

      {/* Confirmation Modal for Returning Book */}
      <ConfirmationModal
        isOpen={!!returningBook}
        onClose={() => setReturningBook(null)}
        onConfirm={handleConfirmReturn}
        title="Return Borrowed Book?"
        message={
          returningBook?.dynamicStatus === "Overdue"
            ? `You are returning "${returningBook.book?.title}". This book is ${returningBook.overdueDays} days overdue and incurs a late fee of ₹${returningBook.dynamicFine}.`
            : `Are you sure you want to return "${returningBook?.book?.title}"?`
        }
        confirmText="Confirm Return"
        type={returningBook?.dynamicStatus === "Overdue" ? "warning" : "primary"}
        isLoading={isProcessingReturn}
      />
    </div>
  );
};

export default MyBooks;
