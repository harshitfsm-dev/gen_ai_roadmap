addTrack({
  id: "foundations",
  group: "Core skills",
  icon: "🐍",
  title: "Python & Backend Foundations",
  blurb:
    "The engineering base AI roles assume. 86.9% of AI-first roles need skills beyond GenAI. Skim what you already ship; focus on async, streaming and the data layer.",
  topics: [
    {
      id: "t3",
      kind: "lesson",
      title: "Async Python & concurrency",
      priority: "must",
      time: "2–3 days",
      demand: {
        level: "High",
        stat: "Python in 71.6% of postings; async is assumed for LLM I/O",
        src: "fg",
      },
      tags: ["python", "asyncio", "concurrency", "semaphore", "taskgroup"],
      summary:
        "LLM apps spend most of their time waiting on the network. Async lets one process serve many waiting requests without falling over.",
      overview: [
        "`asyncio` runs many tasks on one thread. When a task waits on I/O (an LLM call, a database query, a vector search), it hands control back to the event loop so another task can run.",
        "An LLM call takes 1–30 seconds and uses almost no CPU. With sync code, each waiting request holds a thread. With async, thousands of waiting requests cost a few kilobytes each.",
      ],
      analogy:
        "A waiter who takes an order, hands it to the kitchen and serves other tables while the food cooks. A sync waiter stands at the kitchen door until the plate is ready.",
      why: [
        "Agents call several tools and models per request. Running independent calls concurrently cuts latency from the sum of the calls to roughly the slowest call.",
        "Providers enforce rate limits. You need a way to cap calls in flight (semaphores) and shed load (queues, backpressure).",
        "One blocking call inside an async handler (a sync SDK, `time.sleep`, heavy parsing) freezes every request on that worker. This is a common production incident.",
      ],
      expect: {
        mid: "Writes async endpoints and clients correctly, uses `gather`/`TaskGroup` for parallel calls, and knows not to block the event loop.",
        senior:
          "Designs concurrency limits per provider, handles cancellation and timeouts end to end, and can diagnose a frozen event loop or connection-pool exhaustion from metrics.",
      },
      how: {
        text: [
          "The event loop keeps a queue of ready tasks. Each `await` on I/O suspends the current coroutine and registers a callback for when the socket is ready. The loop then runs the next ready task. Nothing runs in parallel on the CPU; tasks take turns at every `await`.",
          "That is why blocking code is dangerous: a function that never awaits keeps the loop busy, and every other task waits. CPU-heavy or sync-only work goes to a thread (`asyncio.to_thread`) or a process pool.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "One agent request with concurrent calls",
            steps: [
              "Request arrives",
              { label: "Plan step", sub: "LLM call ~1.5 s" },
              {
                label: "Run 3 tools concurrently",
                sub: "TaskGroup, each with timeout",
                hl: true,
              },
              { label: "Wait for slowest", sub: "~0.8 s instead of 2.1 s" },
              { label: "Final LLM call", sub: "streamed" },
              "Response",
            ],
          },
          {
            type: "code",
            title: "Bounded, cancellable concurrency (Python 3.11+)",
            code: `import asyncio

LLM_SLOTS = asyncio.Semaphore(8)          # cap calls in flight to respect rate limits

async def summarize(llm, doc: str) -> str:
    async with LLM_SLOTS:
        async with asyncio.timeout(30):   # cancels the call if it hangs
            return await llm.generate(f"Summarize:\\n{doc}")

async def summarize_all(llm, docs: list[str]) -> list[str]:
    # TaskGroup: if one task fails, the others are cancelled and the error propagates
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(summarize(llm, d)) for d in docs]
    return [t.result() for t in tasks]

async def parse_pdf(path: str) -> str:
    # sync, CPU-heavy library -> run it off the event loop
    return await asyncio.to_thread(slow_sync_pdf_parser, path)`,
          },
        ],
        concepts: [
          [
            "Coroutine vs Task",
            "A coroutine is a paused function. A Task schedules it on the loop so it runs concurrently.",
          ],
          [
            "`gather` vs `TaskGroup`",
            "`gather` collects results; with `return_exceptions=True` it keeps going on failure. `TaskGroup` cancels siblings when one fails (structured concurrency).",
          ],
          [
            "Semaphore",
            "Limits how many coroutines enter a block at once. Used to respect provider rate limits and DB pool size.",
          ],
          [
            "Cancellation",
            "`CancelledError` is raised at the next await. Clean up in `finally`; don't swallow it.",
          ],
          [
            "Backpressure",
            "When producers outpace consumers, bound the queue and reject or delay new work instead of growing memory.",
          ],
          [
            "Threads, processes, GIL",
            "Threads help with blocking I/O libraries. CPU-bound work needs processes (or free-threaded builds) because of the GIL.",
          ],
        ],
      },
      realWorld: [
        "**Chat backends**: one FastAPI worker holds hundreds of streaming LLM connections open at once.",
        "**RAG**: embedding the query, running vector and keyword search, and fetching user permissions concurrently before building the prompt.",
        "**Batch jobs**: summarizing 50,000 tickets overnight with a semaphore sized to the provider's tokens-per-minute limit.",
        "**Incident pattern**: a sync PDF parser added to an async endpoint makes p99 latency jump for every user. Fixed by moving it to a thread pool or a worker queue.",
      ],
      learn: {
        core: [
          "Event loop, coroutines, tasks, `await` semantics",
          "`asyncio.gather`, `TaskGroup`, `asyncio.timeout`, `wait_for`",
          "Semaphores and bounded `asyncio.Queue` for rate limiting",
          "Async HTTP clients (`httpx.AsyncClient`) and connection reuse",
          "`asyncio.to_thread` / run_in_executor for blocking code",
          "Async DB drivers (`asyncpg`, SQLAlchemy async)",
        ],
        senior: [
          "Cancellation propagation from client disconnect down to the LLM call",
          "Sizing concurrency against provider TPM/RPM limits and DB pool size",
          "Detecting event-loop blocking (slow-callback logging, loop lag metrics)",
          "Retries with jitter that don't cause thundering herds",
          "When to move work out of the request path to a queue (see [[u9]])",
        ],
        tools: [
          "asyncio",
          "anyio",
          "httpx",
          "asyncpg",
          "aiofiles",
          "uvloop",
          "tenacity",
        ],
        skip: [
          "Writing your own event loop",
          "Deep generator-based coroutine history",
        ],
      },
      build:
        "A CLI that summarizes 200 documents with any LLM API, max 8 concurrent calls, a 30 s timeout per call, retry with jitter, and a progress bar. Compare total time against a sequential version.",
      practice: [
        "Write a sync and an async version of 'call an API 50 times'. Measure wall time for both.",
        "Add a `Semaphore(5)` and confirm with logs that no more than 5 calls overlap.",
        "Put a `time.sleep(2)` inside an async FastAPI endpoint and load-test it with 20 concurrent requests. Watch latency for a second endpoint on the same worker. Then fix it with `asyncio.to_thread`.",
        "Cancel a `TaskGroup` midway and verify that your `finally` blocks run.",
        "Wrap a flaky call with `tenacity` exponential backoff plus jitter; simulate 429 responses.",
      ],
      done: "You can explain, with a diagram, why one blocking call slows every request on a worker, and you can show a bounded-concurrency batch job.",
      interview: [
        {
          type: "concept",
          q: "What is the difference between concurrency and parallelism in Python, and which one does asyncio give you?",
          a: [
            "asyncio gives concurrency: many tasks make progress by taking turns at `await` points on one thread. Parallelism means running at the same time on multiple cores, which needs processes (or free-threaded Python). LLM apps are I/O-bound, so concurrency is usually what you need.",
          ],
        },
        {
          type: "concept",
          q: "When would you use `TaskGroup` instead of `asyncio.gather`?",
          a: [
            "Use `TaskGroup` when the tasks belong together and one failure should cancel the rest, for example fetching the context pieces for one answer. Use `gather(return_exceptions=True)` when partial results are acceptable, such as a batch where some items may fail.",
          ],
        },
        {
          type: "scenario",
          q: "After a release, p95 latency of your chat API tripled, but CPU is low and the LLM provider looks healthy. What do you check?",
          a: [
            "Suspect a blocked event loop: a sync SDK call, sync file or PDF parsing, or CPU-heavy JSON work inside an async handler. Check loop-lag metrics or enable asyncio debug slow-callback logging, diff the release for sync calls, and check connection-pool exhaustion (DB or HTTP) since waiting on a pool looks the same from outside.",
          ],
          pitfall: "Scaling up pods without finding the blocking call.",
        },
        {
          type: "scenario",
          q: "Your provider allows 500 requests per minute. 40 pods each run a batch job. How do you stay under the limit?",
          a: [
            "A per-pod semaphore isn't enough because the limit is global. Use a shared limiter (Redis token bucket) or route all calls through a gateway that enforces the limit (see [[u6]]). Add retry with backoff and jitter for the 429s that still happen, and queue work rather than spinning.",
          ],
        },
        {
          type: "design",
          q: "Design how a user's 'stop generating' click cancels work all the way down.",
          a: [
            "The browser closes the SSE stream or sends a cancel request. The server detects the disconnect (`request.is_disconnected()` or a cancelled generator), cancels the task running the agent, and the cancellation propagates to the in-flight HTTP call to the provider. Tool calls with side effects need idempotency or a compensating step. Log the partial usage so cost tracking stays correct.",
          ],
        },
      ],
      related: ["t4", "t5", "t42", "u9"],
    },
    {
      id: "t2",
      kind: "lesson",
      title: "Production Python: typing, Pydantic & project hygiene",
      priority: "must",
      time: "1–2 days",
      demand: {
        level: "Very high",
        stat: "Python in 71.6% of postings (75.9% of AI-first roles)",
        src: "fg",
      },
      tags: ["python", "typing", "pydantic", "testing", "packaging", "uv"],
      summary:
        "Typed models are the contracts between your API, your prompts, your tools and the LLM's output.",
      overview: [
        "In LLM systems, data crosses many untrusted boundaries: user input, model output, tool arguments, retrieved documents. Pydantic models validate data at each boundary; type hints make the contracts readable and checkable.",
        "The same Pydantic model can define a FastAPI request body, a tool's argument schema and the JSON schema the model must follow for structured output.",
      ],
      why: [
        "Model output is untrusted text until it is validated. A typed schema turns 'it usually returns JSON' into 'it returns this object or we retry'.",
        "Agent state and tool interfaces change often. Types catch breaking changes before production.",
        "Interviewers read your take-home code. Clean structure, types and tests signal seniority more than clever tricks.",
      ],
      expect: {
        mid: "Writes typed, tested code; uses Pydantic v2 models for requests, configs and LLM outputs.",
        senior:
          "Designs schemas as versioned contracts, sets up typing, linting and tests in CI, and keeps modules testable without calling real LLMs.",
      },
      how: {
        text: [
          "Pydantic v2 compiles validation in Rust and generates JSON Schema from your model (`Model.model_json_schema()`). LLM providers accept that schema for structured output and tool definitions. When output comes back, `Model.model_validate_json(text)` either returns a typed object or raises a precise error you can feed back to the model on retry.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "One schema, used at every boundary",
            steps: [
              {
                label: "Pydantic model",
                sub: "single source of truth",
                hl: true,
              },
              { label: "FastAPI request/response", sub: "OpenAPI docs" },
              { label: "Tool argument schema", sub: "sent to the model" },
              {
                label: "Structured output schema",
                sub: "constrains generation",
              },
              { label: "Validation on return", sub: "retry with the error" },
            ],
          },
          {
            type: "code",
            title: "A validated tool-argument model",
            code: `from typing import Literal
from pydantic import BaseModel, Field, model_validator

class RefundRequest(BaseModel):
    """Issue a refund for an order. Use only after the order is verified."""
    order_id: str = Field(pattern=r"^ORD-\\d{8}$", description="Order id like ORD-12345678")
    amount_cents: int = Field(gt=0, le=50_000, description="Refund amount in cents")
    reason: Literal["damaged", "late", "wrong_item", "other"]
    note: str | None = Field(default=None, max_length=500)

    @model_validator(mode="after")
    def note_required_for_other(self):
        if self.reason == "other" and not self.note:
            raise ValueError("note is required when reason is 'other'")
        return self

schema = RefundRequest.model_json_schema()      # give this to the model as the tool schema
args = RefundRequest.model_validate_json(llm_tool_args)   # raises ValidationError if wrong`,
          },
        ],
        concepts: [
          [
            "Type hints vs runtime validation",
            "Hints are checked by mypy/pyright before running. Pydantic checks real data at runtime. You need both.",
          ],
          [
            "`TypedDict` vs `BaseModel`",
            "TypedDict is a typed dict with no validation (LangGraph state often uses it). BaseModel validates and coerces.",
          ],
          [
            "`Protocol`",
            "Structural interfaces. Lets you swap LLM clients or vector stores in tests without inheritance.",
          ],
          [
            "Settings",
            "`pydantic-settings` loads config from env vars with types. Secrets never live in code.",
          ],
          [
            "Discriminated unions",
            "`Annotated[Union[A, B], Field(discriminator='type')]` lets the model pick one of several output shapes safely.",
          ],
        ],
      },
      realWorld: [
        "**Extraction pipelines** (invoices, claims, contracts) define the output as a Pydantic model and reject anything that doesn't validate.",
        "**Agent tools** generate their argument schema from Pydantic so the description the model sees matches the validation the server runs.",
        "**Config**: model names, temperatures and prompt versions loaded from typed settings so a typo fails at startup, not at 2 a.m.",
      ],
      learn: {
        core: [
          "Pydantic v2: `BaseModel`, `Field`, validators, `model_validate_json`, `model_json_schema`",
          "Type hints: generics, `Literal`, `Protocol`, `TypedDict`, `Annotated`",
          "Project layout: `src/`, settings module, dependency injection seams for testing",
          "pytest with fixtures and fakes for LLM clients",
          "Dependency management with `uv` or Poetry; lockfiles",
        ],
        senior: [
          "Schema evolution: adding optional fields, versioning tool contracts",
          "Static typing and linting in CI (mypy/pyright, ruff)",
          "Designing seams so 90% of tests run without network or model calls",
          "Python object model trade-offs you'll be asked about: mutability, copying, memory with large documents",
        ],
        tools: [
          "pydantic v2",
          "pydantic-settings",
          "mypy / pyright",
          "ruff",
          "pytest",
          "uv",
        ],
        skip: ["Python syntax drills and beginner puzzles", "Metaclass tricks"],
      },
      build:
        "A small package `extract/` with a Pydantic schema for invoices, a fake LLM client implementing a `Protocol`, and pytest tests that cover valid output, invalid output and retry-with-error.",
      practice: [
        "Model one real document type (invoice, resume, support ticket) as nested Pydantic models with field descriptions.",
        "Print `model_json_schema()` and read it as if you were the LLM: is every field clear?",
        "Write a retry loop: on `ValidationError`, send the error text back to the model and try again, max 2 times.",
        "Define an `LLMClient` Protocol; write a fake that returns canned responses; test your code with it.",
        "Add ruff + pyright to a pre-commit hook or CI job.",
      ],
      done: "Your LLM-facing code has no untyped dict juggling, and its tests run in under 5 seconds with no network.",
      interview: [
        {
          type: "concept",
          q: "Why is validating LLM output with Pydantic better than parsing it with regex or `json.loads`?",
          a: [
            "`json.loads` only checks syntax; it accepts wrong field names, wrong types and out-of-range values. Pydantic validates structure, types and business constraints, returns precise errors you can feed back for a retry, and gives you a typed object. The same model produces the JSON Schema you send to the provider, so the contract is defined once.",
          ],
        },
        {
          type: "concept",
          q: "When would you use `TypedDict` over a Pydantic model?",
          a: [
            "For internal data you already trust where validation cost and coercion aren't wanted, for example LangGraph state passed between your own nodes. Use Pydantic at trust boundaries: user input, model output, tool arguments, external APIs.",
          ],
        },
        {
          type: "scenario",
          q: 'A model sometimes returns `amount: "12.50"` as a string. How do you handle it?',
          a: [
            "Decide the policy explicitly. Pydantic in lax mode coerces numeric strings; strict mode rejects them. For money, use integer cents or `Decimal` and reject ambiguous values. Also tighten the schema description and use provider-native structured output so the model is constrained in the first place (see [[t17]]).",
          ],
        },
        {
          type: "design",
          q: "How do you structure an AI service so it is testable without calling a real LLM?",
          a: [
            "Put the LLM client, vector store and tools behind interfaces (Protocols) injected via FastAPI dependencies or constructors. Unit-test prompts' assembly, parsing and business logic with fakes. Keep a small set of integration tests against the real provider and run quality checks through an eval suite rather than unit tests (see [[t39]]).",
          ],
        },
      ],
      related: ["t17", "t26", "t39"],
    },
    {
      id: "t4",
      kind: "lesson",
      title: "FastAPI for AI services",
      priority: "must",
      time: "2–3 days",
      demand: {
        level: "High",
        stat: "APIs 25.8%, REST 16.7%, FastAPI 9.5% of postings; 61% of AI-first roles list backend skills",
        src: "fg",
      },
      tags: ["fastapi", "backend", "api", "auth", "dependency injection"],
      summary:
        "The API layer around your LLM logic: auth, validation, limits, streaming, health checks and clean separation of concerns.",
      overview: [
        "FastAPI is the most common Python framework for AI backends. It is async, uses Pydantic for validation and generates OpenAPI docs.",
        "An AI service differs from a CRUD API in three ways: requests are slow (seconds), expensive (tokens cost money) and non-deterministic. The API design has to account for all three.",
      ],
      why: [
        "Every AI feature reaches users through an API. Auth, rate limits, tenant scoping and timeouts live here.",
        "A clean layering (router → service → clients) is what lets you swap models, add evals and test without the network.",
        "Take-home assignments are usually 'build a small AI service'. The API structure is the first thing reviewers judge.",
      ],
      expect: {
        mid: "Builds a layered FastAPI service with Pydantic models, dependency injection, auth and tests.",
        senior:
          "Designs for slow and costly requests: per-user rate limits and budgets, timeouts, sync vs background-job endpoints, versioning, and observability with correlation IDs.",
      },
      how: {
        text: [
          "Keep the HTTP layer thin. Routers parse and authorize. Services hold business logic (build context, call the agent, validate output). Clients wrap external systems (LLM providers, vector DB, tools). FastAPI's dependency injection wires these together and makes them replaceable in tests.",
          "Use the `lifespan` handler to create long-lived clients once (HTTP connection pools, DB pools) instead of per request.",
        ],
        diagrams: [
          {
            type: "layers",
            title: "Layering of an AI backend",
            layers: [
              {
                name: "Middleware",
                items: [
                  "Correlation ID",
                  "Auth",
                  "Rate limit",
                  "CORS",
                  "Error mapping",
                ],
              },
              {
                name: "Routers",
                items: [
                  "/chat (SSE)",
                  "/jobs (async)",
                  "/documents",
                  "/health, /ready",
                ],
              },
              {
                name: "Services",
                items: [
                  "Context builder",
                  "Agent runner",
                  "Output validator",
                  "Budget check",
                ],
                hl: true,
              },
              {
                name: "Clients",
                items: [
                  "LLM gateway",
                  "Vector store",
                  "Postgres",
                  "Redis",
                  "Tools / MCP",
                ],
              },
            ],
          },
          {
            type: "split",
            title: "Pick the endpoint style by duration",
            cols: [
              {
                title: "Synchronous / streamed",
                tone: "good",
                items: [
                  "Chat, Q&A, short tool use",
                  "Under ~30–60 s",
                  "SSE stream to the client",
                  "Cancel on disconnect",
                ],
              },
              {
                title: "Background job",
                tone: "",
                items: [
                  "Research agents, batch extraction",
                  "Minutes to hours",
                  "`POST /jobs` → 202 + job id",
                  "Poll, SSE or webhook for status (see [[u9]])",
                ],
              },
            ],
          },
        ],
        concepts: [
          [
            "Dependency injection",
            "`Depends()` provides the current user, DB session or LLM client per request; override them in tests.",
          ],
          [
            "Lifespan",
            "Startup/shutdown hook for creating and closing pools and clients.",
          ],
          [
            "Health vs readiness",
            "Health = process alive. Readiness = can serve traffic (DB reachable, model config loaded).",
          ],
          [
            "Idempotency keys",
            "Clients send a key so a retried POST doesn't run an expensive or side-effecting agent twice.",
          ],
          [
            "Error mapping",
            "Translate provider errors (429, 5xx, timeouts, content filters) into clear API errors.",
          ],
        ],
      },
      realWorld: [
        "**Internal copilots** expose `/chat` with SSO-based auth; every request carries a tenant and user id used for retrieval filtering and cost attribution.",
        "**Per-user quotas**: a Redis counter blocks a user who has spent their daily token budget.",
        "**API gateways and load balancers** have idle timeouts (often 60 s by default). Long requests need streaming, keep-alives or a job pattern.",
      ],
      learn: {
        core: [
          "Routers, Pydantic request/response models, status codes",
          "`Depends`, `lifespan`, middleware, exception handlers",
          "Auth: OAuth2/JWT bearer tokens, API keys, role checks",
          "Testing with `TestClient`/`httpx.AsyncClient` and dependency overrides",
          "Health and readiness endpoints",
        ],
        senior: [
          "Rate limiting and token budgets per user/tenant",
          "Timeouts at every hop: client, LB, app, LLM call",
          "Idempotency for expensive or side-effecting endpoints",
          "API versioning and backward-compatible response changes",
          "Structured logging with correlation IDs that link to LLM traces",
        ],
        tools: [
          "FastAPI",
          "Starlette",
          "uvicorn / gunicorn",
          "slowapi or Redis limiter",
          "OpenTelemetry",
        ],
        skip: ["Basic CRUD tutorials", "Template rendering"],
      },
      build:
        "A `/v1/ask` endpoint with JWT auth, per-user rate limit in Redis, a 45 s timeout around the LLM call, a correlation id in every log line, and tests that override the LLM dependency with a fake.",
      practice: [
        "Restructure an existing endpoint into router → service → client layers.",
        "Create the LLM and DB clients in `lifespan`; confirm with logs they are created once.",
        "Add a dependency that resolves `current_user` and `tenant_id` from a JWT; reject requests without it.",
        "Add a Redis-based rate limiter (sliding window) and return 429 with `Retry-After`.",
        "Write tests for success, provider timeout and provider 429 using dependency overrides.",
      ],
      done: "You can draw your service's layers from memory and explain where auth, limits, timeouts and validation happen.",
      interview: [
        {
          type: "concept",
          q: "How is designing an API for LLM features different from a normal CRUD API?",
          a: [
            "Requests are slow, costly and non-deterministic. So: stream long responses, put timeouts on every hop, rate-limit and budget per user, make retries idempotent, return structured errors for provider failures, and log enough (prompt version, model, tokens) to debug and attribute cost later.",
          ],
        },
        {
          type: "design",
          q: "Design a FastAPI backend that handles 1,000 concurrent chat users.",
          a: [
            "Async workers with streamed responses; each worker holds many connections. Shared LLM client with a connection pool, concurrency limits per provider, and a gateway for fallback. Stateless API pods behind a load balancer with long idle timeouts; conversation state in Postgres, hot data in Redis. Per-user rate limits and budgets. Autoscale on concurrent connections, not CPU. Move long agent runs to a job queue.",
          ],
        },
        {
          type: "scenario",
          q: "Users report that long answers get cut off after exactly 60 seconds. What is happening?",
          a: [
            "An idle or request timeout somewhere in the chain: load balancer, reverse proxy, API gateway or client. Check each hop's timeout. Fixes: stream with periodic heartbeat events, raise idle timeouts for the streaming route, and move very long work to a background job with status updates.",
          ],
        },
        {
          type: "concept",
          q: "Why create clients in `lifespan` instead of per request?",
          a: [
            "HTTP and DB clients keep connection pools. Creating them per request wastes TLS handshakes, exhausts sockets and adds latency. Create them once at startup, share them, and close them on shutdown.",
          ],
        },
      ],
      related: ["t3", "t5", "t37", "t42"],
    },
    {
      id: "t5",
      kind: "lesson",
      title: "Streaming LLM responses (SSE)",
      priority: "must",
      time: "1–2 days",
      demand: {
        level: "High",
        stat: "Part of almost every chat or copilot UI",
      },
      tags: ["sse", "streaming", "fastapi", "websocket", "tokens"],
      summary:
        "Show the first words in under a second, report what the agent is doing, and stop cleanly when the user leaves.",
      overview: [
        "Server-Sent Events (SSE) is a one-way HTTP stream from server to browser. The server keeps the response open and writes `data:` lines as tokens and events become available.",
        "Streaming doesn't make the model faster. It changes perceived latency: users see the first token after ~0.5–2 s instead of waiting 10–20 s for the full answer.",
      ],
      why: [
        "Time-to-first-token is the latency users feel. It is a standard metric in AI product SLOs.",
        "Agents take several steps. Streaming step events ('searching documents…', 'calling CRM…') makes waiting tolerable and builds trust.",
        "Done badly, streaming leaks resources: generators keep calling the LLM after the user closed the tab, and you pay for tokens nobody sees.",
      ],
      expect: {
        mid: "Implements token streaming from an LLM through FastAPI to a browser, and handles the end of the stream and errors.",
        senior:
          "Streams typed events (tokens, tool calls, sources, errors), handles disconnects and cancellation, resumes with `Last-Event-ID`, and configures proxies and load balancers so nothing buffers.",
      },
      how: {
        text: [
          "An async generator yields chunks; FastAPI's `StreamingResponse` (or `sse-starlette`'s `EventSourceResponse`) writes them as `text/event-stream`. Each event is `event: <type>` and `data: <json>` followed by a blank line. The browser's `EventSource` (GET only) or a `fetch` reader (for POST bodies) consumes them.",
          "Proxies like nginx buffer responses by default. Disable buffering for the route (`X-Accel-Buffering: no`) or the user sees everything at once at the end.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Typed event stream from an agent",
            steps: [
              "Browser (fetch reader)",
              "FastAPI route",
              { label: "Agent run", sub: "async generator" },
              { label: "event: step", sub: "'Searching policies'" },
              { label: "event: token", sub: "text deltas", hl: true },
              { label: "event: sources", sub: "citations" },
              { label: "event: done", sub: "usage + trace id" },
            ],
          },
          {
            type: "code",
            title: "SSE endpoint with disconnect handling",
            code: `import json
from fastapi import FastAPI, Request
from fastapi.responses import StreamingResponse

app = FastAPI()

def sse(event: str, data: dict) -> str:
    return f"event: {event}\\ndata: {json.dumps(data)}\\n\\n"

@app.post("/v1/chat")
async def chat(req: Request, body: ChatIn):
    async def gen():
        try:
            async for ev in agent.stream(body.message):      # your agent/LLM stream
                if await req.is_disconnected():
                    break                                     # stop paying for tokens
                yield sse(ev.type, ev.payload)
            yield sse("done", {"trace_id": current_trace_id()})
        except ProviderError as e:
            yield sse("error", {"code": e.code, "retryable": e.retryable})
    return StreamingResponse(gen(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})`,
          },
        ],
        concepts: [
          [
            "SSE vs WebSocket",
            "SSE: one-way, plain HTTP, auto-reconnect, works through most proxies. WebSocket: two-way, needed for voice or collaborative editing.",
          ],
          [
            "TTFT",
            "Time to first token. Driven by queueing, prompt length (prefill) and network.",
          ],
          [
            "Heartbeats",
            "Comment lines (`: ping`) every 15 s keep idle connections from being closed by proxies.",
          ],
          [
            "Last-Event-ID",
            "Lets a reconnecting client resume. Requires buffering recent events server-side, e.g. in Redis.",
          ],
          [
            "Structured output while streaming",
            "Stream partial JSON or stream text and validate the final object at the end.",
          ],
        ],
      },
      realWorld: [
        "**Copilots** stream tokens plus 'sources' events so the UI renders citations as soon as retrieval finishes.",
        "**Agent UIs** show a live step list (planning, tool call, result) from streamed node events, e.g. LangGraph's stream modes.",
        "**Cost incidents**: generators that ignored disconnects kept generating for closed tabs; adding a disconnect check cut wasted output tokens.",
      ],
      learn: {
        core: [
          "SSE wire format: `event`, `data`, `id`, blank-line terminator",
          "Async generators and `StreamingResponse`",
          "Consuming streams in the browser (`EventSource`, `fetch` + `ReadableStream`)",
          "Provider streaming APIs (token deltas, tool-call deltas, usage at end)",
        ],
        senior: [
          "Disconnect detection and cancelling upstream calls",
          "Event schema design for multi-step agents",
          "Proxy/LB buffering and idle timeouts; heartbeats",
          "Resumable streams; measuring TTFT and tokens/s per request",
        ],
        tools: [
          "StreamingResponse",
          "sse-starlette",
          "EventSource",
          "LangGraph stream modes",
        ],
        skip: ["WebSockets for plain chat (unless you need two-way)"],
      },
      build:
        "A chat endpoint that streams `step`, `token`, `sources` and `done` events, stops the LLM call within 1 s of the browser tab closing, and logs TTFT for each request.",
      practice: [
        "Stream tokens from a provider SDK through FastAPI; watch the raw stream with `curl -N`.",
        "Add `step` events around each tool call of a simple agent.",
        "Close the client mid-stream and confirm from logs that generation stops.",
        "Put nginx in front without `X-Accel-Buffering: no` and observe the buffering; then fix it.",
        "Record TTFT and total latency as metrics.",
      ],
      done: "You can explain the full path of a token from the model to the screen and every place it can be delayed or lost.",
      interview: [
        {
          type: "concept",
          q: "SSE or WebSockets for an LLM chat? Why?",
          a: [
            "SSE in most cases: the data flow is server → client, it is plain HTTP (easy auth, load balancing and proxies), and browsers reconnect automatically. Choose WebSockets when you need low-latency two-way traffic such as voice, interruptions mid-stream or collaborative editing.",
          ],
        },
        {
          type: "scenario",
          q: "Streaming works locally, but in production users see the whole answer at once after 15 seconds. Why?",
          a: [
            "Something in the path is buffering: nginx/ingress proxy buffering, a CDN, compression middleware, or an API gateway that doesn't support streaming. Disable buffering for the route, exclude `text/event-stream` from gzip, and verify with `curl -N` at each hop.",
          ],
        },
        {
          type: "scenario",
          q: "Your token bill is 20% higher than the tokens you deliver to users. What could cause it?",
          a: [
            "Generations continuing after users disconnect, retries that re-generate full answers, hidden reasoning tokens, or agent steps whose output never reaches the user. Check disconnect handling first, then compare provider usage logs with delivered tokens per request.",
          ],
        },
        {
          type: "design",
          q: "How would you stream structured output, such as a JSON object, to a UI?",
          a: [
            "Options: stream text for display and validate the final JSON at the end; stream partial JSON using a tolerant parser and render fields as they complete; or emit separate typed events per field. Always validate the final object against the schema before acting on it.",
          ],
        },
      ],
      related: ["t4", "t3", "t18"],
    },
    {
      id: "t37",
      kind: "lesson",
      title: "PostgreSQL, pgvector & Redis",
      priority: "must",
      time: "2–3 days",
      demand: {
        level: "High",
        stat: "Vector DBs 22.6%, PostgreSQL 10.5%, SQL 14.6% of postings",
        src: "fg",
      },
      tags: ["postgres", "pgvector", "redis", "cache", "sqlalchemy", "rls"],
      summary:
        "Where AI apps keep durable state (conversations, documents, checkpoints, vectors) and fast ephemeral state (caches, limits, sessions).",
      overview: [
        "Most production AI apps run on PostgreSQL for durable data and Redis for short-lived data. With the `pgvector` extension, Postgres also stores embeddings and runs vector search, which is often enough up to tens of millions of vectors.",
        "Knowing which state is durable and which is disposable is a core design skill. Conversation history, audit logs and agent checkpoints must survive restarts; caches and rate-limit counters don't need to.",
      ],
      why: [
        "One database for relational data and vectors means one backup, one permission model and transactional updates when a document changes.",
        "Postgres Row-Level Security (RLS) enforces tenant isolation in the database, which also protects RAG retrieval.",
        "Redis handles rate limits, semantic caches, session data and queues, all of which AI apps need.",
      ],
      expect: {
        mid: "Models tables for users, conversations, messages and documents; uses async SQLAlchemy, migrations and Redis caching.",
        senior:
          "Chooses pgvector vs a dedicated vector DB with reasons, designs tenant isolation, sizes connection pools against concurrency, and separates durable from ephemeral state.",
      },
      how: {
        text: [
          "A typical schema: `documents` (source, owner, ACL, version) → `chunks` (text, metadata, `embedding vector(1536)`). An HNSW index on the embedding column serves similarity search; a regular B-tree or GIN index on metadata serves filters. Retrieval combines both in one SQL query.",
          "Redis sits in front for things that are read often and can be lost: cached LLM responses keyed by prompt hash, rate-limit counters, user sessions, short-lived agent scratch data.",
        ],
        diagrams: [
          {
            type: "code",
            title: "Vector search with a tenant filter in one query",
            code: `CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE chunks (
  id          bigserial PRIMARY KEY,
  tenant_id   uuid NOT NULL,
  doc_id      uuid NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  content     text NOT NULL,
  metadata    jsonb NOT NULL DEFAULT '{}',
  embedding   vector(1536) NOT NULL
);
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX ON chunks (tenant_id);

-- <=> is cosine distance; smaller is closer
SELECT id, content, 1 - (embedding <=> $1) AS score
FROM chunks
WHERE tenant_id = $2 AND metadata->>'doc_type' = 'policy'
ORDER BY embedding <=> $1
LIMIT 20;`,
          },
          {
            type: "split",
            title: "Durable vs ephemeral state",
            cols: [
              {
                title: "PostgreSQL (must survive)",
                tone: "good",
                items: [
                  "Users, tenants, permissions",
                  "Conversations and messages",
                  "Documents, chunks, embeddings",
                  "Agent checkpoints",
                  "Audit log of tool actions",
                  "Eval results",
                ],
              },
              {
                title: "Redis (can be lost)",
                items: [
                  "Response / semantic cache",
                  "Rate-limit and budget counters",
                  "Session data",
                  "Stream resume buffers",
                  "Job queues (or use a broker)",
                ],
              },
            ],
          },
        ],
        concepts: [
          [
            "HNSW in pgvector",
            "Graph index for fast approximate search. Tune `m`, `ef_construction` at build time and `hnsw.ef_search` at query time.",
          ],
          [
            "Filtered search pitfall",
            "Strict filters applied after the ANN search can return fewer than k rows. Use iterative scans (pgvector 0.8+), partial indexes or partition by tenant.",
          ],
          [
            "Row-Level Security",
            "Policies make every query see only the current tenant's rows, even if application code forgets a WHERE clause.",
          ],
          [
            "Connection pooling",
            "Async apps open many concurrent queries; use a pool sized below Postgres `max_connections`, plus PgBouncer at scale.",
          ],
          [
            "Cache keys",
            "Exact cache: hash of model + prompt version + inputs. Semantic cache: embedding similarity, riskier, needs a high threshold.",
          ],
        ],
      },
      realWorld: [
        "**Multi-tenant SaaS copilots** keep one `chunks` table with RLS by `tenant_id`, so a retrieval bug can't leak another customer's data.",
        "**LangGraph** ships a Postgres checkpointer; agent state lives next to the app's other data.",
        "**Response caching** for repeated questions (FAQ-style traffic) cuts cost noticeably; the cache key includes the prompt version so a prompt change invalidates it.",
      ],
      learn: {
        core: [
          "Schema design for conversations, messages, documents, chunks",
          "pgvector: types, distance operators, HNSW/IVFFlat indexes",
          "Async SQLAlchemy 2.0 + asyncpg; Alembic migrations",
          "Transactions, indexes, JSONB, pagination",
          "Redis: TTL caching, counters, sorted sets for sliding windows",
        ],
        senior: [
          "pgvector vs dedicated vector DB: scale, filtering, ops burden, cost",
          "Tenant isolation: RLS, per-tenant schemas, or separate indexes",
          "Pool sizing vs async concurrency; PgBouncer modes",
          "Re-embedding migrations without downtime (dual-write, backfill, switch)",
          "Data retention and deletion (right to be forgotten covers embeddings too)",
        ],
        tools: [
          "PostgreSQL",
          "pgvector",
          "SQLAlchemy 2.0",
          "Alembic",
          "asyncpg",
          "Redis",
          "RedisVL",
          "PgBouncer",
        ],
      },
      build:
        "Tables for documents and chunks with pgvector, RLS by tenant, a retrieval function that filters by tenant and metadata, and a Redis cache in front keyed by model + prompt version + query hash.",
      practice: [
        "Install pgvector (Docker image `pgvector/pgvector`), create the chunks table and insert 10k embeddings.",
        "Compare query time with no index, IVFFlat and HNSW; note recall differences against exact search.",
        "Enable RLS with a `tenant_id` policy; prove that a query without the filter returns only the current tenant's rows.",
        "Add a Redis sliding-window rate limiter and an exact-match response cache with TTL.",
        "Write an Alembic migration that adds a new embedding column for a model upgrade.",
      ],
      done: "You can defend 'we used pgvector, and here is when we would move to a dedicated vector database'.",
      interview: [
        {
          type: "concept",
          q: "When is pgvector enough, and when would you move to a dedicated vector database?",
          a: [
            "pgvector is enough when vectors are in the low tens of millions, you want transactional consistency with relational data, and you already run Postgres. Consider a dedicated store (Qdrant, Pinecone, Weaviate, OpenSearch) for much larger scale, heavy filtered search with high QPS, built-in hybrid search, or when vector load would starve the main database. Decide with a benchmark on your data, not a blog post.",
          ],
        },
        {
          type: "scenario",
          q: "Your vector query with a tenant filter sometimes returns 3 results when you asked for 10. Why?",
          a: [
            "The ANN index searched the nearest candidates first and the filter discarded most of them (post-filtering). Fixes: increase `ef_search`, use pgvector's iterative index scans, create partial indexes or partitions per large tenant, or pre-filter in a store that supports filtered HNSW.",
          ],
        },
        {
          type: "design",
          q: "How do you guarantee one customer can never retrieve another customer's documents?",
          a: [
            "Enforce isolation below the application: Postgres RLS keyed on a session tenant variable, or separate indexes/namespaces per tenant. Pass tenant id from the authenticated identity, never from the model. Add tests that try cross-tenant access, and audit-log retrieval. Defense in depth: also filter in application code.",
          ],
        },
        {
          type: "concept",
          q: "What should and shouldn't be cached in an LLM app?",
          a: [
            "Cache deterministic or repeatable work: embeddings of the same text, retrieval results for hot queries, full responses for identical prompts (keyed by model, prompt version and inputs). Be careful with semantic caching for personalized or permission-dependent answers; never share cached answers across users with different access.",
          ],
        },
      ],
      related: ["t14", "t10", "t20", "g1"],
    },
  ],
});
