import type { IngredientId } from "./ingredients";
import type { PotionId } from "./potions";

export interface RecipeDef {
  potion: PotionId;
  ingredients: IngredientId[]; // 1-3 ingredients, order does not matter
}

// The player never sees this list up front - it's revealed entry by entry
// in the journal as they successfully mix each combination.
export const Recipes: RecipeDef[] = [
  { potion: "healing", ingredients: ["moonpetal", "dewroot"] },
  { potion: "nightVision", ingredients: ["ravenfeather", "frostberry"] },
  { potion: "courage", ingredients: ["firecap", "emberdust"] },
  { potion: "sleepy", ingredients: ["nightshade", "honeycomb"] },
  { potion: "loveCharm", ingredients: ["honeycomb", "moonpetal", "riverkelp"] },
  { potion: "swiftness", ingredients: ["riverkelp", "dewroot", "batwing"] },
  { potion: "warmth", ingredients: ["emberdust", "firecap", "frostberry"] },
  { potion: "invisibility", ingredients: ["batwing", "ravenfeather", "nightshade"] },
];

/** Order-independent identity for a set of ingredients, used to key both the recipe lookup and the failed-combo memory. */
export function comboKey(ingredients: IngredientId[]): string {
  return [...ingredients].sort().join("+");
}

const RecipeLookup = new Map<string, RecipeDef>(
  Recipes.map((r) => [comboKey(r.ingredients), r]),
);

/** Returns the matching recipe for an unordered set of 1-3 ingredients, or undefined if none match. */
export function findRecipe(ingredients: IngredientId[]): RecipeDef | undefined {
  return RecipeLookup.get(comboKey(ingredients));
}
