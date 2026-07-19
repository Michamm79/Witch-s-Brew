import Phaser from "phaser";
import { buildGridTexture } from "./PixelGrid";
import { Palette } from "../data/palette";

const W = 32;
const H = 40;
const CX = 16;
const CY = 15;
const RX = 15;
const RY = 13;
const TRUNK_TOP = 27;

function makeRand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

/** A rounded canopy-on-trunk tree, lit from the upper-left. withVines drapes hanging vine strands off the canopy's lower edge. */
function treeGrid(seed: number, withVines: boolean): string[] {
  const rand = makeRand(seed);
  const g: string[][] = Array.from({ length: H }, () => new Array(W).fill("."));

  for (let y = 0; y < TRUNK_TOP; y++) {
    for (let x = 0; x < W; x++) {
      const nx = (x - CX) / RX;
      const ny = (y - CY) / RY;
      if (nx * nx + ny * ny > 1) continue;
      const light = (x - CX) * 0.6 + (y - CY) * 0.8;
      g[y][x] = light < -5 ? "h" : light > 6 ? "s" : "c";
    }
  }
  // sparse darker leaf clusters for texture
  for (let i = 0; i < 16; i++) {
    const x = Math.floor(rand() * W);
    const y = Math.floor(rand() * TRUNK_TOP);
    if (g[y][x] === "c") g[y][x] = "s";
  }

  // trunk, tapering slightly, with a dark bark-seam stripe
  for (let y = TRUNK_TOP; y < H; y++) {
    const half = 4 - Math.floor((y - TRUNK_TOP) / 8);
    for (let x = CX - half; x <= CX + half; x++) {
      g[y][x] = x === CX ? "u" : "t";
    }
  }

  if (withVines) {
    const vineCols = [CX - RX + 3, CX - RX + 6, CX + RX - 4, CX + RX - 7];
    for (const vx of vineCols) {
      const startY = TRUNK_TOP - 2 + Math.floor(rand() * 3);
      const len = 8 + Math.floor(rand() * 8);
      for (let i = 0; i < len; i++) {
        const y = startY + i;
        if (y >= H) break;
        const wob = i % 4 < 2 ? 0 : 1;
        if (g[y][vx + wob] === "." || g[y][vx + wob] === "c" || g[y][vx + wob] === "s" || g[y][vx + wob] === "h") {
          g[y][vx + wob] = i % 5 === 0 ? "vd" : "v";
        }
      }
    }
  }

  return g.map((row) =>
    row
      .map((ch) => (ch === "vd" ? "d" : ch))
      .join(""),
  );
}

export function generateForestTextures(scene: Phaser.Scene): void {
  const colors = {
    c: Palette.treeCanopy,
    h: Palette.treeCanopyHighlight,
    s: Palette.treeCanopyDark,
    t: Palette.treeTrunk,
    u: Palette.treeTrunkDark,
    v: Palette.vine,
    d: Palette.vineDark,
  };
  buildGridTexture(scene, "tree-plain-0", treeGrid(11, false), colors);
  buildGridTexture(scene, "tree-plain-1", treeGrid(52, false), colors);
  buildGridTexture(scene, "tree-vine-0", treeGrid(23, true), colors);
  buildGridTexture(scene, "tree-vine-1", treeGrid(77, true), colors);
}

export const TREE_WIDTH = W;
export const TREE_HEIGHT = H;
export const TREE_TRUNK_TOP = TRUNK_TOP;
