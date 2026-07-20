import Phaser from "phaser";
import { TILE } from "../data/palette";
import {
  ROOM_W,
  ROOM_H,
  InteriorDoor,
  InteriorCauldron,
  InteriorDesk,
  InteriorHearth,
  InteriorShelf,
  InteriorRug,
  InteriorWindow,
  ShelfPotions,
  ShelfIngredients,
} from "../data/houseInterior";
import { WitchHouseDoor } from "../data/townMap";
import { Player } from "../entities/Player";
import { potionTextureKey, ingredientTextureKey } from "../gfx/ItemSprites";
import type { GameState } from "../systems/GameState";
import { GAME_STATE_KEY } from "../systems/GameState";
import { JoystickVector } from "../systems/SharedInput";
import type { SaveData } from "../systems/SaveGame";
import type { WorldScene } from "./WorldScene";
import type { UIScene } from "./UIScene";

interface SolidRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const PLAYER_RADIUS = 6;
const INTERACT_RANGE = 22;

export class HouseScene extends Phaser.Scene implements WorldScene {
  private gameState!: GameState;
  private player!: Player;
  private keys!: { [key: string]: Phaser.Input.Keyboard.Key };
  private solids: SolidRect[] = [];
  private cauldronPos = { x: 0, y: 0 };
  private doorPos = { x: 0, y: 0 };
  private nearCauldron = false;
  private nearDoor = false;

  constructor() {
    super("House");
  }

  create(data: { spawnAt?: { x: number; y: number }; loadSave?: SaveData }): void {
    this.gameState = this.registry.get(GAME_STATE_KEY) as GameState;
    this.solids = [];

    this.buildRoom();

    let startX = InteriorDoor.x * TILE + TILE / 2;
    let startY = (InteriorDoor.y - 1) * TILE + TILE / 2;
    if (data.loadSave) {
      this.gameState.loadSnapshot(data.loadSave.snapshot);
      startX = data.loadSave.player.x;
      startY = data.loadSave.player.y;
    } else if (data.spawnAt) {
      startX = data.spawnAt.x;
      startY = data.spawnAt.y;
    }

    this.player = new Player(this, startX, startY);

    const worldW = ROOM_W * TILE;
    const worldH = ROOM_H * TILE;
    this.cameras.main.setBounds(0, 0, worldW, worldH);
    this.cameras.main.setZoom(3);
    this.cameras.main.startFollow(this.player, true, 0.15, 0.15);
    this.cameras.main.roundPixels = true;

    const kb = this.input.keyboard!;
    this.keys = {
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      arrowUp: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      arrowDown: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      arrowLeft: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      arrowRight: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      interact: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
    };

    if (this.scene.isActive("UI")) {
      (this.scene.get("UI") as UIScene).bindWorldScene(this);
    } else {
      this.scene.launch("UI", { gameState: this.gameState, worldScene: this, showTutorial: false });
    }
    (this.scene.get("UI") as UIScene).notifyEnteredHouse();
  }

  private tileToWorld(tx: number, ty: number): { x: number; y: number } {
    return { x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 };
  }

  private buildRoom(): void {
    for (let ty = 0; ty < ROOM_H; ty++) {
      for (let tx = 0; tx < ROOM_W; tx++) {
        const isWall = ty === 0 || tx === 0 || tx === ROOM_W - 1 || (ty === ROOM_H - 1 && (tx < InteriorDoor.x - 1 || tx > InteriorDoor.x + 1));
        let key = "interior-floor";
        if (isWall) key = tx === InteriorWindow.x && ty === InteriorWindow.y ? "interior-wall-window" : "interior-wall";
        this.add.image(tx * TILE, ty * TILE, key).setOrigin(0, 0).setDepth(-10000);
        if (isWall) {
          this.solids.push({ x1: tx * TILE, y1: ty * TILE, x2: (tx + 1) * TILE, y2: (ty + 1) * TILE });
        }
      }
    }

    // Rug (decorative, walkable)
    const rugP = this.tileToWorld(InteriorRug.x, InteriorRug.y);
    this.add.image(rugP.x, rugP.y, "rug").setDepth(-9000);

    // Desk
    const deskP = this.tileToWorld(InteriorDesk.x, InteriorDesk.y);
    this.add.image(deskP.x, deskP.y, "furniture-desk").setOrigin(0.5, 0.9).setDepth(deskP.y);
    this.solids.push({ x1: deskP.x - 18, y1: deskP.y - 6, x2: deskP.x + 18, y2: deskP.y + 8 });

    // Hearth
    const hearthP = this.tileToWorld(InteriorHearth.x, InteriorHearth.y);
    this.add.image(hearthP.x, hearthP.y, "furniture-hearth").setOrigin(0.5, 0.92).setDepth(hearthP.y);
    this.solids.push({ x1: hearthP.x - 16, y1: hearthP.y - 10, x2: hearthP.x + 16, y2: hearthP.y + 6 });

    // Shelf with decorative potions/ingredients
    const shelfP = this.tileToWorld(InteriorShelf.x, InteriorShelf.y);
    this.add.image(shelfP.x, shelfP.y, "furniture-shelf").setOrigin(0.5, 0.3).setDepth(shelfP.y - 20);
    for (const p of ShelfPotions) {
      this.add.image(shelfP.x + p.dx, shelfP.y - 2, potionTextureKey(p.potion)).setScale(1.3).setDepth(shelfP.y - 10);
    }
    for (const ing of ShelfIngredients) {
      this.add.image(shelfP.x + ing.dx, shelfP.y + 14, ingredientTextureKey(ing.ingredient)).setScale(1.2).setDepth(shelfP.y - 5);
    }
    this.solids.push({ x1: shelfP.x - 22, y1: shelfP.y - 4, x2: shelfP.x + 22, y2: shelfP.y + 6 });

    // Cauldron - the actual mixing station
    const cp = this.tileToWorld(InteriorCauldron.x, InteriorCauldron.y);
    this.cauldronPos = cp;
    this.add.image(cp.x, cp.y, "cauldron").setOrigin(0.5, 0.85).setDepth(cp.y);
    this.solids.push({ x1: cp.x - 10, y1: cp.y - 10, x2: cp.x + 10, y2: cp.y + 6 });

    // Door back outside
    const dp = this.tileToWorld(InteriorDoor.x, InteriorDoor.y);
    this.doorPos = dp;
  }

  private collidesWithSolids(x: number, y: number): boolean {
    for (const r of this.solids) {
      if (x > r.x1 - PLAYER_RADIUS && x < r.x2 + PLAYER_RADIUS && y > r.y1 - PLAYER_RADIUS && y < r.y2 + PLAYER_RADIUS) {
        return true;
      }
    }
    return false;
  }

  private readInput(): { dx: number; dy: number } {
    let dx = 0;
    let dy = 0;
    if (this.keys.left.isDown || this.keys.arrowLeft.isDown) dx -= 1;
    if (this.keys.right.isDown || this.keys.arrowRight.isDown) dx += 1;
    if (this.keys.up.isDown || this.keys.arrowUp.isDown) dy -= 1;
    if (this.keys.down.isDown || this.keys.arrowDown.isDown) dy += 1;
    if (dx === 0 && dy === 0) {
      dx = JoystickVector.x;
      dy = JoystickVector.y;
    }
    return { dx, dy };
  }

  update(_time: number, deltaMs: number): void {
    const dt = deltaMs / 1000;
    const { dx, dy } = this.readInput();

    const prevX = this.player.x;
    const prevY = this.player.y;
    this.player.update(dt, dx, dy);
    this.player.x = Phaser.Math.Clamp(this.player.x, TILE, ROOM_W * TILE - TILE);
    this.player.y = Phaser.Math.Clamp(this.player.y, TILE, ROOM_H * TILE - TILE);
    if (this.collidesWithSolids(this.player.x, this.player.y)) {
      const triedX = this.player.x;
      this.player.x = prevX;
      if (this.collidesWithSolids(this.player.x, this.player.y)) {
        this.player.x = triedX;
        this.player.y = prevY;
      }
      if (this.collidesWithSolids(this.player.x, this.player.y)) {
        this.player.x = prevX;
        this.player.y = prevY;
      }
    }

    this.nearCauldron = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.cauldronPos.x, this.cauldronPos.y) < INTERACT_RANGE;
    this.nearDoor = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.doorPos.x, this.doorPos.y) < INTERACT_RANGE;

    if (Phaser.Input.Keyboard.JustDown(this.keys.interact)) {
      this.triggerInteract();
    }
  }

  triggerInteract(): void {
    if (this.nearCauldron) {
      this.scene.get("UI").events.emit("open-cauldron");
      return;
    }
    if (this.nearDoor) {
      this.exitHouse();
    }
  }

  getInteractionHint(): string | null {
    if (this.nearCauldron) return "Brew at the cauldron";
    if (this.nearDoor) return "Step outside";
    return null;
  }

  private exitHouse(): void {
    this.scene.stop("House");
    this.scene.start("Town", {
      spawnAt: { x: WitchHouseDoor.x * TILE + TILE / 2, y: (WitchHouseDoor.y + 1) * TILE + TILE / 2 },
    });
  }

  buildSaveData(): Omit<SaveData, "version" | "savedAt"> {
    return {
      snapshot: this.gameState.snapshot(),
      player: { x: this.player.x, y: this.player.y },
      scene: "House",
    };
  }

  getPlayerPosition(): { x: number; y: number } {
    return { x: this.player.x, y: this.player.y };
  }
}
