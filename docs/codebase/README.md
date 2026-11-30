# Codebase map

## Purpose

Last Spire is a single-player browser roguelite. One arcane spire stands in the centre of a
1000×800 arena while waves of enemies converge on it. Between waves the player picks cards
(weapons and supports), fuses them, evolves the tower and spends scrap in the shop. Runs are
Quick (50 waves), Normal (100) or Endless. Progress (credits, runes, stage clears, bestiary,
evolutions) lives in IndexedDB. An optional account API adds sign-in, cloud saves and
Endless rankings.

## Layout

| Path | Job |
| --- | --- |
| `src/ui/` | App shell: `app.ts` is the browser entrypoint; movable windows, panels, the inspector, SVG icons and CSS |
| `src/game/` | Current fixed-tick simulation (`engine.ts`, `TICK = 1/30`) and its feature hooks ([game.md](game.md)) |
| `src/content/` | Data: card catalog, enemies and stage rosters, evolutions, arsenal expansion, patch notes |
| `src/model/` | Shared types for content, combat and serialized saves |
| `src/render/` | Canvas 2D presentation, read-only over run state ([render.md](render.md)) |
| `src/persistence/` | Save validation, migration, IndexedDB storage and settlement ([persistence.md](persistence.md)) |
| `src/account/` | Optional sign-in, device cache, cloud sync and leaderboard UI |
| `src/telemetry/` | Opt-in, browser-local gameplay observations |
| `src/legacy/` | **Frozen.** Classic and pre-XP (runeforged) engines that resume old saves |
| `server/` | Node account API: Google identity, SQLite store, leaderboards, backups |
| `hosting/` | Python/shell release tooling for the VPS, with tests in `hosting/tests/` |
| `scripts/` | Build, public/secret guards, balance audits, QA fixtures, icon contact sheet |
| `tests/` | Vitest suites (happy-dom + fake-indexeddb); `v2-*`/`v3-*` names refer to save-rule contracts |

## Data flow

`ui/app.ts` loads the save (`persistence/storage.ts`), then creates or resumes a run
(`game/engine.ts createRun`). `ui/page-loop.ts` drives `game/clock.ts`, which advances
the simulation in fixed ticks. After each frame, `render/battle.ts BattleRenderer.draw(run, settings)`
paints the state, and decisions (cards, shop, evolution) open windows in `ui/`. At a save
point or the end of the run, `persistence` validates and writes the checkpoint. Settlement
adds rewards exactly once. Rendering never writes state, and the simulation never reads
settings that are cosmetic only.

## Critical flows

- **Save/resume**: every supported save generation goes through one validator (also used by the account API). Old runs dispatch to `src/legacy/` engines.
- **Settlement**: idempotent; duplicate settlement must not grant twice.
- **Determinism**: seeded RNG lives in run state (`engine.ts random`). `tests/module-compatibility.test.ts` pins seeded checkpoint hashes.

## External systems

Google sign-in (server-side token checks), the optional same-origin account API, Google
Fonts in the browser, and the gitleaks binary download in `check:secrets`. PixelLab will be
used for asset generation at development time only; players' browsers never call it.

## Direction

Phase 2 replaces the code-drawn enemies, towers and arena with PixelLab sprites behind a
cosmetic art-style setting. See `HANDOVER.md` and the GitHub issues.

The detailed history and compatibility boundaries are in [docs/ARCHITECTURE.md](../ARCHITECTURE.md).
