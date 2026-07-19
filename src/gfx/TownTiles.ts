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

/** Real cobblestone: bevelled 7x7 stone blocks with grout seams, plus sparse worn flecks. */
function cobbleGrid(seed: number): string[] {
  const rand = makeRand(seed);
  const g: string[][] = Array.from({ length: T }, () => new Array(T).fill("b"));
  for (let by = 0; by < 2; by++) {
    for (let bx = 0; bx < 2; bx++) {
      const ox = bx * 8;
      const oy = by * 8;
      for (let ly = 0; ly < 8; ly++) {
        for (let lx = 0; lx < 8; lx++) {
          let ch = "b";
          if (lx === 7 || ly === 7) ch = "g";
          else if ((lx === 0 && ly === 0) || (lx === 1 && ly === 0) || (lx === 0 && ly === 1)) ch = "l";
          else if ((lx === 6 && ly === 6) || (lx === 5 && ly === 6) || (lx === 6 && ly === 5)) ch = "d";
          g[oy + ly][ox + lx] = ch;
        }
      }
    }
  }
  for (let i = 0; i < 7; i++) {
    const rx = Math.floor(rand() * T);
    const ry = Math.floor(rand() * T);
    if (g[ry][rx] === "b") g[ry][rx] = rand() < 0.5 ? "d" : "l";
  }
  return g.map((row) => row.join(""));
}

/** Grass with a few blade tufts instead of flat noise. */
function grassGrid(seed: number): string[] {
  const rand = makeRand(seed);
  const g: string[][] = Array.from({ length: T }, () => new Array(T).fill("b"));
  for (let i = 0; i < 10; i++) {
    const rx = Math.floor(rand() * T);
    const ry = Math.floor(rand() * (T - 2)) + 1;
    if (g[ry][rx] === "b") g[ry][rx] = "d";
  }
  for (let i = 0; i < 6; i++) {
    const rx = Math.floor(rand() * T);
    const ry = Math.floor(rand() * (T - 2)) + 1;
    g[ry][rx] = "t";
    if (ry > 0) g[ry - 1][rx] = "t";
  }
  return g.map((row) => row.join(""));
}

/** Forest floor: dark loamy ground with moss patches and leaf litter. */
function forestFloorGrid(seed: number): string[] {
  const rand = makeRand(seed);
  const g: string[][] = Array.from({ length: T }, () => new Array(T).fill("b"));
  for (let i = 0; i < 14; i++) {
    const rx = Math.floor(rand() * T);
    const ry = Math.floor(rand() * T);
    g[ry][rx] = rand() < 0.5 ? "d" : "m";
  }
  return g.map((row) => row.join(""));
}

/** Open field grass: lighter than town-border grass, with scattered wildflowers. */
function plainsGrid(seed: number): string[] {
  const rand = makeRand(seed);
  const g: string[][] = Array.from({ length: T }, () => new Array(T).fill("b"));
  for (let i = 0; i < 8; i++) {
    const rx = Math.floor(rand() * T);
    const ry = Math.floor(rand() * T);
    g[ry][rx] = "d";
  }
  for (let i = 0; i < 3; i++) {
    const rx = Math.floor(rand() * T);
    const ry = Math.floor(rand() * T);
    g[ry][rx] = "f";
  }
  return g.map((row) => row.join(""));
}

export const TileKeys = {
  cobble: ["cobble-0", "cobble-1", "cobble-2"],
  grass: "grass",
  forestFloor: ["forest-floor-0", "forest-floor-1"],
  plains: ["plains-0", "plains-1"],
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
  const cobbleColors = {
    b: Palette.cobbleBase,
    d: Palette.cobbleDark,
    l: Palette.cobbleLight,
    g: Palette.cobbleGrout,
  };
  buildGridTexture(scene, "cobble-0", cobbleGrid(7), cobbleColors);
  buildGridTexture(scene, "cobble-1", cobbleGrid(42), cobbleColors);
  buildGridTexture(scene, "cobble-2", cobbleGrid(99), cobbleColors);

  buildGridTexture(scene, "grass", grassGrid(13), {
    b: Palette.grass,
    d: Palette.grassDark,
    t: 0x6fae5a,
  });

  buildGridTexture(scene, "forest-floor-0", forestFloorGrid(21), {
    b: Palette.forestFloor,
    d: Palette.forestFloorDark,
    m: 0x3f5c37,
  });
  buildGridTexture(scene, "forest-floor-1", forestFloorGrid(64), {
    b: Palette.forestFloor,
    d: Palette.forestFloorDark,
    m: 0x3f5c37,
  });

  buildGridTexture(scene, "plains-0", plainsGrid(31), {
    b: Palette.plains,
    d: Palette.plainsDark,
    f: Palette.plainsFlower,
  });
  buildGridTexture(scene, "plains-1", plainsGrid(88), {
    b: Palette.plains,
    d: Palette.plainsDark,
    f: Palette.plainsFlower,
  });

  // House wall: tudor-style timber frame - corner posts + mid beam over aged plaster
  const wallRows: string[] = [];
  {
    const rand = makeRand(5);
    for (let y = 0; y < T; y++) {
      let line = "";
      for (let x = 0; x < T; x++) {
        const isPost = x <= 1 || x >= T - 2;
        const isBeam = y === 7 || y === 8;
        if (isPost || isBeam) line += "t";
        else line += rand() < 0.05 ? "s" : "w";
      }
      wallRows.push(line);
    }
  }
  buildGridTexture(scene, "house-wall", wallRows, {
    w: Palette.houseWall,
    s: Palette.houseWallShadow,
    t: Palette.houseDoor,
  });

  // Roof: horizontal overlapping shingle bands (highlight top edge, base, shadow bottom edge per band)
  const roofRows: string[] = [];
  for (let y = 0; y < T; y++) {
    let line = "";
    const band = y % 3;
    const ch = band === 0 ? "h" : band === 1 ? "r" : "e";
    for (let x = 0; x < T; x++) line += ch;
    roofRows.push(line);
  }
  buildGridTexture(scene, "house-roof", roofRows, {
    r: Palette.houseRoof,
    e: Palette.houseRoofDark,
    h: Palette.houseRoofHighlight,
  });

  // Roof edge (bottom lip of roof, darker overhang with a highlighted drip edge)
  const roofEdgeRows: string[] = [];
  for (let y = 0; y < T; y++) {
    let line = "";
    for (let x = 0; x < T; x++) {
      if (y < 12) {
        const band = y % 3;
        line += band === 0 ? "h" : band === 1 ? "r" : "e";
      } else if (y === 12) {
        line += "o";
      } else {
        line += "d";
      }
    }
    roofEdgeRows.push(line);
  }
  buildGridTexture(scene, "house-roof-edge", roofEdgeRows, {
    r: Palette.houseRoof,
    e: Palette.houseRoofDark,
    h: Palette.houseRoofHighlight,
    o: 0xf0c080,
    d: Palette.houseRoofDark,
  });

  // Door: wood planks with an arched brace and a knob
  const doorRows: string[] = [];
  for (let y = 0; y < T; y++) {
    let line = "";
    for (let x = 0; x < T; x++) {
      if (x < 2 || x > T - 3) line += "w";
      else if (y === 2 && x > 3 && x < T - 4) line += "a";
      else if (x === 5 || x === 10) line += "p";
      else if (y > T - 4 && x === T - 5) line += "k";
      else line += "d";
    }
    doorRows.push(line);
  }
  buildGridTexture(scene, "house-door", doorRows, {
    w: Palette.houseWall,
    d: Palette.houseDoor,
    k: Palette.gold,
    a: 0x6e4a2c,
    p: 0x3a2718,
  });

  // Window: cross-frame with a flower box beneath
  const windowRows: string[] = [];
  for (let y = 0; y < T; y++) {
    let line = "";
    for (let x = 0; x < T; x++) {
      if (y > T - 4) {
        // flower box
        if (y === T - 3 && (x === 3 || x === 6 || x === 9 || x === 12)) line += "f";
        else if (x < 2 || x > T - 3) line += "w";
        else line += "x";
      } else if (x < 2 || x > T - 3 || y < 2 || y > T - 5) {
        line += "w";
      } else if (x === T / 2 - 1 || x === T / 2 || y === T / 2 - 2 || y === T / 2 - 1) {
        line += "c";
      } else {
        line += "g";
      }
    }
    windowRows.push(line);
  }
  buildGridTexture(scene, "house-window", windowRows, {
    w: Palette.houseWallShadow,
    c: Palette.houseWallShadow,
    g: Palette.houseWindow,
    x: 0x6e4a2c,
    f: 0xe0708a,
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
