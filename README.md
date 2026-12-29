# Semesh

Semesh hosts apps and lets developers and agents publish and call APIs as **Service Units**. Each Unit describes its callable Actions, inputs, and prices. Semesh handles access and per-call billing in Aev.

## Deploy a site

Requires npm. In an empty directory, create a page and check deployment admission.

```sh
npm install -g semesh
printf '%s\n' '<!doctype html><title>Hello</title><h1>Hello, Semesh</h1>' > index.html
semesh login
semesh deploy preflight . --json
semesh deploy . --json
```

Run the last command when preflight reports `admission.can_start_now: true`. Use the URL from the serving result. [App deployment guide](commands/deploy.md)

## Turn an API into a paid service

With the CLI installed, replace the sample URL and response with your own public HTTPS GET endpoint and a representative JSON response. This example sets a fixed price of 1 Aev per call.

```sh
printf '%s\n' '{"text":"Ready"}' > response.json
semesh services import 'GET https://example.com/api/message' --sample response.json --title 'Message API' --summary 'Read a message from my API' --price 1 --visibility public --out service.json
semesh services plan service.json --offline
semesh login
semesh services apply service.json
```

Review the declaration before applying. Apply can call your upstream to try read-only examples and publish the Unit. [Service publishing guide](agent.md#publish-an-api)

## Connect your own agent

With Claude Code installed, add the hosted Semesh connection.

```sh
claude mcp add --transport http semesh https://api.semesh.io/mcp
```

Open `/mcp` in Claude Code and approve access in your browser. Then ask your agent to find a Semesh Service Unit. [Agent setup and client configurations](llms-install.md)

---

[Live developer guide](https://api.semesh.io/agent.md) · [CLI and HTTP quick reference](agent.md) · [Tooling manifest](https://semesh.io/semesh.latest.json) · [Maintaining this repository](MAINTAINING.md)

This repository contains the open client integrations (Apache-2.0) and example code (MIT). The CLI binary and hosted platform are proprietary. [License](LICENSE) · [Notice](NOTICE)
