import { Coins } from "lucide-react";
import BorrowerFinesSection from "./BorrowerFinesSection";

const BorrowerPaymentsPage = () => {
  return (
    <div className="min-h-screen bg-[#F8F5EE] py-10 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
      <div className="mb-8 border-b border-[#E5DEC9] pb-6">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6E2638] mb-1">
          <Coins className="w-3.5 h-3.5" />
          Reader Billing &amp; Receipts
        </div>
        <h1 className="font-serif font-black text-3xl sm:text-4xl text-[#172033] tracking-tight">
          Fines &amp; Payments
        </h1>
        <p className="text-sm text-[#64748B] mt-1">
          Review outstanding late fees, complete simulated demo payments, and download official receipts.
        </p>
      </div>

      <BorrowerFinesSection />
    </div>
  );
};

export default BorrowerPaymentsPage;
