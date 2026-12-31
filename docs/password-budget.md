# Password hashing budget

Hiko keeps the existing scrypt security parameters and bounds password work per request. The checks below establish a small, measured V1 operating budget; they do not establish maximum production throughput or an unbounded concurrency guarantee.

## Parameters and runtime behavior

[`derive-link-password.server.ts`](../src/modules/links/derive-link-password.server.ts) uses these fixed parameters:

| Parameter   | Value                     |
| ----------- | ------------------------- |
| `N`         | 32,768                    |
| `r`         | 8                         |
| `p`         | 3                         |
| Derived key | 32 bytes                  |
| `maxmem`    | 67,108,864 bytes (64 MiB) |

The callback API does not move this work to a Node thread pool in Workers. The reviewed [workerd implementation](https://github.com/cloudflare/workerd/blob/752ba4dfbb9b7a7529368d86aef3c56dcc2220c0/src/node/internal/crypto_scrypt.ts#L144) calls native `getScrypt` inside the Promise executor before scheduling the callback. A running call occupies the isolate's execution thread. Multiple requests can share an isolate and overlap while awaiting I/O; multiple isolates can execute hashes independently. This source review explains the scheduling model, rather than identifying the exact Cloudflare deployment binary.

[`import-batches.ts`](../src/modules/links/transfer/import-batches.ts) permits at most 100 rows and 10 nonempty passwords in one write request. [`import-links.server.ts`](../src/modules/links/transfer/import-links.server.ts) enforces that boundary, hashes accepted rows sequentially, and skips hashing during a dry run. Password creation, rotation and successful unlocks keep the same parameters.

`maxmem` bounds the KDF's scratch allocation check. It is not a limit on the entire Worker, its JavaScript heap, retained allocator pages, input buffers or other native allocations.

## Memory accounting

The reviewed [OpenSSL implementation](https://github.com/openssl/openssl/blob/06739307f135799f266b23ddabe669e45f856fe1/providers/implementations/kdfs/scrypt.c#L439) allocates its main scratch buffers using:

```text
128 × r × (N + p + 2)
= 33,559,552 bytes
≈ 32.005 MiB
```

This is a scratch-buffer model, not a measured total memory peak. The `p` rounds reuse the large ROMix buffers sequentially rather than each allocating an independent `N`-sized buffer.

Current reviewed workerd source [uses BoringSSL](https://github.com/cloudflare/workerd/blob/752ba4dfbb9b7a7529368d86aef3c56dcc2220c0/build/deps/gen/deps.MODULE.bazel#L8). The reviewed [BoringSSL scrypt implementation](https://github.com/google/boringssl/blob/71766b8550ff0d950b3ff97249f33cc19ff73c03/crypto/evp/scrypt.cc#L154) allocates its main buffers as `128 × r × (N + p + 1)`, or 33,558,528 bytes (about 32.004 MiB), and also reuses the ROMix buffers across `p` rounds. The OpenSSL formula provides a slightly larger planning model for these buffers; neither formula covers all native memory.

Cloudflare's memory metric reports [V8 isolate memory at invocation time](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/). It is shared by requests using that isolate. Its sampled quantiles do not expose a deployed process's total resident memory or the transient peak of native scrypt allocation. Do not label this metric "native peak," or add its quantile to the scratch model and call the result a measured production peak.

### Local native process measurement

On 2026-10-06 at 04:33 UTC, a standalone native `workerd 2026-09-26` process on macOS arm64 executed the same scrypt parameters against a synthetic password and salt. It used compatibility date `2026-08-15` with `nodejs_compat`, seven single-call invocations followed by one invocation with 10 sequential calls, and no application or provider bindings. All eight requests returned HTTP 200.

| Whole-process RSS observation |      Bytes |    MiB |
| ----------------------------- | ---------: | -----: |
| Idle baseline                 | 33,161,216 | 31.625 |
| Highest sampled RSS           | 67,518,464 | 64.391 |
| Increase from idle baseline   | 34,357,248 | 32.766 |

The first call increased RSS to 67,125,248 bytes; pages remained resident after it completed. The 10-call invocation took 2,238 ms of local wall time and reached the table's observed peak. This supports the expected allocation scale and reuse for this local process. It does not measure the deployed application, a per-isolate memory limit, or production import CPU.

Sampling targeted 10 ms intervals; per-run median intervals were approximately 15–24 ms, with a largest observed gap of 69 ms. Transient maxima can be missed, so the sampled maximum is an observation rather than a hard upper bound. Evidence is in ignored `.verification/password-budget-local/native-rss-report.json`; the local diagnostic process was terminated and its port independently checked as closed. No benchmark or diagnostic script is shipped with the application.

## Acceptance budget

These are operational acceptance thresholds for the bounded run, rather than Cloudflare capacity promises:

| Check                       | Required result                                                                                                |
| --------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Correct-password unlock CPU | Every sampled invocation below 1,000 ms                                                                        |
| Worker V8 memory            | P99 below 67,108,864 bytes (64 MiB), with the query window and traffic scope recorded                          |
| Resource failures           | No `exceededCpu`, `exceededMemory`, unexpected HTTP failure or other resource error in the checked invocations |
| Concurrent workload         | At most 12 in-flight requests: four password unlocks and eight ordinary redirects                              |
| Protected import            | At most 10 passwords per write request; verify a full batch on the release deployment                          |
| Provenance                  | Correlate request IDs, Worker version metadata and release artifact identity                                   |

[`nitro.config.ts`](../nitro.config.ts) sets production `limits.cpu_ms` to 10,000. Local configuration remains unchanged. This cap limits runaway request CPU while leaving room for a 10-password import. Using the initial observed single-unlock maximum of 414 ms gives a rough `10 × 414 = 4,140 ms` hash-work estimate, leaving about 5,860 ms for variation and application work. This multiplication is a sample-based estimate; it is neither a measured import nor an upper bound on future CPU.

The existing workload needs the Workers Paid CPU allowance. Cloudflare documents a default Paid HTTP CPU limit of 30 seconds and separate [per-isolate memory and resource error behavior](https://developers.cloudflare.com/workers/platform/limits/). A configured CPU cap is a guard, not a response-time target. Keep the scrypt parameters intact if monitoring finds regressions; reduce batch size or inspect the implementation and workload before expanding the acceptance envelope.

## Incremental CPU cost

The release unlock sample averaged `4,977 / 16 = 311.0625 ms` of Worker CPU. At the published Workers Standard additional CPU price of [$0.02 per million CPU milliseconds](https://developers.cloudflare.com/workers/platform/pricing/):

```text
1,000 unlocks × 311.0625 ms × $0.02 / 1,000,000 ms ≈ $0.00622
```

If every call instead used the release sample maximum of 447 ms, the same calculation would be $0.00894 per 1,000 unlocks. This is a sample-based slower-call scenario, not a ceiling on future usage or billing. Both estimates exclude request charges, D1, other services, the plan fee and included CPU allowances; they are not a total bill prediction.
