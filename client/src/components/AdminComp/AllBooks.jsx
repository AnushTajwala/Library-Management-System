import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { getBooks, deleteBook } from "../../service/Auth Operations/BookOperations";
import EditBookModal from "../admin/EditBookModal";
import BookDetailModal from "../common/BookDetailModal";
import ConfirmationModal from "../common/ConfirmationModal";
import { TableSkeleton } from "../common/LoadingSkeleton";
import EmptyState from "../common/EmptyState";
import {
  Library,
  Search,
  PlusCircle,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
  Filter,
} from "lucide-react";
import toast from "react-hot-toast";

const AllBooks = () => {
  const { token } = useSelector((state) => state.user);
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [genreFilter, setGenreFilter] = useState("All");

  // Modals state
  const [editingBook, setEditingBook] = useState(null);
  const [viewingBook, setViewingBook] = useState(null);
  const [deletingBook, setDeletingBook] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    setIsLoading(true);
    const res = await getBooks();
    if (res?.data) {
      setBooks(res.data);
    }
    setIsLoading(false);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingBook) return;
    setIsDeleting(true);
    try {
      const res = await deleteBook(deletingBook._id, token);
      if (res?.success) {
        setDeletingBook(null);
        fetchInventory();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBookUpdated = () => {
    fetchInventory();
  };

  const filteredBooks = books.filter((book) => {
    const matchesQuery =
      searchQuery === "" ||
      book.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.isbn?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesGenre =
      genreFilter === "All" ||
      book.genre?.toLowerCase() === genreFilter.toLowerCase();

    return matchesQuery && matchesGenre;
  });

  const uniqueGenres = ["All", ...new Set(books.map((b) => b.genre).filter(Boolean))];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FFFDF9] border border-[#EFE9DC] p-5 rounded-2xl shadow-sm">
        <div>
          <h2 className="font-serif font-black text-2xl text-[#172033]">
            Book Inventory ({filteredBooks.length})
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Manage volume records, stock counts, active loan ratios, and catalogue metadata.
          </p>
        </div>

        <Link
          to="/admin/add-book"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-xs font-bold shadow-vintage transition-all shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-[#C9A227]" />
          Register New Book
        </Link>
      </div>

      {/* Filter & Search Controls */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl p-4 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by title, author, ISBN..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-xs text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#C9A227]/50"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <Filter className="w-4 h-4 text-[#64748B]" />
          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 rounded-lg border border-[#E5DEC9] bg-[#FAF7F0] text-xs font-semibold text-[#172033] focus:outline-none"
          >
            {uniqueGenres.map((g) => (
              <option key={g} value={g}>
                Genre: {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Modern Data Table */}
      <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : filteredBooks.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs modern-table">
              <thead className="bg-[#FAF7F0] border-b border-[#EFE9DC] text-[#172033]">
                <tr>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">Volume Details</th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">Genre</th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">ISBN</th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">Copies (Tot/Avail/Out)</th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B]">Status</th>
                  <th className="py-3.5 font-bold uppercase text-[#64748B] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DC]">
                {filteredBooks.map((book) => {
                  const availableCopies = Math.max(0, book.copies - (book.issued || 0));
                  const isAvailable = book.availability && availableCopies > 0;

                  return (
                    <tr key={book._id} className="hover:bg-[#FAF7F0] transition-colors">
                      {/* Cover & Title */}
                      <td className="py-3 flex items-center gap-3">
                        <div className="w-10 h-14 rounded-lg bg-[#F4EFE6] overflow-hidden shrink-0 border border-[#E5DEC9] shadow-sm">
                          <img
                            src={
                              book.bookImage ||
                              "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600"
                            }
                            alt={book.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src =
                                "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600";
                            }}
                          />
                        </div>
                        <div className="max-w-[200px]">
                          <div className="font-serif font-bold text-sm text-[#172033] truncate" title={book.title}>
                            {book.title}
                          </div>
                          <div className="text-[11px] text-[#64748B] truncate">
                            {book.author}
                          </div>
                        </div>
                      </td>

                      {/* Genre */}
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-[#C9A227]/15 text-[#917114] border border-[#C9A227]/30">
                          {book.genre || "General"}
                        </span>
                      </td>

                      {/* ISBN */}
                      <td className="py-3 font-mono text-[11px] text-[#64748B]">
                        {book.isbn || "—"}
                      </td>

                      {/* Copies Grid */}
                      <td className="py-3">
                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-[#172033] font-bold" title="Total Copies">{book.copies}</span>
                          <span className="text-[#64748B]">/</span>
                          <span className="text-[#2F6B4F] font-bold" title="Available Copies">{availableCopies}</span>
                          <span className="text-[#64748B]">/</span>
                          <span className="text-[#6E2638] font-bold" title="Issued Copies">{book.issued || 0}</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3">
                        {isAvailable ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F1F8F4] text-[#204B37] border border-[#DEEFE4]">
                            <CheckCircle2 className="w-3 h-3 text-[#2F6B4F]" />
                            In Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FDF2F4] text-[#991B1B] border border-[#F2ADB7]">
                            <XCircle className="w-3 h-3 text-[#991B1B]" />
                            Fully Issued
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingBook(book)}
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-[#EFE9DC] transition-colors"
                            title="View Synopsis"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingBook(book)}
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#6E2638] hover:bg-[#FDF2F4] transition-colors"
                            title="Edit Volume"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeletingBook(book)}
                            disabled={book.issued > 0}
                            className={`p-1.5 rounded-lg transition-colors ${
                              book.issued > 0
                                ? "text-[#CBD5E1] cursor-not-allowed"
                                : "text-[#64748B] hover:text-[#991B1B] hover:bg-[#FDF2F4]"
                            }`}
                            title={book.issued > 0 ? "Cannot delete while copies are issued" : "Delete Book"}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Library}
            title="No Books Found in Inventory"
            message="No books match the current query or filter. Add a new book to build your collection."
            actionText="Register New Volume"
            onAction={() => (window.location.href = "/admin/add-book")}
          />
        )}
      </div>

      {/* Edit Modal */}
      <EditBookModal
        isOpen={!!editingBook}
        onClose={() => setEditingBook(null)}
        book={editingBook}
        onBookUpdated={handleBookUpdated}
      />

      {/* View Details Modal */}
      <BookDetailModal
        book={viewingBook}
        isOpen={!!viewingBook}
        onClose={() => setViewingBook(null)}
        onBorrow={() => {}}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deletingBook}
        onClose={() => setDeletingBook(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Volume Record?"
        message={`Are you sure you want to permanently remove "${deletingBook?.title}" from the library inventory? This action cannot be undone.`}
        confirmText="Delete Book"
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default AllBooks;
