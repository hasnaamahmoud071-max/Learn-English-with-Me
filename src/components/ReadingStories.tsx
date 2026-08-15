import React, { useState } from "react";
import {
  BookMarked,
  Sparkles,
  Volume2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Loader2,
  Check,
  Award,
  ArrowRight,
  BookOpen
} from "lucide-react";
import { CEFRLevel, ReadingPassage, UserStats } from "../types";
import { CEFR_LEVELS_INFO } from "../data/curriculumData";
import { LevelBadge } from "./LevelBadge";
import { AudioButton } from "./AudioButton";
import { BilingualExplanation } from "./BilingualExplanation";
import { generateReadingPassage } from "../services/api";
import confetti from "canvas-confetti";

interface ReadingStoriesProps {
  userStats: UserStats;
  onAddXp: (amount: number) => void;
}

const PRESET_STORIES: ReadingPassage[] = [
  {
    id: "read-a1-1",
    title: "A Sunny Morning in the City",
    level: "A1",
    topic: "Daily Life & Routine",
    content: "David wakes up at seven o'clock every morning. The weather is sunny and warm today. He drinks a cup of coffee and eats fresh toast with fruit. Then, he walks to the park near his apartment. The birds sing in the green trees and David enjoys the fresh morning air.",
    paragraphs: [
      {
        english: "David wakes up at seven o'clock every morning. The weather is sunny and warm today. He drinks a cup of coffee and eats fresh toast with fruit."
      },
      {
        english: "Then, he walks to the park near his apartment. The birds sing in the green trees and David enjoys the fresh morning air."
      }
    ],
    vocabularyNotes: [
      { word: "sunny", contextSentence: "The weather is sunny and warm today." },
      { word: "apartment", contextSentence: "He walks to the park near his apartment." }
    ],
    comprehensionQuestions: [
      {
        id: "q1",
        question: "What time does David wake up?",
        options: ["At 6 o'clock", "At 7 o'clock", "At 8 o'clock", "At 9 o'clock"],
        correctIndex: 1,
        explanationEnglish: "The text states that David wakes up at seven o'clock every morning."
      },
      {
        id: "q2",
        question: "Where does David walk to after breakfast?",
        options: ["To the airport", "To the office", "To the park", "To the gym"],
        correctIndex: 2,
        explanationEnglish: "David walks to the park near his apartment."
      }
    ]
  },
  {
    id: "read-b1-1",
    title: "The Rise of Remote Careers",
    level: "B1",
    topic: "Work & Modern Lifestyle",
    content: "In recent years, the nature of professional work has transformed dramatically. Equipped with high-speed internet and portable laptops, millions of employees now work remotely while managing international projects. While this flexibility offers personal freedom, it requires self-discipline and effective communication.",
    paragraphs: [
      {
        english: "In recent years, the nature of professional work has transformed dramatically. Equipped with high-speed internet and portable laptops, millions of employees now work remotely while managing international projects."
      },
      {
        english: "While this flexibility offers personal freedom, it requires self-discipline and effective communication."
      }
    ],
    vocabularyNotes: [
      { word: "transform", contextSentence: "Work has transformed dramatically." },
      { word: "self-discipline", contextSentence: "It requires self-discipline and effective communication." }
    ],
    comprehensionQuestions: [
      {
        id: "q1",
        question: "What equipment enables modern professionals to work remotely?",
        options: ["Heavy desktops", "High-speed internet and laptops", "Traditional fax machines", "Physical office keys"],
        correctIndex: 1,
        explanationEnglish: "High-speed internet and portable laptops allow employees to work from anywhere."
      }
    ]
  },
  {
    id: "read-c1-1",
    title: "Neuroplasticity and Cognitive Adaptation",
    level: "C1",
    topic: "Science & Psychology",
    content: "For decades, neuroscientists posited that the adult human brain was structurally immutable. However, discoveries in neuroplasticity have dismantled this dogma. The human cerebral cortex retains an astonishing capacity to rewire synaptic pathways in response to novel stimuli, rigorous linguistic acquisition, and deliberate practice.",
    paragraphs: [
      {
        english: "For decades, neuroscientists posited that the adult human brain was structurally immutable. However, discoveries in neuroplasticity have dismantled this dogma."
      },
      {
        english: "The human cerebral cortex retains an astonishing capacity to rewire synaptic pathways in response to novel stimuli, rigorous linguistic acquisition, and deliberate practice."
      }
    ],
    vocabularyNotes: [
      { word: "immutable", contextSentence: "The brain was structurally immutable." },
      { word: "neuroplasticity", contextSentence: "Discoveries in neuroplasticity dismantled this dogma." }
    ],
    comprehensionQuestions: [
      {
        id: "q1",
        question: "What historical assumption did modern neuroplasticity disprove?",
        options: [
          "That brains need oxygen",
          "That the adult brain is structurally unchangeable",
          "That languages can only be learned in early childhood",
          "That sleep restores memory"
        ],
        correctIndex: 1,
        explanationEnglish: "It disproved the dogma that the adult brain is immutable (unchangeable)."
      }
    ]
  }
];

export const ReadingStories: React.FC<ReadingStoriesProps> = ({
  userStats,
  onAddXp,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel>(userStats.level);
  const [activeStory, setActiveStory] = useState<ReadingPassage>(
    PRESET_STORIES.find((s) => s.level === userStats.level) || PRESET_STORIES[0]
  );
  const [customStories, setCustomStories] = useState<ReadingPassage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [customTopicInput, setCustomTopicInput] = useState("");
  const [genError, setGenError] = useState<string | null>(null);

  // Comprehension quiz states
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<string, boolean>>({});
  const [awardedReadingQuestions, setAwardedReadingQuestions] = useState<Set<string>>(new Set());

  const allStories = [...PRESET_STORIES, ...customStories];
  const filteredStories = allStories.filter((s) => s.level === selectedLevel);

  const handleGenerateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTopicInput.trim() || isGenerating) return;

    setIsGenerating(true);
    setGenError(null);

    try {
      const res = await generateReadingPassage({
        topic: customTopicInput.trim(),
        level: selectedLevel,
      });

      const rawPassage = res.passage || res.content || "";
      const rawParas = rawPassage
        .split(/\n+/)
        .filter((p) => p.trim())
        .map((p) => ({
          english: p.trim(),
        }));

      const newPassage: ReadingPassage = {
        id: `gen-story-${Date.now()}`,
        title: res.title,
        level: selectedLevel,
        topic: customTopicInput.trim(),
        content: rawPassage,
        paragraphs: rawParas.length > 0 ? rawParas : [{ english: rawPassage }],
        vocabularyNotes: (res.vocabularyList || []).map((v) => ({
          word: v.word,
          meaningEnglish: v.meaningEnglish,
        })),
        comprehensionQuestions: (res.questions || []).map((q) => ({
          id: `q-${q.id}`,
          question: q.question,
          options: q.options,
          correctIndex: q.correctIndex,
          explanationEnglish: q.explanationEnglish,
        })),
      };

      setCustomStories((prev) => [newPassage, ...prev]);
      setActiveStory(newPassage);
      onAddXp(20);
      confetti({ particleCount: 40, spread: 60 });
    } catch (err: any) {
      setGenError(err.message || "Failed to generate story");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectAnswer = (qId: string, optIdx: number) => {
    if (submittedQuestions[qId]) return;
    setUserAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmitAnswer = (q: any) => {
    if (userAnswers[q.id] === undefined) return;
    setSubmittedQuestions((prev) => ({ ...prev, [q.id]: true }));

    const isCorrect = userAnswers[q.id] === q.correctIndex;
    const itemKey = `${activeStory?.id}-${q.id}`;
    if (isCorrect && !awardedReadingQuestions.has(itemKey)) {
      setAwardedReadingQuestions((prev) => new Set(prev).add(itemKey));
      onAddXp(15);
      confetti({ particleCount: 30, spread: 50 });
    }
  };

  const handleResetQuestion = (qId: string) => {
    setUserAnswers((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
    setSubmittedQuestions((prev) => {
      const next = { ...prev };
      delete next[qId];
      return next;
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Editorial Bold Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b-2 border-zinc-900 dark:border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-yellow-300 text-zinc-950 font-black text-[10px] uppercase tracking-widest px-2.5 py-0.5 border-2 border-zinc-900">
              Reading Lab
            </span>
            <LevelBadge level={selectedLevel} size="sm" />
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tighter leading-none uppercase text-zinc-950 dark:text-white">
            Reading &<br className="hidden sm:inline" /> Passages
          </h1>
        </div>
      </div>

      {/* Level filter bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {(["A1", "A2", "B1", "B2", "C1"] as CEFRLevel[]).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => {
              setSelectedLevel(lvl);
              const found = allStories.find((s) => s.level === lvl);
              if (found) setActiveStory(found);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
              selectedLevel === lvl
                ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900"
            }`}
          >
            {lvl} ({CEFR_LEVELS_INFO[lvl].name})
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Stories library & AI generator */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 shadow-brutal-xl space-y-4">
            <span className="text-xs font-black uppercase tracking-widest text-zinc-400 block pb-2 border-b-2 border-zinc-900/10 dark:border-zinc-800">
              {selectedLevel} Reading Library ({filteredStories.length})
            </span>

            <div className="space-y-2.5">
              {filteredStories.map((story) => {
                const isSelected = activeStory.id === story.id;
                return (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => {
                      setActiveStory(story);
                      setUserAnswers({});
                      setSubmittedQuestions({});
                    }}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                      isSelected
                        ? "bg-yellow-300 text-zinc-950 border-zinc-900 shadow-brutal font-bold"
                        : "bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-700 hover:border-zinc-900"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <LevelBadge level={story.level} size="sm" />
                    </div>
                    <h4 className="text-sm font-black uppercase leading-snug">
                      {story.title}
                    </h4>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-1">
                      {story.topic}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* AI Custom Story Generator Form */}
          <form onSubmit={handleGenerateStory} className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 shadow-brutal-xl space-y-4">
            <div className="flex items-center gap-2">
              <span className="bg-yellow-300 text-zinc-950 text-[10px] font-black uppercase px-2 py-0.5 border border-zinc-900">
                AI Passages
              </span>
              <h3 className="text-base font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                Generate Passage
              </h3>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Create a custom reading passage calibrated for <strong>Level {selectedLevel}</strong> on any subject.
            </p>

            <input
              type="text"
              required
              placeholder="e.g. Environmental science, Space exploration, Medieval architecture..."
              value={customTopicInput}
              onChange={(e) => setCustomTopicInput(e.target.value)}
              className="w-full px-4 py-3 text-xs sm:text-sm font-bold rounded-2xl border-2 border-zinc-900 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-zinc-950 dark:text-white focus:outline-none"
            />

            <button
              type="submit"
              disabled={isGenerating || !customTopicInput.trim()}
              className="w-full py-3.5 px-4 rounded-xl bg-zinc-900 hover:bg-black disabled:opacity-50 text-white font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 size={14} className="animate-spin text-yellow-300" />
                  <span>Generating Passage...</span>
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  <span>Generate Passage</span>
                </>
              )}
            </button>

            {genError && (
              <div className="p-3 bg-red-100 text-red-950 rounded-xl text-xs font-bold border-2 border-red-500">
                {genError}
              </div>
            )}
          </form>
        </div>

        {/* Right Column: Passage Reader & Comprehension */}
        <div className="lg:col-span-8 space-y-6">
          {activeStory && (
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-8 sm:p-10 shadow-brutal-xl space-y-8">
              {/* Story Title & Audio Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-zinc-900 dark:border-zinc-800 pb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <LevelBadge level={activeStory.level} size="sm" />
                    <span className="text-xs uppercase font-black tracking-wider text-zinc-400">
                      {activeStory.topic}
                    </span>
                  </div>
                  <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                    {activeStory.title}
                  </h2>
                </div>

                <AudioButton text={activeStory.content} size="md" variant="primary" label="Listen to Passage" />
              </div>

              {/* Paragraphs */}
              <div className="space-y-4">
                {activeStory.paragraphs.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-5 sm:p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-base sm:text-lg leading-relaxed text-zinc-900 dark:text-zinc-100 font-bold">
                        {p.english}
                      </p>
                      <AudioButton text={p.english} size="sm" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Comprehension Quiz */}
              {activeStory.comprehensionQuestions && activeStory.comprehensionQuestions.length > 0 && (
                <div className="pt-6 border-t-2 border-zinc-900 dark:border-zinc-800 space-y-6">
                  <h3 className="text-xl font-black uppercase tracking-tight text-zinc-950 dark:text-white flex items-center gap-2">
                    <CheckCircle2 size={20} className="text-yellow-500" />
                    <span>Comprehension Check ({activeStory.comprehensionQuestions.length} Questions)</span>
                  </h3>

                  <div className="space-y-4">
                    {activeStory.comprehensionQuestions.map((q, qIdx) => {
                      const isSubmitted = !!submittedQuestions[q.id];
                      const userChoice = userAnswers[q.id];
                      const isCorrect = userChoice === q.correctIndex;

                      return (
                        <div
                          key={q.id}
                          className={`p-6 rounded-2xl border-2 transition-all space-y-4 ${
                            isSubmitted
                              ? isCorrect
                                ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500"
                                : "bg-red-50 dark:bg-red-950/40 border-red-500"
                              : "bg-zinc-50 dark:bg-zinc-800 border-zinc-900 dark:border-zinc-700"
                          }`}
                        >
                          <p className="text-base font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                            {qIdx + 1}. {q.question}
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {q.options.map((opt, optIdx) => {
                              const isSelected = userChoice === optIdx;
                              const isRight = optIdx === q.correctIndex;

                              let style =
                                "bg-white dark:bg-zinc-900 border-zinc-900 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100";

                              if (isSubmitted) {
                                if (isCorrect && isRight) {
                                  style = "bg-emerald-500 text-white border-zinc-900 font-bold shadow-xs";
                                } else if (isSelected && !isCorrect) {
                                  style = "bg-red-500 text-white border-zinc-900 font-bold shadow-xs";
                                } else {
                                  style = "opacity-40 bg-zinc-100 dark:bg-zinc-800 border-transparent";
                                }
                              } else if (isSelected) {
                                style = "bg-yellow-300 text-zinc-950 border-zinc-900 font-black shadow-brutal";
                              }

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  disabled={isSubmitted}
                                  onClick={() => handleSelectAnswer(q.id, optIdx)}
                                  className={`p-4 rounded-xl text-left text-xs sm:text-sm font-bold border-2 transition-all cursor-pointer flex items-center justify-between ${style}`}
                                >
                                  <span>{opt}</span>
                                  {isSubmitted && isCorrect && isRight && <Check size={16} />}
                                  {isSubmitted && isSelected && !isCorrect && <XCircle size={16} />}
                                </button>
                              );
                            })}
                          </div>

                          {!isSubmitted ? (
                            <button
                              type="button"
                              disabled={userChoice === undefined}
                              onClick={() => handleSubmitAnswer(q)}
                              className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-black disabled:opacity-40 text-white text-xs font-black uppercase tracking-widest border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer"
                            >
                              Check Answer
                            </button>
                          ) : isCorrect ? (
                            <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-700 space-y-2 animate-in fade-in">
                              <div className="text-xs font-black uppercase text-emerald-700 dark:text-emerald-300">
                                Correct! +15 XP
                              </div>
                              <BilingualExplanation
                                englishText={q.explanationEnglish}
                              />
                            </div>
                          ) : (
                            <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-700 space-y-3 animate-in fade-in">
                              <div className="flex items-center justify-between gap-3">
                                <div>
                                  <span className="font-black text-rose-800 dark:text-rose-300 text-xs uppercase block">
                                    Incorrect
                                  </span>
                                  <span className="text-[11px] text-zinc-600 dark:text-zinc-300">
                                    Review the passage and try again.
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleResetQuestion(q.id)}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black uppercase text-zinc-900 dark:text-zinc-100 bg-zinc-200 dark:bg-zinc-700 border-2 border-zinc-900 hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors cursor-pointer"
                                >
                                  <RotateCcw size={13} />
                                  <span>Try Again</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
