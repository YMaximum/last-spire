# Workflow agreement (details)

Agreed with the user on 2026-11-30, adapted from YMaximum/claude-workflow-kit. Change
this file only by agreement, and date the change.

## Discuss first

- The user describes the goal. Claude grills: numbered questions, each with a recommended answer, up to about 4 independent questions per round, dependent ones only after their answer is in. This batching rule overrides "one question at a time" in any installed grill skill.
- Grilling happens before implementation, again whenever implementation hits an open question, and after the user's manual review.
- Facts Claude can look up go to a subagent ([agents.md](agents.md)); only decisions go to the user.

## Pipeline

describe → grill → spec → tickets → implement → PR → grill on review → fixes → the user merges.

- **Spec**: a parent GitHub issue (Problem, Solution, User stories, Implementation decisions, Testing decisions, Out of scope).
- **Tickets**: child issues, each a vertical slice that can be demoed and fits one session. Show them as a numbered list for approval before creating them.
- **Implement**: in a fresh session, read `HANDOVER.md` and the whole ticket, plus `docs/codebase/<area>.md` for every area touched.

## Skills

Matt Pocock's skills are vendored in `.claude/skills/` from mattpocock/skills@255351f
(MIT, see `.claude/skills/MATT-POCOCK-LICENSE`), so every session, cloud ones included,
loads them. Each copy notes its local changes at the top. `grill-me`, `to-spec` and
`to-tickets` run only when the user invokes them (for example `/grill-me`). To update the
copies, re-copy from upstream and keep the local-change notes.

| Role | Skill | Fallback if missing |
| --- | --- | --- |
| Grill | `grill-me` (engine: `grilling`); `grill-with-docs` when terms need pinning down | The Discuss first rules above |
| Spec | `to-spec` | Write the spec issue with the sections listed under Pipeline |
| Tickets | `to-tickets` | Vertical slices, numbered list for approval, then create the issues |
| Implement | `tdd` | Failing test → implementation → full checks → commit |
| Architecture | `improve-codebase-architecture` | Ask before large refactors |
| Handover | `handover` (in this repo) | Update HANDOVER.md by hand |

`to-spec` and `to-tickets` write to the tracker, so Claude runs them itself and never delegates them.

## Branches, commits, PRs

- Branch `claude/<issue>-<slug>` from current `main`, one coherent PR per ticket. Stack branches only when the dependency is explicit and justified. Never push to `main`.
- Commits use conventional style (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`), and the message explains why.
- The PR body follows `.github/pull_request_template.md` and must stand alone for a reader with no session context. It covers the player-visible problem and the resulting behavior in plain language, the validation actually run, save compatibility ("No save changes" when that applies) and the patch-notes entry. It includes `Closes #n`.
- Visible gameplay or usability changes add a concise entry to `src/content/patch-notes.ts`, with save compatibility. It describes only behavior in the build; merging doesn't mean deployment.
- The user reviews and squash-merges. Claude never merges, enables auto-merge or rewrites shared history.

## Tests and verification

- Write a failing test first where it applies, and show a regression test failing before the fix.
- Before a PR, run the full Commands list in `CLAUDE.md` and report real output. Never call something green that wasn't run.
- Visible changes get a Playwright screenshot shared in chat (deviceScaleFactor 2), never committed. Viewport emulation isn't evidence about real phones.

## Docs, the codebase map and handover

- A change that adds, moves or removes a module updates its `docs/codebase/` area file in the same commit.
- `HANDOVER.md` is committed and public-safe: branch, tickets, next steps and decisions only. It never holds infrastructure details, player data or analysis results; private checkpoints go in ignored `.private/`.
