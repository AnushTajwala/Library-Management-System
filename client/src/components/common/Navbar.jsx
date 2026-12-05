import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { setUser, setToken } from "../../slices/userSlice";
import toast from "react-hot-toast";
import {
  BookOpen,
  Library,
  BookmarkCheck,
  User,
  LogOut,
  LogIn,
  UserPlus,
  LayoutDashboard,
  Menu,
  X,
  Shield,
  Coins,
} from "lucide-react";

const Navbar = () => {
  const { user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(setUser(null));
    dispatch(setToken(null));
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#EFE9DC] shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link
            to={user?.role === "Librarian" ? "/admin/dashboard" : "/"}
            className="flex items-center gap-3 group focus:outline-none"
          >
            <div className="w-11 h-11 rounded-lg bg-[#172033] flex items-center justify-center text-[#C9A227] shadow-vintage transition-transform group-hover:scale-105">
              <BookOpen className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-black text-2xl tracking-tight text-[#172033]">
                  LIBRARIA
                </span>
                {user?.role === "Librarian" && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#C9A227]/15 text-[#917114] border border-[#C9A227]/30">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-[11px] font-medium tracking-wider uppercase text-[#64748B] -mt-1">
                Digital Reading Archive
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {/* If logged in as Librarian */}
            {user?.role === "Librarian" ? (
              <>
                <Link
                  to="/admin/dashboard"
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive("/admin/dashboard")
                      ? "bg-[#172033] text-[#FFFDF9]"
                      : "text-[#1E293B] hover:bg-[#F8F5EE] hover:text-[#172033]"
                    }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <Link
                  to="/admin/books"
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive("/admin/books") || isActive("/allBooks")
                      ? "bg-[#172033] text-[#FFFDF9]"
                      : "text-[#1E293B] hover:bg-[#F8F5EE] hover:text-[#172033]"
                    }`}
                >
                  <Library className="w-4 h-4" />
                  Inventory
                </Link>
                <Link
                  to="/admin/add-book"
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive("/admin/add-book") || isActive("/addBook")
                      ? "bg-[#172033] text-[#FFFDF9]"
                      : "text-[#1E293B] hover:bg-[#F8F5EE] hover:text-[#172033]"
                    }`}
                >
                  <BookOpen className="w-4 h-4" />
                  Add Book
                </Link>
              </>
            ) : (
              /* Public / Borrower links */
              <>
                <Link
                  to="/"
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive("/")
                      ? "text-[#6E2638] bg-[#FDF2F4] font-bold"
                      : "text-[#1E293B] hover:bg-[#F8F5EE] hover:text-[#172033]"
                    }`}
                >
                  Home
                </Link>
                <Link
                  to="/books"
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive("/books")
                      ? "text-[#6E2638] bg-[#FDF2F4] font-bold"
                      : "text-[#1E293B] hover:bg-[#F8F5EE] hover:text-[#172033]"
                    }`}
                >
                  <Library className="w-4 h-4" />
                  Browse Catalog
                </Link>
                {user && (
                  <Link
                    to="/my-books"
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive("/my-books")
                        ? "text-[#6E2638] bg-[#FDF2F4] font-bold"
                        : "text-[#1E293B] hover:bg-[#F8F5EE] hover:text-[#172033]"
                      }`}
                  >
                    <BookmarkCheck className="w-4 h-4" />
                    My Books
                  </Link>
                )}
                {user && (
                  <Link
                    to="/fines-payments"
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive("/fines-payments")
                        ? "text-[#6E2638] bg-[#FDF2F4] font-bold"
                        : "text-[#1E293B] hover:bg-[#F8F5EE] hover:text-[#172033]"
                      }`}
                  >
                    <Coins className="w-4 h-4" />
                    Fines &amp; Payments
                  </Link>
                )}
                {user && (
                  <Link
                    to="/profile"
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${isActive("/profile")
                        ? "text-[#6E2638] bg-[#FDF2F4] font-bold"
                        : "text-[#1E293B] hover:bg-[#F8F5EE] hover:text-[#172033]"
                      }`}
                  >
                    <User className="w-4 h-4" />
                    Profile
                  </Link>
                )}
              </>
            )}
          </nav>

          {/* User Status / Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3 pl-3 border-l border-[#E5DEC9]">
                <div className="text-right">
                  <div className="text-sm font-bold text-[#172033] leading-tight">
                    {user.username}
                  </div>
                  <div className="text-[11px] font-medium text-[#64748B]">
                    {user.role}
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2.5 rounded-lg border border-[#E5DEC9] text-[#64748B] hover:text-[#991B1B] hover:bg-[#FDF2F4] hover:border-[#F2ADB7] transition-all"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-[#172033] hover:bg-[#F8F5EE] transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-[#172033] text-[#FFFDF9] hover:bg-[#2B4571] shadow-vintage transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg border border-[#E5DEC9] text-[#172033] hover:bg-[#F8F5EE] focus:outline-none"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#FFFDF9] border-b border-[#E5DEC9] px-4 pt-3 pb-6 space-y-2 shadow-xl animate-in slide-in-from-top duration-200">
          {user?.role === "Librarian" ? (
            <>
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-[#172033] hover:bg-[#F8F5EE]"
              >
                <LayoutDashboard className="w-5 h-5 text-[#C9A227]" />
                Admin Dashboard
              </Link>
              <Link
                to="/admin/books"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-[#172033] hover:bg-[#F8F5EE]"
              >
                <Library className="w-5 h-5 text-[#C9A227]" />
                Book Inventory
              </Link>
              <Link
                to="/admin/add-book"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-[#172033] hover:bg-[#F8F5EE]"
              >
                <BookOpen className="w-5 h-5 text-[#C9A227]" />
                Add New Book
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-bold text-[#172033] hover:bg-[#F8F5EE]"
              >
                Home
              </Link>
              <Link
                to="/books"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-[#172033] hover:bg-[#F8F5EE]"
              >
                <Library className="w-5 h-5 text-[#6E2638]" />
                Browse Catalog
              </Link>
              {user && (
                <Link
                  to="/my-books"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-[#172033] hover:bg-[#F8F5EE]"
                >
                  <BookmarkCheck className="w-5 h-5 text-[#6E2638]" />
                  My Books
                </Link>
              )}
              {user && (
                <Link
                  to="/fines-payments"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-[#172033] hover:bg-[#F8F5EE]"
                >
                  <Coins className="w-5 h-5 text-[#6E2638]" />
                  Fines &amp; Payments
                </Link>
              )}
              {user && (
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-[#172033] hover:bg-[#F8F5EE]"
                >
                  <User className="w-5 h-5 text-[#6E2638]" />
                  Profile
                </Link>
              )}
            </>
          )}

          <div className="pt-3 border-t border-[#E5DEC9]">
            {user ? (
              <div className="flex items-center justify-between px-3 py-2 bg-[#F8F5EE] rounded-lg">
                <div>
                  <p className="text-sm font-bold text-[#172033]">{user.username}</p>
                  <p className="text-xs text-[#64748B]">{user.email}</p>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#FDF2F4] text-[#991B1B] text-xs font-bold"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex justify-center items-center py-2.5 rounded-lg border border-[#E5DEC9] text-sm font-bold text-[#172033]"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex justify-center items-center py-2.5 rounded-lg bg-[#172033] text-sm font-bold text-[#FFFDF9]"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
