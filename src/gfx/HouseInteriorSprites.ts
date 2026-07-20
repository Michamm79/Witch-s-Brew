import Phaser from "phaser";
import { buildGridTexture } from "./PixelGrid";
import { Palette } from "../data/palette";

const T = 16;

function makeRand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

export function generateHouseInteriorTextures(scene: Phaser.Scene): void {
  // Wood plank floor
  {
    const rand = makeRand(17);
    const rows: string[] = [];
    for (let y = 0; y < T; y++) {
      let line = "";
      for (let x = 0; x < T; x++) {
        if (y % 4 === 0) line += "s";
        else line += rand() < 0.06 ? "d" : "b";
      }
      rows.push(line);
    }
    buildGridTexture(scene, "interior-floor", rows, {
      b: 0xc9a876,
      d: 0xb08f5f,
      s: 0x9c7a4d,
    });
  }

  // Wall: dark timber paneling
  {
    const rows: string[] = [];
    for (let y = 0; y < T; y++) {
      let line = "";
      for (let x = 0; x < T; x++) {
        if (x % 5 === 0) line += "s";
        else line += "w";
      }
      rows.push(line);
    }
    buildGridTexture(scene, "interior-wall", rows, {
      w: 0x4a3626,
      s: 0x33241a,
    });
  }

  // Wall with a small round window
  {
    const rows: string[] = [];
    for (let y = 0; y < T; y++) {
      let line = "";
      for (let x = 0; x < T; x++) {
        const dx = x - T / 2;
        const dy = y - T / 2;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 4.5) line += "g";
        else if (dist < 5.5) line += "f";
        else if (x % 5 === 0) line += "s";
        else line += "w";
      }
      rows.push(line);
    }
    buildGridTexture(scene, "interior-wall-window", rows, {
      w: 0x4a3626,
      s: 0x33241a,
      f: 0x6e4a2c,
      g: 0x6fb7c9,
    });
  }

  // Writing desk with an open book
  {
    const W = 32;
    const H = 26;
    const rows: string[] = [];
    for (let y = 0; y < H; y++) {
      let line = "";
      for (let x = 0; x < W; x++) {
        if (y < 10) {
          if (y >= 3 && y <= 8 && x >= 8 && x <= 23) {
            if (y === 3) line += "k";
            else if (x === 15 || x === 16) line += "k";
            else line += "p";
          } else line += ".";
        } else if (y < 14) {
          line += x >= 2 && x <= W - 3 ? "t" : ".";
        } else if (y < 16) {
          line += x >= 2 && x <= W - 3 ? "s" : ".";
        } else {
          line += x >= 3 && x <= 6 ? "l" : x >= W - 7 && x <= W - 4 ? "l" : ".";
        }
      }
      rows.push(line);
    }
    buildGridTexture(scene, "furniture-desk", rows, {
      t: 0x7a5636,
      s: 0x5c3f26,
      l: 0x3f2b1a,
      p: 0xf0e6c8,
      k: 0x8a6a3a,
    });
  }

  // Kitchen hearth / cooking nook
  {
    const W = 30;
    const H = 30;
    const rows: string[] = [];
    for (let y = 0; y < H; y++) {
      let line = "";
      for (let x = 0; x < W; x++) {
        const insideArch = y > 4 && y < 22 && x > 3 && x < W - 4;
        if (y <= 4) line += "b";
        else if (!insideArch && y < 22) line += "b";
        else if (y < 22) {
          if (y > 14 && y < 21 && x > 10 && x < 20) line += "f";
          else line += "i";
        } else if (y < 26) line += x >= 2 && x <= W - 3 ? "c" : ".";
        else line += x >= 4 && x <= W - 5 ? "l" : ".";
      }
      rows.push(line);
    }
    buildGridTexture(scene, "furniture-hearth", rows, {
      b: 0x6e5240,
      i: 0x241c1c,
      f: 0xe8772f,
      c: 0x8a6a4a,
      l: 0x5c4530,
    });
  }

  // Empty shelf backdrop - potions/ingredients get placed on top as separate decorative sprites
  {
    const W = 40;
    const H = 20;
    const rows: string[] = [];
    for (let y = 0; y < H; y++) {
      let line = "";
      for (let x = 0; x < W; x++) {
        if (y < 3) line += "f";
        else if (y < 9) line += ".";
        else if (y < 12) line += "f";
        else if (y < 18) line += ".";
        else line += "s";
      }
      rows.push(line);
    }
    buildGridTexture(scene, "furniture-shelf", rows, {
      f: 0x5c3f26,
      s: 0x3f2b1a,
    });
  }

  // A round woven rug
  {
    const W = 34;
    const H = 22;
    const rows: string[] = [];
    for (let y = 0; y < H; y++) {
      let line = "";
      for (let x = 0; x < W; x++) {
        const dx = (x - W / 2) / (W / 2);
        const dy = (y - H / 2) / (H / 2);
        const dist = dx * dx + dy * dy;
        if (dist > 1) line += ".";
        else if (dist > 0.65) line += "b";
        else if (dist > 0.45) line += "a";
        else line += "b";
      }
      rows.push(line);
    }
    buildGridTexture(scene, "rug", rows, {
      b: Palette.robeAccent,
      a: Palette.hatBand,
    });
  }
}
