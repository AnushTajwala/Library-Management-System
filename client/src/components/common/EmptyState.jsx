import React from "react";
import { BookOpen, Search, Inbox, AlertCircle, Sparkles } from "lucide-react";

const EmptyState = ({
  icon: Icon = BookOpen,
  title = "No Volumes Found",
  message = "Your library is waiting for its next story to be written.",
  actionText,
  onAction,
  quote = null,
}) => {
  return (
    <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-2xl p-10 text-center shadow-sm max-w-lg mx-auto my-8">
      <div className="w-16 h-16 rounded-full bg-[#FAF7F0] border border-[#E5DEC9] flex items-center justify-center mx-auto mb-4 text-[#C9A227] shadow-inner">
        <Icon className="w-8 h-8 stroke-[1.75]" />
      </div>

      <h3 className="font-serif font-bold text-2xl text-[#172033] mb-2">
        {title}
      </h3>

      <p className="text-sm text-[#64748B] leading-relaxed mb-6 max-w-sm mx-auto">
        {message}
      </p>

      {quote && (
        <div className="bg-[#FAF7F0] border-l-2 border-[#C9A227] p-3 mb-6 rounded-r-lg text-left text-xs italic font-serif text-[#64748B]">
          {quote}
        </div>
      )}

      {actionText && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 py-2.5 px-5 rounded-lg bg-[#172033] hover:bg-[#6E2638] text-[#FFFDF9] text-xs font-bold transition-all shadow-vintage"
        >
          <Sparkles className="w-4 h-4 text-[#C9A227]" />
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
