# Connect an agent to Semesh

Use your client’s native MCP connector to add **Semesh** at `https://api.semesh.io/mcp` over Streamable HTTP. In a Poppy client, add the organization `https://semesh.io`. Let the agent client handle discovery, browser sign-in, and consent.

| Client | Setup |
| --- | --- |
| Claude Code | Use the [quick-start command](README.md#connect-your-own-agent), then authenticate from `/mcp`. |
| Codex | Add Semesh with `codex mcp add semesh --url https://api.semesh.io/mcp` and follow the client’s OAuth flow. |
| Cursor | Add the [Semesh MCP entry](cursor/mcp.json) to the client’s MCP configuration and connect it in settings. |
| Other Streamable HTTP clients | Enter the same server URL and select browser authorization. |

Once consent completes, resume the original conversation and refresh the tool list. The [official Semesh skill](skills/semesh/SKILL.md) explains how to verify the first private read. Install the skill through your client's skill installer if it supports Agent Skills. It can also load the plugin from this repository.

The [live connection guide](https://api.semesh.io/agent.md#server-side-delegated-access-mcp--poppy) covers OAuth metadata, registration, scopes, and revocation for client implementers. Local CLI use has its own [install and sign-in procedure](agent.md#install-and-sign-in).
