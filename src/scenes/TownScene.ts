import Phaser from "phaser";
import { TILE } from "../data/palette";
import {
  MAP_W,
  MAP_H,
  FOREST_ROWS,
  TOWN_Y_OFFSET,
  Houses,
  Well,
  Trees,
  IngredientSpawns,
  CauldronSpot,
  PlayerStart,
} from "../data/townMap";
import { Villagers } from "../data/villagers";
import { Player } from "../entities/Player";
import { Villager } from "../entities/Villager";
import { IngredientPickup } from "../entities/IngredientPickup";
import { generateVillagerTexture } from "../gfx/VillagerSprites";
import { TREE_TRUNK_TOP, TREE_HEIGHT } from "../gfx/ForestSprites";
import type { GameState } from "../systems/GameState";
import { GAME_STATE_KEY } from "../systems/GameState";
import { JoystickVector } from "../systems/SharedInput";
import { Ingredients } from "../data/ingredients";
import type { SaveData } from "../systems/SaveGame";

interface SolidRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const PLAYER_RADIUS = 6;
const INTERACT_RANGE = 22;

export class TownScene extends Phaser.Scene {
  private gameState!: GameState;
  private player!: Player;
  private keys!: { [key: string]: Phaser.Input.Keyboard.Key };
  private solids: SolidRect[] = [];
  private pickups: IngredientPickup[] = [];
  private villagers: Villager[] = [];
  private cauldronPos = { x: 0, y: 0 };
  private nearestVillager: Villager | null = null;
  private nearCauldron = false;

  constructor() {
    super("Town");
  }

  create(data: { loadSave?: SaveData; showTutorial?: boolean }): void {
    this.gameState = this.registry.get(GAME_STATE_KEY) as GameState;

    for (const v of Villagers) {
      generateVillagerTexture(this, `villager-${v.id}`, v.hairColor, v.clothColor);
    }

    this.buildGround();
    this.buildTrees();
    this.buildHouses();
    this.buildWell();
    this.buildCauldron();
    this.buildVillagers();
    this.buildPickups();

    let startX = PlayerStart.x * TILE;
    let startY = PlayerStart.y * TILE;

    if (data.loadSave) {
      this.gameState.loadSnapshot(data.loadSave.snapshot);
      startX = data.loadSave.player.x;
      startY = data.loadSave.player.y;
      for (const v of this.villagers) {
        const saved = data.loadSave.villagerOrders[v.def.id];
        if (saved !== undefined) v.setOrderIndex(saved);
      }
    }

    this.player = new Player(this, startX, startY);

    const worldW = MAP_W * TILE;
    const worldH = MAP_H * TILE;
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

    this.scene.launch("UI", {
      gameState: this.gameState,
      townScene: this,
      showTutorial: !data.loadSave && !!data.showTutorial,
    });
  }

  /** Gathers everything needed to resume later: inventory/journal, player position, and each villager's order progress. */
  buildSaveData(): Omit<SaveData, "version" | "savedAt"> {
    const villagerOrders: Record<string, number> = {};
    for (const v of this.villagers) villagerOrders[v.def.id] = v.getOrderIndex();
    return {
      snapshot: this.gameState.snapshot(),
      player: { x: this.player.x, y: this.player.y },
      villagerOrders,
    };
  }

  private tileToWorld(tx: number, ty: number): { x: number; y: number } {
    return { x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 };
  }

  private buildGround(): void {
    const cobbleVariants = ["cobble-0", "cobble-1", "cobble-2"];
    const forestVariants = ["forest-floor-0", "forest-floor-1"];
    const plainsVariants = ["plains-0", "plains-1"];
    for (let ty = 0; ty < MAP_H; ty++) {
      for (let tx = 0; tx < MAP_W; tx++) {
        let key: string;
        if (ty < FOREST_ROWS) {
          key = forestVariants[(tx * 5 + ty * 11) % forestVariants.length];
        } else if (ty < TOWN_Y_OFFSET) {
          key = plainsVariants[(tx * 5 + ty * 11) % plainsVariants.length];
        } else {
          const isTownBorder = tx === 0 || tx === MAP_W - 1 || ty === MAP_H - 1;
          key = isTownBorder ? "grass" : cobbleVariants[(tx * 7 + ty * 13) % cobbleVariants.length];
        }
        this.add.image(tx * TILE, ty * TILE, key).setOrigin(0, 0).setDepth(-10000);
      }
    }
  }

  private buildTrees(): void {
    for (const t of Trees) {
      const key = t.variant === "vine" ? (t.x % 2 === 0 ? "tree-vine-0" : "tree-vine-1") : t.x % 2 === 0 ? "tree-plain-0" : "tree-plain-1";
      const baseX = t.x * TILE + TILE / 2;
      const baseY = t.y * TILE + TILE;
      // Anchor near the trunk's base so the tree sits on its tile and Y-sorts against the player correctly.
      const originY = (TREE_HEIGHT - 2) / TREE_HEIGHT;
      this.add.image(baseX, baseY, key).setOrigin(0.5, originY).setDepth(baseY);
      const trunkHalf = 6;
      this.solids.push({
        x1: baseX - trunkHalf,
        y1: baseY - (TREE_HEIGHT - TREE_TRUNK_TOP),
        x2: baseX + trunkHalf,
        y2: baseY,
      });
    }
  }

  private buildHouses(): void {
    for (const h of Houses) {
      // Roof sits two rows above the wall footprint, walls fill the rest, door centered on the bottom row.
      for (let ry = 0; ry < 2; ry++) {
        for (let rx = 0; rx < h.w; rx++) {
          const key = ry === 1 ? "house-roof-edge" : "house-roof";
          this.add
            .image((h.x + rx) * TILE, (h.y - 2 + ry) * TILE, key)
            .setOrigin(0, 0)
            .setDepth((h.y - 2 + ry) * TILE - 1);
        }
      }
      for (let wy = 0; wy < h.h; wy++) {
        for (let wx = 0; wx < h.w; wx++) {
          const isDoor = wy === h.h - 1 && wx === Math.floor(h.w / 2);
          const isWindow = wy === 0 && (wx === 0 || wx === h.w - 1);
          const key = isDoor ? "house-door" : isWindow ? "house-window" : "house-wall";
          this.add
            .image((h.x + wx) * TILE, (h.y + wy) * TILE, key)
            .setOrigin(0, 0)
            .setDepth((h.y + wy) * TILE - 1);
        }
      }
      this.solids.push({
        x1: h.x * TILE,
        y1: (h.y - 2) * TILE,
        x2: (h.x + h.w) * TILE,
        y2: (h.y + h.h) * TILE,
      });
    }
  }

  private buildWell(): void {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        this.add
          .image((Well.x + dx) * TILE, (Well.y + dy) * TILE, "path")
          .setOrigin(0, 0)
          .setDepth(-9000);
      }
    }
    const wp = this.tileToWorld(Well.x, Well.y);
    this.add.image(wp.x, wp.y, "well-top").setDepth(wp.y);
    this.solids.push({ x1: wp.x - 7, y1: wp.y - 7, x2: wp.x + 7, y2: wp.y + 7 });
  }

  private buildCauldron(): void {
    const p = this.tileToWorld(CauldronSpot.x, CauldronSpot.y);
    this.cauldronPos = p;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        this.add
          .image(p.x + dx * TILE - TILE / 2, p.y + dy * TILE - TILE / 2, "path")
          .setOrigin(0, 0)
          .setDepth(-9000);
      }
    }
    this.add.image(p.x, p.y, "cauldron").setOrigin(0.5, 0.85).setDepth(p.y);
    this.solids.push({ x1: p.x - 10, y1: p.y - 10, x2: p.x + 10, y2: p.y + 6 });
  }

  private buildVillagers(): void {
    for (const def of Villagers) {
      const p = this.tileToWorld(def.x, def.y);
      const v = new Villager(this, def, p.x, p.y, `villager-${def.id}`);
      this.villagers.push(v);
    }
  }

  private buildPickups(): void {
    for (const spawn of IngredientSpawns) {
      const p = this.tileToWorld(spawn.x, spawn.y);
      this.pickups.push(new IngredientPickup(this, p.x, p.y, spawn.ingredient));
    }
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
    this.player.x = Phaser.Math.Clamp(this.player.x, TILE, MAP_W * TILE - TILE);
    this.player.y = Phaser.Math.Clamp(this.player.y, TILE, MAP_H * TILE - TILE);
    if (this.collidesWithSolids(this.player.x, this.player.y)) {
      // Try sliding along one axis before fully reverting, so corners don't feel sticky.
      const triedX = this.player.x;
      this.player.x = prevX;
      if (!this.collidesWithSolids(this.player.x, this.player.y)) {
        // reverting x alone resolved it; keep y movement
      } else {
        this.player.x = triedX;
        this.player.y = prevY;
      }
      if (this.collidesWithSolids(this.player.x, this.player.y)) {
        this.player.x = prevX;
        this.player.y = prevY;
      }
    }

    for (const pickup of this.pickups) {
      pickup.update(dt);
      if (pickup.isAvailable() && Phaser.Math.Distance.Between(this.player.x, this.player.y, pickup.x, pickup.y) < 10) {
        pickup.collect();
        this.gameState.addIngredient(pickup.ingredientId, 1);
        this.showFloatText(pickup.x, pickup.y - 12, `+${Ingredients[pickup.ingredientId].name}`, "#ead9b6");
      }
    }

    this.nearestVillager = null;
    let bestDist = INTERACT_RANGE;
    for (const v of this.villagers) {
      v.update(dt);
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, v.x, v.y);
      v.showNameTag(d < INTERACT_RANGE);
      if (d < bestDist) {
        bestDist = d;
        this.nearestVillager = v;
      }
    }

    this.nearCauldron =
      Phaser.Math.Distance.Between(this.player.x, this.player.y, this.cauldronPos.x, this.cauldronPos.y) < INTERACT_RANGE;

    if (Phaser.Input.Keyboard.JustDown(this.keys.interact)) {
      this.triggerInteract();
    }
  }

  private showFloatText(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, { fontFamily: "monospace", fontSize: "8px", color })
      .setOrigin(0.5, 1)
      .setDepth(999999);
    this.tweens.add({ targets: t, y: y - 14, alpha: 0, duration: 700, onComplete: () => t.destroy() });
  }

  /** Called by the joystick UI's interact button as well as the E key. */
  triggerInteract(): void {
    if (this.nearCauldron) {
      this.scene.get("UI").events.emit("open-cauldron");
      return;
    }
    if (this.nearestVillager) {
      this.attemptDelivery(this.nearestVillager);
    }
  }

  getInteractionHint(): string | null {
    if (this.nearCauldron) return "Brew at the cauldron";
    if (this.nearestVillager) return `Talk to ${this.nearestVillager.def.name}`;
    return null;
  }

  private attemptDelivery(villager: Villager): void {
    const order = villager.currentOrder();
    if (this.gameState.getPotionCount(order) > 0) {
      this.gameState.deliverPotion(order);
      villager.playDeliveredFx();
      villager.advanceOrder();
      this.scene.get("UI").events.emit("order-delivered", villager.def.name);
    } else {
      villager.playRejectedFx();
    }
  }
}
