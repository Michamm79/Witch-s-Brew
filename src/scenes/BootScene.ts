import Phaser from "phaser";
import { generateWitchTextures } from "../gfx/WitchSprites";
import { generateTownTiles } from "../gfx/TownTiles";
import { generateIngredientTextures, generatePotionTextures, generateCauldronTexture, generateFxTextures } from "../gfx/ItemSprites";
import { generateUiTextures } from "../gfx/UiSprites";
import { GameState, GAME_STATE_KEY } from "../systems/GameState";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("Boot");
  }

  create(): void {
    generateWitchTextures(this);
    generateTownTiles(this);
    generateIngredientTextures(this);
    generatePotionTextures(this);
    generateCauldronTexture(this);
    generateFxTextures(this);
    generateUiTextures(this);

    this.registry.set(GAME_STATE_KEY, new GameState());

    this.scene.start("Town");
  }
}
