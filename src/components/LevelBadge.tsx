import React from "react";
import { CEFRLevel } from "../types";
import { CEFR_LEVELS_INFO } from "../data/curriculumData";

interface LevelBadgeProps {
  level: CEFRLevel;
  size?: "sm" | "md" | "lg";
  showName?: boolean;
  className?: string;
}

export const LevelBadge: React.FC<LevelBadgeProps> = ({
  level,
  size = "md",
  showName = false,
  className = "",
}) => {
  const info = CEFR_LEVELS_INFO[level] || CEFR_LEVELS_INFO["B1"];

  const sizeClasses = {
    sm: "px-2 py-0.5 text-[10px] font-black uppercase tracking-wider",
    md: "px-2.5 py-1 text-xs font-black uppercase tracking-wider",
    lg: "px-3.5 py-1.5 text-sm font-black uppercase tracking-widest",
  };

  const levelColorMap: Record<CEFRLevel, string> = {
    A1: "bg-emerald-100 text-emerald-950 border-emerald-500 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-700",
    A2: "bg-teal-100 text-teal-950 border-teal-500 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-700",
    B1: "bg-blue-100 text-blue-950 border-blue-500 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-700",
    B2: "bg-indigo-100 text-indigo-950 border-indigo-500 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-700",
    C1: "bg-amber-300 text-zinc-950 border-zinc-900 dark:bg-amber-400 dark:text-zinc-950 dark:border-zinc-900",
  };

  return (
    <span
      id={`badge-cefr-${level.toLowerCase()}`}
      className={`inline-flex items-center gap-1.5 rounded-lg border-2 shadow-xs transition-colors duration-150 ${levelColorMap[level] || info.badgeColor} ${sizeClasses[size]} ${className}`}
      title={`${info.name} - ${info.description}`}
    >
      <span className="font-black">{level}</span>
      {showName && (
        <span className="font-bold opacity-90 border-l-2 border-current/30 pl-1.5 text-[11px]">
          {info.name}
        </span>
      )}
    </span>
  );
};

