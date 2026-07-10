import Phaser from "phaser";
import { JoystickVector } from "../systems/SharedInput";

const BASE_RADIUS = 34;
const THUMB_RADIUS = 16;

/** A simple on-screen touch joystick, fixed to the bottom-left of the HUD camera. */
export class Joystick {
  private base: Phaser.GameObjects.Arc;
  private thumb: Phaser.GameObjects.Arc;
  private pointerId: number | null = null;
  private originX: number;
  private originY: number;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.originX = x;
    this.originY = y;
    this.base = scene.add.circle(x, y, BASE_RADIUS, 0x2a2030, 0.35).setScrollFactor(0).setDepth(10000);
    this.base.setStrokeStyle(2, 0xead9b6, 0.6);
    this.thumb = scene.add.circle(x, y, THUMB_RADIUS, 0xead9b6, 0.85).setScrollFactor(0).setDepth(10001);

    const hitZone = scene.add
      .zone(x, y, BASE_RADIUS * 3, BASE_RADIUS * 3)
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setInteractive();

    hitZone.on("pointerdown", (p: Phaser.Input.Pointer) => {
      this.pointerId = p.id;
      this.handleMove(p);
    });
    scene.input.on("pointermove", (p: Phaser.Input.Pointer) => {
      if (p.id === this.pointerId) this.handleMove(p);
    });
    scene.input.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (p.id === this.pointerId) this.reset();
    });
    scene.input.on("pointerupoutside", (p: Phaser.Input.Pointer) => {
      if (p.id === this.pointerId) this.reset();
    });
  }

  private handleMove(p: Phaser.Input.Pointer): void {
    const dx = p.x - this.originX;
    const dy = p.y - this.originY;
    const dist = Math.min(BASE_RADIUS, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx);
    const tx = this.originX + Math.cos(angle) * dist;
    const ty = this.originY + Math.sin(angle) * dist;
    this.thumb.setPosition(tx, ty);
    JoystickVector.x = dist > 6 ? Math.cos(angle) : 0;
    JoystickVector.y = dist > 6 ? Math.sin(angle) : 0;
  }

  private reset(): void {
    this.pointerId = null;
    this.thumb.setPosition(this.originX, this.originY);
    JoystickVector.x = 0;
    JoystickVector.y = 0;
  }
}
