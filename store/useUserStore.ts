import { create } from "zustand";

const STORAGE_KEY = "pace_user";

interface UserStore {
  name: string;
  setName: (name: string) => void;
}

function loadName(): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : "";
  } catch {
    return "";
  }
}

function saveName(name: string) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(name));
  } catch (e) {
    console.warn("[UserStore] Failed to persist:", e);
  }
}

export const useUserStore = create<UserStore>((set) => ({
  name: loadName(),
  setName: (name: string) => {
    saveName(name);
    set({ name });
  },
}));
