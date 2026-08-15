import React, { useState, useEffect } from "react";
import {
  Award,
  CheckCircle2,
  XCircle,
  Timer,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Loader2,
  Check,
  Target,
  Compass,
  BookOpen
} from "lucide-react";
import { CEFRLevel, LevelTestQuestion, LevelTestEvaluation, UserStats } from "../types";
import { LEVEL_TEST_QUESTIONS, CEFR_LEVELS_INFO } from "../data/curriculumData";
import { LevelBadge } from "./LevelBadge";
import { evaluateLevelTest } from "../services/api";
import confetti from "canvas-confetti";

interface LevelTestProps {
  userStats: UserStats;
  onSetLevel: (level: CEFRLevel) => void;
  onAddXp: (amount: number) => void;
  onGoToTab: (tab: any) => void;
}

export const LevelTest: React.FC<LevelTestProps> = ({
  userStats,
  onSetLevel,
  onAddXp,
  onGoToTab,
}) => {
  const [testState, setTestState] = useState<"intro" | "in_progress" | "evaluating" | "results">("intro");
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [startTime, setStartTime] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [evaluation, setEvaluation] = useState<LevelTestEvaluation | null>(null);
  const [evalError, setEvalError] = useState<string | null>(null);

  // Timer effect during test
  useEffect(() => {
    let interval: any;
    if (testState === "in_progress") {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [testState]);

  const currentQ: LevelTestQuestion = LEVEL_TEST_QUESTIONS[currentQIndex];

  const handleStartTest = () => {
    setUserAnswers({});
    setCurrentQIndex(0);
    setElapsedSeconds(0);
    setStartTime(Date.now());
    setTestState("in_progress");
    setEvaluation(null);
  };

  const handleSelectOption = (optionIndex: number) => {
    setUserAnswers((prev) => ({ ...prev, [currentQ.id]: optionIndex }));
  };

  const handleNext = () => {
    if (currentQIndex < LEVEL_TEST_QUESTIONS.length - 1) {
      setCurrentQIndex((prev) => prev + 1);
    } else {
      handleFinishTest();
    }
  };

  const handlePrev = () => {
    if (currentQIndex > 0) {
      setCurrentQIndex((prev) => prev - 1);
    }
  };

  const handleFinishTest = async () => {
    setTestState("evaluating");
    setEvalError(null);

    // Prepare answers payload
    const formattedAnswers = LEVEL_TEST_QUESTIONS.map((q) => {
      const chosenIdx = userAnswers[q.id];
      const isCorrect = chosenIdx === q.correctIndex;
      return {
        questionId: q.id,
        level: q.level,
        section: q.section,
        isCorrect: isCorrect,
        chosenOption: chosenIdx !== undefined ? q.options[chosenIdx] : "None",
        correctOption: q.options[q.correctIndex],
      };
    });

    try {
      const result = await evaluateLevelTest({
        answers: formattedAnswers,
        timeTakenSeconds: elapsedSeconds,
      });

      setEvaluation(result);
      setTestState("results");
      onAddXp(50);
      confetti({ particleCount: 70, spread: 80 });
    } catch (err: any) {
      // Fallback deterministic grading if AI route fails
      const correctCount = formattedAnswers.filter((a) => a.isCorrect).length;
      let recLevel: CEFRLevel = "A1";
      if (correctCount >= 17) recLevel = "C1";
      else if (correctCount >= 13) recLevel = "B2";
      else if (correctCount >= 9) recLevel = "B1";
      else if (correctCount >= 5) recLevel = "A2";

      const fallbackResult: LevelTestEvaluation = {
        recommendedLevel: recLevel,
        levelDescriptionEnglish: `Based on your diagnostic score (${correctCount}/20), your placed CEFR proficiency level is ${recLevel} (${CEFR_LEVELS_INFO[recLevel].name}).`,
        overallScorePercent: Math.round((correctCount / 20) * 100),
        grammarScore: Math.round((correctCount / 20) * 100),
        vocabularyScore: Math.round((correctCount / 20) * 100),
        comprehensionScore: Math.round((correctCount / 20) * 100),
        strengthsEnglish: ["Solid grasp of fundamental sentence mechanics", "Accurate core vocabulary recognition"],
        areasToImproveEnglish: ["Complex sentence connectors and clauses", "Nuanced contextual vocabulary and idiomatic usage"],
        nextStepsRecommendations: [
          { step: `Complete Level ${recLevel} grammar and vocabulary lessons` },
          { step: "Engage in daily interactive speaking dialogues in the Speaking Studio" },
          { step: "Submit short essays in Writing Studio for detailed grammar feedback" }
        ]
      };

      setEvaluation(fallbackResult);
      setTestState("results");
      onAddXp(50);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Editorial Bold Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b-2 border-zinc-900 dark:border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-yellow-300 text-zinc-950 font-black text-[10px] uppercase tracking-widest px-2.5 py-0.5 border-2 border-zinc-900">
              Evaluation Lab
            </span>
            <LevelBadge level={userStats.level} size="sm" />
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tighter leading-none uppercase text-zinc-950 dark:text-white">
            Level<br className="hidden sm:inline" /> Test
          </h1>
        </div>
      </div>

      {/* Intro View */}
      {testState === "intro" && (
        <div className="p-8 sm:p-12 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl text-center space-y-8">
          <div className="w-20 h-20 rounded-3xl bg-yellow-300 border-2 border-zinc-900 flex items-center justify-center mx-auto text-zinc-950 shadow-brutal">
            <Award size={40} />
          </div>

          <div className="space-y-3 max-w-xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
              CEFR English Diagnostic Placement Test
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 font-bold leading-relaxed">
              Take our comprehensive 20-question placement test calibrated across CEFR levels from A1 (Beginner) to C1 (Advanced) to evaluate your current proficiency.
            </p>
          </div>

          {/* Test Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto text-left">
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 shadow-xs">
              <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block mb-1">Questions</span>
              <span className="text-base font-black text-zinc-950 dark:text-white">20 Questions</span>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 shadow-xs">
              <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block mb-1">Scale</span>
              <span className="text-base font-black text-zinc-950 dark:text-yellow-400">A1 to C1</span>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 shadow-xs">
              <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block mb-1">Estimated Time</span>
              <span className="text-base font-black text-zinc-950 dark:text-white">~10 Mins</span>
            </div>
            <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 shadow-xs">
              <span className="text-[10px] uppercase font-black tracking-widest text-zinc-400 block mb-1">Reward</span>
              <span className="text-base font-black text-emerald-600 dark:text-emerald-400">+50 XP</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleStartTest}
            className="px-10 py-4 rounded-2xl bg-zinc-900 hover:bg-black text-white font-black text-xs sm:text-sm uppercase tracking-widest border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer inline-flex items-center gap-2"
          >
            <span>Start Placement Test</span>
            <ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* In Progress Test View */}
      {testState === "in_progress" && (
        <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl space-y-6">
          {/* Header bar of test */}
          <div className="flex items-center justify-between gap-2 border-b-2 border-zinc-900 dark:border-zinc-800 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-400">
                Question {currentQIndex + 1} of {LEVEL_TEST_QUESTIONS.length}
              </span>
              <LevelBadge level={currentQ.level} size="sm" />
              <span className="text-xs px-2.5 py-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold uppercase text-[10px] border border-zinc-300 dark:border-zinc-700">
                {currentQ.section}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-mono font-black text-zinc-950 dark:text-white bg-yellow-300 px-3 py-1 rounded-xl border-2 border-zinc-900 shadow-xs">
              <Timer size={14} className="text-zinc-950" />
              <span>{formatTime(elapsedSeconds)}</span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden border border-zinc-900">
            <div
              className="bg-yellow-400 h-full transition-all duration-300"
              style={{
                width: `${((currentQIndex + 1) / LEVEL_TEST_QUESTIONS.length) * 100}%`,
              }}
            />
          </div>

          {/* Question Text */}
          <div className="py-2 space-y-2">
            <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-zinc-950 dark:text-white leading-relaxed">
              {currentQ.question}
            </h3>
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 gap-3">
            {currentQ.options.map((opt, idx) => {
              const isSelected = userAnswers[currentQ.id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className={`p-4 sm:p-5 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? "bg-yellow-300 text-zinc-950 border-zinc-900 font-black shadow-brutal"
                      : "bg-zinc-50 dark:bg-zinc-800 border-zinc-900 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100"
                  }`}
                >
                  <span>{opt}</span>
                  {isSelected && <Check size={18} className="text-zinc-950 shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>

          {/* Nav buttons */}
          <div className="flex items-center justify-between pt-4 border-t-2 border-zinc-900 dark:border-zinc-800">
            <button
              type="button"
              disabled={currentQIndex === 0}
              onClick={handlePrev}
              className="px-5 py-2.5 rounded-xl border-2 border-zinc-900 text-zinc-900 dark:text-zinc-100 text-xs font-black uppercase tracking-wider hover:bg-zinc-100 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Previous</span>
            </button>

            <button
              type="button"
              disabled={userAnswers[currentQ.id] === undefined}
              onClick={handleNext}
              className="px-8 py-3.5 rounded-xl bg-zinc-900 hover:bg-black disabled:opacity-40 text-white font-black text-xs uppercase tracking-widest border-2 border-zinc-900 shadow-brutal flex items-center gap-2 cursor-pointer"
            >
              <span>{currentQIndex === LEVEL_TEST_QUESTIONS.length - 1 ? "Submit Placement Test" : "Next Question"}</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      )}

      {/* Evaluating loader */}
      {testState === "evaluating" && (
        <div className="p-12 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl text-center space-y-4">
          <Loader2 size={40} className="animate-spin text-zinc-950 dark:text-yellow-400 mx-auto" />
          <h3 className="text-2xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
            Calculating CEFR Proficiency Grade...
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Analyzing your answers across grammar structures, vocabulary nuance, and comprehension.
          </p>
        </div>
      )}

      {/* Results View */}
      {testState === "results" && evaluation && (
        <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl space-y-8 animate-in fade-in">
          <div className="text-center space-y-3">
            <span className="bg-yellow-300 text-zinc-950 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 border-2 border-zinc-900">
              Placement Assessment Complete
            </span>
            <div className="flex items-center justify-center gap-3 pt-2">
              <LevelBadge level={evaluation.recommendedLevel} size="lg" showName />
            </div>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
              Assessed Level: {evaluation.recommendedLevel} (
              {CEFR_LEVELS_INFO[evaluation.recommendedLevel]?.name})
            </h2>
            <p className="text-sm sm:text-base font-bold text-zinc-700 dark:text-zinc-300 max-w-xl mx-auto leading-relaxed">
              {evaluation.levelDescriptionEnglish}
            </p>
          </div>

          {/* Subscore metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 text-center shadow-xs">
              <span className="text-xs font-black uppercase tracking-widest text-zinc-400 block mb-1">Overall Diagnostic</span>
              <p className="text-3xl font-black text-zinc-950 dark:text-yellow-400">{evaluation.overallScorePercent}%</p>
            </div>
            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 text-center shadow-xs">
              <span className="text-xs font-black uppercase tracking-widest text-zinc-400 block mb-1">Grammar Score</span>
              <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{evaluation.grammarScore}%</p>
            </div>
            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 text-center shadow-xs">
              <span className="text-xs font-black uppercase tracking-widest text-zinc-400 block mb-1">Vocabulary Score</span>
              <p className="text-3xl font-black text-zinc-950 dark:text-white">{evaluation.vocabularyScore}%</p>
            </div>
          </div>

          {/* Strengths & Areas to Improve */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 space-y-2.5 text-xs">
              <span className="font-black text-zinc-900 dark:text-white uppercase tracking-wider block">
                Key Strengths:
              </span>
              <ul className="space-y-1.5 text-zinc-700 dark:text-zinc-300 font-bold">
                {evaluation.strengthsEnglish.map((s, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle2 size={15} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 space-y-2.5 text-xs">
              <span className="font-black text-zinc-900 dark:text-white uppercase tracking-wider block">
                Areas for Growth:
              </span>
              <ul className="space-y-1.5 text-zinc-700 dark:text-zinc-300 font-bold">
                {evaluation.areasToImproveEnglish.map((a, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Target size={15} className="text-yellow-600 dark:text-yellow-400 shrink-0" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Study Roadmap */}
          <div className="p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 space-y-4">
            <h4 className="text-sm font-black uppercase tracking-wider text-zinc-950 dark:text-white flex items-center gap-2">
              <Compass size={16} />
              <span>Recommended Study Steps</span>
            </h4>
            <div className="space-y-2.5">
              {evaluation.nextStepsRecommendations.map((rec, i) => (
                <div key={i} className="p-4 bg-white dark:bg-zinc-900 rounded-xl border-2 border-zinc-900 dark:border-zinc-700 text-xs flex items-center gap-3">
                  <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-yellow-300 text-zinc-950 font-black border border-zinc-900 shrink-0 text-xs">
                    {i + 1}
                  </span>
                  <p className="font-bold text-zinc-900 dark:text-zinc-100">{rec.step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t-2 border-zinc-900 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setTestState("intro")}
              className="px-5 py-3 rounded-xl border-2 border-zinc-900 text-zinc-900 dark:text-zinc-100 text-xs font-black uppercase tracking-wider hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={14} />
              <span>Retake Diagnostic Test</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSetLevel(evaluation.recommendedLevel);
                onGoToTab("grammar");
              }}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-zinc-900 hover:bg-black text-white font-black text-xs uppercase tracking-widest border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Check size={16} />
              <span>Apply Level {evaluation.recommendedLevel} & Start Learning</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
