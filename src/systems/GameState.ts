import Phaser from "phaser";
import type { IngredientId } from "../data/ingredients";
import type { PotionId } from "../data/potions";
import { findRecipe, comboKey } from "../data/recipes";

export interface MixResult {
  success: boolean;
  potion?: PotionId;
  isNewDiscovery?: boolean;
  /** True when this exact combination was already tried and failed before - blocked before any ingredients were spent. */
  alreadyKnownBad?: boolean;
  ingredientsUsed: IngredientId[];
}

export interface GameStateSnapshot {
  ingredientCounts: Array<[IngredientId, number]>;
  potionCounts: Array<[PotionId, number]>;
  discoveredRecipes: Array<[PotionId, IngredientId[]]>;
  failedCombos: string[];
  villagerOrders: Array<[string, number]>;
}

/**
 * Central game state: ingredient pouch, potion inventory, and the discovered-recipe journal.
 * Lives as a plain event-emitting class stored in the Phaser registry so every scene
 * (town, HUD, cauldron, journal, inventory) reads/writes the same source of truth.
 */
export class GameState extends Phaser.Events.EventEmitter {
  private ingredientCounts = new Map<IngredientId, number>();
  private potionCounts = new Map<PotionId, number>();
  private discovered = new Set<PotionId>();
  // Recipes are stored by their sorted-ingredient key so the journal can show exactly what was mixed.
  private discoveredRecipes = new Map<PotionId, IngredientId[]>();
  private failedCombosTried = new Set<string>();
  private villagerOrders = new Map<string, number>();

  addIngredient(id: IngredientId, amount = 1): void {
    this.ingredientCounts.set(id, (this.ingredientCounts.get(id) ?? 0) + amount);
    this.emit("inventory-changed");
  }

  getIngredientCount(id: IngredientId): number {
    return this.ingredientCounts.get(id) ?? 0;
  }

  getAllIngredientCounts(): Array<[IngredientId, number]> {
    return [...this.ingredientCounts.entries()].filter(([, n]) => n > 0);
  }

  getPotionCount(id: PotionId): number {
    return this.potionCounts.get(id) ?? 0;
  }

  getAllPotionCounts(): Array<[PotionId, number]> {
    return [...this.potionCounts.entries()].filter(([, n]) => n > 0);
  }

  hasDiscovered(potion: PotionId): boolean {
    return this.discovered.has(potion);
  }

  getJournalEntries(): Array<{ potion: PotionId; ingredients: IngredientId[] }> {
    return [...this.discoveredRecipes.entries()].map(([potion, ingredients]) => ({ potion, ingredients }));
  }

  getFailedComboCount(): number {
    return this.failedCombosTried.size;
  }

  /** True if this exact (unordered) set of ingredients has already been tried and failed. */
  isKnownFailure(ingredients: IngredientId[]): boolean {
    return this.failedCombosTried.has(comboKey(ingredients));
  }

  /**
   * Attempts to mix 1-3 ingredients. A combination already known to fail is blocked
   * before anything is spent. Otherwise ingredients are consumed regardless of outcome.
   */
  mix(ingredients: IngredientId[]): MixResult {
    if (ingredients.length < 1 || ingredients.length > 3) {
      throw new Error("Can only mix between 1 and 3 ingredients");
    }
    for (const id of ingredients) {
      const have = this.getIngredientCount(id);
      if (have <= 0) throw new Error(`Missing ingredient in pouch: ${id}`);
    }

    if (this.isKnownFailure(ingredients)) {
      this.emit("mix-blocked", ingredients);
      return { success: false, alreadyKnownBad: true, ingredientsUsed: [] };
    }

    for (const id of ingredients) {
      this.ingredientCounts.set(id, this.getIngredientCount(id) - 1);
    }

    const recipe = findRecipe(ingredients);
    if (!recipe) {
      this.failedCombosTried.add(comboKey(ingredients));
      this.emit("inventory-changed");
      this.emit("mix-failed", ingredients);
      return { success: false, ingredientsUsed: ingredients };
    }

    const isNewDiscovery = !this.discovered.has(recipe.potion);
    this.discovered.add(recipe.potion);
    this.discoveredRecipes.set(recipe.potion, recipe.ingredients);
    this.potionCounts.set(recipe.potion, this.getPotionCount(recipe.potion) + 1);
    this.emit("inventory-changed");
    this.emit("mix-success", { potion: recipe.potion, isNewDiscovery, ingredientsUsed: ingredients });
    return { success: true, potion: recipe.potion, isNewDiscovery, ingredientsUsed: ingredients };
  }

  /** Villager order progress lives here (not on the Villager instances) so it survives scene transitions like entering the house. */
  getVillagerOrder(villagerId: string): number {
    return this.villagerOrders.get(villagerId) ?? 0;
  }

  setVillagerOrder(villagerId: string, index: number): void {
    this.villagerOrders.set(villagerId, index);
  }

  /** Consumes one potion to fulfill a villager order. Returns false if none in stock. */
  deliverPotion(id: PotionId): boolean {
    const have = this.getPotionCount(id);
    if (have <= 0) return false;
    this.potionCounts.set(id, have - 1);
    this.emit("inventory-changed");
    return true;
  }

  snapshot(): GameStateSnapshot {
    return {
      ingredientCounts: this.getAllIngredientCounts(),
      potionCounts: this.getAllPotionCounts(),
      discoveredRecipes: [...this.discoveredRecipes.entries()],
      failedCombos: [...this.failedCombosTried],
      villagerOrders: [...this.villagerOrders.entries()],
    };
  }

  /** Replaces all current progress with a previously saved snapshot. */
  loadSnapshot(snapshot: GameStateSnapshot): void {
    this.ingredientCounts = new Map(snapshot.ingredientCounts);
    this.potionCounts = new Map(snapshot.potionCounts);
    this.discoveredRecipes = new Map(snapshot.discoveredRecipes);
    this.discovered = new Set(snapshot.discoveredRecipes.map(([potion]) => potion));
    this.failedCombosTried = new Set(snapshot.failedCombos ?? []);
    this.villagerOrders = new Map(snapshot.villagerOrders ?? []);
    this.emit("inventory-changed");
  }
}

export const GAME_STATE_KEY = "gameState";
