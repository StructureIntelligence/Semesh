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
for (const document of [skill, read("llms-install.md")]) {
  assert.doesNotMatch(document, /GET \/v1\/(?:service-units|services)\/search\b|authenticate before every canonical service unit action quote or invoke|every action quote\/invoke/i);
}
console.log("Public search, private read examples and installed skill copies: PASS");
