import Phaser from "phaser";
import type { GameState } from "../systems/GameState";
import { saveGame } from "../systems/SaveGame";
import { Joystick } from "../ui/Joystick";
import { JournalPanel } from "../ui/JournalPanel";
import { InventoryPanel } from "../ui/InventoryPanel";
import { CauldronPanel } from "../ui/CauldronPanel";
import { TutorialGuide } from "../ui/TutorialGuide";
import { Palette } from "../data/palette";
import type { WorldScene } from "./WorldScene";

export class UIScene extends Phaser.Scene {
  private gameState!: GameState;
  private worldScene!: WorldScene;
  private journalPanel!: JournalPanel;
  private inventoryPanel!: InventoryPanel;
  private cauldronPanel!: CauldronPanel;
  private tutorialGuide!: TutorialGuide;
  private hintText!: Phaser.GameObjects.Text;
  private interactBtnBg!: Phaser.GameObjects.Arc;
  private toastContainer!: Phaser.GameObjects.Container;
  private interactZoneParts: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super("UI");
  }

  create(data: { gameState: GameState; worldScene: WorldScene; showTutorial?: boolean }): void {
    this.gameState = data.gameState;
    this.worldScene = data.worldScene;

    new Joystick(this, 60, this.scale.height - 90);

    this.buildHudButtons();
    this.buildInteractButton();
    this.buildHintText();
    this.toastContainer = this.add.container(this.scale.width / 2, 40).setScrollFactor(0).setDepth(30000);

    this.journalPanel = new JournalPanel(this, this.gameState);
    this.inventoryPanel = new InventoryPanel(this, this.gameState);
    this.cauldronPanel = new CauldronPanel(this, this.gameState);
    this.tutorialGuide = new TutorialGuide(this);

    this.events.on("open-cauldron", () => this.cauldronPanel.open());
    this.events.on("entered-house", () => this.tutorialGuide.onEnteredHouse());
    this.gameState.on("inventory-changed", () => this.tutorialGuide.onInventoryChanged(this.gameState));
    this.gameState.on("mix-success", (info: { potion: string; isNewDiscovery: boolean }) => {
      if (info.isNewDiscovery) this.showToast("New recipe added to your journal!");
      this.tutorialGuide.onMixAttempt();
    });
    this.gameState.on("mix-failed", () => this.tutorialGuide.onMixAttempt());
    this.gameState.on("mix-blocked", () => this.tutorialGuide.onMixAttempt());
    this.events.on("order-delivered", (name: string) => {
      this.showToast(`${name} is delighted with your potion!`);
      this.tutorialGuide.onDelivered();
    });

    if (data.showTutorial) this.tutorialGuide.start();
  }

  /** Called by whichever world scene (Town or House) just became active, without tearing this HUD scene down. */
  bindWorldScene(scene: WorldScene): void {
    this.worldScene = scene;
  }

  /** The world scene calls this on create() so the tutorial guide can react to reaching the house. */
  notifyEnteredHouse(): void {
    this.events.emit("entered-house");
  }

  private buildHudButtons(): void {
    const startX = this.scale.width - 30;
    const y = 30;
    const spacing = 44;

    const saveBtn = this.add.image(startX - spacing * 2, y, "icon-save").setScrollFactor(0).setInteractive({ useHandCursor: true }).setScale(1.6);
    saveBtn.on("pointerup", () => {
      const ok = saveGame(this.worldScene.buildSaveData());
      this.showToast(ok ? "Game saved!" : "Couldn't save - storage unavailable here.");
    });

    const journalBtn = this.add.image(startX - spacing, y, "icon-journal").setScrollFactor(0).setInteractive({ useHandCursor: true }).setScale(1.6);
    journalBtn.on("pointerup", () => this.journalPanel.open());

    const inventoryBtn = this.add.image(startX, y, "icon-inventory").setScrollFactor(0).setInteractive({ useHandCursor: true }).setScale(1.6);
    inventoryBtn.on("pointerup", () => this.inventoryPanel.open());

    this.add
      .circle(startX - spacing * 2, y, 20, 0x000000, 0.15)
      .setScrollFactor(0)
      .setDepth(saveBtn.depth - 1);
    this.add
      .circle(startX - spacing, y, 20, 0x000000, 0.15)
      .setScrollFactor(0)
      .setDepth(journalBtn.depth - 1);
    this.add
      .circle(startX, y, 20, 0x000000, 0.15)
      .setScrollFactor(0)
      .setDepth(inventoryBtn.depth - 1);
  }

  private buildInteractButton(): void {
    const x = this.scale.width - 46;
    const y = this.scale.height - 90;
    this.interactBtnBg = this.add.circle(x, y, 30, Palette.gold, 0.9).setScrollFactor(0).setDepth(10000);
    const icon = this.add.image(x, y, "icon-cauldron").setScrollFactor(0).setDepth(10001).setScale(1.4);
    const zone = this.add.zone(x, y, 70, 70).setScrollFactor(0).setInteractive({ useHandCursor: true }).setDepth(10002);
    zone.on("pointerup", () => this.worldScene.triggerInteract());
    this.interactBtnBg.setVisible(false);
    icon.setVisible(false);
    zone.setVisible(false);
    this.interactZoneParts = [this.interactBtnBg, icon, zone];
  }

  private buildHintText(): void {
    this.hintText = this.add
      .text(this.scale.width / 2, this.scale.height - 130, "", {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#ffffff",
        backgroundColor: "#2a2030cc",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setScrollFactor(0)
      .setDepth(10000);
  }

  private showToast(message: string): void {
    const t = this.add
      .text(0, 0, message, {
        fontFamily: "Georgia, serif",
        fontSize: "13px",
        color: "#ead9b6",
        backgroundColor: "#2a2030e6",
        padding: { x: 10, y: 6 },
        align: "center",
      })
      .setOrigin(0.5, 0);
    this.toastContainer.add(t);
    this.tweens.add({
      targets: t,
      y: t.y + 30,
      alpha: 0,
      duration: 2200,
      delay: 800,
      onComplete: () => t.destroy(),
    });
  }

  update(): void {
    this.tutorialGuide.tick(this.worldScene.getPlayerPosition());
    const hint = this.worldScene.getInteractionHint();
    this.hintText.setText(hint ?? "");
    this.hintText.setVisible(!!hint);
    const showInteract = !!hint;
    for (const part of this.interactZoneParts) {
      (part as Phaser.GameObjects.Arc | Phaser.GameObjects.Image | Phaser.GameObjects.Zone).setVisible(showInteract);
    }
  }
}
