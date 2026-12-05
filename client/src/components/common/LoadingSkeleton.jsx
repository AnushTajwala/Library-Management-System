import React from "react";

export const BookCardSkeleton = () => {
  return (
    <div className="vintage-card rounded-xl overflow-hidden flex flex-col h-full bg-[#FFFDF9] border border-[#EFE9DC] animate-pulse">
      <div className="aspect-[3/4] w-full bg-[#EFE9DC]" />
      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <div className="h-5 bg-[#EFE9DC] rounded-md w-3/4" />
          <div className="h-3.5 bg-[#EFE9DC] rounded-md w-1/2" />
          <div className="h-3 bg-[#EFE9DC] rounded-md w-full" />
        </div>
        <div className="pt-2 border-t border-[#EFE9DC] flex gap-2">
          <div className="h-8 bg-[#EFE9DC] rounded-lg flex-1" />
          <div className="h-8 bg-[#EFE9DC] rounded-lg w-8" />
        </div>
      </div>
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, cols = 5 }) => {
  return (
    <div className="w-full bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl overflow-hidden shadow-sm animate-pulse">
      <div className="h-12 bg-[#FAF7F0] border-b border-[#EFE9DC] px-4 flex items-center gap-4">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-4 bg-[#EFE9DC] rounded flex-1" />
        ))}
      </div>
      <div className="divide-y divide-[#EFE9DC]">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="h-16 px-4 flex items-center gap-4">
            {Array.from({ length: cols }).map((_, c) => (
              <div key={c} className="h-4 bg-[#EFE9DC] rounded flex-1" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const StatCardSkeleton = () => {
  return (
    <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl p-5 shadow-sm animate-pulse">
      <div className="flex justify-between items-center">
        <div className="h-3.5 bg-[#EFE9DC] rounded w-24" />
        <div className="w-10 h-10 rounded-lg bg-[#EFE9DC]" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-8 bg-[#EFE9DC] rounded w-16" />
        <div className="h-3 bg-[#EFE9DC] rounded w-32" />
      </div>
    </div>
  );
};
