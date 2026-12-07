# HANDOVER: the first file a fresh session reads (last update: 2026-12-07)

Public-safe: branch, tickets, decisions and next steps only.

## State

- Branch `claude/kind-archimedes-84rt1x` (based on `main` at `e9306b4`), open as PR #46 "chore: adopt Claude workflow". All checks passed.
- On the branch: Claude workflow files, Matt Pocock's skills vendored in `.claude/skills/`, and `.mcp.json` with the PixelLab MCP server (placeholder token).
- Cloud environment `last-spire` runs `npm ci` at session start and allows `api.pixellab.ai` and `www.pixellab.ai`. The PixelLab token is saved as a network secret, and the `mcp__pixellab__*` tools load. The plan is Tier 1: 2,000 generations per cycle, no music or sound effects.

## In flight

- **PR #46**: waiting for the user's review and squash merge. Resume by reading its review comments.

## Next steps

Phase 2, the PixelLab sprite revamp. The spec is #47; its decisions comment is dated 2026-11-30.

1. #48 Art style bible + swarmer reference sprite (`ready-for-agent`). **Start here** once `main` has #46 merged. Branch `claude/48-art-style-bible`.
2. #49 Sprite pipeline + swarmers (tracer bullet). Blocked by #48.
3. #50 Remaining regular enemies. Blocked by #49.
4. #51 Bosses at 64px. Blocked by #49.
5. #52 Spire and tower sprites. Blocked by #49.
6. #53 Arena ground tileset. Blocked by #49.

To verify the PixelLab tools in a new session, they should appear as `mcp__pixellab__*`. If they don't, check that the session's branch includes `.mcp.json`; before #46 merges, `main` doesn't have it.

## Waiting on the user

- Review and squash-merge PR #46.

## Gotchas

- `src/legacy/` is frozen, and `src/render/arena.ts` is shared with it, so sprite hooks go in `src/render/battle.ts`.
- `docs/plans/` is a private path for `check:public`; specs go in GitHub Issues.
- GitHub access is `gh api` REST only (see docs/tracker.md).
- `grill-me`, `to-spec` and `to-tickets` run only when the user invokes them.
