import Phaser from "phaser";
import { Palette } from "../data/palette";
import { GameState, GAME_STATE_KEY } from "../systems/GameState";
import { hasSave, loadGame } from "../systems/SaveGame";

export class MenuScene extends Phaser.Scene {
  private root!: Phaser.GameObjects.Container;

  constructor() {
    super("Menu");
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.add.rectangle(0, 0, w, h, 0x0d0a14, 1).setOrigin(0, 0);

    // Ambient backdrop: a few soft glow blobs, nodding to the cauldron and moonlit forest.
    this.add.circle(w * 0.25, h * 0.22, 70, 0x2a2340, 0.5);
    this.add.circle(w * 0.78, h * 0.7, 90, 0x1e3a24, 0.45);

    this.add
      .text(w / 2, h * 0.16, "Witch's Brew", {
        fontFamily: "Georgia, serif",
        fontSize: "40px",
        color: "#ead9b6",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setShadow(0, 3, "#000000", 6, false, true);

    this.add
      .text(w / 2, h * 0.16 + 40, "a pixel-town potion errand", {
        fontFamily: "Georgia, serif",
        fontSize: "14px",
        fontStyle: "italic",
        color: "#b8a988",
      })
      .setOrigin(0.5);

    this.root = this.add.container(w / 2, h * 0.55);
    this.renderMain();
  }

  private clearRoot(): void {
    this.root.removeAll(true);
  }

  private button(y: number, label: string, enabled: boolean, onClick: () => void): void {
    const hgt = 46;
    const text = this.add
      .text(0, y, label, {
        fontFamily: "Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: enabled ? "#2a2030" : "#8a8496",
      })
      .setOrigin(0.5);
    const w = Math.max(220, text.width + 40);

    const bg = this.add.graphics();
    bg.fillStyle(enabled ? Palette.gold : 0x4a4458, 1);
    bg.fillRoundedRect(-w / 2, y - hgt / 2, w, hgt, 10);
    this.root.add(bg);
    this.root.add(text);

    if (!enabled) return;
    const zone = this.add.zone(0, y, w, hgt).setInteractive({ useHandCursor: true });
    this.root.add(zone);
    zone.on("pointerup", onClick);
    zone.on("pointerover", () => bg.setAlpha(0.85));
    zone.on("pointerout", () => bg.setAlpha(1));
  }

  private renderMain(): void {
    this.clearRoot();
    this.button(0, "New Game", true, () => this.renderNewGameChoice());
    this.button(64, "Continue", hasSave(), () => this.startGame({ loadSave: true }));
  }

  private renderNewGameChoice(): void {
    this.clearRoot();
    const label = this.add
      .text(0, -56, "Learn the ropes first?", {
        fontFamily: "Georgia, serif",
        fontSize: "16px",
        color: "#ead9b6",
      })
      .setOrigin(0.5);
    this.root.add(label);

    this.button(0, "Start Tutorial", true, () => this.startGame({ showTutorial: true }));
    this.button(64, "Skip Tutorial", true, () => this.startGame({ showTutorial: false }));
    this.button(128, "← Back", true, () => this.renderMain());
  }

  private startGame(opts: { loadSave?: boolean; showTutorial?: boolean }): void {
    const gameState = new GameState();
    let loadSave: ReturnType<typeof loadGame> = null;
    if (opts.loadSave) {
      loadSave = loadGame();
    }
    this.registry.set(GAME_STATE_KEY, gameState);
    const targetScene = loadSave?.scene === "House" ? "House" : "Town";
    this.scene.start(targetScene, { loadSave: loadSave ?? undefined, showTutorial: !!opts.showTutorial });
  }
}
