import {
  CEFRLevel,
  WritingCorrectionResult,
  QuizData,
  ReadingPassageData,
  LevelTestEvaluation
} from "../types";

export async function explainGrammar(params: {
  sentence?: string;
  ruleQuery?: string;
  level: CEFRLevel;
}) {
  const response = await fetch("/api/gemini/grammar-explain", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: "Server error" }));
    throw new Error(err.error || "Failed to analyze grammar concept");
  }
  return response.json();
}

export async function correctWriting(params: {
  text: string;
  promptTopic?: string;
  targetLevel: CEFRLevel;
}): Promise<WritingCorrectionResult> {
  const maxRetries = 2;
  const friendlyErrorMessage = "AI assessment is temporarily unavailable. Please try again in a moment.";

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch("/api/gemini/writing-correct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        if ((response.status === 503 || response.status === 429 || response.status >= 500) && attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, (attempt + 1) * 1000));
          continue;
        }
        throw new Error(friendlyErrorMessage);
      }

      const data = await response.json();
      if (!data || typeof data !== "object") {
        throw new Error(friendlyErrorMessage);
      }
      return data;
    } catch (err: any) {
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, (attempt + 1) * 1000));
        continue;
      }
      throw new Error(friendlyErrorMessage);
    }
  }

  throw new Error(friendlyErrorMessage);
}

export interface SpeakingChatResponse {
  replyText: string;
  suggestedResponses: string[];
  speechAnalysis?: import("../types").SpeakingAnalysis;
  speechFeedback?: {
    hasMistake: boolean;
    correctedStudentSentence?: string;
    noteEnglish?: string;
    pronunciationTip?: string;
  };
}

export interface PronunciationEvaluationResult {
  score: number;
  isPassed: boolean;
  feedbackEnglish: string;
  phoneticBreakdown: Array<{
    word: string;
    phonetic: string;
    score: number;
    tip: string;
  }>;
  stressPatternNotes: string;
  tips: string[];
}

export async function sendSpeakingMessage(params: {
  messages: Array<{ role: "user" | "assistant"; text: string }>;
  scenario: string;
  level: CEFRLevel;
  studentAudioTranscript?: string;
  audioBase64?: string;
  audioMimeType?: string;
}): Promise<SpeakingChatResponse> {
  const response = await fetch("/api/gemini/speaking-chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: "Server error" }));
    throw new Error(err.error || "Failed to communicate with speaking tutor");
  }
  return response.json();
}

export async function evaluatePronunciation(params: {
  targetText: string;
  spokenText?: string;
  difficultSounds: string[];
  level: CEFRLevel;
  audioBase64?: string;
  audioMimeType?: string;
}): Promise<PronunciationEvaluationResult> {
  const response = await fetch("/api/gemini/pronunciation-evaluate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: "Server error" }));
    throw new Error(err.error || "Failed to evaluate pronunciation");
  }
  return response.json();
}

export async function generateQuiz(params: {
  level: CEFRLevel;
  topic: string;
  count: number;
  quizType?: string;
}): Promise<QuizData> {
  const response = await fetch("/api/gemini/generate-quiz", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: "Server error" }));
    throw new Error(err.error || "Failed to generate dynamic quiz");
  }
  return response.json();
}

export async function exploreVocabulary(params: {
  topic: string;
  level: CEFRLevel;
  count?: number;
}) {
  const response = await fetch("/api/gemini/vocab-explore", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: "Server error" }));
    throw new Error(err.error || "Failed to explore vocabulary");
  }
  return response.json();
}

export async function generateReadingPassage(params: {
  level: CEFRLevel;
  topic?: string;
  theme?: string;
}): Promise<ReadingPassageData> {
  const response = await fetch("/api/gemini/reading-passage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      level: params.level,
      theme: params.topic || params.theme || "Daily Life",
    }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: "Server error" }));
    throw new Error(err.error || "Failed to generate reading passage");
  }
  return response.json();
}

export async function evaluateLevelTest(params: {
  answers: Array<{
    questionId: number;
    level: CEFRLevel;
    section: string;
    isCorrect: boolean;
    chosenOption: string;
    correctOption: string;
  }>;
  timeTakenSeconds: number;
}): Promise<LevelTestEvaluation> {
  const response = await fetch("/api/gemini/level-test-evaluate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: "Server error" }));
    throw new Error(err.error || "Failed to evaluate level test");
  }
  return response.json();
}
