import React from "react";
import { BookOpen, CheckCircle, XCircle, Info, Sparkles } from "lucide-react";

const BookCard = ({ book, onBorrow, onSelect, isBorrowing = false }) => {
  const isAvailable = book.availability && book.copies > (book.issued || 0);
  const availableCopies = Math.max(0, book.copies - (book.issued || 0));

  return (
    <div className="group vintage-card rounded-xl overflow-hidden flex flex-col h-full bg-[#FFFDF9] border border-[#EFE9DC]">
      {/* Book Cover Container */}
      <div className="relative aspect-[3/4] w-full bg-[#F4EFE6] overflow-hidden">
        <img
          src={
            book.bookImage ||
            "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600"
          }
          alt={book.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.target.src =
              "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600";
          }}
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#172033]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <button
            onClick={() => onSelect(book)}
            className="w-full py-2 px-3 rounded-lg bg-[#FFFDF9]/95 text-[#172033] text-xs font-bold flex items-center justify-center gap-1.5 shadow-md hover:bg-[#C9A227] hover:text-[#172033] transition-colors"
          >
            <Info className="w-3.5 h-3.5" />
            Quick Overview
          </button>
        </div>

        {/* Status Badge */}
        <div className="absolute top-3 right-3">
          {isAvailable ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#2F6B4F]/90 text-[#FFFDF9] shadow-sm backdrop-blur-sm">
              <CheckCircle className="w-3 h-3" />
              {availableCopies} {availableCopies === 1 ? "Copy" : "Copies"}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#991B1B]/90 text-[#FFFDF9] shadow-sm backdrop-blur-sm">
              <XCircle className="w-3 h-3" />
              Borrowed
            </span>
          )}
        </div>

        {/* Genre Pill */}
        {book.genre && (
          <div className="absolute top-3 left-3">
            <span className="inline-block px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wide uppercase bg-[#172033]/85 text-[#C9A227] backdrop-blur-sm border border-[#C9A227]/30">
              {book.genre}
            </span>
          </div>
        )}
      </div>

      {/* Book Metadata & Actions */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <h3
            onClick={() => onSelect(book)}
            className="font-serif font-bold text-base text-[#172033] line-clamp-1 group-hover:text-[#6E2638] cursor-pointer transition-colors"
            title={book.title}
          >
            {book.title}
          </h3>
          <p className="text-xs font-medium text-[#64748B] mt-0.5 line-clamp-1">
            by <span className="text-[#1E293B] font-semibold">{book.author}</span>
          </p>

          {book.description && (
            <p className="text-[12px] text-[#64748B] mt-2 line-clamp-2 leading-relaxed">
              {book.description}
            </p>
          )}
        </div>

        {/* Bottom CTA Row */}
        <div className="pt-2 border-t border-[#EFE9DC] flex items-center gap-2">
          {isAvailable ? (
            <button
              onClick={() => onBorrow(book._id)}
              disabled={isBorrowing}
              className="flex-1 py-2 px-3 rounded-lg bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Borrow Book
            </button>
          ) : (
            <button
              disabled
              className="flex-1 py-2 px-3 rounded-lg bg-[#EFE9DC] text-[#64748B] text-xs font-bold cursor-not-allowed text-center"
            >
              Unavailable
            </button>
          )}

          <button
            onClick={() => onSelect(book)}
            className="p-2 rounded-lg border border-[#E5DEC9] text-[#64748B] hover:text-[#172033] hover:bg-[#F8F5EE] transition-colors"
            title="Book details"
            aria-label="Book details"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookCard;
