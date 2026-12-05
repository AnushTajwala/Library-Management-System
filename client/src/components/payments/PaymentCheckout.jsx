import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  getFineCheckoutDetails,
  processDemoPayment,
} from "../../service/Auth Operations/PaymentOperations";
import {
  BookOpen,
  ShieldCheck,
  Smartphone,
  CreditCard,
  Landmark,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Lock,
} from "lucide-react";

const PAYMENT_METHODS = [
  {
    id: "UPI",
    label: "UPI",
    subtitle: "Simulated UPI App Transfer (Demo)",
    icon: Smartphone,
  },
  {
    id: "Debit Card",
    label: "Debit Card",
    subtitle: "Simulated Debit Card Authorization (Demo)",
    icon: CreditCard,
  },
  {
    id: "Credit Card",
    label: "Credit Card",
    subtitle: "Simulated Credit Card Authorization (Demo)",
    icon: CreditCard,
  },
  {
    id: "Net Banking",
    label: "Net Banking",
    subtitle: "Simulated Bank Portal Redirect (Demo)",
    icon: Landmark,
  },
];

const PaymentCheckout = () => {
  const { fineId } = useParams();
  const { token } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const [checkoutData, setCheckoutData] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [selectedMethod, setSelectedMethod] = useState("UPI");
  const [simulateOutcome, setSimulateOutcome] = useState("success");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState("");

  useEffect(() => {
    if (fineId && token) {
      loadFineDetails();
    }
  }, [fineId, token]);

  const loadFineDetails = async () => {
    setIsLoading(true);
    setLoadError("");
    const res = await getFineCheckoutDetails(fineId, token);
    if (res.success && res.data) {
      setCheckoutData(res.data);
    } else {
      setLoadError(res.message || "Unable to load fine details for checkout.");
    }
    setIsLoading(false);
  };

  const handlePayNow = async () => {
    if (!checkoutData || isProcessing) return;
    setIsProcessing(true);
    setProcessingStage("Connecting to LIBRARIA Demo Gateway...");

    try {
      await new Promise((r) => setTimeout(r, 700));
      setProcessingStage(`Simulating ${selectedMethod} verification...`);
      await new Promise((r) => setTimeout(r, 700));

      const result = await processDemoPayment(
        {
          fineId: checkoutData.fineId,
          paymentMethod: selectedMethod,
          simulateOutcome,
        },
        token
      );

      if (result?.data?.transactionId) {
        navigate(`/payment/status/${result.data.transactionId}`, {
          state: { paymentRecord: result.data, emailSent: result.emailSent },
        });
      }
    } finally {
      setIsProcessing(false);
      setProcessingStage("");
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#F8F5EE] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-5">
          <Link
            to="/fines-payments"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6E2638] hover:text-[#172033] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Fines &amp; Payments
          </Link>
        </div>

        <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-3xl shadow-2xl overflow-hidden">
          {/* Header Branding */}
          <div className="bg-[#172033] px-6 sm:px-8 py-6 border-b-4 border-[#C9A227] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#C9A227] flex items-center justify-center text-[#172033] shadow-md">
                <BookOpen className="w-5 h-5 stroke-[2.4]" />
              </div>
              <div>
                <h1 className="font-serif font-black text-xl text-[#FFFDF9] tracking-tight">
                  LIBRARIA Checkout
                </h1>
                <p className="text-[11px] text-[#C9A227] font-bold uppercase tracking-wider">
                  Simulated Fine Settlement Portal
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#C9A227] text-[#172033] text-[11px] font-extrabold tracking-wide shrink-0">
              <ShieldCheck className="w-4 h-4" />
              DEMO PAYMENT MODE
            </span>
          </div>

          {/* Demo Disclaimer Banner */}
          <div className="bg-[#FCF9EE] border-b border-[#EFE0AA] px-6 sm:px-8 py-3 text-xs text-[#8C6618] font-semibold flex items-start gap-2">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#C9A227]" />
            <span>
              DEMO PAYMENT MODE: No real money is transferred. Do not enter actual card numbers, CVVs, banking credentials, or UPI PINs.
            </span>
          </div>

          {/* Content */}
          <div className="p-6 sm:p-8">
            {isLoading ? (
              <div className="py-16 flex flex-col items-center justify-center gap-3 text-xs text-[#64748B]">
                <Loader2 className="w-6 h-6 animate-spin text-[#C9A227]" />
                <span>Validating fine details with server...</span>
              </div>
            ) : loadError ? (
              <div className="rounded-2xl bg-[#FDF2F4] border border-[#F2ADB7] p-6 text-center space-y-3">
                <AlertCircle className="w-8 h-8 text-[#991B1B] mx-auto" />
                <h2 className="font-serif font-bold text-lg text-[#172033]">
                  Checkout Unavailable
                </h2>
                <p className="text-xs text-[#991B1B]">{loadError}</p>
                <Link
                  to="/fines-payments"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#172033] text-[#FFFDF9] text-xs font-bold"
                >
                  Return to Fines &amp; Payments
                </Link>
              </div>
            ) : isProcessing ? (
              <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#FAF7F0] border-2 border-[#C9A227] flex items-center justify-center shadow-gold">
                  <Loader2 className="w-8 h-8 animate-spin text-[#172033]" />
                </div>
                <div>
                  <h2 className="font-serif font-bold text-xl text-[#172033]">
                    Processing Demo Payment...
                  </h2>
                  <p className="text-xs text-[#64748B] mt-1">{processingStage}</p>
                </div>
                <div className="w-64 h-1.5 rounded-full bg-[#EFE9DC] overflow-hidden">
                  <div className="h-full bg-[#C9A227] animate-pulse w-3/4 rounded-full" />
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Summary Box */}
                <div className="bg-[#FAF7F0] border border-[#E5DEC9] rounded-2xl p-5 space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#6E2638]">
                    Order &amp; Fine Summary
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[#64748B] block">Member Name</span>
                      <strong className="text-[#172033] text-sm">
                        {checkoutData.memberName}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#64748B] block">Book Name</span>
                      <strong className="text-[#172033] text-sm">
                        {checkoutData.bookTitle}
                      </strong>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[#EFE9DC] text-xs">
                    <span className="text-[#64748B] block">Fine Description</span>
                    <span className="font-semibold text-[#172033]">
                      {checkoutData.fineDescription}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-[#EFE9DC] flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                      Amount Payable (Demo)
                    </span>
                    <span className="font-serif font-black text-2xl text-[#172033]">
                      ₹{checkoutData.amountPayable}
                    </span>
                  </div>
                </div>

                {/* Payment Method Selector */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#172033] mb-3">
                    Select Demo Payment Method
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PAYMENT_METHODS.map((method) => {
                      const Icon = method.icon;
                      const isSelected = selectedMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setSelectedMethod(method.id)}
                          className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${
                            isSelected
                              ? "border-[#172033] bg-[#172033] text-[#FFFDF9] shadow-vintage"
                              : "border-[#E5DEC9] bg-[#FAF7F0] text-[#172033] hover:border-[#C9A227]"
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                              isSelected
                                ? "bg-[#C9A227] text-[#172033]"
                                : "bg-[#FFFDF9] text-[#6E2638] border border-[#E5DEC9]"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-sm flex items-center justify-between">
                              <span>{method.label}</span>
                              {isSelected && (
                                <CheckCircle2 className="w-4 h-4 text-[#C9A227]" />
                              )}
                            </div>
                            <p
                              className={`text-[11px] mt-0.5 ${
                                isSelected ? "text-[#C5D3E7]" : "text-[#64748B]"
                              }`}
                            >
                              {method.subtitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Demo Simulation Outcome Switch */}
                <div className="bg-[#FAF7F0] border border-[#EFE9DC] rounded-xl p-4 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Demo Transaction Simulation Outcome
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setSimulateOutcome("success")}
                      className={`px-3.5 py-2.5 rounded-lg border font-bold transition-all ${
                        simulateOutcome === "success"
                          ? "bg-[#F1F8F4] border-[#2F6B4F] text-[#204B37]"
                          : "bg-[#FFFDF9] border-[#E5DEC9] text-[#64748B]"
                      }`}
                    >
                      Simulate Successful Payment
                    </button>
                    <button
                      type="button"
                      onClick={() => setSimulateOutcome("failed")}
                      className={`px-3.5 py-2.5 rounded-lg border font-bold transition-all ${
                        simulateOutcome === "failed"
                          ? "bg-[#FDF2F4] border-[#991B1B] text-[#991B1B]"
                          : "bg-[#FFFDF9] border-[#E5DEC9] text-[#64748B]"
                      }`}
                    >
                      Simulate Failed Payment
                    </button>
                  </div>
                </div>

                {/* Pay Now CTA */}
                <button
                  type="button"
                  onClick={handlePayNow}
                  className="w-full py-4 px-6 rounded-xl bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-sm font-bold shadow-vintage transition-all flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-[#C9A227]" />
                  <span>
                    Pay Now ₹{checkoutData.amountPayable} via {selectedMethod} (Demo)
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentCheckout;
