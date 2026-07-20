# Witch's Brew — Game & Code Overview

## What it is

A 2.5D handheld-style pixel game in the visual/gameplay tradition of *The
Legend of Zelda: The Minish Cap* (with a character-art style pushed toward
*Stardew Valley*). The player is a witch living in a small medieval town
bordered by forest to the north. She walks around collecting ingredients,
brings them home to brew potions in her own cottage, and delivers them to
townspeople who've requested them.

The hook: **you don't know which ingredients make which potion until you try
the combination.** Mixing is a small discovery game — get it right and the
recipe is permanently recorded in your journal and the potion goes on your
shelf; get it wrong and the cauldron erupts in a harmless, cartoonish
explosion. Once you've failed a specific combination, the game remembers —
trying that exact combination again is blocked before anything is spent,
with an inline warning.

Built with **Phaser 3 + TypeScript + Vite**. It runs in any browser (desktop
or mobile) with no build step beyond `npm install && npm run dev`, and every
piece of art — the witch, villagers, houses, trees, cobblestones,
ingredients, potions, UI icons, explosion FX, interior furniture — is
generated at startup from hand-authored pixel grids in code. There are no
image files in the project at all.

## Gameplay features & mechanics

**Movement.** WASD/arrow keys, or an on-screen thumbstick (bottom-left) for
touch devices. The witch has directional sprites (down/up/side, mirrored for
left vs. right) and a 2-frame walk cycle.

**World layout.** The map is a vertical strip, north to south:
- **Forest** (top) — dense trees (some vine-draped), forest floor, home to
  most of the woodland ingredients.
- **Plains** — a grassy meadow transition band with wildflowers, home to a
  couple of meadow ingredients.
- **Town** — cobblestone streets, four villager houses around a central
  well, and the witch's own cottage on the west edge, ringed by a few trees.
  A couple of ingredients spawn here too, for convenience.

Buildings, the well, and trees are all solid (simple AABB collision with
per-axis sliding so corners don't feel sticky). Depth (Y-sort) is handled by
setting each sprite's render depth to its Y position, so the witch correctly
walks in front of or behind buildings/trees/villagers depending on position.

**The witch's cottage.** West of town, ringed by trees. Walking up to its
door and interacting steps into a fully decorated interior — its own small
scene, not just a modal — with a writing desk, a hearth, a shelf lined with
decorative (non-collectible) potions and ingredient jars, a rug, and the
cauldron itself. This is where all mixing happens now; stepping back through
the door returns to town at the same spot outside.

**Ingredient collection.** Ingredient nodes are scattered around the forest,
plains, and town. Walking over one auto-collects it into your pouch — no
button press, no menu, just contact. Collected nodes respawn after ~12
seconds.

**Mixing (the core mechanic).** At the cauldron (inside the cottage), choose
up to **3 ingredients** (never more) from your pouch, then hit **Mix!**
- Match a hidden recipe → a potion is brewed, added to inventory, and (if
  new) the recipe is written into your journal with its exact ingredients.
- No match → the cauldron erupts (particle sparks + smoke, camera shake +
  flash, "KABLOOEY!" banner). Ingredients are consumed either way — there's
  a real cost to guessing.
- **Try that same failed combination again** and it's blocked before
  anything is spent: as soon as the matching ingredients are selected the
  Mix button greys out and an inline warning appears ("You've already tried
  this — it didn't work."). This memory persists through saves.
- Recipes are order-independent and use 1–3 ingredients.

**Journal & Inventory.** HUD icons (top-right) open a log of every recipe
you've discovered (with its exact ingredients) and a view of your current
ingredient/potion counts.

**Villagers & delivery.** Four townspeople near their homes each cycle
through a list of potion requests (shown as a speech-bubble icon). Walk up
and interact: right potion → they're delighted, potion consumed, next
request rolls up. Wrong/no potion → polite rejection. Nothing is missable or
timed. Order progress lives in the shared game state (not on the villager
itself), so it survives walking in and out of the cottage or reloading a save.

**Interactive tutorial.** Instead of a popup to read through, choosing "Start
Tutorial" on New Game turns on a persistent, non-blocking banner that watches
what you actually do and advances step by step in real time: walk a short
distance → pick up any ingredient → find and enter the cottage → mix
anything at the cauldron → deliver a potion to a villager. Each step's
instruction updates live; a "Skip ✕" in the corner dismisses it at any point,
and it fades on its own with a "You're all set!" once the last step lands.

**Main menu / Save / Load.** The game opens on a menu (New Game / Continue).
New Game offers the tutorial-or-skip choice above. A Save button in the HUD
serializes the full game state (ingredients, potions, discovered recipes,
failed-combo memory, villager order progress, player position, and which
scene — Town or House — you're in) to `localStorage`; Continue on the menu
restores it into the correct scene.

## Current content

- **10 ingredients** (Moon Petal, Fire Cap, Dew Root, Bat Wing, Honeycomb,
  Nightshade Berry, River Kelp, Ember Dust, Frostberry, Raven Feather)
- **8 potions/recipes** (Healing, Night Vision, Courage, Sleepy, Love
  Charm, Swiftness, Warmth, Invisibility)
- **4 villagers**, each cycling through 3 possible requests
- Ingredient spawns zoned across forest/plains/town (roughly 7/2/2 split by
  ingredient variety, some with duplicate spawn points)

All of this lives in small, flat data files, so adding a 5th villager or a
9th potion is a data-only change.

## Code architecture

```
src/
  data/          Plain data & constants — no logic
    ingredients.ts    IngredientId union type + name/description/color per ingredient
    potions.ts        PotionId union type + name/description/color per potion
    recipes.ts        Hidden recipe table + findRecipe()/comboKey() (order-independent)
    villagers.ts      Villager definitions: name, colors, position, order pool
    townMap.ts        Map dimensions, forest/plains/town zoning, house
                       footprints, witch's house position, tree placements,
                       ingredient spawns, player start
    houseInterior.ts  Layout for the witch's cottage interior room: door,
                       cauldron, desk, hearth, shelf, rug positions, plus
                       which potions/ingredients decorate the shelf
    palette.ts        Shared color palette + tile size / display scale

  gfx/           Procedural pixel-art texture generation
    PixelGrid.ts             Core helper: rasterizes a hand-authored grid of
                              characters into a Phaser texture via fillRect
    WitchSprites.ts          Witch: hat, hair (w/ highlight), face (w/ eye
                              sparkle + blush), robe (w/ belt + fold
                              shading), 3 facing directions x 2 walk frames
    VillagerSprites.ts       Villager sprite, recolored per NPC, same
                              detail pass as the witch (sparkle/highlight/belt)
    TownTiles.ts              Cobblestone, grass, forest floor, plains,
                              tudor-style house walls/roof (terracotta)/
                              door/window (w/ flower box), well, path
    ForestSprites.ts          Tree textures (plain + vine-draped variants)
    ItemSprites.ts             Ingredient icons, potion bottles, cauldron,
                              explosion/sparkle FX
    UiSprites.ts               HUD icons: journal, inventory, cauldron,
                              save, close, checkmark, speech bubble
    HouseInteriorSprites.ts  Interior floor/wall/window, desk, hearth,
                              shelf, rug textures

  entities/      Game objects that live in the world
    Player.ts             Movement, facing/animation state, depth sorting
    Villager.ts           Order state (mirrored into GameState so it
                           survives scene transitions), speech bubble,
                           name tag, deliver/reject FX
    IngredientPickup.ts   Collectible node: bob animation, collect(), respawn

  systems/       Cross-cutting state, not tied to any one scene
    GameState.ts    Single source of truth: ingredient/potion counts,
                     discovered recipes, failed-combo memory (blocks
                     repeats before consuming anything), villager order
                     progress. Extends Phaser's EventEmitter
                     (inventory-changed, mix-success, mix-failed,
                     mix-blocked) so UI reacts without polling.
    SaveGame.ts      localStorage read/write/clear, versioned SaveData
                     shape (includes which scene — Town or House — the
                     player was in)
    SharedInput.ts   Shared vector the on-screen joystick writes to and
                     the active world scene reads from each frame

  scenes/        Phaser Scenes (top-level states)
    BootScene.ts     Generates every texture, then starts the Menu
    MenuScene.ts     New Game (with tutorial-or-skip choice) / Continue —
                     Continue starts whichever scene (Town/House) was saved
    TownScene.ts     The outdoor world: ground/trees/houses/well/witch's-
                     cottage/villagers/pickups, player, input, collision,
                     interaction. Implements WorldScene.
    HouseScene.ts    The witch's cottage interior: room/furniture, the
                     cauldron interaction, door back to Town. Implements
                     WorldScene.
    WorldScene.ts    Shared interface (triggerInteract / getInteractionHint
                     / buildSaveData / getPlayerPosition) so UIScene can
                     drive whichever world scene is currently active, and
                     hand off between them, without caring which it is.
    UIScene.ts       Runs in parallel with whichever world scene is
                     active: HUD, joystick, interact button, toasts, hosts
                     the modal panels, and drives the tutorial guide.

  ui/            HUD panels (Phaser game objects, not DOM)
    Panel.ts             Shared parchment-modal chrome reused by the panels below
    JournalPanel.ts      Discovered recipes
    InventoryPanel.ts    Ingredient/potion counts
    CauldronPanel.ts     Mixing UI — slot selection, Mix button, success/
                         failure/blocked feedback and FX, proactive
                         known-failure warning
    TutorialGuide.ts     The interactive on-screen guide (not a modal) —
                         watches real gameplay events and advances step
                         by step, always skippable
    Joystick.ts           On-screen touch thumbstick

main.ts          Creates the Phaser.Game instance and registers scenes
                 (Boot, Menu, Town, House, UI)
```

### Key technical decisions worth knowing about

- **No binary assets.** Every sprite/tile/icon is a small 2D array of
  characters mapped to colors and rasterized with `fillRect` at 1 pixel per
  cell, then converted to a texture once via `generateTexture`. Keeps the
  whole game as plain, diffable TypeScript with zero asset pipeline.
- **Pixel-perfect rendering.** `pixelArt: true` + integer camera zoom (3x)
  so small source textures scale up crisply instead of blurring. (One real
  bug this caused during development: the cottage interior room was
  initially shorter than the camera viewport at that zoom, leaving a black
  gap below the floor — room height must cover at least
  `screenHeight / zoom / TILE` tiles.)
- **Event-driven UI.** `GameState` is a plain `EventEmitter`; panels and the
  tutorial guide subscribe and react rather than being manually refreshed.
- **Manual collision, not Arcade Physics.** Simple AABB overlap checks with
  per-axis sliding — enough for this scope, one less system to reason about.
- **Depth = Y position.** Every world sprite sets its render depth to its Y
  coordinate each frame — the standard top-down "2.5D" layering trick.
- **Villager order progress lives in `GameState`, not on the `Villager`
  entity.** Entities get destroyed/recreated on scene transitions (e.g.
  walking into the cottage), so anything that needs to survive that has to
  live in the shared state object, not on the instance.
- **One HUD scene, multiple world scenes.** `UIScene` is launched once and
  never torn down between Town and House — each world scene either launches
  it (first time) or rebinds itself onto it (`bindWorldScene`), so the HUD
  doesn't flicker or lose the tutorial guide's progress across a transition.

## Running it

```
npm install
npm run dev
```

Open the printed local URL. `npm run build` produces a static production
bundle (a single self-contained JS file + HTML — deployable anywhere that
serves static files, including as a Claude Artifact by inlining the bundle
into an HTML wrapper).
