# Agent routing

The main session orchestrates: decisions, design, synthesis, final review and talking to
the user. Wide work that is cheap to check goes to subagents.

| Work | Agent |
| --- | --- |
| Searching, collecting facts, "where is X" | `scout` (haiku, read-only) |
| Mechanical edits fully decided by the ticket | `implementer` (haiku) |
| Choices the spec leaves open, code review, multi-file analysis | a sonnet subagent |
| Hard design questions | opus, sparingly |
| Independent work | parallel subagents in one message |

## Never delegate

Commits, pushes, merges, PR bodies, tracker writes, migrations, auth or secrets, queries on
real player data, and questions for the user. Also tiny tasks, and work that needs the
conversation's context.

## Writing a brief

State the goal, the scope (read-only, or the exact files that may change), and what is
already known. Ask for an answer shaped as `file:line` evidence that also lists what wasn't
checked, and add "say you could not determine it rather than guess". For edits, add the
acceptance command and "do not commit".

## Verifying and escalating

- Read the cited lines behind every claim a subagent makes. Run one grep yourself for any negative a decision depends on. Read the full diff and run the tests yourself.
- When a delegation fails, escalate one tier (haiku → sonnet → opus) or do the work directly. Never retry the same model with the same brief. After two failed delegations, do it yourself.
