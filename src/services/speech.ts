// Web Speech API text-to-speech, speech-to-text, and native microphone audio recorder helper

export interface MicPermissionResult {
  granted: boolean;
  error?: string;
  stream?: MediaStream;
}

/**
 * Safely requests browser microphone permission using navigator.mediaDevices.getUserMedia.
 * Returns friendly English guidance if blocked.
 */
export async function requestMicrophonePermission(): Promise<MicPermissionResult> {
  if (typeof window === "undefined" || !navigator?.mediaDevices?.getUserMedia) {
    return {
      granted: false,
      error: "Microphone access is unavailable. You can type your answer instead.",
    };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });
    return { granted: true, stream };
  } catch (err: any) {
    console.warn("Microphone permission check failed:", err);
    if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
      return {
        granted: false,
        error: "Microphone access is unavailable. You can type your answer instead.",
      };
    } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
      return {
        granted: false,
        error: "No microphone was found on your device. You can type your answer instead.",
      };
    } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
      return {
        granted: false,
        error: "Your microphone is currently in use by another application. You can type your answer instead.",
      };
    }
    return {
      granted: false,
      error: "Microphone access is unavailable. You can type your answer instead.",
    };
  }
}

/**
 * Helper to convert a Blob into a base64 string
 */
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64data = reader.result as string;
      const base64 = base64data.includes(",") ? base64data.split(",")[1] : base64data;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Native Audio Recorder that captures voice via MediaRecorder and provides real-time audio volume levels
 */
export class AudioRecorderController {
  private mediaRecorder: MediaRecorder | null = null;
  private audioStream: MediaStream | null = null;
  private audioChunks: Blob[] = [];
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private animFrameId: number | null = null;
  public isRecording: boolean = false;

  constructor(
    private onVolumeChange?: (volume: number) => void,
    private onError?: (error: string) => void
  ) {}

  async start(): Promise<boolean> {
    try {
      const permResult = await requestMicrophonePermission();
      if (!permResult.granted || !permResult.stream) {
        this.onError?.(permResult.error || "Microphone access is unavailable. You can type your answer instead.");
        return false;
      }

      this.audioStream = permResult.stream;
      this.audioChunks = [];

      // Audio analysis for real-time visual meter
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          this.audioContext = new AudioContextClass();
          const source = this.audioContext.createMediaStreamSource(this.audioStream);
          this.analyser = this.audioContext.createAnalyser();
          this.analyser.fftSize = 256;
          source.connect(this.analyser);

          const bufferLength = this.analyser.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);

          const updateVolume = () => {
            if (!this.isRecording || !this.analyser) return;
            this.analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < bufferLength; i++) {
              sum += dataArray[i];
            }
            const average = sum / bufferLength;
            const normalized = Math.min(100, Math.round((average / 128) * 100));
            this.onVolumeChange?.(normalized);
            this.animFrameId = requestAnimationFrame(updateVolume);
          };

          updateVolume();
        }
      } catch (audioCtxErr) {
        console.warn("AudioContext visualizer not available:", audioCtxErr);
      }

      // Determine supported MIME type
      let mimeType = "audio/webm";
      if (typeof MediaRecorder !== "undefined") {
        if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
          mimeType = "audio/webm;codecs=opus";
        } else if (MediaRecorder.isTypeSupported("audio/webm")) {
          mimeType = "audio/webm";
        } else if (MediaRecorder.isTypeSupported("audio/mp4")) {
          mimeType = "audio/mp4";
        } else if (MediaRecorder.isTypeSupported("audio/ogg")) {
          mimeType = "audio/ogg";
        }
      }

      const recorder = new MediaRecorder(this.audioStream, mimeType ? { mimeType } : undefined);
      this.mediaRecorder = recorder;

      recorder.ondataavailable = (e: BlobEvent) => {
        if (e.data && e.data.size > 0) {
          this.audioChunks.push(e.data);
        }
      };

      recorder.start(100);
      this.isRecording = true;
      return true;
    } catch (err: any) {
      console.warn("Failed to start AudioRecorder:", err);
      this.onError?.("Microphone access is unavailable. You can type your answer instead.");
      return false;
    }
  }

  stop(): Promise<{ blob: Blob; url: string; base64: string; mimeType: string } | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || !this.isRecording) {
        this.cleanup();
        resolve(null);
        return;
      }

      this.mediaRecorder.onstop = async () => {
        const mimeType = this.mediaRecorder?.mimeType || "audio/webm";
        const blob = new Blob(this.audioChunks, { type: mimeType });
        const url = URL.createObjectURL(blob);
        let base64 = "";
        try {
          base64 = await blobToBase64(blob);
        } catch (e) {
          console.warn("Could not encode audio to base64:", e);
        }

        this.cleanup();
        resolve({ blob, url, base64, mimeType });
      };

      try {
        this.mediaRecorder.stop();
      } catch (e) {
        this.cleanup();
        resolve(null);
      }
      this.isRecording = false;
    });
  }

  cleanup() {
    this.isRecording = false;
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.audioStream) {
      this.audioStream.getTracks().forEach((track) => track.stop());
      this.audioStream = null;
    }
    if (this.audioContext && this.audioContext.state !== "closed") {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
    this.analyser = null;
    this.mediaRecorder = null;
    this.onVolumeChange?.(0);
  }
}

/**
 * Voice selection helper prioritizing Natural American English (en-US) voices
 */
let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return [];
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  loadVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = () => {
      loadVoices();
    };
  }
}

export function getBestAmericanVoice(): SpeechSynthesisVoice | null {
  const voices = cachedVoices.length > 0 ? cachedVoices : loadVoices();
  if (!voices || voices.length === 0) return null;

  // 1. Check for Natural American English voices
  const preferredAmericanNames = [
    "Google US English",
    "Natural",
    "Samantha",
    "Jenny",
    "Aria",
    "Guy",
    "Ava",
    "David",
    "Zira",
    "Alex",
    "Victoria",
    "Fred",
  ];

  for (const name of preferredAmericanNames) {
    const found = voices.find(
      (v) => (v.lang === "en-US" || v.lang.startsWith("en")) && v.name.toLowerCase().includes(name.toLowerCase())
    );
    if (found) return found;
  }

  // 2. Any en-US voice
  const usVoice = voices.find((v) => v.lang === "en-US" || v.lang === "en_US");
  if (usVoice) return usVoice;

  // 3. Any English voice
  const anyEnglish = voices.find((v) => v.lang.startsWith("en"));
  if (anyEnglish) return anyEnglish;

  return voices[0] || null;
}

// Keep track of active utterance to avoid GC issues in Chrome
let activeUtterance: SpeechSynthesisUtterance | null = null;
let speechKeepAliveInterval: any = null;

/**
 * Text to Speech helper using browser native SpeechSynthesis
 * Automatically speaks clear, natural American English
 */
export function speakText(
  text: string,
  options?: {
    lang?: "en-US" | "en-GB" | string;
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    console.warn("SpeechSynthesis is not supported in this browser.");
    options?.onError?.();
    return;
  }

  // Cancel any ongoing speech and clear keepalive
  stopSpeaking();

  // Strip Markdown / HTML tags / bullets if any for smooth audio
  const cleanText = text
    .replace(/[*_#`[\]()]/g, "")
    .replace(/[•\-\d+\.]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanText) return;

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = options?.lang || "en-US";
  utterance.rate = options?.rate ?? 0.95; // Natural, clear pace for ESL learners
  utterance.pitch = options?.pitch ?? 1.0;

  // Select natural American English voice
  const bestVoice = getBestAmericanVoice();
  if (bestVoice) {
    utterance.voice = bestVoice;
  }

  activeUtterance = utterance;

  utterance.onstart = () => {
    options?.onStart?.();
    // Chrome keep-alive workaround for long utterances
    if (speechKeepAliveInterval) clearInterval(speechKeepAliveInterval);
    speechKeepAliveInterval = setInterval(() => {
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      } else {
        if (speechKeepAliveInterval) clearInterval(speechKeepAliveInterval);
      }
    }, 10000);
  };

  utterance.onend = () => {
    if (speechKeepAliveInterval) clearInterval(speechKeepAliveInterval);
    activeUtterance = null;
    options?.onEnd?.();
  };

  utterance.onerror = (e) => {
    if (speechKeepAliveInterval) clearInterval(speechKeepAliveInterval);
    activeUtterance = null;
    console.warn("Speech synthesis error:", e);
    options?.onError?.();
  };

  try {
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn("speechSynthesis.speak failed:", err);
    options?.onError?.();
  }
}

export function stopSpeaking() {
  if (speechKeepAliveInterval) {
    clearInterval(speechKeepAliveInterval);
    speechKeepAliveInterval = null;
  }
  activeUtterance = null;
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      // ignore
    }
  }
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return !!(
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition
  );
}

/**
 * SpeechRecognition wrapper with graceful error handling and clear English guidance
 */
export class SpeechRecognitionController {
  private recognition: any = null;
  public isListening: boolean = false;
  private hasReceivedAnyResult: boolean = false;

  constructor(
    private onResult: (transcript: string, isFinal: boolean) => void,
    private onError: (friendlyError: string, rawCode: string) => void,
    private onEnd: () => void,
    private lang: string = "en-US"
  ) {
    const SpeechRecognitionClass =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (SpeechRecognitionClass) {
      try {
        this.recognition = new SpeechRecognitionClass();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = this.lang;

        this.recognition.onresult = (event: any) => {
          this.hasReceivedAnyResult = true;
          let interimTranscript = "";
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }

          const text = finalTranscript || interimTranscript;
          this.onResult(text, !!finalTranscript);
        };

        this.recognition.onerror = (event: any) => {
          const errorCode = event.error || "unknown";
          console.warn("Speech recognition event error:", errorCode);

          let friendlyMessage = "";
          if (errorCode === "network") {
            friendlyMessage =
              "Microphone is recording your audio. You can also type or edit your answer in the box below.";
          } else if (errorCode === "not-allowed" || errorCode === "service-not-allowed") {
            friendlyMessage =
              "Microphone access is unavailable. You can type your answer instead.";
          } else if (errorCode === "no-speech") {
            friendlyMessage = "No speech was detected. Please try speaking again or type your answer.";
          } else if (errorCode === "audio-capture") {
            friendlyMessage = "No microphone was found on your device. You can type your answer instead.";
          } else {
            friendlyMessage = "Microphone access is unavailable. You can type your answer instead.";
          }

          this.isListening = false;
          this.onError(friendlyMessage, errorCode);
        };

        this.recognition.onend = () => {
          this.isListening = false;
          this.onEnd();
        };
      } catch (err: any) {
        console.warn("Could not instantiate SpeechRecognition:", err);
      }
    }
  }

  start() {
    if (!this.recognition) {
      this.onError(
        "Microphone access is unavailable. You can type your answer instead.",
        "unsupported"
      );
      return;
    }
    if (this.isListening) return;

    try {
      this.hasReceivedAnyResult = false;
      this.recognition.start();
      this.isListening = true;
    } catch (e: any) {
      console.warn("Could not start speech recognition:", e);
      this.onError("Microphone access is unavailable. You can type your answer instead.", "start_failed");
    }
  }

  stop() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        // ignore
      }
      this.isListening = false;
    }
  }
}

