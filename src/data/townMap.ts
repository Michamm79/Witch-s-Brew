import type { IngredientId } from "./ingredients";

export const MAP_W = 30;
export const MAP_H = 20;

export interface HouseDef {
  x: number; // top-left tile x
  y: number; // top-left tile y
  w: number;
  h: number;
}

export const Houses: HouseDef[] = [
  { x: 6, y: 3, w: 4, h: 3 },
  { x: 16, y: 6, w: 4, h: 3 },
  { x: 10, y: 11, w: 4, h: 3 },
  { x: 20, y: 2, w: 4, h: 3 },
];

export const Well = { x: 15, y: 10 };

export interface IngredientSpawnDef {
  x: number;
  y: number;
  ingredient: IngredientId;
}

export const IngredientSpawns: IngredientSpawnDef[] = [
  { x: 4, y: 8, ingredient: "dewroot" },
  { x: 9, y: 9, ingredient: "firecap" },
  { x: 13, y: 7, ingredient: "moonpetal" },
  { x: 19, y: 4, ingredient: "frostberry" },
  { x: 24, y: 8, ingredient: "batwing" },
  { x: 21, y: 11, ingredient: "honeycomb" },
  { x: 16, y: 13, ingredient: "nightshade" },
  { x: 6, y: 15, ingredient: "riverkelp" },
  { x: 11, y: 17, ingredient: "emberdust" },
  { x: 23, y: 15, ingredient: "ravenfeather" },
  { x: 3, y: 12, ingredient: "moonpetal" },
  { x: 27, y: 6, ingredient: "firecap" },
  { x: 14, y: 17, ingredient: "dewroot" },
  { x: 26, y: 17, ingredient: "honeycomb" },
];

/** The witch's own cottage + cauldron sits here, away from the villager houses. */
export const CauldronSpot = { x: 26, y: 3 };

export const PlayerStart = { x: 15, y: 15 };
