import Phaser from "phaser";
import { Palette } from "../data/palette";
import type { GameState } from "../systems/GameState";

type StepId = "move" | "collect" | "enterHouse" | "mix" | "deliver";

interface Step {
  id: StepId;
  message: string;
}

const STEPS: Step[] = [
  { id: "move", message: "Try walking around - WASD / arrow keys, or the joystick (bottom-left) on touch." },
  { id: "collect", message: "Walk right over an ingredient to pick it up. No button needed." },
  { id: "enterHouse", message: "Find your cottage west of town and step through the door." },
  { id: "mix", message: "At the cauldron, choose up to three ingredients and hit Mix!" },
  { id: "deliver", message: "Brew what a villager's asked for, then walk up and interact to deliver it." },
];

const MOVE_DISTANCE_GOAL = 40;
/** A single frame's delta larger than this is a scene-transition teleport, not real walking - ignore it. */
const TELEPORT_GUARD = 60;

/**
 * A persistent, non-blocking on-screen guide that watches what the player actually
 * does (rather than a popup the player reads through) and advances step by step as
 * real actions happen. Always skippable.
 */
export class TutorialGuide {
  private container: Phaser.GameObjects.Container;
  private messageText: Phaser.GameObjects.Text;
  private progressText: Phaser.GameObjects.Text;
  private active = false;
  /** True once every step has been completed - stops indexing into STEPS while the "all set" message lingers. */
  private allStepsDone = false;
  private stepIndex = 0;
  private lastPlayerPos: { x: number; y: number } | null = null;
  private movedDistance = 0;

  constructor(private scene: Phaser.Scene) {
    const w = Math.min(360, scene.scale.width - 24);
    this.container = scene.add.container(scene.scale.width / 2, 84).setScrollFactor(0).setDepth(15000);

    const bg = scene.add.graphics();
    bg.fillStyle(Palette.parchment, 0.96);
    bg.fillRoundedRect(-w / 2, -26, w, 52, 10);
    bg.lineStyle(2, Palette.gold, 1);
    bg.strokeRoundedRect(-w / 2, -26, w, 52, 10);
    this.container.add(bg);

    this.messageText = scene.add
      .text(-w / 2 + 12, -18, "", {
        fontFamily: "monospace",
        fontSize: "10.5px",
        color: `#${Palette.ink.toString(16).padStart(6, "0")}`,
        wordWrap: { width: w - 60 },
        lineSpacing: 3,
      })
      .setOrigin(0, 0);
    this.container.add(this.messageText);

    this.progressText = scene.add
      .text(-w / 2 + 12, 16, "", {
        fontFamily: "monospace",
        fontSize: "8.5px",
        color: `#${Palette.parchmentDark.toString(16).padStart(6, "0")}`,
      })
      .setOrigin(0, 0);
    this.container.add(this.progressText);

    const skip = scene.add
      .text(w / 2 - 10, -18, "Skip ✕", {
        fontFamily: "monospace",
        fontSize: "9.5px",
        color: `#${Palette.danger.toString(16).padStart(6, "0")}`,
      })
      .setOrigin(1, 0)
      .setInteractive({ useHandCursor: true });
    skip.on("pointerup", () => this.finish());
    this.container.add(skip);

    this.container.setVisible(false);
  }

  start(): void {
    this.active = true;
    this.allStepsDone = false;
    this.stepIndex = 0;
    this.movedDistance = 0;
    this.lastPlayerPos = null;
    this.container.setVisible(true);
    this.render();
  }

  private render(): void {
    const step = STEPS[this.stepIndex];
    this.messageText.setText(step.message);
    this.progressText.setText(`Step ${this.stepIndex + 1} of ${STEPS.length}`);
  }

  private advanceIfCurrent(id: StepId): void {
    if (!this.active || this.allStepsDone || STEPS[this.stepIndex].id !== id) return;
    this.stepIndex += 1;
    if (this.stepIndex >= STEPS.length) {
      this.finishWithThanks();
    } else {
      this.render();
    }
  }

  private finishWithThanks(): void {
    this.allStepsDone = true;
    this.messageText.setText("You're all set! Have fun brewing.");
    this.progressText.setText("");
    this.scene.time.delayedCall(2600, () => this.finish());
  }

  private finish(): void {
    this.active = false;
    this.container.setVisible(false);
  }

  /** Call every frame with the active world scene's player position. */
  tick(playerPos: { x: number; y: number }): void {
    if (!this.active || this.allStepsDone || STEPS[this.stepIndex].id !== "move") return;
    if (this.lastPlayerPos) {
      const dist = Phaser.Math.Distance.Between(this.lastPlayerPos.x, this.lastPlayerPos.y, playerPos.x, playerPos.y);
      if (dist < TELEPORT_GUARD) this.movedDistance += dist;
    }
    this.lastPlayerPos = { x: playerPos.x, y: playerPos.y };
    if (this.movedDistance >= MOVE_DISTANCE_GOAL) this.advanceIfCurrent("move");
  }

  onInventoryChanged(gameState: GameState): void {
    if (gameState.getAllIngredientCounts().length > 0) this.advanceIfCurrent("collect");
  }

  onEnteredHouse(): void {
    this.advanceIfCurrent("enterHouse");
  }

  onMixAttempt(): void {
    this.advanceIfCurrent("mix");
  }

  onDelivered(): void {
    this.advanceIfCurrent("deliver");
  }
}
