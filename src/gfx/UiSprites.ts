import Phaser from "phaser";
import { row, buildGridTexture } from "./PixelGrid";
import { Palette } from "../data/palette";

const S = 16;

export function generateUiTextures(scene: Phaser.Scene): void {
  // Journal book icon
  buildGridTexture(scene, "icon-journal", [
    row(S, [[2, 13, "s"]]),
    row(S, [[2, 13, "c"]]),
    row(S, [[2, 7, "c"], [8, 8, "s"], [9, 13, "c"]]),
    row(S, [[2, 7, "c"], [8, 8, "s"], [9, 13, "c"]]),
    row(S, [[2, 7, "p"], [8, 8, "s"], [9, 13, "p"]]),
    row(S, [[2, 7, "p"], [8, 8, "s"], [9, 13, "p"]]),
    row(S, [[2, 7, "p"], [8, 8, "s"], [9, 13, "p"]]),
    row(S, [[2, 7, "p"], [8, 8, "s"], [9, 13, "p"]]),
    row(S, [[2, 7, "p"], [8, 8, "s"], [9, 13, "p"]]),
    row(S, [[2, 7, "p"], [8, 8, "s"], [9, 13, "p"]]),
    row(S, [[2, 13, "c"]]),
    row(S, [[2, 13, "s"]]),
  ], { c: Palette.robe, p: Palette.parchment, s: Palette.hatBlack });

  // Inventory pouch icon
  buildGridTexture(scene, "icon-inventory", [
    row(S, [[6, 9, "t"]]),
    row(S, [[5, 10, "t"]]),
    row(S, [[4, 11, "b"]]),
    row(S, [[3, 12, "b"]]),
    row(S, [[3, 12, "b"]]),
    row(S, [[2, 13, "b"]]),
    row(S, [[2, 13, "b"]]),
    row(S, [[2, 13, "b"]]),
    row(S, [[2, 13, "b"]]),
    row(S, [[3, 12, "b"]]),
    row(S, [[3, 12, "d"]]),
    row(S, [[4, 11, "d"]]),
  ], { t: Palette.houseWallShadow, b: Palette.houseRoof, d: Palette.houseRoofDark });

  // Cauldron icon (small)
  buildGridTexture(scene, "icon-cauldron", [
    row(S, [[6, 9, "h"]]),
    row(S, [[4, 11, "b"]]),
    row(S, [[3, 12, "b"]]),
    row(S, [[2, 13, "g"]]),
    row(S, [[2, 13, "g"]]),
    row(S, [[2, 13, "g"]]),
    row(S, [[3, 12, "b"]]),
    row(S, [[4, 4, "b"], [11, 11, "b"]]),
  ], { h: Palette.hatBand, b: 0x151319, g: 0x2fa66b });

  // Close (X) button
  buildGridTexture(scene, "icon-close", [
    row(S, [[2, 3, "x"], [12, 13, "x"]]),
    row(S, [[3, 4, "x"], [11, 12, "x"]]),
    row(S, [[4, 5, "x"], [10, 11, "x"]]),
    row(S, [[5, 10, "x"]]),
    row(S, [[6, 9, "x"]]),
    row(S, [[5, 10, "x"]]),
    row(S, [[4, 5, "x"], [10, 11, "x"]]),
    row(S, [[3, 4, "x"], [11, 12, "x"]]),
    row(S, [[2, 3, "x"], [12, 13, "x"]]),
  ], { x: Palette.danger });

  // Checkmark for completed orders
  buildGridTexture(scene, "icon-check", [
    row(S, []),
    row(S, [[2, 3, "x"]]),
    row(S, [[2, 3, "x"], [4, 5, "x"]]),
    row(S, [[3, 4, "x"], [5, 6, "x"], [10, 11, "x"]]),
    row(S, [[4, 5, "x"], [6, 7, "x"], [9, 10, "x"]]),
    row(S, [[5, 6, "x"], [8, 9, "x"]]),
    row(S, [[6, 7, "x"]]),
    row(S, []),
  ], { x: Palette.success });

  // Save (floppy disk) icon
  buildGridTexture(scene, "icon-save", [
    row(S, [[2, 12, "b"]]),
    row(S, [[2, 12, "b"]]),
    row(S, [[2, 4, "b"], [5, 9, "w"], [10, 12, "b"]]),
    row(S, [[2, 4, "b"], [5, 9, "w"], [10, 12, "b"]]),
    row(S, [[2, 4, "b"], [5, 9, "w"], [10, 12, "b"]]),
    row(S, [[2, 12, "b"]]),
    row(S, [[3, 11, "p"]]),
    row(S, [[3, 11, "p"]]),
    row(S, [[3, 5, "p"], [6, 8, "s"], [9, 11, "p"]]),
    row(S, [[3, 5, "p"], [6, 8, "s"], [9, 11, "p"]]),
    row(S, [[3, 11, "p"]]),
    row(S, [[2, 12, "b"]]),
  ], { b: Palette.hatBlack, w: Palette.houseWindow, p: Palette.parchment, s: Palette.ink });

  // Speech bubble marker shown above villagers with an active order (generic "!"/potion request cue)
  buildGridTexture(scene, "speech-bubble", [
    row(S, [[3, 12, "w"]]),
    row(S, [[2, 13, "w"]]),
    row(S, [[1, 14, "w"]]),
    row(S, [[1, 6, "w"], [7, 8, "i"], [9, 14, "w"]]),
    row(S, [[1, 6, "w"], [7, 8, "i"], [9, 14, "w"]]),
    row(S, [[1, 6, "w"], [7, 8, "i"], [9, 14, "w"]]),
    row(S, [[1, 14, "w"]]),
    row(S, [[2, 8, "w"], [6, 7, "w"]]),
    row(S, [[3, 5, "w"]]),
  ], { w: Palette.parchment, i: Palette.gold });
}
