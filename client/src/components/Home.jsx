import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getBooks, borrowBook } from "../service/Auth Operations/BookOperations";
import BookCard from "./common/BookCard";
import BookDetailModal from "./common/BookDetailModal";
import {
  BookOpen,
  Library,
  BookmarkCheck,
  Compass,
  ArrowRight,
  ShieldCheck,
  Clock,
  Coins,
  Sparkles,
  Search,
} from "lucide-react";
import toast from "react-hot-toast";

const Home = () => {
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.user);
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedBooks();
  }, []);

  const fetchFeaturedBooks = async () => {
    setIsLoading(true);
    const res = await getBooks({ sort: "available" });
    if (res?.data) {
      setFeaturedBooks(res.data.slice(0, 4));
    }
    setIsLoading(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/books?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/books");
    }
  };

  const handleBorrow = async (bookId) => {
    if (!user) {
      toast.error("Please sign in to borrow volumes");
      navigate("/login");
      return;
    }
    try {
      await borrowBook(bookId, user._id, token);
      fetchFeaturedBooks();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F5EE] flex flex-col">
      {/* 1. Grand Hero Section */}
      <section className="relative bg-[#172033] text-[#FFFDF9] py-24 lg:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background Overlay & Decorative Elements */}
        <div
          className="absolute inset-0 bg-cover bg-center mix-blend-luminosity opacity-20 filter contrast-125 scale-105"
          style={{
            backgroundImage:
              'url("https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=1920")',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#172033] via-[#172033]/90 to-[#6E2638]/60" />

        <div className="relative max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C9A227]/15 border border-[#C9A227]/30 text-[#C9A227] text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Digital Literary Sanctuary
            </div>

            <h1 className="font-serif font-black text-4xl sm:text-6xl text-[#FFFDF9] tracking-tight leading-[1.1]">
              Discover Your Next <br />
              <span className="text-[#C9A227] italic font-serif">Great Read.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#C5D3E7] font-normal leading-relaxed max-w-xl">
              Immerse yourself in our curated repository of timeless classics and modern treatises. Borrow seamlessly with instant digital tracking and automated due-date notifications.
            </p>

            {/* Quick Hero Search */}
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center max-w-lg bg-[#FFFDF9] rounded-xl p-1.5 shadow-2xl border border-[#C9A227]/40"
            >
              <Search className="w-5 h-5 text-[#64748B] ml-3 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, author, genre, ISBN..."
                className="w-full px-3 py-2 text-sm text-[#172033] placeholder-[#64748B] bg-transparent focus:outline-none"
              />
              <button
                type="submit"
                className="py-2.5 px-5 rounded-lg bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-xs font-bold transition-colors shrink-0"
              >
                Search
              </button>
            </form>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/books"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#C9A227] hover:bg-[#DFBF50] text-[#172033] font-bold text-sm shadow-gold transition-all"
              >
                <Compass className="w-4 h-4" />
                Explore Entire Catalog
              </Link>
              {user ? (
                <Link
                  to="/my-books"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#E2E9F3]/30 text-[#FFFDF9] hover:bg-[#232F48] font-bold text-sm transition-all"
                >
                  <BookmarkCheck className="w-4 h-4 text-[#C9A227]" />
                  View My Borrowed Books
                </Link>
              ) : (
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-[#E2E9F3]/30 text-[#FFFDF9] hover:bg-[#232F48] font-bold text-sm transition-all"
                >
                  Create Free Reader Account
                </Link>
              )}
            </div>
          </div>

          {/* Hero Right: Featured Snapshot */}
          <div className="lg:col-span-5 hidden lg:block">
            <div className="relative bg-[#FFFDF9]/10 backdrop-blur-md border border-[#FFFDF9]/20 rounded-2xl p-6 shadow-2xl text-center">
              <div className="aspect-[4/3] rounded-xl overflow-hidden shadow-vintage mb-4 bg-[#172033]">
                <img
                  src="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&q=80&w=800"
                  alt="Library collection"
                  className="w-full h-full object-cover opacity-90"
                />
              </div>
              <div className="text-left space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-[#C9A227]">
                  Archival Highlight
                </div>
                <h3 className="font-serif font-bold text-lg text-[#FFFDF9]">
                  Curated Academic & Literary Volumes
                </h3>
                <p className="text-xs text-[#C5D3E7] leading-relaxed">
                  Real-time copy availability, automated 14-day lending windows, and effortless digital returns.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Key Pillars Strip */}
      <section className="bg-[#FFFDF9] border-y border-[#EFE9DC] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-4 p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DEC9]">
            <div className="w-12 h-12 rounded-lg bg-[#172033] text-[#C9A227] flex items-center justify-center shrink-0 shadow-sm">
              <Library className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-base text-[#172033]">
                Expansive Literary Archive
              </h4>
              <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                Browse hundreds of volumes spanning fiction, technology, history, and academic research.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DEC9]">
            <div className="w-12 h-12 rounded-lg bg-[#6E2638] text-[#FFFDF9] flex items-center justify-center shrink-0 shadow-sm">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-base text-[#172033]">
                14-Day Lending Windows
              </h4>
              <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                Automated due-date calculation and dynamic timeline countdowns for stress-free reading.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-xl bg-[#FAF7F0] border border-[#E5DEC9]">
            <div className="w-12 h-12 rounded-lg bg-[#2F6B4F] text-[#FFFDF9] flex items-center justify-center shrink-0 shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-base text-[#172033]">
                Instant 1-Click Returns
              </h4>
              <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                Return borrowed books effortlessly from your profile with transparent fine ledgers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Volumes Collection */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#6E2638]">
              Selected Highlights
            </span>
            <h2 className="font-serif font-black text-3xl sm:text-4xl text-[#172033] tracking-tight mt-1">
              Curated Volumes Available Now
            </h2>
          </div>
          <Link
            to="/books"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6E2638] hover:text-[#172033] transition-colors"
          >
            Explore all books <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Books Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredBooks.map((book) => (
            <BookCard
              key={book._id}
              book={book}
              onBorrow={handleBorrow}
              onSelect={setSelectedBook}
            />
          ))}
        </div>
      </section>

      {/* 4. Literary Quote Section */}
      <section className="bg-[#172033] text-[#FFFDF9] py-16 px-4 text-center relative overflow-hidden">
        <div className="max-w-3xl mx-auto space-y-4 relative z-10">
          <BookOpen className="w-10 h-10 text-[#C9A227] mx-auto opacity-80" />
          <blockquote className="font-serif italic text-2xl sm:text-3xl text-[#FAF7F0] leading-snug">
            "Reading is an exercise in empathy; an exercise in walking in someone else’s shoes for a while."
          </blockquote>
          <p className="text-xs uppercase tracking-widest text-[#C9A227] font-bold">
            — Malorie Blackman
          </p>
        </div>
      </section>

      {/* Book Detail Modal */}
      <BookDetailModal
        book={selectedBook}
        isOpen={!!selectedBook}
        onClose={() => setSelectedBook(null)}
        onBorrow={handleBorrow}
      />
    </div>
  );
};

export default Home;
