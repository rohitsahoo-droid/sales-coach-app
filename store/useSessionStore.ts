import { create } from "zustand";
import { deleteSessionAudio } from "@/lib/audioStorage";
import type { AudioRecordingMeta, CoachingReport, Session, TranscriptLine, TimelineEvent } from "@/types";

const STORAGE_KEY_SESSIONS = "pace_sessions";
const STORAGE_KEY_REPORTS = "pace_reports";

function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, data: T) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn("[Store] Failed to persist to localStorage:", e);
  }
}

interface SessionStore {
  sessions: Record<string, Session>;
  reports: Record<string, CoachingReport>;
  upsertSession: (session: Session) => void;
  appendTranscriptLine: (sessionId: string, line: TranscriptLine) => void;
  appendTimelineEvent: (sessionId: string, event: TimelineEvent) => void;
  completeSession: (sessionId: string, durationSec: number) => void;
  setAudioRecording: (sessionId: string, audioRecording: AudioRecordingMeta) => void;
  saveReport: (report: CoachingReport) => void;
  getSession: (sessionId: string) => Session | undefined;
  getReport: (sessionId: string) => CoachingReport | undefined;
  getAllSessions: () => Session[];
  deleteSession: (sessionId: string) => void;
}

export const useSessionStore = create<SessionStore>((set, get) => ({
  sessions: loadFromStorage<Record<string, Session>>(STORAGE_KEY_SESSIONS, {}),
  reports: loadFromStorage<Record<string, CoachingReport>>(STORAGE_KEY_REPORTS, {}),

  upsertSession: (session) =>
    set((state) => {
      const sessions = { ...state.sessions, [session.id]: session };
      saveToStorage(STORAGE_KEY_SESSIONS, sessions);
      return { sessions };
    }),

  appendTranscriptLine: (sessionId, line) =>
    set((state) => {
      const session = state.sessions[sessionId];
      if (!session) return state;
      const sessions = {
        ...state.sessions,
        [sessionId]: { ...session, transcript: [...session.transcript, line] },
      };
      saveToStorage(STORAGE_KEY_SESSIONS, sessions);
      return { sessions };
    }),

  appendTimelineEvent: (sessionId, event) =>
    set((state) => {
      const session = state.sessions[sessionId];
      if (!session) return state;
      const sessions = {
        ...state.sessions,
        [sessionId]: { ...session, timeline: [...session.timeline, event] },
      };
      saveToStorage(STORAGE_KEY_SESSIONS, sessions);
      return { sessions };
    }),

  completeSession: (sessionId, durationSec) =>
    set((state) => {
      const session = state.sessions[sessionId];
      if (!session) return state;
      const updated: Session = { ...session, status: "completed", durationSec };
      const sessions = { ...state.sessions, [sessionId]: updated };
      saveToStorage(STORAGE_KEY_SESSIONS, sessions);
      return { sessions };
    }),

  setAudioRecording: (sessionId, audioRecording) =>
    set((state) => {
      const session = state.sessions[sessionId];
      if (!session) return state;
      const sessions = {
        ...state.sessions,
        [sessionId]: { ...session, audioRecording },
      };
      saveToStorage(STORAGE_KEY_SESSIONS, sessions);
      return { sessions };
    }),

  saveReport: (report) =>
    set((state) => {
      const reports = { ...state.reports, [report.sessionId]: report };
      saveToStorage(STORAGE_KEY_REPORTS, reports);
      return { reports };
    }),

  getSession: (sessionId) => get().sessions[sessionId],
  getReport: (sessionId) => get().reports[sessionId],

  getAllSessions: () => {
    const all = Object.values(get().sessions);
    return all.sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());
  },

  deleteSession: (sessionId) =>
    set((state) => {
      void deleteSessionAudio(sessionId);
      const sessions: Record<string, Session> = {};
      for (const key of Object.keys(state.sessions)) {
        if (key !== sessionId) sessions[key] = state.sessions[key];
      }
      const reports: Record<string, CoachingReport> = {};
      for (const key of Object.keys(state.reports)) {
        if (key !== sessionId) reports[key] = state.reports[key];
      }
      saveToStorage(STORAGE_KEY_SESSIONS, sessions);
      saveToStorage(STORAGE_KEY_REPORTS, reports);
      return { sessions, reports };
    }),
}));
