# Area: render (Canvas 2D presentation)

## Purpose

Paints run state onto the arena canvas. It reads only, never mutates state or consumes RNG,
and all combat dimensions and timings come from state. This is where PixelLab sprites will
plug in.

## Entry points

- `src/render/battle.ts`: `BattleRenderer`, created once in `ui/app.ts` (`new BattleRenderer(canvas)`), with `draw(run, settings: SettingsV2)`, `resize()` and `dispose()`.
- `src/render/arena.ts`: `ArenaRenderer`, the original pixel-art scene (cached ground, the tower and the enemy silhouettes). The current game reaches it through the `PixelScene` interface in `battle.ts`. **The frozen classic mode (`src/legacy/classic/main.ts`) uses it directly**, and so does `legacy/runeforged/render.ts`.

## Key files

| File                | Job                                                                                                                            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `battle.ts`         | Current renderer: terrain, projectiles, fusion visuals, evolution, the enemy dispatch, shields, damage labels                  |
| `arena.ts`          | Shared pixel scene: palettes (`ELEMENT`, `TOWER`, `PALETTES`), ground cached offscreen, `tower()`, `enemy()`                   |
| `encounters.ts`     | Code-drawn sprites for encounter archetypes (`hasEncounterSprite`, `drawEncounterSprite`)                                      |
| `sprites.ts`        | PixelLab sprite atlas: `loadSpriteAtlas`, `SpriteAtlas.frame`, `facing`, `frameAt`, `drawSpriteBody`. Imports only model types |
| `damage-numbers.ts` | Floating damage labels                                                                                                         |
| `performance.ts`    | Frame sampling to adapt detail                                                                                                 |

## Flow

`BattleRenderer.draw` does the following, in order: terrain, then the background visuals
and projectiles, then the tower (`pixel.tower`, or `monolith`) and evolution overlays, then
enemies sorted by `y` (each goes to `drawEncounterSprite` if `hasEncounterSprite`, otherwise
to `pixel.enemy`), then the shield, the foreground visuals and the damage labels. The world
is 1000×800, centred on (500, 400) and scaled to fit the canvas.

## Patterns

- Expensive art is cached in offscreen canvases (ground, glows, fusion marks).
- Detail and intensity follow `settings.effects`, `settings.intensity` and `reducedMotion`, which are presentation only.
- Enemy size comes from `radius` in `src/content/enemies.ts`: 9 for swarmers, 13 armored, 19 elites, about 29–35 bosses.

## Sprite assets

PixelLab sprites live in `public/sprites/` (served as `/sprites/…`), listed in
`public/sprites/manifest.json` (schema v2) with their provenance. The look they must match,
the generation recipe and the manifest format are in [docs/art/style.md](../art/style.md).
Swarmers have 4 facings with walk and idle loops.

## Sprite hook

- `ui/app.ts` calls `loadSpriteAtlas(import.meta.env.BASE_URL)` at startup and passes the atlas to `BattleRenderer.setSprites(atlas, style)`. The **Art style** setting (Sprites / Classic) is stored browser-locally by `ui/art-style.ts` (`last-spire:art-style`), outside `SettingsV2` and the save format.
- `ArenaRenderer.enemy` takes an optional `drawBody(c, e, size)`. It is called inside the translated, bobbed context and returns true when it painted the body. The shadow, telegraphs, status marks and health bar stay shared. Legacy modes never pass it, so their output is unchanged.
- `BattleRenderer` passes `spriteBody`, which draws the atlas frame when the style is Sprites and a frame is loaded, and otherwise returns false (classic). Encounter archetypes keep their own painters.
- Animation time is `this.time` (run time, 0 under reduced motion) plus a per-enemy phase from `e.id`. Nothing reads RNG or writes state.
- For a tower sprite later, add the same kind of hook at the tower dispatch.

## Tests

`tests/sprites.test.ts` (atlas, facing, frame timing, manifest PNG checks and the `drawBody`
hook's call log), `tests/art-style.test.ts` (preference and the presentation boundary),
`tests/boss-threat-ui.test.ts`, `tests/evolution-icons.test.ts`, and the render-adjacent UI
tests. Visual checks use Playwright screenshots shared in chat.

## Gotchas

- Never read RNG from run state or write to it here. Use `this.time` or a local deterministic hash for cosmetic variation.
- `arena.ts` is shared with frozen legacy code, so changes there show up in classic mode.
