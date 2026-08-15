import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize GoogleGenAI instance with server-side API key and User-Agent telemetry
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Supported model fallback sequence for maximum resilience
const PRIMARY_GEMINI_MODEL = "gemini-3.7-flash";
const FALLBACK_GEMINI_MODELS = ["gemini-flash-latest", "gemini-3.1-flash-lite"];
const GEMINI_MODEL = PRIMARY_GEMINI_MODEL;

// Robust retry wrapper for Gemini API calls with automatic retry & fallback for 503, 429, timeouts, and temporary failures
async function generateContentWithRetry(params: any, maxRetries = 3): Promise<any> {
  const modelsToTry = [
    params.model || PRIMARY_GEMINI_MODEL,
    params.model || PRIMARY_GEMINI_MODEL,
    FALLBACK_GEMINI_MODELS[0],
    FALLBACK_GEMINI_MODELS[1],
  ];

  let attempt = 0;
  while (attempt <= maxRetries) {
    const currentModel = modelsToTry[Math.min(attempt, modelsToTry.length - 1)];
    const callParams = { ...params, model: currentModel };

    try {
      return await ai.models.generateContent(callParams);
    } catch (err: any) {
      attempt++;
      const errorMessage = (err?.message || "").toLowerCase();
      const status = err?.status || err?.statusCode || 500;
      const isTemporary =
        status === 503 ||
        status === 429 ||
        status === 500 ||
        status === 504 ||
        status === 502 ||
        errorMessage.includes("503") ||
        errorMessage.includes("429") ||
        errorMessage.includes("unavailable") ||
        errorMessage.includes("high demand") ||
        errorMessage.includes("quota") ||
        errorMessage.includes("rate limit") ||
        errorMessage.includes("exhausted") ||
        errorMessage.includes("overloaded") ||
        errorMessage.includes("timeout") ||
        errorMessage.includes("fetch failed") ||
        errorMessage.includes("econnreset");

      if (attempt <= maxRetries && isTemporary) {
        const nextModel = modelsToTry[Math.min(attempt, modelsToTry.length - 1)];
        const delayMs = attempt * 1200 + Math.floor(Math.random() * 500);
        console.warn(
          `[Gemini API] Temporary failure on ${currentModel} (${err?.message || status}). Retrying attempt ${attempt}/${maxRetries} using ${nextModel} after ${delayMs}ms...`
        );
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }
      throw err;
    }
  }
}

// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// 2. Grammar Explanation & Mistake Analyzer Endpoint
app.post("/api/gemini/grammar-explain", async (req, res) => {
  try {
    const { sentence, ruleQuery, level = "B1" } = req.body;
    if (!sentence && !ruleQuery) {
      return res.status(400).json({ error: "sentence or ruleQuery is required" });
    }

    const systemInstruction = `You are an expert English teacher at "Learn English with Ms Hasnaa Mahmoud" (CEFR Level: ${level}).
Always provide clear, thorough explanations in natural, simple English suited for the student's CEFR level (${level}).
Focus on practical usage, clarity, sentence structures, common pitfalls, and easy memory tricks.
The output must be 100% in English with no other languages.`;

    const prompt = sentence
      ? `Analyze this English sentence: "${sentence}".
Determine if it is correct or contains mistakes.
Explain the grammar rule clearly and provide the correct sentence if needed.
Respond strictly in JSON format matching the schema.`
      : `Explain this English grammar concept: "${ruleQuery}" for a ${level} student.
Include rules, clear examples, and common mistakes to avoid.
Respond strictly in JSON format matching the schema.`;

    const response = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isCorrect: { type: Type.BOOLEAN, description: "Whether the input sentence is grammatically correct" },
            correctedSentence: { type: Type.STRING, description: "Corrected version of the sentence" },
            conceptTitle: { type: Type.STRING, description: "Title of the grammar topic" },
            explanationEnglish: { type: Type.STRING, description: "Clear explanation in simple English tailored to the CEFR level" },
            rules: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  rule: { type: Type.STRING },
                  example: { type: Type.STRING }
                },
                required: ["rule", "example"]
              }
            },
            commonMistakes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  incorrect: { type: Type.STRING },
                  correct: { type: Type.STRING },
                  why: { type: Type.STRING }
                },
                required: ["incorrect", "correct", "why"]
              }
            },
            practicePrompt: { type: Type.STRING, description: "A quick challenge sentence for the student to practice this rule" }
          },
          required: ["conceptTitle", "explanationEnglish", "rules", "commonMistakes"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in grammar-explain:", error);
    res.status(503).json({ error: "Grammar analysis is temporarily unavailable. Please try again in a moment." });
  }
});

// Dialect variant helper: do not treat valid UK/US spelling variants as errors
function isDialectVariant(w1: string, w2: string): boolean {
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

  // Regex rules for standard variations
  if (s1.replace(/our/g, "or") === s2.replace(/our/g, "or")) return true;
  if (s1.replace(/re\b/g, "er") === s2.replace(/re\b/g, "er")) return true;
  if (s1.replace(/ise\b/g, "ize") === s2.replace(/ise\b/g, "ize")) return true;
  if (s1.replace(/ised\b/g, "ized") === s2.replace(/ised\b/g, "ized")) return true;
  if (s1.replace(/ising\b/g, "izing") === s2.replace(/ising\b/g, "izing")) return true;
  if (s1.replace(/ll/g, "l") === s2.replace(/ll/g, "l")) return true;

  return false;
}

// Helper to extract complete sentence containing a phrase from text
function extractSentenceContext(fullText: string, phrase: string): string {
  if (!fullText || !phrase) return "";
  const index = fullText.toLowerCase().indexOf(phrase.toLowerCase().trim());
  if (index === -1) return phrase;

  // Search backward for sentence starter (. ! ? \n)
  let start = 0;
  for (let i = index - 1; i >= 0; i--) {
    const char = fullText[i];
    if (char === "\n" || (char === "." || char === "!" || char === "?") && (i === index - 1 || /\s/.test(fullText[i + 1] || ""))) {
      start = i + 1;
      break;
    }
  }

  // Search forward for sentence ender (. ! ? \n)
  let end = fullText.length;
  for (let i = index + phrase.length; i < fullText.length; i++) {
    const char = fullText[i];
    if (char === "\n" || ((char === "." || char === "!" || char === "?") && (i === fullText.length - 1 || /\s/.test(fullText[i + 1] || "")))) {
      end = i + 1;
      break;
    }
  }

  const rawSentence = fullText.slice(start, end).trim();
  return rawSentence || phrase;
}

// Check if a reported mistake is actually a stylistic suggestion, formal upgrade, or valid alternative
function isStyleOrUpgradeSuggestion(orig: string, corr: string, explanation: string): boolean {
  const s1 = (orig || "").trim().toLowerCase();
  const s2 = (corr || "").trim().toLowerCase();
  const exp = (explanation || "").toLowerCase();

  // Keyword indicators of subjective / stylistic advice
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

  // Known valid expressions that are often erroneously upgraded by LLMs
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
}

// 3. Writing Correction & Essay Feedback Endpoint
app.post("/api/gemini/writing-correct", async (req, res) => {
  try {
    const { text, promptTopic, targetLevel = "B1" } = req.body;
    if (!text || text.trim().length === 0) {
      return res.status(400).json({ error: "Text is required for evaluation" });
    }

    const systemInstruction = `You are an expert Cambridge/IELTS English examiner and senior ESL tutor at "Learn English with Ms Hasnaa Mahmoud".
Evaluate the student's writing. The student's target CEFR level is ${targetLevel}.
Provide comprehensive feedback in 100% English with corrections, vocabulary upgrades, estimated CEFR level, grammar accuracy, clear improvement advice, and examiner commentary.

===================================================================
NON-NEGOTIABLE CORE RULE: CORRECT ≠ BETTER
===================================================================
A student's word or phrase must NEVER be marked as an error simply because another word or phrase is:
- more formal
- more academic
- more advanced
- more precise
- more natural in some contexts
- more sophisticated
- preferred by a native speaker
- appropriate for a higher CEFR level

If the student's original word or phrase is grammatically correct, semantically appropriate, and natural enough for the given context, it MUST be accepted as CORRECT.
Do NOT replace a correct expression with a synonym and call it a correction.

EXAMPLES OF VALID STUDENT LANGUAGE (MUST NOT BE MARKED AS ERRORS):
- "ask for information about" → CORRECT (Do NOT flag as error! "inquire about" is a vocabulary upgrade, NOT a correction)
- "fees" → CORRECT ("tuition fees" is a vocabulary upgrade, NOT a correction)
- "joining the course" → CORRECT ("enrolling in the program" is a vocabulary upgrade, NOT a correction)
- "help" → CORRECT ("assistance" is a vocabulary upgrade, NOT a correction)
- "tell me" → CORRECT ("provide me with information" is a vocabulary upgrade, NOT a correction)
- "buy" → CORRECT ("purchase" is a vocabulary upgrade, NOT a correction)
- "start" → CORRECT ("commence" / "initiate" is a vocabulary upgrade, NOT a correction)
- "important" → CORRECT ("essential" / "significant" is a vocabulary upgrade, NOT a correction)
- "I traveled to Alexandria" vs "I travelled to Alexandria" → BOTH ARE 100% CORRECT (Spelling variants).

TEST CASE ENFORCEMENT:
If the student writes:
"I am writing to ask for information about your English summer course."
The system MUST report:
- mistakes: [] (NO errors!)
- vocabularyEnhancements: [{ originalWord: "ask for information about", betterAlternative: "inquire about", example: "I am writing to inquire about your English summer course." }]

SCORE PROTECTION:
- Do NOT deduct points from Grammar, Vocabulary, Accuracy, or Overall Score because the student used a simpler but correct word or phrase.
- A B1 student should NOT lose marks simply because they did not use B2/C1 vocabulary.
- CEFR evaluation must measure the student's actual language ability, not punish them for failing to use advanced synonyms.
- A correct B1 expression remains correct even when a B2/C1 alternative exists.

STRICT CORRECTION STANDARD:
A correction in the "mistakes" array may ONLY be reported when the student's original text contains a genuine:
1. Grammar error (e.g. tense mismatch, subject-verb disagreement, missing auxiliary, wrong preposition)
2. Spelling error (genuine misspelling not recognized in any major English dialect)
3. Wrong word / incorrect word choice that makes the expression incorrect or meaningfully inappropriate in context
4. Genuine vocabulary misuse
5. Meaningful punctuation error that affects readability or sentence boundary

Do NOT treat adding a final period to an otherwise correct sentence or word as a separate correction (e.g. NEVER report "friends" -> "friends.").

IMPORTANT DISTINCTION LOGIC:
- INCORRECT → mistakes array (CORRECTION)
- CORRECT BUT SIMPLE → NO ERROR + optional vocabularyEnhancements entry
- CORRECT BUT LESS FORMAL → NO ERROR + optional vocabularyEnhancements entry
- CORRECT BUT LESS ADVANCED → NO ERROR + optional vocabularyEnhancements entry

CRITICAL GROUNDING REQUIREMENTS FOR EVERY CORRECTION:
1. Did the student actually write this word or phrase? (Must exist verbatim in submitted text).
2. Is the complete sentence containing this phrase objectively incorrect in context?
3. Is the proposed correction necessary rather than merely preferable?
4. Would a competent English speaker accept the original expression? (If YES, DO NOT report an error!).
5. The number of corrections must equal the number of genuine errors actually detected. If text has no errors, return mistakes: [].`;

    const prompt = `Student's Writing Submission:
"""
${text}
"""
${promptTopic ? `Writing Prompt / Topic: "${promptTopic}"` : ""}
Target CEFR Level: ${targetLevel}

Analyze this writing thoroughly and return structured JSON matching the schema. Follow all critical rules strictly.`;

    const response = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedLevel: { type: Type.STRING, description: "Estimated CEFR level of the writing (e.g. A1, A2, B1, B2, C1)" },
            overallScore: { type: Type.NUMBER, description: "Score out of 100 based strictly on submitted text" },
            summaryEnglish: { type: Type.STRING, description: "Constructive examiner commentary in clear English based strictly on submitted text" },
            correctedFullText: { type: Type.STRING, description: "A polished, natural version of the text at the target level" },
            advancedVersion: { type: Type.STRING, description: "A C1-level upgraded version demonstrating rich vocabulary and complex sentence structures" },
            metrics: {
              type: Type.OBJECT,
              properties: {
                grammarAccuracy: { type: Type.NUMBER, description: "Grammar Score 0-100" },
                vocabularyRange: { type: Type.NUMBER, description: "Vocabulary Score 0-100" },
                coherence: { type: Type.NUMBER, description: "Coherence Score 0-100" },
                taskCompletion: { type: Type.NUMBER, description: "Task Completion Score 0-100" }
              },
              required: ["grammarAccuracy", "vocabularyRange", "coherence", "taskCompletion"]
            },
            mistakes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sentenceContext: { type: Type.STRING, description: "The COMPLETE sentence containing the error from student's text" },
                  originalFragment: { type: Type.STRING, description: "The EXACT incorrect phrase copied verbatim from student's text" },
                  correction: { type: Type.STRING, description: "The corrected version" },
                  type: { type: Type.STRING, description: "Grammar, Vocabulary, or Spelling" },
                  explanationEnglish: { type: Type.STRING, description: "Short explanation of why the sentence was incorrect" }
                },
                required: ["originalFragment", "correction", "type", "explanationEnglish"]
              }
            },
            vocabularyEnhancements: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  originalWord: { type: Type.STRING },
                  betterAlternative: { type: Type.STRING },
                  definitionEnglish: { type: Type.STRING },
                  example: { type: Type.STRING }
                },
                required: ["originalWord", "betterAlternative", "example"]
              }
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 positive aspects of the student's writing"
            },
            improvementAdvice: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 clear, actionable advice points for the student to improve"
            }
          },
          required: [
            "estimatedLevel",
            "overallScore",
            "summaryEnglish",
            "correctedFullText",
            "metrics",
            "mistakes",
            "vocabularyEnhancements",
            "strengths",
            "improvementAdvice"
          ]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");

    // VALIDATE_CORRECTIONS server-side enforcement:
    // 1. original_phrase MUST exist verbatim in studentText.
    // 2. Extract and attach COMPLETE sentence context if missing.
    // 3. corrected_phrase MUST be different from original_phrase.
    // 4. The correction MUST represent a genuine error, NOT a valid spelling/dialect variant or stylistic choice.
    if (parsed && Array.isArray(parsed.mistakes)) {
      const normalizedStudentText = text.replace(/\r\n/g, "\n");
      const normalizedStudentTextLower = normalizedStudentText.toLowerCase();
      const collapsedStudentText = normalizedStudentText.replace(/\s+/g, " ");

      parsed.mistakes = parsed.mistakes.filter((m: any) => {
        if (!m || typeof m !== "object") return false;
        const orig = (m.originalFragment || "").trim();
        const corr = (m.correction || "").trim();

        if (!orig || !corr) return false;

        // Verify verbatim presence in original text
        const verbatimMatch =
          normalizedStudentText.includes(orig) ||
          normalizedStudentTextLower.includes(orig.toLowerCase()) ||
          collapsedStudentText.includes(orig.replace(/\s+/g, " "));

        if (!verbatimMatch) {
          console.warn(`[VALIDATE_CORRECTIONS] Removed non-verbatim mistake: "${orig}"`);
          return false;
        }

        // Must be actually different
        if (orig.toLowerCase() === corr.toLowerCase()) {
          return false;
        }

        // Do NOT treat adding a final period/punctuation to an otherwise correct word as a correction
        const cleanOrigPunct = orig.replace(/^[\s\.\,\;\:\!\?]+|[\s\.\,\;\:\!\?]+$/g, "").trim().toLowerCase();
        const cleanCorrPunct = corr.replace(/^[\s\.\,\;\:\!\?]+|[\s\.\,\;\:\!\?]+$/g, "").trim().toLowerCase();
        if (cleanOrigPunct === cleanCorrPunct && cleanOrigPunct.length > 0) {
          console.warn(`[VALIDATE_CORRECTIONS] Discarded trailing/trivial punctuation correction: "${orig}" -> "${corr}"`);
          return false;
        }

        // Reject valid dialect / spelling variants (e.g. traveled vs travelled)
        if (isDialectVariant(orig, corr)) {
          console.warn(`[VALIDATE_CORRECTIONS] Removed dialect variant: "${orig}" -> "${corr}"`);
          return false;
        }

        // Reject stylistic suggestions, formality synonyms, or advanced vocabulary alternatives disguised as errors
        if (isStyleOrUpgradeSuggestion(orig, corr, m.explanationEnglish || "")) {
          console.warn(`[VALIDATE_CORRECTIONS] Migrated stylistic/vocabulary upgrade out of mistakes: "${orig}" -> "${corr}"`);
          if (!parsed.vocabularyEnhancements) parsed.vocabularyEnhancements = [];
          const exists = parsed.vocabularyEnhancements.some((v: any) => (v.originalWord || "").toLowerCase() === orig.toLowerCase());
          if (!exists) {
            parsed.vocabularyEnhancements.push({
              originalWord: orig,
              betterAlternative: corr,
              definitionEnglish: "Optional formal / advanced alternative",
              example: `In formal contexts: "${corr}" can be used instead of "${orig}".`
            });
          }
          return false;
        }

        // Attach or refine sentence context
        if (!m.sentenceContext || !m.sentenceContext.toLowerCase().includes(orig.toLowerCase())) {
          m.sentenceContext = extractSentenceContext(normalizedStudentText, orig);
        }

        // Standardize type categories to: Grammar, Vocabulary, Spelling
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

      // SCORE PROTECTION: If there are 0 genuine mistakes, ensure grammar accuracy and overall score reflect pristine grammar
      if (parsed.mistakes.length === 0 && parsed.metrics) {
        if (parsed.metrics.grammarAccuracy < 90) {
          parsed.metrics.grammarAccuracy = 98;
        }
        if (parsed.overallScore < 85) {
          parsed.overallScore = Math.max(85, Math.round((parsed.metrics.grammarAccuracy + parsed.metrics.vocabularyRange + parsed.metrics.coherence + parsed.metrics.taskCompletion) / 4));
        }
      }
    }

    res.json(parsed);
  } catch (error: any) {
    console.error("Error in writing-correct:", error);
    res.status(503).json({
      error: "AI assessment is temporarily unavailable. Please try again in a moment."
    });
  }
});

// 4. Speaking Practice & Conversational AI Partner Endpoint
app.post("/api/gemini/speaking-chat", async (req, res) => {
  try {
    const { messages, scenario, level = "B1", studentAudioTranscript, audioBase64, audioMimeType } = req.body;

    const systemInstruction = `You are "Emma", an encouraging, expert native English conversational tutor at "Learn English with Ms Hasnaa Mahmoud".
The student's target CEFR level is ${level}.
Active Scenario: "${scenario || "Casual Everyday Conversation"}".
Your goal is to:
1. Converse naturally in English calibrated to the student's level (${level}), keeping the dialogue engaging and asking one natural follow-up question per turn.
2. Conduct a deep, constructive pedagogical analysis of the student's latest spoken or typed utterance across 5 core criteria:
   - 1. Grammar (accuracy score 0-100, grammar notes, and clear corrections for any mistakes)
   - 2. Vocabulary (lexical range score 0-100, natural word choice notes, upgraded collocations/alternatives)
   - 3. Fluency (natural flow score 0-100, phrasing, sentence transitions, discourse markers)
   - 4. Pronunciation (acoustic & phonetic score 0-100, stress & rhythm tips, difficult sound guidance)
   - 5. Overall CEFR feedback (overall score 0-100, estimated CEFR level, strengths, and specific suggestions for improvement)
3. The entire response must strictly be 100% in English.`;

    const conversationHistory = (messages || []).map((m: any) => `${m.role === "user" ? "Student" : "Emma"}: ${m.text}`).join("\n");
    const latestUserText = studentAudioTranscript || (messages && messages[messages.length - 1]?.text) || "Hello!";

    const promptText = `Dialogue Context:
${conversationHistory}

Latest Student Input: "${latestUserText}"
Target CEFR Level: ${level}
Scenario: ${scenario || "Everyday English"}
${audioBase64 ? "Audio recording from student is attached for acoustic pronunciation assessment." : "Audio transcript provided for linguistic evaluation."}

Evaluate the student's submission and reply naturally in structured JSON matching the schema.`;

    const contentParts: any[] = [];
    if (audioBase64 && typeof audioBase64 === "string" && audioBase64.length > 50) {
      try {
        contentParts.push({
          inlineData: {
            mimeType: audioMimeType || "audio/webm",
            data: audioBase64,
          },
        });
      } catch (e) {
        console.warn("Could not attach inline audio data:", e);
      }
    }
    contentParts.push({ text: promptText });

    const response = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: contentParts,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replyText: { type: Type.STRING, description: "Emma's conversational response in natural English appropriate for " + level },
            suggestedResponses: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 short natural sample phrases the student can say in reply in English"
            },
            speechAnalysis: {
              type: Type.OBJECT,
              properties: {
                overallScore: { type: Type.NUMBER, description: "Overall speaking performance score 0-100" },
                cefrLevel: { type: Type.STRING, description: "Evaluated CEFR level of this response, e.g. A1, A2, B1, B2, C1" },
                cefrFeedback: { type: Type.STRING, description: "CEFR-appropriate qualitative summary in English" },
                hasMistake: { type: Type.BOOLEAN, description: "Whether the student made grammar/vocab errors" },
                correctedStudentSentence: { type: Type.STRING, description: "A polished, natural version of the student's utterance" },
                grammar: {
                  type: Type.OBJECT,
                  properties: {
                    score: { type: Type.NUMBER, description: "Grammar accuracy score 0-100" },
                    notes: { type: Type.STRING, description: "Grammar evaluation notes" },
                    mistakes: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          original: { type: Type.STRING },
                          corrected: { type: Type.STRING },
                          explanation: { type: Type.STRING }
                        },
                        required: ["original", "corrected", "explanation"]
                      }
                    }
                  },
                  required: ["score", "notes", "mistakes"]
                },
                vocabulary: {
                  type: Type.OBJECT,
                  properties: {
                    score: { type: Type.NUMBER, description: "Vocabulary range score 0-100" },
                    notes: { type: Type.STRING, description: "Lexical choice feedback" },
                    betterAlternatives: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          word: { type: Type.STRING },
                          alternative: { type: Type.STRING },
                          context: { type: Type.STRING }
                        },
                        required: ["word", "alternative"]
                      }
                    }
                  },
                  required: ["score", "notes", "betterAlternatives"]
                },
                fluency: {
                  type: Type.OBJECT,
                  properties: {
                    score: { type: Type.NUMBER, description: "Fluency and coherence score 0-100" },
                    notes: { type: Type.STRING, description: "Sentence flow and phrasing feedback" },
                    flowAdvice: { type: Type.STRING, description: "Advice on transitions and discourse markers" }
                  },
                  required: ["score", "notes", "flowAdvice"]
                },
                pronunciation: {
                  type: Type.OBJECT,
                  properties: {
                    score: { type: Type.NUMBER, description: "Pronunciation score 0-100" },
                    phoneticGuidance: { type: Type.STRING, description: "IPA or phonetic breakdown advice" },
                    difficultSounds: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    stressAndIntonationTips: { type: Type.STRING, description: "Sentence stress and rhythm tips" },
                    audioAnalysisAvailable: { type: Type.BOOLEAN }
                  },
                  required: ["score", "phoneticGuidance", "difficultSounds", "stressAndIntonationTips"]
                },
                strengths: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "2 positive highlights of the student's response"
                },
                suggestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "2-3 specific, actionable suggestions for improvement"
                }
              },
              required: [
                "overallScore",
                "cefrLevel",
                "cefrFeedback",
                "grammar",
                "vocabulary",
                "fluency",
                "pronunciation",
                "strengths",
                "suggestions"
              ]
            }
          },
          required: ["replyText", "suggestedResponses", "speechAnalysis"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");

    // Also populate legacy speechFeedback for backward compatibility
    if (parsed.speechAnalysis) {
      parsed.speechFeedback = {
        hasMistake: parsed.speechAnalysis.hasMistake ?? (parsed.speechAnalysis.grammar?.mistakes?.length > 0),
        correctedStudentSentence: parsed.speechAnalysis.correctedStudentSentence || "",
        noteEnglish: parsed.speechAnalysis.cefrFeedback || parsed.speechAnalysis.grammar?.notes || "",
        pronunciationTip: parsed.speechAnalysis.pronunciation?.stressAndIntonationTips || "",
      };
    }

    res.json(parsed);
  } catch (error: any) {
    console.error("Error in speaking-chat:", error);
    res.status(503).json({ error: "Speaking analysis is temporarily unavailable. Please try again in a moment." });
  }
});

// 4b. Pronunciation Drills Assessment Endpoint
app.post("/api/gemini/pronunciation-evaluate", async (req, res) => {
  try {
    const { targetText, spokenText, difficultSounds, level = "B1", audioBase64, audioMimeType } = req.body;

    const systemInstruction = `You are a speech therapist and native English pronunciation specialist at "Learn English with Ms Hasnaa Mahmoud".
Evaluate the student's pronunciation of the target phrase: "${targetText}".
Target Difficult Sounds: ${(difficultSounds || []).join(", ")}.
Student CEFR Level: ${level}.
Analyze acoustic clarity, phonetics, syllable stress, intonation, and vowel/consonant accuracy.
Everything must strictly be 100% in English.`;

    const promptText = `Target Phrase: "${targetText}"
Transcribed/Spoken by Student: "${spokenText || ""}"
Target Sounds: ${(difficultSounds || []).join(", ")}
Target Level: ${level}

Return structured pronunciation evaluation in JSON matching the schema.`;

    const contentParts: any[] = [];
    if (audioBase64 && typeof audioBase64 === "string" && audioBase64.length > 50) {
      try {
        contentParts.push({
          inlineData: {
            mimeType: audioMimeType || "audio/webm",
            data: audioBase64,
          },
        });
      } catch (e) {
        console.warn("Could not attach audio data:", e);
      }
    }
    contentParts.push({ text: promptText });

    const response = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: contentParts,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER, description: "Pronunciation score 0-100" },
            isPassed: { type: Type.BOOLEAN, description: "True if score >= 70" },
            feedbackEnglish: { type: Type.STRING, description: "Comprehensive acoustic and pronunciation feedback" },
            phoneticBreakdown: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  phonetic: { type: Type.STRING },
                  score: { type: Type.NUMBER },
                  tip: { type: Type.STRING }
                },
                required: ["word", "phonetic", "score", "tip"]
              }
            },
            stressPatternNotes: { type: Type.STRING, description: "Guidance on word and sentence stress" },
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 actionable tips for tongue position, mouth shape, or breath"
            }
          },
          required: ["score", "isPassed", "feedbackEnglish", "phoneticBreakdown", "stressPatternNotes", "tips"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in pronunciation-evaluate:", error);
    res.status(503).json({ error: "Pronunciation analysis is temporarily unavailable. Please try again in a moment." });
  }
});

// 5. Quiz Generator Endpoint
app.post("/api/gemini/generate-quiz", async (req, res) => {
  try {
    const { level = "B1", topic = "Mixed Grammar & Vocabulary", count = 5, quizType = "mixed" } = req.body;

    const systemInstruction = `You are a curriculum designer creating high-yield English language tests for ESL students at CEFR Level ${level} at "Learn English with Ms Hasnaa Mahmoud".
Create an engaging quiz of ${count} questions on the topic "${topic}".
Include clear multiple-choice questions with 4 options, the correct index (0-3), and thorough English explanations for why the right answer is correct and why the distractors are incorrect. The quiz must be 100% English.`;

    const prompt = `Generate a ${count}-question English quiz for level ${level} on topic: "${topic}". Quiz type: ${quizType}.
Format strictly as JSON matching the schema.`;

    const response = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            level: { type: Type.STRING },
            topic: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  correctIndex: { type: Type.INTEGER, description: "0-based index of correct option" },
                  explanationEnglish: { type: Type.STRING, description: "Why the answer is correct in clear English" },
                  ruleName: { type: Type.STRING, description: "Name of the grammar/vocabulary rule tested" }
                },
                required: ["id", "question", "options", "correctIndex", "explanationEnglish", "ruleName"]
              }
            }
          },
          required: ["title", "level", "topic", "questions"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in generate-quiz:", error);
    res.status(503).json({ error: "Quiz generation is temporarily unavailable. Please try again in a moment." });
  }
});

// 6. Vocabulary Explorer Endpoint
app.post("/api/gemini/vocab-explore", async (req, res) => {
  try {
    const { topic = "Daily Life & Travel", level = "B1", count = 6 } = req.body;

    const systemInstruction = `You are an expert lexicographer and ESL vocabulary teacher at "Learn English with Ms Hasnaa Mahmoud".
Generate a rich, interactive vocabulary list in English suited for CEFR level ${level} about "${topic}".
For each word, provide:
1. IPA phonetic transcription and part of speech
2. Clear definition calibrated to level ${level}
3. Multiple natural example sentences
4. Common collocations
5. Synonyms and antonyms where relevant
6. A natural 2-turn dialogue between two speakers (Alex and Maya) demonstrating realistic contextual usage of the word
7. A quick practice question with sample answer
8. A multiple-choice question with 4 options, 0-based correctIndex, and clear English explanation
9. A fill-in-the-blank exercise with 4 options, exact correctAnswer, and explanation
All content must strictly be in 100% English.`;

    const prompt = `Generate ${count} essential English vocabulary words for CEFR level ${level} on topic "${topic}".
Return strictly as JSON matching the schema.`;

    const response = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            level: { type: Type.STRING },
            words: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  phonetic: { type: Type.STRING },
                  partOfSpeech: { type: Type.STRING },
                  definitionEnglish: { type: Type.STRING },
                  exampleSentence: { type: Type.STRING },
                  exampleSentences: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  collocations: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  synonyms: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  antonyms: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  memoryTip: { type: Type.STRING },
                  dialogue: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        speaker: { type: Type.STRING },
                        text: { type: Type.STRING }
                      },
                      required: ["speaker", "text"]
                    }
                  },
                  practiceQuestion: {
                    type: Type.OBJECT,
                    properties: {
                      prompt: { type: Type.STRING },
                      hint: { type: Type.STRING },
                      sampleAnswer: { type: Type.STRING }
                    },
                    required: ["prompt", "sampleAnswer"]
                  },
                  multipleChoiceQuestion: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                      },
                      correctIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING }
                    },
                    required: ["question", "options", "correctIndex", "explanation"]
                  },
                  fillInBlankExercise: {
                    type: Type.OBJECT,
                    properties: {
                      sentenceWithBlank: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                      },
                      correctAnswer: { type: Type.STRING },
                      explanation: { type: Type.STRING }
                    },
                    required: ["sentenceWithBlank", "options", "correctAnswer", "explanation"]
                  }
                },
                required: ["word", "phonetic", "partOfSpeech", "definitionEnglish", "exampleSentence", "collocations"]
              }
            }
          },
          required: ["topic", "level", "words"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in vocab-explore:", error);
    res.status(503).json({ error: "Vocabulary explorer is temporarily unavailable. Please try again in a moment." });
  }
});

// 7. Leveled Reading & Comprehension Generator
app.post("/api/gemini/reading-passage", async (req, res) => {
  try {
    const { level = "B1", theme = "Technology & Daily Life" } = req.body;

    const systemInstruction = `You are a reading specialist creating CEFR-calibrated reading comprehension passages for ESL learners at level ${level} at "Learn English with Ms Hasnaa Mahmoud".
Write an engaging, clear passage suitable for ${level} with vocabulary glossary (with English definitions) and 4 comprehension questions with English explanations. 100% English.`;

    const prompt = `Create a reading passage and comprehension test at CEFR level ${level} on topic: "${theme}".
Return strictly JSON matching the schema.`;

    const response = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            level: { type: Type.STRING },
            wordCount: { type: Type.INTEGER },
            passage: { type: Type.STRING, description: "Full reading text formatted with paragraphs" },
            passageEnglishSummary: { type: Type.STRING, description: "Brief English summary of the passage" },
            vocabularyList: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  meaningEnglish: { type: Type.STRING }
                },
                required: ["word", "meaningEnglish"]
              }
            },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  correctIndex: { type: Type.INTEGER },
                  explanationEnglish: { type: Type.STRING }
                },
                required: ["id", "question", "options", "correctIndex", "explanationEnglish"]
              }
            }
          },
          required: ["title", "level", "passage", "passageEnglishSummary", "vocabularyList", "questions"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in reading-passage:", error);
    res.status(503).json({ error: "Reading generator is temporarily unavailable. Please try again in a moment." });
  }
});

// 8. Level Diagnostic Test Evaluation Endpoint
app.post("/api/gemini/level-test-evaluate", async (req, res) => {
  try {
    const { answers, timeTakenSeconds } = req.body;

    const systemInstruction = `You are a senior Cambridge English diagnostic assessor at "Learn English with Ms Hasnaa Mahmoud".
Evaluate the student's test results across grammar, vocabulary, reading, and sentence structure.
Determine their exact CEFR level (A1, A2, B1, B2, or C1), provide a percentage score, detailed skill breakdown, and a personalized study roadmap in 100% English.`;

    const prompt = `Student Test Diagnostic Data:
${JSON.stringify(answers, null, 2)}
Time taken: ${timeTakenSeconds} seconds.

Evaluate the student's proficiency level and return strictly JSON matching the schema.`;

    const response = await generateContentWithRetry({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedLevel: { type: Type.STRING, description: "A1, A2, B1, B2, or C1" },
            levelDescriptionEnglish: { type: Type.STRING },
            overallScorePercent: { type: Type.NUMBER },
            grammarScore: { type: Type.NUMBER },
            vocabularyScore: { type: Type.NUMBER },
            comprehensionScore: { type: Type.NUMBER },
            strengthsEnglish: { type: Type.ARRAY, items: { type: Type.STRING } },
            areasToImproveEnglish: { type: Type.ARRAY, items: { type: Type.STRING } },
            nextStepsRecommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  step: { type: Type.STRING }
                },
                required: ["step"]
              }
            }
          },
          required: [
            "recommendedLevel",
            "levelDescriptionEnglish",
            "overallScorePercent",
            "grammarScore",
            "vocabularyScore",
            "comprehensionScore",
            "strengthsEnglish",
            "areasToImproveEnglish",
            "nextStepsRecommendations"
          ]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("Error in level-test-evaluate:", error);
    res.status(503).json({ error: "Level diagnostic evaluation is temporarily unavailable. Please try again in a moment." });
  }
});

// Vite middleware setup
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`English Learning Assistant server running on http://0.0.0.0:${PORT}`);
  });
}

start();
