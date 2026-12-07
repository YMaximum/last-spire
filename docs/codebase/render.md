# Area: render (Canvas 2D presentation)

## Purpose

Paints run state onto the arena canvas. It reads only, never mutates state or consumes RNG,
and all combat dimensions and timings come from state. This is where PixelLab sprites will
plug in.

## Entry points

- `src/render/battle.ts`: `BattleRenderer`, created once in `ui/app.ts` (`new BattleRenderer(canvas)`), with `draw(run, settings: SettingsV2)`, `resize()` and `dispose()`.
- `src/render/arena.ts`: `ArenaRenderer`, the original pixel-art scene (cached ground, the tower and the enemy silhouettes). The current game reaches it through the `PixelScene` interface in `battle.ts`. **The frozen classic mode (`src/legacy/classic/main.ts`) uses it directly**, and so does `legacy/runeforged/render.ts`.

## Key files

| File | Job |
| --- | --- |
| `battle.ts` | Current renderer: terrain, projectiles, fusion visuals, evolution, the enemy dispatch, shields, damage labels |
| `arena.ts` | Shared pixel scene: palettes (`ELEMENT`, `TOWER`, `PALETTES`), ground cached offscreen, `tower()`, `enemy()` |
| `encounters.ts` | Code-drawn sprites for encounter archetypes (`hasEncounterSprite`, `drawEncounterSprite`) |
| `damage-numbers.ts` | Floating damage labels |
| `performance.ts` | Frame sampling to adapt detail |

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
`public/sprites/manifest.json` with their provenance. The look they must match, and the
generation recipe, are in [docs/art/style.md](../art/style.md). So far only the swarmer
reference (`enemies/swarmer/south.png`) exists, and nothing draws it yet (#49).

## Planned sprite hook

Add sprites at the enemy and tower dispatch in `battle.ts`, falling back to the existing
code-drawn path when a sprite isn't loaded or the art style is Classic. Don't change
`ArenaRenderer`'s output, because legacy modes depend on it.

## Tests

`tests/boss-threat-ui.test.ts`, `tests/evolution-icons.test.ts`, and the render-adjacent UI
tests. Visual checks use Playwright screenshots shared in chat.

## Gotchas

- Never read RNG from run state or write to it here. Use `this.time` or a local deterministic hash for cosmetic variation.
- `arena.ts` is shared with frozen legacy code, so changes there show up in classic mode.
