import React from "react";

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  colorScheme = "navy", // "navy" | "gold" | "burgundy" | "forest" | "amber"
}) => {
  const colorStyles = {
    navy: {
      bg: "bg-[#172033]/5",
      iconBg: "bg-[#172033]",
      iconColor: "text-[#FFFDF9]",
      borderColor: "border-[#172033]/15",
      accent: "text-[#172033]",
    },
    gold: {
      bg: "bg-[#C9A227]/10",
      iconBg: "bg-[#C9A227]",
      iconColor: "text-[#172033]",
      borderColor: "border-[#C9A227]/30",
      accent: "text-[#917114]",
    },
    burgundy: {
      bg: "bg-[#6E2638]/5",
      iconBg: "bg-[#6E2638]",
      iconColor: "text-[#FFFDF9]",
      borderColor: "border-[#6E2638]/20",
      accent: "text-[#6E2638]",
    },
    forest: {
      bg: "bg-[#2F6B4F]/10",
      iconBg: "bg-[#2F6B4F]",
      iconColor: "text-[#FFFDF9]",
      borderColor: "border-[#2F6B4F]/25",
      accent: "text-[#204B37]",
    },
    amber: {
      bg: "bg-[#D97706]/10",
      iconBg: "bg-[#D97706]",
      iconColor: "text-[#FFFDF9]",
      borderColor: "border-[#D97706]/25",
      accent: "text-[#B45309]",
    },
  };

  const scheme = colorStyles[colorScheme] || colorStyles.navy;

  return (
    <div className="bg-[#FFFDF9] border border-[#EFE9DC] rounded-xl p-5 shadow-sm hover:shadow-vintage transition-all">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
          {title}
        </span>
        {Icon && (
          <div className={`w-10 h-10 rounded-lg ${scheme.iconBg} ${scheme.iconColor} flex items-center justify-center shadow-sm`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="font-serif font-black text-3xl text-[#172033] tracking-tight">
          {value}
        </div>
        {subtitle && (
          <p className="text-xs font-medium text-[#64748B] mt-1">
            {subtitle}
          </p>
        )}
        {trend && (
          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold">
            <span className={scheme.accent}>{trend}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
