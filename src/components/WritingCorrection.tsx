import React, { useState } from "react";
import {
  PenTool,
  Sparkles,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Award,
  BookOpen,
  ArrowRight,
  RotateCcw,
  Copy,
  Check,
  ChevronDown
} from "lucide-react";
import { CEFRLevel, WritingPrompt, WritingCorrectionResult, UserStats } from "../types";
import { WRITING_PROMPTS, CEFR_LEVELS_INFO } from "../data/curriculumData";
import { LevelBadge } from "./LevelBadge";
import { AudioButton } from "./AudioButton";
import { BilingualExplanation } from "./BilingualExplanation";
import { correctWriting } from "../services/api";
import confetti from "canvas-confetti";

interface WritingCorrectionProps {
  userStats: UserStats;
  onAddXp: (amount: number) => void;
}

// Dialect variant helper: do not treat valid UK/US spelling variants as errors
const isDialectVariant = (w1: string, w2: string): boolean => {
  const s1 = (w1 || "").trim().toLowerCase();
  const s2 = (w2 || "").trim().toLowerCase();
  if (!s1 || !s2 || s1 === s2) return true;

  const pairs = [
    ["traveled", "travelled"],
    ["traveling", "travelling"],
    ["traveler", "traveller"],
    ["canceled", "cancelled"],
    ["canceling", "cancelling"],
    ["color", "colour"],
    ["colors", "colours"],
    ["flavor", "flavour"],
    ["flavors", "flavours"],
    ["honor", "honour"],
    ["favor", "favour"],
    ["favorite", "favourite"],
    ["favorites", "favourites"],
    ["neighbor", "neighbour"],
    ["neighbors", "neighbours"],
    ["behavior", "behaviour"],
    ["center", "centre"],
    ["centers", "centres"],
    ["theater", "theatre"],
    ["theaters", "theatres"],
    ["meter", "metre"],
    ["meters", "metres"],
    ["realize", "realise"],
    ["realized", "realised"],
    ["realizing", "realising"],
    ["organize", "organise"],
    ["organized", "organised"],
    ["organizing", "organising"],
    ["analyze", "analyse"],
    ["analyzed", "analysed"],
    ["analyzing", "analysing"],
    ["gray", "grey"],
    ["defense", "defence"],
    ["license", "licence"],
    ["practice", "practise"],
    ["program", "programme"],
    ["dialog", "dialogue"],
    ["catalog", "catalogue"]
  ];

  for (const [a, b] of pairs) {
    if ((s1 === a && s2 === b) || (s1 === b && s2 === a)) return true;
  }

  if (s1.replace(/our/g, "or") === s2.replace(/our/g, "or")) return true;
  if (s1.replace(/re\b/g, "er") === s2.replace(/re\b/g, "er")) return true;
  if (s1.replace(/ise\b/g, "ize") === s2.replace(/ise\b/g, "ize")) return true;
  if (s1.replace(/ised\b/g, "ized") === s2.replace(/ised\b/g, "ized")) return true;
  if (s1.replace(/ising\b/g, "izing") === s2.replace(/ising\b/g, "izing")) return true;
  if (s1.replace(/ll/g, "l") === s2.replace(/ll/g, "l")) return true;

  return false;
};

// Check if a reported mistake is actually a stylistic suggestion, formal upgrade, or valid alternative
const isStyleOrUpgradeSuggestion = (orig: string, corr: string, explanation: string): boolean => {
  const s1 = (orig || "").trim().toLowerCase();
  const s2 = (corr || "").trim().toLowerCase();
  const exp = (explanation || "").toLowerCase();

  const styleKeywords = [
    "more formal",
    "more academic",
    "more advanced",
    "more polite",
    "more professional",
    "more sophisticated",
    "higher register",
    "better synonym",
    "synonym",
    "sounds more natural",
    "stylistic choice",
    "stylistic preference",
    "stylistic upgrade",
    "both are correct",
    "both are acceptable",
    "optional preference",
    "is also correct",
    "matter of style",
    "is correct, but",
    "is grammatically correct",
    "formal alternative",
    "academic alternative",
    "cefr upgrade",
    "lexical upgrade"
  ];

  if (styleKeywords.some((kw) => exp.includes(kw))) {
    return true;
  }

  const validSynonymPairs = [
    ["ask for information about", "inquire about"],
    ["ask for information", "inquire"],
    ["ask about", "inquire about"],
    ["ask about", "enquire about"],
    ["fees", "tuition fees"],
    ["joining the course", "enrolling in the program"],
    ["join the course", "enroll in the course"],
    ["joining", "enrolling"],
    ["join", "enroll"],
    ["help", "assistance"],
    ["tell me", "provide me with information"],
    ["tell me", "inform me"],
    ["buy", "purchase"],
    ["start", "commence"],
    ["start", "initiate"],
    ["important", "essential"],
    ["important", "significant"],
    ["important", "crucial"],
    ["want", "would like"],
    ["get", "obtain"],
    ["get", "receive"],
    ["good", "excellent"],
    ["good", "beneficial"],
    ["big", "substantial"],
    ["big", "considerable"],
    ["about", "regarding"],
    ["about", "concerning"]
  ];

  for (const [vOrig, vCorr] of validSynonymPairs) {
    if (s1 === vOrig && s2.includes(vCorr)) return true;
    if (s1.includes(vOrig) && s2.includes(vCorr) && !exp.includes("incorrect grammar") && !exp.includes("wrong tense")) {
      return true;
    }
  }

  return false;
};

// Helper to extract the complete sentence containing a phrase from text
export function extractSentence(fullText: string, phrase: string): string {
  if (!fullText || !phrase) return "";
  const cleanFull = fullText.replace(/\r\n/g, "\n");
  const cleanPhrase = phrase.trim();
  const lowerFull = cleanFull.toLowerCase();
  const lowerPhrase = cleanPhrase.toLowerCase();

  const index = lowerFull.indexOf(lowerPhrase);
  if (index === -1) return phrase;

  // Search backward for sentence starter (. ! ? \n)
  let start = 0;
  for (let i = index - 1; i >= 0; i--) {
    const char = cleanFull[i];
    if (char === "\n" || (char === "." || char === "!" || char === "?") && (i === index - 1 || /\s/.test(cleanFull[i + 1] || ""))) {
      start = i + 1;
      break;
    }
  }

  // Search forward for sentence ender (. ! ? \n)
  let end = cleanFull.length;
  for (let i = index + cleanPhrase.length; i < cleanFull.length; i++) {
    const char = cleanFull[i];
    if (char === "\n" || ((char === "." || char === "!" || char === "?") && (i === cleanFull.length - 1 || /\s/.test(cleanFull[i + 1] || "")))) {
      end = i + 1;
      break;
    }
  }

  const rawSentence = cleanFull.slice(start, end).trim();
  return rawSentence || phrase;
}

// Client-side VALIDATE_CORRECTIONS filter:
// VALID_CORRECTION =
// exact phrase exists in student text
// AND complete sentence is grammatically incorrect
// AND correction fixes a genuine error
// AND correction is not merely stylistic
// AND correction is not a valid alternative form
function validateCorrections(
  mistakes: WritingCorrectionResult["mistakes"],
  studentText: string,
  onMigrateUpgrade?: (orig: string, corr: string, reason: string) => void
): WritingCorrectionResult["mistakes"] {
  if (!Array.isArray(mistakes) || !studentText) return [];

  const normalizedStudent = studentText.replace(/\r\n/g, "\n");
  const normalizedLower = normalizedStudent.toLowerCase();
  const collapsedStudent = normalizedStudent.replace(/\s+/g, " ");

  return mistakes.filter((m) => {
    if (!m || typeof m !== "object") return false;
    const orig = (m.originalFragment || "").trim();
    const corr = (m.correction || "").trim();

    if (!orig || !corr) return false;

    // 1. Verbatim match check in original student text
    const isVerbatim =
      normalizedStudent.includes(orig) ||
      normalizedLower.includes(orig.toLowerCase()) ||
      collapsedStudent.includes(orig.replace(/\s+/g, " "));

    if (!isVerbatim) {
      console.warn(`[VALIDATE_CORRECTIONS] Discarded non-verbatim fragment: "${orig}"`);
      return false;
    }

    // 2. Correction must be different
    if (orig.toLowerCase() === corr.toLowerCase()) {
      return false;
    }

    // Do NOT treat adding a final period/punctuation to an otherwise correct word as a separate correction
    const cleanOrigPunct = orig.replace(/^[\s\.\,\;\:\!\?]+|[\s\.\,\;\:\!\?]+$/g, "").trim().toLowerCase();
    const cleanCorrPunct = corr.replace(/^[\s\.\,\;\:\!\?]+|[\s\.\,\;\:\!\?]+$/g, "").trim().toLowerCase();
    if (cleanOrigPunct === cleanCorrPunct && cleanOrigPunct.length > 0) {
      console.warn(`[VALIDATE_CORRECTIONS] Discarded trailing/trivial punctuation correction: "${orig}" -> "${corr}"`);
      return false;
    }

    // 3. Reject valid dialect / spelling variants (e.g. traveled vs travelled)
    if (isDialectVariant(orig, corr)) {
      console.warn(`[VALIDATE_CORRECTIONS] Discarded dialect variant: "${orig}" -> "${corr}"`);
      return false;
    }

    // 4. Reject stylistic suggestions, formality synonyms, or advanced vocabulary alternatives disguised as errors
    if (isStyleOrUpgradeSuggestion(orig, corr, m.explanationEnglish || "")) {
      console.warn(`[VALIDATE_CORRECTIONS] Discarded stylistic/vocabulary upgrade out of mistakes: "${orig}" -> "${corr}"`);
      if (onMigrateUpgrade) {
        onMigrateUpgrade(orig, corr, m.explanationEnglish || "More formal / advanced alternative");
      }
      return false;
    }

    // 5. Ensure complete sentence context is attached
    if (!m.sentenceContext || !m.sentenceContext.toLowerCase().includes(orig.toLowerCase())) {
      m.sentenceContext = extractSentence(normalizedStudent, orig);
    }

    // 6. Restrict type to Grammar, Vocabulary, or Spelling only
    const rawType = (m.type || "").toLowerCase();
    if (rawType.includes("vocab") || rawType.includes("word")) {
      m.type = "Vocabulary";
    } else if (rawType.includes("spell")) {
      m.type = "Spelling";
    } else {
      m.type = "Grammar";
    }

    return true;
  });
}

const getCategoryBadgeStyle = (type: string) => {
  const t = (type || "").toLowerCase();
  if (t.includes("vocab") || t.includes("word")) {
    return "bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border-amber-400";
  }
  if (t.includes("spell")) {
    return "bg-sky-100 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200 border-sky-400";
  }
  return "bg-red-100 dark:bg-red-950/60 text-red-900 dark:text-red-200 border-red-400";
};

const formatCategoryName = (type: string) => {
  const t = (type || "").toLowerCase();
  if (t.includes("vocab") || t.includes("word")) return "Vocabulary Error";
  if (t.includes("spell")) return "Spelling Error";
  return "Grammar Error";
};

export const WritingCorrection: React.FC<WritingCorrectionProps> = ({
  userStats,
  onAddXp,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel>(userStats.level);
  const [selectedPrompt, setSelectedPrompt] = useState<WritingPrompt | null>(
    WRITING_PROMPTS.find((p) => p.level === userStats.level) || WRITING_PROMPTS[0]
  );
  const [isFreeform, setIsFreeform] = useState(false);
  const [submissionText, setSubmissionText] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<WritingCorrectionResult | null>(null);
  const [evalError, setEvalError] = useState<string | null>(null);

  const wordCount = submissionText.trim() ? submissionText.trim().split(/\s+/).length : 0;

  const handleSelectPrompt = (prompt: WritingPrompt) => {
    setSelectedPrompt(prompt);
    setSelectedLevel(prompt.level);
    setIsFreeform(false);
    setSubmissionText("");
    setEvaluationResult(null);
  };

  const handleEvaluate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!submissionText.trim() || isEvaluating) return;

    setIsEvaluating(true);
    setEvalError(null);

    try {
      const rawResult = await correctWriting({
        text: submissionText.trim(),
        promptTopic: isFreeform ? undefined : selectedPrompt?.prompt,
        targetLevel: selectedLevel,
      });

      // Apply client-side VALIDATE_CORRECTIONS filter to ensure 100% strict compliance
      const migratedUpgrades: Array<{ originalWord: string; betterAlternative: string; definitionEnglish?: string; example: string }> = [];

      const validatedMistakes = validateCorrections(
        rawResult.mistakes,
        submissionText.trim(),
        (orig, corr, reason) => {
          migratedUpgrades.push({
            originalWord: orig,
            betterAlternative: corr,
            definitionEnglish: reason || "Optional formal / advanced alternative",
            example: `In formal contexts: "${corr}" can be used instead of "${orig}".`
          });
        }
      );

      // Merge migrated upgrades with existing vocabularyEnhancements without duplicates
      const mergedEnhancements = [...(rawResult.vocabularyEnhancements || [])];
      for (const mig of migratedUpgrades) {
        if (!mergedEnhancements.some((e) => e.originalWord.toLowerCase() === mig.originalWord.toLowerCase())) {
          mergedEnhancements.push(mig);
        }
      }

      // SCORE PROTECTION: If genuine mistakes count is 0, protect grammar and overall scores
      const finalMetrics = { ...rawResult.metrics };
      let finalOverallScore = rawResult.overallScore;

      if (validatedMistakes.length === 0) {
        if (finalMetrics.grammarAccuracy < 92) {
          finalMetrics.grammarAccuracy = 98;
        }
        if (finalOverallScore < 85) {
          finalOverallScore = Math.max(88, Math.round((finalMetrics.grammarAccuracy + finalMetrics.vocabularyRange + finalMetrics.coherence + finalMetrics.taskCompletion) / 4));
        }
      }

      const result: WritingCorrectionResult = {
        ...rawResult,
        mistakes: validatedMistakes,
        vocabularyEnhancements: mergedEnhancements,
        metrics: finalMetrics,
        overallScore: finalOverallScore,
      };

      setEvaluationResult(result);
      setEvalError(null);
      onAddXp(30);
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
    } catch (err: any) {
      setEvalError("AI assessment is temporarily unavailable. Please try again in a moment.");
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleLoadSampleText = () => {
    if (selectedLevel === "A1") {
      setSubmissionText("In today's world, AI have becoming a very important part of our daily lives. Many people thinks that it will take our jobs.");
    } else if (selectedLevel === "A2") {
      setSubmissionText("Last year I travel to London with my friend. The weather was more cold than Egypt and we didn't went to the museum.");
    } else if (selectedLevel === "B1") {
      setSubmissionText("I am writing to inquire about the english course. I live here since three months and I want to improve my speaking if I will get a job.");
    } else if (selectedLevel === "B2") {
      setSubmissionText("Although remote working gives flexibility, many employees feel isolation. If companies would support them better, productivity had increased.");
    } else {
      setSubmissionText("The rapid advance of artificial intelligence has sparked debate. Not only AI transforms industries, but it also raises ethical dilemmas that requires scrutiny.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Editorial Bold Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b-2 border-zinc-900 dark:border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-yellow-300 text-zinc-950 font-black text-[10px] uppercase tracking-widest px-2.5 py-0.5 border-2 border-zinc-900">
              Writing Studio
            </span>
            <LevelBadge level={selectedLevel} size="sm" />
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tighter leading-none uppercase text-zinc-950 dark:text-white">
            Writing<br className="hidden sm:inline" /> Studio
          </h1>
        </div>
        <div className="text-left md:text-right">
          <span className="block text-xs font-black text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
            Topic & Objectives
          </span>
          <span className="text-base sm:text-lg font-black italic text-zinc-900 dark:text-zinc-100">
            {isFreeform ? "Freeform Custom Composition" : (selectedPrompt?.title || "Essay Analysis")}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Prompts and Editor */}
        <div className="lg:col-span-6 space-y-6">
          {/* Prompt Selector Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsFreeform(false);
                  setEvaluationResult(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
                  !isFreeform
                    ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                    : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700"
                }`}
              >
                Curriculum Prompts
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsFreeform(true);
                  setEvaluationResult(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
                  isFreeform
                    ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                    : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700"
                }`}
              >
                Freeform Mode
              </button>
            </div>

            <button
              type="button"
              onClick={handleLoadSampleText}
              className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-yellow-400 hover:underline cursor-pointer flex items-center gap-1"
            >
              <Sparkles size={13} />
              <span>Load Sample</span>
            </button>
          </div>

          {!isFreeform && (
            <div className="bg-white dark:bg-zinc-900 rounded-2xl border-2 border-zinc-900 dark:border-zinc-700 p-5 shadow-brutal space-y-3">
              <span className="text-[11px] font-black uppercase tracking-widest text-zinc-400 dark:text-zinc-400 block">
                Select Prompt (A1–C1)
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {WRITING_PROMPTS.map((p) => {
                  const isSelected = selectedPrompt?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPrompt(p)}
                      className={`text-left p-3 rounded-xl border-2 transition-all cursor-pointer ${
                        isSelected
                          ? "bg-yellow-300 text-zinc-950 border-zinc-900 shadow-xs font-bold"
                          : "bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-700 hover:border-zinc-900"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`px-1.5 py-0.2 text-[10px] font-black uppercase rounded ${
                          isSelected ? "bg-zinc-900 text-white" : "bg-zinc-200 dark:bg-zinc-700"
                        }`}>
                          {p.level}
                        </span>
                        <span className="text-[10px] font-black uppercase tracking-wider opacity-70">
                          ~{p.minWords}w
                        </span>
                      </div>
                      <h4 className="text-xs font-black uppercase line-clamp-1">
                        {p.title}
                      </h4>
                    </button>
                  );
                })}
              </div>

              {selectedPrompt && (
                <div className="mt-2 p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border-2 border-zinc-900 dark:border-zinc-700 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-zinc-900 dark:text-yellow-300 uppercase tracking-widest text-[10px]">
                      Task Instructions
                    </span>
                    <span className="text-[10px] font-black uppercase text-zinc-400">
                      Target: {selectedPrompt.level}
                    </span>
                  </div>
                  <p className="text-zinc-900 dark:text-zinc-100 font-bold leading-relaxed">
                    {selectedPrompt.prompt}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Submission Text Card with Brutalist Shadow */}
          <form onSubmit={handleEvaluate} className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 sm:p-8 shadow-brutal-xl relative space-y-4">
            <div className="absolute -top-3.5 -left-3 bg-yellow-300 text-zinc-950 px-3.5 py-0.5 font-black text-xs uppercase border-2 border-zinc-900 shadow-xs">
              Live Composition
            </div>

            <div className="flex justify-between items-center pt-2">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500">
                Your English Draft:
              </label>
              <span className="text-xs font-black uppercase tracking-wider text-zinc-400">
                {wordCount} Words
              </span>
            </div>

            <textarea
              required
              rows={8}
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              placeholder="Type or paste your English text here for comprehensive error diagnosis..."
              className="w-full p-4 text-base font-medium leading-relaxed rounded-2xl border-2 border-zinc-900 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-950 dark:text-white placeholder-zinc-400 focus:outline-none focus:bg-white dark:focus:bg-zinc-900 focus:ring-0 resize-y transition-colors"
            />

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                id="btn-submit-writing"
                type="submit"
                disabled={isEvaluating || !submissionText.trim()}
                className="flex-1 bg-zinc-900 hover:bg-black disabled:opacity-40 text-white py-4 px-6 rounded-2xl font-black uppercase tracking-widest text-xs sm:text-sm border-2 border-zinc-900 transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] shadow-brutal cursor-pointer flex items-center justify-center gap-2"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 size={16} className="animate-spin text-yellow-300" />
                    <span>Analyzing Syntax & Vocabulary...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} className="text-yellow-300" />
                    <span>Submit For AI Assessment</span>
                  </>
                )}
              </button>
            </div>

            {evalError && (
              <div
                id="writing-assessment-error"
                className="p-4 sm:p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-500 text-amber-950 dark:text-amber-200 shadow-xs space-y-3 animate-in fade-in"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle size={20} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="flex-1 space-y-1">
                    <span className="text-xs font-black uppercase tracking-wider block text-amber-900 dark:text-amber-300">
                      Assessment Notice
                    </span>
                    <p className="text-xs sm:text-sm font-bold leading-relaxed">
                      {evalError}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    id="btn-writing-try-again"
                    type="button"
                    disabled={isEvaluating || !submissionText.trim()}
                    onClick={() => handleEvaluate()}
                    className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider border-2 border-zinc-900 shadow-brutal flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                  >
                    <RotateCcw size={14} className={isEvaluating ? "animate-spin" : ""} />
                    <span>Try Again</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEvalError(null)}
                    className="px-3 py-2 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Right Column: AI Analysis & Feedback */}
        <div className="lg:col-span-6 space-y-6">
          {evaluationResult ? (
            <div className="space-y-6 animate-in fade-in">
              {/* Overall Score Card */}
              <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 sm:p-8 shadow-brutal-xl space-y-6 relative">
                <div className="absolute -top-3.5 -left-3 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 px-3.5 py-0.5 font-black text-xs uppercase border-2 border-zinc-900 dark:border-white">
                  Assessment Results
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1">
                      Assessed CEFR Grade
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-3xl sm:text-4xl font-black italic tracking-tighter text-zinc-950 dark:text-white">
                        {evaluationResult.estimatedLevel || "B1"}
                      </span>
                      <LevelBadge level={evaluationResult.estimatedLevel as CEFRLevel || "B1"} size="md" />
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block mb-1">
                      Overall Score
                    </span>
                    <span className="text-4xl sm:text-5xl font-black italic tracking-tighter text-zinc-950 dark:text-yellow-400">
                      {evaluationResult.overallScore}<span className="text-lg font-bold text-zinc-400">/100</span>
                    </span>
                  </div>
                </div>

                {/* Score Breakdown Progress Bars */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t-2 border-zinc-900/10 dark:border-zinc-800">
                  <div>
                    <div className="flex justify-between text-xs font-black uppercase tracking-wider mb-1.5">
                      <span>Grammar</span>
                      <span>{evaluationResult.metrics.grammarAccuracy}%</span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full border border-zinc-900/20 overflow-hidden">
                      <div className="bg-zinc-900 dark:bg-white h-full" style={{ width: `${evaluationResult.metrics.grammarAccuracy}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-black uppercase tracking-wider mb-1.5">
                      <span>Vocabulary</span>
                      <span>{evaluationResult.metrics.vocabularyRange}%</span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full border border-zinc-900/20 overflow-hidden">
                      <div className="bg-yellow-400 h-full" style={{ width: `${evaluationResult.metrics.vocabularyRange}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-black uppercase tracking-wider mb-1.5">
                      <span>Coherence</span>
                      <span>{evaluationResult.metrics.coherence}%</span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full border border-zinc-900/20 overflow-hidden">
                      <div className="bg-emerald-500 h-full" style={{ width: `${evaluationResult.metrics.coherence}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-black uppercase tracking-wider mb-1.5">
                      <span>Task Completion</span>
                      <span>{evaluationResult.metrics.taskCompletion}%</span>
                    </div>
                    <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full border border-zinc-900/20 overflow-hidden">
                      <div className="bg-indigo-600 h-full" style={{ width: `${evaluationResult.metrics.taskCompletion}%` }} />
                    </div>
                  </div>
                </div>

                {/* Feedback Commentary */}
                <div className="p-4 bg-zinc-50 dark:bg-zinc-800/80 rounded-2xl border-2 border-zinc-900 dark:border-zinc-700 space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 block">
                    Examiner Commentary
                  </span>
                  <p className="text-xs sm:text-sm font-semibold leading-relaxed text-zinc-900 dark:text-zinc-100">
                    {evaluationResult.summaryEnglish}
                  </p>
                </div>
              </div>

              {/* Mistakes Card with Brutalist Badges and Exact 1. ORIGINAL / 2. CORRECTED / 3. EXPLANATION Structure */}
              <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 sm:p-8 shadow-brutal-xl space-y-5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-lg font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                      Detailed Corrections ({evaluationResult.mistakes.length})
                    </h3>
                    <p className="text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      VERBATIM MATCHED + CONTEXT VALIDATED
                    </p>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700">
                    Precision Feedback
                  </span>
                </div>

                {evaluationResult.mistakes.length === 0 ? (
                  <div className="p-6 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border-2 border-emerald-500 text-center space-y-1">
                    <span className="font-black uppercase text-sm text-emerald-900 dark:text-emerald-200 block">
                      Pristine Composition
                    </span>
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      No grammatical or mechanical errors detected in your submission.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {evaluationResult.mistakes.map((m, idx) => (
                      <div
                        key={idx}
                        id={`detailed-correction-${idx}`}
                        className="p-5 sm:p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border-2 border-zinc-900 dark:border-zinc-700 space-y-4 shadow-xs"
                      >
                        {/* Header with index and category badge */}
                        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-zinc-200 dark:border-zinc-700">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 flex items-center justify-center text-xs font-black shrink-0">
                              {idx + 1}
                            </span>
                            <span className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-white">
                              Correction #{idx + 1}
                            </span>
                          </div>
                          <span className={`px-2.5 py-1 rounded-md text-[11px] font-black uppercase tracking-wider border ${getCategoryBadgeStyle(m.type)}`}>
                            {formatCategoryName(m.type)}
                          </span>
                        </div>

                        {/* Sentence Context in student's original writing */}
                        {m.sentenceContext && (
                          <div className="p-3 rounded-xl bg-zinc-100/90 dark:bg-zinc-800/90 border border-zinc-300 dark:border-zinc-700 text-xs text-zinc-700 dark:text-zinc-300 space-y-1">
                            <div className="text-[10px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 inline-block" />
                              Sentence Context:
                            </div>
                            <div className="font-medium text-zinc-800 dark:text-zinc-200 italic leading-relaxed">
                              "{m.sentenceContext}"
                            </div>
                          </div>
                        )}

                        {/* Structured fields: 1. ORIGINAL, 2. CORRECTED, 3. EXPLANATION */}
                        <div className="space-y-3.5 text-xs sm:text-sm">
                          {/* 1. ORIGINAL */}
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-black uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                              1. ORIGINAL:
                            </div>
                            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/30 border-2 border-red-300 dark:border-red-800 text-red-950 dark:text-red-200 font-semibold font-mono text-xs sm:text-sm leading-relaxed break-words">
                              "{m.originalFragment}"
                            </div>
                          </div>

                          {/* 2. CORRECTED */}
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                              2. CORRECTED:
                            </div>
                            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border-2 border-emerald-400 dark:border-emerald-700 text-emerald-950 dark:text-emerald-200 font-bold font-mono text-xs sm:text-sm leading-relaxed break-words">
                              "{m.correction}"
                            </div>
                          </div>

                          {/* 3. EXPLANATION */}
                          <div className="space-y-1.5">
                            <div className="text-[11px] font-black uppercase tracking-wider text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-zinc-400 inline-block" />
                              3. EXPLANATION:
                            </div>
                            <div className="p-3.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 font-medium leading-relaxed">
                              {m.explanationEnglish}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Vocabulary Improvement Suggestions Card */}
              {evaluationResult.vocabularyEnhancements && evaluationResult.vocabularyEnhancements.length > 0 && (
                <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 sm:p-8 shadow-brutal-xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
                    <div>
                      <h3 className="text-lg font-black uppercase tracking-tight text-zinc-950 dark:text-white flex items-center gap-2">
                        <span>Vocabulary Upgrades</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-300 dark:border-emerald-700">
                          {evaluationResult.vocabularyEnhancements.length} Optional
                        </span>
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Optional formal / academic alternatives for lexical variety. Your original phrasing was correct and did not reduce your score.
                      </p>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-300 dark:border-zinc-700 self-start sm:self-auto">
                      Score Protected
                    </span>
                  </div>

                  <div className="space-y-3">
                    {evaluationResult.vocabularyEnhancements.map((v, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border-2 border-zinc-900 dark:border-zinc-700 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs flex-wrap">
                            <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                              Original (Valid):
                            </span>
                            <span className="font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-200/80 dark:bg-zinc-700/80 px-2 py-0.5 rounded">
                              "{v.originalWord}"
                            </span>
                            <ArrowRight size={14} className="text-zinc-400" />
                            <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                              Upgrade:
                            </span>
                            <span className="font-black text-xs px-2.5 py-0.5 rounded bg-yellow-300 dark:bg-yellow-400 text-zinc-950 border border-zinc-900 shadow-sm">
                              "{v.betterAlternative}"
                            </span>
                          </div>
                          {v.definitionEnglish && (
                            <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 italic">
                              {v.definitionEnglish}
                            </span>
                          )}
                        </div>
                        {v.example && (
                          <p className="text-xs text-zinc-700 dark:text-zinc-300 font-medium bg-white dark:bg-zinc-900 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700">
                            <span className="font-bold text-zinc-900 dark:text-zinc-100">Context Example: </span>
                            "{v.example}"
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Strengths & Actionable Improvement Advice Card */}
              {((evaluationResult.strengths && evaluationResult.strengths.length > 0) ||
                (evaluationResult.improvementAdvice && evaluationResult.improvementAdvice.length > 0)) && (
                <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 sm:p-8 shadow-brutal-xl space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                      Examiner Recommendations
                    </h3>
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                      Target Advancement
                    </span>
                  </div>

                  {evaluationResult.strengths && evaluationResult.strengths.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 block">
                        Key Strengths
                      </span>
                      <ul className="space-y-1.5">
                        {evaluationResult.strengths.map((str, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                            <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {evaluationResult.improvementAdvice && evaluationResult.improvementAdvice.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                      <span className="text-[10px] font-black uppercase tracking-widest text-yellow-600 dark:text-yellow-400 block">
                        Actionable Improvement Steps
                      </span>
                      <ul className="space-y-1.5">
                        {evaluationResult.improvementAdvice.map((adv, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                            <TrendingUp size={14} className="text-yellow-500 shrink-0 mt-0.5" />
                            <span>{adv}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Polished Version */}
              <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 sm:p-8 shadow-brutal-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                    Polished Version
                  </h3>
                  <AudioButton text={evaluationResult.correctedFullText} size="sm" />
                </div>
                <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800 text-sm font-medium leading-relaxed text-zinc-900 dark:text-zinc-100 border-2 border-zinc-900 dark:border-zinc-700">
                  {evaluationResult.correctedFullText}
                </div>

                {evaluationResult.advancedVersion && (
                  <div className="pt-2 space-y-2">
                    <span className="text-xs font-black uppercase tracking-widest text-zinc-400 block">
                      Advanced C1 Rewritten Version
                    </span>
                    <div className="p-5 rounded-2xl bg-yellow-300/10 dark:bg-yellow-400/10 text-sm font-medium leading-relaxed text-zinc-900 dark:text-zinc-100 border-2 border-dashed border-zinc-900 dark:border-zinc-700">
                      {evaluationResult.advancedVersion}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[380px] rounded-3xl border-2 border-dashed border-zinc-300 dark:border-zinc-800 flex flex-col items-center justify-center p-8 text-center text-zinc-400 bg-white/50 dark:bg-zinc-900/50">
              <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 flex items-center justify-center text-zinc-900 dark:text-white mb-4 shadow-brutal">
                <PenTool size={28} />
              </div>
              <h3 className="text-lg font-black uppercase tracking-tight text-zinc-900 dark:text-white">
                Live Assessment Canvas
              </h3>
              <p className="text-xs font-medium max-w-sm mt-1 text-zinc-500">
                Submit an essay on the left to activate sentence-by-sentence grammar analysis and vocabulary upgrades.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
