import Phaser from "phaser";
import type { GameState } from "../systems/GameState";
import { createPanel, type PanelHandle } from "./Panel";
import { Ingredients } from "../data/ingredients";
import { Potions } from "../data/potions";
import { ingredientTextureKey, potionTextureKey } from "../gfx/ItemSprites";
import { Palette } from "../data/palette";

export class InventoryPanel {
  private panel: PanelHandle;
  private content: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, private gameState: GameState) {
    this.panel = createPanel(scene, "Pouch & Shelf");
    this.content = scene.add.container(0, -this.panel.contentHeight / 2 + 10);
    this.panel.container.add(this.content);
    this.gameState.on("inventory-changed", () => this.refresh(scene));
    this.refresh(scene);
  }

  open(): void {
    this.panel.setOpen(true);
  }

  private sectionHeader(scene: Phaser.Scene, y: number, text: string): number {
    const t = scene.add
      .text(-this.panel.contentWidth / 2, y, text, {
        fontFamily: "Georgia, serif",
        fontSize: "15px",
        color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
        fontStyle: "bold",
      })
      .setOrigin(0, 0);
    this.content.add(t);
    return y + 22;
  }

  private refresh(scene: Phaser.Scene): void {
    this.content.removeAll(true);
    let y = 0;

    y = this.sectionHeader(scene, y, "Ingredients");
    const ingredients = this.gameState.getAllIngredientCounts();
    if (ingredients.length === 0) {
      this.content.add(this.dimText(scene, y, "Your pouch is empty. Walk around town!"));
      y += 24;
    } else {
      const cols = 4;
      const cellW = this.panel.contentWidth / cols;
      ingredients.forEach(([id, count], i) => {
        const col = i % cols;
        const rowIdx = Math.floor(i / cols);
        const cx = -this.panel.contentWidth / 2 + cellW * col + cellW / 2;
        const cy = y + rowIdx * 44 + 14;
        this.content.add(scene.add.image(cx, cy, ingredientTextureKey(id)).setScale(1.6));
        this.content.add(
          scene.add
            .text(cx, cy + 16, `${Ingredients[id].name} x${count}`, {
              fontFamily: "monospace",
              fontSize: "8px",
              color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
              align: "center",
              wordWrap: { width: cellW - 4 },
            })
            .setOrigin(0.5, 0),
        );
      });
      y += Math.ceil(ingredients.length / cols) * 44 + 10;
    }

    y = this.sectionHeader(scene, y + 10, "Potions");
    const potions = this.gameState.getAllPotionCounts();
    if (potions.length === 0) {
      this.content.add(this.dimText(scene, y, "No potions brewed yet."));
    } else {
      potions.forEach(([id, count], i) => {
        const cy = y + i * 34 + 12;
        this.content.add(scene.add.image(-this.panel.contentWidth / 2 + 14, cy, potionTextureKey(id)).setScale(1.6).setOrigin(0, 0.5));
        this.content.add(
          scene.add
            .text(-this.panel.contentWidth / 2 + 40, cy, `${Potions[id].name} x${count}`, {
              fontFamily: "monospace",
              fontSize: "10px",
              color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
            })
            .setOrigin(0, 0.5),
        );
      });
    }
  }

  private dimText(scene: Phaser.Scene, y: number, text: string): Phaser.GameObjects.Text {
    return scene.add
      .text(-this.panel.contentWidth / 2, y, text, {
        fontFamily: "monospace",
        fontSize: "10px",
        color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
      })
      .setOrigin(0, 0);
  }
}
