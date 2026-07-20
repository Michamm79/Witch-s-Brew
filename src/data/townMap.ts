import type { IngredientId } from "./ingredients";

export const MAP_W = 30;

/** Northern strip: dense forest the player can wander into for the woodland ingredients. */
export const FOREST_ROWS = 10;
/** A grassy field strip between the forest and the town walls. */
export const PLAINS_ROWS = 3;
/** Everything below this row is the original town layout, shifted down to make room up north. */
export const TOWN_Y_OFFSET = FOREST_ROWS + PLAINS_ROWS;

export const MAP_H = TOWN_Y_OFFSET + 20;

export interface HouseDef {
  x: number; // top-left tile x
  y: number; // top-left tile y
  w: number;
  h: number;
}

export const Houses: HouseDef[] = [
  { x: 6, y: 3 + TOWN_Y_OFFSET, w: 4, h: 3 },
  { x: 16, y: 6 + TOWN_Y_OFFSET, w: 4, h: 3 },
  { x: 10, y: 11 + TOWN_Y_OFFSET, w: 4, h: 3 },
  { x: 20, y: 2 + TOWN_Y_OFFSET, w: 4, h: 3 },
];

/** The witch's own cottage, west of the town proper and ringed with a little garden of trees. */
export const WitchHouse: HouseDef = { x: 1, y: 2 + TOWN_Y_OFFSET, w: 5, h: 4 };
export const WitchHouseDoor = {
  x: WitchHouse.x + Math.floor(WitchHouse.w / 2),
  y: WitchHouse.y + WitchHouse.h,
};

export const Well = { x: 15, y: 10 + TOWN_Y_OFFSET };

export interface TreeDef {
  x: number;
  y: number;
  variant: "plain" | "vine";
}

/** Base tile doubles as each tree's collision footprint - one cluster in the forest strip, one ringing the witch's cottage. */
export const Trees: TreeDef[] = [
  { x: 3, y: 1, variant: "plain" },
  { x: 7, y: 2, variant: "vine" },
  { x: 12, y: 1, variant: "plain" },
  { x: 17, y: 2, variant: "plain" },
  { x: 22, y: 1, variant: "vine" },
  { x: 26, y: 2, variant: "plain" },
  { x: 2, y: 5, variant: "vine" },
  { x: 6, y: 6, variant: "plain" },
  { x: 10, y: 5, variant: "plain" },
  { x: 14, y: 6, variant: "vine" },
  { x: 18, y: 5, variant: "plain" },
  { x: 23, y: 6, variant: "plain" },
  { x: 27, y: 5, variant: "vine" },
  { x: 5, y: 8, variant: "plain" },
  { x: 20, y: 8, variant: "plain" },
  { x: 11, y: 8, variant: "vine" },

  // Around the witch's cottage
  { x: 0, y: WitchHouse.y - 1, variant: "vine" },
  { x: 0, y: WitchHouseDoor.y + 2, variant: "plain" },
  { x: 3, y: WitchHouseDoor.y + 3, variant: "plain" },
  { x: WitchHouse.x + WitchHouse.w + 1, y: WitchHouse.y + 1, variant: "vine" },
];

export interface IngredientSpawnDef {
  x: number;
  y: number;
  ingredient: IngredientId;
}

/**
 * Ingredient spawns are zoned: the forest (rows 0..FOREST_ROWS-1) holds the
 * woodland/nocturnal ingredients, the plains strip just south of it holds the
 * open-meadow ones, and only a couple of convenience spawns remain inside
 * the town itself.
 */
export const IngredientSpawns: IngredientSpawnDef[] = [
  // Forest
  { x: 15, y: 3, ingredient: "moonpetal" },
  { x: 8, y: 3, ingredient: "moonpetal" },
  { x: 4, y: 4, ingredient: "dewroot" },
  { x: 21, y: 3, ingredient: "dewroot" },
  { x: 24, y: 4, ingredient: "batwing" },
  { x: 9, y: 7, ingredient: "nightshade" },
  { x: 19, y: 7, ingredient: "ravenfeather" },
  { x: 2, y: 8, ingredient: "frostberry" },
  { x: 27, y: 8, ingredient: "riverkelp" },
  { x: 14, y: 8, ingredient: "riverkelp" },

  // Plains
  { x: 6, y: FOREST_ROWS + 1, ingredient: "honeycomb" },
  { x: 23, y: FOREST_ROWS + 1, ingredient: "emberdust" },

  // Town (a couple of convenience spawns close to home)
  { x: 9, y: 9 + TOWN_Y_OFFSET, ingredient: "firecap" },
  { x: 27, y: 6 + TOWN_Y_OFFSET, ingredient: "firecap" },
];

export const PlayerStart = { x: 15, y: 15 + TOWN_Y_OFFSET };
