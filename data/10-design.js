addTrack({
  id: "design",
  group: "Production & senior",
  icon: "🏛️",
  title: "GenAI System Design",
  blurb:
    "The round that decides senior offers. Design the serving and evaluation path around a model you don't control, and defend the trade-offs.",
  topics: [
    {
      id: "t41",
      kind: "lesson",
      title: "How to approach a GenAI design round",
      priority: "must",
      senior: true,
      time: "2 days + practice",
      demand: {
        level: "Very high",
        stat: "A system design round is in nearly every reported AI-engineer loop",
        src: "loop",
      },
      tags: [
        "system design",
        "interview",
        "architecture",
        "trade-offs",
        "framework",
      ],
      summary:
        "A repeatable structure for 45-minute design rounds: requirements, architecture, data, evaluation, failure, security, cost, trade-offs.",
      overview: [
        "GenAI design rounds look like classic system design with extra dimensions: quality is probabilistic, cost scales with tokens, the core dependency is an external model, and safety is part of the design. Interviewers want structure, explicit trade-offs and an evaluation plan, not a list of tools.",
      ],
      why: [
        "It's where seniors are separated from intermediates: same topics, different depth.",
        "A clear structure keeps you from spending 30 minutes on retrieval and never reaching evaluation or failure handling.",
        "The same structure works for real design documents at work.",
      ],
      expect: {
        mid: "Draws a sensible RAG or agent architecture and explains the happy path.",
        senior:
          "Drives the conversation: clarifies goals and constraints, quantifies scale and cost, designs evaluation and failure handling, addresses security, and states trade-offs and alternatives.",
      },
      how: {
        text: [
          "Use the time roughly like this, and say the structure out loud at the start so the interviewer can steer you.",
        ],
        diagrams: [
          {
            type: "table",
            title: "A 45-minute structure",
            head: ["Step", "Minutes", "What to cover"],
            rows: [
              [
                "1. Clarify",
                "5",
                "Users, use cases, success metric, scale (users, docs, QPS), latency target, risk level, data sensitivity, build vs buy constraints",
              ],
              [
                "2. Estimate",
                "3",
                "Requests/day, tokens per request, cost/month, storage for vectors",
              ],
              [
                "3. High-level design",
                "8",
                "Boxes: client, API, orchestration, retrieval/tools, model gateway, data stores, async jobs",
              ],
              [
                "4. Deep dive",
                "12",
                "The hardest part for this problem: retrieval quality, agent control, extraction accuracy…",
              ],
              [
                "5. Evaluation",
                "5",
                "Offline golden set and metrics, online monitoring, feedback loop",
              ],
              [
                "6. Failure & reliability",
                "4",
                "Provider outage, bad answers, tool failures, degradation ladder",
              ],
              [
                "7. Security & privacy",
                "4",
                "Auth, permissions in retrieval, injection, PII, audit",
              ],
              [
                "8. Trade-offs & evolution",
                "4",
                "What you'd change at 10× scale, alternatives you rejected and why",
              ],
            ],
          },
          {
            type: "layers",
            title: "Reference architecture to adapt",
            layers: [
              { name: "Client", items: ["Web / Slack / API", "SSE streaming"] },
              {
                name: "API",
                items: [
                  "Auth (SSO)",
                  "Rate limits & budgets",
                  "Job API for long work",
                ],
              },
              {
                name: "Orchestration",
                items: ["Router", "RAG pipeline", "Agent graph", "Guardrails"],
                hl: true,
              },
              {
                name: "Knowledge & tools",
                items: [
                  "Hybrid index + reranker",
                  "SQL tool",
                  "MCP servers",
                  "Business APIs",
                ],
              },
              {
                name: "Model layer",
                items: ["LLM gateway", "Fallbacks", "Caching"],
              },
              {
                name: "State",
                items: [
                  "Postgres (+pgvector)",
                  "Redis",
                  "Object storage",
                  "Checkpoints",
                ],
              },
              {
                name: "Quality & ops",
                items: [
                  "Tracing",
                  "Evals in CI",
                  "Online judges",
                  "Cost dashboards",
                ],
              },
            ],
          },
        ],
        concepts: [
          [
            "Success metric first",
            "'Deflect 30% of tickets with < 2% wrong-answer rate' shapes every later choice.",
          ],
          [
            "Say the numbers",
            "Rough token, cost and latency estimates show seniority.",
          ],
          [
            "Choose the deep dive",
            "Spend time where this problem is hard, and say why.",
          ],
          [
            "Name rejected alternatives",
            "'I considered fine-tuning, rejected it because knowledge changes weekly.'",
          ],
          ["Human in the loop", "Where people review, approve or take over."],
        ],
      },
      realWorld: [
        "**Design docs** at AI teams follow almost the same headings: goals, non-goals, architecture, evaluation, risks, rollout.",
        "**Common prompts** in 2026 loops: enterprise RAG assistant, customer support agent, document extraction pipeline, LLM gateway, evaluation platform, coding assistant, multi-tenant copilot.",
      ],
      learn: {
        core: [
          "The 8-step structure",
          "Reference architecture",
          "Back-of-envelope token and cost math",
          "Drawing clean diagrams quickly",
        ],
        senior: [
          "Steering toward the hard part",
          "Evaluation and failure plans in every answer",
          "Security and privacy by default",
          "Clear trade-off statements",
          "Evolution at 10× scale",
        ],
        tools: ["Excalidraw / whiteboard", "A personal one-page template"],
      },
      build:
        "Write a 2-page design doc for your capstone project using the 8 steps, then present it in 30 minutes to a friend or record yourself.",
      practice: [
        "Practice the three worked designs in this track out loud, 45 minutes each, with a timer.",
        "For each, write the estimate step on paper: requests, tokens, cost.",
        "Record yourself; check you reached evaluation, failure and security before minute 35.",
        "Do one mock with a peer who interrupts with 'what if the model is down?' and 'how do you know it works?'",
      ],
      done: "You can run a 45-minute design round without running out of time before evaluation, failure and security.",
      interview: [
        {
          type: "design",
          q: "Design an AI assistant for a company's 5,000 employees to answer HR, IT and policy questions.",
          a: [
            "Clarify: channels (Slack, web), languages, sources (Confluence, SharePoint, HRIS), permissions, success metric (deflection, accuracy), latency target. Estimate: ~10k questions/day. Design: SSO; router to domain RAG pipelines and a few tools (ticket creation, PTO balance); hybrid search with ACL filters; gateway with fallback; Postgres + pgvector; tracing. Eval: golden sets per domain, faithfulness and abstention; online judges; feedback. Failure: degrade to search results; handoff to service desk. Security: permission-aware retrieval, PII in HR answers, audit. Trade-offs: managed search vs pgvector; agent vs router workflow.",
          ],
        },
        {
          type: "concept",
          q: "What do interviewers look for in a GenAI design round?",
          a: [
            "Clarifying the problem and success metric, realistic numbers, a clear architecture, depth on the hard part, an evaluation plan, failure handling, security, and honest trade-offs. Tool names matter far less than reasoning.",
          ],
        },
      ],
      related: ["sd1", "sd2", "sd3", "fw-pattern"],
    },
    {
      id: "sd1",
      kind: "lesson",
      title: "Worked design: multi-tenant enterprise RAG assistant",
      priority: "must",
      senior: true,
      time: "1 day",
      demand: {
        level: "Very high",
        stat: "'Finding information (RAG/search)' in 31.7% of Nov postings' use cases",
        src: "fgUse",
      },
      tags: [
        "system design",
        "rag",
        "multi-tenant",
        "permissions",
        "enterprise search",
      ],
      summary:
        "A SaaS product where each customer's employees ask questions over their own documents, with strict isolation and per-user permissions.",
      overview: [
        "**Prompt:** Design a knowledge assistant for a B2B SaaS. 300 customer companies, from 50 to 50,000 employees. Each connects Google Drive, SharePoint and Confluence. Users must only get answers from documents they can open. Target: first token under 2 s, answers with citations.",
        "The hard parts are permission-aware retrieval at scale, ingestion freshness, tenant isolation and measuring quality across very different customers.",
      ],
      why: [
        "It's the most common GenAI design prompt and covers ingestion, retrieval, security and evaluation.",
        "It tests whether you treat access control as part of retrieval rather than a filter on the answer.",
      ],
      expect: {
        mid: "Designs ingestion and query pipelines with tenant filtering.",
        senior:
          "Handles ACL sync and permission changes, isolation strategy by tenant size, freshness SLAs, per-tenant evaluation and cost attribution.",
      },
      how: {
        text: [
          "**Clarify & estimate.** Say 2M users total, 5% daily active, 6 questions each: 600k questions/day (~7 QPS average, ~50 peak). 200M chunks across tenants. ~3k input + 300 output tokens per answer. With illustrative prices of $3/$15 per million: about $0.0135 per answer, roughly $8k/day before caching and routing, so cost levers matter.",
          "**Ingestion.** Connectors per source with change feeds or webhooks; parse and chunk per document type; store chunk metadata including the source's ACL (user and group ids); embed in batches through a rate-limited queue. Permission changes update metadata only. Deleted docs are removed within an SLA.",
          "**Isolation.** Small tenants share a collection partitioned by `tenant_id` (filtered HNSW or RLS); large tenants get dedicated collections. Tenant id always comes from the authenticated session.",
          "**Query.** Resolve the user's groups from the identity provider (cached briefly) → rewrite with history → hybrid search filtered by tenant and ACL → rerank top 50 → build context within budget → generate with citations → stream. Abstain when evidence is weak.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Query path",
            steps: [
              "User (SSO)",
              { label: "API", sub: "tenant + groups" },
              "Rewrite",
              { label: "Hybrid search", sub: "tenant + ACL filter", hl: true },
              "Rerank",
              "Context budget",
              { label: "Gateway → LLM", sub: "stream + cite" },
              "Trace + feedback",
            ],
          },
          {
            type: "flow",
            title: "Ingestion path",
            steps: [
              "Connectors (Drive, SharePoint, Confluence)",
              "Change events",
              "Queue",
              { label: "Parse + chunk", sub: "per type" },
              { label: "ACL metadata", hl: true },
              "Embed (batched)",
              "Index per tenant tier",
            ],
          },
          {
            type: "table",
            title: "Key decisions and trade-offs",
            head: ["Decision", "Choice", "Alternative and why not"],
            rows: [
              [
                "Permissions",
                "Filter at retrieval with synced ACLs",
                "Post-filter answers: leaks via the model's context",
              ],
              [
                "Isolation",
                "Shared partitioned index + dedicated for large tenants",
                "One index per tenant for all: ops overhead for 300 indexes of tiny size",
              ],
              [
                "Vector store",
                "Dedicated store with filtered HNSW (or pgvector at smaller scale)",
                "pgvector at 200M chunks: possible but heavy on the primary DB",
              ],
              [
                "Freshness",
                "Event-driven sync, 15-min SLA",
                "Nightly batch: stale answers",
              ],
              [
                "Model",
                "Gateway with frontier model + small model for rewrite",
                "One big model for everything: cost",
              ],
            ],
          },
        ],
        concepts: [
          [
            "Evaluation",
            "Shared golden set for product-level quality + per-tenant sampled judges; dashboards by tenant; alert on drops.",
          ],
          [
            "Failure",
            "Gateway fallback; if retrieval is down, show a clear message; if the LLM is down, return top documents.",
          ],
          [
            "Cost",
            "Per-tenant metering; prompt caching for system prompt; route rewrites to a small model; cache hot queries per ACL group.",
          ],
          [
            "Security",
            "Injection via shared documents; no rendering of external images; audit of retrievals; deletion propagation.",
          ],
        ],
      },
      realWorld: [
        "**Products like Glean, Microsoft Copilot and Atlassian Rovo** solve this exact problem; their public talks on permission-aware search are good study material.",
        "**Most incidents** in this space are permission leaks or stale content, not model errors.",
      ],
      learn: {
        core: [
          "Full ingestion and query pipelines",
          "ACL metadata and filtering",
          "Tenant isolation options",
        ],
        senior: [
          "Permission-change propagation",
          "Tiered isolation by tenant size",
          "Per-tenant evaluation and cost",
          "Freshness SLAs",
        ],
      },
      practice: [
        "Present this design in 45 minutes using [[t41]]'s structure.",
        "Answer: a user loses access to a folder; how fast and how does the system stop using it?",
        "Answer: a large customer complains quality is worse for them; how do you investigate?",
        "Redo the estimate for 10× scale and say what changes.",
      ],
      done: "You can present this design, including numbers, evaluation and security, in 45 minutes.",
      interview: [
        {
          type: "scenario",
          q: "A user can see a confidential document's content in an answer though they lack access. How could that happen?",
          a: [
            "ACLs not synced or stale, a document shared to 'anyone with link' interpreted broadly, cached answers shared across users with different permissions, a semantic cache keyed without ACL group, or filtering applied after retrieval with context already built. Fix the cause, purge caches, audit retrieval logs, add cross-permission tests.",
          ],
        },
        {
          type: "design",
          q: "How do you evaluate quality across 300 tenants whose documents you can't read?",
          a: [
            "Product-level golden sets on synthetic or consenting customers' data; reference-free online metrics on sampled traffic (faithfulness judges, abstention rate, feedback, citation clicks) per tenant; privacy-respecting review with customer consent; alerts on per-tenant drops.",
          ],
        },
      ],
      related: ["t8", "t11", "t37", "t34", "p1"],
    },
    {
      id: "sd2",
      kind: "lesson",
      title: "Worked design: customer-support agent that takes actions",
      priority: "nice",
      senior: true,
      time: "1 day",
      demand: {
        level: "High",
        stat: "'Answering customer questions' in 30.9% and workflow automation in 52.1% of Nov postings' use cases",
        src: "fgUse",
      },
      tags: [
        "system design",
        "agent",
        "support",
        "hitl",
        "tools",
        "escalation",
      ],
      summary:
        "An agent for an e-commerce company that answers questions and performs actions (returns, refunds, address changes) under policy.",
      overview: [
        "**Prompt:** Design a support agent for an online retailer with 2M orders/month. It should resolve common requests end to end (order status, returns, refunds up to a limit, address changes) and hand off to humans otherwise. Target: resolve 40% of chats without a human, with low error rates on actions.",
        "The hard parts are safe actions, policy compliance, identity verification, handoff, and measuring resolution quality.",
      ],
      why: [
        "Combines agents, tools, HITL, guardrails and evaluation, all in one prompt.",
        "Tests the agent-vs-workflow judgment: most intents follow known flows.",
      ],
      expect: {
        mid: "Designs an agent with tools and a handoff path.",
        senior:
          "Uses workflows for known intents and an agent for the long tail, designs risk-tiered actions and approvals, verifies identity, and defines resolution and error metrics.",
      },
      how: {
        text: [
          "Start with an intent router: the top intents (where is my order, return, refund, change address) run as **workflows with LLM steps**; everything else goes to a constrained **agent** with read tools and a few write tools. Identity is verified before any account data is shown. Write tools are tiered: low-risk executes, medium requires the customer's confirmation, high-risk (refund above threshold) creates an approval task for a human.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Conversation flow",
            steps: [
              "Customer message",
              { label: "Verify identity", sub: "session / OTP" },
              { label: "Intent router" },
              {
                label: "Known intent → workflow",
                sub: "~70% of volume",
                hl: true,
              },
              {
                label: "Long tail → agent",
                sub: "read tools + limited writes",
              },
              { label: "Risky action → approval", warn: true },
              { label: "Handoff with summary", sub: "to human agent" },
            ],
          },
          {
            type: "table",
            title: "Action risk tiers",
            head: ["Tier", "Examples", "Control"],
            rows: [
              [
                "Read",
                "Order status, tracking, policy",
                "Identity verified; scoped to own orders",
              ],
              [
                "Low write",
                "Resend receipt, update contact preference",
                "Execute; log",
              ],
              [
                "Medium write",
                "Return label, address change before shipping",
                "Customer confirms in UI",
              ],
              [
                "High write",
                "Refund over $X, account changes",
                "Human approval queue",
              ],
            ],
          },
        ],
        concepts: [
          [
            "Policy grounding",
            "Return and refund rules retrieved from the policy KB and checked in code where possible.",
          ],
          [
            "Handoff",
            "Conversation summary, collected data and attempted actions go to the human agent; no repeat questions.",
          ],
          [
            "Metrics",
            "Resolution rate, wrong-action rate, CSAT, handoff rate, cost per resolved chat, time to resolution.",
          ],
          [
            "Evaluation",
            "Scenario suite with sandboxed order system; simulated customers; adversarial cases (social engineering for refunds).",
          ],
          [
            "Failure",
            "Tool timeouts → apologize and hand off; LLM down → fallback to menu-based flows.",
          ],
        ],
      },
      realWorld: [
        "**Retail and telecom** deploy this pattern, often starting as 'agent assist' (suggestions to human agents) before customer-facing automation.",
        "**Fraud**: attackers try to talk agents into refunds; identity checks and code-enforced limits matter more than prompts.",
      ],
      learn: {
        core: [
          "Router + workflows + agent",
          "Tool tiers",
          "Identity before data",
          "Handoff design",
        ],
        senior: [
          "Resolution and wrong-action metrics",
          "Social-engineering resistance",
          "Agent assist → automation rollout plan",
          "Cost per resolution vs human cost",
        ],
      },
      practice: [
        "Present the design in 45 minutes.",
        "Write 10 adversarial scenarios (refund abuse, prompt injection via order notes) and your mitigation for each.",
        "Estimate cost per resolved chat and compare with a human agent's cost.",
      ],
      done: "You can defend every write action's control and every metric in this design.",
      interview: [
        {
          type: "scenario",
          q: "A customer convinces the agent they never received an item and gets a refund for a delivered order. How do you prevent this?",
          a: [
            "Refund eligibility is decided in code from order and delivery data, not by the model; refunds above thresholds or with conflicting delivery evidence go to human review; rate limits and fraud signals per account; log and review. The model can explain policy but not override it.",
          ],
        },
        {
          type: "design",
          q: "How would you roll this out?",
          a: [
            "Phase 1: agent assist for human agents (drafts, suggested actions) to collect data and measure accuracy. Phase 2: automate read-only intents. Phase 3: low and medium writes with confirmation. Phase 4: raise thresholds based on wrong-action rates. Each phase gated by eval and online metrics.",
          ],
        },
      ],
      related: ["t24", "t25", "t22", "t26", "p3"],
    },
    {
      id: "sd3",
      kind: "lesson",
      title: "Worked design: document processing pipeline",
      priority: "nice",
      senior: true,
      time: "1 day",
      demand: {
        level: "Growing",
        stat: "Document processing grew to 16.0% of Nov postings' use cases",
        src: "fgUse",
      },
      tags: [
        "system design",
        "document processing",
        "extraction",
        "idp",
        "batch",
        "human review",
      ],
      summary:
        "Extract structured data from thousands of incoming documents per day with measured accuracy and human review for uncertain cases.",
      overview: [
        "**Prompt:** An insurer receives 40,000 claim documents per day (PDFs, scans, photos, emails). Extract 25 fields, validate them against policy data, and send clean claims to the claims system within 1 hour. Field-level accuracy must be ≥ 98% on critical fields.",
        "The hard parts are messy inputs, accuracy measurement, confidence-based routing to humans, throughput against rate limits, and auditability.",
      ],
      why: [
        "Document automation is one of the most common paying use cases in finance, insurance, healthcare and logistics.",
        "It's a batch/async system, which tests different skills from chat.",
      ],
      expect: {
        mid: "Designs OCR + LLM extraction + validation.",
        senior:
          "Adds classification, confidence scoring, human review queues with feedback loops, throughput planning, per-field metrics, and audit trails.",
      },
      how: {
        text: [
          "Pipeline: ingest (email, upload, scan) → store original in object storage → classify document type → OCR/layout parsing → extract fields with a type-specific schema → validate (formats, cross-field checks, lookups against policy DB) → compute confidence → route: auto-approve, or human review queue with the document and highlighted evidence → post to claims system → log everything.",
          "Throughput: 40k docs/day ≈ 0.5/s average with peaks; with ~2 LLM calls per doc that's well within limits, but peaks and reprocessing need queues and rate limiting.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Pipeline",
            steps: [
              "Ingest",
              "Store original",
              { label: "Classify type" },
              { label: "OCR / layout parse" },
              { label: "Extract (schema per type)" },
              { label: "Validate + cross-check", hl: true },
              { label: "Confidence route", sub: "auto vs human" },
              "Claims system + audit log",
            ],
          },
          {
            type: "table",
            title: "Confidence signals",
            head: ["Signal", "Example"],
            rows: [
              [
                "Validation",
                "Policy number exists; dates in valid range; totals add up",
              ],
              ["Evidence", "Extracted value found verbatim in OCR text"],
              ["Agreement", "Two extraction passes or models agree"],
              ["OCR quality", "Low OCR confidence on the field's region"],
              ["Document type certainty", "Classifier confidence"],
            ],
          },
        ],
        concepts: [
          [
            "Human review as a feature",
            "Reviewers correct fields; corrections become eval data and few-shot examples.",
          ],
          [
            "Per-field accuracy",
            "Critical fields measured separately; thresholds set per field.",
          ],
          [
            "Straight-through rate",
            "Share of documents needing no human touch; the business metric.",
          ],
          [
            "Reprocessing",
            "Store originals and intermediate results so a model or prompt change can re-run cheaply.",
          ],
        ],
      },
      realWorld: [
        "**Accounts payable, KYC onboarding, insurance claims, medical records and logistics paperwork** all use this pattern.",
        "**Managed services** (AWS Textract, Azure Document Intelligence, Google Document AI) are often combined with LLM extraction.",
      ],
      learn: {
        core: [
          "Pipeline stages",
          "Schema per document type",
          "Validation and cross-checks",
          "Human review queue",
        ],
        senior: [
          "Confidence scoring design",
          "Straight-through rate vs accuracy trade-off",
          "Throughput and reprocessing",
          "Audit and retention for regulated documents",
        ],
      },
      practice: [
        "Present the design in 45 minutes.",
        "Define confidence rules that would hit 98% accuracy on auto-approved claims; explain how you'd verify.",
        "Plan reprocessing of 6 months of documents after a prompt improvement: cost and time.",
      ],
      done: "You can explain how the system knows which documents to trust and how it gets better over time.",
      interview: [
        {
          type: "design",
          q: "How do you guarantee 98% accuracy on auto-processed documents?",
          a: [
            "You can't guarantee it per document, but you can control the auto-approved population: set confidence thresholds on a labeled validation set so auto-approved documents meet the target, send the rest to humans, audit a random sample of auto-approved documents continuously, and adjust thresholds as metrics move.",
          ],
        },
        {
          type: "scenario",
          q: "A new form layout appears and accuracy drops. How do you detect and handle it?",
          a: [
            "Monitor per-type validation failure rate, confidence distribution and reviewer correction rate; alert on shifts. Route the new layout to human review, collect examples, add them to the eval set and prompts or a new schema variant, re-evaluate, then re-enable auto-processing.",
          ],
        },
      ],
      related: ["t17", "t9", "u9", "p2"],
    },
  ],
});
