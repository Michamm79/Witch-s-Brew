import Phaser from "phaser";
import type { IngredientId } from "../data/ingredients";
import { ingredientTextureKey } from "../gfx/ItemSprites";

const RESPAWN_DELAY_MS = 12000;

export class IngredientPickup extends Phaser.GameObjects.Container {
  readonly ingredientId: IngredientId;
  private icon: Phaser.GameObjects.Image;
  private shadow: Phaser.GameObjects.Ellipse;
  private bobTimer = Math.random() * 10;
  private collected = false;
  private respawnAt = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, ingredientId: IngredientId) {
    super(scene, x, y);
    this.ingredientId = ingredientId;
    scene.add.existing(this);

    this.shadow = scene.add.ellipse(0, 6, 12, 5, 0x000000, 0.25);
    this.add(this.shadow);
    this.icon = scene.add.image(0, 0, ingredientTextureKey(ingredientId)).setOrigin(0.5, 0.8);
    this.add(this.icon);

    this.setDepth(y - 1000); // pickups sit visually beneath walking characters at same y
    this.setSize(16, 16);
  }

  isAvailable(): boolean {
    return !this.collected;
  }

  collect(): void {
    if (this.collected) return;
    this.collected = true;
    this.icon.setVisible(false);
    this.shadow.setVisible(false);
    this.respawnAt = this.scene.time.now + RESPAWN_DELAY_MS;

    const pop = this.scene.add
      .image(this.x, this.y - 8, this.icon.texture.key)
      .setDepth(99999)
      .setScale(1);
    this.scene.tweens.add({
      targets: pop,
      y: pop.y - 18,
      alpha: 0,
      scale: 1.4,
      duration: 500,
      onComplete: () => pop.destroy(),
    });
  }

  update(dt: number): void {
    if (this.collected) {
      if (this.scene.time.now >= this.respawnAt) {
        this.collected = false;
        this.icon.setVisible(true);
        this.shadow.setVisible(true);
      }
      return;
    }
    this.bobTimer += dt;
    this.icon.y = Math.sin(this.bobTimer * 3) * 2 - 2;
  }
}
