# Witch's Brew

A 2.5D handheld-style pixel game about a witch running potion errands for a
medieval cobblestone town, built with Phaser 3 + TypeScript + Vite. All art is
generated procedurally at boot time from small pixel grids (no binary asset
files), rendered pixel-perfect via `pixelArt: true` + integer camera zoom.

## Running

```
npm install
npm run dev
```

Then open the printed local URL. Controls: WASD / arrow keys to walk, or the
on-screen joystick (bottom-left) on touch devices. Walk onto an ingredient to
pick it up automatically. Walk up to a villager or the cauldron and press `E`
(or tap the glowing button, bottom-right) to interact.

## Core loop

- Walk the town collecting ingredients from spawn points (they respawn after
  a while).
- At the cauldron, pick up to 3 ingredients and hit **Mix!** Recipes are
  hidden — a correct combination brews a potion and adds the recipe to your
  journal; a wrong one triggers a playful explosion, and the ingredients are
  still consumed.
- Deliver a villager's requested potion by walking up to them and
  interacting. They react happily, and hand you a new request.
- Check the **Journal** (top-right, book icon) for discovered recipes, and
  the **Pouch & Shelf** (bag icon) for your current ingredients and potions.

## Project layout

- `src/data` — ingredients, potions, recipes, villagers, and the town map layout.
- `src/gfx` — procedural pixel-art texture generators (witch, villagers, tiles,
  items, UI icons, FX particles), all built from hand-authored pixel grids.
- `src/entities` — `Player`, `Villager`, `IngredientPickup` game objects.
- `src/systems` — `GameState` (inventory/journal/mixing), shared joystick input.
- `src/scenes` — `BootScene` (generates textures, inits state), `TownScene`
  (world + movement + collision), `UIScene` (HUD, joystick, modal panels).
- `src/ui` — reusable modal panel chrome plus Journal/Inventory/Cauldron panels.

This is a first playable slice: one town, 4 villagers, 10 ingredients, 8
potions/recipes. The systems (recipe discovery, journal, inventory, delivery)
are built to extend easily with more content.
