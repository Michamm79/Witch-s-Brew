import Phaser from "phaser";
import { buildGridTexture } from "./PixelGrid";
import { Palette } from "../data/palette";

const T = 16;

function speckledTile(seed: number): string[] {
  // Deterministic pseudo-random speckle pattern per tile variant, kept simple and crisp.
  const g: string[] = [];
  let s = seed;
  const rand = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  for (let y = 0; y < T; y++) {
    let line = "";
    for (let x = 0; x < T; x++) {
      const r = rand();
      if (r < 0.08) line += "d";
      else if (r < 0.14) line += "l";
      else line += "b";
    }
    g.push(line);
  }
  return g;
}

export const TileKeys = {
  cobble: ["cobble-0", "cobble-1", "cobble-2"],
  grass: "grass",
  wallH: "house-wall",
  wallShadow: "house-wall-shadow",
  roof: "house-roof",
  roofEdge: "house-roof-edge",
  door: "house-door",
  window: "house-window",
  wellTop: "well-top",
  path: "path",
} as const;

export function generateTownTiles(scene: Phaser.Scene): void {
  const cobbleColors = { b: Palette.cobbleBase, d: Palette.cobbleDark, l: Palette.cobbleLight };
  buildGridTexture(scene, "cobble-0", speckledTile(7), cobbleColors);
  buildGridTexture(scene, "cobble-1", speckledTile(42), cobbleColors);
  buildGridTexture(scene, "cobble-2", speckledTile(99), cobbleColors);

  const grassColors = { b: Palette.grass, d: Palette.grassDark, l: Palette.grass };
  buildGridTexture(scene, "grass", speckledTile(13), grassColors);

  // House wall: plain plaster with a subtle vertical shadow line
  const wallRows: string[] = [];
  for (let y = 0; y < T; y++) {
    let line = "";
    for (let x = 0; x < T; x++) {
      line += x === 0 || x === T - 1 ? "s" : "w";
    }
    wallRows.push(line);
  }
  buildGridTexture(scene, "house-wall", wallRows, { w: Palette.houseWall, s: Palette.houseWallShadow });

  // Roof: diagonal shingle texture
  const roofRows: string[] = [];
  for (let y = 0; y < T; y++) {
    let line = "";
    for (let x = 0; x < T; x++) {
      line += (x + y) % 4 === 0 ? "e" : "r";
    }
    roofRows.push(line);
  }
  buildGridTexture(scene, "house-roof", roofRows, { r: Palette.houseRoof, e: Palette.houseRoofDark });

  // Roof edge (bottom lip of roof, darker overhang)
  const roofEdgeRows: string[] = [];
  for (let y = 0; y < T; y++) {
    let line = "";
    for (let x = 0; x < T; x++) {
      line += y < 6 ? ((x + y) % 4 === 0 ? "e" : "r") : "d";
    }
    roofEdgeRows.push(line);
  }
  buildGridTexture(scene, "house-roof-edge", roofEdgeRows, {
    r: Palette.houseRoof,
    e: Palette.houseRoofDark,
    d: Palette.houseRoofDark,
  });

  // Door
  const doorRows: string[] = [];
  for (let y = 0; y < T; y++) {
    let line = "";
    for (let x = 0; x < T; x++) {
      if (x < 2 || x > T - 3) line += "w";
      else if (y > T - 4 && x === T - 5) line += "k"; // knob
      else line += "d";
    }
    doorRows.push(line);
  }
  buildGridTexture(scene, "house-door", doorRows, {
    w: Palette.houseWall,
    d: Palette.houseDoor,
    k: Palette.gold,
  });

  // Window
  const windowRows: string[] = [];
  for (let y = 0; y < T; y++) {
    let line = "";
    for (let x = 0; x < T; x++) {
      if (x < 2 || x > T - 3 || y < 2 || y > T - 3) line += "w";
      else if (x === T / 2 - 1 || x === T / 2 || y === T / 2 - 1 || y === T / 2) line += "f";
      else line += "g";
    }
    windowRows.push(line);
  }
  buildGridTexture(scene, "house-window", windowRows, {
    w: Palette.houseWallShadow,
    f: Palette.houseWallShadow,
    g: Palette.houseWindow,
  });

  // Well top (decorative town feature)
  const wellRows: string[] = [];
  for (let y = 0; y < T; y++) {
    let line = "";
    for (let x = 0; x < T; x++) {
      const dx = x - T / 2;
      const dy = y - T / 2;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 6.5) line += ".";
      else if (dist > 5) line += "s";
      else line += "w";
    }
    wellRows.push(line);
  }
  buildGridTexture(scene, "well-top", wellRows, { s: Palette.wellStone, w: 0x1a2e33 });

  // Plain dirt/garden path patch (used around well, flowerbeds)
  const pathRows: string[] = [];
  for (let y = 0; y < T; y++) {
    let line = "";
    for (let x = 0; x < T; x++) {
      line += (x * 3 + y * 5) % 11 === 0 ? "d" : "p";
    }
    pathRows.push(line);
  }
  buildGridTexture(scene, "path", pathRows, { p: 0x9c8054, d: 0x83693f });
}
