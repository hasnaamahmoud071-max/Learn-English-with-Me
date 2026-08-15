import React, { useState, useEffect } from "react";
import { Header, NavTab } from "./components/Header";
import { GrammarPractice } from "./components/GrammarPractice";
import { VocabularyBuilder } from "./components/VocabularyBuilder";
import { SpeakingPractice } from "./components/SpeakingPractice";
import { WritingCorrection } from "./components/WritingCorrection";
import { QuizGenerator } from "./components/QuizGenerator";
import { LevelTest } from "./components/LevelTest";
import { ReadingStories } from "./components/ReadingStories";
import { CEFRLevel, UserStats } from "./types";
import { CEFR_LEVELS_INFO } from "./data/curriculumData";
import { LevelBadge } from "./components/LevelBadge";
import {
  BookOpen,
  Sparkles,
  Mic,
  PenTool,
  Award,
  HelpCircle,
  BookMarked,
  Flame,
  Volume2,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Sparkle
} from "lucide-react";

const STORAGE_KEY = "ms_hasnaa_english_user_stats_v2";

const DEFAULT_STATS: UserStats = {
  level: "B1",
  streak: 3,
  xp: 180,
  completedLessons: ["gram-a1-1", "gram-a2-1"],
  savedWords: ["vocab-b1-1"],
  accentPreference: "en-US",
};

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("grammar");
  const [stats, setStats] = useState<UserStats>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_STATS, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn("Could not load stored stats", e);
    }
    return DEFAULT_STATS;
  });

  // Save to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (e) {
      console.warn("Could not save stats", e);
    }
  }, [stats]);

  const handleUpdateStats = (partial: Partial<UserStats>) => {
    setStats((prev) => ({ ...prev, ...partial }));
  };

  const handleAddXp = (amount: number) => {
    setStats((prev) => ({ ...prev, xp: prev.xp + amount }));
  };

  const handleSaveWord = (wordId: string) => {
    setStats((prev) => {
      const exists = prev.savedWords.includes(wordId);
      const nextSaved = exists
        ? prev.savedWords.filter((id) => id !== wordId)
        : [...prev.savedWords, wordId];
      return { ...prev, savedWords: nextSaved };
    });
  };

  const currentInfo = CEFR_LEVELS_INFO[stats.level];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors">
      {/* Global Application Header */}
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        userStats={stats}
        onUpdateStats={handleUpdateStats}
      />

      {/* Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 text-zinc-950 border-b-2 border-zinc-900 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-950 text-yellow-300 text-xs font-black uppercase tracking-wider border border-zinc-900 shadow-xs">
              <Sparkles size={13} />
              <span>Personalized Learning Experience</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight text-zinc-950">
              WELCOME TO LEARN ENGLISH WITH MS HASNAA MAHMOUD!
            </h2>
            <p className="text-xs sm:text-sm font-bold text-zinc-800 max-w-3xl">
              Master English from Level A1 to C1 with adaptive grammar drills, vocabulary mastery, real-time speaking practice, writing feedback, and dynamic quizzes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab("level_test")}
              className="px-4 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-900 text-white text-xs font-black uppercase tracking-wider border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Award size={15} className="text-yellow-300" />
              <span>Test Your Level</span>
            </button>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/80 border-2 border-zinc-900 text-xs font-black">
              <span>Current Target:</span>
              <LevelBadge level={stats.level} size="sm" />
              <span className="uppercase text-[11px] text-zinc-700">{currentInfo.name}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content View with Dynamic Tabs */}
      <main className="flex-1 pb-16">
        {activeTab === "grammar" && (
          <GrammarPractice userStats={stats} onAddXp={handleAddXp} />
        )}

        {activeTab === "vocabulary" && (
          <VocabularyBuilder
            userStats={stats}
            onAddXp={handleAddXp}
            onSaveWord={handleSaveWord}
          />
        )}

        {activeTab === "speaking" && (
          <SpeakingPractice userStats={stats} onAddXp={handleAddXp} />
        )}

        {activeTab === "writing" && (
          <WritingCorrection userStats={stats} onAddXp={handleAddXp} />
        )}

        {activeTab === "quiz" && (
          <QuizGenerator userStats={stats} onAddXp={handleAddXp} />
        )}

        {activeTab === "reading" && (
          <ReadingStories userStats={stats} onAddXp={handleAddXp} />
        )}

        {activeTab === "level_test" && (
          <LevelTest
            userStats={stats}
            onSetLevel={(lvl) => handleUpdateStats({ level: lvl })}
            onAddXp={handleAddXp}
            onGoToTab={setActiveTab}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t-2 border-zinc-900 dark:border-zinc-800 bg-white dark:bg-zinc-900 py-6 px-4 sm:px-6 lg:px-8 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-600 dark:text-zinc-400">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 font-black uppercase text-zinc-900 dark:text-zinc-100">
              <span className="text-[10px] text-zinc-400 tracking-widest">Active Level:</span>
              <LevelBadge level={stats.level} size="sm" />
              <span className="italic">{currentInfo.name}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold">
            <button
              onClick={() => setActiveTab("level_test")}
              className="hover:text-zinc-900 dark:hover:text-white cursor-pointer flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-zinc-900 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 shadow-xs"
            >
              <Award size={13} />
              <span className="font-black uppercase tracking-wider">Placement Test</span>
            </button>

            <span className="text-zinc-500 dark:text-zinc-400 font-extrabold uppercase tracking-wider text-[11px]">
              Learn English with Ms Hasnaa Mahmoud • CEFR A1–C1 Complete Learning Assistant
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
