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

function multisetCounts(ids: IngredientId[]): Map<IngredientId, number> {
  const m = new Map<IngredientId, number>();
  for (const id of ids) m.set(id, (m.get(id) ?? 0) + 1);
  return m;
}

/**
 * True if adding `candidate` to `current` could still lead to some hidden recipe
 * (i.e. current+candidate is a sub-multiset of that recipe's ingredients). Used to
 * hint which pouch items are worth trying next, without revealing the recipe itself.
 */
export function canExtendToRecipe(current: IngredientId[], candidate: IngredientId): boolean {
  const combined = [...current, candidate];
  if (combined.length > 3) return false;
  const combinedCounts = multisetCounts(combined);
  return Recipes.some((r) => {
    if (r.ingredients.length < combined.length) return false;
    const recipeCounts = multisetCounts(r.ingredients);
    for (const [id, count] of combinedCounts) {
      if ((recipeCounts.get(id) ?? 0) < count) return false;
    }
    return true;
  });
}
