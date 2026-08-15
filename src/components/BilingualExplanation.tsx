import React, { useState } from "react";
import { Check, Copy, BookOpen } from "lucide-react";

interface BilingualExplanationProps {
  englishText: string;
  title?: string;
  className?: string;
}

export const BilingualExplanation: React.FC<BilingualExplanationProps> = ({
  englishText,
  title,
  className = "",
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(englishText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      id={`explanation-card-${(title || "expl").slice(0, 12).toLowerCase().replace(/\s+/g, "-")}`}
      className={`rounded-2xl bg-zinc-50/90 dark:bg-zinc-900/80 border-2 border-zinc-900/20 dark:border-zinc-700 p-4 transition-all duration-200 shadow-xs ${className}`}
    >
      <div className="flex items-center justify-between gap-2 mb-2.5 pb-2 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-md bg-yellow-300 text-zinc-950 text-[10px] font-black border border-zinc-900">
            <BookOpen size={12} />
          </span>
          {title ? (
            <h4 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              {title}
            </h4>
          ) : (
            <span className="text-[11px] font-black uppercase tracking-wider text-zinc-500">
              Grammar Rule & Explanation
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 px-2 py-1 rounded-md hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          title="Copy explanation"
        >
          {copied ? (
            <>
              <Check size={12} className="text-emerald-600" />
              <span className="text-emerald-600">Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* English Section */}
      <div className="text-zinc-800 dark:text-zinc-200 text-xs sm:text-sm font-medium leading-relaxed whitespace-pre-line">
        {englishText}
      </div>
    </div>
  );
};

