import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => JSON.parse(readFileSync(new URL("../" + path, import.meta.url), "utf8"));
const manifest = read("semesh.latest.json");
const endpoint = "https://api.semesh.io/mcp";
const expectedJourney = {
  search: "/v1/service-units/semesh.units/actions/search.list/invoke",
  detail: "/v1/service-units/semesh.units/actions/units.get/invoke",
  groupDetail: "/v1/service-units/semesh.units/actions/service_groups.get/invoke",
  invoke: "/v1/service-units/<unit-id>/actions/<action-id>/invoke",
  idempotencyKeyFormat: "v1:<13-digit Unix milliseconds>:<32–128 lowercase hex nonce>",
  lookupAfterLostResponse: "/v1/invocations/lookup",
  observe: "/v1/invocations/<invocation-id>",
  receipt: "/v1/invocations/<invocation-id>/receipt",
  list: "/v1/invocations?limit=20&cursor=<returned-cursor>",
  retiredRoutes: [
    "GET /v1/service-units/search",
    "GET /v1/service-units/{unit_id}",
    "GET /v1/service-groups/{group_id}",
    "POST /v1/service-units/{unit_id}/actions/{action_id}/quote",
    "GET /v1/service-units/{unit_id}/actions/{action_id}/invocations/{invocation_id}",
  ],
};

function checkJourney(journey) {
  assert.deepEqual(journey, expectedJourney, "Canonical Action and Invocation routes");
}

checkJourney(manifest.canonicalServiceUnitJourney);
const { search, detail, groupDetail, invoke, retiredRoutes, ...remaining } = expectedJourney;
for (const hostile of [
  { ...remaining, detail, groupDetail, invoke, retiredRoutes },
  { ...expectedJourney, search: "/v1/service-units/search" },
  { ...expectedJourney, detail: "/v1/units/<unit-id>" },
  { ...expectedJourney, groupDetail: "/v1/groups/<group-id>" },
  { ...expectedJourney, observe: "/v1/invocations/<idempotency-key>" },
  { ...expectedJourney, quote: "/v1/service-units/<unit-id>/actions/<action-id>/quote" },
  { ...expectedJourney, retiredRoutes: retiredRoutes.slice(1) },
  { ...expectedJourney, compatibilityReadAliases: { search } },
]) {
  assert.throws(() => checkJourney(hostile), { code: "ERR_ASSERTION" });
}

assert.match(manifest.latestCliVersion, /^\d+\.\d+\.\d+$/);
assert.match(manifest.latestSdkVersion, /^\d+\.\d+\.\d+$/);
assert.deepEqual(manifest.npmPackage, { name: "semesh" });
assert.deepEqual(manifest.npmSdkPackage, { name: "semesh-sdk" });
assert.deepEqual(manifest.mcpServer, {
  url: endpoint,
  transport: "streamable-http",
  oneLineCommand: `claude mcp add --transport http semesh ${endpoint}`,
});
assert.equal(manifest.deploymentAvailability.preflight, "semesh deploy preflight . --json");
assert.match(manifest.deploymentAvailability.rule, /only when admission\.can_start_now is true/);
assert.match(manifest.deploymentAvailability.rule, /live URL only after successful serving readback/);

const registry = read("server.json");
assert.deepEqual(registry.remotes, [{ type: "streamable-http", url: endpoint }]);
assert.equal(Object.hasOwn(registry, "packages"), false);
for (const path of [".mcp.json", "plugins/semesh/.mcp.json", "plugins/semesh-codex/.mcp.json"]) {
  assert.deepEqual(read(path), { mcpServers: { semesh: { type: "http", url: endpoint } } }, path);
}
for (const path of ["cursor/mcp.json", "plugins/semesh-cursor/mcp.json"]) {
  assert.deepEqual(read(path), { mcpServers: { semesh: { url: endpoint } } }, path);
}
console.log("Public manifest and remote MCP configurations: PASS");
