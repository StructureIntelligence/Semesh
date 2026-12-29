# Semesh for Codex

This repository packages the Semesh skill and the hosted Streamable HTTP connection for Codex.

- [Plugin metadata](../plugins/semesh-codex/.codex-plugin/plugin.json)
- [Connection and OAuth setup](../llms-install.md)
- [Installable Semesh skill](../plugins/semesh-codex/skills/semesh/SKILL.md)

For submission review, check that the client can discover the hosted MCP resource, complete browser authorization, and refresh its tool list. Verify public discovery before login and use the skill’s authorized first-read example to verify private access. Exercise only granted tools and preserve the caller's confirmation and recovery boundaries in the [agent guide](../agent.md).
