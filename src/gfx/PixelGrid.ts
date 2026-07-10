import Phaser from "phaser";

export type ColorMap = Record<string, number>;

/** Builds a single texture row string of a given width, filling inclusive column ranges with a char. */
export function row(width: number, fills: Array<[number, number, string]> = []): string {
  const arr: string[] = new Array(width).fill(".");
  for (const [start, end, ch] of fills) {
    for (let x = Math.max(0, start); x <= Math.min(width - 1, end); x++) {
      arr[x] = ch;
    }
  }
  return arr.join("");
}

/**
 * Rasterizes a hand-authored pixel grid (array of equal-length strings, one char per pixel)
 * into a Phaser texture, using fillRect per pixel so edges stay crisp at low resolution.
 * '.' is transparent. Any other char must be a key in colorMap.
 */
export function buildGridTexture(
  scene: Phaser.Scene,
  key: string,
  grid: string[],
  colorMap: ColorMap,
  alphaMap?: Record<string, number>,
): void {
  if (scene.textures.exists(key)) return;
  const height = grid.length;
  const width = grid[0]?.length ?? 0;
  const g = scene.add.graphics();
  for (let y = 0; y < height; y++) {
    const line = grid[y];
    for (let x = 0; x < width; x++) {
      const ch = line[x];
      if (ch === "." || ch === undefined) continue;
      const color = colorMap[ch];
      if (color === undefined) continue;
      g.fillStyle(color, alphaMap?.[ch] ?? 1);
      g.fillRect(x, y, 1, 1);
    }
  }
  g.generateTexture(key, width, height);
  g.destroy();
}

/** Recolors a grid by remapping specific chars to new colors, producing a variant texture (e.g. same bottle shape, different potion color). */
export function buildRecoloredTexture(
  scene: Phaser.Scene,
  key: string,
  grid: string[],
  baseColorMap: ColorMap,
  overrides: ColorMap,
): void {
  buildGridTexture(scene, key, grid, { ...baseColorMap, ...overrides });
}
