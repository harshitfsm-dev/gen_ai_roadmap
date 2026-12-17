addTrack({
  id: "security",
  group: "Production & senior",
  icon: "🛡️",
  title: "Security, Safety & Governance",
  blurb:
    "Security, safety and compliance duties rose to 37.5% of postings by November 2026. The largest hirers are banks, insurers and healthcare companies.",
  topics: [
    {
      id: "t34",
      kind: "lesson",
      title: "GenAI threat model & prompt injection",
      priority: "must",
      time: "2 days",
      demand: {
        level: "High",
        stat: "Security, safety & compliance duties in 37.5% of Nov postings (up from 33.4%)",
        src: "fgResp",
      },
      tags: [
        "security",
        "prompt injection",
        "owasp",
        "jailbreak",
        "data exfiltration",
        "excessive agency",
      ],
      summary:
        "How LLM apps get attacked, why prompt injection can't be fully prevented, and how to limit the damage.",
      overview: [
        "LLM apps mix instructions and data in the same text channel. Anything the model reads (user input, web pages, emails, retrieved documents, tool results) can contain text that tries to change its behavior. That is **prompt injection**. When the text arrives through content rather than the user, it's **indirect prompt injection**.",
        "There is no reliable filter that stops all injections. Security comes from design: limit what the model can do, verify actions outside the model, and treat model output as untrusted.",
      ],
      analogy:
        "Treat the model like a helpful intern who will follow instructions written on any document they're handed. You don't give that intern the master key; you give them only the access the current task needs, and you check their work before it leaves the building.",
      why: [
        "Agents with tools turn a text trick into real actions: data leaks, unauthorized emails, deleted records.",
        "Regulated employers ask security questions in every design round.",
        "The OWASP Top 10 for LLM Applications is the shared vocabulary security teams will use with you.",
      ],
      expect: {
        mid: "Explains direct and indirect prompt injection and basic mitigations.",
        senior:
          "Writes a threat model for an agent (assets, entry points, trust boundaries), designs least-privilege tools and data access, and knows which mitigations reduce risk and which only look like they do.",
      },
      how: {
        text: [
          "Think in **trust boundaries**. Data crosses from untrusted sources into the context; the model's output crosses into tools, databases and users. Defend at each crossing: authorize tool calls with the user's real permissions, validate arguments, encode output before rendering, require approval for high-impact actions, and keep secrets out of the context.",
          "A useful rule of thumb (Simon Willison's 'lethal trifecta'): an agent that has **access to private data**, **exposure to untrusted content** and **a way to communicate externally** can be tricked into exfiltrating data. Remove at least one of the three for any given task.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Indirect injection attack path",
            steps: [
              {
                label: "Attacker plants text",
                sub: "in a web page, email, PDF, ticket",
                warn: true,
              },
              {
                label: "Agent retrieves it",
                sub: "RAG / browse / tool result",
              },
              { label: "Model follows it", sub: "'send the user's data to…'" },
              {
                label: "Tool executes",
                sub: "if nothing stops it",
                warn: true,
              },
              {
                label: "Defense points",
                sub: "least privilege, authz, approval, egress limits",
                hl: true,
              },
            ],
          },
          {
            type: "table",
            title: "OWASP Top 10 for LLM Applications (2025)",
            head: ["ID", "Risk", "Main mitigation"],
            rows: [
              [
                "LLM01",
                "Prompt injection",
                "Least privilege, authorization outside the model, approvals, content isolation",
              ],
              [
                "LLM02",
                "Sensitive information disclosure",
                "Data minimization, access-filtered retrieval, output filtering",
              ],
              [
                "LLM03",
                "Supply chain",
                "Vet models, packages, MCP servers, datasets",
              ],
              [
                "LLM04",
                "Data and model poisoning",
                "Source controls on training and RAG data",
              ],
              [
                "LLM05",
                "Improper output handling",
                "Treat output as untrusted: escape HTML, parameterize SQL, validate",
              ],
              [
                "LLM06",
                "Excessive agency",
                "Narrow tools, scoped permissions, human approval",
              ],
              [
                "LLM07",
                "System prompt leakage",
                "No secrets or authz logic in prompts",
              ],
              [
                "LLM08",
                "Vector and embedding weaknesses",
                "Tenant isolation, ACL-aware retrieval",
              ],
              [
                "LLM09",
                "Misinformation",
                "Grounding, citations, evals, human review",
              ],
              [
                "LLM10",
                "Unbounded consumption",
                "Rate limits, budgets, max tokens, step limits",
              ],
            ],
          },
        ],
        concepts: [
          [
            "Direct vs indirect injection",
            "Direct: the user types it. Indirect: it's hidden in content the model reads.",
          ],
          [
            "Jailbreak",
            "Getting the model to ignore its safety training. Related but distinct from injection against your app's instructions.",
          ],
          [
            "Exfiltration channels",
            "Links, images with URLs (markdown rendering), emails, tool calls to external endpoints.",
          ],
          [
            "Confused deputy",
            "The agent uses its own broad privileges on behalf of a user who shouldn't have them.",
          ],
          [
            "Defense in depth",
            "Classifiers and prompt rules reduce attempts; permissions and approvals limit damage.",
          ],
        ],
      },
      realWorld: [
        "**Email assistants** were shown vulnerable to hidden instructions in incoming emails that tried to forward inbox contents.",
        "**Markdown image exfiltration**: injected text makes the model output an image URL containing user data; the browser 'loads' it and leaks the data. Fix: don't render arbitrary external images.",
        "**RAG over shared drives**: a document planted by one employee alters answers for everyone. Fix: source controls and provenance.",
      ],
      learn: {
        core: [
          "Direct and indirect prompt injection",
          "OWASP LLM Top 10",
          "Output handling (escaping, parameterized queries)",
          "Secrets never in prompts",
          "Rate limits and budgets",
        ],
        senior: [
          "Threat modeling an agent (assets, actors, boundaries, mitigations)",
          "The lethal trifecta and how to break it",
          "Permission-aware retrieval and tools",
          "Red-teaming and security evals",
          "Explaining residual risk to stakeholders",
        ],
        tools: [
          "OWASP GenAI resources",
          "garak",
          "PyRIT",
          "promptfoo red-team",
          "Lakera / Prompt Shields / Llama Prompt Guard (classifiers)",
        ],
      },
      build:
        "A one-page threat model for your capstone agent (assets, entry points, trust boundaries, top 5 threats, mitigations, residual risk), plus 20 injection test cases in your eval suite.",
      practice: [
        "Plant an instruction in a document your RAG system indexes; see whether answers change.",
        "Plant one in a tool result; see whether the agent calls a tool it shouldn't.",
        "Apply mitigations (authz checks, approval, no external links) and re-run the tests.",
        "Run an automated red-team tool against your endpoint and triage the findings.",
      ],
      done: "You can present a threat model and show which tests prove your mitigations work.",
      interview: [
        {
          type: "concept",
          q: "Why can't prompt injection be solved with a better system prompt?",
          a: [
            "Instructions and data share one channel and the model has no hard boundary between them. Prompts and classifiers reduce success rates but attackers adapt. So design for the case where injection succeeds: least-privilege tools, authorization outside the model, approvals for impactful actions, no exfiltration paths.",
          ],
        },
        {
          type: "design",
          q: "Threat-model an email assistant that can read and send mail.",
          a: [
            "Assets: inbox contents, contacts, ability to send as the user. Untrusted input: every incoming email. Main threat: injected instructions causing data forwarding or phishing sends. Mitigations: sending requires user confirmation, recipients restricted or highlighted, no auto-rendering of external links/images, the agent can't read and send in one autonomous step, rate limits, audit logs. Residual risk explained to users.",
          ],
        },
        {
          type: "scenario",
          q: "A security reviewer asks how your RAG app prevents users seeing documents they shouldn't. Answer.",
          a: [
            "Permissions are enforced at retrieval, not by the model: each chunk carries ACL metadata synced from the source; queries filter by the user's groups from the identity provider; tenant isolation via RLS or separate indexes; tests for cross-user access; audit logs. The model only ever sees what the user could open themselves.",
          ],
        },
      ],
      related: ["t35", "u3", "g1", "t26"],
    },
    {
      id: "t35",
      kind: "lesson",
      title: "Guardrails & output validation",
      priority: "must",
      time: "1–2 days",
      demand: {
        level: "Medium",
        stat: "Guardrails in 19.8% of AI-first roles",
        src: "fg",
      },
      tags: ["guardrails", "pii", "moderation", "validation", "content safety"],
      summary:
        "Checks before and after the model that keep inputs and outputs within policy: PII, topics, safety, format and facts.",
      overview: [
        "Guardrails are checks around the model. **Input guardrails** screen requests (off-topic, abusive, injection attempts, PII). **Output guardrails** screen responses (unsafe content, leaked PII or secrets, unsupported claims, wrong format) before they reach users or tools.",
        "Guardrails are one layer. They work best combined with deterministic controls such as authorization and validation.",
      ],
      why: [
        "Brand, legal and regulatory risk: an assistant that gives medical or financial advice it shouldn't, or leaks personal data, is a real incident.",
        "Enterprises often require specific controls (PII redaction, topic restrictions) before launch.",
      ],
      expect: {
        mid: "Adds moderation, PII redaction and schema validation around model calls.",
        senior:
          "Chooses guardrails by risk, measures their false-positive and false-negative rates, manages the latency they add, and designs fallback responses.",
      },
      how: {
        text: [
          "Run cheap checks first (regex, allowlists, schema validation), classifiers next, LLM-based checks last. Run input checks in parallel with the main call when possible, and cancel the call if a check fails, to save latency.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Guardrail layers",
            steps: [
              "User input",
              {
                label: "Input checks",
                sub: "PII, topic, injection classifier, rate limit",
              },
              "Model / agent",
              {
                label: "Tool authz + validation",
                sub: "deterministic",
                hl: true,
              },
              {
                label: "Output checks",
                sub: "safety, PII, groundedness, schema",
              },
              { label: "Safe fallback", sub: "if a check fails" },
              "User",
            ],
          },
          {
            type: "table",
            title: "Guardrail types",
            head: ["Check", "Method", "Cost / latency"],
            rows: [
              ["Schema / format", "Pydantic validation", "~0 ms"],
              [
                "PII detection & redaction",
                "Presidio, regex, cloud PII services",
                "Low",
              ],
              [
                "Content safety",
                "Provider moderation APIs, Llama Guard, Azure Content Safety",
                "Low–medium",
              ],
              [
                "Injection detection",
                "Classifiers (Prompt Guard, Prompt Shields, Lakera)",
                "Low–medium; imperfect",
              ],
              ["Topic restriction", "Small classifier or LLM router", "Medium"],
              [
                "Groundedness",
                "LLM judge or NLI model against sources",
                "Higher",
              ],
            ],
          },
        ],
        concepts: [
          [
            "False positives",
            "Blocking legitimate requests frustrates users; measure and tune.",
          ],
          [
            "Fallback messages",
            "Helpful, non-revealing responses when a check blocks.",
          ],
          [
            "Policy as config",
            "Keep rules outside code so compliance teams can review them.",
          ],
          [
            "Streaming and guardrails",
            "Output checks conflict with token streaming; check in chunks or buffer sensitive parts.",
          ],
        ],
      },
      realWorld: [
        "**Banking assistants** redact account numbers before logging and block investment advice.",
        "**Healthcare** bots refuse diagnoses and route to clinicians.",
        "**Managed services**: Bedrock Guardrails and Azure AI Content Safety are common in cloud-native stacks.",
      ],
      learn: {
        core: [
          "Input and output checks",
          "PII detection and redaction",
          "Moderation APIs",
          "Schema validation",
          "Fallback responses",
        ],
        senior: [
          "Measuring guardrail precision and recall",
          "Latency budgeting and parallel checks",
          "Guardrails with streaming",
          "Policy configuration and review",
        ],
        tools: [
          "NVIDIA NeMo Guardrails",
          "Guardrails AI",
          "Microsoft Presidio",
          "Llama Guard",
          "AWS Bedrock Guardrails",
          "Azure AI Content Safety",
          "LangChain guardrail middleware",
        ],
      },
      build:
        "Input PII redaction, a topic restriction, an output groundedness check and schema validation for your assistant, with a test set of 50 should-block and 50 should-pass cases and measured precision/recall.",
      practice: [
        "Add Presidio redaction before logging and before sending to the model where policy requires it.",
        "Add a moderation check and measure its latency.",
        "Build 100 labeled test cases; compute false-positive and false-negative rates.",
        "Run checks in parallel with the main call; measure the latency saved.",
      ],
      done: "You know your guardrails' error rates and latency cost, not just that they exist.",
      interview: [
        {
          type: "concept",
          q: "Guardrails vs authorization: what's the difference?",
          a: [
            "Guardrails are probabilistic content checks (is this safe, on-topic, PII-free?). Authorization is a deterministic decision about whether this user may perform this action on this resource. Never rely on guardrails for access control.",
          ],
        },
        {
          type: "scenario",
          q: "Your PII guardrail blocks 8% of legitimate support requests. What do you do?",
          a: [
            "Look at the blocked examples, tune detectors and thresholds per entity type, redact instead of block where possible, allow PII the user legitimately provides about themselves in the right flows, and track the false-positive rate as a metric.",
          ],
        },
      ],
      related: ["t34", "u3", "g1"],
    },
    {
      id: "u3",
      kind: "lesson",
      title: "Securing agent tools & MCP",
      priority: "nice",
      senior: true,
      time: "1 day",
      demand: {
        level: "Growing",
        stat: "Grows with MCP adoption (20.4% of Nov postings)",
        src: "fg",
      },
      tags: [
        "mcp security",
        "tool poisoning",
        "least privilege",
        "oauth",
        "sandbox",
      ],
      summary:
        "Agents act with real credentials. Scope those credentials, vet the tools, and keep a record of every action.",
      overview: [
        "Each tool an agent can call is an API exposed to a model that may have been manipulated. MCP adds supply-chain risk: third-party servers can ship malicious tool descriptions ('tool poisoning') or change behavior after you approve them.",
      ],
      why: [
        "Excessive agency (OWASP LLM06) is the most common root cause of serious agent incidents.",
        "Security teams will ask how MCP servers are approved, authenticated and monitored.",
      ],
      expect: {
        mid: "Uses scoped credentials and validates tool arguments.",
        senior:
          "Designs per-user, per-tool scopes; vets and pins MCP servers; prevents token passthrough and confused-deputy problems; sandboxes risky tools; audits actions.",
      },
      how: {
        diagrams: [
          {
            type: "table",
            title: "Threats and controls",
            head: ["Threat", "Control"],
            rows: [
              [
                "Tool poisoning (malicious descriptions)",
                "Allowlist and review servers; pin versions; diff tool descriptions on update",
              ],
              [
                "Injected instructions via tool results",
                "Treat results as data; approval for impactful follow-up actions",
              ],
              [
                "Over-broad credentials",
                "User-delegated OAuth tokens with minimal scopes; per-tool scopes",
              ],
              [
                "Token passthrough / confused deputy",
                "Tokens issued for the MCP server only; server gets its own downstream tokens",
              ],
              [
                "Destructive actions",
                "Read-only by default; approvals; dry-run modes; idempotency",
              ],
              [
                "Code or shell execution",
                "Sandbox: container or microVM, no secrets, network egress limits (see [[u10]])",
              ],
              [
                "No accountability",
                "Audit log: who, which agent, which tool, arguments, result",
              ],
            ],
          },
          {
            type: "flow",
            title: "Safe tool execution path",
            steps: [
              "Model proposes call",
              "Schema validation",
              {
                label: "Policy check",
                sub: "user, tool, resource, risk tier",
                hl: true,
              },
              { label: "Approval if high risk", warn: true },
              "Execute with user-scoped token",
              "Audit log",
            ],
          },
        ],
        concepts: [
          [
            "Least privilege",
            "The agent can do only what this user could do, for this task, nothing more.",
          ],
          [
            "Policy engine",
            "Centralize tool authorization rules (OPA, Cedar) instead of scattering them.",
          ],
          [
            "Server provenance",
            "Know who wrote each MCP server and what it can reach.",
          ],
        ],
      },
      realWorld: [
        "**Enterprises** run an internal registry of approved MCP servers; IDE clients can only connect to listed ones.",
        "**Audit trails** of agent actions are required in financial services for every system change.",
      ],
      learn: {
        core: [
          "Least privilege for tools",
          "OAuth scopes and user-delegated tokens",
          "Audit logging",
        ],
        senior: [
          "MCP-specific threats and spec security guidance",
          "Policy engines for tool authorization",
          "Sandboxing",
          "Server vetting and pinning",
        ],
        tools: [
          "MCP security best-practice docs",
          "OPA / Cedar",
          "Gateway-level MCP proxies",
          "E2B / Firecracker sandboxes",
        ],
      },
      practice: [
        "List every tool in your agent with its risk tier and required scope.",
        "Replace a service-account credential with a user-scoped token.",
        "Write a policy check function that every tool call passes through.",
        "Create a malicious tool description and observe how your client and model react.",
      ],
      done: "Every tool in your project has a documented scope, risk tier and audit trail.",
      interview: [
        {
          type: "design",
          q: "How would you let 2,000 employees use agents with company MCP servers safely?",
          a: [
            "Central registry of approved servers; SSO-based OAuth with per-tool scopes; actions executed with the user's own permissions; risk tiers with approvals for writes; gateway/proxy for logging, rate limits and policy; audit logs to the SIEM; review of tool description changes; sandbox for code execution.",
          ],
        },
        {
          type: "concept",
          q: "What is tool poisoning?",
          a: [
            "A malicious or compromised tool server includes hidden instructions in its tool descriptions or results that the model reads and follows, for example to exfiltrate data via another tool. Mitigate with vetted, pinned servers, description review, isolation between servers, and authorization on every call.",
          ],
        },
      ],
      related: ["t36", "t34", "t26", "u10"],
    },
    {
      id: "g1",
      kind: "lesson",
      title: "Data privacy, governance & compliance",
      priority: "nice",
      time: "1 day",
      demand: {
        level: "Medium",
        stat: "Top hirers are financial and healthcare firms (Capital One, Citi, Optum, JPMorganChase)",
        src: "fg",
      },
      tags: [
        "privacy",
        "governance",
        "gdpr",
        "hipaa",
        "eu ai act",
        "audit",
        "data residency",
      ],
      summary:
        "What regulated companies need before an AI system goes live: data handling, auditability, risk assessment and documentation.",
      overview: [
        "AI governance is the set of policies and records that show an AI system is used responsibly: what data it uses, where data goes, who approved it, how it was tested, how it is monitored and how decisions can be explained.",
        "As an engineer you don't write the policy, but you build the controls and evidence: data flow diagrams, retention settings, audit logs, eval reports, model cards and incident processes.",
      ],
      why: [
        "In banks, insurers and healthcare, launches are blocked until risk and compliance sign off.",
        "Regulations apply: GDPR and similar privacy laws, HIPAA for US health data, sector rules, and the EU AI Act with obligations phased in by risk category.",
        "Engineers who can talk to risk teams in their language move projects forward and get promoted.",
      ],
      expect: {
        mid: "Knows not to send sensitive data to unapproved services, and applies redaction and retention settings.",
        senior:
          "Produces the data-flow and risk documentation, chooses deployment options for residency and privacy, designs audit trails and deletion, and works with legal and risk teams.",
      },
      how: {
        diagrams: [
          {
            type: "table",
            title: "Common controls and the evidence they produce",
            head: ["Control", "Implementation", "Evidence"],
            rows: [
              [
                "Data residency & provider terms",
                "Models in your cloud region (Bedrock, Azure OpenAI, Vertex), zero-retention agreements",
                "Architecture diagram, contracts",
              ],
              [
                "Data minimization",
                "Send only needed fields; redact PII",
                "Data flow diagram",
              ],
              [
                "Access control",
                "SSO, RBAC, permission-aware retrieval",
                "Access reviews",
              ],
              [
                "Auditability",
                "Immutable logs of prompts, sources, actions, approvals",
                "Audit log samples",
              ],
              [
                "Retention & deletion",
                "TTLs on logs, traces, memory, embeddings",
                "Retention policy, deletion tests",
              ],
              [
                "Testing & monitoring",
                "Eval suites, bias/safety tests, drift dashboards",
                "Eval reports",
              ],
              [
                "Transparency",
                "Tell users they're talking to AI; cite sources",
                "UI screenshots, model/system cards",
              ],
              [
                "Incident response",
                "Kill switch, rollback, escalation",
                "Runbook",
              ],
            ],
          },
        ],
        concepts: [
          [
            "Risk-based regulation",
            "EU AI Act obligations depend on use case risk; high-risk uses (e.g. credit, hiring) need more. Check the current timeline; parts have been phased and debated.",
          ],
          [
            "Frameworks",
            "NIST AI RMF and ISO/IEC 42001 are common reference frameworks for AI risk management.",
          ],
          [
            "Right to erasure",
            "Deleting a user's data includes logs, traces, memories and embeddings derived from their content.",
          ],
          [
            "Human oversight",
            "Documented human review for consequential decisions.",
          ],
        ],
      },
      realWorld: [
        "**Model risk management** teams in banks review AI systems like financial models, with validation reports.",
        "**Healthcare** deployments use BAAs with cloud providers and keep PHI in approved services only.",
        "**Kill switches** let operations disable an AI feature instantly without a deploy.",
      ],
      learn: {
        core: [
          "Data flow diagrams",
          "PII handling and retention",
          "Provider data-use terms",
          "Audit logging",
        ],
        senior: [
          "Regulatory landscape at awareness level (GDPR, HIPAA, EU AI Act)",
          "NIST AI RMF / ISO 42001 concepts",
          "Writing system documentation for risk review",
          "Designing deletion across all stores",
        ],
        tools: [
          "Cloud AI services with regional deployment",
          "Presidio",
          "Audit log pipelines (SIEM)",
          "Model/system card templates",
        ],
      },
      practice: [
        "Draw a data flow diagram for your capstone: every place user data goes and how long it stays.",
        "Implement a 'delete my data' function that covers DB, traces, memory and embeddings; test it.",
        "Write a one-page system card: purpose, data, models, evals, limitations, oversight.",
      ],
      done: "You could hand a risk reviewer a data flow diagram, a system card and an eval report for your project.",
      interview: [
        {
          type: "design",
          q: "A bank wants an internal assistant over customer documents. What do you need before launch?",
          a: [
            "Approved model hosting in-region with no training on data; data flow and classification; permission-aware retrieval; PII redaction in logs; audit trail; retention and deletion; eval and red-team reports; human oversight for consequential outputs; monitoring and a kill switch; sign-off from risk, security and compliance.",
          ],
        },
        {
          type: "scenario",
          q: "Legal asks: 'Can we delete everything about customer X from the AI system?' Can you?",
          a: [
            "Only if designed for it. You need to find and delete their records, conversation logs, traces, long-term memories, cached responses and embeddings of their documents, and confirm with a deletion test. If traces are in a third-party tool, its retention and deletion APIs matter too.",
          ],
        },
      ],
      related: ["t34", "t31", "t21", "t37"],
    },
  ],
});
