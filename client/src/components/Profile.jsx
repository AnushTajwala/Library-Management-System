import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { setUser, setToken } from "../slices/userSlice";
import { getIssuedBooks } from "../service/Auth Operations/BookOperations";
import { apiConnector } from "../service/apiConnector";
import { endpoints } from "../service/apis";
import BorrowerFinesSection from "./payments/BorrowerFinesSection";
import {
  User,
  Mail,
  Shield,
  BookmarkCheck,
  Calendar,
  BookOpen,
  Coins,
  LogOut,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";

const Profile = () => {
  const { user, token } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [activeLoans, setActiveLoans] = useState([]);
  const [historyCount, setHistoryCount] = useState(0);
  const [totalFinesPaid, setTotalFinesPaid] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?._id && token) {
      loadProfileData();
    }
  }, [user, token]);

  const loadProfileData = async () => {
    setIsLoading(true);
    try {
      // 1. Active loans
      const active = await getIssuedBooks(user._id, token);
      setActiveLoans(active || []);

      // 2. Full history & fines
      const headers = { Authorization: `Bearer ${token}` };
      const historyRes = await apiConnector(
        "GET",
        `${endpoints.getTransactions}/get=${user._id}`,
        null,
        headers,
        null
      );
      if (historyRes?.data?.data) {
        const transactions = historyRes.data.data;
        setHistoryCount(transactions.length);
        let fines = 0;
        transactions.forEach((t) => {
          if (t.fineStatus === "Paid" && t.fine) fines += t.fine;
        });
        setTotalFinesPaid(fines);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch(setUser(null));
    dispatch(setToken(null));
    toast.success("Logged out successfully");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#F8F5EE] py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
      {/* Header */}
      <div className="mb-8 border-b border-[#E5DEC9] pb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6E2638] mb-1">
              <User className="w-3.5 h-3.5" />
              Reader Account
            </div>
            <h1 className="font-serif font-black text-3xl sm:text-4xl text-[#172033] tracking-tight">
              Member Profile & Statistics
            </h1>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#F2ADB7] bg-[#FDF2F4] text-[#991B1B] text-xs font-bold hover:bg-[#F8D1D7] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Col: Account Identity Card */}
        <div className="md:col-span-1 bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl p-6 shadow-sm flex flex-col items-center text-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-[#172033] border-4 border-[#C9A227]/40 flex items-center justify-center text-[#C9A227] font-serif font-black text-3xl shadow-vintage">
            {user?.username?.charAt(0) || "U"}
          </div>

          <div>
            <h2 className="font-serif font-bold text-xl text-[#172033]">
              {user?.username}
            </h2>
            <div className="flex items-center justify-center gap-1.5 text-xs text-[#64748B] mt-1">
              <Mail className="w-3.5 h-3.5" />
              <span>{user?.email}</span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#C9A227]/15 text-[#917114] border border-[#C9A227]/30">
            <Shield className="w-3.5 h-3.5 text-[#C9A227]" />
            {user?.role || "Borrower"} Member
          </div>

          <div className="w-full pt-4 border-t border-[#EFE9DC] text-xs text-[#64748B] text-left space-y-2">
            <div className="flex justify-between">
              <span>Account Type:</span>
              <strong className="text-[#172033]">Standard Reader</strong>
            </div>
            <div className="flex justify-between">
              <span>Loan Allowance:</span>
              <strong className="text-[#2F6B4F]">5 Volumes Max</strong>
            </div>
            <div className="flex justify-between">
              <span>Status:</span>
              <strong className="text-[#2F6B4F]">Good Standing</strong>
            </div>
          </div>
        </div>

        {/* Right Col: Reading Statistics & Quick Actions */}
        <div className="md:col-span-2 space-y-6">
          {/* Stats Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-[#64748B] uppercase mb-1">
                Active Loans
                <BookmarkCheck className="w-4 h-4 text-[#C9A227]" />
              </div>
              <div className="font-serif font-black text-2xl text-[#172033]">
                {activeLoans.length}
              </div>
              <span className="text-[11px] text-[#64748B]">Currently reading</span>
            </div>

            <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between text-xs font-bold text-[#64748B] uppercase mb-1">
                Total Borrowed
                <BookOpen className="w-4 h-4 text-[#6E2638]" />
              </div>
              <div className="font-serif font-black text-2xl text-[#172033]">
                {historyCount}
              </div>
              <span className="text-[11px] text-[#64748B]">Lifetime volumes</span>
            </div>

            <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl p-4 shadow-sm col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between text-xs font-bold text-[#64748B] uppercase mb-1">
                Fines Settled
                <Coins className="w-4 h-4 text-[#2F6B4F]" />
              </div>
              <div className="font-serif font-black text-2xl text-[#2F6B4F]">
                ₹{totalFinesPaid}
              </div>
              <span className="text-[11px] text-[#64748B]">Paid late fees</span>
            </div>
          </div>

          {/* Active Books Overview */}
          <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif font-bold text-lg text-[#172033]">
                Active Reading List
              </h3>
              <Link
                to="/my-books"
                className="text-xs font-bold text-[#6E2638] hover:text-[#172033] flex items-center gap-1"
              >
                Manage in My Books <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {activeLoans.length > 0 ? (
              <div className="space-y-3">
                {activeLoans.slice(0, 3).map((loan) => (
                  <div
                    key={loan._id}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#FAF7F0] border border-[#EFE9DC]"
                  >
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-9 h-12 rounded bg-[#F4EFE6] overflow-hidden shrink-0 border border-[#E5DEC9]">
                        <img
                          src={
                            loan.book?.bookImage ||
                            "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600"
                          }
                          alt={loan.book?.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="text-sm font-bold text-[#172033] truncate">
                          {loan.book?.title}
                        </h4>
                        <p className="text-xs text-[#64748B]">
                          Due: {new Date(loan.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </p>
                      </div>
                    </div>

                    <Link
                      to="/my-books"
                      className="px-3 py-1 rounded-lg bg-[#172033] text-[#FFFDF9] text-xs font-bold shrink-0 hover:bg-[#6E2638] transition-colors"
                    >
                      Return
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#64748B] italic py-4 text-center">
                No active loans. Explore the collection to begin reading!
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Borrower Fines & Demo Payments Section */}
      <div className="mt-8">
        <BorrowerFinesSection />
      </div>
    </div>
  );
};

export default Profile;
