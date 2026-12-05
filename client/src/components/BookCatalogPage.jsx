import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { getBooks, borrowBook } from "../service/Auth Operations/BookOperations";
import BookCard from "./common/BookCard";
import BookDetailModal from "./common/BookDetailModal";
import { BookCardSkeleton } from "./common/LoadingSkeleton";
import EmptyState from "./common/EmptyState";
import {
  Search,
  Filter,
  ArrowUpDown,
  BookOpen,
  CheckCircle2,
  X,
  Sparkles,
  SlidersHorizontal,
} from "lucide-react";
import toast from "react-hot-toast";

const GENRES = [
  "All",
  "Fiction",
  "Non-Fiction",
  "Technology",
  "Science",
  "History",
  "Philosophy",
  "Literature",
];

const BookCatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.user);

  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState(null);
  const [isBorrowing, setIsBorrowing] = useState(false);

  // Filter States
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [selectedGenre, setSelectedGenre] = useState(searchParams.get("genre") || "All");
  const [availabilityFilter, setAvailabilityFilter] = useState("all"); // "all" | "available"
  const [sortBy, setSortBy] = useState("newest"); // "newest" | "title_asc" | "author_asc" | "available"

  useEffect(() => {
    fetchBooks();
  }, [searchParams, selectedGenre, availabilityFilter, sortBy]);

  const fetchBooks = async () => {
    setIsLoading(true);
    const params = {};
    const q = searchParams.get("q") || searchQuery;
    if (q && q.trim()) params.q = q.trim();
    if (selectedGenre && selectedGenre !== "All") params.genre = selectedGenre;
    if (availabilityFilter === "available") params.availability = true;
    if (sortBy) params.sort = sortBy;

    const res = await getBooks(params);
    if (res?.data) {
      setBooks(res.data);
    }
    setIsLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (searchQuery.trim()) {
      newParams.set("q", searchQuery.trim());
    } else {
      newParams.delete("q");
    }
    setSearchParams(newParams);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedGenre("All");
    setAvailabilityFilter("all");
    setSortBy("newest");
    setSearchParams({});
  };

  const handleBorrow = async (bookId) => {
    if (!user) {
      toast.error("Please sign in to borrow books");
      navigate("/login");
      return;
    }
    setIsBorrowing(true);
    try {
      await borrowBook(bookId, user._id, token);
      fetchBooks();
    } catch (err) {
      console.error(err);
    } finally {
      setIsBorrowing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F5EE] py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      {/* Header Banner */}
      <div className="mb-8 border-b border-[#E5DEC9] pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6E2638] mb-1">
              <BookOpen className="w-3.5 h-3.5" />
              General Circulation
            </div>
            <h1 className="font-serif font-black text-3xl sm:text-4xl text-[#172033] tracking-tight">
              Explore the Book Collection
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              Search by title, author, or ISBN. Borrow volumes directly to your personal archive.
            </p>
          </div>
          <div className="text-xs font-semibold text-[#172033] px-3 py-1.5 rounded-lg bg-[#FAF7F0] border border-[#E5DEC9] shrink-0">
            Total Available: <strong>{books.length}</strong> {books.length === 1 ? "volume" : "volumes"}
          </div>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl p-5 shadow-sm mb-8 space-y-4">
        {/* Search Bar + Sort Row */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <form onSubmit={handleSearch} className="flex-1 w-full relative">
            <Search className="w-5 h-5 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by book title, author, genre, ISBN..."
              className="w-full pl-11 pr-24 py-2.5 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] text-sm text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50 focus:border-[#C9A227]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  const p = new URLSearchParams(searchParams);
                  p.delete("q");
                  setSearchParams(p);
                }}
                className="absolute right-14 top-1/2 -translate-y-1/2 text-xs text-[#64748B] hover:text-[#172033]"
              >
                Clear
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-[#172033] text-[#FFFDF9] text-xs font-bold hover:bg-[#6E2638] transition-colors"
            >
              Search
            </button>
          </form>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <ArrowUpDown className="w-4 h-4 text-[#64748B] hidden sm:block" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl border border-[#E5DEC9] bg-[#FAF7F0] text-xs font-bold text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="title_asc">Sort: Title (A-Z)</option>
              <option value="author_asc">Sort: Author (A-Z)</option>
              <option value="available">Sort: High Availability</option>
            </select>
          </div>
        </div>

        {/* Genre Pills & Stock Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EFE9DC]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-[#64748B] mr-1 hidden sm:inline">
              Genre:
            </span>
            {GENRES.map((genre) => (
              <button
                key={genre}
                onClick={() => setSelectedGenre(genre)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  selectedGenre === genre
                    ? "bg-[#172033] text-[#FFFDF9] shadow-sm"
                    : "bg-[#FAF7F0] text-[#64748B] hover:bg-[#EFE9DC] hover:text-[#172033]"
                }`}
              >
                {genre}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setAvailabilityFilter(
                  availabilityFilter === "available" ? "all" : "available"
                )
              }
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                availabilityFilter === "available"
                  ? "bg-[#2F6B4F] text-[#FFFDF9] border-[#2F6B4F]"
                  : "bg-[#FAF7F0] text-[#64748B] border-[#E5DEC9] hover:text-[#172033]"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              In Stock Only
            </button>

            {(searchQuery || selectedGenre !== "All" || availabilityFilter !== "all") && (
              <button
                onClick={handleClearFilters}
                className="text-xs font-bold text-[#991B1B] hover:underline px-2 py-1"
              >
                Reset All
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Book Grid / Loading Skeletons / Empty State */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <BookCardSkeleton key={i} />
          ))}
        </div>
      ) : books.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {books.map((book) => (
            <BookCard
              key={book._id}
              book={book}
              onBorrow={handleBorrow}
              onSelect={setSelectedBook}
              isBorrowing={isBorrowing}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="No Books Match Your Criteria"
          message="Try adjusting your keywords, expanding your genre filter, or resetting search options."
          actionText="Reset All Filters"
          onAction={handleClearFilters}
          quote='"There is no friend as loyal as a book." — Ernest Hemingway'
        />
      )}

      {/* Book Detail Modal */}
      <BookDetailModal
        book={selectedBook}
        isOpen={!!selectedBook}
        onClose={() => setSelectedBook(null)}
        onBorrow={handleBorrow}
        isBorrowing={isBorrowing}
      />
    </div>
  );
};

export default BookCatalogPage;
