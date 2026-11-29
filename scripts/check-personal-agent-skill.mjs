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
for (const document of [skill, read("llms-install.md")]) {
  assert.doesNotMatch(document, /GET \/v1\/(?:service-units|services)\/search\b|authenticate before every canonical service unit action quote or invoke|every action quote\/invoke/i);
}
console.log("Anonymous public search example and installed skill copies: PASS");
