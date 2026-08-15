import React, { useState, useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { speakText, stopSpeaking } from "../services/speech";

interface AudioButtonProps {
  text: string;
  lang?: "en-US" | "en-GB" | string;
  rate?: number;
  label?: string;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "subtle" | "ghost" | "yellow";
  className?: string;
}

export const AudioButton: React.FC<AudioButtonProps> = ({
  text,
  lang = "en-US",
  rate = 0.95,
  label,
  size = "md",
  variant = "subtle",
  className = "",
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) {
      stopSpeaking();
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    speakText(text, {
      lang: "en-US",
      rate,
      onStart: () => setIsPlaying(true),
      onEnd: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
  };

  const sizeClasses = {
    sm: "px-2 py-1 text-xs gap-1",
    md: "px-3 py-1.5 text-xs gap-1.5",
    lg: "px-4 py-2.5 text-sm gap-2",
  };

  const iconSizes = {
    sm: 14,
    md: 16,
    lg: 18,
  };

  const variantClasses = {
    primary:
      "bg-zinc-900 text-white hover:bg-black border-2 border-zinc-900 shadow-brutal font-black uppercase tracking-wider",
    yellow:
      "bg-yellow-300 text-zinc-950 hover:bg-yellow-400 border-2 border-zinc-900 shadow-brutal font-black uppercase tracking-wider",
    subtle:
      "bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 border-2 border-zinc-900 dark:border-zinc-700 font-bold",
    ghost:
      "text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-yellow-300 dark:hover:bg-zinc-700 border border-zinc-300 dark:border-zinc-700 font-bold rounded-lg",
  };

  return (
    <button
      id={`audio-btn-${text.slice(0, 10).replace(/[^a-zA-Z0-9]/g, "-").toLowerCase()}`}
      type="button"
      onClick={handlePlay}
      className={`inline-flex items-center justify-center rounded-xl transition-all duration-150 cursor-pointer focus:outline-none select-none ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      title={isPlaying ? "Click to stop audio" : "Listen / Replay spoken English"}
      aria-label={`Listen to ${text}`}
    >
      {isPlaying ? (
        <>
          <VolumeX size={iconSizes[size]} className="animate-pulse text-red-500" />
          <span className="inline-flex items-center gap-0.5 ml-0.5">
            <span className="w-1 h-2 bg-yellow-400 rounded-full animate-bounce" />
            <span className="w-1 h-3.5 bg-yellow-400 rounded-full animate-bounce [animation-delay:0.15s]" />
            <span className="w-1 h-2 bg-yellow-400 rounded-full animate-bounce [animation-delay:0.3s]" />
          </span>
          <span className="text-[11px] font-black">{label ? label : "Playing..."}</span>
        </>
      ) : (
        <>
          <Volume2 size={iconSizes[size]} />
          {label && <span>{label}</span>}
        </>
      )}
    </button>
  );
};

