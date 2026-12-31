# Workflow engine options: Effect and Mastra

Researched against current official documentation and installed Effect source. Includes disposable Node and local Workers execution spikes, followed by the implemented request-scoped link runtime. No additional engine package was installed.

## Effect 4 local execution spike

The repository already installs `effect@4.0.1`, which exports `Activity`, `Workflow`, and `WorkflowEngine` from `effect/workflow`. These APIs are marked unstable. The installed source is the version-specific reference: `node_modules/effect/src/workflow/{Workflow,Activity,WorkflowEngine}.ts` and `node_modules/effect/src/cluster/ClusterWorkflowEngine.ts`.

A disposable script executed with `node scripts/workflow-spike.mjs` passed on 2026-10-15 using the real `Workflow.make`, `Workflow.toLayer`, `Activity.make`, and `WorkflowEngine.layerMemory` APIs. It was removed after validation; no permanent tests or application runtime changes were added.

The workflow payload contained a visit ID, graph revision, nodes, edges, entry node and visitor country. A small application-owned interpreter selected a registered handler by node kind, ran each node as a named Activity, collected outputs by node ID and followed the edge matching the returned port. This deliberately separated handler behavior from graph topology.

Observed results:

- An asynchronous enrichment activity completed before the condition and destination steps consumed its output.
- JP selected `primary` and produced `https://primary.example/priority`; DE selected `alternate` and produced `https://alternate.example/standard`.
- Changing only the priority edge in revision v2 sent JP to `alternate`, producing `https://alternate.example/priority`, without changing any handler.
- Repeating the same visit/revision reused the completed workflow result in the same in-memory engine; three distinct visit/revision combinations executed enrichment three times. Production execution IDs must distinguish visits and pin graph revisions; reusing an ID with changed inputs must not mean a new visit.
- Removing the outgoing edges produced a typed failure rather than a default redirect.

The command exited 0 with `PASS: async activity, cross-step data, both branches, graph rewiring, revision isolation, same-run memoization, missing-edge rejection`.

**Scope:** this establishes the programming-model fit in Node, not Cloudflare runtime compatibility, latency, persistence, restart recovery, parallel branches or live graph mutation. It uses a delayed local Promise, not a provider integration. The official memory engine retains execution state for its lifetime and is documented for local development/tests without durability; do not install it as an unbounded production visit store. The cluster-backed engine adds sharding/message-storage infrastructure and was not evaluated here.

**Recommendation:** evaluate Effect before adding Mastra because it composes with existing app effects. It supplies execution primitives, not a ready-made editable graph engine: graph validation, topology traversal, node registration, revision policy and request-lifetime behavior remain application responsibilities. The spike demonstrates that this small graph layer can drive actual Activities; it does not establish that a durable Workflow is necessary for short-lived redirects.

## Local Workers execution spike

On 2026-10-16, an isolated disposable Worker ran under Wrangler 4.148.0 / workerd with the app's compatibility date (`2026-08-15`) and `nodejs_compat`. It imported the installed `effect@4.0.1` directly; it did not run via Node's HTTP server. Startup command:

```sh
pnpm exec wrangler dev --config .verification/workflow-spike/wrangler.jsonc --local --port 3091 --ip 127.0.0.1
```

Each HTTP request constructed and provided its own registration layer and memory engine. The graph interpreter ran named Activities and collected outputs by node ID. The request awaited completion inside `Effect.runPromise`; scope cleanup finished before responding. No background execution or `waitUntil` was used.

An HTTP validation driver exited 0 with `PASS: 11 Workers scenarios (including 20 concurrent visits)`:

1. Async enrichment completed before downstream consumption.
2. Later steps read the earlier enrichment result.
3. JP and DE took different branches and produced independently asserted destination URLs.
4. Changing only an edge redirected JP to the alternate terminal while retaining its `priority` data.
5. Separate requests using the same visit/revision IDs but different countries executed independently, demonstrating request-scoped rather than isolate-global memoization.
6. A missing edge returned `INVALID_EDGE`.
7. A reachable cycle returned `CYCLE`.
8. An Activity's typed failure surfaced as `STEP_FAILED`.
9. A never-completing Activity was interrupted at the 100 ms validation deadline; its finalizer ran (`cancelled: true`). The observed response time was 103 ms; this is not a latency benchmark or a production deadline recommendation.
10. An unsupported node kind was rejected by Schema decoding with HTTP 400.
11. Twenty concurrent HTTP requests alternated JP/DE inputs; every response matched its own country, with exactly three activity executions per request.

The first driver invocation used the wrong serialized Effect Result field (`success` instead of `value`) and failed its assertion harness. Inspecting the actual response and installed Result source resolved that harness mistake; the corrected full matrix passed. No application code was involved.

The service was stopped and temporary Worker/config files removed. This proves local Workers compatibility of these APIs and the request-scoped model, not production deployment readiness, bounded memory under load, real provider calls, database integration, browser editing, durable recovery, or response latency under production traffic.

## Implementation contract

The link module now implements this direction. See [Node route editor](node-route-editor.md) for the current runtime and editing contract. The initial node set uses existing semantic instance IDs and references existing configuration fields rather than duplicating URLs inside nodes.

- Persist a graph with `entry`, typed `nodes` (`id`, `type`, optional configuration `key`) and `edges` (`source`, `port`, `target`). Layout coordinates are presentation, not execution order. A node ID identifies an instance; node type identifies its registered handler. This initial release limits instances to the configured semantic nodes; a general custom-node registration API is not exposed.
- Use the existing optimistic link version as the saved graph revision. Execute the graph snapshot resolved at request start; editing the saved graph never mutates an in-flight request. There is no additional publish service in this first version.
- Decode untrusted graphs with Effect Schema. Before saving, reject duplicate IDs, missing endpoints, unsupported ports, ambiguous outgoing branches, unreachable active nodes, cycles, excessive graph size and nonterminal paths without a valid next step. Inputs referencing an earlier output must be available on every path reaching the consumer, not just one branch.
- A node receives a read-only visitor context, its configuration and explicitly referenced earlier outputs. It returns either data plus an output port or a terminal response decision. Do not expose arbitrary JavaScript execution or allow a node to overwrite another node's output.
- An application-owned interpreter selects handlers and follows graph edges. Effect handles async effects, service dependencies, errors, interruption and activity execution. Simulation supplies alternate services but uses the same graph, interpreter and node decisions as live visits.
- Host/organization resolution and archive checks remain outside the editable graph. Protected destinations and previews must never be reachable without required password authorization; graph validation and the server boundary must enforce that invariant. UI simulator toggles are never accepted as live authorization.
- Retain HTTP response construction, secure headers, cookie issuance, query forwarding, rate limiting and click recording at the server boundary. Node results describe a response; they do not issue redirects or record clicks themselves.
- Scope a memory engine to one request if adopting the official Workflow/Activity APIs. Bound total execution time and steps, release the scope before returning, and never retain a global memory-engine history of visits. Cancellation cannot undo a side effect that has already completed; retries for side-effecting nodes require explicit idempotency decisions.
- First release excludes durable suspension, cross-request messaging, parallel joins, cycles, arbitrary user code and mutation of an active graph. Data-driven branch selection is supported; live topology mutation is not.

Implemented surfaces include D1 and resolution-cache persistence, registered node handlers, shared live/simulator evaluation, editable edges, graph-aware draft/history/conflict handling, automation and import/export. Bulk configuration changes reconcile topology in the write boundary. Destination health still checks configured URLs; analytics records the terminal destination selected by the workflow. Durable execution and production load/latency acceptance remain outside this delivery.

## Mastra conclusion

**Mastra supports Cloudflare Workers deployment and fits code-defined TypeScript workflows, but that does not establish durable, detached background execution inside our existing Worker.** Its generic background “workers” are a separate process/container architecture, not Cloudflare Workers. Mastra is worth evaluating as a control-flow library; do not adopt it as a proven all-in-one durable graph engine for this app on documentation evidence alone. [Cloudflare deployment][1] [Background workers][2]

## Fit against the requirements

| Requirement              | Supported claim and boundary                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript steps         | `createStep()` accepts schemas and an async `execute` function that can call ordinary application functions or external APIs; agents are optional. Compose with `createWorkflow()` and `.commit()`. This is not limited to AI tasks. [Workflow overview][3]                                                                                                                                                                                                                                                                                                           |
| Control flow             | `.then()` sequences, `.parallel()` fans out and joins, `.branch()` executes the first matching condition, `.foreach()` processes arrays with configurable concurrency (default 1), and `.dowhile()`/`.dountil()` loop. Nested workflows are supported. Parallel/foreach successors wait for the whole block. [Control flow][4]                                                                                                                                                                                                                                        |
| Cross-step data          | A preceding output becomes `inputData`; schemas must match or `.map()` must reshape it. Parallel/branch outputs are keyed by child step ID. Mapping exposes `getStepResult()` and `getInitData()`. Shared workflow `state`/`setState` avoids threading every value through each input/output schema. Snapshot data must be JSON-serializable. [Control flow][4] [Overview][3] [Snapshots][5]                                                                                                                                                                          |
| Async execution          | Async step functions and progress streaming are documented. `run.start()` waits for completion; `run.stream()` emits progress. Neither is evidence that execution survives returning an HTTP response or Cloudflare isolate termination. Background processing is documented separately; see below. [Overview][3] [Workers][2]                                                                                                                                                                                                                                        |
| Editable workflow graphs | Studio documents graph visualization, execution status, input forms and time travel—not a drop-in end-user graph authoring/publishing system. Control-flow entries support stable IDs, descriptions and JSON metadata in `serializedStepGraph`, explicitly useful for visual editors. These are useful building blocks, not a documented arbitrary JSON graph-to-executable-code round trip. Our editor-to-runtime compiler/validator, step registry and graph revision policy remain application work unless separately established. [Overview][3] [Control flow][4] |

## Actual Cloudflare support

- **Explicit official support:** `@mastra/deployer-cloudflare` bundles a Mastra server for Cloudflare Workers and generates `wrangler.jsonc`. For an existing web framework/server adapter, the same guide says to deploy normally through that framework. We should retain Nitro as deployment owner rather than introduce a second generated configuration pipeline. The latter is an application recommendation, not a Mastra guarantee. [Deployment guide][1]
- **Existing Worker integration is documented:** the D1 guide explicitly describes calling Mastra programmatically inside a Worker without its HTTP routes or `CloudflareDeployer`. `@mastra/cloudflare-d1` provides `D1Store({ binding: env.DB })`; the snapshots guide lists D1 among storage options. This is evidence for Worker-compatible storage, not an automatic execution scheduler. [D1 integration][6] [Snapshots][5]
- **Storage constraints:** no local file-backed database on Workers; persist outside the ephemeral filesystem. D1 does not support Mastra's observability storage domain, and its documented 1 MiB row limit argues for storing references rather than large workflow payloads. An additional observability provider is needed if relying on Mastra's persisted traces/Studio observability. [Deployment][1] [D1][6]

## Durable recovery: distinguish three mechanisms

1. **Explicit suspension:** `await suspend()` saves a snapshot in configured storage, including completed outputs, execution path, step statuses and suspend metadata. `createRun({ runId })` plus `resume()` can restore a suspended run after restart/deployment. Resume targets the suspended step and supplies schema-checked `resumeData`; treat it as step re-entry, not serialization of the JavaScript stack. An endpoint/event handler can resume it. An external wake-up/delivery mechanism is still an integration concern. [Suspend/resume][7] [Snapshots][5]
2. **Restarting active runs:** the overview documents `run.restart()`, `restartAllActiveWorkflowRuns()` and listing active runs, restarting from the last active step. It specifically promises automatic active-run restart for the **local Mastra server**. Do not extrapolate that into a Cloudflare-native crash detector or reliable wake-up guarantee. Re-entered side effects need idempotency. [Overview: restarting active runs][3]
3. **Generic background workers (beta):** orchestration, scheduler and background-task roles normally share a Node.js process and in-memory PubSub. Split mode uses separate processes/containers, distributed pull-capable PubSub (Redis Streams, Valkey Streams or Google Cloud Pub/Sub), shared storage and HTTP delegation back to the API. The guide does **not** document mapping these roles to Cloudflare Queues, Durable Objects or Cloudflare Workflows. [Workers][2]

The background-worker guide explicitly warns that an API crash during step execution can lose work and leave a run `running` without automatic retry. Distributed PubSub redelivers unacknowledged events, so duplicate processing is possible. It also documents no DLQ, a single-instance scheduler, and no replay of schedules missed during downtime. Its `recovery.durableAgents: 'auto'` escape hatch is scoped to durable agents, not a blanket promise for arbitrary workflow steps. These caveats coexist with the restart APIs above; snapshots and restart methods alone are not an exactly-once guarantee. [Workers: crash recovery and known limitations][2]

Mastra also documents Inngest as a workflow runner with step memoization, retries and suspend/resume, and an **experimental, not production-ready** Temporal integration. Those introduce specialized execution infrastructure; the runner overview does not establish a single-Cloudflare-Worker solution. [Workflow runners][8]

## Alternative: Restate's explicit Cloudflare integration

Restate has an official existing-Worker integration using `@restatedev/restate-sdk-cloudflare-workers/fetch` and `createEndpointHandler({ services })`. Its deployment guide requires `nodejs_compat`, recommends version-specific Worker preview URLs registered with Restate, and requires request identity validation for the public service endpoint. This is an actual Cloudflare-specific SDK integration, not generic “worker” terminology. [Restate Cloudflare guide][9]

**Architecture trade-off:** service code can run on Cloudflare Workers, but the Restate durable runtime is separate: self-hosted OSS, Restate Cloud or BYOC. Restate describes durable handlers, timers, queues and persisted execution infrastructure in that runtime. It is therefore a useful candidate if external durable orchestration is acceptable, not a way to keep everything inside one Worker plus D1. Neither cited page establishes an editable product graph engine; editor compilation and revisioning still need evaluation. [Restate architecture and deployment forms][10] [Cloudflare guide][9]

## Decision boundary for this app

For code-authored steps, structured flow and cross-step values, Mastra meets the documented programming-model requirements. For user-edited graphs plus long-running asynchronous jobs, keep adoption conditional on a Workers-runtime spike proving response-independent execution, wake-up delivery, restart/replay behavior, duplicate side-effect handling, D1 snapshot persistence, and graph-version isolation. Preserve server-side organization authorization and Host isolation; wrap app-owned I/O with Effect at SDK/framework boundaries. These are repository constraints and proposed acceptance criteria, not features verified by this research.

[1]: https://mastra.ai/integrations/deploy/cloudflare
[2]: https://mastra.ai/docs/deployment/workers
[3]: https://mastra.ai/docs/workflows/overview
[4]: https://mastra.ai/docs/workflows/control-flow
[5]: https://mastra.ai/docs/workflows/snapshots
[6]: https://mastra.ai/integrations/databases/cloudflare-d1
[7]: https://mastra.ai/docs/workflows/suspend-and-resume
[8]: https://mastra.ai/docs/deployment/workflow-runners
[9]: https://docs.restate.dev/services/deploy/cloudflare-workers
[10]: https://restate.dev/
