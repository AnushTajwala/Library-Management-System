import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import { Menu, Bell, Shield, Calendar } from "lucide-react";
import { useSelector } from "react-redux";

const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { user } = useSelector((state) => state.user);

  // Dynamic Page Title based on route
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes("dashboard")) return "Executive Overview";
    if (path.includes("books") || path.includes("allBooks")) return "Book Inventory & Catalog";
    if (path.includes("add-book") || path.includes("addBook")) return "Register New Volume";
    if (path.includes("members")) return "Library Member Roster";
    if (path.includes("transactions")) return "Circulation Ledger";
    if (path.includes("overdue")) return "Overdue Circulation Tracker";
    if (path.includes("fines")) return "Late Fines & Penalties";
    return "Administration Panel";
  };

  return (
    <div className="min-h-screen bg-[#F8F5EE] flex">
      {/* Sidebar */}
      <AdminSidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#EFE9DC] px-4 sm:px-8 py-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E5DEC9] text-[#172033] hover:bg-[#F8F5EE]"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-serif font-bold text-xl sm:text-2xl text-[#172033]">
                {getPageTitle()}
              </h1>
              <p className="text-[11px] text-[#64748B] hidden sm:block">
                Libraria Central Repository • Real-Time Database Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FAF7F0] border border-[#EFE9DC] text-xs font-semibold text-[#172033]">
              <Calendar className="w-3.5 h-3.5 text-[#C9A227]" />
              <span>{new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</span>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#172033] text-[#FFFDF9] text-xs font-bold shadow-vintage">
              <Shield className="w-3.5 h-3.5 text-[#C9A227]" />
              <span className="hidden sm:inline">{user?.username || "Admin"}</span>
              <span className="text-[10px] text-[#C9A227] px-1.5 py-0.5 rounded bg-[#232F48]">Librarian</span>
            </div>
          </div>
        </header>

        {/* Dynamic Admin Body Content */}
        <main className="flex-1 p-4 sm:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
