import React, { useState } from "react";
import {
  Sparkles,
  Volume2,
  Bookmark,
  BookmarkCheck,
  RotateCw,
  CheckCircle2,
  XCircle,
  Search,
  BookOpen,
  Plus,
  Loader2,
  Layers,
  Award,
  ChevronLeft,
  ChevronRight,
  Check,
  MessageSquare,
  HelpCircle,
  ListFilter,
  CheckSquare,
  PenTool,
  ArrowRight,
  RefreshCw,
  Trophy,
  Star,
  Zap,
  Info
} from "lucide-react";
import {
  CEFRLevel,
  VocabularyWord,
  UserStats,
  VocabularyCategory
} from "../types";
import { VOCABULARY_DATA, CEFR_LEVELS_INFO } from "../data/curriculumData";
import { LevelBadge } from "./LevelBadge";
import { AudioButton } from "./AudioButton";
import { exploreVocabulary } from "../services/api";
import confetti from "canvas-confetti";

interface VocabularyBuilderProps {
  userStats: UserStats;
  onAddXp: (amount: number) => void;
  onSaveWord: (wordId: string) => void;
}

const CATEGORIES: { id: string; label: string; icon?: string }[] = [
  { id: "all", label: "All Categories" },
  { id: "Daily Life", label: "Daily Life" },
  { id: "Work", label: "Work" },
  { id: "Travel", label: "Travel" },
  { id: "Education", label: "Education" },
  { id: "Business", label: "Business" },
  { id: "Technology", label: "Technology" },
  { id: "Communication", label: "Communication" },
  { id: "Common Phrases", label: "Common Phrases" },
];

export const VocabularyBuilder: React.FC<VocabularyBuilderProps> = ({
  userStats,
  onAddXp,
  onSaveWord,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel>(userStats.level);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"flashcards" | "practice_lab" | "grid" | "ai_explorer">("flashcards");
  const [searchTerm, setSearchTerm] = useState("");

  // Flashcard State
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardTab, setCardTab] = useState<"details" | "dialogue" | "exercises">("details");
  const [learnedWords, setLearnedWords] = useState<Set<string>>(new Set());

  // In-Card Quick Exercise States (keyed by word id)
  const [cardPracticeAnswers, setCardPracticeAnswers] = useState<Record<string, string>>({});
  const [cardPracticeSubmitted, setCardPracticeSubmitted] = useState<Record<string, boolean>>({});
  const [cardMcqAnswers, setCardMcqAnswers] = useState<Record<string, number>>({});
  const [cardFillAnswers, setCardFillAnswers] = useState<Record<string, string>>({});
  const [awardedVocabItems, setAwardedVocabItems] = useState<Set<string>>(new Set());

  // AI Explorer State
  const [customTopic, setCustomTopic] = useState("");
  const [isExploring, setIsExploring] = useState(false);
  const [customVocabList, setCustomVocabList] = useState<VocabularyWord[]>([]);
  const [explorerError, setExplorerError] = useState<string | null>(null);

  // Practice Lab (Activity System) State
  const [labActivityType, setLabActivityType] = useState<"mcq" | "fill_blank" | "mixed">("mixed");
  const [labStepIndex, setLabStepIndex] = useState(0);
  const [labAnswers, setLabAnswers] = useState<Array<{
    wordId: string;
    word: string;
    questionType: "mcq" | "fill_blank" | "definition";
    prompt: string;
    chosen: string;
    correct: string;
    isCorrect: boolean;
    explanation: string;
  }>>([]);
  const [labCurrentSelection, setLabCurrentSelection] = useState<string | null>(null);
  const [isLabAnswerSubmitted, setIsLabAnswerSubmitted] = useState(false);
  const [isLabFinished, setIsLabFinished] = useState(false);

  // Filter words
  const baseWords = [...customVocabList, ...VOCABULARY_DATA];
  const levelWords = baseWords.filter((w) => w.level === selectedLevel);
  const categoryWords = selectedCategory === "all"
    ? levelWords
    : levelWords.filter((w) => w.category?.toLowerCase() === selectedCategory.toLowerCase());

  const displayedWords = categoryWords.filter((w) => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    return (
      w.word.toLowerCase().includes(q) ||
      w.definitionEnglish.toLowerCase().includes(q) ||
      w.category?.toLowerCase().includes(q) ||
      w.collocations?.some((c) => c.toLowerCase().includes(q)) ||
      w.synonyms?.some((s) => s.toLowerCase().includes(q))
    );
  });

  const currentFlashcard = displayedWords[currentCardIndex] || displayedWords[0];

  const handleNextCard = () => {
    setIsFlipped(false);
    setCardTab("details");
    if (currentCardIndex < displayedWords.length - 1) {
      setCurrentCardIndex((prev) => prev + 1);
    } else {
      setCurrentCardIndex(0);
    }
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setCardTab("details");
    if (currentCardIndex > 0) {
      setCurrentCardIndex((prev) => prev - 1);
    } else {
      setCurrentCardIndex(displayedWords.length - 1);
    }
  };

  const handleMarkLearned = (wordId: string) => {
    const nextState = new Set(learnedWords);
    if (nextState.has(wordId)) {
      nextState.delete(wordId);
    } else {
      nextState.add(wordId);
      onAddXp(20);
      confetti({ particleCount: 25, spread: 45, origin: { y: 0.8 } });
    }
    setLearnedWords(nextState);
  };

  const handleExploreCustomTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTopic.trim()) return;

    setIsExploring(true);
    setExplorerError(null);

    try {
      const result = await exploreVocabulary({
        topic: customTopic.trim(),
        level: selectedLevel,
        count: 6,
      });

      const formatted: VocabularyWord[] = (result.words || []).map((w: any, idx: number) => ({
        id: `custom-${Date.now()}-${idx}`,
        word: w.word,
        phonetic: w.phonetic,
        partOfSpeech: w.partOfSpeech,
        level: selectedLevel,
        category: (w.category as VocabularyCategory) || (customTopic.trim() as VocabularyCategory),
        definitionEnglish: w.definitionEnglish,
        exampleSentence: w.exampleSentence,
        exampleSentences: w.exampleSentences || [w.exampleSentence],
        collocations: w.collocations || [],
        synonyms: w.synonyms || [],
        antonyms: w.antonyms || [],
        memoryTip: w.memoryTip,
        dialogue: w.dialogue || [],
        practiceQuestion: w.practiceQuestion,
        multipleChoiceQuestion: w.multipleChoiceQuestion,
        fillInBlankExercise: w.fillInBlankExercise,
      }));

      setCustomVocabList((prev) => [...formatted, ...prev]);
      onAddXp(25);
      setViewMode("flashcards");
      setCurrentCardIndex(0);
      confetti({ particleCount: 40, spread: 60 });
    } catch (err: any) {
      setExplorerError(err.message || "Failed to generate vocabulary words");
    } finally {
      setIsExploring(false);
    }
  };

  // ----------------------------------------------------
  // Practice Lab Questions Generation
  // ----------------------------------------------------
  const labQuestionsPool = displayedWords.map((word) => {
    if (labActivityType === "mcq" && word.multipleChoiceQuestion) {
      return {
        wordId: word.id,
        word: word.word,
        type: "mcq" as const,
        prompt: word.multipleChoiceQuestion.question,
        options: word.multipleChoiceQuestion.options,
        correctAnswer: word.multipleChoiceQuestion.options[word.multipleChoiceQuestion.correctIndex],
        explanation: word.multipleChoiceQuestion.explanation,
      };
    }

    if (labActivityType === "fill_blank" && word.fillInBlankExercise) {
      return {
        wordId: word.id,
        word: word.word,
        type: "fill_blank" as const,
        prompt: word.fillInBlankExercise.sentenceWithBlank,
        options: word.fillInBlankExercise.options,
        correctAnswer: word.fillInBlankExercise.correctAnswer,
        explanation: word.fillInBlankExercise.explanation,
      };
    }

    // Default mixed: prefer MCQ if available, else Fill-in-the-blank, else Definition matcher
    if (word.multipleChoiceQuestion) {
      return {
        wordId: word.id,
        word: word.word,
        type: "mcq" as const,
        prompt: word.multipleChoiceQuestion.question,
        options: word.multipleChoiceQuestion.options,
        correctAnswer: word.multipleChoiceQuestion.options[word.multipleChoiceQuestion.correctIndex],
        explanation: word.multipleChoiceQuestion.explanation,
      };
    } else if (word.fillInBlankExercise) {
      return {
        wordId: word.id,
        word: word.word,
        type: "fill_blank" as const,
        prompt: word.fillInBlankExercise.sentenceWithBlank,
        options: word.fillInBlankExercise.options,
        correctAnswer: word.fillInBlankExercise.correctAnswer,
        explanation: word.fillInBlankExercise.explanation,
      };
    } else {
      const wrongDefs = displayedWords
        .filter((w) => w.id !== word.id)
        .map((w) => w.definitionEnglish)
        .slice(0, 3);
      const allOptions = [word.definitionEnglish, ...wrongDefs].sort();
      return {
        wordId: word.id,
        word: word.word,
        type: "definition" as const,
        prompt: `Select the correct definition for "${word.word}":`,
        options: allOptions,
        correctAnswer: word.definitionEnglish,
        explanation: `"${word.word}" means: ${word.definitionEnglish}`,
      };
    }
  });

  const activeLabQuestion = labQuestionsPool[labStepIndex] || labQuestionsPool[0];

  const handleSelectLabAnswer = (option: string) => {
    if (isLabAnswerSubmitted) return;
    setLabCurrentSelection(option);
    setIsLabAnswerSubmitted(true);

    const isCorrect = option.trim().toLowerCase() === activeLabQuestion.correctAnswer.trim().toLowerCase();
    const itemKey = `lab-${activeLabQuestion.wordId}-${activeLabQuestion.type}-${labStepIndex}`;
    if (isCorrect) {
      if (!awardedVocabItems.has(itemKey)) {
        setAwardedVocabItems((prev) => new Set(prev).add(itemKey));
        onAddXp(15);
      }
      setLabAnswers((prev) => [
        ...prev,
        {
          wordId: activeLabQuestion.wordId,
          word: activeLabQuestion.word,
          questionType: activeLabQuestion.type,
          prompt: activeLabQuestion.prompt,
          chosen: option,
          correct: activeLabQuestion.correctAnswer,
          isCorrect: true,
          explanation: activeLabQuestion.explanation,
        },
      ]);
    }
  };

  const handleTryAgainLab = () => {
    setLabCurrentSelection(null);
    setIsLabAnswerSubmitted(false);
  };

  const handleNextLabQuestion = () => {
    setLabCurrentSelection(null);
    setIsLabAnswerSubmitted(false);

    if (labStepIndex < labQuestionsPool.length - 1) {
      setLabStepIndex((prev) => prev + 1);
    } else {
      setIsLabFinished(true);
      const totalCorrect = labAnswers.filter((a) => a.isCorrect).length;
      if (totalCorrect >= Math.ceil(labQuestionsPool.length * 0.7)) {
        confetti({ particleCount: 60, spread: 80 });
      }
    }
  };

  const handleRestartLab = () => {
    setLabStepIndex(0);
    setLabAnswers([]);
    setLabCurrentSelection(null);
    setIsLabAnswerSubmitted(false);
    setIsLabFinished(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Branding */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b-2 border-zinc-900 dark:border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-yellow-300 text-zinc-950 font-black text-[10px] uppercase tracking-widest px-2.5 py-0.5 border-2 border-zinc-900">
              Interactive Vocabulary System
            </span>
            <LevelBadge level={selectedLevel} size="sm" />
            <span className="text-xs font-bold text-zinc-500">
              Ms Hasnaa Mahmoud
            </span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tighter leading-none uppercase text-zinc-950 dark:text-white">
            Vocabulary<br className="hidden sm:inline" /> Builder
          </h1>
        </div>

        {/* View Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="btn-view-flashcards"
            onClick={() => setViewMode("flashcards")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
              viewMode === "flashcards"
                ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900"
            }`}
          >
            <BookOpen size={14} />
            <span>Interactive Cards</span>
          </button>

          <button
            type="button"
            id="btn-view-practice"
            onClick={() => {
              setViewMode("practice_lab");
              handleRestartLab();
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
              viewMode === "practice_lab"
                ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900"
            }`}
          >
            <CheckSquare size={14} />
            <span>Practice & Exercises</span>
          </button>

          <button
            type="button"
            id="btn-view-grid"
            onClick={() => setViewMode("grid")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
              viewMode === "grid"
                ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900"
            }`}
          >
            <Layers size={14} />
            <span>Lexicon Dictionary</span>
          </button>

          <button
            type="button"
            id="btn-view-explorer"
            onClick={() => setViewMode("ai_explorer")}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
              viewMode === "ai_explorer"
                ? "bg-yellow-300 text-zinc-950 border-zinc-900 shadow-brutal"
                : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900"
            }`}
          >
            <Sparkles size={14} className="text-zinc-950" />
            <span>AI Explorer</span>
          </button>
        </div>
      </div>

      {/* Adaptive Level Selector & Search Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* CEFR Level selector */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            <span className="text-xs font-black uppercase tracking-widest text-zinc-400 mr-1 hidden sm:inline">
              Level:
            </span>
            {(["A1", "A2", "B1", "B2", "C1"] as CEFRLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                id={`btn-level-${lvl}`}
                onClick={() => {
                  setSelectedLevel(lvl);
                  setCurrentCardIndex(0);
                  handleRestartLab();
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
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

          {/* Search Bar */}
          <div className="relative min-w-[260px]">
            <Search size={16} className="absolute left-3.5 top-3 text-zinc-400" />
            <input
              type="text"
              id="input-vocab-search"
              placeholder="Search words, meanings, collocations..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentCardIndex(0);
              }}
              className="w-full pl-10 pr-4 py-2 text-xs font-bold rounded-xl border-2 border-zinc-900 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white placeholder-zinc-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
          <ListFilter size={14} className="text-zinc-400 shrink-0 mr-1" />
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory.toLowerCase() === cat.id.toLowerCase();
            return (
              <button
                key={cat.id}
                type="button"
                id={`btn-category-${cat.id.replace(/\s+/g, "-").toLowerCase()}`}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setCurrentCardIndex(0);
                }}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all border cursor-pointer ${
                  isSelected
                    ? "bg-yellow-300 text-zinc-950 border-zinc-900 shadow-xs"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700 hover:text-zinc-950 dark:hover:text-white hover:border-zinc-400"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* VIEW 1: INTERACTIVE FLASHCARD SYSTEM */}
      {viewMode === "flashcards" && (
        <div className="max-w-3xl mx-auto space-y-6">
          {displayedWords.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal space-y-4">
              <BookOpen size={48} className="mx-auto text-zinc-400" />
              <h3 className="text-xl font-black uppercase text-zinc-900 dark:text-white">
                No vocabulary words match your filter
              </h3>
              <p className="text-sm text-zinc-500">
                Try selecting "All Categories" or adjusting your search term.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchTerm("");
                }}
                className="px-5 py-2.5 rounded-xl bg-zinc-900 text-white font-bold text-xs uppercase"
              >
                Reset Filters
              </button>
            </div>
          ) : currentFlashcard && (
            <>
              {/* Card Meta & Navigation Header */}
              <div className="flex items-center justify-between text-xs font-black uppercase text-zinc-400">
                <div className="flex items-center gap-2">
                  <span className="bg-zinc-900 text-white px-2.5 py-1 rounded-md text-[11px]">
                    Card {currentCardIndex + 1} / {displayedWords.length}
                  </span>
                  {learnedWords.has(currentFlashcard.id) && (
                    <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 px-2 py-0.5 rounded text-[10px] font-black flex items-center gap-1">
                      <CheckCircle2 size={12} /> Learned
                    </span>
                  )}
                </div>
                <span className="bg-yellow-100 dark:bg-yellow-950/50 text-yellow-900 dark:text-yellow-200 px-3 py-1 rounded-lg border border-yellow-300 dark:border-yellow-700">
                  {currentFlashcard.category || "General"}
                </span>
              </div>

              {/* Main Card Container */}
              <div className="rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl overflow-hidden transition-all">
                {/* Top Action Bar */}
                <div className="p-6 border-b-2 border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-800/30">
                  <div className="flex items-center gap-2">
                    <LevelBadge level={currentFlashcard.level} size="sm" />
                    <span className="text-[11px] font-black uppercase tracking-wider text-zinc-500 bg-white dark:bg-zinc-800 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-700">
                      {currentFlashcard.partOfSpeech}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Audio Pronunciation */}
                    <AudioButton text={currentFlashcard.word} size="md" label="Pronounce" />

                    {/* Bookmark Button */}
                    <button
                      type="button"
                      id="btn-bookmark-word"
                      onClick={() => onSaveWord(currentFlashcard.id)}
                      className="p-2.5 rounded-xl bg-white dark:bg-zinc-800 hover:bg-yellow-300 dark:hover:bg-yellow-400 text-zinc-900 dark:text-zinc-100 hover:text-zinc-950 border border-zinc-300 dark:border-zinc-700 transition-colors"
                      title={userStats.savedWords.includes(currentFlashcard.id) ? "Remove Bookmark" : "Bookmark Word"}
                    >
                      {userStats.savedWords.includes(currentFlashcard.id) ? (
                        <BookmarkCheck size={18} className="fill-yellow-400 text-zinc-950" />
                      ) : (
                        <Bookmark size={18} />
                      )}
                    </button>

                    {/* Mark as Learned Button */}
                    <button
                      type="button"
                      id="btn-mark-learned"
                      onClick={() => handleMarkLearned(currentFlashcard.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
                        learnedWords.has(currentFlashcard.id)
                          ? "bg-emerald-500 text-white border-zinc-900 shadow-xs"
                          : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900"
                      }`}
                    >
                      <CheckCircle2 size={15} />
                      <span className="hidden sm:inline">
                        {learnedWords.has(currentFlashcard.id) ? "Learned (+20 XP)" : "Mark Learned"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Main Card Hero (Word + Phonetic) */}
                <div className="p-8 sm:p-10 text-center space-y-3 border-b-2 border-zinc-100 dark:border-zinc-800">
                  <h2 className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                    {currentFlashcard.word}
                  </h2>
                  {currentFlashcard.phonetic && (
                    <p className="text-base font-mono text-zinc-500 tracking-wide">
                      {currentFlashcard.phonetic}
                    </p>
                  )}
                  <p className="text-base sm:text-lg font-bold text-zinc-800 dark:text-zinc-200 max-w-xl mx-auto pt-2">
                    {currentFlashcard.definitionEnglish}
                  </p>
                </div>

                {/* Sub-Tabs: Details & Collocations vs. Dialogue vs. Quick Exercises */}
                <div className="flex border-b-2 border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800/50">
                  <button
                    type="button"
                    onClick={() => setCardTab("details")}
                    className={`flex-1 py-3 text-xs font-black uppercase tracking-wider transition-all border-b-2 cursor-pointer ${
                      cardTab === "details"
                        ? "border-zinc-900 text-zinc-950 dark:text-white bg-white dark:bg-zinc-900"
                        : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                    }`}
                  >
                    Examples & Collocations
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardTab("dialogue")}
                    className={`flex-1 py-3 text-xs font-black uppercase tracking-wider transition-all border-b-2 cursor-pointer flex items-center justify-center gap-1.5 ${
                      cardTab === "dialogue"
                        ? "border-zinc-900 text-zinc-950 dark:text-white bg-white dark:bg-zinc-900"
                        : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                    }`}
                  >
                    <MessageSquare size={13} />
                    <span>Dialogue</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardTab("exercises")}
                    className={`flex-1 py-3 text-xs font-black uppercase tracking-wider transition-all border-b-2 cursor-pointer flex items-center justify-center gap-1.5 ${
                      cardTab === "exercises"
                        ? "border-zinc-900 text-zinc-950 dark:text-white bg-white dark:bg-zinc-900"
                        : "border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                    }`}
                  >
                    <HelpCircle size={13} />
                    <span>Quick Exercises</span>
                  </button>
                </div>

                {/* TAB 1: DETAILS */}
                {cardTab === "details" && (
                  <div className="p-6 sm:p-8 space-y-6">
                    {/* Example Sentences */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-black uppercase tracking-widest text-zinc-400 block">
                        Example Sentences
                      </span>
                      <div className="space-y-2">
                        {(currentFlashcard.exampleSentences && currentFlashcard.exampleSentences.length > 0
                          ? currentFlashcard.exampleSentences
                          : [currentFlashcard.exampleSentence]
                        ).map((sentence, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 flex items-start justify-between gap-2"
                          >
                            <p className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                              "{sentence}"
                            </p>
                            <AudioButton text={sentence} size="sm" />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Collocations */}
                    {currentFlashcard.collocations && currentFlashcard.collocations.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[11px] font-black uppercase tracking-widest text-zinc-400 block">
                          Common Collocations
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {currentFlashcard.collocations.map((col, idx) => (
                            <span
                              key={idx}
                              className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-bold border border-zinc-300 dark:border-zinc-700"
                            >
                              {col}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Synonyms and Antonyms */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {currentFlashcard.synonyms && currentFlashcard.synonyms.length > 0 && (
                        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 space-y-2">
                          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-800 dark:text-emerald-300 block">
                            Synonyms
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {currentFlashcard.synonyms.map((syn, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-lg bg-white dark:bg-zinc-800 text-emerald-900 dark:text-emerald-200 text-xs font-bold border border-emerald-300 dark:border-emerald-700"
                              >
                                {syn}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {currentFlashcard.antonyms && currentFlashcard.antonyms.length > 0 && (
                        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 space-y-2">
                          <span className="text-[10px] font-black uppercase tracking-widest text-rose-800 dark:text-rose-300 block">
                            Antonyms
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {currentFlashcard.antonyms.map((ant, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-lg bg-white dark:bg-zinc-800 text-rose-900 dark:text-rose-200 text-xs font-bold border border-rose-300 dark:border-rose-700"
                              >
                                {ant}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Memory Tip */}
                    {currentFlashcard.memoryTip && (
                      <div className="p-4 rounded-2xl bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-400 text-xs text-yellow-950 dark:text-yellow-200 font-medium flex items-start gap-2">
                        <Info size={16} className="text-yellow-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-black uppercase tracking-wider block mb-0.5">
                            Teacher's Tip:
                          </strong>
                          {currentFlashcard.memoryTip}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 2: DIALOGUE */}
                {cardTab === "dialogue" && (
                  <div className="p-6 sm:p-8 space-y-4">
                    <span className="text-[11px] font-black uppercase tracking-widest text-zinc-400 block">
                      Contextual Dialogue
                    </span>
                    {currentFlashcard.dialogue && currentFlashcard.dialogue.length > 0 ? (
                      <div className="space-y-3">
                        {currentFlashcard.dialogue.map((turn, idx) => {
                          const isEven = idx % 2 === 0;
                          return (
                            <div
                              key={idx}
                              className={`p-4 rounded-2xl border-2 ${
                                isEven
                                  ? "bg-zinc-50 dark:bg-zinc-800 border-zinc-900 dark:border-zinc-700"
                                  : "bg-yellow-50 dark:bg-yellow-950/30 border-yellow-400"
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-white">
                                  {turn.speaker}
                                </span>
                                <AudioButton text={turn.text} size="sm" />
                              </div>
                              <p className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                "{turn.text}"
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-zinc-500 italic">
                        No dialogue available for this word yet.
                      </p>
                    )}
                  </div>
                )}

                {/* TAB 3: QUICK EXERCISES */}
                {cardTab === "exercises" && (
                  <div className="p-6 sm:p-8 space-y-6">
                    {/* 1. Practice Question */}
                    {currentFlashcard.practiceQuestion && (
                      <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-widest bg-yellow-300 text-zinc-950 px-2 py-0.5 rounded border border-zinc-900">
                            1. Quick Practice Question
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">
                          {currentFlashcard.practiceQuestion.prompt}
                        </p>
                        {currentFlashcard.practiceQuestion.hint && (
                          <p className="text-[11px] text-zinc-500 italic">
                            Hint: {currentFlashcard.practiceQuestion.hint}
                          </p>
                        )}

                        <div className="space-y-2 pt-2">
                          <textarea
                            rows={2}
                            placeholder="Type your own sentence here..."
                            value={cardPracticeAnswers[currentFlashcard.id] || ""}
                            onChange={(e) =>
                              setCardPracticeAnswers((prev) => ({
                                ...prev,
                                [currentFlashcard.id]: e.target.value,
                              }))
                            }
                            className="w-full p-3 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs text-zinc-950 dark:text-white font-medium focus:outline-none"
                          />

                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => {
                                setCardPracticeSubmitted((prev) => ({
                                  ...prev,
                                  [currentFlashcard.id]: true,
                                }));
                                const itemKey = `card-practice-${currentFlashcard.id}`;
                                if (!awardedVocabItems.has(itemKey)) {
                                  setAwardedVocabItems((prev) => new Set(prev).add(itemKey));
                                  onAddXp(15);
                                  confetti({ particleCount: 20, spread: 40 });
                                }
                              }}
                              disabled={!cardPracticeAnswers[currentFlashcard.id]?.trim() || cardPracticeSubmitted[currentFlashcard.id]}
                              className="px-4 py-2 rounded-xl bg-zinc-900 text-white hover:bg-black disabled:opacity-50 text-[11px] font-black uppercase tracking-wider border border-zinc-900 cursor-pointer"
                            >
                              Check Model Answer (+15 XP)
                            </button>
                          </div>

                          {cardPracticeSubmitted[currentFlashcard.id] && (
                            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-700 text-xs space-y-1">
                              <span className="text-[10px] font-black uppercase text-emerald-800 dark:text-emerald-300 block">
                                Sample Model Answer:
                              </span>
                              <p className="font-bold text-emerald-900 dark:text-emerald-100">
                                "{currentFlashcard.practiceQuestion.sampleAnswer}"
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* 2. Multiple Choice Question */}
                    {currentFlashcard.multipleChoiceQuestion && (
                      <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 space-y-3">
                        <span className="text-[10px] font-black uppercase tracking-widest bg-yellow-300 text-zinc-950 px-2 py-0.5 rounded border border-zinc-900">
                          2. Multiple-Choice Question
                        </span>
                        <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white">
                          {currentFlashcard.multipleChoiceQuestion.question}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                          {currentFlashcard.multipleChoiceQuestion.options.map((option, optIdx) => {
                            const chosenIdx = cardMcqAnswers[currentFlashcard.id];
                            const isAnswered = chosenIdx !== undefined;
                            const isSelected = chosenIdx === optIdx;
                            const isCorrect = optIdx === currentFlashcard.multipleChoiceQuestion!.correctIndex;

                            let btnStyle = "bg-white dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900 text-zinc-900 dark:text-zinc-100";
                            if (isAnswered) {
                              if (isSelected && isCorrect) {
                                btnStyle = "bg-emerald-500 text-white border-zinc-900 font-bold";
                              } else if (isSelected && !isCorrect) {
                                btnStyle = "bg-rose-500 text-white border-zinc-900 font-bold";
                              } else {
                                btnStyle = "opacity-40 bg-zinc-100 dark:bg-zinc-800 border-transparent text-zinc-500";
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={isAnswered}
                                onClick={() => {
                                  setCardMcqAnswers((prev) => ({
                                    ...prev,
                                    [currentFlashcard.id]: optIdx,
                                  }));
                                  if (optIdx === currentFlashcard.multipleChoiceQuestion!.correctIndex) {
                                    const itemKey = `card-mcq-${currentFlashcard.id}`;
                                    if (!awardedVocabItems.has(itemKey)) {
                                      setAwardedVocabItems((prev) => new Set(prev).add(itemKey));
                                      onAddXp(15);
                                      confetti({ particleCount: 20, spread: 40 });
                                    }
                                  }
                                }}
                                className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all cursor-pointer flex items-center justify-between ${btnStyle}`}
                              >
                                <span>{option}</span>
                                {isAnswered && isSelected && isCorrect && <Check size={14} />}
                                {isAnswered && isSelected && !isCorrect && <XCircle size={14} />}
                              </button>
                            );
                          })}
                        </div>

                        {cardMcqAnswers[currentFlashcard.id] !== undefined && (
                          <div className="pt-2">
                            {cardMcqAnswers[currentFlashcard.id] === currentFlashcard.multipleChoiceQuestion.correctIndex ? (
                              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-700 text-xs">
                                <span className="font-black text-emerald-900 dark:text-emerald-300 block mb-1">Correct! +15 XP</span>
                                <p className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                                  {currentFlashcard.multipleChoiceQuestion.explanation}
                                </p>
                              </div>
                            ) : (
                              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-700 text-xs flex items-center justify-between gap-3">
                                <div>
                                  <span className="font-black text-rose-800 dark:text-rose-300 block">Incorrect</span>
                                  <span className="text-[11px] text-zinc-600 dark:text-zinc-300">Try again to choose the right answer.</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCardMcqAnswers((prev) => {
                                      const next = { ...prev };
                                      delete next[currentFlashcard.id];
                                      return next;
                                    });
                                  }}
                                  className="px-3 py-1.5 rounded-lg text-xs font-black uppercase text-zinc-900 dark:text-zinc-100 bg-zinc-200 dark:bg-zinc-700 border border-zinc-900 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors shrink-0 cursor-pointer"
                                >
                                  Try Again
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* 3. Fill in the Blank Exercise */}
                    {currentFlashcard.fillInBlankExercise && (
                      <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 space-y-3">
                        <span className="text-[10px] font-black uppercase tracking-widest bg-yellow-300 text-zinc-950 px-2 py-0.5 rounded border border-zinc-900">
                          3. Fill-in-the-Blank Exercise
                        </span>
                        <p className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white leading-relaxed">
                          {currentFlashcard.fillInBlankExercise.sentenceWithBlank}
                        </p>

                        <div className="flex flex-wrap gap-2 pt-2">
                          {currentFlashcard.fillInBlankExercise.options.map((opt, optIdx) => {
                            const chosenOpt = cardFillAnswers[currentFlashcard.id];
                            const isAnswered = chosenOpt !== undefined;
                            const isSelected = chosenOpt === opt;
                            const isCorrect = opt.toLowerCase() === currentFlashcard.fillInBlankExercise!.correctAnswer.toLowerCase();

                            let btnStyle = "bg-white dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:border-zinc-900";
                            if (isAnswered) {
                              if (isSelected && isCorrect) {
                                btnStyle = "bg-emerald-500 text-white border-zinc-900 font-bold";
                              } else if (isSelected && !isCorrect) {
                                btnStyle = "bg-rose-500 text-white border-zinc-900 font-bold";
                              } else {
                                btnStyle = "opacity-40 bg-zinc-100 dark:bg-zinc-800 border-transparent text-zinc-500";
                              }
                            }

                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={isAnswered}
                                onClick={() => {
                                  setCardFillAnswers((prev) => ({
                                    ...prev,
                                    [currentFlashcard.id]: opt,
                                  }));
                                  if (opt.toLowerCase() === currentFlashcard.fillInBlankExercise!.correctAnswer.toLowerCase()) {
                                    const itemKey = `card-fill-${currentFlashcard.id}`;
                                    if (!awardedVocabItems.has(itemKey)) {
                                      setAwardedVocabItems((prev) => new Set(prev).add(itemKey));
                                      onAddXp(15);
                                      confetti({ particleCount: 20, spread: 40 });
                                    }
                                  }
                                }}
                                className={`px-4 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>

                        {cardFillAnswers[currentFlashcard.id] !== undefined && (
                          <div className="pt-2">
                            {cardFillAnswers[currentFlashcard.id]?.toLowerCase() === currentFlashcard.fillInBlankExercise.correctAnswer.toLowerCase() ? (
                              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-700 text-xs">
                                <span className="font-black text-emerald-900 dark:text-emerald-300 block mb-1">Correct! +15 XP</span>
                                <p className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                                  {currentFlashcard.fillInBlankExercise.explanation}
                                </p>
                              </div>
                            ) : (
                              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-700 text-xs flex items-center justify-between gap-3">
                                <div>
                                  <span className="font-black text-rose-800 dark:text-rose-300 block">Incorrect</span>
                                  <span className="text-[11px] text-zinc-600 dark:text-zinc-300">Try again to choose the right word.</span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCardFillAnswers((prev) => {
                                      const next = { ...prev };
                                      delete next[currentFlashcard.id];
                                      return next;
                                    });
                                  }}
                                  className="px-3 py-1.5 rounded-lg text-xs font-black uppercase text-zinc-900 dark:text-zinc-100 bg-zinc-200 dark:bg-zinc-700 border border-zinc-900 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors shrink-0 cursor-pointer"
                                >
                                  Try Again
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Card Navigation Controls */}
              <div className="flex items-center justify-between gap-4 pt-2">
                <button
                  type="button"
                  id="btn-card-prev"
                  onClick={handlePrevCard}
                  className="px-5 py-3 rounded-xl bg-white dark:bg-zinc-800 hover:bg-zinc-100 text-zinc-900 dark:text-zinc-100 text-xs font-black uppercase tracking-wider border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal transition-all flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft size={16} />
                  <span>Previous</span>
                </button>

                <div className="text-xs font-bold text-zinc-500">
                  Use arrows to explore level {selectedLevel} vocabulary
                </div>

                <button
                  type="button"
                  id="btn-card-next"
                  onClick={handleNextCard}
                  className="px-5 py-3 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-wider border-2 border-zinc-900 shadow-brutal transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span>Next Word</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* VIEW 2: PRACTICE & EXERCISES LAB */}
      {viewMode === "practice_lab" && (
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Lab Toolbar */}
          <div className="flex items-center justify-between bg-white dark:bg-zinc-900 p-4 rounded-2xl border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-zinc-400">
                Mode:
              </span>
              {(["mixed", "mcq", "fill_blank"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setLabActivityType(type);
                    handleRestartLab();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                    labActivityType === type
                      ? "bg-yellow-300 text-zinc-950 border border-zinc-900 shadow-xs"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950"
                  }`}
                >
                  {type === "mixed" ? "Mixed Challenge" : type === "mcq" ? "MCQ Only" : "Fill-in-the-Blank"}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleRestartLab}
              className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
              title="Restart Activity"
            >
              <RefreshCw size={16} />
            </button>
          </div>

          {!isLabFinished && activeLabQuestion ? (
            <div className="p-8 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl space-y-6">
              {/* Progress and Question Counter */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-widest text-zinc-400">
                  Question {labStepIndex + 1} of {labQuestionsPool.length}
                </span>
                <span className="text-xs font-black uppercase text-zinc-950 bg-yellow-300 px-3 py-1 rounded-lg border-2 border-zinc-900">
                  Score: {labAnswers.filter((a) => a.isCorrect).length} Correct
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-zinc-900 dark:bg-yellow-300 transition-all duration-300"
                  style={{ width: `${((labStepIndex + 1) / labQuestionsPool.length) * 100}%` }}
                />
              </div>

              {/* Target Word Hero */}
              <div className="text-center py-2 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                  Target Word
                </span>
                <h3 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                  {activeLabQuestion.word}
                </h3>
              </div>

              {/* Prompt */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700">
                <p className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
                  {activeLabQuestion.prompt}
                </p>
              </div>

              {/* Option Buttons */}
              <div className="space-y-3">
                {activeLabQuestion.options.map((opt, idx) => {
                  const isChosen = labCurrentSelection === opt;
                  const isCorrect = opt.trim().toLowerCase() === activeLabQuestion.correctAnswer.trim().toLowerCase();

                  let style = "bg-white dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:border-zinc-900";
                  if (isLabAnswerSubmitted) {
                    if (isChosen && isCorrect) {
                      style = "bg-emerald-500 text-white border-zinc-900 font-bold shadow-xs";
                    } else if (isChosen && !isCorrect) {
                      style = "bg-rose-500 text-white border-zinc-900 font-bold shadow-xs";
                    } else {
                      style = "opacity-40 bg-zinc-100 dark:bg-zinc-800 border-transparent text-zinc-400";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isLabAnswerSubmitted}
                      onClick={() => handleSelectLabAnswer(opt)}
                      className={`w-full p-4 rounded-2xl text-left text-xs sm:text-sm font-semibold border-2 transition-all cursor-pointer flex items-center justify-between ${style}`}
                    >
                      <span>{opt}</span>
                      {isLabAnswerSubmitted && isChosen && isCorrect && <Check size={16} />}
                      {isLabAnswerSubmitted && isChosen && !isCorrect && <XCircle size={16} />}
                    </button>
                  );
                })}
              </div>

              {/* Feedback & Actions */}
              {isLabAnswerSubmitted && (
                <div className="space-y-4 pt-2 animate-in fade-in">
                  {labCurrentSelection?.trim().toLowerCase() === activeLabQuestion.correctAnswer.trim().toLowerCase() ? (
                    <>
                      <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-xs sm:text-sm text-emerald-950 dark:text-emerald-200">
                        <strong className="block mb-1">Correct! +15 XP</strong>
                        <span>{activeLabQuestion.explanation}</span>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="button"
                          id="btn-lab-next"
                          onClick={handleNextLabQuestion}
                          className="px-6 py-3 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-widest border-2 border-zinc-900 shadow-brutal flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>{labStepIndex < labQuestionsPool.length - 1 ? "Next Question" : "View Results"}</span>
                          <ChevronRight size={14} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700 text-xs sm:text-sm text-rose-950 dark:text-rose-200 space-y-3">
                      <div className="flex items-center gap-2">
                        <XCircle size={18} className="text-rose-600 dark:text-rose-400 shrink-0" />
                        <span className="font-black uppercase tracking-wider text-rose-800 dark:text-rose-300">
                          Incorrect
                        </span>
                      </div>
                      <p className="font-medium">
                        That is not quite right. Try again to choose the correct answer!
                      </p>
                      <div>
                        <button
                          type="button"
                          id="btn-lab-retry"
                          onClick={handleTryAgainLab}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black uppercase text-zinc-900 dark:text-zinc-100 bg-zinc-200 dark:bg-zinc-700 border-2 border-zinc-900 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors cursor-pointer shadow-xs"
                        >
                          <RefreshCw size={13} />
                          <span>Try Again</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            /* Activity Completion Scorecard & Detailed Breakdown */
            <div className="p-8 sm:p-10 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl space-y-8">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 rounded-3xl bg-yellow-300 border-2 border-zinc-900 flex items-center justify-center mx-auto text-zinc-950 shadow-brutal">
                  <Trophy size={40} />
                </div>
                <div className="space-y-2">
                  <span className="text-xs font-black uppercase tracking-widest text-zinc-400">
                    Activity Complete
                  </span>
                  <h3 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                    Vocabulary Performance
                  </h3>
                  <p className="text-sm font-bold text-zinc-600 dark:text-zinc-300">
                    Level: {selectedLevel} | Category: {selectedCategory === "all" ? "All" : selectedCategory}
                  </p>
                </div>

                {/* Score Summary Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 max-w-lg mx-auto">
                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block">
                      Score
                    </span>
                    <span className="text-2xl font-black text-zinc-950 dark:text-white">
                      {labAnswers.filter((a) => a.isCorrect).length} / {labAnswers.length}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block">
                      Accuracy
                    </span>
                    <span className="text-2xl font-black text-emerald-600">
                      {labAnswers.length > 0
                        ? Math.round((labAnswers.filter((a) => a.isCorrect).length / labAnswers.length) * 100)
                        : 0}
                      %
                    </span>
                  </div>

                  <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-yellow-300 border-2 border-zinc-900 shadow-xs">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-950 block">
                      XP Earned
                    </span>
                    <span className="text-2xl font-black text-zinc-950">
                      +{labAnswers.filter((a) => a.isCorrect).length * 15} XP
                    </span>
                  </div>
                </div>
              </div>

              {/* Detailed Question Review List */}
              <div className="space-y-4 border-t-2 border-zinc-100 dark:border-zinc-800 pt-6">
                <h4 className="text-sm font-black uppercase tracking-wider text-zinc-900 dark:text-white">
                  Answer Breakdown & Review
                </h4>
                <div className="space-y-3">
                  {labAnswers.map((ans, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl border-2 space-y-2 ${
                        ans.isCorrect
                          ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-400 dark:border-emerald-800"
                          : "bg-rose-50/50 dark:bg-rose-950/20 border-rose-400 dark:border-rose-800"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-zinc-950 dark:text-white">
                          #{idx + 1}: {ans.word}
                        </span>
                        {ans.isCorrect ? (
                          <span className="text-[10px] font-black uppercase bg-emerald-500 text-white px-2 py-0.5 rounded flex items-center gap-1">
                            <CheckCircle2 size={12} /> Correct (+15 XP)
                          </span>
                        ) : (
                          <span className="text-[10px] font-black uppercase bg-rose-500 text-white px-2 py-0.5 rounded flex items-center gap-1">
                            <XCircle size={12} /> Incorrect
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-zinc-700 dark:text-zinc-300 font-medium">
                        {ans.prompt}
                      </p>

                      <div className="text-xs font-semibold space-y-0.5 pt-1">
                        <div>
                          <span className="text-zinc-500">Your Answer: </span>
                          <span className={ans.isCorrect ? "text-emerald-700 font-bold" : "text-rose-700 font-bold"}>
                            {ans.chosen}
                          </span>
                        </div>
                        {!ans.isCorrect && (
                          <div>
                            <span className="text-zinc-500">Correct Answer: </span>
                            <span className="text-emerald-700 font-bold">{ans.correct}</span>
                          </div>
                        )}
                      </div>

                      <p className="text-[11px] text-zinc-500 italic pt-1 border-t border-zinc-200 dark:border-zinc-700/50">
                        {ans.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
                <button
                  type="button"
                  onClick={handleRestartLab}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-black uppercase tracking-widest border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer"
                >
                  Practice Again
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("flashcards")}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-xs font-black uppercase tracking-widest border-2 border-zinc-900 dark:border-zinc-700 hover:border-zinc-900 transition-all cursor-pointer"
                >
                  Return to Flashcards
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: LEXICON DICTIONARY (GRID VIEW) */}
      {viewMode === "grid" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between text-xs font-black uppercase text-zinc-400">
            <span>Showing {displayedWords.length} words</span>
            <span>CEFR Level {selectedLevel}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedWords.map((item) => (
              <div
                key={item.id}
                className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal hover:translate-y-[-2px] transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-300 dark:border-zinc-700">
                        {item.partOfSpeech}
                      </span>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-yellow-100 dark:bg-yellow-950/50 text-yellow-900 dark:text-yellow-200">
                        {item.category || "General"}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <AudioButton text={item.word} size="sm" />
                      <button
                        type="button"
                        onClick={() => onSaveWord(item.id)}
                        className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                        title="Bookmark"
                      >
                        {userStats.savedWords.includes(item.id) ? (
                          <BookmarkCheck size={16} className="fill-yellow-400 text-zinc-950" />
                        ) : (
                          <Bookmark size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  <h3 className="text-2xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                    {item.word}
                  </h3>
                  {item.phonetic && (
                    <p className="text-xs font-mono text-zinc-500">{item.phonetic}</p>
                  )}

                  <div className="pt-1">
                    <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200 leading-relaxed">
                      {item.definitionEnglish}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-300 italic">
                    "{item.exampleSentence}"
                  </div>

                  {/* Collocations badges */}
                  {item.collocations && item.collocations.length > 0 && (
                    <div className="pt-2 flex flex-wrap gap-1">
                      {item.collocations.map((c, i) => (
                        <span
                          key={i}
                          className="text-[10px] font-bold bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-2 py-0.5 rounded"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom Card Action */}
                <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => handleMarkLearned(item.id)}
                    className={`text-[11px] font-black uppercase flex items-center gap-1 transition-colors ${
                      learnedWords.has(item.id)
                        ? "text-emerald-600"
                        : "text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                    }`}
                  >
                    <CheckCircle2 size={14} />
                    <span>{learnedWords.has(item.id) ? "Learned" : "Mark Learned"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const idx = displayedWords.findIndex((w) => w.id === item.id);
                      if (idx !== -1) setCurrentCardIndex(idx);
                      setViewMode("flashcards");
                    }}
                    className="text-[11px] font-black uppercase text-zinc-900 dark:text-yellow-300 flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <span>Practice Card</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 4: AI THEMATIC EXPLORER */}
      {viewMode === "ai_explorer" && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="p-8 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="bg-yellow-300 text-zinc-950 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest border-2 border-zinc-900">
                  AI Vocabulary Generator
                </span>
                <h3 className="text-2xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                  Generate Thematic Lexicon
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                Generate high-frequency CEFR {selectedLevel} vocabulary sets complete with dialogues, collocations, practice questions, and exercises tailored to any field, topic, or industry.
              </p>
            </div>

            <form onSubmit={handleExploreCustomTopic} className="space-y-4">
              <div>
                <label className="text-xs font-black uppercase tracking-widest text-zinc-500 block mb-2">
                  Enter your topic of interest:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    id="input-ai-topic"
                    placeholder="e.g. Sustainable Energy, Aviation, Medical English, Tech Startups..."
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    className="w-full px-5 py-4 text-base font-semibold rounded-2xl border-2 border-zinc-900 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-950 dark:text-white placeholder-zinc-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    id="btn-ai-generate"
                    disabled={isExploring || !customTopic.trim()}
                    className="absolute right-3 top-3 bottom-3 px-6 rounded-xl bg-zinc-900 hover:bg-black disabled:opacity-50 text-white text-xs font-black uppercase tracking-widest flex items-center gap-2 border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer"
                  >
                    {isExploring ? (
                      <>
                        <Loader2 size={14} className="animate-spin text-yellow-300" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} />
                        <span>Generate</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                <span className="font-black uppercase tracking-wider">Suggested Fields:</span>
                {[
                  "Artificial Intelligence",
                  "Climate & Ecology",
                  "Business Negotiations",
                  "Travel & Hospitality",
                  "Academic Research",
                  "Software Engineering"
                ].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCustomTopic(t)}
                    className="px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-900 text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </form>

            {explorerError && (
              <div className="p-4 rounded-2xl bg-rose-100 text-rose-950 border-2 border-rose-500 text-xs sm:text-sm font-bold">
                {explorerError}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
