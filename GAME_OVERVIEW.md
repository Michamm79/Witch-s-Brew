# Witch's Brew — Game & Code Overview

## What it is

A 2.5D handheld-style pixel game in the visual/gameplay tradition of *The
Legend of Zelda: The Minish Cap*. The player is a witch living in a small
medieval town. She walks the cobblestone streets collecting ingredients,
brings them back to her cauldron to mix into potions, and delivers those
potions to townspeople who've requested them.

The hook: **you don't know which ingredients make which potion until you try
the combination.** Mixing is a small discovery game — get it right and the
recipe is permanently recorded in your journal and the potion goes on your
shelf; get it wrong and the cauldron erupts in a harmless, cartoonish
explosion (no penalty beyond losing the ingredients you used).

Built with **Phaser 3 + TypeScript + Vite**. It runs in any browser (desktop
or mobile) with no build step beyond `npm install && npm run dev`, and every
piece of art — the witch, villagers, houses, cobblestones, ingredients,
potions, UI icons, explosion FX — is generated at startup from hand-authored
pixel grids in code. There are no image files in the project at all.

## Gameplay features & mechanics

**Movement.** WASD/arrow keys, or an on-screen thumbstick (bottom-left) for
touch devices. The witch has directional sprites (down/up/side, with the
side sprite mirrored for left vs. right) and a 2-frame walk cycle.

**Ingredient collection.** Ingredient nodes are scattered around the town
map. Walking over one auto-collects it into your pouch — no button press,
no menu, just contact. Collected nodes respawn after ~12 seconds so the
player can circle back later.

**Mixing (the core mechanic).** Walk up to the cauldron and interact (E key,
or the on-screen glowing button that appears when in range). This opens the
Cauldron panel: you drag/tap up to **3 ingredients** (never more) from your
current pouch into 3 slots, then hit **Mix!**

- If the combination matches a hidden recipe: a potion is brewed, added to
  your inventory, and — if it's the first time you've found that
  combination — the recipe is written into your journal with its exact
  ingredient list.
- If it doesn't match anything: the cauldron erupts (particle sparks +
  smoke, a camera shake and flash, a "KABLOOEY!" banner). The ingredients
  are consumed either way — there's a real cost to guessing.
- Recipes are **order-independent** (Ingredient A + B is the same as B + A)
  and can use 1–3 ingredients; the current recipe set spans 2- and
  3-ingredient combinations.

**Journal.** A book icon in the HUD opens a log of every recipe you've
personally discovered — potion name, its icon, and the exact ingredients
that made it. Empty until you've had at least one success.

**Inventory ("Pouch & Shelf").** A bag icon in the HUD shows your current
ingredient counts and brewed-potion counts at a glance.

**Villagers & delivery.** Four townspeople stand near their homes, each with
a rotating list of potion requests shown as a speech-bubble icon over their
head. Walk up and interact: if you're holding the potion they want, they
react happily, the potion is consumed, and they immediately roll to their
next request. If you don't have it, they politely tell you it's not what
they asked for. Nothing is missable or timed — orders just wait.

**Town layout.** A single town (30×20 tiles) with four villager houses, a
central well, and the witch's own cauldron/cottage, all built from tiled,
procedurally generated wall/roof/door/window/cobblestone pieces. Buildings
and the well are solid (simple AABB collision with axis-sliding so corners
don't feel sticky). Depth (Y-sort) is handled by setting each sprite's
render depth to its Y position, so the witch correctly walks in front of or
behind buildings and villagers depending on position — this is what gives
the "2.5D" read on top of what's otherwise a top-down game.

## Current content

- **10 ingredients** (Moon Petal, Fire Cap, Dew Root, Bat Wing, Honeycomb,
  Nightshade Berry, River Kelp, Ember Dust, Frostberry, Raven Feather)
- **8 potions/recipes** (Healing, Night Vision, Courage, Sleepy, Love
  Charm, Swiftness, Warmth, Invisibility) — a mix of 2- and 3-ingredient
  combinations
- **4 villagers**, each cycling through 3 possible requests
- **14 ingredient spawn points** spread around the map

All of this lives in small, flat data files (see below), so adding a 5th
villager or a 9th potion is a data-only change — no engine code needs to
touch.

## Code architecture

```
src/
  data/          Plain data & constants — no logic
    ingredients.ts   IngredientId union type + name/description/color per ingredient
    potions.ts       PotionId union type + name/description/color per potion
    recipes.ts       The hidden recipe table + findRecipe() lookup (order-independent)
    villagers.ts     Villager definitions: name, colors, position, order pool
    townMap.ts       Map dimensions, house footprints, ingredient spawn points, well/cauldron/player positions
    palette.ts       Shared color palette + tile size / display scale constants

  gfx/           Procedural pixel-art texture generation (the "art department")
    PixelGrid.ts       Core helper: rasterizes a hand-authored grid of characters
                       (one per pixel) into a Phaser texture via fillRect, so
                       edges stay crisp instead of anti-aliased
    WitchSprites.ts    Draws the witch: hat, hair, face, robe, 3 facing
                       directions x 2 walk frames
    VillagerSprites.ts Draws a simplified villager, recolored per NPC
                       (hair/cloth color are parameters)
    TownTiles.ts       Cobblestone (bevelled stone blocks + grout), grass,
                       tudor-style house walls/roof/door/window, well, path
    ItemSprites.ts     Ingredient icons (4 base shapes recolored per item),
                       potion bottles, the cauldron, and explosion/sparkle FX
    UiSprites.ts       HUD icons: journal, inventory pouch, cauldron, close
                       button, checkmark, speech bubble

  entities/      Game objects that live in the world
    Player.ts          Movement, facing/animation state, depth sorting
    Villager.ts        Order state, speech bubble, name tag, deliver/reject FX
    IngredientPickup.ts  A collectible node: bob animation, collect(), respawn timer

  systems/       Cross-cutting state, not tied to any one scene
    GameState.ts       The single source of truth: ingredient counts, potion
                       counts, discovered recipes, and the mix() operation
                       that resolves success/failure. Extends Phaser's
                       EventEmitter so UI can react (inventory-changed,
                       mix-success, mix-failed) without polling.
    SharedInput.ts     A tiny shared vector the on-screen joystick writes to
                       and the town scene reads from each frame

  scenes/        Phaser Scenes (the game's top-level states)
    BootScene.ts       Runs once: generates every texture, creates the
                       GameState, then starts the town
    TownScene.ts       The world: builds ground/houses/well/cauldron/
                       villagers/pickups, owns the player, handles input,
                       collision, proximity checks (near cauldron? near a
                       villager?) and interaction
    UIScene.ts         Runs in parallel with TownScene: HUD buttons,
                       joystick, interact button, toast messages, and hosts
                       the three modal panels

  ui/            HUD panels (built with Phaser game objects, not DOM)
    Panel.ts           Shared parchment-modal chrome (background, title,
                       close button) reused by all three panels below
    JournalPanel.ts    Lists discovered recipes
    InventoryPanel.ts  Lists ingredient/potion counts
    CauldronPanel.ts   The mixing UI: slot selection, Mix button, success/
                       failure feedback and FX
    Joystick.ts        On-screen touch thumbstick

main.ts          Creates the Phaser.Game instance (405x720 logical size,
                  pixelArt: true, FIT scaling) and registers the 3 scenes
```

### Key technical decisions worth knowing about

- **No binary assets.** Every sprite/tile/icon is a small 2D array of
  characters (e.g. `"...HH..."`) mapped to colors and rasterized with
  `fillRect` at 1 pixel per cell, then converted to a texture once via
  `generateTexture`. This keeps the whole game as plain, diffable TypeScript
  and made it possible to build entirely inside a code-only environment —
  but it's also just a legitimate, lightweight way to do retro pixel art
  without an art pipeline.
- **Pixel-perfect rendering.** The Phaser game is configured with
  `pixelArt: true` and the camera uses an integer zoom (3x), so the small
  source textures scale up crisply instead of blurring.
- **Event-driven UI.** `GameState` is a plain `EventEmitter`; panels
  subscribe to `inventory-changed` and re-render themselves rather than
  being manually refreshed by scene code. This is why, e.g., the pouch
  contents update instantly and correctly no matter where an ingredient
  count changed from.
- **Manual collision, not Arcade Physics.** Because the map is simple
  (a handful of rectangular house footprints + the well + cauldron), player
  movement uses straightforward AABB overlap checks with per-axis sliding,
  rather than pulling in Phaser's physics engine — one less system to
  reason about for this scope.
- **Depth = Y position.** Every world sprite sets its render depth to its Y
  coordinate each frame, which is the standard trick for giving a top-down
  game correct front/behind layering without a real 3D engine.

## Running it

```
npm install
npm run dev
```

Open the printed local URL. `npm run build` produces a static production
bundle (just HTML/JS/CSS — deployable anywhere that serves static files).
