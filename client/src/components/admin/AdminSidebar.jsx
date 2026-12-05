import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { setUser, setToken } from "../../slices/userSlice";
import toast from "react-hot-toast";
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  Users,
  Receipt,
  AlertOctagon,
  Coins,
  LogOut,
  Library,
  ExternalLink,
  Shield,
} from "lucide-react";

const AdminSidebar = ({ mobileOpen, setMobileOpen }) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.user);

  const handleLogout = () => {
    dispatch(setUser(null));
    dispatch(setToken(null));
    toast.success("Signed out successfully");
    navigate("/login");
  };

  const navItems = [
    { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Book Inventory", path: "/admin/books", icon: Library },
    { name: "Add New Book", path: "/admin/add-book", icon: PlusCircle },
    { name: "Member Directory", path: "/admin/members", icon: Users },
    { name: "Transactions Ledger", path: "/admin/transactions", icon: Receipt },
    { name: "Overdue Tracker", path: "/admin/overdue", icon: AlertOctagon },
    { name: "Fines & Payments", path: "/admin/fines", icon: Coins },
  ];

  const isActive = (path) => {
    if (path === "/admin/books" && (location.pathname === "/allBooks" || location.pathname === "/admin/books")) return true;
    if (path === "/admin/add-book" && (location.pathname === "/addBook" || location.pathname === "/admin/add-book")) return true;
    return location.pathname === path;
  };

  const content = (
    <div className="flex flex-col h-full bg-[#172033] text-[#FFFDF9] border-r border-[#232F48] w-64 select-none">
      {/* Brand Header */}
      <div className="p-6 border-b border-[#232F48]">
        <Link to="/admin/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-lg bg-[#C9A227] flex items-center justify-center text-[#172033] shadow-md transition-transform group-hover:scale-105">
            <BookOpen className="w-6 h-6 stroke-[2.4]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-black text-xl tracking-tight text-[#FFFDF9]">
                LIBRARIA
              </span>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#C9A227]">
              Admin Control Panel
            </span>
          </div>
        </Link>
      </div>

      {/* Navigation Menu */}
      <div className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#6B92C3]">
          Management
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen && setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-bold transition-all ${active
                  ? "bg-[#C9A227] text-[#172033] shadow-vintage font-extrabold"
                  : "text-[#C5D3E7] hover:bg-[#232F48] hover:text-[#FFFDF9]"
                }`}
            >
              <Icon className={`w-4 h-4 ${active ? "text-[#172033]" : "text-[#C9A227]"}`} />
              {item.name}
            </Link>
          );
        })}

        <div className="pt-6 px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#6B92C3]">
          Quick Access
        </div>
        <Link
          to="/"
          target="_blank"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold text-[#9BB5D7] hover:bg-[#232F48] hover:text-[#FFFDF9] transition-colors"
        >
          <span className="flex items-center gap-3">
            <BookOpen className="w-4 h-4 text-[#9BB5D7]" />
            Reader Catalog
          </span>
          <ExternalLink className="w-3.5 h-3.5 text-[#6B92C3]" />
        </Link>
      </div>

      {/* User Info & Logout Footer */}
      <div className="p-4 border-t border-[#232F48] bg-[#0F172A]/70">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-[#C9A227]/20 border border-[#C9A227]/50 flex items-center justify-center text-[#C9A227] font-serif font-bold text-sm shrink-0">
              {user?.username?.charAt(0) || "A"}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-[#FFFDF9] truncate">
                {user?.username || "Admin"}
              </p>
              <p className="text-[10px] text-[#C9A227] truncate font-mono">
                {user?.role || "Librarian"}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-[#9BB5D7] hover:text-[#E77D8D] hover:bg-[#6E2638]/40 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Fixed) */}
      <aside className="hidden lg:flex flex-col fixed inset-y-0 left-0 z-30">
        {content}
      </aside>

      {/* Mobile Drawer (Collapsible) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0F172A]/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 animate-in slide-in-from-left duration-200">
            {content}
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;
