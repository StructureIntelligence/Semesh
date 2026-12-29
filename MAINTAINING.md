# Maintaining the public integrations

Use the [live developer guide](https://api.semesh.io/agent.md) and the published CLI help to verify each example. This repository's English quick reference links to the live guide for full platform contracts. Keep the detailed CLI and HTTP guidance in `agent.md`, connection setup in `llms-install.md`, and deployment in `commands/deploy.md`. Keep the installable copies of the skill, rule, and command identical.

Use `semesh@latest` in install examples. At a release, verify the npm `latest` dist-tags for `semesh` and `semesh-sdk` and update `semesh.latest.json`. Coordinate the same version update with the website maintainer. The MCP registry's server version is an integration metadata revision independent of npm releases.

```sh
bash scripts/check-brand-language.sh
bash scripts/check-confirmation-language.sh
bash scripts/check-money-settlement-truth.sh
node scripts/check-personal-agent-skill.mjs
```

The content workflow runs the CI identity and heartbeat tests with the runtime versions pinned in the workflow.
