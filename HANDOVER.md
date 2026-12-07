# HANDOVER: the first file a fresh session reads (last update: 2026-12-07)

Public-safe: branch, tickets, decisions and next steps only.

## State

- `main` includes #48: `docs/art/style.md`, the approved swarmer reference at `public/sprites/enemies/swarmer/south.png`, and `public/sprites/manifest.json`.
- #56 (ws advisory GHSA-37g9-w4hg-h9qr) moves the lockfile from `ws` 8.22.0 to 8.23.1 (a dev-only path through happy-dom). The user authorised Claude to merge that PR.
- Cloud environment `last-spire` runs `npm ci` at session start and allows `api.pixellab.ai` and `www.pixellab.ai`. The PixelLab token is saved as a network secret, and the `mcp__pixellab__*` tools load. The plan is Tier 1: 2,000 generations per cycle, no music or sound effects.

## In flight

- **#56**: ws advisory fix. Claude merges it once checks pass (authorised by the user on 2026-12-07).
- **#49**: next, on `claude/49-sprite-pipeline`. Decisions (2026-12-07): the art style is stored browser-locally (localStorage, default Sprites), 4 directions with walk and idle, and a contact sheet goes to the user for approval before wiring.

## Next steps

Phase 2, the PixelLab sprite revamp. The spec is #47; its decisions comment is dated 2026-11-30.

1. #48 Art style bible + swarmer reference sprite: done (merged).
2. **Next:** #49 Sprite pipeline + swarmers (tracer bullet), `ready-for-agent`.
3. #50 Remaining regular enemies. Blocked by #49.
4. #51 Bosses at 64px. Blocked by #49.
5. #52 Spire and tower sprites. Blocked by #49.
6. #53 Arena ground tileset. Blocked by #49.

To verify the PixelLab tools in a new session, they should appear as `mcp__pixellab__*`. If they don't, check that `.mcp.json` is on the branch.

## Waiting on the user

- Approve the #49 swarmer contact sheet when it is shared in chat.

## Gotchas

- `src/legacy/` is frozen, and `src/render/arena.ts` is shared with it, so sprite hooks go in `src/render/battle.ts`.
- `docs/plans/` is a private path for `check:public`; specs go in GitHub Issues.
- PixelLab's character tool draws only humanoids and quadrupeds from text; enemies use the recipe in docs/art/style.md.
- GitHub access is `gh api` REST only (see docs/tracker.md).
- `grill-me`, `to-spec` and `to-tickets` run only when the user invokes them.
