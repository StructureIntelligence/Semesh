# Semesh agent quick reference

The [live developer guide](https://api.semesh.io/agent.md) is the authority for current request schemas, deployment profiles, and SDK examples. Use the [hosted connection instructions](llms-install.md) for a personal agent and the [deployment procedure](commands/deploy.md) for an app.

## Install and sign in

```sh
npm install -g semesh@latest
semesh agent-md
semesh search "text analysis" --json
```

Public discovery needs no account. For an operation that needs your account, run `semesh login` and approve in the browser, then run `semesh whoami --json`. Stop to fix authorization on 401. Headless callers can supply `SEMESH_API_KEY` through their secret manager. Hosted agents use their own OAuth connection.

## Find and call an Action

Use `semesh search "<task>" --json` and inspect an exact result with `semesh show <unit-id> --json`. Choose the Action from its published input schema, price, and authorization. If a service has been shared with you, use `--scope accessible` for search, show, and call. Accessible and owned results are authenticated and stay out of shared caches.

The HTTP discovery Actions are `POST /v1/service-units/semesh.units/actions/search.list/invoke`, `POST /v1/service-units/semesh.units/actions/units.get/invoke`, and `POST /v1/service-units/semesh.units/actions/service_groups.get/invoke`. Public discovery is read-only. Groups organize Units. Execute an exact Action at `POST /v1/service-units/{unit}/actions/{action}/invoke`. The server selects the active contract and checks the caller, input, price ceiling, and grants. A retired route is never an execution fallback.

Set `UNIT`, `ACTION`, `INPUT` (one JSON object), and `MAX_AEV` (the approved decimal ceiling). Generate the key once per intent and keep it with the original input.

```sh
KEY="v1:$(node -p 'Date.now()'):$(openssl rand -hex 16)"
semesh call "$UNIT" --action "$ACTION" --input "$INPUT" --max-charge "$MAX_AEV" --idempotency-key "$KEY" --wait --json
```

Set `MAX_AEV=0` for free-only admission. For exact input and response fields, consult the [live Action guide](https://api.semesh.io/agent.md#find-a-service-unit-and-call-its-action).

## Confirmation and recovery

A direct user request authorizes ordinary invocation, deployment, and publication within the active grants and limits. Quote and preflight provide cost and admission information. Pause when the server issues a separate confirmation challenge for effects such as destructive changes, expanded authorization, or a charge outside the approved limit. Show the requested effect and maximum charge. Give a returned `confirm_url` to the payer to approve in their first-party session. If the server offers no link for a delegated payment, stop and report the required payer action. Keep the same input and key through confirmation. An owner using the CLI can follow the server challenge with the exact `--quote-ref` using the procedure in the live guide.

A timeout or HTTP 502 leaves a paid call’s outcome unknown. Keep the exact request and `Idempotency-Key`. Look up the original key before any supported replay and observe the returned `invocation_id`. A replay uses the original body and key. A new key can create a new effect.

```sh
semesh call --lookup --idempotency-key "$KEY" --json
semesh call --observe "$INVOCATION_ID" --json
semesh call --receipt "$INVOCATION_ID" --json
```

For HTTP use `GET /v1/invocations/lookup` with the original credential and key. Given an authorized ID, use `GET /v1/invocations/{invocation_id}` and `GET /v1/invocations/{invocation_id}/receipt`. The terminal receipt is the authority for held, captured, and released Aev atoms. A transport result, a price preview, and a provider payload cannot establish capture. A successful free read may complete without an Invocation ID.

Prices, holds, charges, refunds, earnings and settlement use Aev (`AEV`, exponent `8`, 100,000,000 atoms per Aev). Atom fields are unquoted nonnegative JSON integers. In JavaScript validate them with `Number.isSafeInteger(value) && value >= 0` before using them as numbers. Follow the live funding or allowance URL when the server supplies one. Funding remains subject to active provider and Legal availability. The account holder approves payment and completes any top-up.

## Publish an API

Follow the [paid API quick start](README.md#turn-an-api-into-a-paid-service) to turn a public HTTPS GET into a Service Unit. The import writes a local declaration. `semesh services plan service.json --offline` validates it locally. Review the Unit’s schema, visibility and fixed Aev price. After signing in, use `semesh services list --json` to check whether you already own a Unit with that name. `semesh services apply service.json` can try your upstream GET and publish the Unit under your account. Follow the server's separate challenge if it requests one, and use its returned publication or Unit ID for readback. When publication is pending, keep that identifier and follow the reported recovery step for the same operation. Mechanical publication does not enter a default human approval queue.

For OpenAPI import, private upstream configuration, and other publication details, see the [live service publishing guide](https://api.semesh.io/agent.md#services-from-openapi).
