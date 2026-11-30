# HANDOVER: the first file a fresh session reads (last update: 2026-11-30)

Public-safe: branch, tickets, decisions and next steps only.

## State

- Branch `claude/kind-archimedes-84rt1x`, based on `main` at `e9306b4` (happy-dom 21.0.4 fix merged).
- Phase 1 (adopt the Claude workflow) is committed on this branch and waiting for a PR and the user's review.
- Cloud environment `last-spire` installs dependencies with `npm ci` at session start.

## In flight

- **Phase 1 PR**: CLAUDE.md, docs/claude/, docs/codebase/, .claude/ agents and skill, tracker conventions; removes AGENTS.md. Resume by checking the PR's review comments.

## Next steps

Phase 2, the PixelLab visual revamp. Decisions dated 2026-11-30:
- Enemies first, then bosses, then spire/towers, then arena tiles, then icons (optional).
- 32px top-down sprites, 64px for bosses, nearest-neighbour scaling, 4 directions with idle/walk.
- A style bible (`docs/art/style.md`) and one approved reference sprite come first, and a contact sheet is approved before integration.
- A cosmetic setting "Art style: Sprites / Classic", with Sprites as the default. Classic is the fallback, including when an image fails to load. PNGs go in `public/sprites/` with a manifest recording prompt, seed and date.
- There must be no simulation or save-rule impact. The render hook goes in `src/render/battle.ts` (see docs/codebase/render.md).

Steps:
1. The spec issue and ticket issues for Phase 2: created after the user approves the list.
2. Environment: allow `api.pixellab.ai` (and `www.pixellab.ai`), and save the PixelLab token as a network secret. Both are approval prompts.
3. Add `.mcp.json` with the `pixellab` HTTP server and a placeholder Bearer token, then start a fresh session so it loads.
4. Ticket 1: the style bible and reference sprite.

## Waiting on the user

- Review the Phase 1 PR.
- Confirm that a fresh session lists Matt Pocock's skills (`grill-me`, `to-spec`, `to-tickets`, `tdd`). If not, install them with `/plugin`.
- The PixelLab API token, entered through the secure credential form, never in chat.

## Gotchas

- `src/legacy/` is frozen, and `src/render/arena.ts` is shared with it.
- `docs/plans/` is a private path for `check:public`; specs go in GitHub Issues.
