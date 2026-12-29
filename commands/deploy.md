---
description: Deploy an app to Semesh and report its serving URL.
---

# Deploy an app

Use this procedure when the user asks to deploy their project. The [live deployment guide](https://api.semesh.io/agent.md#build-and-deploy-an-app) lists supported project layouts and runtime options.

1. Inspect the source directory and choose the correct app and context. Use the browser sign-in or headless authorization in the [CLI setup guide](https://github.com/StructureIntelligence/Semesh/blob/main/agent.md#install-and-sign-in).
2. Run the read-only preflight for that source and context.

   ```sh
   semesh deploy preflight . --json
   ```

   If `admission.can_start_now` is false, stop and report `admission.code`, `admission.message` and `admission.fix`. Preflight performs no upload or build and starts no deployment or payment.
3. When admission allows the request, run `semesh deploy . --json`. Use the same app and context as in preflight. If the server asks for separate approval, follow its challenge. For a project declaring a Service Unit or schedules, first review `semesh deploy . --dry-run --json` for proposed publication and grant changes.
4. Report a live URL only after a successful serving response or URL readback. If polling times out, inspect the original deployment instead of starting another.

   ```sh
   semesh deploy status "$APP_ID" --json
   semesh deploy logs "$BUILD_ID" --json
   semesh deploy url "$APP_ID" --json
   ```

   Set `APP_ID` and `BUILD_ID` from the deployment result. A candidate or pending result means the rollout still needs observation.

See [confirmation and recovery](https://github.com/StructureIntelligence/Semesh/blob/main/agent.md#confirmation-and-recovery) for the approval boundary.
