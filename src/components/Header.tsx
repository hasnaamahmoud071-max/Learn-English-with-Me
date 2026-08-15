import React from "react";
import {
  BookOpen,
  Sparkles,
  Mic,
  PenTool,
  HelpCircle,
  Award,
  BookMarked,
  Flame,
  Volume2,
  CheckCircle2,
  ChevronDown,
  GraduationCap
} from "lucide-react";
import { CEFRLevel, UserStats } from "../types";
import { CEFR_LEVELS_INFO } from "../data/curriculumData";
import { LevelBadge } from "./LevelBadge";

export type NavTab =
  | "grammar"
  | "vocabulary"
  | "speaking"
  | "writing"
  | "quiz"
  | "reading"
  | "level_test";

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  userStats: UserStats;
  onUpdateStats: (partial: Partial<UserStats>) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  userStats,
  onUpdateStats,
}) => {
  const [levelDropdownOpen, setLevelDropdownOpen] = React.useState(false);
  const levels: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1"];
  const currentInfo = CEFR_LEVELS_INFO[userStats.level];

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: "grammar", label: "Grammar Practice", icon: <BookOpen size={16} /> },
    { id: "vocabulary", label: "Vocabulary Builder", icon: <Sparkles size={16} /> },
    { id: "speaking", label: "Speaking Lab", icon: <Mic size={16} /> },
    { id: "writing", label: "Writing Studio", icon: <PenTool size={16} /> },
    { id: "quiz", label: "Quiz Generator", icon: <HelpCircle size={16} /> },
    { id: "reading", label: "Reading Practice", icon: <BookMarked size={16} /> },
    { id: "level_test", label: "Level Test", icon: <Award size={16} /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-zinc-900 border-b-2 border-zinc-900 dark:border-zinc-800 transition-colors shadow-xs">
      {/* Top Banner / Utility Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo & Brand: Learn English with Ms Hasnaa Mahmoud */}
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => onSelectTab("grammar")}
          >
            <div className="w-10 h-10 rounded-xl bg-yellow-300 border-2 border-zinc-900 flex items-center justify-center text-zinc-950 font-black shadow-brutal group-hover:translate-x-[-1px] group-hover:translate-y-[-1px] transition-transform shrink-0">
              <GraduationCap size={22} />
            </div>
            <div className="flex flex-col">
              <span className="text-sm sm:text-base md:text-lg font-black tracking-tight text-zinc-950 dark:text-white uppercase leading-tight">
                Learn English <span className="text-zinc-500 font-extrabold text-xs sm:text-sm">with</span>
              </span>
              <span className="text-xs sm:text-sm md:text-base font-black text-amber-600 dark:text-yellow-400 tracking-tight leading-tight">
                Ms Hasnaa Mahmoud
              </span>
            </div>
          </div>

          {/* Level Display & Status Bar */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Level Picker Dropdown */}
            <div className="relative">
              <button
                id="btn-select-cefr-level"
                type="button"
                onClick={() => setLevelDropdownOpen(!levelDropdownOpen)}
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl border-2 border-zinc-900 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700/80 transition-all cursor-pointer shadow-brutal hover:translate-x-[-1px] hover:translate-y-[-1px]"
              >
                <div className="text-right hidden sm:block">
                  <span className="text-[9px] font-black text-zinc-400 dark:text-zinc-400 uppercase tracking-widest block leading-none">
                    CEFR Level
                  </span>
                  <span className="text-xs sm:text-sm font-black italic tracking-tight text-zinc-900 dark:text-white block mt-0.5">
                    {userStats.level} • {currentInfo.name.toUpperCase()}
                  </span>
                </div>
                <div className="sm:hidden">
                  <LevelBadge level={userStats.level} size="sm" />
                </div>
                <ChevronDown size={14} className="text-zinc-900 dark:text-zinc-100" />
              </button>

              {levelDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setLevelDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl z-50 p-3 overflow-hidden animate-in fade-in zoom-in-95">
                    <div className="px-2 py-2 border-b-2 border-zinc-900 dark:border-zinc-800">
                      <span className="text-xs font-black text-zinc-950 dark:text-zinc-100 uppercase tracking-widest block">
                        Select Target CEFR Level
                      </span>
                      <p className="text-[11px] font-medium text-zinc-500 mt-0.5">
                        Grammar rules, vocabulary, voice prompts, and quizzes adapt immediately.
                      </p>
                    </div>

                    <div className="py-2 space-y-1.5">
                      {levels.map((lvl) => {
                        const info = CEFR_LEVELS_INFO[lvl];
                        const isSelected = userStats.level === lvl;
                        return (
                          <button
                            key={lvl}
                            onClick={() => {
                              onUpdateStats({ level: lvl });
                              setLevelDropdownOpen(false);
                            }}
                            className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition-all border-2 ${
                              isSelected
                                ? "bg-zinc-900 text-white border-zinc-900 shadow-xs"
                                : "bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-transparent hover:border-zinc-900 dark:hover:border-zinc-600"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <span className={`px-2 py-0.5 rounded text-[11px] font-black uppercase ${
                                isSelected ? "bg-yellow-300 text-zinc-950" : "bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-white"
                              }`}>
                                {lvl}
                              </span>
                              <div>
                                <span className="text-xs font-black uppercase block">
                                  {info.name}
                                </span>
                                <span className={`text-[11px] line-clamp-1 ${isSelected ? "text-zinc-300" : "text-zinc-500"}`}>
                                  {info.description}
                                </span>
                              </div>
                            </div>
                            {isSelected && (
                              <CheckCircle2 size={16} className="text-yellow-300 shrink-0 ml-2" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-2 border-t-2 border-zinc-900 dark:border-zinc-800 px-1">
                      <button
                        onClick={() => {
                          setLevelDropdownOpen(false);
                          onSelectTab("level_test");
                        }}
                        className="w-full py-2.5 text-center text-xs font-black uppercase tracking-widest text-zinc-900 dark:text-white bg-yellow-300 dark:bg-yellow-400 hover:bg-yellow-400 rounded-xl border-2 border-zinc-900 flex items-center justify-center gap-1.5 cursor-pointer shadow-brutal"
                      >
                        <Award size={15} />
                        <span>Take Level Test</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Accent Selector (US vs UK) */}
            <button
              id="btn-toggle-accent"
              type="button"
              onClick={() =>
                onUpdateStats({
                  accentPreference: userStats.accentPreference === "en-US" ? "en-GB" : "en-US",
                })
              }
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-zinc-900 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 cursor-pointer shadow-brutal"
              title={`Speech Accent: ${userStats.accentPreference === "en-US" ? "US English Accent" : "UK British Accent"}`}
            >
              <Volume2 size={14} className="text-zinc-900 dark:text-zinc-100" />
              <span>{userStats.accentPreference === "en-US" ? "US English" : "UK English"}</span>
            </button>

            {/* Streak & XP tracker */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs font-black uppercase text-zinc-950 dark:text-white bg-zinc-100 dark:bg-zinc-800 px-3 py-2 rounded-xl border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal">
                <Flame size={15} className="fill-orange-500 text-orange-500" />
                <span className="italic">{userStats.streak}D Streak</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-black uppercase text-zinc-950 bg-yellow-300 px-3 py-2 rounded-xl border-2 border-zinc-900 shadow-brutal">
                <Sparkles size={14} />
                <span>{userStats.xp} XP</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <nav className="flex items-center gap-2 overflow-x-auto py-3 scrollbar-none border-t-2 border-zinc-900/10 dark:border-zinc-800">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                onClick={() => onSelectTab(item.id)}
                className={`group flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer border-2 ${
                  isActive
                    ? "bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-950 dark:border-white shadow-brutal"
                    : "bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800 hover:border-zinc-900 dark:hover:border-zinc-600 hover:bg-zinc-50"
                }`}
              >
                <span className={isActive ? "text-yellow-300 dark:text-zinc-950" : "text-zinc-400 group-hover:text-zinc-900"}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
