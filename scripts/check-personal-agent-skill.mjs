import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const skill = read("skills/semesh/SKILL.md");
for (const path of [
  "plugins/semesh/SKILL.md",
  "plugins/semesh-cursor/skills/semesh/SKILL.md",
  "plugins/semesh-codex/skills/semesh/SKILL.md",
]) {
  assert.equal(read(path), skill, path + " differs from the official installable skill");
}

const examples = [...skill.matchAll(/^```http\n([^\n]+)\n([^\n]+)\n\n([^\n]+)\n```$/gm)];
const search = examples.find(([, request]) =>
  request === "POST https://api.semesh.net/v1/service-units/semesh.units/actions/search.list/invoke");
assert.ok(search, "The skill must contain a complete anonymous public search request");
assert.equal(search[2], "Content-Type: application/json");
assert.deepEqual(JSON.parse(search[3]), { input: { q: "llm", scope: "public", limit: 3 } });
assert.ok(skill.includes("`data.data[].id`") && skill.includes("`request_id`"), "Return the actual service IDs and request ID");
const privateExamples = [...skill.matchAll(/^  ```json\n  ([^\n]+)\n  ```$/gm)].map(match => JSON.parse(match[1]));
const firstRead = privateExamples.find(example => example.params?.name === "store_resources_list");
assert.equal(firstRead?.method, "tools/call");
assert.equal(firstRead.jsonrpc, "2.0");
assert.deepEqual(firstRead.params.arguments, { collection: "agent-chat", kind: "document", after: "", limit: 1 });
assert.ok(skill.includes("`tools/list` includes `store_resources_list`"));
assert.ok(skill.includes("`result.structuredContent.invocation_id`") && skill.includes("`result.structuredContent.result.documents`"));
assert.ok(skill.includes("`agent-chat` only when its prefix is authorized"));
assert.ok(skill.includes("`result.structuredContent.result.next`") && skill.includes("visible to this connection"));
assert.ok(skill.includes("A successful free read is complete without an invocation ID"));
assert.ok(skill.includes("continue without retrying for an ID"));
assert.doesNotMatch(skill, /and a nonempty `result\.structuredContent\.invocation_id`|Report that invocation ID/i);

const httpInvoke = "POST /v1/service-units/{unit}/actions/{action}/invoke";
for (const term of [httpInvoke, "GET /v1/invocations/{id}/receipt", "GET /v1/invocations/lookup",
  "paid or side-effecting Action", "`confirmation_required`", "same intent, input and key",
  "Only the payer may approve in their own first-party Semesh session",
  "On `escalate` or when no confirmation link is supplied, stop",
  "Never use an agent bearer or a separate CLI session to confirm",
  "use an observation tool only if this connection advertises it",
  "`Semesh-Delegation`", "native MCP connector use its own OAuth bearer", "`semesh.apps`",
  "prices, quotes, holds, charges, refunds, earnings and settlement in Aev",
  "currency `AEV` and exponent `8` (100,000,000 atoms per Aev)",
  "payer’s platform wallet and the spending allowance granted to its connection",
  "USD conversion applies only to top-ups and payouts",
  "rate in the active `policy/usd-aev-100.v1`. Its default is 1 USD = 100 Aev",
  "only on the exact advertised Guide, Group, or Unit GET",
  "semesh call <unit-id> --action <action-id> --input '<json>' --idempotency-key <stable-key> --wait --json"]) {
  assert.ok(skill.includes(term), "Missing public skill contract: " + term);
}
assert.doesNotMatch(skill, /semesh quote\b|--from-quote|\/actions\/\{[^}]+\}\/(?:quote|invocations)\b|X-Semesh-Payer|Deployment is a Platform Action/i);
assert.doesNotMatch(skill, /platform billing contract uses USD|10,000,000,000 atoms per USD|\(USD,\s*10\)/i);
for (const document of [skill, read("llms-install.md")]) {
  assert.doesNotMatch(document, /GET \/v1\/(?:service-units|services)\/search\b|authenticate before every canonical service unit action quote or invoke|every action quote\/invoke/i);
}
console.log("Public search, private read, invoke, billing and installed skill copies: PASS");
