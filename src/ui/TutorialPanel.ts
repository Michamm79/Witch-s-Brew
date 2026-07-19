import Phaser from "phaser";
import { createPanel, type PanelHandle } from "./Panel";
import { Palette } from "../data/palette";
import { ingredientTextureKey, potionTextureKey } from "../gfx/ItemSprites";

interface Page {
  title: string;
  body: string;
  icon?: string;
  iconScale?: number;
}

const PAGES: Page[] = [
  {
    title: "Welcome, Witch!",
    body: "You keep this little town in potions. Walk the forest, plains, and cobblestone streets using WASD or arrow keys, or the on-screen joystick on touch devices.",
  },
  {
    title: "Gathering Ingredients",
    body: "Walk over an ingredient and it's yours automatically, no button needed. Woodland ingredients grow thick in the forest up north, meadow ones dot the plains, and a couple are close to home.",
    icon: ingredientTextureKey("moonpetal"),
    iconScale: 3,
  },
  {
    title: "The Cauldron",
    body: "Bring up to three ingredients to your cauldron and mix them. You won't know the recipe until you try it - get it right and it's yours forever. Get it wrong and it's a small, forgivable disaster. Ingredients are used up either way.",
    icon: "icon-cauldron",
    iconScale: 2.4,
  },
  {
    title: "Journal & Pouch",
    body: "Every potion you successfully brew is recorded in your Journal along with its exact recipe. Your Pouch & Shelf shows everything you're currently carrying. Both are one tap away, top right.",
    icon: potionTextureKey("healing"),
    iconScale: 2.6,
  },
  {
    title: "Delivering Potions",
    body: "Townsfolk will ask you for specific potions. Walk up to them and interact - if you're holding what they want, they'll take it happily and hand you a new request.",
  },
];

export class TutorialPanel {
  private panel: PanelHandle;
  private content: Phaser.GameObjects.Container;
  private nav: Phaser.GameObjects.Container;
  private page = 0;

  constructor(private scene: Phaser.Scene) {
    this.panel = createPanel(scene, "How to Play");
    this.content = scene.add.container(0, -this.panel.contentHeight / 2 + 20);
    this.panel.container.add(this.content);
    this.nav = scene.add.container(0, this.panel.contentHeight / 2 - 10);
    this.panel.container.add(this.nav);
    this.render();
  }

  open(): void {
    this.page = 0;
    this.render();
    this.panel.setOpen(true);
  }

  private render(): void {
    this.content.removeAll(true);
    this.nav.removeAll(true);
    const page = PAGES[this.page];
    const scene = this.scene;

    const title = scene.add
      .text(0, 0, page.title, {
        fontFamily: "Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
      })
      .setOrigin(0.5, 0);
    this.content.add(title);

    let bodyY = 34;
    if (page.icon) {
      const icon = scene.add.image(0, bodyY + 20, page.icon).setScale(page.iconScale ?? 2);
      this.content.add(icon);
      bodyY += 56;
    }

    const body = scene.add
      .text(0, bodyY, page.body, {
        fontFamily: "monospace",
        fontSize: "11.5px",
        color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
        align: "center",
        lineSpacing: 6,
        wordWrap: { width: this.panel.contentWidth - 16, useAdvancedWrap: true },
      })
      .setOrigin(0.5, 0);
    this.content.add(body);

    const dots = scene.add
      .text(0, this.panel.contentHeight - 90, PAGES.map((_, i) => (i === this.page ? "●" : "○")).join(" "), {
        fontFamily: "monospace",
        fontSize: "12px",
        color: `#${Palette.parchmentDark.toString(16).padStart(6, "0")}`,
      })
      .setOrigin(0.5, 0);
    this.content.add(dots);

    this.buildNavButton(-70, "Back", this.page > 0, () => {
      this.page -= 1;
      this.render();
    });

    const isLast = this.page === PAGES.length - 1;
    this.buildNavButton(70, isLast ? "Let's Go!" : "Next", true, () => {
      if (isLast) {
        this.panel.setOpen(false);
      } else {
        this.page += 1;
        this.render();
      }
    });

    if (!isLast) {
      const skip = scene.add
        .text(0, 24, "Skip tutorial", {
          fontFamily: "monospace",
          fontSize: "11px",
          color: "#8a8060",
        })
        .setOrigin(0.5, 0)
        .setInteractive({ useHandCursor: true });
      skip.on("pointerup", () => this.panel.setOpen(false));
      this.nav.add(skip);
    }
  }

  private buildNavButton(x: number, label: string, enabled: boolean, onClick: () => void): void {
    const w = 110;
    const h = 32;
    const bg = this.scene.add.graphics();
    bg.fillStyle(enabled ? Palette.gold : 0xc9b287, 1);
    bg.fillRoundedRect(x - w / 2, -h / 2, w, h, 8);
    this.nav.add(bg);

    const text = this.scene.add
      .text(x, 0, label, {
        fontFamily: "Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#2a2030",
      })
      .setOrigin(0.5);
    this.nav.add(text);

    if (!enabled) {
      text.setAlpha(0.5);
      return;
    }
    const zone = this.scene.add.zone(x, 0, w, h).setInteractive({ useHandCursor: true });
    this.nav.add(zone);
    zone.on("pointerup", onClick);
  }
}
