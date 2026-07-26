"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { TranscriptPanel } from "@/components/features/TranscriptPanel";
import { Waveform } from "@/components/features/Waveform";
import { buildCoachingReport } from "@/lib/ai/scoring";
import { getLiveKitToken, getLiveKitUrl } from "@/lib/ai/livekit";
import { formatTime } from "@/lib/utils";
import { useSessionStore } from "@/store/useSessionStore";
import { saveSessionAudio } from "@/lib/audioStorage";
import { detectUserEndingIntent } from "@/lib/conversation/endingDetector";
import { userAlreadyAnsweredFollowUp } from "@/lib/ai/wrapUp";
import type { AudioRecordingMeta, MomentTag, TranscriptLine, CallEndingPhase, Session } from "@/types";
import type { WrapUpPhase } from "@/lib/ai/wrapUp";
import {
  Lightbulb,
  Microphone,
  MicrophoneSlash,
  PhoneDisconnect,
  SpeakerHigh,
  SpeakerNone,
  WarningCircle,
  CheckCircle,
  Clock,
  TrendUp,
  User,
  Target,
  ChartBar,
  ChatCircle,
  ThumbsUp,
  Spinner,
} from "@phosphor-icons/react";
import { Icon } from "@/components/ui/Icon";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useCallback } from "react";
import { Room, LocalAudioTrack, createLocalAudioTrack, Track, type RemoteParticipant } from "livekit-client";
import productInfo from "@/config/product.json";

const COACH_HINT_BANK: Record<MomentTag, string> = {
  question: "Nice — that's the kind of open question that surfaces real pain.",
  objection: "This is a real objection. Validate it before you respond.",
  "buying-signal": "That's a buying signal. Don't gloss over it — lean in.",
  "pain-point": "The customer just revealed a pain point. Worth quantifying.",
  positive: "Rapport is building here.",
  negative: "Tension just went up. Slow down.",
  mistake: "That ran long. Try to keep responses tighter.",
};

const LOG = (tag: string, msg: string) => console.debug(`[${tag}] ${msg}`);

type ConvState =
  | "idle"
  | "connecting"
  | "ai-speaking"
  | "listening"
  | "user-speaking"
  | "waiting"
  | "processing"
  | "ai-thinking"
  | "ending-detected"
  | "wrap-up-question"
  | "wrap-up-answered"
  | "bot-final-response"
  | "ending";

type MicStatus = "ready" | "listening" | "muted" | "no-mic" | "permission-denied" | "restarting";

const STATE_LABELS: Record<ConvState, string> = {
  idle: "Press Start to begin",
  connecting: "Connecting...",
  "ai-speaking": "Customer is speaking...",
  listening: "Your turn — Speak now",
  "user-speaking": "You are speaking...",
  waiting: "Waiting for you to finish...",
  processing: "Processing...",
  "ai-thinking": "Customer is thinking...",
  "ending-detected": "Wrapping up conversation...",
  "wrap-up-question": "Customer has a closing question...",
  "wrap-up-answered": "Processing your reply...",
  "bot-final-response": "Waiting for final response...",
  ending: "Saving conversation...",
};

export default function LiveCallPage() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const session = useSessionStore((s) => s.getSession(params.sessionId));
  const appendTranscriptLine = useSessionStore((s) => s.appendTranscriptLine);
  const appendTimelineEvent = useSessionStore((s) => s.appendTimelineEvent);
  const completeSession = useSessionStore((s) => s.completeSession);
  const setAudioRecording = useSessionStore((s) => s.setAudioRecording);
  const saveReport = useSessionStore((s) => s.saveReport);

  const [coachMode, setCoachMode] = useState(true);
  const [hints, setHints] = useState<string[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [convState, setConvState] = useState<ConvState>("idle");
  const [micMuted, setMicMuted] = useState(false);
  const [micStatus, setMicStatus] = useState<MicStatus>("ready");
  const [callActive, setCallActive] = useState(false);
  const [liveProspectText, setLiveProspectText] = useState("");
  const [endingPhase, setEndingPhase] = useState<CallEndingPhase>("none");
  const [showDebug, setShowDebug] = useState(false);
  const [debugInfo, setDebugInfo] = useState({
    roomConnected: false,
    micPublished: false,
    trackLive: false,
    framesIncoming: false,
    micRestartCount: 0,
  });
  const [lastFeedback, setLastFeedback] = useState<{
    score: number;
    strength: string;
    weakness: string;
    suggestion: string;
    dimensions: Record<string, number>;
  } | null>(null);

  const startRef = useRef(Date.now());
  const roomRef = useRef<Room | null>(null);
  const recognitionRef = useRef<any>(null);
  const aiSpeakingRef = useRef(false);
  const callEndedRef = useRef(false);
  const sessionIdRef = useRef(params.sessionId);
  const abortRef = useRef<AbortController | null>(null);
  const convStateRef = useRef<ConvState>("idle");
  const micMutedRef = useRef(false);
  const healthCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const endingDetectedRef = useRef(false);
  const endingPhaseRef = useRef<CallEndingPhase>("none");
  const autoEndingRef = useRef(false);

  const wrapUpPhaseRef = useRef<WrapUpPhase>("none");
  const wrapUpQuestionAskedRef = useRef(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<BlobPart[]>([]);

  const sendUserTextRef = useRef<(text: string) => Promise<void>>(async () => {});
  const startListeningRef = useRef<() => void>(() => {});
  const stopListeningRef = useRef<() => void>(() => {});
  const speakResponseRef = useRef<(text: string) => void>(() => {});

  const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isStartingRef = useRef(false);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const accumulatedSpeechRef = useRef<string[]>([]);
  const userSpeakingRef = useRef(false);
  const processingSpeechRef = useRef(false);
  const micTrackRef = useRef<LocalAudioTrack | null>(null);
  const micPublishedRef = useRef(false);
  const micFrameCheckRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const pipelineDebugRef = useRef({
    roomConnected: false,
    micPublished: false,
    trackLive: false,
    framesIncoming: false,
    vadActive: false,
    listening: false,
    processing: false,
    aiSpeaking: false,
    convState: "idle" as ConvState,
  });

  useEffect(() => {
    const interval = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    return () => { cleanUp(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function cleanUp() {
    clearSilenceTimer();
    if (abortRef.current) { abortRef.current.abort(); abortRef.current = null; }
    stopListening();
    window.speechSynthesis?.cancel();
    if (micFrameCheckRef.current) clearInterval(micFrameCheckRef.current);
    if (micTrackRef.current) { micTrackRef.current.stop(); micTrackRef.current = null; }
    micPublishedRef.current = false;
    roomRef.current?.disconnect();
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
    if (healthCheckRef.current) clearInterval(healthCheckRef.current);
  }

  async function publishMicTrack() {
    if (micPublishedRef.current) return;
    const room = roomRef.current;
    if (!room) return;
    try {
      LOG("LiveKit", "Creating local audio track...");
      const track = await createLocalAudioTrack();
      micTrackRef.current = track;

      LOG("LiveKit", "Publishing microphone...");
      await room.localParticipant.publishTrack(track, { source: Track.Source.Microphone });
      micPublishedRef.current = true;

      lastFrameTimeRef.current = Date.now();
      const ctx = new AudioContext();
      const src = ctx.createMediaStreamSource(track.mediaStream!);
      const analyser = ctx.createAnalyser();
      src.connect(analyser);
      const buf = new Float32Array(analyser.frequencyBinCount);

      if (micFrameCheckRef.current) clearInterval(micFrameCheckRef.current);
      micFrameCheckRef.current = setInterval(() => {
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += Math.abs(buf[i]);
        const avg = sum / buf.length;
        if (avg > 0.01) lastFrameTimeRef.current = Date.now();

        const live = track.mediaStream?.active ?? false;
        const now = Date.now();
        const hasFrames = (now - lastFrameTimeRef.current) < 3000;

        pipelineDebugRef.current.framesIncoming = hasFrames;
        pipelineDebugRef.current.trackLive = live;
        setDebugInfo((d) => ({
          ...d,
          roomConnected: true,
          micPublished: micPublishedRef.current,
          trackLive: live,
          framesIncoming: hasFrames,
        }));

        if (convStateRef.current === "listening" && !hasFrames && !callEndedRef.current) {
          LOG("AUTO-RECOVERY", "No audio frames for 3s while listening — restarting mic track");
          restartMicTrack();
        }
      }, 1000);

      LOG("LiveKit", "Microphone published successfully");
      setIsConnected(true);
      startAudioRecording();
    } catch (err) {
      console.error("[LiveKit] Failed to publish mic:", err);
    }
  }

  async function restartMicTrack() {
    LOG("AUTO-RECOVERY", "Restarting microphone track...");
    setDebugInfo((d) => ({ ...d, micRestartCount: d.micRestartCount + 1 }));
    try {
      if (micTrackRef.current) {
        micTrackRef.current.stop();
        micTrackRef.current = null;
      }
      micPublishedRef.current = false;
      await publishMicTrack();
      LOG("AUTO-RECOVERY", "Microphone track restarted");
      if (!recognitionRef.current && !callEndedRef.current && !micMutedRef.current) {
        startListeningRef.current();
      }
    } catch (err) {
      console.error("[AUTO-RECOVERY] Failed to restart mic:", err);
    }
  }

  useEffect(() => {
    if (!session) return;
    (async () => {
      try {
        const token = await getLiveKitToken(session.id, "salesperson");
        const room = new Room({ adaptiveStream: true, dynacast: true });
        roomRef.current = room;

        room.on("participantConnected", (p: RemoteParticipant) =>
          LOG("LiveKit", `participant ${p.identity} connected`)
        );

        room.on("disconnected", () => {
          LOG("LiveKit", "Room disconnected");
          setIsConnected(false);
          micPublishedRef.current = false;
        });

        LOG("LiveKit", "Connecting to room...");
        await room.connect(getLiveKitUrl(), token);
        LOG("LiveKit", "Room connected, publishing mic...");
        await publishMicTrack();
      } catch (err) {
        console.error("[LiveKit] Connection failed:", err);
        setIsConnected(false);
      }
    })();
    return () => {
      if (micFrameCheckRef.current) clearInterval(micFrameCheckRef.current);
      if (micTrackRef.current) { micTrackRef.current.stop(); micTrackRef.current = null; }
      micPublishedRef.current = false;
      roomRef.current?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.id]);

  useEffect(() => {
    if (session && session.transcript.length === 0) {
      LOG("PIPELINE", "Starting initial greeting");
      startConversation();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.id]);

  async function startConversation() {
    if (!session || callEndedRef.current) return;
    setCallActive(true);
    logState("connecting");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          persona: session.persona,
          scenario: session.scenario,
          text: "",
        }),
        signal: controller.signal,
      });

      if (callEndedRef.current || !res.ok) return;

      const data = await res.json();
      const responseText = cleanReactionText(data.text);
      if (!responseText) return;

      const prospectLine: TranscriptLine = {
        id: `line_${Date.now()}_prospect`,
        speaker: "prospect",
        speakerName: session.persona.name,
        text: responseText,
        timestampSec: 0,
        tags: [],
      };
      appendTranscriptLine(session.id, prospectLine);
      speakResponseRef.current(responseText);
    } catch (err: any) {
      if (err?.name === "AbortError") return;
      console.error("[INIT] Start conversation failed:", err);
    }
  }

  function logState(next: ConvState) {
    convStateRef.current = next;
    pipelineDebugRef.current.convState = next;
    setConvState(next);
  }

  function showError(msg: string) {
    setError(msg);
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    errorTimerRef.current = setTimeout(() => setError(null), 8000);
  }

  function startHealthCheck() {
    if (healthCheckRef.current) clearInterval(healthCheckRef.current);
    healthCheckRef.current = setInterval(() => {
      if (callEndedRef.current) {
        if (healthCheckRef.current) clearInterval(healthCheckRef.current);
        return;
      }
      if (
        convStateRef.current === "listening" &&
        !micMutedRef.current &&
        !recognitionRef.current
      ) {
        LOG("HEALTH", "Recognition missing while in listening state — restarting");
        setMicStatus("restarting");
        startListeningRef.current();
      }
    }, 5000);
  }

  const SILENCE_TIMEOUT_MS = 1500;

  function clearSilenceTimer() {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }

  function finalizeSpeech() {
    if (processingSpeechRef.current) return;
    const parts = accumulatedSpeechRef.current;
    accumulatedSpeechRef.current = [];
    const fullText = parts.join(" ").trim();
    if (!fullText) return;

    processingSpeechRef.current = true;
    userSpeakingRef.current = false;
    clearSilenceTimer();

    LOG("STT", "FINALIZED speech: \"" + fullText.substring(0, 120) + "\"");

    try { recognitionRef.current?.stop?.(); } catch {}

    logState("processing");
    sendUserTextRef.current(fullText);
  }

  function startListening() {
    if (isStartingRef.current) {
      LOG("STT", "Already starting — skipping re-entrant call");
      return;
    }
    if (callEndedRef.current) return;
    if (micMutedRef.current) {
      LOG("STT", "Skipped start — mic is muted");
      return;
    }

    isStartingRef.current = true;
    processingSpeechRef.current = false;
    userSpeakingRef.current = false;
    accumulatedSpeechRef.current = [];
    clearSilenceTimer();

    if (recognitionRef.current) {
      const old = recognitionRef.current;
      old.onend = () => {};
      old.onerror = () => {};
      try { old.stop(); } catch {}
      recognitionRef.current = null;
    }

    const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Ctor) {
      setMicStatus("no-mic");
      showError("Speech recognition not supported. Try Chrome.");
      isStartingRef.current = false;
      return;
    }

    const recognition: any = new Ctor();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      if (processingSpeechRef.current) return;

      let newFinalText = "";
      let interim = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript.trim();
        if (event.results[i].isFinal) {
          newFinalText += t + " ";
        } else {
          interim += t;
        }
      }

      setInterimText(interim);

      if (aiSpeakingRef.current && newFinalText.trim()) {
        const wordCount = newFinalText.trim().split(/\s+/).length;
        if (wordCount >= 2) {
          LOG("STT", "Barge-in — cancelling AI speech");
          setLiveProspectText("");
          window.speechSynthesis.cancel();
          aiSpeakingRef.current = false;
        }
      }

      const trimmed = newFinalText.trim();
      if (trimmed) {
        accumulatedSpeechRef.current.push(trimmed);
        LOG("STT", "Accumulated: \"" + accumulatedSpeechRef.current.join(" ") + "\"");

        logState("waiting");

        clearSilenceTimer();
        silenceTimerRef.current = setTimeout(() => {
          LOG("STT", "Silence timeout (" + SILENCE_TIMEOUT_MS + "ms) — finalizing speech");
          finalizeSpeech();
        }, SILENCE_TIMEOUT_MS);
      }
    };

    recognition.onend = () => {
      LOG("STT", "Recognition ended");
      if (!processingSpeechRef.current && accumulatedSpeechRef.current.length > 0) {
        LOG("STT", "Recognition ended with pending speech — finalizing");
        finalizeSpeech();
        return;
      }
      if (!callEndedRef.current && !micMutedRef.current && !isStartingRef.current) {
        setMicStatus("restarting");
        restartTimeoutRef.current = setTimeout(() => {
          if (!callEndedRef.current && !micMutedRef.current) {
            startListeningRef.current();
          }
        }, 200);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn("[STT] Error:", event.error);
      if (event.error === "not-allowed") {
        setMicStatus("permission-denied");
        showError("Microphone permission denied. Allow mic access and try again.");
        return;
      }
      if (!callEndedRef.current && !micMutedRef.current) {
        restartTimeoutRef.current = setTimeout(() => {
          if (!callEndedRef.current && !micMutedRef.current) {
            startListeningRef.current();
          }
        }, 500);
      }
    };

    recognition.onspeechend = () => {
      LOG("STT", "speechend event");
    };

    recognition.onspeechstart = () => {
      LOG("STT", "Speech started");
      if (aiSpeakingRef.current) {
        LOG("STT", "Ignoring — AI is speaking (likely TTS echo)");
        return;
      }
      setLiveProspectText("");
      userSpeakingRef.current = true;
      logState("user-speaking");
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setMicStatus("listening");
      logState("listening");
      LOG("STT", "Listening started (silence timeout: " + SILENCE_TIMEOUT_MS + "ms)");
    } catch (e) {
      console.warn("[STT] Start failed:", e);
      setMicStatus("no-mic");
      showError("Could not access microphone.");
    } finally {
      isStartingRef.current = false;
    }
  }
  startListeningRef.current = startListening;

  function startMicWithRetry(retries: number) {
    function attempt(n: number) {
      if (callEndedRef.current) return;
      LOG("STT", "Starting mic (attempt " + (3 - n + 1) + "/3)");
      startListeningRef.current();
      setTimeout(() => {
        if (callEndedRef.current) return;
        if (!recognitionRef.current && n > 0) {
          LOG("STT", "Mic failed to start, retrying (" + n + " left)");
          attempt(n - 1);
        }
      }, 800);
    }
    attempt(retries);
  }

  function stopListening() {
    clearSilenceTimer();
    accumulatedSpeechRef.current = [];
    processingSpeechRef.current = false;
    userSpeakingRef.current = false;
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current);
      restartTimeoutRef.current = null;
    }
    if (recognitionRef.current) {
      const old = recognitionRef.current;
      old.onend = () => {};
      old.onerror = () => {};
      try { old.stop(); } catch {}
      recognitionRef.current = null;
    }
    setInterimText("");
    setLiveProspectText("");
    logState("idle");
    setMicStatus("muted");
    LOG("STT", "Listening stopped");
  }
  stopListeningRef.current = stopListening;

  function getSupportedMimeType(): string {
    const types = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
    for (const t of types) {
      if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)) return t;
    }
    return "audio/webm";
  }

  function startAudioRecording() {
    if (mediaRecorderRef.current) return;
    const stream = micTrackRef.current?.mediaStream;
    if (!stream) {
      LOG("RECORDING", "No mic stream available for recording");
      return;
    }
    try {
      recordedChunksRef.current = [];
      const mimeType = getSupportedMimeType();
      const recorder = new MediaRecorder(stream, { mimeType });
      recorder.ondataavailable = (e: BlobEvent) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      recorder.start(1000);
      mediaRecorderRef.current = recorder;
      LOG("RECORDING", "Started audio recording: " + mimeType);
    } catch (err) {
      console.warn("[RECORDING] Failed to start MediaRecorder:", err);
    }
  }

  async function stopAudioRecording(): Promise<Blob | null> {
    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === "inactive") {
      mediaRecorderRef.current = null;
      return null;
    }
    return new Promise((resolve) => {
      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: getSupportedMimeType() });
        recordedChunksRef.current = [];
        mediaRecorderRef.current = null;
        LOG("RECORDING", "Stopped audio recording: " + (blob.size / 1024).toFixed(1) + "KB");
        resolve(blob);
      };
      if (recorder.state !== "inactive") recorder.stop();
      else {
        mediaRecorderRef.current = null;
        resolve(null);
      }
    });
  }

  async function persistAudioRecording(audioBlob: Blob | null): Promise<AudioRecordingMeta | undefined> {
    if (!session || !audioBlob || audioBlob.size === 0) return undefined;
    const audioRecording = await saveSessionAudio(session.id, audioBlob, elapsed);
    setAudioRecording(session.id, audioRecording);
    LOG("END", "Audio saved to IndexedDB");
    return audioRecording;
  }

  function completeAndSaveReport(audioRecording?: AudioRecordingMeta) {
    if (!session) return;
    const latestSession = useSessionStore.getState().getSession(session.id) ?? session;
    const finished: Session = {
      ...latestSession,
      audioRecording: audioRecording ?? latestSession.audioRecording,
      durationSec: elapsed,
      status: "completed",
    };
    completeSession(session.id, elapsed);
    if (finished.audioRecording) {
      setAudioRecording(session.id, finished.audioRecording);
    }
    const report = buildCoachingReport(finished);
    saveReport(report);
  }

  function toggleMute() {
    if (micMutedRef.current) {
      micMutedRef.current = false;
      setMicMuted(false);
      setMicStatus("restarting");
      startListening();
    } else {
      micMutedRef.current = true;
      setMicMuted(true);
      stopListening();
    }
  }

  async function sendUserText(text: string) {
    if (callEndedRef.current || !session) return;

    const timestampSec = Math.floor((Date.now() - startRef.current) / 1000);

    setLastFeedback(null);

    LOG("PIPELINE", "Step 1: Rep transcript line added");
    appendTranscriptLine(session.id, {
      id: `line_${Date.now()}_rep`,
      speaker: "rep",
      speakerName: "You",
      text,
      timestampSec,
      tags: text.endsWith("?") ? ["question"] : undefined,
    });

    let currentWrapUpPhase: WrapUpPhase = "none";

    if (wrapUpQuestionAskedRef.current && wrapUpPhaseRef.current !== "final-closing") {
      endingDetectedRef.current = true;
      currentWrapUpPhase = "final-closing";
      wrapUpPhaseRef.current = "final-closing";
      endingPhaseRef.current = "bot-final-response";
      setEndingPhase("bot-final-response");
      logState("wrap-up-answered");
      LOG("END", "User answered wrap-up question — final closing");
    } else if (!endingDetectedRef.current && detectUserEndingIntent(text)) {
      endingDetectedRef.current = true;

      if (userAlreadyAnsweredFollowUp(text)) {
        currentWrapUpPhase = "final-closing";
        wrapUpPhaseRef.current = "final-closing";
        endingPhaseRef.current = "bot-final-response";
        setEndingPhase("bot-final-response");
        logState("ending-detected");
        LOG("END", "User already answered follow-up — final closing");
      } else {
        currentWrapUpPhase = "wrap-up-question";
        wrapUpPhaseRef.current = "wrap-up-question";
        wrapUpQuestionAskedRef.current = true;
        endingPhaseRef.current = "ending-detected";
        setEndingPhase("ending-detected");
        logState("ending-detected");
        LOG("END", "User ending intent detected — entering wrap-up mode");
      }
    }

    setLiveProspectText("");
    LOG("PIPELINE", "Step 2: Fetching /api/chat");
    setError(null);

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    logState("ai-thinking");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          persona: session.persona,
          scenario: session.scenario,
          text,
          wrapUpPhase: currentWrapUpPhase !== "none" ? currentWrapUpPhase : undefined,
        }),
        signal: controller.signal,
      });

      if (callEndedRef.current) return;

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        console.error("[PIPELINE]", "API error:", res.status, err.error);
        showError("AI response failed. Retrying...");
        logState("listening");
        if (!callEndedRef.current && !micMutedRef.current) startListening();
        return;
      }

      const data = await res.json();
      const rawText = data.text;
      if (!rawText) { showError("AI returned empty response."); return; }

      const responseText = cleanReactionText(rawText);
      const responseWrapUpPhase = data.wrapUpPhase as WrapUpPhase | undefined;

      LOG("PIPELINE", "Step 3: AI response received, " + responseText.length + " chars, wrapUpPhase: " + (responseWrapUpPhase || "none"));

      if (currentWrapUpPhase === "wrap-up-question" && !responseText.includes("?")) {
        LOG("END", "Wrap-up phase had no question in AI response — transitioning to final-closing");
        wrapUpPhaseRef.current = "final-closing";
        endingPhaseRef.current = "bot-final-response";
        setEndingPhase("bot-final-response");
        logState("bot-final-response");
      } else if (responseWrapUpPhase === "wrap-up-question" || currentWrapUpPhase === "wrap-up-question") {
        wrapUpPhaseRef.current = "wrap-up-question";
        logState("wrap-up-question");
      } else if (responseWrapUpPhase === "final-closing" || currentWrapUpPhase === "final-closing") {
        endingPhaseRef.current = "bot-final-response";
        setEndingPhase("bot-final-response");
        logState("bot-final-response");
      } else {
        logState("ai-speaking");
      }

      const prospectLine: TranscriptLine = {
        id: `line_${Date.now()}_prospect`,
        speaker: "prospect",
        speakerName: session.persona.name,
        text: responseText,
        timestampSec: Math.floor((Date.now() - startRef.current) / 1000),
        tags: detectTags(responseText, session.persona),
      };
      appendTranscriptLine(session.id, prospectLine);

      if (prospectLine.tags?.length) {
        const tag = prospectLine.tags[0];
        appendTimelineEvent(session.id, {
          id: `evt_${prospectLine.id}`,
          label: tag.replace("-", " "),
          timestampSec: prospectLine.timestampSec,
          sentiment: tag === "objection" ? "negative" : tag === "buying-signal" ? "positive" : "neutral",
        });
        if (coachMode) {
          setHints((h) => [COACH_HINT_BANK[tag], ...h].slice(0, 4));
        }
      }

      LOG("PIPELINE", "Step 4: Thinking delay before speaking");
      const thinkTime = 800 + Math.random() * 1200;
      setTimeout(() => {
        if (!callEndedRef.current) {
          speakResponseRef.current(responseText);
        }
      }, thinkTime);

      fetchFeedback(text, data.history || []);
    } catch (err: any) {
      if (err?.name === "AbortError") return;
      console.error("[PIPELINE]", "Fetch failed:", err);
      if (endingDetectedRef.current) {
        LOG("END", "AI response failed during ending flow — auto-ending anyway");
        logState("ending");
        setEndingPhase("saving");
        setTimeout(() => { performAutoEnd(); }, 500);
        return;
      }
      showError("Network error. Please try again.");
      logState("listening");
      if (!callEndedRef.current && !micMutedRef.current) startListening();
    }
  }
  sendUserTextRef.current = sendUserText;

  async function fetchFeedback(userText: string, history: { role: string; content: string }[]) {
    if (!session) return;
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userText,
          personaName: session.persona.name,
          conversationHistory: history,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.feedback) {
          setLastFeedback(data.feedback);
        }
      }
    } catch {
      // Silently fail
    }
  }

  function speakResponse(text: string) {
    if (callEndedRef.current) return;

    window.speechSynthesis.cancel();

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(
      (v) => v.name.includes("Google US English") || v.name.includes("Male")
    );

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    if (preferred) utterance.voice = preferred;

    utterance.onboundary = (event: any) => {
      if (event.name === "word" && event.charIndex !== undefined) {
        const revealed = text.substring(0, event.charIndex + (event.charLength || 0));
        setLiveProspectText(revealed);
      }
    };

    utterance.onstart = () => {
      LOG("TTS", "Started");
      aiSpeakingRef.current = true;
      setMicStatus("ready");
      if (wrapUpPhaseRef.current === "final-closing") {
        logState("bot-final-response");
        setEndingPhase("bot-final-response");
      } else if (wrapUpPhaseRef.current === "wrap-up-question") {
        logState("wrap-up-question");
      } else if (endingDetectedRef.current) {
        logState("bot-final-response");
        setEndingPhase("bot-final-response");
      } else {
        logState("ai-speaking");
      }
      setError(null);
    };

    utterance.onend = () => {
      LOG("TTS", "Finished");
      setLiveProspectText(text);
      aiSpeakingRef.current = false;
      utteranceRef.current = null;

      const responseHasNoQuestion = !text.includes("?");

      if (
        (wrapUpPhaseRef.current === "final-closing" ||
          endingPhaseRef.current === "bot-final-response" ||
          (endingDetectedRef.current && responseHasNoQuestion)) &&
        !callEndedRef.current
      ) {
        LOG("END", "[END] Final closing complete — triggering auto end");
        logState("ending");
        setEndingPhase("saving");
        setTimeout(() => {
          performAutoEnd();
        }, 1000);
        return;
      }

      if (wrapUpPhaseRef.current === "wrap-up-question" && !callEndedRef.current) {
        LOG("WRAP-UP", "Wrap-up question asked — waiting for user reply");
        setTimeout(() => {
          if (!callEndedRef.current) {
            startMicWithRetry(3);
          }
        }, 2000);
        return;
      }

      if (!callEndedRef.current) {
        LOG("TTS", "Waiting 5s before reactivating mic");
        setTimeout(() => {
          if (!callEndedRef.current) {
            startMicWithRetry(3);
          }
        }, 5000);
      }
    };

    utterance.onerror = (e) => {
      console.warn("[TTS]", "Error:", e);
      aiSpeakingRef.current = false;
      utteranceRef.current = null;
      if (!callEndedRef.current) {
        startListeningRef.current();
      }
    };

    window.speechSynthesis.speak(utterance);
  }
  speakResponseRef.current = speakResponse;

  async function performAutoEnd() {
    if (callEndedRef.current || !session) return;
    LOG("END", "Performing auto-end...");
    callEndedRef.current = true;
    autoEndingRef.current = true;

    if (healthCheckRef.current) clearInterval(healthCheckRef.current);
    if (abortRef.current) { abortRef.current.abort(); abortRef.current = null; }
    window.speechSynthesis.cancel();

    const audioBlob = await stopAudioRecording();
    stopListening();
    if (micTrackRef.current) { micTrackRef.current.stop(); micTrackRef.current = null; }
    micPublishedRef.current = false;
    roomRef.current?.disconnect();
    if (micFrameCheckRef.current) clearInterval(micFrameCheckRef.current);
    if (healthCheckRef.current) clearInterval(healthCheckRef.current);
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);

    let audioRecording: AudioRecordingMeta | undefined;
    try {
      audioRecording = await persistAudioRecording(audioBlob);
    } catch (err) {
      console.warn("[END] Failed to save audio:", err);
    }

    completeAndSaveReport(audioRecording);

    LOG("END", "Auto-end complete, navigating to report...");
    router.push(`/report/${session.id}`);
  }

  async function endCall() {
    LOG("END", "Terminating call manually...");
    if (callEndedRef.current) return;
    callEndedRef.current = true;

    if (healthCheckRef.current) clearInterval(healthCheckRef.current);
    if (abortRef.current) { abortRef.current.abort(); abortRef.current = null; }
    window.speechSynthesis.cancel();
    stopListening();
    window.speechSynthesis?.cancel();

    const audioBlob = await stopAudioRecording();

    if (micFrameCheckRef.current) clearInterval(micFrameCheckRef.current);
    if (micTrackRef.current) { micTrackRef.current.stop(); micTrackRef.current = null; }
    micPublishedRef.current = false;
    roomRef.current?.disconnect();
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);

    if (!session) return;

    let audioRecording: AudioRecordingMeta | undefined;
    try {
      audioRecording = await persistAudioRecording(audioBlob);
    } catch (err) {
      console.warn("[END] Failed to save audio:", err);
    }

    completeAndSaveReport(audioRecording);
    LOG("END", "Navigating to report...");
    router.push(`/report/${session.id}`);
  }

  useEffect(() => {
    if (callActive && !callEndedRef.current) {
      startHealthCheck();
    }
    return () => {
      if (healthCheckRef.current) clearInterval(healthCheckRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [callActive]);

  if (!session) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-black" style={{ backgroundColor: '#000' }}>
        <Card>
          <CardBody className="text-center py-10">
            <p className="text-sm text-text-secondary mb-3">Session not found.</p>
            <Button onClick={() => router.push("/call/new")}>Start a new call</Button>
          </CardBody>
        </Card>
      </main>
    );
  }

  const persona = session.persona;

  function VoiceCardCustomer() {
    const isAiSpeaking = convState === "ai-speaking" || convState === "wrap-up-question";
    const isThinking = convState === "ai-thinking";
    const isConnecting = convState === "connecting";
    const isActive = isAiSpeaking;

    const isEnding = convState === "ending-detected" || convState === "bot-final-response" || convState === "ending";
    const isWrapUp = convState === "wrap-up-question";
    const isWrapUpAnswered = convState === "wrap-up-answered";

    const statusText = isConnecting
      ? "Connecting..."
      : isWrapUp
        ? `${persona.name.split(" ")[0]} has a closing question...`
        : isWrapUpAnswered
          ? `Waiting for ${persona.name.split(" ")[0]}...`
          : isEnding
            ? "Conversation ending..."
            : isAiSpeaking
              ? `${persona.name.split(" ")[0]} is speaking...`
              : isThinking
                ? `${persona.name.split(" ")[0]} is thinking...`
                : "Waiting...";

    const statusColor = isAiSpeaking || isWrapUp
      ? "text-blue-500"
      : isThinking
        ? "text-success"
        : "text-text-muted";

    return (
      <Card className={`flex-1 ${isActive ? "shadow-[0_0_20px_rgba(59,130,246,0.15)] border-blue-500/30" : ""}`}>
        <CardBody className="flex flex-col items-center py-6">
          <div className="flex items-center gap-2 mb-3">
            <div
              className={`h-2.5 w-2.5 rounded-full ${isAiSpeaking ? "bg-blue-500 animate-pulse-soft" : isWrapUp ? "bg-blue-500 animate-pulse-soft" : isThinking ? "bg-success" : "bg-text-muted"}`}
            />
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
              Customer
            </span>
          </div>

          <div className="h-12 w-12 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center font-semibold text-blue-500 text-sm mb-3">
            {persona.name.split(" ").map((n: string) => n[0]).join("")}
          </div>

          <Waveform active={isActive} tone="blue" className="mb-3" />

          <div className="flex items-center gap-1.5">
            <div className={`h-2 w-2 rounded-full ${isAiSpeaking ? "bg-blue-500" : isWrapUp ? "bg-blue-500" : isThinking ? "bg-success" : "bg-text-muted"}`} />
            <p className={`text-xs font-medium ${statusColor}`}>
              {statusText}
            </p>
          </div>
        </CardBody>
      </Card>
    );
  }

  function VoiceCardYou() {
    const isUserSpeaking = convState === "user-speaking";
    const isListening = convState === "listening";
    const isProcessing = convState === "processing";
    const muted = micMutedRef.current;
    const isActive = isUserSpeaking;

    const statusText = (() => {
      if (muted) return "Microphone muted";
      if (isProcessing) return "Processing...";
      if (isUserSpeaking) return "You are speaking...";
      if (convState === "waiting") return "Finished speaking...";
      if (isListening) return interimText ? `"${interimText}"` : "Speak now";
      if (convState === "ai-speaking") return "Listen to the customer";
      if (convState === "ai-thinking") return "Waiting for response...";
      if (convState === "ending-detected") return "Wrapping up...";
      if (convState === "wrap-up-question") return "Customer has a closing question...";
      if (convState === "wrap-up-answered") return "Processing your reply...";
      if (convState === "bot-final-response") return "Waiting for final response...";
      if (convState === "ending") return "Saving conversation...";
      return "Ready";
    })();

    const statusColor = (() => {
      if (muted) return "text-danger";
      if (isUserSpeaking) return "text-cyan-400";
      if (convState === "waiting") return "text-cyan-400";
      if (isListening) return "text-cyan-400";
      return "text-text-muted";
    })();

    return (
      <Card className={`flex-1 ${isActive ? "shadow-[0_0_20px_rgba(34,211,238,0.15)] border-cyan-400/30" : ""}`}>
        <CardBody className="flex flex-col items-center py-6">
          <div className="flex items-center gap-2 mb-3">
            <div
              className={`h-2.5 w-2.5 rounded-full ${isUserSpeaking ? "bg-cyan-400" : isListening ? "bg-cyan-400 animate-pulse-soft" : muted ? "bg-danger" : "bg-text-muted"}`}
            />
            <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
              You
            </span>
          </div>

          <div className="h-12 w-12 rounded-xl bg-cyan-400/20 border border-cyan-400/30 flex items-center justify-center font-semibold text-cyan-400 text-sm mb-3">
            ME
          </div>

          <Waveform active={isActive} tone="cyan" className="mb-3" />

          <div className="flex items-center gap-1.5">
            {muted ? (
              <Icon icon={MicrophoneSlash} size="sm" className="text-danger" />
            ) : isListening || isUserSpeaking ? (
              <Icon icon={Microphone} size="sm" className="text-cyan-400" weight="fill" />
            ) : (
              <Icon icon={SpeakerNone} size="sm" className="text-text-muted" />
            )}
            <p className={`text-xs font-medium ${statusColor}`}>
              {statusText}
            </p>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <main className="min-h-screen bg-black px-6 py-6 md:px-10 md:py-8 max-w-7xl mx-auto" style={{ backgroundColor: '#000' }}>
      {/* Header */}
      <header className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-primary-soft border border-primary/20 flex items-center justify-center font-semibold text-primary text-xs">
            {persona.name.split(" ").map((n: string) => n[0]).join("")}
          </div>
          <div>
            <p className="text-sm font-medium text-text-primary">{persona.name}</p>
            <p className="text-xs text-text-muted">
              {persona.jobTitle} &middot; {persona.industry}
            </p>
          </div>
          <Badge className="ml-2 capitalize">{session.scenario.difficulty}</Badge>
          {isConnected && (
            <Badge className="bg-primary-soft text-primary border-primary/30">
              Live
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono tabular text-sm text-text-secondary">
            {formatTime(elapsed)}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setShowDebug((d) => !d)}>
            {showDebug ? "Hide debug" : "Debug"}
          </Button>
          <Button variant="danger" size="sm" onClick={endCall}>
            <Icon icon={PhoneDisconnect} size="sm" /> End call
          </Button>
        </div>
      </header>

      {showDebug && (
        <Card className="mb-4">
          <CardBody className="py-3">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">Pipeline Debug</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px] font-mono">
              <DebugItem label="Room" ok={debugInfo.roomConnected} />
              <DebugItem label="Mic Published" ok={debugInfo.micPublished} />
              <DebugItem label="Track Live" ok={debugInfo.trackLive} />
              <DebugItem label="Frames In" ok={debugInfo.framesIncoming} />
              <DebugItem label="State" value={convState} />
              <DebugItem label="STT Active" ok={!!recognitionRef.current} />
              <DebugItem label="AI Speaking" ok={aiSpeakingRef.current} />
              <DebugItem label="Mic Restarts" value={String(debugInfo.micRestartCount)} />
            </div>
          </CardBody>
        </Card>
      )}

      {error && (
        <div className="bg-danger-soft border border-danger/30 text-danger text-xs rounded-xl px-4 py-2.5 flex items-center gap-2 mb-5">
          <Icon icon={WarningCircle} size="sm" className="shrink-0" weight="fill" />
          <span className="font-medium">Error:</span> {error}
          <button
            onClick={() => setError(null)}
            className="ml-auto hover:opacity-70 text-sm"
          >
            &times;
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-100px)] overflow-hidden">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 flex flex-col gap-4 h-full overflow-y-auto pr-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-zinc-100 [&::-webkit-scrollbar-thumb]:rounded-full">
          <div className="flex gap-4">
            <VoiceCardCustomer />
            <VoiceCardYou />
          </div>

          {/* Status banner */}
          <Card>
            <CardBody className="py-3">
              <div className="flex items-center justify-center gap-2">
                {convState === "ai-speaking" && (
                  <div className="flex items-center gap-2 text-blue-500">
                    <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse-soft" />
                    <span className="text-sm font-medium">
                      {persona.name.split(" ")[0]} is speaking...
                    </span>
                  </div>
                )}
                {convState === "listening" && (
                  <div className="flex items-center gap-2 text-cyan-400">
                    <Icon icon={Microphone} size="md" className="animate-pulse-soft" weight="fill" />
                    <span className="text-sm font-medium">
                      {interimText ? `"${interimText}"` : "Your turn — Speak now"}
                    </span>
                  </div>
                )}
                {convState === "user-speaking" && (
                  <div className="flex items-center gap-2 text-cyan-400">
                    <div className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse-soft" />
                    <span className="text-sm font-medium">You are speaking...</span>
                  </div>
                )}
                {convState === "waiting" && (
                  <div className="flex items-center gap-2 text-cyan-400">
                    <Icon icon={Clock} size="md" className="animate-pulse-soft" />
                    <span className="text-sm font-medium">Waiting for you to finish...</span>
                  </div>
                )}
                {convState === "processing" && (
                  <div className="flex items-center gap-2 text-cyan-400">
                    <Icon icon={Clock} size="md" />
                    <span className="text-sm font-medium">Processing...</span>
                  </div>
                )}
                {convState === "ai-thinking" && (
                  <div className="flex items-center gap-2 text-blue-500">
                    <div className="h-2 w-2 rounded-full bg-blue-500" />
                    <span className="text-sm font-medium">
                      {persona.name.split(" ")[0]} is thinking...
                    </span>
                  </div>
                )}
                {convState === "connecting" && (
                  <div className="flex items-center gap-2 text-blue-500">
                    <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse-soft" />
                    <span className="text-sm font-medium">(call connects)</span>
                  </div>
                )}
                {convState === "ending-detected" && (
                  <div className="flex items-center gap-2 text-blue-500">
                    <Icon icon={Spinner} size="md" className="animate-spin" weight="fill" />
                    <span className="text-sm font-medium">Wrapping up conversation...</span>
                  </div>
                )}
                {convState === "wrap-up-question" && (
                  <div className="flex items-center gap-2 text-blue-500">
                    <Icon icon={Spinner} size="md" className="animate-spin" weight="fill" />
                    <span className="text-sm font-medium">Customer has a closing question...</span>
                  </div>
                )}
                {convState === "wrap-up-answered" && (
                  <div className="flex items-center gap-2 text-success">
                    <div className="h-2 w-2 rounded-full bg-success animate-pulse-soft" />
                    <span className="text-sm font-medium">Processing your reply...</span>
                  </div>
                )}
                {convState === "bot-final-response" && (
                  <div className="flex items-center gap-2 text-blue-500">
                    <Icon icon={Spinner} size="md" className="animate-spin" weight="fill" />
                    <span className="text-sm font-medium">Waiting for final response...</span>
                  </div>
                )}
                {convState === "ending" && (
                  <div className="flex items-center gap-2 text-blue-500">
                    <Icon icon={Spinner} size="md" className="animate-spin" weight="fill" />
                    <span className="text-sm font-medium">Saving conversation...</span>
                  </div>
                )}
                {convState === "idle" && (
                  <span className="text-sm text-text-muted">Press End Call to finish</span>
                )}
              </div>
            </CardBody>
          </Card>



          {/* Transcript */}
          <Card className="flex-1 min-h-[300px] flex flex-col">
            <CardBody className="flex-1 overflow-hidden flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium">Live transcript</p>
                <Button size="sm" variant={micMuted ? "secondary" : "primary"} onClick={toggleMute}>
                  {micMuted ? "Unmute" : "Mute"}
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto scrollbar-thin">
                <TranscriptPanel lines={session.transcript} />
                {liveProspectText && convState === "ai-speaking" && (
                  <div className="mt-2 px-1">
                    <p className="text-xs text-blue-500 font-medium mb-0.5">
                      {session.persona.name.split(" ")[0]} is speaking...
                    </p>
                    <p className="text-sm text-text-primary border-l-2 border-blue-500/50 pl-2 leading-relaxed">
                      {liveProspectText}
                    </p>
                  </div>
                )}
                {interimText && convState === "listening" && (
                  <p className="text-sm text-cyan-400 italic mt-2 px-1">
                    {interimText}
                  </p>
                )}
              </div>
            </CardBody>
          </Card>

          {/* Progress */}
          <Card>
            <CardBody>
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-text-muted">
                  <Icon icon={ChartBar} size="sm" />
                  <span>Progress</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-text-secondary">
                    {session.transcript.filter((l) => l.speaker === "rep").length} replies
                  </span>
                  <span className="text-text-secondary">
                    {formatTime(elapsed)}
                  </span>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* RIGHT SIDEBAR */}
        <div className="lg:col-span-1 flex flex-col gap-6 h-full overflow-y-auto pr-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-zinc-100 [&::-webkit-scrollbar-thumb]:rounded-full">
          {/* Product */}
          <Card>
            <CardBody>
              <div className="flex items-center gap-2 mb-3">
                <Icon icon={Target} size="sm" className="text-primary" weight="fill" />
                <p className="text-sm font-medium">Product</p>
              </div>
              <p className="text-sm font-semibold text-text-primary mb-1">
                {productInfo.name}
              </p>
              <p className="text-xs text-text-secondary mb-2 leading-relaxed">
                {productInfo.description}
              </p>

              <CollapsibleSection title={`Benefits (${productInfo.benefits.length})`}>
                <ul className="space-y-1.5">
                  {productInfo.benefits.map((b: string, i: number) => (
                    <li
                      key={i}
                      className="text-xs text-text-secondary flex gap-1.5"
                    >
                      <Icon icon={CheckCircle} size="xs" className="text-primary mt-0.5 shrink-0" weight="fill" />
                      {b}
                    </li>
                  ))}
                </ul>
              </CollapsibleSection>

              <CollapsibleSection title="Pricing">
                <p className="text-xs text-text-secondary">{productInfo.pricing}</p>
              </CollapsibleSection>
            </CardBody>
          </Card>

          {/* Customer Profile */}
          <Card>
            <CardBody>
              <div className="flex items-center gap-2 mb-3">
                <Icon icon={User} size="sm" className="text-primary" weight="fill" />
                <p className="text-sm font-medium">Customer profile</p>
              </div>

              <div className="space-y-2 text-xs">
                <DetailRow label="Name" value={persona.name} />
                <DetailRow label="Role" value={persona.jobTitle} />
                <DetailRow label="Company" value={`${persona.companySize} employees`} />
                <DetailRow label="Industry" value={persona.industry} />
                <DetailRow label="Style" value={persona.communicationStyle} capitalize />
                <DetailRow label="Personality" value={persona.personality.join(", ")} />
                <DetailRow label="Buying power" value={persona.buyingPower.replace("-", " ")} capitalize />
                <DetailRow label="Budget" value={persona.budget} />
                <DetailRow label="Decision authority" value={`${persona.decisionAuthority}/100`} />
                <DetailRow label="Urgency" value={`${persona.urgency}/100`} />
                <DetailRow label="Risk tolerance" value={`${persona.riskTolerance}/100`} />
              </div>

              <CollapsibleSection title="Pain points">
                <ul className="space-y-1">
                  {persona.painPoints.map((p: string, i: number) => (
                    <li key={i} className="text-xs text-text-secondary flex gap-1.5">
                      <span className="text-danger mt-0.5">&bull;</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </CollapsibleSection>

              <CollapsibleSection title="Goals">
                <ul className="space-y-1">
                  {persona.goals.map((g: string, i: number) => (
                    <li key={i} className="text-xs text-text-secondary flex gap-1.5">
                      <span className="text-success mt-0.5">&bull;</span>
                      {g}
                    </li>
                  ))}
                </ul>
              </CollapsibleSection>

              <CollapsibleSection title="Expected objections">
                <ul className="space-y-1">
                  {persona.objectionTypes.map((o: string, i: number) => (
                    <li key={i} className="text-xs text-text-secondary flex gap-1.5">
                      <span className="text-danger mt-0.5">&bull;</span>
                      {o}
                    </li>
                  ))}
                </ul>
              </CollapsibleSection>

              <CollapsibleSection title="Hidden agenda">
                <p className="text-xs text-text-secondary">{persona.hiddenAgenda}</p>
              </CollapsibleSection>
            </CardBody>
          </Card>

          {/* Call Details */}
          <Card>
            <CardBody>
              <div className="flex items-center gap-2 mb-3">
                <Icon icon={ChartBar} size="sm" className="text-primary" weight="fill" />
                <p className="text-sm font-medium">Call details</p>
              </div>
              <div className="space-y-2 text-xs">
                <DetailRow label="Call type" value={session.scenario.roleplayType.replace("-", " ")} capitalize />
                <DetailRow label="Difficulty" value={session.scenario.difficulty} capitalize />
                <DetailRow label="Elapsed" value={formatTime(elapsed)} />
                <DetailRow label="Turns" value={String(session.transcript.length)} />
                <DetailRow
                  label="Sentiment"
                  value={
                    session.timeline.filter((e) => e.sentiment === "positive").length >
                    session.timeline.filter((e) => e.sentiment === "negative").length
                      ? "Positive"
                      : "Neutral"
                  }
                />
                <DetailRow label="Buying signals" value={String(session.transcript.filter((l) => l.tags?.includes("buying-signal")).length)} />
                <DetailRow label="Objections" value={String(session.transcript.filter((l) => l.tags?.includes("objection")).length)} />
              </div>
            </CardBody>
          </Card>

          {/* Live Coach */}
          <Card>
            <CardBody>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Icon icon={Lightbulb} size="sm" className="text-success" weight="fill" />
                  <p className="text-sm font-medium">Live coach</p>
                </div>
                <button
                  onClick={() => setCoachMode((c) => !c)}
                  className="text-xs text-text-muted hover:text-text-secondary transition-colors"
                >
                  {coachMode ? "on" : "off"}
                </button>
              </div>
              {coachMode ? (
                <div className="space-y-2 max-h-[200px] overflow-y-auto scrollbar-thin">
                  {hints.length === 0 && !lastFeedback && (
                    <p className="text-xs text-text-muted">
                      Hints appear here after important moments.
                    </p>
                  )}
                  {hints.map((h, i) => (
                    <p
                      key={i}
                      className="text-xs text-text-secondary rounded-xl border border-success/20 bg-success-soft px-3 py-2"
                    >
                      {h}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-text-muted">Coaching mode is off.</p>
              )}
            </CardBody>
          </Card>

          {/* Reply Feedback */}
          {lastFeedback && (
            <Card>
              <CardBody>
                <div className="flex items-center gap-2 mb-3">
                  <Icon icon={ThumbsUp} size="sm" className="text-primary" weight="fill" />
                  <p className="text-sm font-medium">Reply feedback</p>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold font-mono ${
                    lastFeedback.score >= 4 ? "bg-success-soft text-success" :
                    lastFeedback.score >= 3 ? "bg-primary-soft text-primary" :
                    "bg-danger-soft text-danger"
                  }`}>
                    {lastFeedback.score}/5
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-success font-medium truncate">
                      {lastFeedback.strength}
                    </p>
                    <p className="text-xs text-danger truncate">
                      {lastFeedback.weakness}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-50 border border-black/10 px-3 py-2 mb-3">
                  <p className="text-xs text-text-muted mb-1">Suggestion</p>
                  <p className="text-xs text-text-secondary">{lastFeedback.suggestion}</p>
                </div>

                <div className="space-y-1.5">
                  {Object.entries(lastFeedback.dimensions).map(([key, val]) => (
                    <div key={key} className="flex items-center gap-2">
                      <span className="text-[11px] text-text-muted capitalize w-28 shrink-0">
                        {key.replace(/([A-Z])/g, " $1").trim()}
                      </span>
                      <div className="flex-1 h-1.5 rounded-full bg-surface-border overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            val >= 4 ? "bg-success" : val >= 3 ? "bg-primary" : "bg-danger"
                          }`}
                          style={{ width: `${(val / 5) * 100}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono text-text-muted w-4 text-right">
                        {val}
                      </span>
                    </div>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}

// =====================================================================
// Sub-components
// =====================================================================

function CollapsibleSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2 pt-2 border-t border-surface-border">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full text-xs text-text-muted hover:text-text-secondary transition-colors"
      >
        <span className="font-medium">{title}</span>
        <span className="text-[10px]">{open ? "\u25B2" : "\u25BC"}</span>
      </button>
      {open && <div className="mt-1.5 space-y-1">{children}</div>}
    </div>
  );
}

function DetailRow({
  label,
  value,
  capitalize,
}: {
  label: string;
  value: string;
  capitalize?: boolean;
}) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-text-muted shrink-0">{label}</span>
      <span className={`text-text-secondary text-right ${capitalize ? "capitalize" : ""}`}>
        {value}
      </span>
    </div>
  );
}

function MicHealthIcon({ status }: { status: MicStatus }) {
  switch (status) {
    case "ready":
      return <Icon icon={CheckCircle} size="sm" className="text-text-muted" weight="fill" />;
    case "listening":
      return <Icon icon={Microphone} size="sm" className="text-success" weight="fill" />;
    case "muted":
      return <Icon icon={MicrophoneSlash} size="sm" className="text-danger" weight="fill" />;
    case "no-mic":
      return <Icon icon={WarningCircle} size="sm" className="text-danger" weight="fill" />;
    case "permission-denied":
      return <Icon icon={WarningCircle} size="sm" className="text-danger" weight="fill" />;
    case "restarting":
      return <Icon icon={Clock} size="sm" className="text-success" />;
  }
}

function MicHealthLabel({ status }: { status: MicStatus }) {
  switch (status) {
    case "ready":
      return <span>Microphone ready</span>;
    case "listening":
      return <span className="text-success">Listening...</span>;
    case "muted":
      return <span className="text-danger">Muted</span>;
    case "no-mic":
      return <span className="text-danger">No microphone detected</span>;
    case "permission-denied":
      return <span className="text-danger">Permission denied</span>;
    case "restarting":
      return <span className="text-success">Restarting microphone...</span>;
  }
}

function cleanReactionText(text: string): string {
  return text
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\s*\*[^*]*\*\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function DebugItem({ label, ok, value }: { label: string; ok?: boolean; value?: string }) {
  const isOk = ok ?? false;
  return (
    <div className="flex items-center gap-1.5">
      <div className={`h-2 w-2 rounded-full ${value ? "bg-primary" : isOk ? "bg-success" : "bg-danger"}`} />
      <span className="text-text-muted">{label}</span>
      {value !== undefined && <span className="text-text-primary">{value}</span>}
    </div>
  );
}

function detectTags(text: string, persona: { objectionTypes: string[] }): MomentTag[] {
  const lower = text.toLowerCase();
  const tags: MomentTag[] = [];
  const objectionKeywords = [
    "too expensive",
    "budget",
    "not a priority",
    "competitor",
    "not interested",
    "burned",
    "switching",
  ];
  if (objectionKeywords.some((k) => lower.includes(k))) tags.push("objection");
  const buyingSignalKeywords = [
    "tell me more",
    "how does it work",
    "what's next",
    "walk me through",
    "let's talk",
    "interested",
  ];
  if (buyingSignalKeywords.some((k) => lower.includes(k))) tags.push("buying-signal");
  const painKeywords = ["problem", "frustrating", "waste", "inefficient", "struggling", "difficult"];
  if (painKeywords.some((k) => lower.includes(k))) tags.push("pain-point");
  return tags;
}
