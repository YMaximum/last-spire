---
name: handover
description: Record in-flight state in HANDOVER.md and stop, so a fresh session can resume with "continue". Use when the user says "handover", when usage limits or context are running low, or before /clear.
---

# Handover

1. Stop launching new work. Let nearly finished subagents finish; note the rest as in flight.
2. Collect facts; do not guess: `git status --short`, current branch, `git log --oneline -5`, open PRs (`gh api repos/YMaximum/last-spire/pulls`), and in-progress issues with their last decision.
3. Update `HANDOVER.md`, newest state at the top: State, In flight (with how to resume each item), Waiting on the user, Gotchas. Update the "last update" date.
4. Update Next steps and remove finished items.
5. Add a short "Progress" comment on each in-progress GitHub issue.
6. Keep HANDOVER.md public-safe: no infrastructure details, credentials, player data, or analysis results. Private notes go in ignored `.private/`.
7. Commit HANDOVER.md on the current ticket branch (`docs: update handover`) and push, so a fresh cloud session can see it. Never commit to `main`.
8. Reply with one line saying what was recorded and that it is safe to `/clear`.
