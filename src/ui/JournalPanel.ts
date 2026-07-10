import Phaser from "phaser";
import type { GameState } from "../systems/GameState";
import { createPanel, type PanelHandle } from "./Panel";
import { Potions } from "../data/potions";
import { Ingredients } from "../data/ingredients";
import { potionTextureKey, ingredientTextureKey } from "../gfx/ItemSprites";
import { Palette } from "../data/palette";

export class JournalPanel {
  private panel: PanelHandle;
  private listContainer: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, private gameState: GameState) {
    this.panel = createPanel(scene, "Witch's Journal");
    this.listContainer = scene.add.container(0, -this.panel.contentHeight / 2 + 10);
    this.panel.container.add(this.listContainer);
    this.gameState.on("inventory-changed", () => this.refresh(scene));
    this.refresh(scene);
  }

  open(): void {
    this.panel.setOpen(true);
  }

  private refresh(scene: Phaser.Scene): void {
    this.listContainer.removeAll(true);
    const entries = this.gameState.getJournalEntries();

    if (entries.length === 0) {
      const t = scene.add
        .text(0, 40, "No recipes discovered yet.\nTry mixing ingredients at the cauldron\nand see what happens!", {
          fontFamily: "monospace",
          fontSize: "12px",
          color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
          align: "center",
        })
        .setOrigin(0.5, 0);
      this.listContainer.add(t);
      return;
    }

    entries.forEach((entry, i) => {
      const y = i * 62;
      const potionDef = Potions[entry.potion];

      const rowBg = scene.add.rectangle(0, y + 24, this.panel.contentWidth, 56, Palette.parchmentDark, 0.35);
      this.listContainer.add(rowBg);

      const bottle = scene.add.image(-this.panel.contentWidth / 2 + 20, y + 24, potionTextureKey(entry.potion)).setScale(2);
      this.listContainer.add(bottle);

      const name = scene.add
        .text(-this.panel.contentWidth / 2 + 44, y + 6, potionDef.name, {
          fontFamily: "Georgia, serif",
          fontSize: "13px",
          color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
          fontStyle: "bold",
        })
        .setOrigin(0, 0);
      this.listContainer.add(name);

      entry.ingredients.forEach((ingId, idx) => {
        const icon = scene.add
          .image(-this.panel.contentWidth / 2 + 46 + idx * 22, y + 34, ingredientTextureKey(ingId))
          .setScale(1.1);
        this.listContainer.add(icon);
      });

      const ingNames = entry.ingredients.map((id) => Ingredients[id].name).join(" + ");
      const recipeText = scene.add
        .text(-this.panel.contentWidth / 2 + 46 + entry.ingredients.length * 22 + 6, y + 27, ingNames, {
          fontFamily: "monospace",
          fontSize: "9px",
          color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
        })
        .setOrigin(0, 0.5);
      this.listContainer.add(recipeText);
    });
  }
}
