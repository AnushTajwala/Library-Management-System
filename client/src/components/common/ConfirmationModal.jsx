import React from "react";
import { AlertTriangle, HelpCircle, Check, X } from "lucide-react";

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  type = "primary", // "danger" | "primary" | "warning"
  isLoading = false,
  children = null,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#172033]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div
        className="relative bg-[#FFFDF9] border border-[#E5DEC9] rounded-2xl shadow-2xl max-w-md w-full p-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon */}
        <div className="mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4 shadow-sm">
          {type === "danger" ? (
            <div className="w-12 h-12 rounded-full bg-[#FDF2F4] text-[#991B1B] flex items-center justify-center border border-[#F2ADB7]">
              <AlertTriangle className="w-6 h-6" />
            </div>
          ) : type === "warning" ? (
            <div className="w-12 h-12 rounded-full bg-[#FCF9EE] text-[#C9A227] flex items-center justify-center border border-[#E4CA77]">
              <HelpCircle className="w-6 h-6" />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-full bg-[#F2F5FA] text-[#172033] flex items-center justify-center border border-[#C5D3E7]">
              <HelpCircle className="w-6 h-6" />
            </div>
          )}
        </div>

        {/* Title & Message */}
        <h3 className="font-serif font-bold text-xl text-[#172033] mb-2">
          {title}
        </h3>
        <p className="text-sm text-[#64748B] leading-relaxed mb-5">
          {message}
        </p>

        {children && <div className="mb-6 text-left">{children}</div>}

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 py-2.5 px-4 rounded-lg border border-[#E5DEC9] text-sm font-semibold text-[#1E293B] hover:bg-[#F8F5EE] transition-colors"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-bold text-[#FFFDF9] transition-all shadow-sm flex items-center justify-center gap-2 ${
              type === "danger"
                ? "bg-[#991B1B] hover:bg-[#7F1D1D]"
                : type === "warning"
                ? "bg-[#C9A227] hover:bg-[#B0871C] text-[#172033]"
                : "bg-[#172033] hover:bg-[#2B4571]"
            } disabled:opacity-50`}
          >
            {isLoading ? "Processing..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
