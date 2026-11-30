# Area: game (simulation)

## Purpose

The current run simulation: waves, enemies, weapons, cards, fusions, evolution, the shop and
encounters. It is deterministic, has no DOM, and doesn't import `render/`, `persistence/`
or `ui/`.

## Entry points

- `src/game/engine.ts`: `createRun`, `acquireCard`, `previewCard`, `getWeaponStats`, `activeSynergies`, `random`, `TICK` (1/30 s), `finalWave`, `bossWave`, `isModern` (rulesVersion 3).
- `src/game/clock.ts`: bounded fixed-tick catch-up, driven by `ui/page-loop.ts`.
- `src/game/types.ts`: `RunV3`, `RunOptions`, `RunMode`.

## Key files

| File | Job |
| --- | --- |
| `engine.ts` | Core loop, combat and card logic (largest file, about 3.2k lines) |
| `arsenal.ts` | Hooks for the twelve support families (`arsenalVersion: 2` runs only) |
| `evolution.ts` | Evolution decisions and bounded combat hooks for the fourteen tower paths |
| `encounters.ts` | Encounter casts, phases, recovery and barriers (`encounterVersion: 2`) |
| `stage-progress.ts` | Stage access and clears, shared by immediate clears and settlement |
| `shop-healing.ts` | Repair prices and quotes (`shopVersion: 2`) |
| `boss-threat.ts`, `damage-feedback.ts`, `fusion-offers.ts`, `controls.ts`, `bestiary.ts` | Smaller feature hooks |

## Flow

`createRun` builds the state from content and the seed. Each tick advances enemies,
weapons, projectiles and encounters through engine callbacks into the feature modules.
Decisions (cards, evolution, shop) pause the simulation until the UI resolves them.

## Patterns

- Feature modules get engine callbacks; they never import rendering or storage.
- New rules are gated by per-run version flags, so old runs keep their rules through settlement.
- All randomness goes through `random(s)` on run state, never `Math.random`.

## Tests

`tests/engine.test.ts`, `regressions.test.ts`, `module-compatibility.test.ts` (seeded
hashes), `encounters.test.ts`, `arsenal-*.test.ts`, `evolution-*.test.ts`. To run one alone:
`npx vitest run tests/engine.test.ts`.

## Gotchas

- Changing RNG call order, serialized IDs or combat numbers changes seeded hashes. That is a balance or rules change and needs its own reviewed ticket.
- Recovered pre-XP and classic runs are delegated to `src/legacy/` (frozen).
