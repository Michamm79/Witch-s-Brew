import type { GameStateSnapshot } from "./GameState";

export type SavedScene = "Town" | "House";

export interface SaveData {
  version: 1;
  snapshot: GameStateSnapshot;
  player: { x: number; y: number };
  scene: SavedScene;
  savedAt: number;
}

const SAVE_KEY = "witchs-brew-save";

/** localStorage is unavailable in some restricted embeds (e.g. sandboxed iframes) - fail soft rather than throw. */
function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function hasSave(): boolean {
  return storage()?.getItem(SAVE_KEY) != null;
}

export function saveGame(data: Omit<SaveData, "version" | "savedAt">): boolean {
  const s = storage();
  if (!s) return false;
  const full: SaveData = { version: 1, savedAt: Date.now(), ...data };
  try {
    s.setItem(SAVE_KEY, JSON.stringify(full));
    return true;
  } catch {
    return false;
  }
}

export function loadGame(): SaveData | null {
  const s = storage();
  if (!s) return null;
  const raw = s.getItem(SAVE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as SaveData;
    if (parsed.version !== 1) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearSave(): void {
  storage()?.removeItem(SAVE_KEY);
}
