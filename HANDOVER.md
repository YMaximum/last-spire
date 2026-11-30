# HANDOVER: the first file a fresh session reads (last update: 2026-11-30)

Public-safe: branch, tickets, decisions and next steps only.

## State

- Branch `claude/kind-archimedes-84rt1x` (based on `main` at `e9306b4`), open as PR #46 "chore: adopt Claude workflow". All checks passed.
- On the branch: Claude workflow files, Matt Pocock's skills vendored in `.claude/skills/`, and `.mcp.json` with the PixelLab MCP server (placeholder token).
- Cloud environment `last-spire` runs `npm ci` at session start and allows `api.pixellab.ai` and `www.pixellab.ai`.

## In flight

- **PR #46**: waiting for the user's review and squash merge. Resume by reading its review comments.

## Next steps

Phase 2, the PixelLab sprite revamp. The spec is #47; its decisions comment is dated 2026-11-30.

1. #48 Art style bible + swarmer reference sprite. **Start here** once the PixelLab token is saved and `main` has #46 merged. Branch `claude/48-art-style-bible`.
2. #49 Sprite pipeline + swarmers (tracer bullet). Blocked by #48.
3. #50 Remaining regular enemies. Blocked by #49.
4. #51 Bosses at 64px. Blocked by #49.
5. #52 Spire and tower sprites. Blocked by #49.
6. #53 Arena ground tileset. Blocked by #49.

To verify the PixelLab tools in a new session, they should appear as `mcp__pixellab__*`. If they don't, check that the token is saved for `api.pixellab.ai` and that the session's branch includes `.mcp.json`.

## Waiting on the user

- Review and merge PR #46.
- Save the PixelLab API token as a network secret: the cloud environment menu (`last-spire`) → Edit → Network secrets, host `api.pixellab.ai`, header `Authorization: Bearer <token>`. Then start a new session. Never paste the token into chat.
- Create the labels `ready-for-agent` (5e5eea), `needs-triage` (f6b100) and `blocked` (db2828). The session's GitHub tools can't create labels. Once they exist, Claude labels #48–#53.

## Gotchas

- `src/legacy/` is frozen, and `src/render/arena.ts` is shared with it, so sprite hooks go in `src/render/battle.ts`.
- `docs/plans/` is a private path for `check:public`; specs go in GitHub Issues.
- `grill-me`, `to-spec` and `to-tickets` run only when the user invokes them.
