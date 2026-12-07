# HANDOVER: the first file a fresh session reads (last update: 2026-12-07)

Public-safe: branch, tickets, decisions and next steps only.

## State

- `main` includes #48 (style guide and swarmer reference) and #56 (the `ws` advisory fix; main CI green).
- Branch `claude/49-sprite-pipeline` holds #49:
  - The sprite atlas (`src/render/sprites.ts`) and the browser-local Art style setting (`src/ui/art-style.ts`).
  - The optional `drawBody` hook in `ArenaRenderer.enemy`.
  - Swarmer rotations plus walk (10 fps) and idle (6 fps) loops, manifest v2, the patch note `sprite-art-swarmers`, and docs.
- Cloud environment `last-spire` runs `npm ci` at session start and allows `api.pixellab.ai` and `www.pixellab.ai`. The PixelLab token is saved as a network secret, and the `mcp__pixellab__*` tools load. The plan is Tier 1: 2,000 generations per cycle.

## In flight

- **#49 PR**: waiting for the user's review and squash merge. The art was approved on 2026-12-07 (Decisions comment on #49). In-game QA screenshots were shared in chat.

## Next steps

Phase 2, the PixelLab sprite revamp. The spec is #47.

1. #48 Style guide + reference: done.
2. #49 Sprite pipeline + swarmers: in review.
3. **Next:** #50 Remaining regular enemies (`blocked` until #49 merges; then relabel `ready-for-agent`). Each kind follows the recipe in docs/art/style.md, and adding it is only art plus a manifest entry: the atlas picks up any `kind`.
4. #51 Bosses at 64px, #52 Spire and tower sprites (needs a tower hook like `drawBody`), #53 Arena ground tileset. Each is blocked by #49.

## Waiting on the user

- Review and squash-merge the #49 PR.

## Gotchas

- `src/legacy/` is frozen, and `src/render/arena.ts` is shared with it. Sprite hooks are optional parameters that legacy callers never pass.
- CI (`checks.yml`) runs only on pushes to `main`, so PRs get no check runs. Run the CLAUDE.md checks locally and check main's run after a merge.
- PixelLab files: download through the character ZIP on `api.pixellab.ai`. The image CDN host is not allowed.
- PixelLab's character tool draws only humanoids and quadrupeds from text; enemies use the recipe in docs/art/style.md.
- `docs/plans/` is a private path for `check:public`; specs go in GitHub Issues.
- GitHub access is `gh api` REST only (see docs/tracker.md).
- `grill-me`, `to-spec` and `to-tickets` run only when the user invokes them.
