export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1";

export interface LevelInfo {
  level: CEFRLevel;
  name: string;
  badgeColor: string;
  description: string;
  targetSkills: string[];
}

export interface GrammarLesson {
  id: string;
  level: CEFRLevel;
  title: string;
  category: "tenses" | "modals" | "sentence_structure" | "clauses" | "prepositions" | "advanced";
  summary: string;
  formula?: string;
  rules: {
    rule: string;
    example: string;
    tips?: string;
  }[];
  commonMistakes: {
    incorrect: string;
    correct: string;
    why: string;
  }[];
  exercises: GrammarExercise[];
}

export interface GrammarExercise {
  id: string;
  type: "multiple_choice" | "fill_in_blank" | "reorder";
  question: string;
  options?: string[];
  correctAnswer: string;
  explanationEnglish: string;
  hint?: string;
}

export type VocabularyCategory =
  | "Daily Life"
  | "Work"
  | "Travel"
  | "Education"
  | "Business"
  | "Technology"
  | "Communication"
  | "Common Phrases"
  | string;

export interface VocabularyDialogueTurn {
  speaker: string;
  text: string;
}

export interface VocabularyMultipleChoice {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VocabularyFillInBlank {
  sentenceWithBlank: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface VocabularyPracticeQuestion {
  prompt: string;
  hint?: string;
  sampleAnswer?: string;
}

export interface VocabularyWord {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  level: CEFRLevel;
  category: string;
  definitionEnglish: string;
  exampleSentence: string;
  exampleSentences?: string[];
  collocations: string[];
  memoryTip?: string;
  synonyms?: string[];
  antonyms?: string[];
  dialogue?: VocabularyDialogueTurn[];
  practiceQuestion?: VocabularyPracticeQuestion;
  multipleChoiceQuestion?: VocabularyMultipleChoice;
  fillInBlankExercise?: VocabularyFillInBlank;
}

export interface SpeakingScenario {
  id: string;
  title: string;
  level: CEFRLevel;
  iconName: string;
  description: string;
  initialMessage: string;
  suggestedPrompts: string[];
  targetVocabulary: string[];
}

export interface SpeakingPillarMetric {
  score: number; // 0-100
  notes: string;
  details?: string[];
}

export interface SpeakingGrammarMistake {
  original: string;
  corrected: string;
  explanation: string;
}

export interface SpeakingVocabAlternative {
  word: string;
  alternative: string;
  context?: string;
}

export interface SpeakingAnalysis {
  overallScore: number;
  cefrLevel: CEFRLevel | string;
  cefrFeedback: string;
  hasMistake?: boolean;
  correctedStudentSentence?: string;
  grammar: {
    score: number;
    notes: string;
    mistakes: SpeakingGrammarMistake[];
  };
  vocabulary: {
    score: number;
    notes: string;
    betterAlternatives: SpeakingVocabAlternative[];
  };
  fluency: {
    score: number;
    notes: string;
    flowAdvice: string;
  };
  pronunciation: {
    score: number;
    phoneticGuidance: string;
    difficultSounds: string[];
    stressAndIntonationTips: string;
    audioAnalysisAvailable?: boolean;
  };
  strengths: string[];
  suggestions: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  text: string;
  timestamp: number;
  audioUrl?: string;
  analysis?: SpeakingAnalysis;
  feedback?: {
    hasMistake: boolean;
    correctedStudentSentence?: string;
    noteEnglish?: string;
    pronunciationTip?: string;
  };
  suggestedReplies?: string[];
}

export interface PronunciationChallenge {
  id: string;
  level: CEFRLevel;
  text: string;
  phonetic: string;
  meaningNotes?: string;
  difficultSounds: string[];
  phoneticGuidance: string;
}

export interface WritingCorrectionResult {
  estimatedLevel: CEFRLevel | string;
  overallScore: number;
  summaryEnglish: string;
  correctedFullText: string;
  advancedVersion: string;
  metrics: {
    grammarAccuracy: number;
    vocabularyRange: number;
    coherence: number;
    taskCompletion: number;
  };
  mistakes: {
    originalFragment: string;
    correction: string;
    type: string;
    explanationEnglish: string;
    sentenceContext?: string;
  }[];
  vocabularyEnhancements: {
    originalWord: string;
    betterAlternative: string;
    definitionEnglish?: string;
    example: string;
  }[];
  strengths: string[];
  improvementAdvice?: string[];
}

export interface WritingPrompt {
  id: string;
  level: CEFRLevel;
  title: string;
  prompt: string;
  suggestedWords: string[];
  minWords: number;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanationEnglish: string;
  ruleName: string;
}

export interface QuizData {
  title: string;
  level: CEFRLevel;
  topic: string;
  questions: QuizQuestion[];
}

export interface LevelTestQuestion {
  id: number;
  level: CEFRLevel;
  section: "grammar" | "vocabulary" | "reading" | "idioms";
  question: string;
  context?: string;
  options: string[];
  correctIndex: number;
  explanationEnglish: string;
}

export interface LevelTestEvaluation {
  recommendedLevel: CEFRLevel;
  levelDescriptionEnglish: string;
  overallScorePercent: number;
  grammarScore: number;
  vocabularyScore: number;
  comprehensionScore: number;
  strengthsEnglish: string[];
  areasToImproveEnglish: string[];
  nextStepsRecommendations: {
    step: string;
  }[];
}

export interface ReadingPassage {
  id: string;
  title: string;
  level: CEFRLevel;
  topic: string;
  content: string;
  paragraphs: {
    english: string;
    keyIdea?: string;
  }[];
  vocabularyNotes: {
    word: string;
    meaningEnglish?: string;
    contextSentence?: string;
  }[];
  comprehensionQuestions: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanationEnglish: string;
  }[];
}

export interface ReadingPassageData {
  title: string;
  level: CEFRLevel;
  wordCount?: number;
  content?: string;
  passage?: string;
  passageEnglishSummary?: string;
  paragraphs?: {
    english: string;
    keyIdea?: string;
  }[];
  vocabularyList?: {
    word: string;
    meaningEnglish: string;
  }[];
  vocabularyNotes?: {
    word: string;
    meaningEnglish: string;
    contextSentence?: string;
  }[];
  questions?: {
    id: number;
    question: string;
    options: string[];
    correctIndex: number;
    explanationEnglish: string;
  }[];
  comprehensionQuestions?: {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanationEnglish: string;
  }[];
}

export interface UserStats {
  level: CEFRLevel;
  streak: number;
  xp: number;
  completedLessons?: string[];
  completedExercises?: string[];
  savedWords: string[];
  accentPreference: "en-US" | "en-GB";
  speechSpeed?: number;
}

