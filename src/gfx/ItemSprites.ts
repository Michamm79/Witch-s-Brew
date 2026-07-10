import Phaser from "phaser";
import { row, buildGridTexture } from "./PixelGrid";
import { Palette } from "../data/palette";
import { IngredientList, type IngredientDef } from "../data/ingredients";
import { PotionList, type PotionDef } from "../data/potions";

const ICON = 14;

type Shape = "round" | "long" | "angular" | "cluster";

const shapeByIngredient: Record<string, Shape> = {
  moonpetal: "round",
  honeycomb: "cluster",
  frostberry: "round",
  nightshade: "round",
  dewroot: "long",
  batwing: "long",
  ravenfeather: "long",
  riverkelp: "long",
  firecap: "angular",
  emberdust: "angular",
};

function roundGrid(): string[] {
  const g: string[] = [];
  g.push(row(ICON, [[5, 8, "c"]]));
  g.push(row(ICON, [[3, 10, "c"]]));
  g.push(row(ICON, [[2, 11, "c"]]));
  g.push(row(ICON, [[1, 4, "c"], [5, 6, "h"], [7, 11, "c"]]));
  g.push(row(ICON, [[1, 12, "c"]]));
  g.push(row(ICON, [[0, 12, "c"]]));
  g.push(row(ICON, [[0, 12, "c"]]));
  g.push(row(ICON, [[0, 12, "c"]]));
  g.push(row(ICON, [[0, 13, "d"]]));
  g.push(row(ICON, [[1, 12, "d"]]));
  g.push(row(ICON, [[2, 11, "d"]]));
  g.push(row(ICON, [[3, 10, "d"]]));
  g.push(row(ICON, [[5, 8, "d"]]));
  g.push(row(ICON, []));
  return g;
}

function longGrid(): string[] {
  const g: string[] = [];
  g.push(row(ICON, [[8, 10, "c"]]));
  g.push(row(ICON, [[7, 10, "c"]]));
  g.push(row(ICON, [[6, 9, "c"], [10, 10, "h"]]));
  g.push(row(ICON, [[5, 9, "c"]]));
  g.push(row(ICON, [[4, 8, "c"]]));
  g.push(row(ICON, [[4, 8, "c"]]));
  g.push(row(ICON, [[3, 7, "d"]]));
  g.push(row(ICON, [[3, 7, "d"]]));
  g.push(row(ICON, [[2, 6, "d"]]));
  g.push(row(ICON, [[2, 6, "d"]]));
  g.push(row(ICON, [[1, 5, "d"]]));
  g.push(row(ICON, [[1, 4, "d"]]));
  g.push(row(ICON, []));
  g.push(row(ICON, []));
  return g;
}

function angularGrid(): string[] {
  const g: string[] = [];
  g.push(row(ICON, [[6, 7, "c"]]));
  g.push(row(ICON, [[4, 9, "c"]]));
  g.push(row(ICON, [[3, 10, "c"]]));
  g.push(row(ICON, [[2, 11, "c"], [5, 6, "h"]]));
  g.push(row(ICON, [[1, 12, "c"]]));
  g.push(row(ICON, [[1, 12, "d"]]));
  g.push(row(ICON, [[5, 8, "e"]]));
  g.push(row(ICON, [[5, 8, "e"]]));
  g.push(row(ICON, [[5, 8, "e"]]));
  g.push(row(ICON, [[5, 8, "e"]]));
  g.push(row(ICON, []));
  g.push(row(ICON, []));
  g.push(row(ICON, []));
  g.push(row(ICON, []));
  return g;
}

function clusterGrid(): string[] {
  const g: string[] = [];
  g.push(row(ICON, [[2, 4, "c"], [6, 8, "c"], [10, 12, "c"]]));
  g.push(row(ICON, [[1, 5, "c"], [6, 8, "c"], [9, 13, "c"]]));
  g.push(row(ICON, [[1, 5, "d"], [6, 8, "h"], [9, 13, "d"]]));
  g.push(row(ICON, [[3, 10, "c"]]));
  g.push(row(ICON, [[2, 4, "c"], [6, 8, "c"], [10, 12, "c"]]));
  g.push(row(ICON, [[1, 5, "c"], [6, 8, "c"], [9, 13, "c"]]));
  g.push(row(ICON, [[1, 5, "d"], [6, 8, "h"], [9, 13, "d"]]));
  g.push(row(ICON, [[3, 10, "d"]]));
  g.push(row(ICON, []));
  g.push(row(ICON, []));
  g.push(row(ICON, []));
  g.push(row(ICON, []));
  g.push(row(ICON, []));
  g.push(row(ICON, []));
  return g;
}

const shapeGrids: Record<Shape, string[]> = {
  round: roundGrid(),
  long: longGrid(),
  angular: angularGrid(),
  cluster: clusterGrid(),
};

export function ingredientTextureKey(id: string): string {
  return `ingredient-${id}`;
}

export function generateIngredientTextures(scene: Phaser.Scene): void {
  for (const ing of IngredientList as IngredientDef[]) {
    const shape = shapeByIngredient[ing.id] ?? "round";
    const grid = shapeGrids[shape];
    buildGridTexture(scene, ingredientTextureKey(ing.id), grid, {
      c: ing.color,
      d: ing.accent,
      h: 0xffffff,
      e: Phaser.Display.Color.ValueToColor(ing.color).lighten(20).color,
    });
  }
}

const BOTTLE_W = 12;

function bottleGrid(): string[] {
  const g: string[] = [];
  g.push(row(BOTTLE_W, [[5, 6, "k"]]));
  g.push(row(BOTTLE_W, [[5, 6, "k"]]));
  g.push(row(BOTTLE_W, [[4, 7, "g"]]));
  g.push(row(BOTTLE_W, [[4, 7, "g"]]));
  g.push(row(BOTTLE_W, [[3, 8, "g"]]));
  g.push(row(BOTTLE_W, [[2, 9, "l"]]));
  g.push(row(BOTTLE_W, [[1, 10, "l"]]));
  g.push(row(BOTTLE_W, [[1, 10, "l"]]));
  g.push(row(BOTTLE_W, [[1, 10, "l"]]));
  g.push(row(BOTTLE_W, [[1, 10, "l"]]));
  g.push(row(BOTTLE_W, [[1, 10, "l"]]));
  g.push(row(BOTTLE_W, [[1, 3, "g"], [4, 4, "h"], [5, 10, "l"]]));
  g.push(row(BOTTLE_W, [[1, 10, "l"]]));
  g.push(row(BOTTLE_W, [[1, 10, "d"]]));
  g.push(row(BOTTLE_W, [[2, 9, "d"]]));
  g.push(row(BOTTLE_W, []));
  return g;
}

const bottleShape = bottleGrid();

export function potionTextureKey(id: string): string {
  return `potion-${id}`;
}

export function generatePotionTextures(scene: Phaser.Scene): void {
  for (const potion of PotionList as PotionDef[]) {
    buildGridTexture(scene, potionTextureKey(potion.id), bottleShape, {
      k: Palette.houseDoor,
      g: 0xcfe8ea,
      l: potion.color,
      d: potion.accent,
      h: 0xffffff,
    });
  }
  // A neutral empty/unknown bottle for hint UI
  buildGridTexture(scene, "potion-unknown", bottleShape, {
    k: Palette.houseDoor,
    g: 0xcfe8ea,
    l: 0x555068,
    d: 0x3a3648,
    h: 0xffffff,
  });
}

export function generateCauldronTexture(scene: Phaser.Scene): void {
  const W = 24;
  const g: string[] = [];
  g.push(row(W, [[8, 15, "b"]]));
  g.push(row(W, [[6, 17, "b"]]));
  g.push(row(W, [[5, 18, "b"]]));
  g.push(row(W, [[4, 19, "i"]]));
  g.push(row(W, [[3, 20, "i"]]));
  g.push(row(W, [[3, 20, "i"]]));
  g.push(row(W, [[2, 21, "i"]]));
  g.push(row(W, [[2, 21, "i"]]));
  g.push(row(W, [[2, 21, "i"]]));
  g.push(row(W, [[3, 20, "i"]]));
  g.push(row(W, [[3, 20, "s"]]));
  g.push(row(W, [[5, 8, "s"], [16, 19, "s"]]));
  g.push(row(W, [[4, 6, "s"], [17, 19, "s"]]));
  buildGridTexture(scene, "cauldron", g, {
    b: Palette.hatBand,
    i: 0x2a2733,
    s: 0x151319,
  });
}

export function generateFxTextures(scene: Phaser.Scene): void {
  buildGridTexture(scene, "fx-spark", [
    row(6, [[2, 3, "a"]]),
    row(6, [[1, 4, "b"]]),
    row(6, [[0, 5, "c"]]),
    row(6, [[0, 5, "c"]]),
    row(6, [[1, 4, "b"]]),
    row(6, [[2, 3, "a"]]),
  ], { a: Palette.explosionCore, b: Palette.explosionMid, c: Palette.explosionEdge });

  buildGridTexture(scene, "fx-smoke", [
    row(8, [[2, 5, "s"]]),
    row(8, [[1, 6, "s"]]),
    row(8, [[0, 7, "s"]]),
    row(8, [[0, 7, "s"]]),
    row(8, [[1, 6, "s"]]),
    row(8, [[2, 5, "s"]]),
  ], { s: Palette.smoke });

  buildGridTexture(scene, "fx-sparkle", [
    row(8, [[3, 4, "g"]]),
    row(8, [[3, 4, "g"]]),
    row(8, [[0, 7, "g"]]),
    row(8, [[0, 7, "g"]]),
    row(8, [[3, 4, "g"]]),
    row(8, [[3, 4, "g"]]),
  ], { g: Palette.gold });
}
