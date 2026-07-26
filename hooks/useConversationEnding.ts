"use client";

import { useCallback, useRef, useState } from "react";
import { detectUserEndingIntent } from "@/lib/conversation/endingDetector";
import { saveSessionAudio } from "@/lib/audioStorage";
import { buildCoachingReport } from "@/lib/ai/scoring";
import type { CallEndingPhase, Session } from "@/types";

interface EndingConfig {
  session: Session | undefined;
  elapsed: number;
  completeSession: (sessionId: string, durationSec: number) => void;
  saveReport: (report: any) => void;
  router: { push: (url: string) => void };
  getTranscriptText: () => string;
}

export function useConversationEnding(config: EndingConfig) {
  const { session, elapsed, completeSession, saveReport, router, getTranscriptText } = config;

  const [endingPhase, setEndingPhase] = useState<CallEndingPhase>("none");
  const endingDetectedRef = useRef(false);
  const isEndingRef = useRef(false);
  const onEndingCompleteRef = useRef<(() => void) | null>(null);

  const checkUserEndingIntent = useCallback((userText: string): boolean => {
    if (endingDetectedRef.current || isEndingRef.current) return false;
    const detected = detectUserEndingIntent(userText);
    if (detected) {
      endingDetectedRef.current = true;
      setEndingPhase("ending-detected");
    }
    return detected;
  }, []);

  const onBotFinalResponseStarted = useCallback(() => {
    if (endingDetectedRef.current) {
      setEndingPhase("bot-final-response");
    }
  }, []);

  const getAudioDuration = useCallback(async (): Promise<number> => {
    return elapsed;
  }, [elapsed]);

  const saveAudio = useCallback(async (audioBlob: Blob | null) => {
    if (!session || !audioBlob) return;
    try {
      const duration = await getAudioDuration();
      await saveSessionAudio(session.id, audioBlob, duration);
    } catch (err) {
      console.warn("[Ending] Failed to save audio:", err);
    }
  }, [session, getAudioDuration]);

  const executeEnding = useCallback(async (audioBlob: Blob | null) => {
    if (isEndingRef.current || !session) return;
    isEndingRef.current = true;

    try {
      setEndingPhase("saving");

      await saveAudio(audioBlob);

      completeSession(session.id, elapsed);
      const finished: Session = { ...session, durationSec: elapsed, status: "completed" };
      const report = buildCoachingReport(finished);
      saveReport(report);

      setEndingPhase("redirecting");

      setTimeout(() => {
        router.push(`/report/${session.id}`);
      }, 300);
    } catch (err) {
      console.error("[Ending] Error during ending flow:", err);
      completeSession(session.id, elapsed);
      const finished: Session = { ...session, durationSec: elapsed, status: "completed" };
      const report = buildCoachingReport(finished);
      saveReport(report);
      router.push(`/report/${session.id}`);
    }
  }, [session, elapsed, completeSession, saveReport, saveAudio, router]);

  const onEndCall = useCallback((audioBlob: Blob | null, callback?: () => void) => {
    if (callback) onEndingCompleteRef.current = callback;
    executeEnding(audioBlob);
  }, [executeEnding]);

  const resetEnding = useCallback(() => {
    endingDetectedRef.current = false;
    isEndingRef.current = false;
    setEndingPhase("none");
  }, []);

  return {
    endingPhase,
    endingDetectedRef,
    isEndingRef,
    checkUserEndingIntent,
    onBotFinalResponseStarted,
    executeEnding,
    onEndCall,
    resetEnding,
  };
}
