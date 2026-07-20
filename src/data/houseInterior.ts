/**
 * The witch's cottage interior - a single small room, tile coordinates local to
 * that room (not the town map). Height must cover at least the camera viewport
 * at zoom 3 (720 / 3 / 16 = 15 tiles) or the camera clamps and leaves a black
 * gap below the room.
 */
export const ROOM_W = 11;
export const ROOM_H = 16;

export const InteriorDoor = { x: 5, y: ROOM_H - 1 };
export const InteriorCauldron = { x: 5, y: 8 };
export const InteriorDesk = { x: 2, y: 2 };
export const InteriorHearth = { x: 8, y: 3 };
export const InteriorShelf = { x: 5, y: 1 };
export const InteriorRug = { x: 5, y: 8 };

export const InteriorWindow = { x: 2, y: 0 };

/** Purely decorative potions lined up on the shelf - not collectible, just set dressing. */
export const ShelfPotions: Array<{ potion: string; dx: number }> = [
  { potion: "healing", dx: -34 },
  { potion: "courage", dx: -14 },
  { potion: "nightVision", dx: 8 },
  { potion: "warmth", dx: 28 },
];

/** Jars of ingredients that never leave the shelf - flavor only. */
export const ShelfIngredients: Array<{ ingredient: string; dx: number }> = [
  { ingredient: "moonpetal", dx: -44 },
  { ingredient: "nightshade", dx: -24 },
  { ingredient: "honeycomb", dx: 18 },
  { ingredient: "ravenfeather", dx: 40 },
];
