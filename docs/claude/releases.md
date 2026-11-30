# Validation, resources and releases

Moved from the former `AGENTS.md`. The step-by-step runbooks are
[docs/RELEASING.md](../RELEASING.md) and [docs/ACCOUNT-RELEASING.md](../ACCOUNT-RELEASING.md).

## Validation

- Use targeted tests while iterating. Before a release, run the public-content guard, automated tests and the production build (see Commands in `CLAUDE.md`).
- Balance changes also need seeded evidence and clearly identified human playtesting. Keep the results in ignored `.private/`.
- Keep analysis outputs private: synthetic balance results, aggregate tables, benchmark reports and player logs. Public changes may contain reusable tools, methods and pass/fail validation, and nothing more without explicit user approval.
- Report measured results and coverage honestly. Viewport emulation doesn't establish performance on a physical phone.

## Resources

- Keep at most one local preview running, and reuse it. Don't start unrelated containers, duplicate servers or expensive background simulations without a reason.
- Respect shared VPS limits and serialize builds across repositories. Never give build workers host mounts, production credentials or the Docker socket.
- Public fork code must never run automatically on the VPS. A reviewed manual build is not permission to deploy.

## Releases

- Merging and publishing are separate steps. Production accepts only a checked artifact from merged `main`, identified by its full commit SHA and verified checksum.
- The trusted host collects artifacts only after the exact GitHub run attempt succeeds. CI workers never get a writable host artifact directory. A green workflow alone doesn't prove collection succeeded; deployment needs the immutable host receipt.
- Use the restricted SSH deploy and rollback commands in `docs/RELEASING.md`. Preserve unrelated services and keep a known-good release.
- Credentials are entered only through hidden administrative onboarding.
- Claude never publishes or deploys unless the user explicitly asks for that specific release.
