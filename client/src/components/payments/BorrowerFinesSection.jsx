import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  getBorrowerPaymentSummary,
  downloadPaymentReceipt,
} from "../../service/Auth Operations/PaymentOperations";
import { TableSkeleton } from "../common/LoadingSkeleton";
import {
  Coins,
  CheckCircle2,
  Clock,
  CreditCard,
  AlertTriangle,
  Download,
  Receipt,
  ArrowRight,
  ShieldCheck,
  XCircle,
} from "lucide-react";

const BorrowerFinesSection = () => {
  const { token } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadSummary();
    }
  }, [token]);

  const loadSummary = async () => {
    setIsLoading(true);
    const data = await getBorrowerPaymentSummary(token);
    setSummary(data);
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl p-6 shadow-sm">
        <TableSkeleton rows={4} cols={5} />
      </div>
    );
  }

  const totalOutstanding = summary?.totalOutstandingFine || 0;
  const totalPaid = summary?.totalAmountPaid || 0;
  const pendingFines = summary?.pendingFines || [];
  const accruingOverdueLoans = summary?.accruingOverdueLoans || [];
  const paymentHistory = summary?.paymentHistory || [];

  return (
    <div id="fines-payments" className="space-y-6">
      {/* Section Header + Demo Notice */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6E2638] mb-1">
            <Coins className="w-3.5 h-3.5" />
            Fines &amp; Demo Payments
          </div>
          <h3 className="font-serif font-bold text-xl text-[#172033]">
            Library Fines &amp; Payment Center
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">
            Settle pending overdue book fines and download receipts (simulated demo payment mode).
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FCF9EE] border border-[#EFE0AA] text-[#8C6618] text-[11px] font-bold shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-[#C9A227]" />
          DEMO PAYMENT MODE
        </span>
      </div>

      {/* 3 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B] uppercase mb-1">
            Total Outstanding Fine
            <AlertTriangle className="w-4 h-4 text-[#991B1B]" />
          </div>
          <div className="font-serif font-black text-2xl text-[#991B1B]">
            ₹{totalOutstanding}
          </div>
          <span className="text-[11px] text-[#64748B]">
            {pendingFines.length === 0 ? "All settled" : "Ready for payment"}
          </span>
        </div>

        <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B] uppercase mb-1">
            Total Amount Paid
            <CheckCircle2 className="w-4 h-4 text-[#2F6B4F]" />
          </div>
          <div className="font-serif font-black text-2xl text-[#2F6B4F]">
            ₹{totalPaid}
          </div>
          <span className="text-[11px] text-[#64748B]">Demo collections settled</span>
        </div>

        <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-[#64748B] uppercase mb-1">
            Pending Payments
            <Clock className="w-4 h-4 text-[#C9A227]" />
          </div>
          <div className="font-serif font-black text-2xl text-[#172033]">
            {pendingFines.length}
          </div>
          <span className="text-[11px] text-[#64748B]">Unpaid returned fine(s)</span>
        </div>
      </div>

      {/* Accruing Overdue Reminder (Unreturned Books) */}
      {accruingOverdueLoans.length > 0 && (
        <div className="rounded-xl bg-[#FDF2F4] border border-[#F2ADB7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-[#991B1B]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">
                You have {accruingOverdueLoans.length} unreturned overdue{" "}
                {accruingOverdueLoans.length === 1 ? "book" : "books"} accruing daily late fees.
              </p>
              <p className="text-[11px] mt-0.5 text-[#7F1D1D]">
                Return overdue books in My Books first to finalize the exact fine amount and pay online.
              </p>
            </div>
          </div>
          <Link
            to="/my-books"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#991B1B] text-[#FFFDF9] text-xs font-bold shrink-0 hover:bg-[#7F1D1D] transition-colors"
          >
            Go to My Books <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Pending Fines List */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-[#FAF7F0] border-b border-[#EFE9DC] flex items-center justify-between">
          <h4 className="font-serif font-bold text-base text-[#172033]">
            Pending Fines ({pendingFines.length})
          </h4>
        </div>

        {pendingFines.length > 0 ? (
          <div className="divide-y divide-[#EFE9DC]">
            {pendingFines.map((fine) => (
              <div
                key={fine._id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FAF7F0]/60 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif font-bold text-base text-[#172033]">
                      {fine.bookTitle}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FCF9EE] text-[#8C6618] border border-[#EFE0AA]">
                      <Clock className="w-3 h-3" />
                      {fine.fineStatus}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B]">{fine.fineReason}</p>
                  <p className="text-[11px] text-[#64748B]">
                    Due Date:{" "}
                    <strong className="text-[#172033]">
                      {fine.dueDate
                        ? new Date(fine.dueDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "—"}
                    </strong>
                  </p>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
                  <div className="text-left md:text-right">
                    <span className="block text-[10px] uppercase font-bold text-[#64748B]">
                      Fine Amount
                    </span>
                    <span className="font-mono font-extrabold text-lg text-[#991B1B]">
                      ₹{fine.fineAmount}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/payment/checkout/${fine._id}`)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-xs font-bold shadow-vintage transition-all"
                  >
                    <CreditCard className="w-4 h-4 text-[#C9A227]" />
                    Pay Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-10 px-6 text-center text-xs text-[#64748B]">
            <CheckCircle2 className="w-8 h-8 text-[#2F6B4F] mx-auto mb-2" />
            <p className="font-semibold text-[#172033]">No Pending Fines</p>
            <p className="mt-0.5">You have zero unpaid library fines at this time.</p>
          </div>
        )}
      </div>

      {/* Payment History Table */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-[#FAF7F0] border-b border-[#EFE9DC] flex items-center justify-between">
          <h4 className="font-serif font-bold text-base text-[#172033] flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#C9A227]" />
            Demo Payment History ({paymentHistory.length})
          </h4>
        </div>

        {paymentHistory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs modern-table">
              <thead className="bg-[#FAF7F0] border-b border-[#EFE9DC] text-[#64748B] uppercase">
                <tr>
                  <th className="py-3 font-bold">Transaction ID</th>
                  <th className="py-3 font-bold">Book</th>
                  <th className="py-3 font-bold">Method</th>
                  <th className="py-3 font-bold">Amount</th>
                  <th className="py-3 font-bold">Date</th>
                  <th className="py-3 font-bold">Status</th>
                  <th className="py-3 font-bold text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DC]">
                {paymentHistory.map((p) => (
                  <tr key={p._id} className="hover:bg-[#FAF7F0] transition-colors">
                    <td className="py-3 font-mono font-semibold text-[#172033]">
                      <Link
                        to={`/payment/status/${p.transactionId}`}
                        className="hover:text-[#6E2638] hover:underline"
                      >
                        {p.transactionId}
                      </Link>
                    </td>
                    <td className="py-3 font-semibold text-[#172033]">
                      {p.bookTitle || "Library Volume"}
                    </td>
                    <td className="py-3 text-[#64748B]">{p.paymentMethod} (Demo)</td>
                    <td className="py-3 font-mono font-bold text-[#172033]">₹{p.amount}</td>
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
          <div className="py-10 px-6 text-center text-xs text-[#64748B]">
            No demo payment records yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default BorrowerFinesSection;
