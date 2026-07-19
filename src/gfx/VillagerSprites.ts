import Phaser from "phaser";
import { row, buildGridTexture } from "./PixelGrid";
import { Palette } from "../data/palette";

const W = 16;
const H = 26;

/** Simple static chibi villager: hair color and clothing color are parametrized per NPC. */
export function generateVillagerTexture(
  scene: Phaser.Scene,
  key: string,
  hairColor: number,
  clothColor: number,
): void {
  if (scene.textures.exists(key)) return;
  const colors = {
    R: hairColor,
    r: Phaser.Display.Color.ValueToColor(hairColor).darken(20).color,
    n: Phaser.Display.Color.ValueToColor(hairColor).lighten(25).color,
    F: Palette.skin,
    f: Palette.skinShadow,
    E: Palette.eyeIris,
    y: Palette.eyeWhite,
    C: clothColor,
    c: Phaser.Display.Color.ValueToColor(clothColor).darken(20).color,
    b: 0x14101f,
  };
  const g: string[] = [];
  g.push(row(W, [[5, 6, "R"], [7, 7, "n"], [8, 10, "R"]])); // 0 hair top with highlight
  g.push(row(W, [[4, 4, "r"], [5, 11, "R"]])); // 1
  g.push(row(W, [[4, 4, "r"], [5, 10, "F"], [11, 11, "R"]])); // 2
  g.push(row(W, [[3, 4, "r"], [5, 10, "F"], [11, 12, "R"]])); // 3
  g.push(row(W, [[3, 4, "R"], [5, 5, "F"], [6, 6, "E"], [7, 7, "y"], [8, 8, "F"], [9, 9, "y"], [10, 10, "E"], [11, 11, "F"], [12, 12, "R"]])); // 4 eyes with sparkle
  g.push(row(W, [[3, 4, "R"], [5, 5, "f"], [6, 9, "F"], [10, 10, "f"], [11, 12, "R"]])); // 5 blush
  g.push(row(W, [[4, 11, "F"]])); // 6 chin
  g.push(row(W, [[5, 10, "C"]])); // 7 collar
  g.push(row(W, [[3, 4, "c"], [5, 10, "C"], [11, 12, "c"]])); // 8 shoulders
  g.push(row(W, [[2, 13, "c"]])); // 9 belt
  g.push(row(W, [[2, 4, "C"], [5, 10, "C"], [11, 12, "C"], [13, 13, "c"]])); // 10
  g.push(row(W, [[2, 4, "F"], [5, 10, "C"], [11, 13, "F"]])); // 11 hands
  g.push(row(W, [[4, 10, "C"], [11, 11, "c"]])); // 12
  g.push(row(W, [[4, 10, "C"], [11, 11, "c"]])); // 13
  g.push(row(W, [[3, 12, "C"]])); // 14
  g.push(row(W, [[3, 12, "c"]])); // 15
  g.push(row(W, [[3, 11, "C"], [12, 12, "c"]])); // 16
  g.push(row(W, [[3, 11, "C"], [12, 12, "c"]])); // 17
  g.push(row(W, [[5, 7, "b"], [9, 11, "b"]])); // 18 feet
  g.push(row(W, [[5, 7, "b"], [9, 11, "b"]])); // 19
  buildGridTexture(scene, key, g, colors);
}

export const VILLAGER_WIDTH = W;
export const VILLAGER_HEIGHT = H;
