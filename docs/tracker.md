# Tracker: GitHub Issues

Repository: YMaximum/last-spire. In cloud sessions, use the GitHub MCP tools; there is no `gh` CLI.

## Labels

| Label | Meaning |
| --- | --- |
| `ready-for-agent` | Fully specified; Claude can pick it up |
| `needs-triage` | Needs a decision or grilling first |
| `blocked` | Waiting on something named in the issue |

## Issues

- **Spec**: a parent issue titled `Spec: <feature>`, with Problem, Solution, User stories, Implementation decisions, Testing decisions, Out of scope.
- **Ticket**: a child issue for one vertical slice, with Goal, Acceptance criteria, Out of scope, Blocked by (`#n`), and Area (`docs/codebase/<area>.md`).
- Grilling answers go in a comment headed `Decisions (YYYY-MM-DD)`. Progress goes in a `Progress` comment.
- The PR body contains `Closes #<n>`. Never close issues by hand; merging closes them.
- Issues are public. Keep infrastructure, player data and analysis results out of them.

## Finding work

Open issues with the `ready-for-agent` label and no assignee, oldest first, skipping any whose `Blocked by` issue is still open.

## Branches

`claude/<issue>-<slug>`, e.g. `claude/45-sprite-pipeline`.
