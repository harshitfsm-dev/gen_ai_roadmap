addTrack({
  id: "tools",
  group: "Core skills",
  icon: "🔌",
  title: "Tools & Protocols (MCP, A2A)",
  blurb:
    "How models act on real systems. MCP is the fastest-rising skill in 2026 postings: 9.9% in February to 20.4% in November.",
  topics: [
    {
      id: "t26",
      kind: "lesson",
      title: "Tool / function calling",
      priority: "must",
      time: "1–2 days",
      demand: {
        level: "High",
        stat: "Function calling 15.1% of postings; underlies every agent skill (56.2%)",
        src: "fg",
      },
      tags: [
        "tool calling",
        "function calling",
        "tools",
        "schema",
        "validation",
      ],
      summary:
        "The model proposes a function call with arguments; your code validates it, runs it and returns the result.",
      overview: [
        "With tool calling, you describe functions (name, description, JSON Schema of arguments) in the request. The model can respond with a request to call one or more of them. **The model never executes anything.** Your application decides whether to run the call, runs it, and sends the result back.",
        "Tool design (names, descriptions, argument shapes, error messages) is often the biggest factor in agent reliability.",
      ],
      why: [
        "Tools are how LLM apps read live data (orders, calendars) and take actions (create tickets, send emails).",
        "Every tool is a security boundary: the arguments come from a model that may have read malicious text.",
        "Good tool interfaces cut agent steps, cost and errors.",
      ],
      expect: {
        mid: "Defines tools with Pydantic schemas, handles tool calls and errors, runs independent calls in parallel.",
        senior:
          "Designs a small set of clear, safe tools; enforces authorization outside the model; returns errors the model can act on; makes write tools idempotent; and measures tool-selection accuracy.",
      },
      how: {
        text: [
          "Flow: send messages + tool schemas → model returns `tool_calls` (name + JSON arguments) → validate arguments against the schema and check the user's permission → execute with a timeout → append a tool-result message (linked by call id) → call the model again. Models can request several calls at once; run independent ones concurrently.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Tool call round trip",
            steps: [
              "Messages + tool schemas",
              {
                label: "Model proposes call",
                sub: "get_order(order_id='ORD-1')",
              },
              {
                label: "Validate + authorize",
                sub: "schema, user owns order?",
                hl: true,
              },
              { label: "Execute", sub: "timeout, retry if safe" },
              { label: "Tool result message", sub: "small, structured" },
              "Model continues or answers",
            ],
          },
          {
            type: "split",
            title: "Tool design",
            cols: [
              {
                title: "Good",
                tone: "good",
                items: [
                  "`search_orders(customer_email, status)` with enums",
                  "Description says when to use it and when not to",
                  "Returns 5 key fields, not the whole record",
                  "Errors say what to fix: 'order_id must look like ORD-12345678'",
                  "Write tools take an idempotency key",
                ],
              },
              {
                title: "Bad",
                tone: "bad",
                items: [
                  "`run_query(sql: str)` with full DB access",
                  "Vague names: `helper`, `process_data`",
                  "Returns 40 KB of JSON",
                  "Errors: 'Exception: 500'",
                  "User id taken from model arguments",
                ],
              },
            ],
          },
        ],
        concepts: [
          [
            "Tool schema",
            "Name + description + JSON Schema. Descriptions are prompts; write them carefully.",
          ],
          [
            "tool_choice",
            "Let the model decide (`auto`), force a specific tool, or forbid tools.",
          ],
          [
            "Parallel tool calls",
            "Multiple calls in one turn; execute concurrently when independent.",
          ],
          [
            "Identity from context",
            "User and tenant ids come from the authenticated session, never from model-supplied arguments.",
          ],
          [
            "Tool-selection accuracy",
            "How often the model picks the right tool and arguments; measure it on a labeled set.",
          ],
        ],
      },
      realWorld: [
        "**Support agents** call `get_order`, `create_return_label` and `escalate_to_human`.",
        "**Internal assistants** call calendar, CRM and ticketing APIs on the user's behalf with the user's own OAuth token.",
        "**Incident reports**: a tool with broad write access executed a destructive call after the model misread a request; the fix was narrower tools plus approval.",
      ],
      learn: {
        core: [
          "Tool schemas from Pydantic",
          "Handling tool calls and results across providers",
          "Parallel calls",
          "Error results the model can recover from",
          "Timeouts and retries",
        ],
        senior: [
          "Authorization outside the model",
          "Least-privilege tool design",
          "Idempotent write tools",
          "Tool-selection evals",
          "Tool count vs accuracy trade-off",
        ],
        tools: [
          "Provider tool APIs (OpenAI, Anthropic, Gemini, Bedrock Converse)",
          "LangChain `@tool`",
          "Pydantic",
          "MCP (next lesson)",
        ],
      },
      build:
        "Three tools for an order-support agent (search orders, get order, create return), with schema validation, permission checks from the session user, idempotency keys and a 50-case tool-selection eval.",
      practice: [
        "Write the same tool twice: one vague, one carefully described. Compare selection accuracy on 30 requests.",
        "Return a large raw result, then a trimmed one; compare tokens and answer quality.",
        "Make a tool return a helpful error and watch the model self-correct.",
        "Add a check that rejects calls for orders the user doesn't own, even if the model asks.",
      ],
      done: "Your tools can't be misused even when the model is tricked, and you know their selection accuracy.",
      interview: [
        {
          type: "concept",
          q: "Does the model execute the tools?",
          a: [
            "No. It outputs a structured request (name + arguments). The application validates, authorizes and executes it, then returns the result. That separation is where you enforce security and correctness.",
          ],
        },
        {
          type: "scenario",
          q: "The agent picks the wrong tool 20% of the time. How do you improve it?",
          a: [
            "Look at the failures: overlapping tools, vague descriptions, too many tools, missing examples. Merge or rename tools, write descriptions that say when not to use each, reduce the tool set per step (route first), and measure selection accuracy before and after.",
          ],
        },
        {
          type: "design",
          q: "How do you make a 'send email' tool safe for an agent?",
          a: [
            "Narrow scope (only to the current customer, templates for some types), identity from the session, content checks, rate limits, an approval step before sending externally at first, idempotency key, and an audit log. Consider drafting instead of sending.",
          ],
        },
      ],
      related: ["t24", "t36", "u3", "t2"],
    },
    {
      id: "t36",
      kind: "lesson",
      title: "MCP: build & operate an MCP server",
      priority: "must",
      time: "2–3 days",
      demand: {
        level: "Growing",
        stat: "MCP in 15.6% of postings; the clearest riser (9.9% → 20.4%, Feb–Nov 2026)",
        src: "fg",
      },
      tags: [
        "mcp",
        "model context protocol",
        "tools",
        "resources",
        "oauth",
        "integration",
      ],
      summary:
        "An open protocol so any AI app can use any tool server. Write the integration once; use it from many clients.",
      overview: [
        "The Model Context Protocol (MCP) standardizes how AI applications connect to tools and data. An **MCP server** exposes capabilities; an **MCP client** inside a host app (an IDE, a chat app, your agent) discovers and calls them. Before MCP, every app needed custom integrations for every tool.",
        "MCP was introduced by Anthropic in late 2024, adopted by the major AI vendors and IDEs, and moved to the Linux Foundation's Agentic AI Foundation. In 2026 postings it is the fastest-growing named skill.",
      ],
      analogy:
        "USB-C for AI tools: one plug shape, so any device can connect to any accessory without a custom cable.",
      why: [
        "Companies are wrapping internal systems (CRM, ticketing, data warehouses) as MCP servers so every AI tool can use them.",
        "It moves tool integrations out of each agent's code into reusable, separately secured services.",
        "It is cheap to learn and listed more every month.",
      ],
      expect: {
        mid: "Builds an MCP server with a few tools and uses it from a client.",
        senior:
          "Designs server boundaries and tool scopes, implements OAuth-based authorization for remote servers, handles versioning and errors, and explains MCP vs REST vs in-framework tools.",
      },
      how: {
        text: [
          "MCP uses JSON-RPC messages. A client connects, both sides exchange capabilities, then the client lists and calls what the server offers. Servers provide **tools** (actions the model can call), **resources** (readable data such as files or records) and **prompts** (reusable templates). Clients can offer features back to servers, such as **sampling** (the server asks the client's model to generate) and **elicitation** (the server asks the user for input).",
          "Transports: **stdio** for local servers launched as a subprocess, and **Streamable HTTP** for remote servers. Remote servers use OAuth 2.1-style authorization: the server acts as a protected resource, accepts only tokens issued for it, and must not pass a client's token through to downstream APIs. The spec changes often; check the current version.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "MCP architecture",
            steps: [
              { label: "Host app", sub: "IDE, chat app, your agent" },
              { label: "MCP client", sub: "one per server" },
              {
                label: "Protocol",
                sub: "JSON-RPC over stdio or HTTP",
                hl: true,
              },
              { label: "MCP server", sub: "your integration" },
              { label: "Tools / resources / prompts" },
              "Internal systems (Jira, DB, CRM)",
            ],
          },
          {
            type: "code",
            title: "A small MCP server (Python SDK, FastMCP style)",
            code: `from mcp.server.fastmcp import FastMCP

mcp = FastMCP("tickets")

@mcp.tool()
async def search_tickets(query: str, status: str = "open", limit: int = 10) -> list[dict]:
    """Search support tickets by text. Use for finding existing issues before creating one.
    status: open | closed | all. Returns id, title, status, updated_at."""
    rows = await db.search(query=query, status=status, limit=min(limit, 25))
    return [{"id": r.id, "title": r.title, "status": r.status, "updated_at": r.updated_at} for r in rows]

@mcp.resource("ticket://{ticket_id}")
async def get_ticket(ticket_id: str) -> str:
    """Full text of one ticket."""
    return (await db.get(ticket_id)).as_markdown()

if __name__ == "__main__":
    mcp.run()          # stdio by default; use the HTTP transport for remote deployment`,
          },
          {
            type: "table",
            title: "MCP vs alternatives",
            head: ["Option", "Best for", "Trade-off"],
            rows: [
              [
                "In-framework tools",
                "Tools used by one agent in one codebase",
                "Not reusable across apps",
              ],
              [
                "REST/gRPC API",
                "Service-to-service calls with known clients",
                "Each AI app writes its own wrapper and descriptions",
              ],
              [
                "MCP server",
                "Capabilities many AI clients should use (IDEs, chat, agents)",
                "Another service to secure and operate; protocol still evolving",
              ],
            ],
          },
        ],
        concepts: [
          [
            "Tools vs resources",
            "Tools are model-invoked actions; resources are data the host app can read and attach as context.",
          ],
          [
            "Capability negotiation",
            "Client and server declare supported features at initialization.",
          ],
          [
            "Remote auth",
            "OAuth flows; tokens scoped to the MCP server (audience); no token passthrough.",
          ],
          [
            "Server boundaries",
            "One server per system or domain, with the narrowest useful tool set.",
          ],
          [
            "Testing",
            "Use the MCP Inspector and a real client; test errors and timeouts, not just success.",
          ],
        ],
      },
      realWorld: [
        "**IDEs and coding agents** connect to GitHub, issue trackers, databases and docs via MCP servers.",
        "**Enterprises** publish internal MCP servers (HR, CRM, analytics) behind their identity provider so approved AI clients can use them.",
        "**SaaS vendors** ship official MCP servers so customers' agents can use their product.",
      ],
      learn: {
        core: [
          "Hosts, clients, servers",
          "Tools, resources, prompts",
          "stdio vs Streamable HTTP",
          "Building a server with the Python or TypeScript SDK",
          "Connecting it to an agent (e.g. LangChain MCP adapters)",
        ],
        senior: [
          "Authorization for remote servers (OAuth, scopes, audience)",
          "Tool scoping and per-user credentials",
          "Versioning and backward compatibility",
          "Logging, tracing and rate limiting",
          "MCP vs REST vs framework tools for a given case",
          "Security risks (see [[u3]])",
        ],
        tools: [
          "MCP Python SDK / FastMCP",
          "MCP TypeScript SDK",
          "MCP Inspector",
          "langchain-mcp-adapters",
          "Claude Desktop / IDE clients",
        ],
      },
      build:
        "An MCP server for a ticketing system with 3 tools and 1 resource, used from your LangGraph agent and from an MCP-capable desktop client. Deploy it remotely over HTTP behind OAuth with per-tool scopes.",
      practice: [
        "Build a local stdio server with one tool; test it in the MCP Inspector.",
        "Connect it to your agent with MCP adapters; trace a tool call end to end.",
        "Add a resource and a prompt; see how a client presents them.",
        "Switch to the HTTP transport and put authentication in front.",
        "Write error handling for timeouts and invalid arguments; test from the client.",
      ],
      done: "You can explain when MCP is the right integration choice and show a secured server you built.",
      interview: [
        {
          type: "concept",
          q: "What problem does MCP solve?",
          a: [
            "The N×M integration problem: N AI apps each building custom connectors for M tools. With MCP, each tool is wrapped once as a server and every compatible client can use it, with standard discovery, invocation and auth.",
          ],
        },
        {
          type: "concept",
          q: "MCP vs a REST API: why not just call the API from the agent?",
          a: [
            "For one agent and one API, calling it directly as a framework tool is fine. MCP pays off when many AI clients need the capability: it standardizes discovery, schemas and descriptions, transports and auth, so the integration is written and secured once. MCP servers usually call REST APIs underneath.",
          ],
        },
        {
          type: "design",
          q: "Design how your company exposes its CRM to internal AI tools via MCP.",
          a: [
            "A remote MCP server owned by the CRM team; OAuth via the corporate identity provider; tokens with audience for this server; per-tool scopes (read contacts vs update deals); actions run with the user's own permissions; small, well-described tools; rate limits; audit logging; versioned tool contracts; an allowlist of approved MCP clients.",
          ],
        },
        {
          type: "scenario",
          q: "Users report the agent 'can't find' the MCP tools after an upgrade. What do you check?",
          a: [
            "Capability negotiation and protocol version compatibility between client and server, tool listing results, auth failures (expired or wrong-audience tokens), transport changes, and renamed tools. Check server logs and test with the Inspector.",
          ],
        },
      ],
      related: ["t26", "u3", "u4", "u1"],
    },
    {
      id: "u4",
      kind: "lesson",
      title: "A2A (Agent2Agent) protocol",
      priority: "spec",
      time: "0.5–1 day",
      demand: {
        level: "Niche",
        stat: "Growing in vendor ecosystems; few postings require it yet",
      },
      tags: [
        "a2a",
        "agent2agent",
        "multi-agent",
        "interoperability",
        "agent card",
      ],
      summary:
        "A protocol for agents to discover and delegate tasks to other agents, including across companies and vendors.",
      overview: [
        "MCP connects an agent to tools and data. **A2A** connects agents to other agents. An agent publishes an **Agent Card** (a JSON description of its skills, endpoint and auth requirements). Another agent can discover it, send it a task, and receive status updates and results (artifacts), including for long-running tasks.",
        "A2A was introduced by Google in 2025 and moved to the Linux Foundation, with support from major cloud and enterprise software vendors.",
      ],
      why: [
        "Enterprise platforms (CRM, ITSM, HR suites) ship their own agents; A2A lets your agent delegate to them without custom integration.",
        "Interviewers may ask MCP vs A2A to test whether you understand the layers.",
      ],
      expect: {
        mid: "Explains MCP vs A2A.",
        senior:
          "Judges whether cross-agent delegation is needed at all, and designs trust, auth and task boundaries if it is.",
      },
      how: {
        text: [
          "A2A uses HTTP with JSON-RPC, streaming via SSE and push notifications for long tasks. Tasks have a lifecycle (submitted, working, input-required, completed, failed). Messages and artifacts carry parts (text, files, structured data). Agents stay opaque: they share results, not their internal tools or memory.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Where each protocol fits",
            steps: [
              "User request",
              { label: "Your orchestrator agent" },
              {
                label: "A2A → vendor's agent",
                sub: "delegate a task",
                hl: true,
              },
              { label: "MCP → tools/data", sub: "your own systems" },
              "Combined result",
            ],
          },
        ],
        concepts: [
          [
            "Agent Card",
            "Public metadata: name, skills, endpoint, auth schemes. Usually served from a well-known URL.",
          ],
          ["Task", "Unit of delegated work with status updates and artifacts."],
          [
            "Opacity",
            "Remote agents don't expose internals; you trust results, so verify them.",
          ],
        ],
      },
      realWorld: [
        "**Cross-vendor workflows**: an internal assistant delegates a case to a CRM vendor's service agent and an HR platform's agent.",
        "**Most teams don't need it yet**: inside one codebase, subgraphs or function calls are simpler.",
      ],
      learn: {
        core: ["MCP vs A2A layers", "Agent Cards and tasks"],
        senior: [
          "Trust and auth between organizations",
          "Verifying remote agent results",
          "When in-process multi-agent is enough",
        ],
        tools: ["A2A SDKs", "Google ADK", "Vendor agent platforms"],
      },
      practice: [
        "Read the A2A spec overview and an Agent Card example.",
        "Expose one of your agents as an A2A server using an SDK; call it from another agent.",
        "Write a short note: does your capstone need A2A? Why or why not?",
      ],
      done: "You can explain in one minute where MCP and A2A each fit and whether you need A2A.",
      interview: [
        {
          type: "concept",
          q: "MCP vs A2A?",
          a: [
            "MCP: an agent uses tools and data (vertical). A2A: an agent delegates tasks to another autonomous agent (horizontal), possibly owned by another company. They complement each other; most systems need MCP, fewer need A2A.",
          ],
        },
        {
          type: "design",
          q: "When would you introduce A2A into an architecture?",
          a: [
            "When you must delegate to agents you don't own or control (vendors, partner orgs) and want a standard for discovery, tasks and auth. Inside your own codebase, subgraphs or service calls are simpler and easier to test.",
          ],
        },
      ],
      related: ["t36", "t27"],
    },
  ],
});
