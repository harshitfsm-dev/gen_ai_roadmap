addTrack({
  id: "production",
  group: "Production & senior",
  icon: "🚀",
  title: "Production & LLMOps",
  blurb:
    "71.0% of AI-first roles combine GenAI with ops skills. Treat the model as a slow, costly, unreliable dependency and engineer around it.",
  topics: [
    {
      id: "t42",
      kind: "lesson",
      title: "Reliability patterns for LLM systems",
      priority: "must",
      senior: true,
      time: "2 days",
      demand: {
        level: "High",
        stat: "Distributed systems 14.7%, microservices 14.2% of postings; 'provider-failure design' in 2026 senior question banks",
        src: "fg",
      },
      tags: [
        "reliability",
        "retries",
        "timeouts",
        "fallback",
        "circuit breaker",
        "rate limits",
        "429",
      ],
      summary:
        "Timeouts, retries, fallbacks, circuit breakers and graceful degradation for a dependency that is slow, rate-limited and sometimes down.",
      overview: [
        "LLM providers have outages, latency spikes and strict rate limits. Your agent also depends on vector stores, tools and APIs. Reliability engineering for AI applies the classic patterns (timeouts, retries with backoff, circuit breakers, bulkheads, queues, idempotency) to these dependencies, plus AI-specific ones such as model fallbacks and degraded answers.",
      ],
      why: [
        "429 'rate limit' storms and provider incidents are routine. Users notice when the whole feature fails instead of degrading.",
        "Naive retries multiply load and cost, and can repeat side effects.",
        "Senior design rounds always include 'what happens when the model is down?'",
      ],
      expect: {
        mid: "Adds timeouts and retries with backoff to LLM calls and handles errors cleanly.",
        senior:
          "Designs end-to-end failure handling: retry budgets, provider and model fallbacks, circuit breakers, load shedding, idempotency, graceful degradation and SLOs.",
      },
      how: {
        text: [
          "Set a timeout on every call, shorter than the caller's timeout. Retry only retryable errors (429, 5xx, timeouts) with exponential backoff and jitter, honoring `Retry-After`, within a total retry budget. After repeated failures, a circuit breaker stops calling the failing provider for a while and routes to a fallback. If everything fails, return a useful degraded response rather than an error page.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Failure handling around one LLM call",
            steps: [
              "Request",
              { label: "Rate limit + budget", sub: "per user / tenant" },
              { label: "Primary model", sub: "timeout 20 s" },
              { label: "Retry", sub: "429/5xx, backoff + jitter, max 2" },
              { label: "Circuit open?", sub: "skip primary", warn: true },
              { label: "Fallback model / provider", hl: true },
              {
                label: "Graceful degradation",
                sub: "cached answer, search results, handoff",
              },
            ],
          },
          {
            type: "table",
            title: "Degradation ladder (example: support assistant)",
            head: ["Level", "Behavior"],
            rows: [
              ["Normal", "Frontier model, full agent with tools"],
              [
                "Primary down",
                "Fallback provider; same prompts validated for it",
              ],
              ["Both slow", "Smaller model, fewer steps, no reranking"],
              [
                "LLM unavailable",
                "Show top search results with links; offer human handoff",
              ],
              ["Overload", "Queue non-urgent work; shed low-priority traffic"],
            ],
          },
        ],
        concepts: [
          [
            "Retry budget",
            "Cap retries across the whole request so retries don't multiply across layers.",
          ],
          [
            "Jitter",
            "Random delay spread so clients don't retry in sync (thundering herd).",
          ],
          [
            "Circuit breaker",
            "Open after N failures, half-open to probe, close on recovery.",
          ],
          [
            "Bulkhead",
            "Separate concurrency pools per feature or tenant so one can't starve the others.",
          ],
          [
            "Idempotency",
            "Retried operations don't repeat side effects (see [[t20]]).",
          ],
          [
            "SLOs",
            "e.g. 99.5% of chat requests get a first token within 2 s; error budget drives priorities.",
          ],
        ],
      },
      realWorld: [
        "**Multi-provider fallback**: Azure OpenAI primary, OpenAI or Bedrock secondary, behind a gateway (see [[u6]]).",
        "**Provisioned throughput** capacity for predictable latency on critical features, pay-as-you-go for the rest.",
        "**Incident pattern**: retries in the SDK, the agent framework and the app stacked to 27 attempts per request during an outage. A single retry layer with a budget fixed it.",
      ],
      learn: {
        core: [
          "Timeouts at every hop",
          "Retry with backoff and jitter on retryable errors",
          "Handling 429 and `Retry-After`",
          "Fallback model",
          "Clear error responses",
        ],
        senior: [
          "Retry budgets across layers",
          "Circuit breakers and bulkheads",
          "Load shedding and queues",
          "Degradation ladders",
          "SLOs and error budgets for AI features",
          "Chaos testing provider failures",
        ],
        tools: [
          "tenacity",
          "pybreaker / aiobreaker",
          "LiteLLM router",
          "Gateway fallbacks",
          "Toxiproxy (fault injection)",
        ],
      },
      build:
        "Wrap your LLM client with timeouts, one retry layer with jitter and budget, a circuit breaker, and a fallback model. Inject failures (429s, timeouts, 500s) and show the user experience at each level of the degradation ladder.",
      practice: [
        "Find every layer that retries in your stack (SDK, framework, app) and reduce it to one.",
        "Simulate 30% 429 responses; measure success rate and latency with and without jitter.",
        "Implement a circuit breaker and watch it open and recover.",
        "Validate your prompts on the fallback model with your eval set.",
        "Write a degradation ladder for your project.",
      ],
      done: "You can demo your app surviving a primary-provider outage.",
      interview: [
        {
          type: "design",
          q: "Your LLM provider goes down at peak traffic. What happens in your system?",
          a: [
            "Timeouts fire quickly; retries are limited by a budget; the circuit breaker opens and the gateway routes to a fallback provider whose prompts were already validated by evals; if capacity is short, degrade to a smaller model and fewer agent steps, then to search results and human handoff; queue non-urgent jobs. Alerts fire on fallback rate; status is shown to users.",
          ],
        },
        {
          type: "scenario",
          q: "During a provider incident, your traffic to the provider increased 5×. Why?",
          a: [
            "Stacked retries without jitter across layers (SDK + framework + app) and clients retrying on top. Fix: one retry layer, budgets, jitter, honor `Retry-After`, circuit breakers, and disable client auto-retry for non-idempotent requests.",
          ],
        },
        {
          type: "concept",
          q: "Which errors should you retry when calling an LLM?",
          a: [
            "Retry 429 (after backoff or `Retry-After`), 5xx and timeouts or connection errors. Don't retry 400-class validation, auth or content-filter errors; fix or report them. For schema-validation failures, do a corrective retry with the error message, capped.",
          ],
        },
      ],
      related: ["u6", "t3", "u9", "t32"],
    },
    {
      id: "t32",
      kind: "lesson",
      title: "Cost & latency engineering",
      priority: "must",
      senior: true,
      time: "2 days",
      demand: {
        level: "High",
        stat: "Cost and latency budgets are asked in nearly every GenAI system-design round",
        src: "loop",
      },
      tags: [
        "cost",
        "latency",
        "tokens",
        "caching",
        "prompt caching",
        "batching",
        "ttft",
      ],
      summary:
        "Estimate cost and latency by hand, then cut them with routing, caching, smaller context and fewer steps, without losing quality.",
      overview: [
        "Every LLM request has a price (input tokens × input price + output tokens × output price) and a latency (queueing + prefill + decode + tool time). At scale these numbers decide whether a feature is viable. Seniors are expected to estimate them on a whiteboard and know the levers.",
      ],
      why: [
        "AI features often launch with unknown unit economics; finance will ask for cost per user or per ticket.",
        "Latency targets (TTFT under 1–2 s for chat) shape architecture choices like streaming, routing and reranking depth.",
        "Agents multiply cost: each step re-sends a growing context.",
      ],
      expect: {
        mid: "Tracks token usage and cost per request; uses streaming and caching.",
        senior:
          "Computes cost per request and per month from first principles, sets per-feature budgets, and picks optimizations by measured impact on cost, latency and quality.",
      },
      how: {
        text: [
          "Worked example with **illustrative prices** of $3 per million input tokens and $15 per million output tokens (check current pricing). A RAG answer with 3,000 input and 400 output tokens costs 3,000 × $3/1M + 400 × $15/1M = $0.009 + $0.006 = **$0.015**. At 1 million requests a month, that is about $15,000.",
          "An agent with 6 steps whose context grows from 3k to 12k tokens sends about 45k input tokens in total plus ~1.8k output: $0.135 + $0.027 = **~$0.16 per task**, 10× the RAG call. If prompt caching covers 80% of input tokens at a tenth of the price, input drops to about $0.038 and the task to about **$0.065**.",
        ],
        diagrams: [
          {
            type: "table",
            title: "Where the time goes (typical chat RAG request)",
            head: ["Stage", "Typical latency", "Levers"],
            rows: [
              [
                "Auth, routing, query rewrite",
                "50–600 ms",
                "Skip rewrite for first turns; small model",
              ],
              [
                "Embedding + retrieval",
                "50–300 ms",
                "Run in parallel with other lookups; cache",
              ],
              [
                "Rerank",
                "50–400 ms",
                "Rerank fewer candidates; smaller reranker",
              ],
              [
                "LLM prefill (TTFT)",
                "0.3–3 s",
                "Shorter context; prompt caching; smaller model",
              ],
              ["LLM decode", "1–20 s", "Shorter outputs; stream; faster model"],
              [
                "Tool calls (agents)",
                "0.1–5 s each",
                "Parallelize; fewer steps; better tools",
              ],
            ],
          },
          {
            type: "table",
            title: "Optimization levers",
            head: ["Lever", "Cost", "Latency", "Quality risk"],
            rows: [
              [
                "Route easy requests to small models",
                "↓↓",
                "↓",
                "Medium; validate with evals",
              ],
              [
                "Prompt caching (stable prefix)",
                "↓↓ on input",
                "↓ TTFT",
                "None",
              ],
              [
                "Response / semantic cache",
                "↓↓ on hits",
                "↓↓",
                "Stale or wrong-user answers if keyed badly",
              ],
              ["Trim context (fewer, better chunks)", "↓", "↓", "Low–medium"],
              ["Cap output length", "↓", "↓", "Low"],
              ["Fewer agent steps (better tools)", "↓↓", "↓↓", "Low"],
              [
                "Batch API for offline work",
                "↓ (often ~50%)",
                "↑ (hours)",
                "None",
              ],
              ["Streaming", "—", "↓ perceived", "None"],
            ],
          },
        ],
        concepts: [
          [
            "Unit economics",
            "Cost per request, per active user, per resolved ticket. Compare with the value delivered.",
          ],
          [
            "Token budget per feature",
            "Enforced max input, output and steps; alerts on overruns.",
          ],
          [
            "Hidden tokens",
            "Reasoning tokens, tool schemas and system prompts all count.",
          ],
          [
            "TTFT vs total latency",
            "Optimize TTFT for chat; total time for batch and agents.",
          ],
          [
            "Provisioned vs on-demand",
            "Reserved capacity gives steady latency at a fixed cost.",
          ],
        ],
      },
      realWorld: [
        "**Support automation**: cost per resolved ticket is compared with the human handling cost to justify the project.",
        "**Batch summarization** overnight uses providers' batch APIs at a discount.",
        "**Spend alerts** per tenant catch a single customer's script hammering the API.",
      ],
      learn: {
        core: [
          "Token pricing and counting",
          "Cost per request calculation",
          "Latency breakdown per stage",
          "Streaming and caching",
        ],
        senior: [
          "Back-of-envelope estimates for design rounds",
          "Prompt caching mechanics",
          "Routing and cascades",
          "Per-feature budgets and alerts",
          "Trade-off tables with quality numbers",
        ],
        tools: [
          "Provider usage APIs",
          "LiteLLM cost tracking",
          "Langfuse / LangSmith cost views",
          "Batch APIs",
        ],
      },
      build:
        "A cost and latency report for your project: per-request cost and p50/p95 latency per stage, then three optimizations with before/after cost, latency and eval scores.",
      practice: [
        "Compute monthly cost for 10k daily users × 8 questions each with your actual token counts.",
        "Break down latency per stage for 100 requests; find the top two contributors.",
        "Restructure prompts for caching; read cached-token counts from provider usage.",
        "Route 50% of traffic to a smaller model and measure quality impact.",
      ],
      done: "You can estimate any request's cost and latency on a whiteboard and back it with your project's numbers.",
      interview: [
        {
          type: "design",
          q: "Estimate monthly LLM cost for a support bot handling 200k conversations, 5 turns each.",
          a: [
            "State assumptions: per turn ~2.5k input (system + context + history) and 250 output tokens; 1M turns/month. Input 2.5B tokens, output 250M. At $3 and $15 per million: $7,500 + $3,750 ≈ $11,250/month before caching. Then levers: prompt caching for the stable prefix, routing simple turns to a small model, trimming history. Always show the formula and assumptions.",
          ],
        },
        {
          type: "scenario",
          q: "Product wants first token under 1 second; you're at 2.8 s. What do you do?",
          a: [
            "Measure the breakdown first. Typical fixes: parallelize retrieval with other lookups, reduce reranking depth, shorten the prompt (fewer chunks, compacted history), use prompt caching, skip query rewriting on first turns, use a faster model for the first response, and stream immediately with a status event.",
          ],
        },
        {
          type: "concept",
          q: "Why are agents so much more expensive than single calls?",
          a: [
            "Each step re-sends the whole growing context (system prompt, tool schemas, history, tool results), so input tokens grow roughly quadratically with the number of steps, plus each step's output. Fewer steps, smaller tool results, compaction and prompt caching are the main levers.",
          ],
        },
      ],
      related: ["t6", "u8", "u5", "u6"],
    },
    {
      id: "u6",
      kind: "lesson",
      title: "LLM gateway & provider management",
      priority: "nice",
      senior: true,
      time: "1–2 days",
      demand: {
        level: "Growing",
        stat: "Infrastructure & platform duties in 51.4% of Nov postings; AI-support roles grew to 32.9%",
        src: "fgResp",
      },
      tags: [
        "llm gateway",
        "litellm",
        "routing",
        "fallback",
        "budgets",
        "platform",
      ],
      summary:
        "One internal service between your apps and all model providers, handling auth, routing, fallbacks, budgets, caching and logging.",
      overview: [
        "An LLM gateway is a proxy every application calls instead of calling providers directly. It gives one place to manage API keys, enforce budgets and rate limits, route to models, fail over between providers, cache, redact and log.",
        "As companies run many AI features, the gateway becomes part of an internal AI platform, a common senior and platform-engineer responsibility.",
      ],
      why: [
        "Without it, every team handles keys, retries, logging and costs differently, and nobody knows total spend.",
        "Swapping or adding providers becomes a config change instead of code changes across services.",
        "It's a standard system design question ('Design an LLM gateway').",
      ],
      expect: {
        mid: "Uses a gateway or router library with fallbacks.",
        senior:
          "Designs a gateway: unified API, per-team budgets, routing and fallback policies, caching, PII redaction, observability, and model rollout controls.",
      },
      how: {
        diagrams: [
          {
            type: "flow",
            title: "Gateway request path",
            steps: [
              "App request (virtual key)",
              { label: "AuthN + team budget", sub: "reject if over" },
              { label: "Policy", sub: "allowed models, PII redaction" },
              { label: "Cache lookup" },
              {
                label: "Route",
                sub: "by model alias, weights, latency",
                hl: true,
              },
              { label: "Provider call", sub: "retry / fallback" },
              { label: "Log + meter", sub: "tokens, cost, latency, trace id" },
            ],
          },
        ],
        concepts: [
          [
            "Model aliases",
            "Apps call `support-default`; the gateway maps it to a concrete model version. Enables rollouts.",
          ],
          [
            "Virtual keys",
            "Per-team keys with budgets and allowed models; real provider keys stay in the gateway.",
          ],
          [
            "Weighted routing / canary",
            "Send 5% of an alias to a new model; compare metrics.",
          ],
          [
            "Unified API",
            "One request format (often OpenAI-compatible) translated to each provider.",
          ],
          [
            "Gateway as SPOF",
            "Run it highly available; keep it thin and fast; fail open or closed by policy.",
          ],
        ],
      },
      realWorld: [
        "**Open-source gateways** (LiteLLM proxy, Portkey, Envoy AI Gateway, Kong AI Gateway) and cloud ones (Cloudflare AI Gateway, Azure API Management) are common.",
        "**Chargeback**: platform teams bill AI usage back to product teams using gateway metering.",
        "**Model rollouts**: a new model is canaried behind an alias with automatic rollback on error-rate spikes.",
      ],
      learn: {
        core: [
          "Gateway responsibilities",
          "Running LiteLLM proxy or similar",
          "Fallback configuration",
          "Per-key budgets",
        ],
        senior: [
          "Gateway design for HA and low overhead",
          "Alias-based rollouts and canaries",
          "Policy enforcement (models, data, regions)",
          "Metering and chargeback",
          "Streaming through the gateway",
        ],
        tools: [
          "LiteLLM",
          "Portkey",
          "Envoy AI Gateway",
          "Kong AI Gateway",
          "Cloudflare AI Gateway",
          "Azure APIM / AWS API Gateway",
        ],
      },
      build:
        "Run LiteLLM proxy in front of two providers with model aliases, per-team virtual keys and budgets, fallback routing and logging to your observability tool. Canary a new model at 10% on one alias.",
      practice: [
        "Point your app at the gateway instead of the provider; nothing else changes.",
        "Configure a fallback and kill the primary provider's key; confirm traffic fails over.",
        "Set a small budget for a key and confirm requests are rejected when exceeded.",
        "Canary a new model on an alias and compare eval scores and latency.",
      ],
      done: "You can draw a gateway on a whiteboard and explain how it handles keys, budgets, routing and failures.",
      interview: [
        {
          type: "design",
          q: "Design an LLM gateway for a company with 30 teams using AI.",
          a: [
            "Stateless, horizontally scaled proxy with an OpenAI-compatible API. Virtual keys per team with budgets and allowed models; secrets in a vault. Policy layer for PII redaction and data-region rules. Model aliases with weighted routing, canaries and fallbacks; retries and circuit breakers. Exact cache; optional semantic cache per team. Streaming pass-through. Metering to a cost DB for chargeback; traces to observability. HA across zones; latency overhead under ~20 ms.",
          ],
        },
        {
          type: "concept",
          q: "Why use model aliases instead of model names in application code?",
          a: [
            "Aliases decouple apps from concrete model versions, so the platform can upgrade, canary, roll back or fail over models centrally, with evals, without code changes in every service.",
          ],
        },
      ],
      related: ["t42", "t32", "u8", "c1"],
    },
    {
      id: "u9",
      kind: "lesson",
      title: "Durable execution & background jobs",
      priority: "nice",
      time: "1–2 days",
      demand: {
        level: "Medium",
        stat: "Long-running agents and batch document processing are growing use cases",
        src: "fgUse",
      },
      tags: [
        "durable execution",
        "queues",
        "temporal",
        "celery",
        "workers",
        "long-running agents",
      ],
      summary:
        "Move long agent runs and batch work off the request path into jobs that survive failures and report progress.",
      overview: [
        "Some AI work takes minutes or hours: research reports, processing thousands of documents, multi-step agents waiting for approvals. That work shouldn't live inside an HTTP request. A **job** pattern accepts the request, queues the work, runs it on workers that persist progress, and reports status back.",
        "**Durable execution** engines (Temporal, Restate, AWS Step Functions, or LangGraph's own persistence) record each step so a crash resumes where it stopped.",
      ],
      why: [
        "HTTP timeouts, deploys and pod restarts kill long requests.",
        "Batch work needs throttling against provider rate limits and retries per item.",
        "Waiting for humans or external callbacks can take days.",
      ],
      expect: {
        mid: "Runs long tasks in a queue with workers and a status endpoint.",
        senior:
          "Chooses between queues, workflow engines and graph checkpointing; designs idempotent steps, progress reporting, cancellation and rate-limited batch execution.",
      },
      how: {
        diagrams: [
          {
            type: "flow",
            title: "Durable agent job",
            steps: [
              "POST /jobs → 202 + job_id",
              "Enqueue",
              { label: "Worker runs step", sub: "rate-limited" },
              { label: "Persist progress", hl: true },
              { label: "Wait", sub: "human / callback / timer" },
              "Resume idempotently",
              { label: "Notify", sub: "SSE, webhook, email" },
            ],
          },
          {
            type: "table",
            title: "Options",
            head: ["Option", "Good for", "Trade-off"],
            rows: [
              [
                "Queue + workers (Celery, RQ, SQS, Arq)",
                "Independent tasks, batches",
                "You implement progress, resume and orchestration",
              ],
              [
                "LangGraph persistence + workers",
                "Agent graphs with interrupts",
                "Graph-level durability; you still run workers",
              ],
              [
                "Workflow engine (Temporal, Step Functions)",
                "Long, multi-step, multi-service processes",
                "New system to learn and operate; strong guarantees",
              ],
            ],
          },
        ],
        concepts: [
          [
            "Job status API",
            "`GET /jobs/{id}` with state, progress and partial results.",
          ],
          [
            "Per-item retries",
            "Failed documents retry individually; poison items go to a dead-letter queue.",
          ],
          [
            "Cancellation",
            "Users can cancel; workers check a flag between steps.",
          ],
          [
            "Deterministic workflows",
            "Engines like Temporal replay workflow code; side effects go in activities.",
          ],
        ],
      },
      realWorld: [
        "**Due-diligence reports** generated over 20–40 minutes with progress updates.",
        "**Nightly document pipelines** process tens of thousands of files with throttled LLM calls.",
        "**Approval-heavy processes** (procurement, claims) wait days for human steps.",
      ],
      learn: {
        core: [
          "Job pattern (202 + status)",
          "Queues and workers",
          "Progress persistence",
          "Per-item retries and dead-letter queues",
        ],
        senior: [
          "Durable execution concepts",
          "Temporal vs queue vs checkpointing trade-offs",
          "Rate-limited batch orchestration",
          "Cancellation and cleanup",
        ],
        tools: [
          "Celery / Arq / Dramatiq",
          "AWS SQS + Lambda/ECS",
          "Temporal",
          "AWS Step Functions",
          "LangGraph Platform",
        ],
      },
      build:
        "Turn your research agent into a job: `POST /jobs` returns an id, a worker runs the graph with checkpointing, `GET /jobs/{id}` shows progress, and SSE pushes updates. Kill a worker mid-run and show it resumes.",
      practice: [
        "Implement the 202 + status pattern for one long endpoint.",
        "Process 1,000 documents with a rate-limited worker pool; record failures in a dead-letter queue.",
        "Add cancellation between steps.",
        "Build the same flow in Temporal (or read its tutorial) and compare.",
      ],
      done: "No request in your app runs longer than your load balancer's timeout.",
      interview: [
        {
          type: "design",
          q: "Design a system that generates 50-page research reports with an agent.",
          a: [
            "Async job API; orchestrator graph with checkpointing on a worker pool; parallel sub-research tasks rate-limited per provider; progress events to the client via SSE; partial results stored; human review step before delivery; idempotent steps; cancellation; per-job budget; traces for each job.",
          ],
        },
        {
          type: "concept",
          q: "LangGraph checkpointing or Temporal?",
          a: [
            "LangGraph checkpointing is enough when the durable unit is the agent graph itself and you control the workers. Temporal fits long-running business processes spanning many services, with strict guarantees, timers and visibility. They can combine: Temporal orchestrates the process, an activity runs the agent.",
          ],
        },
      ],
      related: ["t20", "t42", "t3"],
    },
    {
      id: "t40",
      kind: "lesson",
      title: "Containers, Kubernetes & cloud AI services",
      priority: "must",
      time: "2–3 days",
      demand: {
        level: "Very high",
        stat: "AWS 39.3%, Azure 29.7%, GCP 29.1%, Docker 24.2%, Kubernetes 23.6% of postings",
        src: "fg",
      },
      tags: [
        "docker",
        "kubernetes",
        "aws",
        "azure",
        "gcp",
        "bedrock",
        "deployment",
        "terraform",
      ],
      summary:
        "Package and run AI services in the cloud, and know one cloud's managed AI services well.",
      overview: [
        "AI services deploy like other services: containers, orchestrated on Kubernetes or a managed container platform, with infrastructure as code. What's specific: long-lived streaming connections, large dependencies, GPU workloads (if self-hosting models), and managed AI services (Bedrock, Azure OpenAI/AI Foundry, Vertex AI) that companies prefer for data residency and procurement.",
      ],
      why: [
        "AWS alone appears in 39.3% of postings; most roles name at least one cloud.",
        "Many enterprises require models to run inside their cloud account for compliance.",
        "Deployment details (timeouts, autoscaling signals, secrets) cause most launch-day incidents.",
      ],
      expect: {
        mid: "Writes production Dockerfiles, deploys to a managed container service, uses secrets managers.",
        senior:
          "Designs the deployment: autoscaling on the right signals, streaming-friendly load balancing, IaC, environment promotion, and picks managed AI services vs direct APIs vs self-hosting.",
      },
      how: {
        diagrams: [
          {
            type: "layers",
            title: "Typical AWS deployment (Azure/GCP have equivalents)",
            layers: [
              {
                name: "Edge",
                items: [
                  "CloudFront / WAF",
                  "ALB (idle timeout raised for SSE)",
                ],
              },
              {
                name: "Compute",
                items: [
                  "ECS Fargate or EKS",
                  "API pods (stateless)",
                  "Worker pods (queue consumers)",
                ],
                hl: true,
              },
              {
                name: "AI services",
                items: [
                  "Bedrock / external APIs via gateway",
                  "SageMaker or EKS GPU nodes if self-hosting",
                ],
              },
              {
                name: "Data",
                items: [
                  "RDS Postgres + pgvector",
                  "ElastiCache Redis",
                  "S3 documents",
                  "OpenSearch (optional)",
                ],
              },
              {
                name: "Ops",
                items: [
                  "Secrets Manager",
                  "CloudWatch / OTel",
                  "IAM roles per service",
                  "Terraform / CDK",
                ],
              },
            ],
          },
          {
            type: "table",
            title: "Cloud AI services cheat sheet",
            head: ["Need", "AWS", "Azure", "GCP"],
            rows: [
              [
                "Hosted foundation models",
                "Bedrock",
                "Azure OpenAI / AI Foundry",
                "Vertex AI (Gemini + Model Garden)",
              ],
              [
                "Managed RAG / search",
                "Bedrock Knowledge Bases, Kendra, OpenSearch",
                "Azure AI Search",
                "Vertex AI Search",
              ],
              [
                "Managed agents",
                "Bedrock Agents / AgentCore",
                "AI Foundry Agent Service",
                "Vertex AI Agent Engine",
              ],
              [
                "Guardrails",
                "Bedrock Guardrails",
                "AI Content Safety",
                "Model Armor",
              ],
              [
                "Custom model hosting",
                "SageMaker, EKS GPUs",
                "Azure ML, AKS GPUs",
                "Vertex endpoints, GKE GPUs",
              ],
            ],
            note: "Service names change; know the categories and one cloud in depth.",
          },
        ],
        concepts: [
          [
            "Multi-stage builds",
            "Small runtime images; build deps stay in the builder stage.",
          ],
          [
            "Autoscaling signal",
            "Scale API pods on concurrent connections or in-flight requests, not CPU (LLM calls are I/O-bound).",
          ],
          [
            "Streaming and LBs",
            "Raise idle timeouts, disable buffering, send heartbeats.",
          ],
          [
            "Graceful shutdown",
            "Drain streaming connections and finish or checkpoint jobs on SIGTERM.",
          ],
          [
            "IAM per service",
            "Each service gets only the permissions it needs (e.g. invoke specific Bedrock models).",
          ],
          [
            "Infrastructure as code",
            "Terraform/CDK/Bicep so environments are reproducible.",
          ],
        ],
      },
      realWorld: [
        "**Enterprises** on AWS often must use Bedrock so data stays in their account and region.",
        "**Streaming outages** after launch commonly trace back to load-balancer idle timeouts.",
        "**Separate API and worker deployments** scale independently: API on connections, workers on queue depth.",
      ],
      learn: {
        core: [
          "Dockerfiles for Python services",
          "One managed container platform",
          "Secrets management",
          "Health and readiness probes",
          "One cloud's AI service for models",
        ],
        senior: [
          "Kubernetes basics: deployments, HPA, probes, resources",
          "Autoscaling on custom metrics",
          "IaC and environment promotion",
          "Managed AI services vs direct APIs vs self-hosting",
          "Cost and quota management in the cloud",
        ],
        tools: [
          "Docker",
          "Kubernetes / EKS / AKS / GKE",
          "ECS Fargate / Cloud Run / Container Apps",
          "Terraform",
          "Bedrock / Azure OpenAI / Vertex AI",
          "GitHub Actions",
        ],
        skip: [
          "Deep Kubernetes administration (unless AI-support/platform role)",
        ],
      },
      build:
        "Deploy your project to one cloud with Terraform: API and worker containers, managed Postgres with pgvector, Redis, secrets manager, the cloud's model service behind your gateway, and SSE working through the load balancer.",
      practice: [
        "Write a multi-stage Dockerfile; get the image under 300 MB.",
        "Deploy to a managed container service; add readiness and liveness checks.",
        "Raise the load balancer idle timeout and test a 2-minute stream.",
        "Call the cloud's hosted model with an IAM role, no API keys in code.",
        "Configure autoscaling on in-flight requests.",
      ],
      done: "Your project runs in the cloud from code, and you can explain every component's role.",
      interview: [
        {
          type: "concept",
          q: "Why not autoscale an LLM API on CPU?",
          a: [
            "The pods spend most time waiting on LLM calls, so CPU stays low even when they're saturated with connections. Scale on concurrent requests, connection count, queue depth or latency.",
          ],
        },
        {
          type: "design",
          q: "Bedrock vs calling OpenAI/Anthropic directly vs self-hosting: how do you decide?",
          a: [
            "Managed cloud services: data stays in your account and region, existing IAM, procurement and compliance are simpler, but model availability may lag. Direct APIs: newest models and features, separate contract and data agreements. Self-hosting: control, privacy and possibly lower cost at very high steady volume, but GPU ops and lower model quality options. Many companies combine them behind a gateway.",
          ],
        },
      ],
      related: ["c1", "t42", "t43", "t4"],
    },
    {
      id: "c1",
      kind: "lesson",
      title: "LLMOps: versioning, release & monitoring",
      priority: "must",
      time: "1–2 days",
      demand: {
        level: "High",
        stat: "CI/CD 36.9%, MLOps 16.2%, monitoring 14.5% of postings",
        src: "fg",
      },
      tags: [
        "llmops",
        "ci/cd",
        "prompt versioning",
        "canary",
        "drift",
        "monitoring",
      ],
      summary:
        "Ship prompt, model and retrieval changes safely: version everything, gate with evals, roll out gradually, watch quality in production.",
      overview: [
        "In LLM apps, behavior changes come from more than code: prompts, model versions, retrieval settings, embedding models, tool descriptions and the data itself. LLMOps treats all of these as versioned release artifacts with tests, staged rollout and monitoring.",
      ],
      why: [
        "A prompt or model change can degrade quality without any error or alert.",
        "Providers update models; your data changes daily. Quality drifts without code changes.",
        "Interviewers ask 'how do you deploy a prompt change?' to see if you treat it like production code.",
      ],
      expect: {
        mid: "Keeps prompts and configs in version control and runs evals in CI.",
        senior:
          "Designs the full release process: config versioning, eval gates, canary or shadow testing, online quality monitoring, rollback and drift detection.",
      },
      how: {
        diagrams: [
          {
            type: "flow",
            title: "Release pipeline for an AI change",
            steps: [
              "PR: prompt / model / retrieval config",
              {
                label: "Unit tests + offline evals",
                sub: "thresholds per slice",
              },
              { label: "Shadow or canary", sub: "5% traffic", hl: true },
              {
                label: "Online metrics",
                sub: "judge pass rate, feedback, cost, latency",
              },
              "Promote or auto-rollback",
              "Version tagged in every trace",
            ],
          },
          {
            type: "table",
            title: "What to version",
            head: ["Artifact", "Why"],
            rows: [
              [
                "Prompts and templates",
                "Most frequent change; biggest behavior impact",
              ],
              [
                "Model + parameters",
                "Pinned versions; temperature, max tokens",
              ],
              ["Retrieval config", "Chunking, top-k, reranker, filters"],
              [
                "Embedding model + index version",
                "Changing it requires re-indexing",
              ],
              ["Tool definitions", "Descriptions change agent behavior"],
              [
                "Eval datasets",
                "Scores are only comparable on the same version",
              ],
            ],
          },
        ],
        concepts: [
          [
            "Config as code",
            "One versioned config bundle per feature: prompt id, model alias, retrieval settings.",
          ],
          [
            "Shadow testing",
            "Run the new version on live traffic without showing users; compare outputs offline.",
          ],
          [
            "Canary",
            "Expose a small share of users; compare online metrics; roll back automatically on regression.",
          ],
          [
            "Drift",
            "Inputs (new topics), data (new documents) or model behavior change over time; monitor and re-evaluate.",
          ],
          [
            "Feature flags",
            "Turn AI features or versions on and off per tenant without deploys.",
          ],
        ],
      },
      realWorld: [
        "**Prompt PRs** get an automatic comment with eval deltas per slice.",
        "**Canaries** of a new model through the gateway alias, with rollback on thumbs-down rate increase.",
        "**Monthly re-evaluation** catches drift when new product lines appear in user questions.",
      ],
      learn: {
        core: [
          "Versioning prompts and configs",
          "Evals in CI",
          "Feature flags",
          "Logging versions in traces",
        ],
        senior: [
          "Shadow and canary for AI changes",
          "Online quality metrics and auto-rollback",
          "Drift detection",
          "Release process across teams",
        ],
        tools: [
          "GitHub Actions / GitLab CI",
          "LangSmith / Langfuse prompt management",
          "LaunchDarkly / Unleash",
          "MLflow (for model artifacts)",
          "Your gateway",
        ],
      },
      build:
        "A release process for your project: config bundle in Git, CI eval gate with a PR comment, a canary flag routing 10% of traffic to the new version, and a dashboard comparing versions.",
      practice: [
        "Move prompts and model settings into a versioned config file.",
        "Make CI post eval results on prompt-changing PRs.",
        "Implement a canary flag and compare two versions on live-like traffic.",
        "Define an auto-rollback rule (e.g. judge pass rate −3 points).",
      ],
      done: "A prompt change in your project goes through the same review, test and rollout path as code.",
      interview: [
        {
          type: "design",
          q: "How do you deploy a prompt change safely?",
          a: [
            "PR with the versioned prompt; offline evals with per-slice thresholds in CI and a results comment; review; canary to a small share via flag or gateway alias; monitor judge scores, feedback, cost and latency per version; promote or roll back; the version is in every trace for later analysis.",
          ],
        },
        {
          type: "scenario",
          q: "Quality dropped this week though nothing was deployed. What could it be?",
          a: [
            "Provider-side model change behind an alias, new or changed source documents, a shift in user questions (new product, season), index freshness issues, or an upstream tool/API change. Check traces by version, compare input distributions, re-run evals on the pinned config, and pin model versions.",
          ],
        },
      ],
      related: ["t39", "t29", "u6", "t31"],
    },
  ],
});
