import React, { useState } from "react";
import {
  HelpCircle,
  Sparkles,
  Play,
  RotateCcw,
  Loader2,
  CheckCircle2,
  XCircle,
  Award,
  ArrowRight,
  BookOpen,
  Check,
  Filter
} from "lucide-react";
import { CEFRLevel, QuizQuestion, UserStats } from "../types";
import { CEFR_LEVELS_INFO } from "../data/curriculumData";
import { LevelBadge } from "./LevelBadge";
import { AudioButton } from "./AudioButton";
import { BilingualExplanation } from "./BilingualExplanation";
import { generateQuiz } from "../services/api";
import confetti from "canvas-confetti";

interface QuizGeneratorProps {
  userStats: UserStats;
  onAddXp: (amount: number) => void;
}

const PRESET_TOPICS = [
  "General English Mastery",
  "Tenses & Verb Conjugation",
  "Prepositions of Time & Place",
  "Phrasal Verbs in Daily Life",
  "Common Traps & Confusing Words",
  "Idioms & Natural Expressions",
  "Job Interview & Business English",
  "Conditionals (0, 1st, 2nd, 3rd)"
];

export const QuizGenerator: React.FC<QuizGeneratorProps> = ({
  userStats,
  onAddXp,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel>(userStats.level);
  const [selectedTopic, setSelectedTopic] = useState<string>(PRESET_TOPICS[0]);
  const [customTopic, setCustomTopic] = useState("");
  const [questionCount, setQuestionCount] = useState<number>(5);

  // Quiz state
  const [quizState, setQuizState] = useState<"configure" | "generating" | "active" | "completed">("configure");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userSelections, setUserSelections] = useState<Record<number, number>>({});
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState<Record<number, boolean>>({});
  const [awardedQuestionIndices, setAwardedQuestionIndices] = useState<Set<number>>(new Set());
  const [quizTitle, setQuizTitle] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerate = async () => {
    const topic = customTopic.trim() || selectedTopic;
    setQuizState("generating");
    setErrorMsg(null);

    try {
      const res = await generateQuiz({
        topic,
        level: selectedLevel,
        count: questionCount,
      });

      setQuestions(res.questions);
      setQuizTitle(res.title || `${selectedLevel} Quiz: ${topic}`);
      setCurrentIdx(0);
      setUserSelections({});
      setIsAnswerSubmitted({});
      setAwardedQuestionIndices(new Set());
      setQuizState("active");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to generate quiz questions");
      setQuizState("configure");
    }
  };

  const currentQ = questions[currentIdx];

  const handleSelectOption = (optIdx: number) => {
    if (isAnswerSubmitted[currentIdx]) return;
    setUserSelections((prev) => ({ ...prev, [currentIdx]: optIdx }));
  };

  const handleSubmitAnswer = () => {
    if (userSelections[currentIdx] === undefined) return;
    setIsAnswerSubmitted((prev) => ({ ...prev, [currentIdx]: true }));

    const isCorrect = userSelections[currentIdx] === currentQ.correctAnswerIndex;
    if (isCorrect && !awardedQuestionIndices.has(currentIdx)) {
      setAwardedQuestionIndices((prev) => new Set(prev).add(currentIdx));
      onAddXp(15);
    }
  };

  const handleTryAgain = () => {
    setIsAnswerSubmitted((prev) => {
      const next = { ...prev };
      delete next[currentIdx];
      return next;
    });
    setUserSelections((prev) => {
      const next = { ...prev };
      delete next[currentIdx];
      return next;
    });
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      setQuizState("completed");
      const totalCorrect = questions.filter(
        (q, idx) => userSelections[idx] === q.correctAnswerIndex
      ).length;
      if (totalCorrect >= questions.length / 2) {
        confetti({ particleCount: 50, spread: 70 });
      }
    }
  };

  const calculateScore = () => {
    return questions.filter(
      (q, idx) => userSelections[idx] === q.correctAnswerIndex
    ).length;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Editorial Bold Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b-2 border-zinc-900 dark:border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-yellow-300 text-zinc-950 font-black text-[10px] uppercase tracking-widest px-2.5 py-0.5 border-2 border-zinc-900">
              Assessment Engine
            </span>
            <LevelBadge level={selectedLevel} size="sm" />
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tighter leading-none uppercase text-zinc-950 dark:text-white">
            Quiz<br className="hidden sm:inline" /> Generator
          </h1>
        </div>

        {quizState !== "configure" && (
          <button
            type="button"
            onClick={() => setQuizState("configure")}
            className="px-5 py-2.5 rounded-xl bg-zinc-900 text-white text-xs font-black uppercase tracking-wider border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer"
          >
            Create New Quiz
          </button>
        )}
      </div>

      {/* 1. CONFIGURATION VIEW */}
      {quizState === "configure" && (
        <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl space-y-6">
          <div className="space-y-1">
            <h3 className="text-2xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
              Quiz Setup & Customization
            </h3>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              Select your CEFR target level, choose a curriculum topic, or enter a custom prompt.
            </p>
          </div>

          {/* Level Selector */}
          <div className="space-y-3">
            <label className="text-xs font-black uppercase tracking-widest text-zinc-500 block">
              1. Target CEFR Level:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {(["A1", "A2", "B1", "B2", "C1"] as CEFRLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  className={`p-3.5 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                    selectedLevel === lvl
                      ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal font-black"
                      : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:border-zinc-900"
                  }`}
                >
                  <span className="block text-base font-black uppercase">{lvl}</span>
                  <span className="text-[10px] opacity-70 font-semibold">{CEFR_LEVELS_INFO[lvl].name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Preset Topics */}
          <div className="space-y-3">
            <label className="text-xs font-black uppercase tracking-widest text-zinc-500 block">
              2. Choose Curriculum Topic:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PRESET_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => {
                    setSelectedTopic(topic);
                    setCustomTopic("");
                  }}
                  className={`p-3.5 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    selectedTopic === topic && !customTopic
                      ? "bg-yellow-300 text-zinc-950 border-zinc-900 shadow-xs"
                      : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:border-zinc-900"
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Topic Input */}
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-zinc-500 block">
              Or Enter Custom Focus:
            </label>
            <input
              type="text"
              placeholder="e.g. 'Reported Speech', 'Business Negotiations', 'Articles: a vs an vs the'..."
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              className="w-full px-5 py-3.5 rounded-2xl border-2 border-zinc-900 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-950 dark:text-white font-bold text-xs sm:text-sm focus:outline-none"
            />
          </div>

          {/* Number of questions */}
          <div className="space-y-3">
            <label className="text-xs font-black uppercase tracking-widest text-zinc-500 block">
              3. Number of Questions:
            </label>
            <div className="flex items-center gap-3">
              {[5, 10, 15].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
                    questionCount === cnt
                      ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                      : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200"
                  }`}
                >
                  {cnt} Questions
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="p-4 rounded-xl bg-red-100 text-red-950 border-2 border-red-500 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          {/* Launch button */}
          <button
            type="button"
            onClick={handleGenerate}
            className="w-full py-4 rounded-2xl bg-zinc-900 hover:bg-black text-white font-black text-xs sm:text-sm uppercase tracking-widest border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles size={16} className="text-yellow-300" />
            <span>Generate & Start Quiz</span>
          </button>
        </div>
      )}

      {/* 2. GENERATING LOADER */}
      {quizState === "generating" && (
        <div className="p-12 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl text-center space-y-4">
          <Loader2 size={40} className="animate-spin text-zinc-950 dark:text-yellow-400 mx-auto" />
          <h3 className="text-2xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
            Crafting Personalized CEFR {selectedLevel} Quiz...
          </h3>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
            Generating diagnostic questions with detailed linguistic explanations and tips.
          </p>
        </div>
      )}

      {/* 3. ACTIVE QUIZ PLAYER */}
      {quizState === "active" && currentQ && (
        <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl space-y-6">
          {/* Top progress bar */}
          <div className="flex items-center justify-between gap-2 border-b-2 border-zinc-900 dark:border-zinc-800 pb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-400">
                Question {currentIdx + 1} of {questions.length}
              </span>
              <LevelBadge level={currentQ.level} size="sm" />
            </div>
            <span className="text-xs font-black uppercase text-zinc-950 dark:text-yellow-400">
              {quizTitle}
            </span>
          </div>

          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden border border-zinc-900">
            <div
              className="bg-yellow-400 h-full transition-all duration-300"
              style={{
                width: `${((currentIdx + 1) / questions.length) * 100}%`,
              }}
            />
          </div>

          {/* Question Text */}
          <div className="py-2 space-y-2">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-zinc-950 dark:text-white leading-relaxed">
                {currentQ.question}
              </h3>
              <AudioButton text={currentQ.question} size="sm" />
            </div>
          </div>

          {/* Options */}
          <div className="grid grid-cols-1 gap-3">
            {currentQ.options.map((opt, optIdx) => {
              const isSelected = userSelections[currentIdx] === optIdx;
              const isSubmitted = !!isAnswerSubmitted[currentIdx];
              const isCorrectOpt = optIdx === currentQ.correctAnswerIndex;

              let style =
                "bg-zinc-50 dark:bg-zinc-800 border-zinc-900 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100";

              if (isSubmitted) {
                if (isSubmitted && userSelections[currentIdx] === currentQ.correctAnswerIndex && isCorrectOpt) {
                  style = "bg-emerald-500 text-white border-zinc-900 font-bold shadow-xs";
                } else if (isSelected && !isCorrectOpt) {
                  style = "bg-red-500 text-white border-zinc-900 font-bold shadow-xs";
                } else {
                  style = "opacity-40 bg-zinc-100 dark:bg-zinc-800 border-transparent";
                }
              } else if (isSelected) {
                style =
                  "bg-yellow-300 text-zinc-950 border-zinc-900 font-black shadow-brutal";
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={isSubmitted}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`p-4 sm:p-5 rounded-2xl border-2 text-left text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-between ${style}`}
                >
                  <span>{opt}</span>
                  {isSubmitted && userSelections[currentIdx] === currentQ.correctAnswerIndex && isCorrectOpt && <Check size={18} />}
                  {isSubmitted && isSelected && !isCorrectOpt && <XCircle size={18} />}
                </button>
              );
            })}
          </div>

          {/* Actions & Feedback */}
          <div className="pt-4">
            {!isAnswerSubmitted[currentIdx] ? (
              <button
                type="button"
                disabled={userSelections[currentIdx] === undefined}
                onClick={handleSubmitAnswer}
                className="px-8 py-3.5 rounded-xl bg-zinc-900 hover:bg-black disabled:opacity-40 text-white font-black text-xs uppercase tracking-widest border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer"
              >
                Check Answer
              </button>
            ) : userSelections[currentIdx] === currentQ.correctAnswerIndex ? (
              <div className="space-y-4 animate-in fade-in">
                <BilingualExplanation
                  englishText={currentQ.explanationEnglish}
                  title="Explanation & Grammar Rule"
                />

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-8 py-3.5 rounded-xl bg-zinc-900 hover:bg-black text-white font-black text-xs uppercase tracking-widest border-2 border-zinc-900 shadow-brutal flex items-center gap-2 cursor-pointer"
                  >
                    <span>{currentIdx < questions.length - 1 ? "Next Question" : "See Final Score"}</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border-2 border-rose-300 dark:border-rose-700 text-xs sm:text-sm text-rose-950 dark:text-rose-200 space-y-3 animate-in fade-in">
                <div className="flex items-center gap-2">
                  <XCircle size={18} className="text-rose-600 dark:text-rose-400 shrink-0" />
                  <span className="font-black uppercase tracking-wider text-rose-800 dark:text-rose-300">
                    Incorrect
                  </span>
                </div>
                <p className="font-medium">
                  That answer is incorrect. Review the question and try again!
                </p>
                <div>
                  <button
                    type="button"
                    onClick={handleTryAgain}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black uppercase text-zinc-900 dark:text-zinc-100 bg-zinc-200 dark:bg-zinc-700 border-2 border-zinc-900 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors cursor-pointer shadow-xs"
                  >
                    <RotateCcw size={13} />
                    <span>Try Again</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. COMPLETED QUIZ SCORECARD */}
      {quizState === "completed" && (
        <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl text-center space-y-6 animate-in fade-in">
          <div className="w-16 h-16 rounded-2xl bg-yellow-300 border-2 border-zinc-900 flex items-center justify-center mx-auto text-zinc-950 shadow-brutal">
            <Award size={32} />
          </div>

          <div className="space-y-2">
            <h3 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
              Quiz Completed!
            </h3>
            <p className="text-sm font-bold text-zinc-600 dark:text-zinc-300">
              You scored <strong className="text-zinc-950 dark:text-yellow-400 text-lg">{calculateScore()}</strong> out of{" "}
              <strong>{questions.length}</strong> (
              {Math.round((calculateScore() / Math.max(questions.length, 1)) * 100)}%)
            </p>
          </div>

          {/* Quick Review of Answers */}
          <div className="space-y-3 max-h-80 overflow-y-auto p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 text-left">
            <span className="text-xs font-black uppercase tracking-widest text-zinc-400 block mb-2">
              Question Summary:
            </span>
            {questions.map((q, idx) => {
              const isCorrect = userSelections[idx] === q.correctAnswerIndex;
              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-zinc-900 dark:text-zinc-100">
                      Q{idx + 1}: {q.question}
                    </span>
                    {isCorrect ? (
                      <span className="text-emerald-600 font-black uppercase text-[10px]">Correct</span>
                    ) : (
                      <span className="text-red-600 font-black uppercase text-[10px]">Incorrect</span>
                    )}
                  </div>
                  <p className="text-zinc-500 font-medium">
                    Correct: <strong>{q.options[q.correctAnswerIndex]}</strong>
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setQuizState("active");
                setCurrentIdx(0);
                setUserSelections({});
                setIsAnswerSubmitted({});
              }}
              className="px-6 py-3 rounded-xl border-2 border-zinc-900 text-zinc-900 dark:text-zinc-100 font-black text-xs uppercase tracking-wider hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer shadow-xs"
            >
              Retake Same Quiz
            </button>
            <button
              type="button"
              onClick={() => setQuizState("configure")}
              className="px-8 py-3 rounded-xl bg-zinc-900 hover:bg-black text-white font-black text-xs uppercase tracking-widest border-2 border-zinc-900 shadow-brutal cursor-pointer"
            >
              Create Another Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
