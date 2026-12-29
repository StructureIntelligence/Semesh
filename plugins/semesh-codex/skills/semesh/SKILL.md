---
name: semesh
description: Connect a personal agent to Semesh and discover or call authorized Service Unit Actions.
---

# Semesh

Deploy apps, publish APIs, and use Service Unit Actions with Semesh. Read the [live developer guide](https://api.semesh.io/agent.md) for the active contract.

## Connect a personal agent from this conversation

When asked to install or connect Semesh in a personal agent, use the client’s native connector. The official Agent Skills file is [semesh/SKILL.md](https://raw.githubusercontent.com/StructureIntelligence/Semesh/main/skills/semesh/SKILL.md). Use the client’s skill installer if it supports Agent Skills. A hosted chat can connect through its supported connector independently of skill installation.

- For a client supporting Poppy organization discovery, add **Semesh** at **https://semesh.io** in this conversation. Let the client discover the [organization manifest](https://semesh.io/.well-known/poppy.json), its MCP resource and its authorization server.
- For a remote MCP client, add the registered Semesh resource `https://api.semesh.io/mcp` using Streamable HTTP. If the server returns HTTP 401 for a private tool, let the client follow the advertised `resource_metadata`, discover the authorization server and start OAuth for this resource. HTTP 404 means the remote connection is unpublished. The [connection page](https://semesh.io/mcp-server) also shows the published status.
- When the client offers the Semesh sign-in link, give the user that link. They sign in and approve the requested permissions in their browser. After the callback, resume the original conversation, refresh the connection’s tools and continue the requested task with the granted permissions and spending limit. Only report an account connection once the client confirms authorization. Public catalog search also works anonymously.
- To check private access, first verify that the refreshed `tools/list` includes `store_resources_list`. Use the collection the user chose within the connection’s authorized prefixes. If none was chosen, use `agent-chat` only when its prefix is authorized. Otherwise ask which authorized collection to use. Substitute that collection in this read-only example. Start with an empty `after` and a `limit` from 1 to 100.

  ```json
  {"jsonrpc":"2.0","id":"read-1","method":"tools/call","params":{"name":"store_resources_list","arguments":{"collection":"agent-chat","kind":"document","after":"","limit":1}}}
  ```

  Check that `result.isError` is `false`, `result.structuredContent.state` is `succeeded`, and the returned page contains `result.structuredContent.result.documents` and `result.structuredContent.result.next`. If the server supplies a nonempty `result.structuredContent.invocation_id`, you may report it. A successful free read is complete without an invocation ID. Keep the returned page and continue without retrying for an ID. An empty first page with `next` equal to `""` means no documents are visible to this connection in this collection.
- If discovery reports that this connection is unpublished, say so. If discovery is unreachable or the client lacks the connector, identify that condition. Keep account credentials in the client’s authorization flow. Never ask a hosted chat user for a personal API key, a device code or a CLI session, or run a CLI login in the hosted agent.

## Try the public catalog

When the chat can send HTTPS requests, it can search the public catalog immediately. This read uses no account, cookie, API key or Authorization header. Use the user’s search term in `q`.

```http
POST https://api.semesh.io/v1/service-units/semesh.units/actions/search.list/invoke
Content-Type: application/json

{"input":{"q":"llm","scope":"public","limit":3}}
```

On HTTP 200, check both `success` and `data.success`. Read the matching service IDs from `data.data[].id` and the top-level `request_id` from this response. A successful public search confirms catalog access. Account access is confirmed by the connector’s browser authorization.

## Use an authorized Action

The [CLI and HTTP quick reference](https://github.com/StructureIntelligence/Semesh/blob/main/agent.md) covers setup, the canonical invocation, Aev, and recovery. Use `POST /v1/service-units/{unit}/actions/{action}/invoke` for HTTP or an advertised Action tool for MCP. Public discovery needs no account; keep authenticated views private. For a paid or side-effecting Action, keep the original input and one idempotency key per intent. Use the current schema, price and grant to set the Aev ceiling.

When the server returns `confirmation_required`, show the requested effect, grant changes and exact price or maximum charge. Follow the supplied flow with the same intent, input and key. Only the payer may approve in their own first-party Semesh session. On `escalate` or when no confirmation link is supplied, stop and report the pending payer action. Never use an agent bearer or a separate CLI session to confirm on the payer's behalf.

Use `GET /v1/invocations/lookup` to recover the original request after transport uncertainty. Keep the returned Invocation ID and read its terminal settlement at `GET /v1/invocations/{id}/receipt`. In MCP, use an observation tool only if this connection advertises it. Keep the ID and report the last verified state if the tool is absent.

An App uses its active `Semesh-Delegation` contract; a personal agent lets the native MCP connector use its own OAuth bearer. Follow the [deployment procedure](https://github.com/StructureIntelligence/Semesh/blob/main/commands/deploy.md) for owner CLI deployment. For delegated deployment, inspect the `semesh.apps` grants and tools advertised to the connection.

## Billing

Semesh denominates prices, quotes, holds, charges, refunds, earnings and settlement in Aev, with currency `AEV` and exponent `8` (100,000,000 atoms per Aev). The agent uses the payer’s platform wallet and the spending allowance granted to its connection. USD conversion applies only to top-ups and payouts and follows the rate in the active `policy/usd-aev-100.v1`. Its default is 1 USD = 100 Aev.
