addTrack({
  id: "interview",
  group: "Apply",
  icon: "🎤",
  title: "Interview Playbook",
  metaLabel: "Rounds, answers, checklist",
  blurb:
    "How AI-engineer loops run in 2026, how to structure answers, and a readiness checklist.",
  topics: [
    {
      id: "i-loop",
      kind: "page",
      title: "How AI-engineer interviews run",
      summary:
        "The rounds you'll likely face, what each tests, and how to prepare. Loops are not standardized, so ask your recruiter.",
      blocks: [
        {
          type: "text",
          text: "As of late 2026 there is no standard AI-engineer loop. Some companies run a normal software loop with a retrieval or LLM question added; others run a dedicated 4–5 round loop where only one round resembles a classic algorithms interview. Ask the recruiter for the list of rounds, what each assesses, and whether AI tools are allowed in coding rounds.",
        },
        {
          type: "table",
          title: "Typical rounds",
          head: [
            "Round",
            "What it looks like",
            "What they test",
            "Prepare with",
          ],
          rows: [
            [
              "Recruiter / HM screen",
              "Background, motivation, a project overview",
              "Relevance, communication, level",
              "A 2-minute project pitch with numbers",
            ],
            [
              "Technical screen",
              "Practical retrieval and prompting questions: chunking, top-k, when retrieval is the wrong tool",
              "Working knowledge",
              "[[t8]], [[t11]], [[t7]]",
            ],
            [
              "Take-home",
              "Build a small LLM system and measure it, e.g. Q&A service with an eval set and metrics",
              "Engineering quality + evaluation",
              "[[p1]], [[t29]], [[t39]]",
            ],
            [
              "Live coding / debugging",
              "Diagnose a broken pipeline or an agent stuck in a tool loop; production-style code",
              "Debugging method",
              "[[t13]], [[t24]], [[t3]]",
            ],
            [
              "System design",
              "Design the serving and evaluation path around a model you don't control",
              "Architecture, trade-offs, numbers",
              "[[t41]], [[sd1]], [[sd2]], [[sd3]]",
            ],
            [
              "Product / customer round",
              "Turn a vague complaint ('the bot gives wrong answers') into scoped, measurable work",
              "Scoping, communication",
              "[[fw-pattern]], [[t29]]",
            ],
            [
              "Project deep-dive",
              "30–45 minutes on something you built",
              "Ownership, depth, honesty",
              "[[i-defense]]",
            ],
            [
              "Behavioral",
              "Conflict, failure, influence, ambiguity",
              "Seniority signals",
              "STAR stories with outcomes",
            ],
          ],
          note: "Published example: one Senior AI Engineer loop listed recruiter, feature-building, AI system design, behavioral and reference check. Forward-deployed roles add customer scenarios and case studies.",
        },
        {
          type: "callout",
          tone: "tip",
          title: "Take-home tips:",
          text: "Ship a README that states assumptions, architecture, an eval set with metrics, known failures and what you'd do with more time. Reviewers reward measured results and honest limitations over extra features.",
        },
        {
          type: "list",
          title: "Coding rounds",
          items: [
            "Expect practical code more than puzzles: parse and chunk documents, write an async client with retries, implement RRF or a simple agent loop, fix a bug in a pipeline.",
            "Some loops still include a standard algorithms round; keep basic data-structure fluency.",
            "If AI assistants are allowed, they're watching how you verify the output, not whether you typed it.",
          ],
        },
        { type: "sources", items: ["loop", "p390"] },
      ],
    },
    {
      id: "fw-pattern",
      kind: "page",
      title: "Answer frameworks",
      summary:
        "Structures that make technical answers clear and senior: four levels of mastery, the architecture answer pattern, and STAR for stories.",
      blocks: [
        {
          type: "diagram",
          diagram: {
            type: "flow",
            title:
              "Four levels of mastery (prepare every major topic to level 4)",
            steps: [
              { label: "1. Explain", sub: "plain words, correct" },
              { label: "2. Implement", sub: "you've built it" },
              { label: "3. Debug", sub: "you know how it fails", hl: true },
              {
                label: "4. Design & trade-offs",
                sub: "when, why, alternatives",
                hl: true,
              },
            ],
            note: "Intermediate interviews stop around level 2. Senior interviews spend most of the time at levels 3 and 4.",
          },
        },
        {
          type: "list",
          title: "Architecture answer pattern",
          style: "check",
          items: [
            "Clarify requirements, users, scale and constraints. State the success metric.",
            "Estimate: requests, tokens, cost, storage.",
            "Draw the high-level architecture. Name where state and data live.",
            "Walk the happy path end to end.",
            "Go deep on the hardest part for this problem.",
            "Evaluation: how you'd know it works, offline and online.",
            "Failure modes and recovery: model down, bad output, tool failure.",
            "Security and permissions.",
            "Latency and cost levers.",
            "Trade-offs, rejected alternatives, and what changes at 10× scale.",
          ],
        },
        {
          type: "table",
          title: "Turning a weak answer into a senior one",
          head: ["Question", "Weak", "Senior"],
          rows: [
            [
              "How would you improve RAG quality?",
              "Use a better model, tune the prompt.",
              "First find which stage fails with error analysis on 40 failures. 60% were retrieval misses on exact codes, so hybrid search; recall@8 went from 71% to 89%.",
            ],
            [
              "How do you handle hallucinations?",
              "Tell the model not to hallucinate.",
              "Ground in retrieved sources with citations, allow abstention, check faithfulness with a calibrated judge, measure it per release, and route low-confidence answers to humans.",
            ],
            [
              "Why LangGraph?",
              "It's popular.",
              "We needed durable state for runs that pause for approval and explicit control flow for audit. Checkpointing and interrupts are native. For simple paths we use plain code.",
            ],
          ],
        },
        {
          type: "list",
          title: "STAR for project and behavioral stories",
          items: [
            "**Situation**: one sentence of context with the stakes.",
            "**Task**: what you owned.",
            "**Action**: what you did, including a decision you made and why.",
            "**Result**: numbers (quality, latency, cost, time saved), plus what you learned.",
            "Prepare 5 stories: a production failure, a trade-off you defended, a disagreement, scoping an ambiguous request, mentoring or leading.",
          ],
        },
      ],
    },
    {
      id: "i-defense",
      kind: "page",
      title: "Project deep-dive & evidence portfolio",
      summary:
        "The questions your project must answer and the artifacts that prove you shipped it.",
      blocks: [
        {
          type: "text",
          text: "In a deep-dive, the interviewer keeps asking 'why?' until they reach the edge of your understanding. Prepare answers for every decision, with the alternative you rejected.",
        },
        {
          type: "checklist",
          title: "Questions your project must answer",
          items: [
            {
              id: "dq1",
              text: "Why RAG (or an agent) for this problem? Why not a plain workflow or long context?",
              link: "t25",
            },
            {
              id: "dq2",
              text: "Why this chunking strategy, embedding model and vector store? Show the comparison.",
              link: "t9",
            },
            {
              id: "dq3",
              text: "How do you evaluate retrieval and answers? What are the current numbers?",
              link: "e1",
            },
            {
              id: "dq4",
              text: "Show one real failure, how you found it, and the fix.",
              link: "t13",
            },
            {
              id: "dq5",
              text: "What happens when a tool or the LLM fails?",
              link: "t42",
            },
            {
              id: "dq6",
              text: "What does a request cost, how fast is it, and how would you halve the cost?",
              link: "t32",
            },
            {
              id: "dq7",
              text: "How is it secured: auth, permissions, prompt injection, data isolation?",
              link: "t34",
            },
            {
              id: "dq8",
              text: "How does state persist and resume?",
              link: "t20",
            },
            {
              id: "dq9",
              text: "How do you deploy a prompt or model change safely?",
              link: "c1",
            },
            {
              id: "dq10",
              text: "How would it scale to 10× users or 100× data?",
              link: "t41",
            },
          ],
        },
        {
          type: "checklist",
          title: "Evidence portfolio",
          items: [
            {
              id: "ev1",
              text: "Architecture diagram with data stores and trust boundaries",
            },
            {
              id: "ev2",
              text: "Eval report with before/after scores for at least two real changes",
              link: "t29",
            },
            {
              id: "ev3",
              text: "Trace of a real failure with root cause and fix",
              link: "t31",
            },
            { id: "ev4", text: "One-page threat model", link: "t34" },
            {
              id: "ev5",
              text: "Cost and latency per request (p50/p95) with the budget you set",
              link: "t32",
            },
            {
              id: "ev6",
              text: "Loop controls documented: step limit, token budget, stop conditions",
              link: "t24",
            },
            {
              id: "ev7",
              text: "README with decisions and rejected alternatives; 2–3 minute demo video",
            },
          ],
        },
      ],
    },
    {
      id: "i-top",
      kind: "page",
      title: "Top questions to rehearse",
      summary:
        "The questions that come up most often across AI-engineer loops. Each links to the lesson with an answer outline.",
      blocks: [
        {
          type: "list",
          title: "Rehearse out loud, 2 minutes each",
          style: "q",
          items: [
            "Walk me through a RAG system end to end. → [[t8]]",
            "A user says the answer was wrong. How do you debug it? → [[t13]]",
            "Why does hybrid search beat pure vector search? → [[t11]]",
            "How do you choose chunk size? → [[t9]]",
            "When is pgvector enough? → [[t37]]",
            "How do you evaluate an LLM application? → [[t29]]",
            "Faithfulness vs correctness? → [[e1]]",
            "What are the limitations of LLM-as-judge? → [[t30]]",
            "What is an agent, and when would you not use one? → [[t24]], [[t25]]",
            "Explain reducers and checkpointing in LangGraph. → [[t18]], [[t20]]",
            "How do you make a tool safe for an agent? → [[t26]]",
            "What is MCP and when would you use it over a REST API? → [[t36]]",
            "Why can't prompt injection be solved with a prompt? → [[t34]]",
            "Your provider goes down at peak. What happens? → [[t42]]",
            "Estimate the monthly cost of this feature. → [[t32]]",
            "Prompt engineering vs context engineering? → [[u5]]",
            "RAG vs fine-tuning? → [[t43]]",
            "How do you deploy a prompt change safely? → [[c1]]",
            "Design an enterprise knowledge assistant with permissions. → [[sd1]]",
            "Design a support agent that takes actions. → [[sd2]]",
          ],
        },
      ],
    },
    {
      id: "fw-overstudy",
      kind: "page",
      title: "What not to over-study",
      summary:
        "Topics with low return for experienced AI-engineer interviews. Skim them; spend the time on evaluation, agents and design.",
      blocks: [
        {
          type: "list",
          style: "skip",
          items: [
            "Python syntax drills, beginner exercises, basic CRUD APIs and basic REST theory.",
            "Deep neural-network training math, CNNs/RNNs, classical ML algorithms (unless the posting is ML-heavy: only 4.5% of 'AI engineer' roles are).",
            "Pre-training and deep PyTorch/TensorFlow internals. PyTorch appears in 17% of postings and usually at a basic level.",
            "Fine-tuning recipes in depth: primary duty in only 3.2% of AI-first roles.",
            "Memorizing framework APIs. Versions change; concepts don't.",
            "Prompt 'tricks' lists.",
            "Every new framework or model launch. Pick one stack, go deep, and be able to compare.",
          ],
        },
        {
          type: "callout",
          tone: "tip",
          title: "Instead:",
          text: "start interviewing around week 3 of the plan to find your real gaps, and keep a personal question bank of everything you were asked.",
        },
      ],
    },
    {
      id: "i-checklist",
      kind: "page",
      title: "Final readiness checklist",
      summary:
        "Tick each item only when you can do it on demand, out loud, without notes.",
      blocks: [
        {
          type: "checklist",
          title: "Foundations & LLM basics",
          items: [
            {
              id: "ck1",
              text: "Explain Python async, concurrency limits and event-loop blocking",
              link: "t3",
            },
            {
              id: "ck2",
              text: "Design a production FastAPI AI backend",
              link: "t4",
            },
            {
              id: "ck3",
              text: "Implement and debug SSE streaming, including disconnects",
              link: "t5",
            },
            { id: "ck23", text: "Explain context engineering", link: "u5" },
            {
              id: "ck34",
              text: "Explain prompt engineering vs context engineering in one minute",
              link: "u5",
            },
          ],
        },
        {
          type: "checklist",
          title: "RAG",
          items: [
            {
              id: "ck4",
              text: "Explain every stage of a RAG pipeline",
              link: "t8",
            },
            {
              id: "ck5",
              text: "Diagnose a bad RAG answer by pipeline stage",
              link: "t13",
            },
            {
              id: "ck6",
              text: "Explain hybrid search and reranking with numbers from your project",
              link: "t11",
            },
            {
              id: "ck7",
              text: "Justify pgvector vs a dedicated vector database",
              link: "t37",
            },
            {
              id: "ck29",
              text: "Whiteboard an enterprise RAG system with permissions",
              link: "sd1",
            },
          ],
        },
        {
          type: "checklist",
          title: "Agents & tools",
          items: [
            {
              id: "ck8",
              text: "Explain tools, middleware and structured output",
              link: "t26",
            },
            {
              id: "ck9",
              text: "Whiteboard a LangGraph graph: state, nodes, edges",
              link: "t18",
            },
            {
              id: "ck10",
              text: "Explain reducers and state design",
              link: "t18",
            },
            {
              id: "ck11",
              text: "Explain checkpointing, threads, persistence and resume",
              link: "t20",
            },
            {
              id: "ck12",
              text: "Implement human-in-the-loop with interrupt/resume",
              link: "t22",
            },
            {
              id: "ck13",
              text: "Explain short-term vs long-term memory",
              link: "t21",
            },
            { id: "ck14", text: "Design subgraphs", link: "t27" },
            {
              id: "ck15",
              text: "Explain when not to use an agent",
              link: "t25",
            },
            {
              id: "ck16",
              text: "Explain ReAct, router, planner–executor and supervisor patterns",
              link: "t24",
            },
            { id: "ck17", text: "Discuss multi-agent trade-offs", link: "t27" },
            {
              id: "ck31",
              text: "Compare agent frameworks and justify a choice",
              link: "u1",
            },
            { id: "ck24", text: "Explain MCP", link: "t36" },
            { id: "ck32", text: "Build and secure an MCP server", link: "t36" },
            {
              id: "ck33",
              text: "Explain MCP vs A2A and when each is needed",
              link: "u4",
            },
            {
              id: "ck25",
              text: "Design safe SQL access for an agent",
              link: "t38",
            },
            {
              id: "ck38",
              text: "Design durable execution for a long-running agent",
              link: "u9",
            },
          ],
        },
        {
          type: "checklist",
          title: "Evaluation & observability",
          items: [
            {
              id: "ck19",
              text: "Evaluate RAG and agents with the right metrics",
              link: "e1",
            },
            {
              id: "ck20",
              text: "Explain LLM-as-judge limitations and calibration",
              link: "t30",
            },
            {
              id: "ck21",
              text: "Trace and debug a production agent",
              link: "t31",
            },
            {
              id: "ck26",
              text: "Test AI apps with unit, integration and evaluation tests",
              link: "t39",
            },
            {
              id: "ck37",
              text: "Safely swap a model using regression evals",
              link: "c1",
            },
          ],
        },
        {
          type: "checklist",
          title: "Security, production & design",
          items: [
            {
              id: "ck18",
              text: "Secure tools and mitigate prompt injection",
              link: "t34",
            },
            { id: "ck22", text: "Optimize cost and latency", link: "t32" },
            {
              id: "ck36",
              text: "Compute cost and latency for a RAG call and an agent loop by hand",
              link: "t32",
            },
            {
              id: "ck35",
              text: "Design an LLM gateway with routing and fallbacks",
              link: "u6",
            },
            {
              id: "ck27",
              text: "Containerize and deploy to a cloud",
              link: "t40",
            },
            {
              id: "ck28",
              text: "Design a multi-tenant AI system",
              link: "sd1",
            },
            {
              id: "ck30",
              text: "Defend every major decision in your project",
              link: "i-defense",
            },
            {
              id: "ck39",
              text: "Present an eval report, a failure trace and a threat model from your project",
              link: "i-defense",
            },
          ],
        },
      ],
    },
  ],
});
