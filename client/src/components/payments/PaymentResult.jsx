import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  getPaymentByTransactionId,
  downloadPaymentReceipt,
} from "../../service/Auth Operations/PaymentOperations";
import {
  CheckCircle2,
  XCircle,
  Download,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

const PaymentResult = () => {
  const { transactionId } = useParams();
  const { state } = useLocation();
  const { token } = useSelector((state) => state.user);

  const [payment, setPayment] = useState(state?.paymentRecord || null);
  const [isLoading, setIsLoading] = useState(!state?.paymentRecord);
  const [error, setError] = useState("");

  useEffect(() => {
    if (transactionId && token) {
      verifyFromServer();
    }
  }, [transactionId, token]);

  const verifyFromServer = async () => {
    if (!payment) setIsLoading(true);
    const res = await getPaymentByTransactionId(transactionId, token);
    if (res.success && res.data) {
      setPayment(res.data);
      setError("");
    } else if (!payment) {
      setError(res.message || "Payment record not found.");
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-[#F8F5EE] flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-xs text-[#64748B]">
          <Loader2 className="w-6 h-6 animate-spin text-[#C9A227]" />
          <span>Loading transaction receipt...</span>
        </div>
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="min-h-[calc(100vh-80px)] bg-[#F8F5EE] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl p-8 text-center space-y-4 shadow-lg">
          <XCircle className="w-10 h-10 text-[#991B1B] mx-auto" />
          <h2 className="font-serif font-bold text-xl text-[#172033]">
            Payment Record Unavailable
          </h2>
          <p className="text-xs text-[#64748B]">{error || "Record not found."}</p>
          <Link
            to="/fines-payments"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#172033] text-[#FFFDF9] text-xs font-bold"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isSuccess = payment.paymentStatus === "Success";

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#F8F5EE] py-10 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-xl w-full bg-[#FFFDF9] border border-[#EFE9DC] rounded-3xl shadow-2xl overflow-hidden">
        {/* Status Banner */}
        <div
          className={`px-6 sm:px-8 py-8 text-center border-b-4 border-[#C9A227] ${
            isSuccess ? "bg-[#172033] text-[#FFFDF9]" : "bg-[#481120] text-[#FFFDF9]"
          }`}
        >
          <div
            className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4 ${
              isSuccess
                ? "bg-[#2F6B4F] text-[#FFFDF9]"
                : "bg-[#991B1B] text-[#FFFDF9]"
            }`}
          >
            {isSuccess ? (
              <CheckCircle2 className="w-9 h-9" />
            ) : (
              <XCircle className="w-9 h-9" />
            )}
          </div>

          <h1 className="font-serif font-black text-2xl sm:text-3xl tracking-tight">
            {isSuccess ? "PAYMENT SUCCESSFUL!" : "PAYMENT FAILED"}
          </h1>
          <p className="text-xs sm:text-sm text-[#E2E9F3] mt-1.5">
            {isSuccess
              ? "Your payment has been completed successfully."
              : payment.failureReason ||
                "Simulated payment declined. Your fine remains pending."}
          </p>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A227] text-[#172033] text-[10px] font-extrabold uppercase tracking-wider mt-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            DEMO TRANSACTION &ndash; NO REAL MONEY TRANSFERRED
          </div>
        </div>

        {/* Details */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="bg-[#FAF7F0] border border-[#E5DEC9] rounded-2xl p-5 text-xs space-y-3">
            <div className="flex justify-between gap-3">
              <span className="text-[#64748B]">Transaction ID</span>
              <span className="font-mono font-bold text-[#172033]">
                {payment.transactionId}
              </span>
            </div>
            <div className="flex justify-between gap-3 border-t border-[#EFE9DC] pt-2.5">
              <span className="text-[#64748B]">Member Name</span>
              <span className="font-bold text-[#172033]">{payment.memberName}</span>
            </div>
            <div className="flex justify-between gap-3 border-t border-[#EFE9DC] pt-2.5">
              <span className="text-[#64748B]">Book</span>
              <span className="font-semibold text-[#172033]">{payment.bookTitle}</span>
            </div>
            <div className="flex justify-between gap-3 border-t border-[#EFE9DC] pt-2.5">
              <span className="text-[#64748B]">
                {isSuccess ? "Amount Paid" : "Attempted Amount"}
              </span>
              <span className="font-mono font-extrabold text-sm text-[#172033]">
                ₹{payment.amount} (Demo)
              </span>
            </div>
            <div className="flex justify-between gap-3 border-t border-[#EFE9DC] pt-2.5">
              <span className="text-[#64748B]">Payment Method</span>
              <span className="font-semibold text-[#172033]">
                {payment.paymentMethod} (Demo Mode)
              </span>
            </div>
            <div className="flex justify-between gap-3 border-t border-[#EFE9DC] pt-2.5">
              <span className="text-[#64748B]">Payment Date</span>
              <span className="font-semibold text-[#172033]">
                {new Date(payment.paymentDate).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            </div>
            <div className="flex justify-between gap-3 border-t border-[#EFE9DC] pt-2.5">
              <span className="text-[#64748B]">Payment Status</span>
              <span
                className={`font-extrabold ${
                  isSuccess ? "text-[#204B37]" : "text-[#991B1B]"
                }`}
              >
                {payment.paymentStatus.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            {isSuccess ? (
              <button
                type="button"
                onClick={() => downloadPaymentReceipt(payment.transactionId, token)}
                className="flex-1 py-3 px-5 rounded-xl bg-[#C9A227] hover:bg-[#D9B44A] text-[#172033] text-xs font-extrabold shadow-gold transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download Receipt (PDF)
              </button>
            ) : (
              <Link
                to={`/payment/checkout/${payment.fineId}`}
                className="flex-1 py-3 px-5 rounded-xl bg-[#6E2638] hover:bg-[#991B1B] text-[#FFFDF9] text-xs font-bold transition-all flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Retry Payment
              </Link>
            )}

            <Link
              to="/fines-payments"
              className="flex-1 py-3 px-5 rounded-xl bg-[#172033] hover:bg-[#2B4571] text-[#FFFDF9] text-xs font-bold transition-all flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentResult;
