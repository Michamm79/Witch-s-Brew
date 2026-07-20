import Phaser from "phaser";

type Facing = "down" | "up" | "left" | "right";

const SPEED = 90;

export class Player extends Phaser.GameObjects.Sprite {
  private facing: Facing = "down";
  private animTimer = 0;
  private animFrame: 0 | 1 = 0;
  private moving = false;
  public velocity = new Phaser.Math.Vector2(0, 0);

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, "witch-down-0");
    scene.add.existing(this);
    this.setOrigin(0.5, 0.92);
  }

  /** dx/dy are a normalized-ish input vector in [-1, 1]. */
  update(dt: number, dx: number, dy: number): void {
    const len = Math.hypot(dx, dy);
    this.moving = len > 0.05;

    if (this.moving) {
      const nx = dx / len;
      const ny = dy / len;
      this.velocity.set(nx * SPEED, ny * SPEED);
      this.x += this.velocity.x * dt;
      this.y += this.velocity.y * dt;

      if (Math.abs(nx) > Math.abs(ny)) {
        this.facing = nx < 0 ? "left" : "right";
      } else {
        this.facing = ny < 0 ? "up" : "down";
      }

      this.animTimer += dt;
      if (this.animTimer > 0.14) {
        this.animTimer = 0;
        this.animFrame = this.animFrame === 0 ? 1 : 0;
      }
    } else {
      this.velocity.set(0, 0);
      this.animFrame = 0;
      this.animTimer = 0;
    }

    this.applyTexture();
    this.setDepth(this.y);
  }

  private applyTexture(): void {
    switch (this.facing) {
      case "down":
        this.setTexture(`witch-down-${this.animFrame}`);
        this.setFlipX(false);
        break;
      case "up":
        this.setTexture(`witch-up-${this.animFrame}`);
        this.setFlipX(false);
        break;
      case "left":
        this.setTexture(`witch-side-${this.animFrame}`);
        this.setFlipX(false);
        break;
      case "right":
        this.setTexture(`witch-side-${this.animFrame}`);
        this.setFlipX(true);
        break;
    }
  }
}
