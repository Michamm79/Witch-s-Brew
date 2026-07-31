import Phaser from "phaser";
import type { GameState } from "../systems/GameState";
import { createPanel, type PanelHandle } from "./Panel";
import type { IngredientId } from "../data/ingredients";
import { Potions, type PotionId } from "../data/potions";
import { canExtendToRecipe } from "../data/recipes";
import { ingredientTextureKey, potionTextureKey } from "../gfx/ItemSprites";
import { Palette } from "../data/palette";

const MAX_SLOTS = 3;

export class CauldronPanel {
  private panel: PanelHandle;
  private slotsRow: Phaser.GameObjects.Container;
  private stockRow: Phaser.GameObjects.Container;
  private resultArea: Phaser.GameObjects.Container;
  private mixButton: Phaser.GameObjects.Container;
  private mixButtonBg!: Phaser.GameObjects.Graphics;
  private mixButtonZone!: Phaser.GameObjects.Zone;
  private warningText!: Phaser.GameObjects.Text;
  private hintLabel!: Phaser.GameObjects.Text;
  private selected: IngredientId[] = [];
  private scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, private gameState: GameState) {
    this.scene = scene;
    this.panel = createPanel(scene, "The Cauldron", () => {
      this.selected = [];
    });

    const top = -this.panel.contentHeight / 2;

    const instructions = scene.add
      .text(0, top, "Choose up to 3 ingredients to mix", {
        fontFamily: "monospace",
        fontSize: "11px",
        color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
      })
      .setOrigin(0.5, 0);
    this.panel.container.add(instructions);

    this.slotsRow = scene.add.container(0, top + 34);
    this.panel.container.add(this.slotsRow);

    this.warningText = scene.add
      .text(0, top + 66, "", {
        fontFamily: "monospace",
        fontSize: "10px",
        color: `#${Palette.danger.toString(16).padStart(6, "0")}`,
        align: "center",
        wordWrap: { width: this.panel.contentWidth - 20 },
      })
      .setOrigin(0.5, 0);
    this.panel.container.add(this.warningText);

    this.mixButton = this.buildMixButton(scene, top + 100);
    this.panel.container.add(this.mixButton);

    this.resultArea = scene.add.container(0, top + 142);
    this.panel.container.add(this.resultArea);

    const stockLabel = scene.add
      .text(-this.panel.contentWidth / 2, top + 202, "Your Pouch", {
        fontFamily: "Georgia, serif",
        fontSize: "14px",
        color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
        fontStyle: "bold",
      })
      .setOrigin(0, 0);
    this.panel.container.add(stockLabel);

    this.hintLabel = scene.add
      .text(this.panel.contentWidth / 2, top + 202, "", {
        fontFamily: "monospace",
        fontSize: "9px",
        color: `#${Palette.gold.toString(16).padStart(6, "0")}`,
      })
      .setOrigin(1, 0);
    this.panel.container.add(this.hintLabel);

    this.stockRow = scene.add.container(0, top + 226);
    this.panel.container.add(this.stockRow);

    this.gameState.on("inventory-changed", () => this.renderStock());
    this.renderSlots();
    this.renderStock();
    this.refreshWarning();
  }

  open(): void {
    this.selected = [];
    this.renderSlots();
    this.resultArea.removeAll(true);
    this.renderStock();
    this.refreshWarning();
    this.panel.setOpen(true);
  }

  private buildMixButton(scene: Phaser.Scene, y: number): Phaser.GameObjects.Container {
    const c = scene.add.container(0, y);
    const bg = scene.add.graphics();
    bg.fillStyle(Palette.gold, 1);
    bg.fillRoundedRect(-50, -14, 100, 28, 8);
    const label = scene.add
      .text(0, 0, "Mix!", { fontFamily: "Georgia, serif", fontSize: "16px", color: "#2a2030", fontStyle: "bold" })
      .setOrigin(0.5);
    c.add([bg, label]);
    const zone = scene.add.zone(0, 0, 100, 28).setInteractive({ useHandCursor: true });
    c.add(zone);
    zone.on("pointerup", () => this.doMix());
    this.mixButtonBg = bg;
    this.mixButtonZone = zone;
    return c;
  }

  /** Greys out Mix and shows an inline caution when the current selection is a combo already known to fail. */
  private refreshWarning(): void {
    const knownBad = this.selected.length > 0 && this.gameState.isKnownFailure(this.selected);
    this.warningText.setText(knownBad ? "You've already tried this - it didn't work. Pick something else." : "");
    this.mixButtonBg.setAlpha(knownBad ? 0.4 : 1);
    if (knownBad) {
      this.mixButtonZone.disableInteractive();
    } else {
      this.mixButtonZone.setInteractive({ useHandCursor: true });
    }
  }

  private renderSlots(): void {
    this.slotsRow.removeAll(true);
    const spacing = 60;
    for (let i = 0; i < MAX_SLOTS; i++) {
      const x = (i - 1) * spacing;
      const box = this.scene.add.graphics();
      box.fillStyle(Palette.parchmentDark, 0.5);
      box.fillRoundedRect(x - 22, -22, 44, 44, 6);
      box.lineStyle(2, Palette.ink, 0.4);
      box.strokeRoundedRect(x - 22, -22, 44, 44, 6);
      this.slotsRow.add(box);

      const id = this.selected[i];
      if (id) {
        const icon = this.scene.add.image(x, 0, ingredientTextureKey(id)).setScale(2).setInteractive({ useHandCursor: true });
        icon.on("pointerup", () => {
          this.selected.splice(i, 1);
          this.renderSlots();
          this.renderStock();
          this.refreshWarning();
        });
        this.slotsRow.add(icon);
      }
    }
  }

  private renderStock(): void {
    this.stockRow.removeAll(true);
    const hintActive = this.selected.length > 0 && this.selected.length < MAX_SLOTS;
    this.hintLabel.setText(hintActive ? "✨ glowing = worth trying" : "");
    const ingredients = this.gameState.getAllIngredientCounts();
    const cols = 5;
    const cellW = this.panel.contentWidth / cols;
    ingredients.forEach(([id, count], i) => {
      const col = i % cols;
      const rowIdx = Math.floor(i / cols);
      const cx = -this.panel.contentWidth / 2 + cellW * col + cellW / 2;
      const cy = rowIdx * 50 + 16;
      const usedAlready = this.selected.filter((s) => s === id).length;
      const remaining = count - usedAlready;

      const hinting = remaining > 0 && this.selected.length > 0 && this.selected.length < MAX_SLOTS;
      const compatible = hinting && canExtendToRecipe(this.selected, id);
      if (compatible) {
        const glow = this.scene.add.graphics();
        glow.fillStyle(Palette.gold, 0.35);
        glow.fillCircle(cx, cy, 18);
        this.stockRow.add(glow);
      }

      const icon = this.scene.add.image(cx, cy, ingredientTextureKey(id)).setScale(1.7);
      if (remaining <= 0) {
        icon.setAlpha(0.3);
      } else if (hinting && !compatible) {
        icon.setAlpha(0.55);
      } else {
        icon.setAlpha(1);
      }
      if (remaining > 0 && this.selected.length < MAX_SLOTS) {
        icon.setInteractive({ useHandCursor: true });
        icon.on("pointerup", () => {
          this.selected.push(id);
          this.renderSlots();
          this.renderStock();
          this.refreshWarning();
        });
      }
      this.stockRow.add(icon);
      this.stockRow.add(
        this.scene.add
          .text(cx, cy + 16, `x${remaining}`, {
            fontFamily: "monospace",
            fontSize: "9px",
            color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
          })
          .setOrigin(0.5, 0),
      );
    });
  }

  private doMix(): void {
    if (this.selected.length === 0 || this.gameState.isKnownFailure(this.selected)) return;
    const used = [...this.selected];
    const result = this.gameState.mix(used);
    this.selected = [];
    this.renderSlots();
    this.renderStock();
    this.refreshWarning();
    this.resultArea.removeAll(true);

    if (result.success && result.potion) {
      this.playSuccessFx(result.potion, result.isNewDiscovery ?? false);
    } else if (result.alreadyKnownBad) {
      this.playAlreadyKnownFx();
    } else {
      this.playExplosionFx();
    }
  }

  private playAlreadyKnownFx(): void {
    const label = this.scene.add
      .text(0, 20, "You already know this doesn't work.", {
        fontFamily: "Georgia, serif",
        fontSize: "13px",
        color: `#${Palette.danger.toString(16).padStart(6, "0")}`,
        align: "center",
        fontStyle: "bold",
        wordWrap: { width: this.panel.contentWidth - 20 },
      })
      .setOrigin(0.5, 0);
    this.resultArea.add(label);
  }

  private playSuccessFx(potionId: PotionId, isNew: boolean): void {
    const bottle = this.scene.add.image(0, 20, potionTextureKey(potionId)).setScale(0.5);
    const label = this.scene.add
      .text(0, 60, isNew ? `New recipe discovered!\n${Potions[potionId].name}` : `Brewed another\n${Potions[potionId].name}`, {
        fontFamily: "Georgia, serif",
        fontSize: "13px",
        color: `#${Palette.success.toString(16).padStart(6, "0")}`,
        align: "center",
        fontStyle: "bold",
      })
      .setOrigin(0.5, 0);
    this.resultArea.add([bottle, label]);
    this.scene.tweens.add({ targets: bottle, scale: 2.2, duration: 400, ease: "Back.Out" });

    const particles = this.scene.add.particles(0, 20, "fx-sparkle", {
      speed: { min: 40, max: 90 },
      lifespan: 500,
      scale: { start: 1.2, end: 0 },
      quantity: 14,
      emitting: false,
    });
    this.resultArea.add(particles);
    particles.explode(14);
  }

  private playExplosionFx(): void {
    const label = this.scene.add
      .text(0, 20, "KABLOOEY!\nWrong combination.", {
        fontFamily: "Georgia, serif",
        fontSize: "14px",
        color: `#${Palette.danger.toString(16).padStart(6, "0")}`,
        align: "center",
        fontStyle: "bold",
      })
      .setOrigin(0.5, 0)
      .setScale(0);
    this.resultArea.add(label);
    this.scene.tweens.add({ targets: label, scale: 1, duration: 250, ease: "Back.Out" });

    const sparks = this.scene.add.particles(0, 10, "fx-spark", {
      speed: { min: 80, max: 200 },
      lifespan: 450,
      scale: { start: 1.5, end: 0 },
      quantity: 20,
      emitting: false,
    });
    const smoke = this.scene.add.particles(0, 10, "fx-smoke", {
      speed: { min: 20, max: 60 },
      lifespan: 700,
      scale: { start: 1, end: 2 },
      alpha: { start: 0.8, end: 0 },
      quantity: 10,
      emitting: false,
    });
    this.resultArea.add([smoke, sparks]);
    sparks.explode(20);
    smoke.explode(10);

    this.scene.cameras.main.shake(220, 0.01);
    this.scene.cameras.main.flash(150, 255, 200, 120);
  }
}
