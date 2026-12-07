# Last Spire

## About this app

An original single-player browser roguelite: the player builds one ancient arcane
machine (the spire) and holds it against waves of enemies. TypeScript, Canvas 2D, Vite,
IndexedDB saves, and an optional Node account API in `server/` (sign-in, cloud saves,
Endless rankings). Visuals are drawn in code today; a PixelLab sprite revamp is planned
(see HANDOVER.md). Key terms are in [docs/codebase/glossary.md](docs/codebase/glossary.md).

## Commands

| Task | Command |
| --- | --- |
| Install | `npm ci` |
| Dev server | `npm run dev` (binds 127.0.0.1) |
| Tests | `npm test -- --maxWorkers=1 --reporter=dot` and `python3 -m unittest discover -s hosting/tests` |
| Type check + build | `npm run build` |
| Public-content guard | `npm run check:public` |
| Dependency audit | `npm run check:dependencies` |
| Secret scan (after build) | `npm run check:secrets` |

## Session start

1. Read `HANDOVER.md`. When the user says "continue", resume from it.
2. Update `HANDOVER.md` after every commit and every subagent result.
3. When the user says "handover", use the `handover` skill and stop.

## Always (agreed with the user on 2026-11-30)

1. The user states the goal; Claude proposes the solution.
2. Plan before code: no code changes until the plan is agreed.
3. Grill when a decision is needed. Every question comes with a recommended answer. Batch up to about 4 independent questions and ask dependent ones only once their answer is in. Never guess a product decision.
4. Tickets are GitHub Issues on YMaximum/last-spire ([docs/tracker.md](docs/tracker.md)). Record every decision in the ticket, dated.
5. One ticket goes on a `claude/<issue>-<slug>` branch from current `main`, in one PR with `Closes #n`. The user reviews and squash-merges. Never merge, enable auto-merge, publish, deploy or force-push.
6. Tests: write a failing test first where it applies, and show a regression test failing before the fix.
7. Before handover, run the checks in Commands and report real output only.
8. Docs and the codebase map change in the same commit as the code. Visible changes get an entry in `src/content/patch-notes.ts`.
9. Never delegate commits, pushes, PR bodies, tracker writes, migrations, auth/secrets, or questions for the user.
10. Security ownership is part of every change: [docs/claude/security.md](docs/claude/security.md).

## Read when relevant

| When | Read |
| --- | --- |
| Workflow details, skills, PR rules | [docs/claude/workflow.md](docs/claude/workflow.md) |
| Delegating to subagents | [docs/claude/agents.md](docs/claude/agents.md) |
| Secrets, public content, scanners | [docs/claude/security.md](docs/claude/security.md) |
| Saves, migrations, determinism | [docs/claude/saves-and-architecture.md](docs/claude/saves-and-architecture.md) |
| Validation, VPS limits, releases | [docs/claude/releases.md](docs/claude/releases.md) |
| Codebase overview | [docs/codebase/README.md](docs/codebase/README.md) |
| Simulation (`src/game/`) | [docs/codebase/game.md](docs/codebase/game.md) |
| Rendering and sprites (`src/render/`) | [docs/codebase/render.md](docs/codebase/render.md) |
| Generating or reviewing art (PixelLab) | [docs/art/style.md](docs/art/style.md) |
| Saves (`src/persistence/`) | [docs/codebase/persistence.md](docs/codebase/persistence.md) |

Before touching an area that has no map yet, write its map with
[docs/codebase/_AREA_TEMPLATE.md](docs/codebase/_AREA_TEMPLATE.md) in the same change.

## Gotchas

- `src/legacy/` is frozen. It resumes old saves, and its seeded hashes must not change. Don't reskin or refactor it.
- The simulation is deterministic and independent of rendering. Cosmetic settings (including art style) must never change damage, timing, RNG or entity limits.
- `scripts/check-public.mjs` fails on tracked files under `.private/`, `docs/plans/`, `reports/` and other private paths, and on absolute home-directory paths. Specs go in GitHub Issues; analysis output stays in ignored `.private/`.
- GitHub in cloud sessions: only `gh api` REST works (GraphQL is refused, so `gh pr`/`gh issue` fail). See [docs/tracker.md](docs/tracker.md).
- QA screenshots never go into Git. Share them in chat.

<sub>Adopted from YMaximum/claude-workflow-kit on 2026-11-30; replaces the former Codex AGENTS.md.</sub>
