# Saves and architecture rules

Moved from the former `AGENTS.md`. The detailed boundaries are in
[docs/ARCHITECTURE.md](../ARCHITECTURE.md); maps per area are in [docs/codebase/](../codebase/README.md).

- Extend the current game through feature modules. Never create another version-numbered source tree for an update.
- The browser entrypoint is `src/ui/app.ts`, current combat lives in `src/game/`, and recovered-run handlers live in `src/legacy/`. Shared models and content are foundations, not another game version.
- Track software releases with Git tags and releases. Version save schemas separately, and isolate legacy compatibility when consolidating code.
- Module moves are behavior-preserving. Validate the seeded save/resume contracts from before the move (`tests/module-compatibility.test.ts`). Changes to balance, run rules and save formats go in separate, reviewed feature changes.
- Preserve resumable runs, credits, unlocks, clears, RNG state and unsettled rewards. Settlement must stay idempotent. Test migrations before changing saves.
- Keep the simulation deterministic and independent of rendering. Cosmetic settings must not alter damage, timing, RNG or entity limits.
- Keep Last Spire's original arcane machinery identity. References inform usability, never copied layouts or artwork. Generated art (PixelLab) follows `docs/art/style.md` once that exists.
- Browser saves belong to their origin. When moving between localhost and the public domain, explain export/import, and don't imply cloud synchronization.
