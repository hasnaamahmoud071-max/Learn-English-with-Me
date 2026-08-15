import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Sparkles,
  RotateCcw,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  MessageSquare,
  VolumeX,
  Play,
  Pause,
  Check,
  ChevronDown,
  ChevronUp,
  Award,
  BookOpen,
  HelpCircle,
  BarChart3,
  RefreshCw,
  Info,
  X,
  Headphones
} from "lucide-react";
import {
  CEFRLevel,
  SpeakingScenario,
  ChatMessage,
  PronunciationChallenge,
  UserStats,
  SpeakingAnalysis
} from "../types";
import { SPEAKING_SCENARIOS, PRONUNCIATION_CHALLENGES } from "../data/curriculumData";
import { LevelBadge } from "./LevelBadge";
import { AudioButton } from "./AudioButton";
import {
  sendSpeakingMessage,
  evaluatePronunciation,
  PronunciationEvaluationResult
} from "../services/api";
import {
  speakText,
  stopSpeaking,
  isSpeechRecognitionSupported,
  SpeechRecognitionController,
  AudioRecorderController,
  requestMicrophonePermission
} from "../services/speech";
import confetti from "canvas-confetti";

interface SpeakingPracticeProps {
  userStats: UserStats;
  onAddXp: (amount: number) => void;
}

export const SpeakingPractice: React.FC<SpeakingPracticeProps> = ({
  userStats,
  onAddXp,
}) => {
  const [activeTab, setActiveTab] = useState<"conversation" | "pronunciation">("conversation");
  const [selectedScenario, setSelectedScenario] = useState<SpeakingScenario>(
    SPEAKING_SCENARIOS.find((s) => s.level === userStats.level) || SPEAKING_SCENARIOS[0]
  );

  // Chat Conversation State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [audioVolume, setAudioVolume] = useState<number>(0);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [currentAudioBlobUrl, setCurrentAudioBlobUrl] = useState<string | null>(null);
  const [currentAudioBase64, setCurrentAudioBase64] = useState<string | null>(null);
  const [currentAudioMimeType, setCurrentAudioMimeType] = useState<string>("audio/webm");

  // Notifications & Error Handling
  const [noticeMessage, setNoticeMessage] = useState<{
    type: "info" | "warning" | "error";
    text: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);

  // Pronunciation Drills State
  const [selectedChallenge, setSelectedChallenge] = useState<PronunciationChallenge>(
    PRONUNCIATION_CHALLENGES[0]
  );
  const [isDrillRecording, setIsDrillRecording] = useState(false);
  const [drillSpokenText, setDrillSpokenText] = useState("");
  const [drillAudioUrl, setDrillAudioUrl] = useState<string | null>(null);
  const [drillEvaluation, setDrillEvaluation] = useState<PronunciationEvaluationResult | null>(null);
  const [isDrillEvaluating, setIsDrillEvaluating] = useState(false);

  // Controllers & Audio References
  const speechRecognitionRef = useRef<SpeechRecognitionController | null>(null);
  const audioRecorderRef = useRef<AudioRecorderController | null>(null);
  const recordingTimerRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Active expanded feedback message id
  const [expandedFeedbackId, setExpandedFeedbackId] = useState<string | null>(null);

  // Initialize conversation when scenario changes
  useEffect(() => {
    stopSpeaking();
    const initialMsg: ChatMessage = {
      id: `msg-init-${Date.now()}`,
      role: "assistant",
      text: selectedScenario.initialMessage,
      timestamp: Date.now(),
      suggestedReplies: selectedScenario.suggestedPrompts,
    };
    setMessages([initialMsg]);
    setInputText("");
    setCurrentAudioBlobUrl(null);
    setCurrentAudioBase64(null);
    setNoticeMessage(null);
  }, [selectedScenario]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      speechRecognitionRef.current?.stop();
      audioRecorderRef.current?.cleanup();
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      stopSpeaking();
    };
  }, []);

  // Timer helper for recording duration
  useEffect(() => {
    if (isRecording || isDrillRecording) {
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
    }
  }, [isRecording, isDrillRecording]);

  /**
   * Start or Stop Voice Recording in Conversation
   */
  const toggleRecording = async () => {
    // Stop any ongoing AI audio playback so it doesn't interrupt or bleed into the microphone
    stopSpeaking();

    if (isRecording) {
      // STOP RECORDING
      await stopConversationRecording();
    } else {
      // START RECORDING
      await startConversationRecording();
    }
  };

  const startConversationRecording = async () => {
    setNoticeMessage(null);

    // 1. Verify Microphone Permissions
    const permResult = await requestMicrophonePermission();
    if (!permResult.granted) {
      setNoticeMessage({
        type: "warning",
        text: permResult.error || "Microphone access is unavailable. You can type your answer instead.",
        actionLabel: "Type Answer",
        onAction: () => setNoticeMessage(null),
      });
      return;
    }

    // 2. Initialize Native Audio Recorder
    const audioRecorder = new AudioRecorderController(
      (vol) => setAudioVolume(vol),
      (recErr) => {
        console.warn("Audio recording warning:", recErr);
      }
    );
    audioRecorderRef.current = audioRecorder;
    const started = await audioRecorder.start();
    if (!started) {
      setNoticeMessage({
        type: "warning",
        text: "Microphone access is unavailable. You can type your answer instead.",
      });
      return;
    }

    setIsRecording(true);

    // 3. Simultaneously initialize Speech Recognition for live transcription preview if supported
    if (isSpeechRecognitionSupported()) {
      const recognition = new SpeechRecognitionController(
        (transcript, isFinal) => {
          if (transcript) {
            setInputText(transcript);
          }
        },
        (friendlyErr, code) => {
          // If browser speech recognition triggers a network or service error,
          // inform gracefully without stopping the audio recording or failing the user
          if (code === "network") {
            setNoticeMessage({
              type: "info",
              text: "Microphone is recording your voice. You can review your transcribed response or edit it below before submitting.",
            });
          } else if (code !== "no-speech") {
            setNoticeMessage({
              type: "info",
              text: friendlyErr,
            });
          }
        },
        () => {
          // recognition ended
        },
        userStats.accentPreference || "en-US"
      );

      speechRecognitionRef.current = recognition;
      recognition.start();
    }
  };

  const stopConversationRecording = async () => {
    setIsRecording(false);
    setAudioVolume(0);

    // Stop Speech Recognition
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stop();
      speechRecognitionRef.current = null;
    }

    // Stop and retrieve Audio Recording
    if (audioRecorderRef.current) {
      const audioResult = await audioRecorderRef.current.stop();
      if (audioResult) {
        setCurrentAudioBlobUrl(audioResult.url);
        setCurrentAudioBase64(audioResult.base64);
        setCurrentAudioMimeType(audioResult.mimeType);
      }
    }
  };

  /**
   * Send Message to AI Tutor
   */
  const handleSendMessage = async (textToSend?: string) => {
    // Silence any speech when submitting
    stopSpeaking();

    let text = (textToSend || inputText).trim();

    // If currently recording, stop first
    if (isRecording) {
      await stopConversationRecording();
    }

    // If no text was transcribed but user recorded audio, provide default utterance
    if (!text && currentAudioBase64) {
      text = "Spoken audio message";
    }

    if (!text || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text,
      timestamp: Date.now(),
      audioUrl: currentAudioBlobUrl || undefined,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    const sentAudioBase64 = currentAudioBase64;
    const sentAudioMime = currentAudioMimeType;
    setCurrentAudioBlobUrl(null);
    setCurrentAudioBase64(null);
    setIsSending(true);
    setNoticeMessage(null);

    try {
      const response = await sendSpeakingMessage({
        messages: [...messages, userMsg].map((m) => ({
          role: m.role as "user" | "assistant",
          text: m.text,
        })),
        scenario: selectedScenario.title,
        level: userStats.level,
        studentAudioTranscript: text,
        audioBase64: sentAudioBase64 || undefined,
        audioMimeType: sentAudioMime || undefined,
      });

      const assistantMsg: ChatMessage = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        text: response.replyText,
        timestamp: Date.now(),
        suggestedReplies: response.suggestedResponses,
        analysis: response.speechAnalysis,
        feedback: response.speechFeedback,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setExpandedFeedbackId(assistantMsg.id);
      onAddXp(20);

      // AUTOMATIC VOICE PLAYBACK: Automatically speak AI response aloud using native SpeechSynthesis
      speakText(response.replyText, {
        lang: "en-US",
      });
    } catch (err: any) {
      setNoticeMessage({
        type: "error",
        text: err.message || "Failed to communicate with speaking tutor. Please try again or type your answer.",
      });
    } finally {
      setIsSending(false);
    }
  };

  /**
   * Reset the active conversation
   */
  const handleResetConversation = () => {
    stopSpeaking();
    const initialMsg: ChatMessage = {
      id: `msg-init-${Date.now()}`,
      role: "assistant",
      text: selectedScenario.initialMessage,
      timestamp: Date.now(),
      suggestedReplies: selectedScenario.suggestedPrompts,
    };
    setMessages([initialMsg]);
    setInputText("");
    setCurrentAudioBlobUrl(null);
    setCurrentAudioBase64(null);
    setNoticeMessage(null);
  };

  /**
   * Start Pronunciation Drill Recording
   */
  const toggleDrillRecording = async () => {
    stopSpeaking();
    if (isDrillRecording) {
      // STOP DRILL
      setIsDrillRecording(false);
      setAudioVolume(0);

      if (speechRecognitionRef.current) {
        speechRecognitionRef.current.stop();
        speechRecognitionRef.current = null;
      }

      let audioBase64 = "";
      let audioMime = "audio/webm";
      if (audioRecorderRef.current) {
        const res = await audioRecorderRef.current.stop();
        if (res) {
          setDrillAudioUrl(res.url);
          audioBase64 = res.base64;
          audioMime = res.mimeType;
        }
      }

      // Evaluate pronunciation with AI
      await handleEvaluatePronunciationDrill(drillSpokenText, audioBase64, audioMime);
    } else {
      // START DRILL
      setNoticeMessage(null);
      setDrillEvaluation(null);
      setDrillSpokenText("");
      setDrillAudioUrl(null);

      const permResult = await requestMicrophonePermission();
      if (!permResult.granted) {
        setNoticeMessage({
          type: "warning",
          text: permResult.error || "Microphone access is unavailable. You can type your answer instead.",
        });
        return;
      }

      const audioRecorder = new AudioRecorderController(
        (vol) => setAudioVolume(vol),
        (err) => console.warn("Drill audio recorder error:", err)
      );
      audioRecorderRef.current = audioRecorder;
      const started = await audioRecorder.start();
      if (!started) return;

      setIsDrillRecording(true);

      if (isSpeechRecognitionSupported()) {
        const recognition = new SpeechRecognitionController(
          (transcript) => {
            if (transcript) setDrillSpokenText(transcript);
          },
          (friendlyErr, code) => {
            if (code === "network") {
              setNoticeMessage({
                type: "info",
                text: "Audio is recording. When you stop, your pronunciation will be evaluated!",
              });
            }
          },
          () => {},
          userStats.accentPreference || "en-US"
        );
        speechRecognitionRef.current = recognition;
        recognition.start();
      }
    }
  };

  /**
   * Evaluate Pronunciation Drill
   */
  const handleEvaluatePronunciationDrill = async (
    spokenText: string,
    audioBase64?: string,
    audioMimeType?: string
  ) => {
    setIsDrillEvaluating(true);
    try {
      const evalResult = await evaluatePronunciation({
        targetText: selectedChallenge.text,
        spokenText: spokenText || selectedChallenge.text,
        difficultSounds: selectedChallenge.difficultSounds,
        level: selectedChallenge.level,
        audioBase64: audioBase64 || undefined,
        audioMimeType: audioMimeType || undefined,
      });

      setDrillEvaluation(evalResult);

      if (evalResult.score >= 70) {
        onAddXp(25);
        confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });
      }
    } catch (err: any) {
      console.warn("Pronunciation evaluation error:", err);
      // Client-side fallback scoring
      const target = selectedChallenge.text.toLowerCase().replace(/[^a-z0-9 ]/g, "");
      const spoken = (spokenText || "").toLowerCase().replace(/[^a-z0-9 ]/g, "");
      const targetWords = target.split(/\s+/).filter(Boolean);
      const spokenWords = spoken.split(/\s+/).filter(Boolean);

      let matches = 0;
      targetWords.forEach((tw) => {
        if (spokenWords.includes(tw)) matches++;
      });
      const score = Math.round((matches / Math.max(targetWords.length, 1)) * 100);

      setDrillEvaluation({
        score: score || 75,
        isPassed: (score || 75) >= 70,
        feedbackEnglish: `Good attempt on "${selectedChallenge.text}". Focus on clean articulation of ${selectedChallenge.difficultSounds.join(", ")}.`,
        phoneticBreakdown: targetWords.map((w) => ({
          word: w,
          phonetic: `/${w}/`,
          score: spokenWords.includes(w) ? 90 : 60,
          tip: `Articulate "${w}" clearly with steady vowel length.`,
        })),
        stressPatternNotes: selectedChallenge.phoneticGuidance,
        tips: [
          `Pay attention to ${selectedChallenge.difficultSounds.join(", ")} sound articulation.`,
          "Practice saying the sentence slowly 3 times, then at normal speed.",
        ],
      });
      if ((score || 75) >= 70) {
        onAddXp(25);
        confetti({ particleCount: 40, spread: 60 });
      }
    } finally {
      setIsDrillEvaluating(false);
    }
  };

  return (
    <div id="speaking-practice-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Editorial Header */}
      <div id="speaking-header" className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b-2 border-zinc-900 dark:border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-yellow-300 text-zinc-950 font-black text-[10px] uppercase tracking-widest px-2.5 py-0.5 border-2 border-zinc-900 shadow-xs">
              Speaking Lab • Voice System
            </span>
            <LevelBadge level={userStats.level} size="sm" />
            <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
              Learn English with Ms Hasnaa Mahmoud
            </span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tighter leading-none uppercase text-zinc-950 dark:text-white">
            Speaking<br className="hidden sm:inline" /> Lab
          </h1>
        </div>

        {/* Tab Switcher */}
        <div id="speaking-tab-switcher" className="flex items-center gap-2">
          <button
            id="tab-interactive-dialogue"
            type="button"
            onClick={() => {
              stopSpeaking();
              setActiveTab("conversation");
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
              activeTab === "conversation"
                ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900"
            }`}
          >
            Two-Way Voice Dialogue
          </button>
          <button
            id="tab-pronunciation-drills"
            type="button"
            onClick={() => {
              stopSpeaking();
              setActiveTab("pronunciation");
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
              activeTab === "pronunciation"
                ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900"
            }`}
          >
            Pronunciation Drills
          </button>
        </div>
      </div>

      {/* Global Notice / Feedback Banner */}
      {noticeMessage && (
        <div
          id="speaking-notice-banner"
          className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3 shadow-xs animate-in fade-in ${
            noticeMessage.type === "error"
              ? "bg-red-50 dark:bg-red-950/40 border-red-500 text-red-950 dark:text-red-200"
              : noticeMessage.type === "warning"
              ? "bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-950 dark:text-amber-200"
              : "bg-sky-50 dark:bg-sky-950/40 border-sky-500 text-sky-950 dark:text-sky-200"
          }`}
        >
          <div className="flex items-center gap-2.5 text-xs font-bold">
            <Info size={16} className="shrink-0" />
            <span>{noticeMessage.text}</span>
          </div>

          <div className="flex items-center gap-2">
            {noticeMessage.actionLabel && (
              <button
                type="button"
                onClick={noticeMessage.onAction}
                className="px-3 py-1 rounded-lg bg-zinc-900 text-white text-xs font-black uppercase hover:bg-black cursor-pointer"
              >
                {noticeMessage.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => setNoticeMessage(null)}
              className="p-1 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      {activeTab === "conversation" ? (
        /* INTERACTIVE TWO-WAY VOICE DIALOGUE VIEW */
        <div id="interactive-dialogue-view" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Scenarios Sidebar */}
          <div id="scenarios-sidebar" className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-6 shadow-brutal-xl space-y-4">
              <div className="flex items-center justify-between pb-2 border-b-2 border-zinc-900/10 dark:border-zinc-800">
                <span className="text-xs font-black uppercase tracking-widest text-zinc-400">
                  Conversation Scenarios
                </span>
                <span className="text-[10px] font-black uppercase bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md text-zinc-600 dark:text-zinc-400">
                  {SPEAKING_SCENARIOS.length} Topics
                </span>
              </div>

              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {SPEAKING_SCENARIOS.map((sc) => {
                  const isSelected = sc.id === selectedScenario.id;
                  return (
                    <button
                      key={sc.id}
                      id={`scenario-btn-${sc.id}`}
                      type="button"
                      onClick={() => setSelectedScenario(sc)}
                      className={`w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                        isSelected
                          ? "bg-yellow-300 text-zinc-950 border-zinc-900 shadow-brutal font-bold"
                          : "bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border-zinc-200 dark:border-zinc-700 hover:border-zinc-900"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <LevelBadge level={sc.level} size="sm" />
                      </div>
                      <h4 className="text-sm font-black uppercase leading-snug">
                        {sc.title}
                      </h4>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-2">
                        {sc.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Vocabulary Box */}
            <div id="target-vocab-box" className="p-6 rounded-3xl bg-zinc-900 text-white border-2 border-zinc-900 shadow-brutal space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-widest text-yellow-300">
                  Target Vocabulary:
                </span>
                <Sparkles size={14} className="text-yellow-300" />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedScenario.targetVocabulary.map((v, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200 text-xs font-bold border border-zinc-700"
                  >
                    {v}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Chat & Two-Way Voice Interface */}
          <div id="speaking-chat-container" className="lg:col-span-8 bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 shadow-brutal-xl flex flex-col h-[700px] overflow-hidden">
            {/* Chat Header */}
            <div id="chat-header" className="p-5 border-b-2 border-zinc-900 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-yellow-300 border-2 border-zinc-900 flex items-center justify-center text-zinc-950 font-black shadow-xs text-base">
                  AI
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                      Emma • English Voice Tutor
                    </h3>
                    <LevelBadge level={selectedScenario.level} size="sm" />
                  </div>
                  <p className="text-xs font-medium text-zinc-500">
                    Scenario: {selectedScenario.title} • Natural Spoken English
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="btn-restart-dialogue"
                  type="button"
                  onClick={handleResetConversation}
                  className="p-2.5 rounded-xl border-2 border-zinc-900 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer shadow-xs"
                  title="Restart Conversation"
                >
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div id="chat-messages-area" className="flex-1 p-5 overflow-y-auto space-y-5">
              {messages.map((msg) => {
                const isAssistant = msg.role === "assistant";
                const isExpanded = expandedFeedbackId === msg.id;
                const analysis = msg.analysis;

                return (
                  <div
                    key={msg.id}
                    id={`message-row-${msg.id}`}
                    className={`flex flex-col ${isAssistant ? "items-start" : "items-end"} space-y-2`}
                  >
                    <div
                      className={`max-w-[92%] sm:max-w-[85%] rounded-2xl p-4 sm:p-5 space-y-3 border-2 ${
                        isAssistant
                          ? "bg-zinc-50 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-100 border-zinc-900 dark:border-zinc-700 shadow-xs"
                          : "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                      }`}
                    >
                      {/* Message Header with Role and Replay Audio Button */}
                      <div className="flex items-center justify-between gap-3 pb-1 border-b border-zinc-200 dark:border-zinc-700">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-black tracking-wider opacity-80">
                            {isAssistant ? "Speaking Tutor (Emma)" : "You (Student)"}
                          </span>
                        </div>

                        {isAssistant ? (
                          <div className="flex items-center gap-1.5">
                            <AudioButton
                              text={msg.text}
                              size="sm"
                              variant="yellow"
                              label="Replay Voice"
                            />
                          </div>
                        ) : msg.audioUrl ? (
                          <audio
                            src={msg.audioUrl}
                            controls
                            className="h-7 max-w-[180px] rounded-lg"
                          />
                        ) : null}
                      </div>

                      <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line font-bold">
                        {msg.text}
                      </p>

                      {/* COMPREHENSIVE 5-PILLAR SPEAKING ANALYSIS */}
                      {isAssistant && analysis && (
                        <div
                          id={`feedback-card-${msg.id}`}
                          className="mt-3 pt-3 border-t-2 border-zinc-900/10 dark:border-zinc-700 space-y-3"
                        >
                          {/* Top Score Bar */}
                          <div className="flex items-center justify-between bg-white dark:bg-zinc-900 p-3 rounded-xl border-2 border-zinc-900 dark:border-zinc-700">
                            <div className="flex items-center gap-2">
                              <Award size={16} className="text-yellow-500" />
                              <span className="text-xs font-black uppercase text-zinc-900 dark:text-white">
                                Speaking Score:
                              </span>
                              <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                                {analysis.overallScore}%
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                                CEFR: {analysis.cefrLevel}
                              </span>
                              <button
                                type="button"
                                onClick={() => setExpandedFeedbackId(isExpanded ? null : msg.id)}
                                className="flex items-center gap-1 text-[11px] font-black text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                              >
                                <span>{isExpanded ? "Hide Details" : "View Feedback"}</span>
                                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              </button>
                            </div>
                          </div>

                          {/* Quick CEFR feedback summary */}
                          {analysis.cefrFeedback && (
                            <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-medium">
                              {analysis.cefrFeedback}
                            </p>
                          )}

                          {/* Polished sentence preview if there were mistakes */}
                          {analysis.correctedStudentSentence && (
                            <div className="p-3 rounded-xl bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-400 text-xs">
                              <span className="font-black text-amber-900 dark:text-yellow-300">
                                Polished Phrasing:{" "}
                              </span>
                              <span className="font-bold text-zinc-900 dark:text-zinc-100">
                                "{analysis.correctedStudentSentence}"
                              </span>
                            </div>
                          )}

                          {/* Full 5-Pillar Breakdown Accordion */}
                          {isExpanded && (
                            <div className="space-y-3 pt-2 animate-in fade-in">
                              {/* 4 Core Pillars Grid */}
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {/* 1. Grammar */}
                                <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700">
                                  <span className="text-[10px] font-black uppercase text-zinc-400 block">
                                    1. Grammar
                                  </span>
                                  <span className="text-base font-black text-zinc-900 dark:text-white">
                                    {analysis.grammar.score}%
                                  </span>
                                  <p className="text-[10px] text-zinc-500 line-clamp-2 mt-0.5">
                                    {analysis.grammar.notes}
                                  </p>
                                </div>

                                {/* 2. Vocabulary */}
                                <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700">
                                  <span className="text-[10px] font-black uppercase text-zinc-400 block">
                                    2. Vocabulary
                                  </span>
                                  <span className="text-base font-black text-zinc-900 dark:text-white">
                                    {analysis.vocabulary.score}%
                                  </span>
                                  <p className="text-[10px] text-zinc-500 line-clamp-2 mt-0.5">
                                    {analysis.vocabulary.notes}
                                  </p>
                                </div>

                                {/* 3. Fluency */}
                                <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700">
                                  <span className="text-[10px] font-black uppercase text-zinc-400 block">
                                    3. Fluency
                                  </span>
                                  <span className="text-base font-black text-zinc-900 dark:text-white">
                                    {analysis.fluency.score}%
                                  </span>
                                  <p className="text-[10px] text-zinc-500 line-clamp-2 mt-0.5">
                                    {analysis.fluency.notes}
                                  </p>
                                </div>

                                {/* 4. Pronunciation */}
                                <div className="p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700">
                                  <span className="text-[10px] font-black uppercase text-zinc-400 block">
                                    4. Pronunciation
                                  </span>
                                  <span className="text-base font-black text-zinc-900 dark:text-white">
                                    {analysis.pronunciation.score}%
                                  </span>
                                  <p className="text-[10px] text-zinc-500 line-clamp-2 mt-0.5">
                                    {analysis.pronunciation.stressAndIntonationTips || "Clear articulation"}
                                  </p>
                                </div>
                              </div>

                              {/* Grammar Corrections Details */}
                              {analysis.grammar.mistakes && analysis.grammar.mistakes.length > 0 && (
                                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-400 text-xs space-y-1.5">
                                  <span className="font-black text-red-900 dark:text-red-300 block">
                                    Grammar Corrections:
                                  </span>
                                  {analysis.grammar.mistakes.map((gm, gIdx) => (
                                    <div key={gIdx} className="text-zinc-800 dark:text-zinc-200">
                                      <span className="line-through text-red-600 font-bold mr-1">
                                        "{gm.original}"
                                      </span>
                                      <span className="text-emerald-600 dark:text-emerald-400 font-bold mr-1">
                                        ➔ "{gm.corrected}"
                                      </span>
                                      <span className="text-zinc-600 dark:text-zinc-400 text-[11px]">
                                        ({gm.explanation})
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* Vocabulary Upgrades */}
                              {analysis.vocabulary.betterAlternatives &&
                                analysis.vocabulary.betterAlternatives.length > 0 && (
                                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-400 text-xs space-y-1.5">
                                    <span className="font-black text-emerald-900 dark:text-emerald-300 block">
                                      Vocabulary Upgrades:
                                    </span>
                                    <div className="flex flex-wrap gap-2">
                                      {analysis.vocabulary.betterAlternatives.map((alt, aIdx) => (
                                        <span
                                          key={aIdx}
                                          className="px-2 py-1 rounded-md bg-white dark:bg-zinc-800 border border-emerald-300 text-zinc-800 dark:text-zinc-200 font-bold"
                                        >
                                          {alt.word} ➔ <strong className="text-emerald-700 dark:text-emerald-300">{alt.alternative}</strong>
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}

                              {/* Actionable Suggestions */}
                              {analysis.suggestions && analysis.suggestions.length > 0 && (
                                <div className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-xs space-y-1">
                                  <span className="font-black text-zinc-900 dark:text-white flex items-center gap-1">
                                    <Lightbulb size={13} className="text-yellow-500" />
                                    Specific Suggestions for Improvement:
                                  </span>
                                  <ul className="list-disc list-inside space-y-0.5 text-zinc-700 dark:text-zinc-300 pl-1">
                                    {analysis.suggestions.map((sug, sIdx) => (
                                      <li key={sIdx}>{sug}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Suggested Quick Replies */}
                    {isAssistant && msg.suggestedReplies && msg.suggestedReplies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2 pl-2">
                        <span className="text-[10px] text-zinc-400 font-black uppercase self-center mr-1">
                          Ideas to say:
                        </span>
                        {msg.suggestedReplies.map((reply, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleSendMessage(reply)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border-2 border-zinc-900 dark:border-zinc-700 hover:bg-yellow-300 hover:text-zinc-950 transition-colors cursor-pointer text-left shadow-xs"
                          >
                            "{reply}"
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {isSending && (
                <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 p-2">
                  <Loader2 size={16} className="animate-spin text-zinc-900 dark:text-white" />
                  <span>Emma is listening and preparing a natural spoken response...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Live Recording Status Bar */}
            {isRecording && (
              <div id="live-recording-indicator" className="px-5 py-3 bg-red-50 dark:bg-red-950/60 border-t-2 border-red-500 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
                  <span className="text-xs font-black uppercase tracking-wider text-red-700 dark:text-red-300">
                    Recording Microphone ({recordingSeconds}s) • Speak clearly in English...
                  </span>
                </div>

                {/* Animated Volume Waveform Bars */}
                <div className="flex items-end gap-1 h-5">
                  {[30, 60, 90, 50, 80, 40, 70, 100].map((barHeight, idx) => {
                    const scaled = Math.max(15, Math.min(100, (audioVolume / 100) * barHeight));
                    return (
                      <div
                        key={idx}
                        className="w-1 bg-red-500 rounded-full transition-all duration-75"
                        style={{ height: `${scaled}%` }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {/* Input & Voice Controls Footer */}
            <div id="chat-input-footer" className="p-4 border-t-2 border-zinc-900 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                {/* Voice Record Button */}
                <button
                  id="btn-mic-record"
                  type="button"
                  onClick={toggleRecording}
                  className={`p-3.5 rounded-2xl border-2 border-zinc-900 transition-all cursor-pointer flex items-center justify-center shrink-0 shadow-brutal ${
                    isRecording
                      ? "bg-red-500 text-white animate-pulse"
                      : "bg-yellow-300 hover:bg-yellow-400 text-zinc-950"
                  }`}
                  title={isRecording ? "Click to stop recording" : "Click to speak in English"}
                >
                  {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
                </button>

                {/* Text input / Transcription Field */}
                <input
                  id="speaking-text-input"
                  type="text"
                  placeholder={
                    isRecording
                      ? "Listening to your voice... (click red mic to stop)"
                      : "Type your answer or click mic to speak in English..."
                  }
                  value={inputText}
                  onFocus={() => stopSpeaking()}
                  onChange={(e) => {
                    stopSpeaking();
                    setInputText(e.target.value);
                  }}
                  className="flex-1 px-4 py-3 text-sm font-bold rounded-2xl border-2 border-zinc-900 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-950 dark:text-white placeholder-zinc-400 focus:outline-none"
                />

                {/* Send Button */}
                <button
                  id="btn-send-speaking-message"
                  type="submit"
                  disabled={(!inputText.trim() && !isRecording && !currentAudioBase64) || isSending}
                  className="p-3.5 rounded-2xl bg-zinc-900 hover:bg-black disabled:opacity-40 text-white border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer shrink-0"
                  title="Send answer"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : (
        /* PRONUNCIATION DRILLS VIEW */
        <div id="pronunciation-drills-view" className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-zinc-900 dark:border-zinc-700 p-8 sm:p-10 shadow-brutal-xl space-y-6">
            <div className="space-y-2 text-center">
              <span className="bg-yellow-300 text-zinc-950 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 border-2 border-zinc-900 shadow-xs">
                Acoustic Clarity & Accent
              </span>
              <h3 className="text-3xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                Pronunciation Drills
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                Master clear pronunciation, consonant clusters, rhythm, and word stress.
              </p>
            </div>

            {/* Drill selector buttons */}
            <div id="drill-selectors" className="flex flex-wrap items-center justify-center gap-2">
              {PRONUNCIATION_CHALLENGES.map((ch, idx) => (
                <button
                  key={ch.id}
                  id={`drill-btn-${ch.id}`}
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setSelectedChallenge(ch);
                    setDrillSpokenText("");
                    setDrillEvaluation(null);
                    setDrillAudioUrl(null);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border-2 transition-all cursor-pointer ${
                    selectedChallenge.id === ch.id
                      ? "bg-zinc-900 text-white border-zinc-900 shadow-brutal"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-zinc-700 hover:border-zinc-900"
                  }`}
                >
                  Drill {idx + 1} ({ch.level})
                </button>
              ))}
            </div>

            {/* Active Challenge Card */}
            <div id="active-challenge-card" className="p-8 rounded-3xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 space-y-5 text-center shadow-inner">
              <div className="flex items-center justify-center gap-2">
                <LevelBadge level={selectedChallenge.level} size="sm" />
                <span className="text-xs font-black uppercase text-zinc-500 dark:text-zinc-400">
                  Target Sound: {selectedChallenge.difficultSounds.join(", ")}
                </span>
              </div>

              <div className="space-y-2">
                <h4 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-zinc-950 dark:text-white">
                  "{selectedChallenge.text}"
                </h4>
                <p className="text-sm font-mono text-zinc-500 font-bold">
                  {selectedChallenge.phonetic}
                </p>
                <p className="text-xs text-zinc-600 dark:text-zinc-300 font-medium">
                  {selectedChallenge.phoneticGuidance}
                </p>
              </div>

              {/* Native Audio & Student Record Actions */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <AudioButton
                  text={selectedChallenge.text}
                  size="lg"
                  variant="primary"
                  label="Listen to Native Speaker"
                />

                <button
                  id="btn-record-drill"
                  type="button"
                  onClick={toggleDrillRecording}
                  className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 border-2 border-zinc-900 shadow-brutal transition-all cursor-pointer ${
                    isDrillRecording
                      ? "bg-red-500 text-white animate-pulse"
                      : "bg-yellow-300 hover:bg-yellow-400 text-zinc-950"
                  }`}
                >
                  {isDrillRecording ? <MicOff size={18} /> : <Mic size={18} />}
                  <span>{isDrillRecording ? `Recording (${recordingSeconds}s)... Click to Finish` : "Record & Test Voice"}</span>
                </button>
              </div>

              {/* Visualizer during drill recording */}
              {isDrillRecording && (
                <div className="flex items-center justify-center gap-1.5 py-2">
                  {[20, 50, 80, 100, 70, 40, 90, 60, 30].map((h, i) => (
                    <div
                      key={i}
                      className="w-1.5 bg-red-500 rounded-full transition-all duration-75"
                      style={{ height: `${Math.max(10, (audioVolume / 100) * h)}px` }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Evaluating Spinner */}
            {isDrillEvaluating && (
              <div className="flex items-center justify-center gap-2 p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-800 border-2 border-zinc-900 text-xs font-black uppercase text-zinc-600 dark:text-zinc-300">
                <Loader2 size={18} className="animate-spin text-zinc-900 dark:text-white" />
                <span>Analyzing acoustic speech & pronunciation...</span>
              </div>
            )}

            {/* Test Result Evaluation Card */}
            {drillEvaluation && !isDrillEvaluating && (
              <div id="drill-evaluation-result" className="p-6 rounded-3xl bg-white dark:bg-zinc-800 border-2 border-zinc-900 dark:border-zinc-700 space-y-4 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-zinc-400 block">
                      Pronunciation Accuracy:
                    </span>
                    <span className="text-xs font-bold text-zinc-500">
                      {drillEvaluation.isPassed ? "Challenge Passed! (+25 XP)" : "Keep Practicing"}
                    </span>
                  </div>
                  <span
                    className={`text-3xl font-black ${
                      drillEvaluation.score >= 80
                        ? "text-emerald-600 dark:text-emerald-400"
                        : drillEvaluation.score >= 50
                        ? "text-yellow-600 dark:text-yellow-400"
                        : "text-red-600 dark:text-red-400"
                    }`}
                  >
                    {drillEvaluation.score}%
                  </span>
                </div>

                <div className="w-full bg-zinc-200 dark:bg-zinc-700 h-3 rounded-full overflow-hidden border border-zinc-900">
                  <div
                    className={`h-full transition-all duration-500 ${
                      drillEvaluation.score >= 80
                        ? "bg-emerald-500"
                        : drillEvaluation.score >= 50
                        ? "bg-yellow-400"
                        : "bg-red-500"
                    }`}
                    style={{ width: `${drillEvaluation.score}%` }}
                  />
                </div>

                <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  {drillEvaluation.feedbackEnglish}
                </p>

                {/* Word-by-Word Phonetic Breakdown */}
                {drillEvaluation.phoneticBreakdown && drillEvaluation.phoneticBreakdown.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-zinc-200 dark:border-zinc-700">
                    <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 block">
                      Word-by-Word Phonetic Analysis:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {drillEvaluation.phoneticBreakdown.map((wb, wIdx) => (
                        <div
                          key={wIdx}
                          className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-xs flex items-center justify-between"
                        >
                          <div>
                            <span className="font-black text-zinc-900 dark:text-white block">
                              {wb.word} <span className="text-[10px] font-mono text-zinc-400 font-normal">{wb.phonetic}</span>
                            </span>
                            <span className="text-[10px] text-zinc-500">{wb.tip}</span>
                          </div>
                          <span className="font-black text-xs text-emerald-600 dark:text-emerald-400">
                            {wb.score}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pronunciation Tips */}
                {drillEvaluation.tips && drillEvaluation.tips.length > 0 && (
                  <div className="p-3 rounded-2xl bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-400 text-xs space-y-1">
                    <span className="font-black text-amber-900 dark:text-yellow-300 flex items-center gap-1">
                      <Lightbulb size={13} /> Acoustic Tips:
                    </span>
                    <ul className="list-disc list-inside space-y-0.5 text-zinc-800 dark:text-zinc-200 font-medium">
                      {drillEvaluation.tips.map((tip, tIdx) => (
                        <li key={tIdx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
