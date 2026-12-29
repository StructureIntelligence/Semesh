import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => JSON.parse(readFileSync(new URL("../" + path, import.meta.url), "utf8"));
const endpoint = "https://api.semesh.io/mcp";

const registry = read("server.json");
assert.deepEqual(registry.remotes, [{ type: "streamable-http", url: endpoint }]);
assert.equal(Object.hasOwn(registry, "packages"), false);
for (const path of [".mcp.json", "plugins/semesh/.mcp.json", "plugins/semesh-codex/.mcp.json"]) {
  assert.deepEqual(read(path), { mcpServers: { semesh: { type: "http", url: endpoint } } }, path);
}
for (const path of ["cursor/mcp.json", "plugins/semesh-cursor/mcp.json"]) {
  assert.deepEqual(read(path), { mcpServers: { semesh: { url: endpoint } } }, path);
}
console.log("Remote MCP configurations: PASS");
