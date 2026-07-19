import Phaser from "phaser";
import { row, buildGridTexture } from "./PixelGrid";
import { Palette } from "../data/palette";

const W = 20;
const H = 30;

const COLORS = {
  H: Palette.hatBlack,
  S: Palette.hatShadow,
  B: Palette.hatBand,
  P: 0xd7cdf2, // gem accent, lighter lavender than hair for pop
  R: Palette.hair,
  r: Palette.hairShadow,
  F: Palette.skin,
  f: Palette.skinShadow,
  E: Palette.eyeIris,
  O: Palette.robe,
  o: Palette.robeShadow,
  A: Palette.robeAccent,
  b: 0x14101f,
  h: 0x342b52, // hat highlight, catches the light on the cone's left edge
  y: Palette.eyeWhite, // eye sparkle
  n: 0xe0d4f5, // hair highlight, a shade paler than the base lavender
  z: 0x8a6a2f, // leather belt/sash
};

/** Builds the static rows shared by every frame: hat, hair, face, torso. Feet are appended per-frame. */
function bodyRows(): string[] {
  const g: string[] = [];
  g.push(row(W, [[13, 14, "H"]])); // 0 curled tip
  g.push(row(W, [[12, 15, "H"]])); // 1
  g.push(row(W, [[12, 15, "H"], [11, 11, "h"]])); // 2
  g.push(row(W, [[11, 14, "H"], [10, 10, "h"]])); // 3
  g.push(row(W, [[10, 13, "H"], [9, 9, "h"]])); // 4
  g.push(row(W, [[9, 12, "H"], [8, 8, "h"]])); // 5
  g.push(row(W, [[3, 16, "H"]])); // 6 brim top
  g.push(row(W, [[3, 8, "B"], [9, 10, "P"], [11, 16, "B"]])); // 7 band + gem
  g.push(row(W, [[4, 15, "S"]])); // 8 brim underside shadow
  g.push(row(W, [[2, 2, "R"], [3, 3, "n"], [4, 4, "R"], [15, 15, "R"], [16, 16, "n"], [17, 17, "R"], [6, 13, "F"]])); // 9 bangs (highlight streak) + face top
  g.push(row(W, [[2, 3, "r"], [4, 4, "R"], [15, 15, "R"], [16, 17, "r"], [6, 13, "F"]])); // 10
  g.push(row(W, [[2, 4, "R"], [15, 17, "R"], [6, 6, "F"], [7, 7, "y"], [8, 8, "E"], [9, 10, "F"], [11, 11, "E"], [12, 12, "y"], [13, 13, "F"]])); // 11 eyes with sparkle
  g.push(row(W, [[2, 4, "R"], [15, 17, "R"], [6, 6, "f"], [7, 12, "F"], [13, 13, "f"]])); // 12 blush
  g.push(row(W, [[2, 4, "R"], [15, 17, "R"], [6, 8, "F"], [9, 10, "f"], [11, 13, "F"]])); // 13 mouth line
  g.push(row(W, [[3, 4, "R"], [15, 16, "R"], [6, 13, "F"]])); // 14
  g.push(row(W, [[6, 13, "O"]])); // 15 collar
  g.push(row(W, [[4, 5, "o"], [6, 13, "O"], [14, 15, "o"]])); // 16 shoulders
  g.push(row(W, [[3, 5, "O"], [6, 13, "O"], [14, 15, "O"], [16, 16, "o"]])); // 17 sleeves
  g.push(row(W, [[3, 5, "O"], [6, 8, "O"], [9, 10, "A"], [11, 13, "O"], [14, 15, "O"], [16, 16, "o"]])); // 18
  g.push(row(W, [[3, 5, "F"], [6, 8, "O"], [9, 10, "A"], [11, 13, "O"], [14, 16, "F"]])); // 19 hands
  g.push(row(W, [[6, 8, "z"], [9, 10, "A"], [11, 12, "z"], [13, 13, "o"]])); // 20 belt
  g.push(row(W, [[6, 8, "O"], [9, 10, "A"], [11, 12, "O"], [13, 13, "o"]])); // 21
  g.push(row(W, [[5, 6, "O"], [7, 7, "o"], [8, 8, "O"], [9, 10, "A"], [11, 13, "O"], [14, 14, "o"]])); // 22 fold
  g.push(row(W, [[5, 8, "O"], [9, 10, "A"], [11, 12, "O"], [13, 13, "o"], [14, 14, "o"]])); // 23 fold
  g.push(row(W, [[4, 8, "O"], [9, 10, "A"], [11, 15, "O"]])); // 24 hem flare start
  g.push(row(W, [[4, 5, "o"], [6, 8, "O"], [9, 10, "A"], [11, 13, "O"], [14, 15, "o"]])); // 25
  g.push(row(W, [[4, 15, "O"]])); // 26
  g.push(row(W, [[4, 15, "B"]])); // 27 hem trim
  return g;
}

function withFeet(base: string[], stepOffset: 0 | 1): string[] {
  const g = [...base];
  if (stepOffset === 0) {
    g.push(row(W, [[6, 8, "b"], [11, 13, "b"]]));
    g.push(row(W, [[6, 8, "b"], [11, 13, "b"]]));
  } else {
    g.push(row(W, [[5, 7, "b"], [12, 14, "b"]]));
    g.push(row(W, [[5, 7, "b"], [12, 14, "b"]]));
  }
  return g;
}

/** Simplified profile view (facing left; flip for right) - narrower silhouette, single visible eye. */
function sideRows(): string[] {
  const g: string[] = [];
  g.push(row(W, [[9, 12, "H"]])); // 0
  g.push(row(W, [[8, 13, "H"]])); // 1
  g.push(row(W, [[7, 14, "H"]])); // 2
  g.push(row(W, [[6, 13, "H"]])); // 3
  g.push(row(W, [[6, 12, "H"]])); // 4
  g.push(row(W, [[5, 11, "H"]])); // 5
  g.push(row(W, [[3, 14, "H"]])); // 6
  g.push(row(W, [[3, 14, "B"]])); // 7
  g.push(row(W, [[4, 13, "S"]])); // 8
  g.push(row(W, [[13, 13, "R"], [14, 14, "n"], [15, 15, "R"], [6, 12, "F"]])); // 9
  g.push(row(W, [[13, 16, "R"], [6, 12, "F"]])); // 10
  g.push(row(W, [[13, 16, "R"], [6, 8, "F"], [9, 9, "y"], [10, 10, "E"], [11, 12, "F"]])); // 11 eye with sparkle
  g.push(row(W, [[13, 16, "R"], [6, 12, "F"]])); // 12
  g.push(row(W, [[13, 16, "R"], [6, 11, "F"]])); // 13
  g.push(row(W, [[13, 15, "R"], [7, 11, "F"]])); // 14
  g.push(row(W, [[7, 12, "O"]])); // 15
  g.push(row(W, [[6, 13, "o"], [7, 12, "O"]])); // 16
  g.push(row(W, [[5, 13, "O"]])); // 17
  g.push(row(W, [[5, 13, "O"]])); // 18
  g.push(row(W, [[5, 7, "F"], [8, 13, "O"]])); // 19 hand
  g.push(row(W, [[6, 9, "z"], [10, 10, "A"], [11, 13, "z"]])); // 20 belt
  g.push(row(W, [[6, 13, "O"]])); // 21
  g.push(row(W, [[5, 14, "O"]])); // 22
  g.push(row(W, [[5, 14, "O"]])); // 23
  g.push(row(W, [[4, 15, "O"]])); // 24
  g.push(row(W, [[4, 15, "o"]])); // 25
  g.push(row(W, [[4, 15, "O"]])); // 26
  g.push(row(W, [[4, 15, "B"]])); // 27
  return g;
}

/** Back view (facing up/away) - hat + hair covering the head, no face. */
function backRows(): string[] {
  const g: string[] = [];
  g.push(row(W, [[13, 14, "H"]]));
  g.push(row(W, [[12, 15, "H"]]));
  g.push(row(W, [[11, 15, "H"]]));
  g.push(row(W, [[10, 14, "H"]]));
  g.push(row(W, [[9, 13, "H"]]));
  g.push(row(W, [[8, 12, "H"]]));
  g.push(row(W, [[3, 16, "H"]]));
  g.push(row(W, [[3, 16, "B"]]));
  g.push(row(W, [[4, 15, "S"]]));
  g.push(row(W, [[3, 8, "R"], [9, 10, "n"], [11, 16, "R"]]));
  g.push(row(W, [[3, 8, "R"], [9, 10, "n"], [11, 16, "R"]]));
  g.push(row(W, [[3, 16, "R"]]));
  g.push(row(W, [[3, 16, "r"]]));
  g.push(row(W, [[4, 15, "r"]]));
  g.push(row(W, [[4, 15, "R"]]));
  g.push(row(W, [[6, 13, "O"]]));
  g.push(row(W, [[4, 5, "o"], [6, 13, "O"], [14, 15, "o"]]));
  g.push(row(W, [[3, 16, "O"]]));
  g.push(row(W, [[3, 16, "O"]]));
  g.push(row(W, [[3, 16, "O"]]));
  g.push(row(W, [[6, 9, "z"], [10, 13, "z"]])); // belt
  g.push(row(W, [[6, 13, "O"]]));
  g.push(row(W, [[5, 14, "O"]]));
  g.push(row(W, [[5, 14, "O"]]));
  g.push(row(W, [[4, 15, "O"]]));
  g.push(row(W, [[4, 5, "o"], [6, 13, "O"], [14, 15, "o"]]));
  g.push(row(W, [[4, 15, "O"]]));
  g.push(row(W, [[4, 15, "B"]]));
  return g;
}

export const WitchTextureKeys = {
  down: ["witch-down-0", "witch-down-1"],
  side: ["witch-side-0", "witch-side-1"],
  up: ["witch-up-0", "witch-up-1"],
} as const;

export function generateWitchTextures(scene: Phaser.Scene): void {
  const down = bodyRows();
  const side = sideRows();
  const back = backRows();
  buildGridTexture(scene, "witch-down-0", withFeet(down, 0), COLORS);
  buildGridTexture(scene, "witch-down-1", withFeet(down, 1), COLORS);
  buildGridTexture(scene, "witch-side-0", withFeet(side, 0), COLORS);
  buildGridTexture(scene, "witch-side-1", withFeet(side, 1), COLORS);
  buildGridTexture(scene, "witch-up-0", withFeet(back, 0), COLORS);
  buildGridTexture(scene, "witch-up-1", withFeet(back, 1), COLORS);
}

export const WITCH_WIDTH = W;
export const WITCH_HEIGHT = H + 2;
