import React, { useState } from "react";
import {
  BookOpen,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Send,
  Loader2,
  Lightbulb,
  ArrowRight,
  HelpCircle,
  Check,
  RotateCcw,
  Search
} from "lucide-react";
import { CEFRLevel, GrammarLesson, GrammarExercise, UserStats } from "../types";
import { GRAMMAR_LESSONS, CEFR_LEVELS_INFO } from "../data/curriculumData";
import { LevelBadge } from "./LevelBadge";
import { AudioButton } from "./AudioButton";
import { BilingualExplanation } from "./BilingualExplanation";
import { explainGrammar } from "../services/api";
import confetti from "canvas-confetti";

interface GrammarPracticeProps {
  userStats: UserStats;
  onAddXp: (amount: number) => void;
}

export const GrammarPractice: React.FC<GrammarPracticeProps> = ({
  userStats,
  onAddXp,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel>(userStats.level);
  const [activeLessonId, setActiveLessonId] = useState<string>(
    GRAMMAR_LESSONS.find((l) => l.level === userStats.level)?.id || GRAMMAR_LESSONS[0].id
  );

  // Exercise states: lessonId -> { exerciseId -> chosenAnswer }
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [submittedExercises, setSubmittedExercises] = useState<Record<string, boolean>>({});
  const [awardedExercises, setAwardedExercises] = useState<Set<string>>(new Set());

  // AI Sentence / Rule Analyzer State
  const [activeMode, setActiveMode] = useState<"lessons" | "ai_analyzer">("lessons");
  const [analyzerInput, setAnalyzerInput] = useState("");
  const [analyzerType, setAnalyzerType] = useState<"sentence" | "rule">("sentence");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any>(null);
  const [analyzerError, setAnalyzerError] = useState<string | null>(null);

  // Lessons filtered by level
  const filteredLessons = GRAMMAR_LESSONS.filter((l) => l.level === selectedLevel);
  const activeLesson =
    GRAMMAR_LESSONS.find((l) => l.id === activeLessonId) || filteredLessons[0] || GRAMMAR_LESSONS[0];

  const handleSelectOption = (exerciseId: string, option: string) => {
    if (submittedExercises[exerciseId]) return;
    setUserAnswers((prev) => ({ ...prev, [exerciseId]: option }));
  };

  const handleFillBlankChange = (exerciseId: string, val: string) => {
    if (submittedExercises[exerciseId]) return;
    setUserAnswers((prev) => ({ ...prev, [exerciseId]: val }));
  };

  const handleSubmitExercise = (exercise: GrammarExercise) => {
    const answer = (userAnswers[exercise.id] || "").trim().toLowerCase();
    const correct = exercise.correctAnswer.trim().toLowerCase();
    const isCorrect = answer === correct;

    setSubmittedExercises((prev) => ({ ...prev, [exercise.id]: true }));
    if (isCorrect && !awardedExercises.has(exercise.id)) {
      setAwardedExercises((prev) => new Set(prev).add(exercise.id));
      onAddXp(15);
      confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 } });
    }
  };

  const handleResetExercise = (exerciseId: string) => {
    setUserAnswers((prev) => {
      const next = { ...prev };
      delete next[exerciseId];
      return next;
    });
    setSubmittedExercises((prev) => {
      const next = { ...prev };
      delete next[exerciseId];
      return next;
    });
  };

  const handleRunAiAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!analyzerInput.trim()) return;

    setIsAnalyzing(true);
    setAnalyzerError(null);
    setAiAnalysisResult(null);

    try {
      const res = await explainGrammar({
        sentence: analyzerType === "sentence" ? analyzerInput.trim() : undefined,
        ruleQuery: analyzerType === "rule" ? analyzerInput.trim() : undefined,
        level: selectedLevel,
      });
      setAiAnalysisResult(res);
      onAddXp(10);
    } catch (err: any) {
      setAnalyzerError(err.message || "Failed to analyze grammar. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Bold Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b-2 border-zinc-900 dark:border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-yellow-300 text-zinc-950 font-black text-[10px] uppercase tracking-widest px-2.5 py-0.5 border-2 border-zinc-900">
              Grammar Practice
            </span>
            <LevelBadge level={selectedLevel} size="sm" />
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tighter leading-none uppercase text-zinc-950 dark:text-white">
            Grammar<br className="hidden sm:inline" /> Mastery
          </h1>
        </div>

        {/* Mode Selector */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveMode("lessons")}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
              activeMode === "lessons"
                ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900"
            }`}
          >
            Structured Lessons
          </button>
          <button
            type="button"
            onClick={() => setActiveMode("ai_analyzer")}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
              activeMode === "ai_analyzer"
                ? "bg-yellow-300 text-zinc-950 border-zinc-900 shadow-brutal"
                : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900"
            }`}
          >
            <Sparkles size={14} className="text-zinc-950" />
            <span>AI Mistake Analyzer</span>
          </button>
        </div>
      </div>

      {/* Level Filter Bar */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
        <span className="text-xs font-black uppercase text-zinc-400 tracking-widest mr-1">
          Select Level:
        </span>
        {(["A1", "A2", "B1", "B2", "C1"] as CEFRLevel[]).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => {
              setSelectedLevel(lvl);
              const firstLesson = GRAMMAR_LESSONS.find((l) => l.level === lvl);
              if (firstLesson) setActiveLessonId(firstLesson.id);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
              selectedLevel === lvl
                ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900"
            }`}
          >
            <span>{lvl}</span>
            <span className="text-[10px] opacity-70 font-normal">
              {CEFR_LEVELS_INFO[lvl].name}
            </span>
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      {activeMode === "lessons" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Lessons Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 shadow-brutal-xl space-y-4 relative">
              <div className="absolute -top-3.5 -left-3 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 px-3 py-0.5 font-black text-xs uppercase border-2 border-zinc-900 dark:border-white">
                {selectedLevel} Curriculum
              </div>

              <div className="flex items-center justify-between pt-2 pb-2 border-b-2 border-zinc-900/10 dark:border-zinc-800">
                <span className="text-xs font-black uppercase tracking-widest text-zinc-400">
                  {filteredLessons.length} Modules Available
                </span>
                <span className="text-xs font-black text-zinc-900 dark:text-yellow-400 uppercase">
                  Level Lessons
                </span>
              </div>

              <div className="space-y-2.5">
                {filteredLessons.map((lesson) => {
                  const isCurrent = lesson.id === activeLesson.id;
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => setActiveLessonId(lesson.id)}
                      className={`w-full text-left p-4 rounded-2xl transition-all border-2 cursor-pointer ${
                        isCurrent
                          ? "bg-yellow-300 text-zinc-950 border-zinc-900 shadow-brutal font-bold"
                          : "bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-700 hover:border-zinc-900"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded border ${
                          isCurrent ? "bg-zinc-900 text-white border-zinc-900" : "bg-zinc-200 dark:bg-zinc-700 border-transparent text-zinc-700 dark:text-zinc-300"
                        }`}>
                          {lesson.category}
                        </span>
                        <LevelBadge level={lesson.level} size="sm" />
                      </div>
                      <h4 className="text-sm font-black uppercase leading-snug">
                        {lesson.title}
                      </h4>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Ask Box */}
            <div className="bg-zinc-900 text-white rounded-3xl border-2 border-zinc-900 p-6 shadow-brutal space-y-3">
              <div className="flex items-center gap-2 text-yellow-300 text-xs font-black uppercase tracking-wider">
                <Lightbulb size={16} />
                <span>Need Instant Help?</span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Analyze any confused sentence or grammar rule using our AI mentor with clear, simple English breakdowns.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveMode("ai_analyzer");
                  setAnalyzerType("sentence");
                }}
                className="w-full py-3 px-4 bg-yellow-300 hover:bg-yellow-400 text-zinc-950 rounded-xl text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer"
              >
                <Sparkles size={14} />
                <span>Open AI Analyzer</span>
              </button>
            </div>
          </div>

          {/* Active Lesson Detail View */}
          <div className="lg:col-span-8 space-y-6">
            {/* Lesson Header Card */}
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 sm:p-8 shadow-brutal-xl space-y-6 relative">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <LevelBadge level={activeLesson.level} size="md" showName />
                  <span className="text-xs uppercase tracking-widest font-black text-zinc-400">
                    {activeLesson.category}
                  </span>
                </div>
                <AudioButton text={activeLesson.title} lang="en-US" size="sm" label="Pronounce" />
              </div>

              <div>
                <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                  {activeLesson.title}
                </h1>
              </div>

              {/* Summary Box */}
              <BilingualExplanation
                englishText={activeLesson.summary}
                title="Grammar Concept Overview"
              />

              {/* Formula Blueprint */}
              {activeLesson.formula && (
                <div className="p-4 rounded-2xl bg-zinc-950 text-yellow-300 font-mono text-xs sm:text-sm border-2 border-zinc-900 shadow-inner">
                  <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block mb-1">
                    SYNTAX PATTERN
                  </span>
                  <p className="font-bold tracking-wide">{activeLesson.formula}</p>
                </div>
              )}

              {/* Detailed Rules & Examples */}
              <div className="space-y-4 pt-2">
                <h3 className="text-sm font-black uppercase tracking-wider text-zinc-950 dark:text-white">
                  Core Rules & Examples
                </h3>
                {activeLesson.rules.map((r, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border-2 border-zinc-900 dark:border-zinc-700 space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-zinc-900 text-white text-xs font-black shrink-0 border border-zinc-900">
                        {idx + 1}
                      </span>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-zinc-950 dark:text-white">
                          {r.rule}
                        </p>
                      </div>
                    </div>

                    <div className="pl-9 pt-1 space-y-2">
                      <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 flex items-start justify-between gap-3 shadow-xs">
                        <div className="space-y-1">
                          <span className="text-[10px] uppercase font-black text-zinc-400 block tracking-widest">
                            Example Sentence:
                          </span>
                          <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {r.example}
                          </p>
                        </div>
                        <AudioButton text={r.example} size="sm" />
                      </div>

                      {r.tips && (
                        <div className="text-xs text-zinc-700 dark:text-yellow-300 flex items-center gap-1.5 font-bold">
                          <Lightbulb size={14} className="shrink-0 text-yellow-500" />
                          <span>Tip: {r.tips}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Common Pitfalls & Mistakes Comparison */}
              {activeLesson.commonMistakes && activeLesson.commonMistakes.length > 0 && (
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-2 text-zinc-950 dark:text-yellow-400">
                    <AlertTriangle size={18} />
                    <h3 className="text-sm font-black uppercase tracking-wider">
                      Common Pitfalls to Avoid
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {activeLesson.commonMistakes.map((m, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border-2 border-zinc-900 dark:border-zinc-700 space-y-3"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                          <div className="p-3 rounded-xl bg-red-100 dark:bg-red-950/40 text-red-950 dark:text-red-200 border-2 border-red-500">
                            <span className="font-black text-[10px] uppercase block mb-1">
                              Incorrect ❌
                            </span>
                            <span className="line-through font-medium">{m.incorrect}</span>
                          </div>

                          <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200 border-2 border-emerald-500">
                            <span className="font-black text-[10px] uppercase block mb-1">
                              Correct ✅
                            </span>
                            <span className="font-bold">{m.correct}</span>
                          </div>
                        </div>

                        <div className="pt-2 text-xs text-zinc-700 dark:text-zinc-300">
                          <p><strong className="font-black uppercase text-zinc-950 dark:text-white">Explanation:</strong> {m.why}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Exercises Card */}
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 sm:p-8 shadow-brutal-xl space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="text-zinc-950 dark:text-yellow-400" size={22} />
                  <h3 className="text-lg font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                    Practice Drill ({activeLesson.exercises.length} Exercises)
                  </h3>
                </div>
                <span className="text-xs font-black uppercase tracking-wider text-zinc-950 bg-yellow-300 px-3 py-1 rounded-lg border-2 border-zinc-900 shadow-xs">
                  +15 XP Each
                </span>
              </div>

              <div className="space-y-5">
                {activeLesson.exercises.map((ex, exIdx) => {
                  const isSubmitted = !!submittedExercises[ex.id];
                  const userAnswer = userAnswers[ex.id] || "";
                  const isCorrect = userAnswer.trim().toLowerCase() === ex.correctAnswer.trim().toLowerCase();

                  return (
                    <div
                      key={ex.id}
                      id={`exercise-${ex.id}`}
                      className={`p-5 rounded-2xl border-2 transition-all ${
                        isSubmitted
                          ? isCorrect
                            ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 shadow-xs"
                            : "bg-red-50 dark:bg-red-950/20 border-red-500 shadow-xs"
                          : "bg-zinc-50 dark:bg-zinc-800/60 border-zinc-900 dark:border-zinc-700"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-black uppercase tracking-widest text-zinc-400">
                          Exercise #{exIdx + 1}
                        </span>
                        {isSubmitted && (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-black uppercase px-2.5 py-0.5 rounded border ${
                              isCorrect
                                ? "bg-emerald-500 text-white border-emerald-600"
                                : "bg-red-500 text-white border-red-600"
                            }`}
                          >
                            {isCorrect ? <Check size={13} /> : <XCircle size={13} />}
                            <span>{isCorrect ? "Correct! +15 XP" : "Incorrect"}</span>
                          </span>
                        )}
                      </div>

                      <p className="text-base font-bold text-zinc-950 dark:text-white mb-4">
                        {ex.question}
                      </p>

                      {/* Multiple Choice Options */}
                      {ex.type === "multiple_choice" && ex.options && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                          {ex.options.map((opt) => {
                            const isChosen = userAnswer === opt;
                            const isTheRightAnswer = opt === ex.correctAnswer;

                            let btnStyle = "bg-white dark:bg-zinc-900 border-zinc-900 dark:border-zinc-700 text-zinc-950 dark:text-zinc-100 hover:bg-zinc-100";
                            if (isSubmitted) {
                              if (isCorrect && isTheRightAnswer) {
                                btnStyle = "bg-emerald-500 text-white border-zinc-900 font-bold shadow-xs";
                              } else if (isChosen && !isCorrect) {
                                btnStyle = "bg-red-500 text-white border-zinc-900 font-bold shadow-xs";
                              } else {
                                btnStyle = "opacity-40 bg-zinc-100 dark:bg-zinc-800 border-transparent";
                              }
                            } else if (isChosen) {
                              btnStyle = "bg-zinc-900 text-white border-zinc-900 font-black shadow-brutal";
                            }

                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={isSubmitted}
                                onClick={() => handleSelectOption(ex.id, opt)}
                                className={`p-3.5 rounded-xl text-left text-xs sm:text-sm font-semibold border-2 transition-all cursor-pointer flex items-center justify-between ${btnStyle}`}
                              >
                                <span>{opt}</span>
                                {isSubmitted && isCorrect && isTheRightAnswer && <Check size={16} />}
                                {isSubmitted && isChosen && !isCorrect && <XCircle size={16} />}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Fill in Blank Input */}
                      {ex.type === "fill_in_blank" && (
                        <div className="mb-4">
                          <input
                            type="text"
                            disabled={isSubmitted}
                            placeholder="Type your answer here..."
                            value={userAnswer}
                            onChange={(e) => handleFillBlankChange(ex.id, e.target.value)}
                            className="w-full sm:w-80 px-4 py-2.5 rounded-xl text-sm font-bold border-2 border-zinc-900 dark:border-zinc-600 bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white focus:outline-none"
                          />
                        </div>
                      )}

                      {/* Submit / Reset Actions */}
                      <div className="flex items-center gap-3">
                        {!isSubmitted ? (
                          <button
                            type="button"
                            disabled={!userAnswer}
                            onClick={() => handleSubmitExercise(ex)}
                            className="px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-black disabled:opacity-40 text-white text-xs font-black uppercase tracking-wider border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer"
                          >
                            Check Answer
                          </button>
                        ) : !isCorrect ? (
                          <button
                            type="button"
                            onClick={() => handleResetExercise(ex.id)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black uppercase text-zinc-900 dark:text-zinc-100 bg-zinc-200 dark:bg-zinc-700 border-2 border-zinc-900 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors cursor-pointer"
                          >
                            <RotateCcw size={13} />
                            <span>Try Again</span>
                          </button>
                        ) : null}
                      </div>

                      {/* Feedback & Explanation */}
                      {isSubmitted && isCorrect && (
                        <div className="mt-4 pt-4 border-t-2 border-zinc-900/10 dark:border-zinc-700 space-y-2 animate-in fade-in">
                          <div className="text-xs text-zinc-900 dark:text-zinc-200">
                            <span className="font-black uppercase text-zinc-500">
                              Correct Answer:{" "}
                            </span>
                            <span className="font-bold">{ex.correctAnswer}</span>
                          </div>
                          <BilingualExplanation
                            englishText={ex.explanationEnglish}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* AI Mistake Analyzer View */
        <div className="space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 sm:p-8 shadow-brutal-xl space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="bg-yellow-300 text-zinc-950 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest border-2 border-zinc-900">
                  AI Mentor
                </span>
                <h3 className="text-2xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                  Sentence & Rule Mistake Analyzer
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                Paste any sentence to diagnose grammar errors, or ask about any CEFR English grammar rule with structured explanations.
              </p>
            </div>

            {/* Sub-mode toggle */}
            <div className="flex items-center gap-2 p-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-2xl border-2 border-zinc-900 dark:border-zinc-700 w-fit">
              <button
                type="button"
                onClick={() => setAnalyzerType("sentence")}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  analyzerType === "sentence"
                    ? "bg-zinc-900 text-white shadow-xs"
                    : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950"
                }`}
              >
                Analyze a Sentence
              </button>
              <button
                type="button"
                onClick={() => setAnalyzerType("rule")}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  analyzerType === "rule"
                    ? "bg-zinc-900 text-white shadow-xs"
                    : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950"
                }`}
              >
                Explain a Rule
              </button>
            </div>

            {/* Input Form */}
            <form onSubmit={handleRunAiAnalysis} className="space-y-4">
              <div>
                <label className="text-xs font-black uppercase tracking-widest text-zinc-500 block mb-2">
                  {analyzerType === "sentence"
                    ? "Enter your English sentence:"
                    : "Enter the grammar topic or query:"}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={analyzerInput}
                    onChange={(e) => setAnalyzerInput(e.target.value)}
                    placeholder={
                      analyzerType === "sentence"
                        ? "e.g., 'He don't likes going to school yesterday.'"
                        : "e.g., 'When to use since vs for in present perfect?'"
                    }
                    className="w-full px-5 py-4 text-base font-semibold rounded-2xl border-2 border-zinc-900 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-950 dark:text-white placeholder-zinc-400 focus:outline-none focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={isAnalyzing || !analyzerInput.trim()}
                    className="absolute right-3 top-3 bottom-3 px-6 rounded-xl bg-zinc-900 hover:bg-black disabled:opacity-50 text-white text-xs font-black uppercase tracking-widest flex items-center gap-2 border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 size={14} className="animate-spin text-yellow-300" />
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        <span>Analyze</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Sample Prompts */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                <span className="font-black uppercase tracking-wider">Quick examples:</span>
                {[
                  "She has lived here since 5 years.",
                  "If I will go to London I visit Big Ben.",
                  "Difference between 'make' and 'do'?",
                  "Why do we say 'interested in' not 'interested at'?"
                ].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setAnalyzerInput(sample);
                      setAnalyzerType(sample.includes("?") ? "rule" : "sentence");
                    }}
                    className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-900 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    "{sample}"
                  </button>
                ))}
              </div>
            </form>

            {analyzerError && (
              <div className="p-4 rounded-2xl bg-red-100 text-red-950 border-2 border-red-500 text-xs sm:text-sm font-bold">
                {analyzerError}
              </div>
            )}

            {/* Analysis Result Display */}
            {aiAnalysisResult && (
              <div className="space-y-6 pt-6 border-t-2 border-zinc-900/10 dark:border-zinc-800 animate-in fade-in">
                {/* Status banner */}
                <div
                  className={`p-6 rounded-3xl border-2 border-zinc-900 flex items-center justify-between gap-4 shadow-brutal ${
                    aiAnalysisResult.isCorrect === true
                      ? "bg-emerald-100 text-emerald-950"
                      : aiAnalysisResult.isCorrect === false
                      ? "bg-yellow-300 text-zinc-950"
                      : "bg-zinc-100 text-zinc-950"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {aiAnalysisResult.isCorrect === true ? (
                      <CheckCircle2 size={32} className="text-emerald-700" />
                    ) : aiAnalysisResult.isCorrect === false ? (
                      <AlertTriangle size={32} className="text-zinc-950" />
                    ) : (
                      <BookOpen size={32} className="text-zinc-950" />
                    )}
                    <div>
                      <h4 className="font-black text-base sm:text-lg uppercase tracking-tight">
                        {aiAnalysisResult.conceptTitle || "Grammar Analysis"}
                      </h4>
                      {aiAnalysisResult.correctedSentence && (
                        <p className="text-xs sm:text-sm font-mono mt-1 font-bold">
                          <span>Correction: </span>
                          "{aiAnalysisResult.correctedSentence}"
                        </p>
                      )}
                    </div>
                  </div>

                  {aiAnalysisResult.correctedSentence && (
                    <AudioButton text={aiAnalysisResult.correctedSentence} size="sm" />
                  )}
                </div>

                {/* English explanation */}
                <BilingualExplanation
                  englishText={aiAnalysisResult.explanationEnglish}
                  title="Grammar Breakdown & Rule"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
