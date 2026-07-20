import type { SaveData } from "../systems/SaveGame";

/** Implemented by every "world" scene (Town, House) so UIScene can drive whichever one is active without caring which. */
export interface WorldScene extends Phaser.Scene {
  triggerInteract(): void;
  getInteractionHint(): string | null;
  buildSaveData(): Omit<SaveData, "version" | "savedAt">;
  getPlayerPosition(): { x: number; y: number };
}
