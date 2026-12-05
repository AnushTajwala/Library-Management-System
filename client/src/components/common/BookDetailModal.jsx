import React from "react";
import { X, BookOpen, CheckCircle, XCircle, Calendar, Hash, Tag, Layers, AlertCircle } from "lucide-react";

const BookDetailModal = ({ book, isOpen, onClose, onBorrow, isBorrowing = false }) => {
  if (!isOpen || !book) return null;

  const isAvailable = book.availability && book.copies > (book.issued || 0);
  const availableCopies = Math.max(0, book.copies - (book.issued || 0));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#172033]/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div
        className="relative bg-[#FFFDF9] border border-[#E5DEC9] rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Close */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EFE9DC] bg-[#FAF7F0]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#C9A227]" />
            <span className="font-serif font-bold text-lg text-[#172033]">
              Book Details & Availability
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-[#EFE9DC] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Left Column: Book Cover */}
          <div className="sm:col-span-1">
            <div className="aspect-[3/4] rounded-xl overflow-hidden shadow-vintage bg-[#F4EFE6] border border-[#E5DEC9]">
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

            {/* Availability Badge */}
            <div className="mt-3 text-center">
              {isAvailable ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#2F6B4F]/15 text-[#204B37] border border-[#2F6B4F]/30 w-full justify-center">
                  <CheckCircle className="w-4 h-4 text-[#2F6B4F]" />
                  {availableCopies} {availableCopies === 1 ? "Copy" : "Copies"} Ready
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#991B1B]/15 text-[#991B1B] border border-[#991B1B]/30 w-full justify-center">
                  <XCircle className="w-4 h-4 text-[#991B1B]" />
                  All Copies Borrowed
                </span>
              )}
            </div>
          </div>

          {/* Right Column: Book Details */}
          <div className="sm:col-span-2 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                {book.genre && (
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-[#C9A227]/15 text-[#8C6618] border border-[#C9A227]/30">
                    {book.genre}
                  </span>
                )}
                {book.isbn && (
                  <span className="text-xs font-mono text-[#64748B]">
                    ISBN: {book.isbn}
                  </span>
                )}
              </div>

              <h2 className="font-serif font-black text-2xl text-[#172033] leading-snug">
                {book.title}
              </h2>
              <p className="text-sm font-semibold text-[#6E2638] mt-0.5">
                by {book.author}
              </p>

              {/* Description */}
              <div className="mt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-1">
                  Synopsis
                </h4>
                <p className="text-sm text-[#1E293B] leading-relaxed bg-[#FAF7F0] p-3 rounded-lg border border-[#EFE9DC] max-h-36 overflow-y-auto">
                  {book.description || "No synopsis available for this volume."}
                </p>
              </div>

              {/* Inventory Stats Pill */}
              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div className="p-2 rounded-lg bg-[#F8F5EE] border border-[#EFE9DC]">
                  <div className="text-[10px] uppercase font-bold text-[#64748B]">Total</div>
                  <div className="text-sm font-bold text-[#172033]">{book.copies}</div>
                </div>
                <div className="p-2 rounded-lg bg-[#F8F5EE] border border-[#EFE9DC]">
                  <div className="text-[10px] uppercase font-bold text-[#64748B]">Available</div>
                  <div className="text-sm font-bold text-[#2F6B4F]">{availableCopies}</div>
                </div>
                <div className="p-2 rounded-lg bg-[#F8F5EE] border border-[#EFE9DC]">
                  <div className="text-[10px] uppercase font-bold text-[#64748B]">Issued</div>
                  <div className="text-sm font-bold text-[#6E2638]">{book.issued || 0}</div>
                </div>
              </div>
            </div>

            {/* Lending Guidelines note */}
            <div className="flex items-start gap-2 text-xs text-[#64748B] bg-[#FCF9EE] p-2.5 rounded-lg border border-[#E4CA77]/40">
              <AlertCircle className="w-4 h-4 text-[#C9A227] shrink-0 mt-0.5" />
              <span>Standard 14-day borrowing cycle applies. Late returns accrue ₹100/day fine.</span>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-lg border border-[#E5DEC9] text-sm font-semibold text-[#1E293B] hover:bg-[#F8F5EE] transition-colors"
              >
                Cancel
              </button>
              {isAvailable ? (
                <button
                  type="button"
                  onClick={() => {
                    onBorrow(book._id);
                    onClose();
                  }}
                  disabled={isBorrowing}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-sm font-bold shadow-vintage transition-all flex items-center justify-center gap-2"
                >
                  <BookOpen className="w-4 h-4" />
                  Borrow Book Now
                </button>
              ) : (
                <button
                  disabled
                  className="flex-1 py-2.5 px-4 rounded-lg bg-[#EFE9DC] text-[#64748B] text-sm font-bold cursor-not-allowed text-center"
                >
                  Currently Out of Stock
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetailModal;
