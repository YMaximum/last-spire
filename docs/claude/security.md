# Security ownership

Moved from the former `AGENTS.md`. [SECURITY.md](../../SECURITY.md) is the full policy;
this page lists the working rules Claude follows on every change.

- Apply `SECURITY.md` during development and before publication. Review source, dependencies, workflows, generated assets (including sprites and manifests), logs and PR text for exposure. A passing test suite is not security approval.
- Keep actual infrastructure inventories, administrator identities, secrets and player data private. Public documentation explains capabilities and generic operation without host-specific details.
- Run the public-content, dependency and secret checks before release. Fix known vulnerabilities through reviewed PRs. Document real exploit prerequisites and limitations; a severity label alone doesn't prove compromise.
- Never suppress scanner findings broadly, or weaken isolation to get a build through.
- If credentials may have leaked, pause publication and follow the incident steps in `SECURITY.md` privately.
- Never put tokens, SSH credentials, private inventories or user saves in Git, PRs, issues, logs, artifacts or chat.
- External API keys (for example PixelLab) go in the cloud environment's network secrets, which the proxy injects. Checked-in config such as `.mcp.json` holds a placeholder value only.
- Real player identities, saves and gameplay logs stay private.
