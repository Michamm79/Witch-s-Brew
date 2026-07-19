import Phaser from "phaser";
import type { VillagerDef } from "../data/villagers";
import { Potions, type PotionId } from "../data/potions";
import { potionTextureKey } from "../gfx/ItemSprites";
import { Palette } from "../data/palette";

export class Villager extends Phaser.GameObjects.Container {
  readonly def: VillagerDef;
  private orderIndex = 0;
  private bubble: Phaser.GameObjects.Image;
  private orderIcon: Phaser.GameObjects.Image;
  private nameTag: Phaser.GameObjects.Text;
  private bobTimer = Math.random() * 10;
  private sprite: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, def: VillagerDef, worldX: number, worldY: number, textureKey: string) {
    super(scene, worldX, worldY);
    this.def = def;
    scene.add.existing(this);

    this.sprite = scene.add.image(0, 0, textureKey).setOrigin(0.5, 0.95);
    this.add(this.sprite);

    this.bubble = scene.add.image(0, -34, "speech-bubble").setOrigin(0.5, 1).setScale(1);
    this.add(this.bubble);

    this.orderIcon = scene.add
      .image(0, -34, potionTextureKey(this.currentOrder()))
      .setOrigin(0.5, 0.72)
      .setScale(0.6);
    this.add(this.orderIcon);

    this.nameTag = scene.add
      .text(0, 6, def.name, {
        fontFamily: "monospace",
        fontSize: "16px",
        color: "#2a2030",
        backgroundColor: "#ead9b6cc",
        padding: { x: 3, y: 1 },
      })
      .setOrigin(0.5, 0)
      .setScale(0.35);
    this.nameTag.setVisible(false);
    this.add(this.nameTag);

    this.setDepth(worldY);
    this.setSize(20, 30);
  }

  currentOrder(): PotionId {
    return this.def.orderPool[this.orderIndex % this.def.orderPool.length];
  }

  currentOrderName(): string {
    return Potions[this.currentOrder()].name;
  }

  advanceOrder(): void {
    this.orderIndex += 1;
    this.orderIcon.setTexture(potionTextureKey(this.currentOrder()));
  }

  getOrderIndex(): number {
    return this.orderIndex;
  }

  setOrderIndex(index: number): void {
    this.orderIndex = index;
    this.orderIcon.setTexture(potionTextureKey(this.currentOrder()));
  }

  showNameTag(visible: boolean): void {
    this.nameTag.setVisible(visible);
  }

  update(dt: number): void {
    this.bobTimer += dt;
    this.bubble.y = -34 + Math.sin(this.bobTimer * 2) * 1.5;
    this.orderIcon.y = this.bubble.y + 4;
  }

  playDeliveredFx(): void {
    const check = this.scene.add.image(this.x, this.y - 40, "icon-check").setScale(1.2);
    check.setDepth(99999);
    this.scene.tweens.add({
      targets: check,
      y: check.y - 16,
      alpha: 0,
      duration: 900,
      onComplete: () => check.destroy(),
    });
    this.scene.tweens.add({
      targets: this.sprite,
      angle: { from: -8, to: 8 },
      yoyo: true,
      duration: 90,
      repeat: 3,
    });
  }

  playRejectedFx(): void {
    const t = this.scene.add
      .text(this.x, this.y - 46, "Not what I asked for...", {
        fontFamily: "monospace",
        fontSize: "9px",
        color: `#${Palette.ink.toString(16)}`,
        backgroundColor: "#ead9b6",
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(99999);
    this.scene.tweens.add({
      targets: t,
      y: t.y - 10,
      alpha: 0,
      duration: 1200,
      delay: 400,
      onComplete: () => t.destroy(),
    });
  }
}
