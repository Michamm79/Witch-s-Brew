# Witch's Brew — Game & Code Overview

*Last updated mid-session, in the middle of a feature batch — see "In
progress right now" near the end for exactly what's done vs. still wired up.*

## What it is

A 2.5D handheld-style pixel game in the visual/gameplay tradition of *The
Legend of Zelda: The Minish Cap* (with a character-art style pushed toward
*Stardew Valley*). The player is a witch living in a small medieval town
bordered by forest to the north. She walks around collecting ingredients,
brings them home to brew potions, and delivers them to townspeople who've
requested them.

The hook: **you don't know which ingredients make which potion until you try
the combination.** Mixing is a small discovery game — get it right and the
recipe is permanently recorded in your journal and the potion goes on your
shelf; get it wrong and the cauldron erupts in a harmless, cartoonish
explosion. Once you've failed a specific combination, the game remembers —
trying that exact combination again is blocked with a warning instead of
wasting ingredients a second time.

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
  well, and the witch's own cottage on the west edge, ringed by a few trees
  ("surrounded by nature"). A couple of ingredients spawn here too, for
  convenience.

Buildings, the well, and trees are all solid (simple AABB collision with
per-axis sliding so corners don't feel sticky). Depth (Y-sort) is handled by
setting each sprite's render depth to its Y position, so the witch correctly
walks in front of or behind buildings/trees/villagers depending on position.

**Ingredient collection.** Ingredient nodes are scattered around the forest,
plains, and town. Walking over one auto-collects it into your pouch — no
button press, no menu, just contact. Collected nodes respawn after ~12
seconds.

**Mixing (the core mechanic).** At the cauldron, choose up to **3
ingredients** (never more) from your pouch, then hit **Mix!**
- Match a hidden recipe → a potion is brewed, added to inventory, and (if
  new) the recipe is written into your journal with its exact ingredients.
- No match → the cauldron erupts (particle sparks + smoke, camera shake +
  flash, "KABLOOEY!" banner). Ingredients are consumed either way — there's
  a real cost to guessing.
- **Try that same failed combination again** and it's blocked before
  anything is spent: the Mix button greys out and an inline warning appears
  ("You've already tried this — it didn't work."). This memory persists
  through saves.
- Recipes are order-independent and use 1–3 ingredients.

**Journal & Inventory.** HUD icons (top-right) open a log of every recipe
you've discovered (with its exact ingredients) and a view of your current
ingredient/potion counts.

**Villagers & delivery.** Four townspeople near their homes each cycle
through a list of potion requests (shown as a speech-bubble icon). Walk up
and interact: right potion → they're delighted, potion consumed, next
request rolls up. Wrong/no potion → polite rejection. Nothing is missable or
timed.

**Main menu / Save / Load.** The game opens on a menu (New Game / Continue).
New Game currently offers a choice to play a popup-style multi-page "How to
Play" tutorial or skip it (**this is being replaced — see in-progress
section**). A Save button in the HUD serializes the full game state
(ingredients, potions, discovered recipes, failed-combo memory, villager
order progress, player position, and which scene you're in) to
`localStorage`; Continue on the menu restores it.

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
    houseInterior.ts  Layout for the witch's cottage interior room (NEW,
                       see in-progress section)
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
    ItemSprites.ts            Ingredient icons, potion bottles, cauldron,
                              explosion/sparkle FX
    UiSprites.ts               HUD icons: journal, inventory, cauldron,
                              save, close, checkmark, speech bubble
    HouseInteriorSprites.ts  Interior floor/wall/window, desk, hearth,
                              shelf, rug (NEW, see in-progress section)

  entities/      Game objects that live in the world
    Player.ts             Movement, facing/animation state, depth sorting
    Villager.ts           Order state (index also mirrored into GameState
                           so it survives scene transitions), speech
                           bubble, name tag, deliver/reject FX
    IngredientPickup.ts   Collectible node: bob animation, collect(), respawn

  systems/       Cross-cutting state, not tied to any one scene
    GameState.ts    Single source of truth: ingredient/potion counts,
                     discovered recipes, failed-combo memory (now blocks
                     repeats), villager order progress. Extends Phaser's
                     EventEmitter (inventory-changed, mix-success,
                     mix-failed, mix-blocked) so UI reacts without polling.
    SaveGame.ts      localStorage read/write/clear, versioned SaveData
                     shape (now includes which scene — Town or House —
                     the player was in)
    SharedInput.ts   Shared vector the on-screen joystick writes to and
                     the active world scene reads from each frame

  scenes/        Phaser Scenes (top-level states)
    BootScene.ts     Generates every texture, then starts the Menu
    MenuScene.ts     New Game (with tutorial-or-skip choice) / Continue
    TownScene.ts     The outdoor world: ground/trees/houses/well/witch's-
                     house/villagers/pickups, player, input, collision,
                     interaction
    HouseScene.ts    NEW — the witch's cottage interior (see below)
    UIScene.ts       Runs in parallel with whichever world scene is
                     active: HUD, joystick, interact button, toasts, and
                     hosts the modal panels

  ui/            HUD panels (Phaser game objects, not DOM)
    Panel.ts             Shared parchment-modal chrome reused by the panels below
    JournalPanel.ts      Discovered recipes
    InventoryPanel.ts    Ingredient/potion counts
    CauldronPanel.ts     Mixing UI — slot selection, Mix button, success/
                         failure/blocked feedback and FX
    TutorialPanel.ts     The OLD popup-style multi-page tutorial — being
                         replaced (see in-progress section)
    Joystick.ts           On-screen touch thumbstick

main.ts          Creates the Phaser.Game instance and registers scenes
```

### Key technical decisions worth knowing about

- **No binary assets.** Every sprite/tile/icon is a small 2D array of
  characters mapped to colors and rasterized with `fillRect` at 1 pixel per
  cell, then converted to a texture once via `generateTexture`. Keeps the
  whole game as plain, diffable TypeScript with zero asset pipeline.
- **Pixel-perfect rendering.** `pixelArt: true` + integer camera zoom (3x)
  so small source textures scale up crisply instead of blurring.
- **Event-driven UI.** `GameState` is a plain `EventEmitter`; panels
  subscribe and re-render themselves rather than being manually refreshed.
- **Manual collision, not Arcade Physics.** Simple AABB overlap checks with
  per-axis sliding — enough for this scope, one less system to reason about.
- **Depth = Y position.** Every world sprite sets its render depth to its Y
  coordinate each frame — the standard top-down "2.5D" layering trick.
- **Villager order progress lives in `GameState`, not on the `Villager`
  entity.** Entities get destroyed/recreated on scene transitions (e.g.
  walking into the house), so anything that needs to survive that has to
  live in the shared state object, not on the instance.

## Running it

```
npm install
npm run dev
```

Open the printed local URL. `npm run build` produces a static production
bundle (a single self-contained JS file + HTML — deployable anywhere that
serves static files, including as a Claude Artifact by inlining the bundle
into an HTML wrapper).

---

## In progress right now

The user asked for three things in the same message:

1. **Replace the popup-style tutorial with a real step-by-step walkthrough**
   — a non-blocking on-screen guide that watches what the player actually
   does (move, pick up an ingredient, enter the house, mix, deliver) and
   advances automatically, always skippable. **Not started yet.** The old
   `ui/TutorialPanel.ts` (multi-page modal) still exists and is still what's
   wired up via `MenuScene`'s "Start Tutorial" choice.

2. **Block repeated failed combinations with a warning.** **Done.**
   - `data/recipes.ts` exports `comboKey()` (was a private `normalizedKey`).
   - `systems/GameState.ts`: `failedCombosTried` now blocks a repeat
     combination in `mix()` before consuming anything, returns
     `{ alreadyKnownBad: true }`, emits `mix-blocked`. Persisted through
     save/load.
   - `ui/CauldronPanel.ts`: proactively greys out the Mix button and shows
     an inline warning the moment the selected ingredients match a known
     failure (doesn't even require hitting Mix to find out); also handles
     the defensive case where `mix()` itself reports `alreadyKnownBad`.
   - Typechecked clean; not yet re-verified live in browser since the
     House work below currently leaves the build broken (see next).

3. **A witch's house west of town, entered from outside, decorated inside
   (desk, kitchen/hearth, potion shelf, decorative ingredient jars), that
   now hosts the cauldron/mixing station instead of an outdoor cauldron.**
   **Partially wired — build is currently broken.** Done so far:
   - `data/townMap.ts`: added `WitchHouse` (position/footprint, west edge)
     and `WitchHouseDoor`; removed the old standalone `CauldronSpot`; added
     a small tree cluster around the house for "surrounded by nature".
   - `data/houseInterior.ts` (new): room layout — door, cauldron, desk,
     hearth, shelf, rug positions, plus which potions/ingredients decorate
     the shelf (purely visual, not collectible).
   - `gfx/HouseInteriorSprites.ts` (new): floor, wall, wall-with-window,
     desk (with book), hearth, empty shelf backdrop, rug textures.
   - `scenes/WorldScene.ts` (new): a shared interface
     (`triggerInteract` / `getInteractionHint` / `buildSaveData`) so
     `UIScene` can drive whichever world scene — Town or House — is
     currently active without caring which.
   - `scenes/HouseScene.ts` (new): builds the room, places furniture +
     decorative shelf items, cauldron interaction (opens the same
     `CauldronPanel` via `UIScene`), door interaction to exit back to
     Town. Implements `WorldScene`.
   - `systems/GameState.ts`: added `getVillagerOrder`/`setVillagerOrder`
     so villager progress is readable/saveable even while the player is
     inside the house (where no `Villager` entities exist).
   - `systems/SaveGame.ts`: `SaveData` now carries `scene: "Town" | "House"`
     instead of a separate `villagerOrders` field (that now lives inside
     the snapshot itself).

   **Still to do to get back to a working build:**
   - `scenes/TownScene.ts` still imports the now-deleted `CauldronSpot` and
     still has its own `buildCauldron()`/`cauldronPos`/`nearCauldron` — all
     of that needs to be replaced with a `buildWitchHouse()` (bigger house
     exterior + door interaction that starts `HouseScene`) and the
     interact/hint logic updated accordingly. It also needs to implement
     `WorldScene`, use `gameState.getVillagerOrder/setVillagerOrder`
     instead of the old per-instance-only order tracking, handle a
     `spawnAt` param (for re-entering town from the house door) alongside
     `loadSave`, and update `buildSaveData()` to include `scene: "Town"`.
   - `scenes/UIScene.ts` needs its `townScene: TownScene` field generalized
     to `worldScene: WorldScene`, plus a `bindWorldScene()` method and a
     `notifyEnteredHouse()` hook (for the future interactive tutorial) so
     it can be handed off between Town and House without being destroyed
     (it should keep running continuously so the HUD doesn't flicker).
   - `scenes/MenuScene.ts` needs to start `"House"` instead of `"Town"` on
     Continue when the save says `scene: "House"`.
   - `scenes/BootScene.ts` needs to call `generateHouseInteriorTextures()`.
   - `main.ts` needs `HouseScene` added to the scene list.
   - Then: full playtest (enter house, decorate check, mix inside, exit,
     save/load in both scenes), rebuild, republish the Artifact demo, and
     produce a fresh source zip.

**Recommended next step if resuming in a new session:** finish the
"still to do" list above first (it's mechanical, ties directly to what's
already written) to get back to a clean build, *then* tackle the
interactive tutorial rewrite, which is unstarted and more open-ended.
