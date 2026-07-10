import Phaser from "phaser";
import { Palette } from "../data/palette";

export interface PanelHandle {
  container: Phaser.GameObjects.Container;
  contentWidth: number;
  contentHeight: number;
  setOpen(open: boolean): void;
}

/** A centered parchment modal panel with a title and close button, fixed to the HUD camera. */
export function createPanel(scene: Phaser.Scene, title: string, onClose?: () => void): PanelHandle {
  const screenW = scene.scale.width;
  const screenH = scene.scale.height;
  const w = Math.min(360, screenW - 24);
  const h = Math.min(560, screenH - 100);

  const container = scene.add.container(screenW / 2, screenH / 2).setScrollFactor(0).setDepth(20000);

  const dim = scene.add.rectangle(0, 0, screenW * 4, screenH * 4, 0x000000, 0.45).setInteractive();
  container.add(dim);

  const bg = scene.add.graphics();
  bg.fillStyle(Palette.parchment, 1);
  bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
  bg.lineStyle(3, Palette.parchmentDark, 1);
  bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
  container.add(bg);

  const titleText = scene.add
    .text(0, -h / 2 + 20, title, {
      fontFamily: "Georgia, serif",
      fontSize: "20px",
      color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
      fontStyle: "bold",
    })
    .setOrigin(0.5, 0.5);
  container.add(titleText);

  const closeBtn = scene.add.image(w / 2 - 22, -h / 2 + 20, "icon-close").setInteractive({ useHandCursor: true });
  closeBtn.on("pointerup", () => {
    setOpen(false);
    onClose?.();
  });
  container.add(closeBtn);

  container.setVisible(false);

  function setOpen(open: boolean): void {
    container.setVisible(open);
  }

  return {
    container,
    contentWidth: w - 32,
    contentHeight: h - 70,
    setOpen,
  };
}
