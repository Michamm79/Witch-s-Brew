import Phaser from "phaser";
import { generateWitchTextures } from "../gfx/WitchSprites";
import { generateTownTiles } from "../gfx/TownTiles";
import { generateForestTextures } from "../gfx/ForestSprites";
import { generateHouseInteriorTextures } from "../gfx/HouseInteriorSprites";
import { generateIngredientTextures, generatePotionTextures, generateCauldronTexture, generateFxTextures } from "../gfx/ItemSprites";
import { generateUiTextures } from "../gfx/UiSprites";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("Boot");
  }

  create(): void {
    generateWitchTextures(this);
    generateTownTiles(this);
    generateForestTextures(this);
    generateHouseInteriorTextures(this);
    generateIngredientTextures(this);
    generatePotionTextures(this);
    generateCauldronTexture(this);
    generateFxTextures(this);
    generateUiTextures(this);

    this.scene.start("Menu");
  }
}
