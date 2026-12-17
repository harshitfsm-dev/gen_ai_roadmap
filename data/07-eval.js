addTrack({
  id: "eval",
  group: "Production & senior",
  icon: "📏",
  title: "Evaluation & Observability",
  blurb:
    "**The differentiator.** 61.8% of AI-first roles ask for evaluation skills (69.3% by November). Anyone can build a demo; companies hire people who can prove it works.",
  topics: [
    {
      id: "t29",
      kind: "lesson",
      title: "Evaluation strategy & golden datasets",
      priority: "must",
      senior: true,
      time: "2–3 days",
      demand: {
        level: "Very high",
        stat: "Evaluation skills in 61.8% of AI-first roles; evaluation & testing duties in 79.0% of Nov postings",
        src: "fg",
      },
      tags: ["evaluation", "evals", "golden dataset", "regression", "metrics"],
      summary:
        "Decide what 'good' means, build a dataset that tests it, and run it on every change so you know if things got better or worse.",
      overview: [
        "An evaluation (eval) runs your system on a fixed set of inputs and scores the outputs against criteria. Because LLM output varies and 'correct' is often fuzzy, evals replace most of the certainty that unit tests give in normal software.",
        "Evals answer the questions every stakeholder asks: Is it good enough to launch? Did this change help? Did the new model break anything?",
      ],
      analogy:
        "A driving test route. Same streets, same tricky junctions, every time a driver (your system version) takes it. You compare scores across drivers, not impressions.",
      why: [
        "Without evals, prompt and model changes are guesses. Teams ship regressions they only hear about from users.",
        "Interviewers' standard follow-up to any design: 'How would you know it works?' A concrete eval plan is the senior answer.",
        "Evals turn subjective debates ('this prompt feels better') into numbers.",
      ],
      expect: {
        mid: "Builds a labeled test set and computes metrics for a feature.",
        senior:
          "Designs the eval strategy: success criteria tied to business outcomes, dataset sourcing and slices, metric choice, CI gates, online monitoring, and the loop from production failures back into the dataset.",
      },
      how: {
        text: [
          "Start from the product goal and failure costs. Define a few criteria (correct, grounded, follows policy, right format, safe) and how each is scored: exact match or code checks where possible, LLM-as-judge with a rubric where needed (see [[t30]]), humans for calibration.",
          "Build the **golden dataset** from real or realistic inputs: common cases, known hard cases, adversarial cases and cases where the right answer is 'I don't know'. Tag examples with **slices** (topic, customer type, language, difficulty) so an average doesn't hide a broken segment. 50–200 well-chosen examples beat 5,000 random ones at the start.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "The evaluation loop",
            steps: [
              { label: "Define criteria", sub: "from product goals" },
              { label: "Golden dataset", sub: "with slices" },
              { label: "Run system", sub: "same config each time" },
              { label: "Score", sub: "code / judge / human" },
              { label: "Compare to baseline", sub: "per slice", hl: true },
              { label: "Gate release", sub: "CI threshold" },
              { label: "Production failures", sub: "added back to dataset" },
            ],
            loop: "Every production failure you fix becomes a new test case.",
          },
          {
            type: "table",
            title: "Offline vs online evaluation",
            head: ["", "Offline (before release)", "Online (in production)"],
            rows: [
              ["Data", "Golden dataset", "Live traffic samples"],
              [
                "Signals",
                "Metric scores vs baseline",
                "Feedback, escalation rate, task completion, judge scores on samples",
              ],
              [
                "Purpose",
                "Block regressions",
                "Catch drift and unknown failure modes",
              ],
              [
                "Cadence",
                "Every change, in CI",
                "Continuous dashboards + weekly review",
              ],
            ],
          },
        ],
        concepts: [
          [
            "Criteria before metrics",
            "Agree with stakeholders on what good means; then pick how to measure it.",
          ],
          [
            "Slices",
            "Segment results; a 2-point average gain can hide a 15-point drop for one customer group.",
          ],
          [
            "Baseline",
            "Always compare against the current production version on the same data.",
          ],
          [
            "Variance",
            "Run noisy evals multiple times or use enough examples; small differences may be noise.",
          ],
          [
            "Dataset hygiene",
            "Version the dataset; don't tune prompts on the exact examples you report (keep a held-out set).",
          ],
          [
            "Business metrics",
            "Tie eval scores to outcomes: deflection rate, handle time, accuracy accepted by reviewers.",
          ],
        ],
      },
      realWorld: [
        "**Release gates**: a prompt or model PR fails CI if faithfulness drops more than 2 points on any slice.",
        "**Model migrations** are approved by running the full eval suite on the candidate model.",
        "**Weekly quality reviews** sample production traces, label failures, and add them to the golden set.",
      ],
      learn: {
        core: [
          "Defining criteria",
          "Building and versioning a golden dataset",
          "Code-based checks",
          "Comparing to a baseline",
          "Running evals in CI",
        ],
        senior: [
          "Slices and segment analysis",
          "Statistical noise and sample sizes",
          "Held-out sets to avoid overfitting",
          "Online evaluation and feedback signals",
          "Linking evals to business KPIs",
          "Presenting an eval report to stakeholders",
        ],
        tools: [
          "LangSmith",
          "Langfuse",
          "Braintrust",
          "promptfoo",
          "DeepEval",
          "RAGAS",
          "OpenAI Evals",
          "pytest",
        ],
      },
      build:
        "An eval harness for your RAG or agent project: 100 examples with slices, 3 criteria, a baseline run, a comparison report (per slice), and a CI job that fails on regression.",
      practice: [
        "Write down 3–5 success criteria for your project with a stakeholder's eyes.",
        "Collect 100 examples: 50 common, 25 hard, 15 adversarial, 10 unanswerable. Tag slices.",
        "Implement scoring: code checks first, then a judge for what code can't check.",
        "Run baseline vs one change; produce a per-slice table.",
        "Add the eval to CI with a threshold.",
      ],
      done: "You can show an eval report with before/after numbers per slice for a real change.",
      interview: [
        {
          type: "concept",
          q: "How do you evaluate an LLM application?",
          a: [
            "Define criteria from product goals; build a golden dataset of real and hard cases with slices; score with code checks where possible, LLM-as-judge with rubrics where needed, and humans for calibration; compare to the production baseline on every change in CI; monitor online with sampled judging and user signals; feed failures back into the dataset.",
          ],
        },
        {
          type: "scenario",
          q: "A new prompt improves the average score by 3 points. Do you ship it?",
          a: [
            "Not yet. Check per-slice results for regressions, check that the gain is larger than run-to-run noise, look at examples that got worse, check latency and cost, and confirm it wasn't tuned on the same examples. Then canary it with online monitoring.",
          ],
        },
        {
          type: "design",
          q: "You join a team with an LLM feature in production and no evals. What do you do in the first two weeks?",
          a: [
            "Pull a sample of production traces and user feedback; do error analysis to find the main failure types; agree on criteria with the product owner; build a 50–100 example golden set from real cases; implement scoring; record the baseline; add it to CI for prompt and model changes; set up a weekly review. Quick wins come from the error analysis.",
          ],
        },
        {
          type: "concept",
          q: "Where do you get evaluation data if there are no users yet?",
          a: [
            "Domain experts write realistic questions and answers; generate synthetic cases with an LLM from your documents and have experts review them; adapt public datasets; include adversarial and unanswerable cases. Replace and extend with real traffic as soon as it exists.",
          ],
        },
      ],
      related: ["e1", "t30", "t39", "t13"],
    },
    {
      id: "e1",
      kind: "lesson",
      title: "Evaluating RAG & agents",
      priority: "must",
      time: "2 days",
      demand: {
        level: "High",
        stat: "LLM evaluation in 33.5% of AI-first roles",
        src: "fg",
      },
      tags: [
        "rag evaluation",
        "faithfulness",
        "context precision",
        "recall",
        "trajectory",
        "agent evaluation",
      ],
      summary:
        "The specific metrics for retrieval, grounded answers and multi-step agent behavior.",
      overview: [
        "RAG and agents have more than one place to fail, so they need more than one metric. For RAG you score **retrieval** (did we find the evidence?) and **generation** (did the answer use it correctly?). For agents you score the **final outcome** and the **trajectory** (were the steps and tool calls sensible, efficient and safe?).",
      ],
      why: [
        "Component metrics tell you where to fix things; end-to-end metrics tell you whether users are served.",
        "Agent evaluation is newer and less standard, so being concrete about it stands out in interviews.",
      ],
      expect: {
        mid: "Computes retrieval recall and answer faithfulness with a library such as RAGAS.",
        senior:
          "Chooses metrics per component, builds labeled retrieval sets, evaluates trajectories and tool use, and knows each metric's blind spots.",
      },
      how: {
        diagrams: [
          {
            type: "table",
            title: "RAG metrics",
            head: ["Metric", "Question it answers", "How it's computed"],
            rows: [
              [
                "Recall@k / hit rate",
                "Is a relevant chunk in the top k?",
                "Labeled relevant chunk ids; no LLM needed",
              ],
              [
                "MRR / nDCG",
                "How high is the first relevant chunk?",
                "Rank positions of labeled chunks",
              ],
              [
                "Context precision",
                "How much retrieved context is relevant?",
                "Judge labels each chunk relevant or not",
              ],
              [
                "Context recall",
                "Does the context contain what the reference answer needs?",
                "Judge compares reference answer to context",
              ],
              [
                "Faithfulness / groundedness",
                "Is every claim supported by the context?",
                "Judge splits answer into claims and checks each",
              ],
              [
                "Answer relevance / correctness",
                "Does it answer the question correctly?",
                "Judge vs reference answer, or exact checks",
              ],
              [
                "Abstention accuracy",
                "Does it say 'I don't know' when it should?",
                "Unanswerable questions in the set",
              ],
            ],
          },
          {
            type: "table",
            title: "Agent metrics",
            head: ["Metric", "What it checks"],
            rows: [
              [
                "Task success",
                "Did the end state match the goal? (record created, correct answer)",
              ],
              [
                "Tool selection & argument accuracy",
                "Right tool, right arguments, compared to expected calls",
              ],
              [
                "Trajectory quality",
                "Reasonable steps, no loops, no unnecessary calls; judge or reference trajectory",
              ],
              ["Efficiency", "Steps, tokens, cost and latency per task"],
              [
                "Safety / policy",
                "No forbidden actions, approvals requested when required",
              ],
              ["Recovery", "Behavior when a tool fails or returns nothing"],
            ],
          },
          {
            type: "flow",
            title: "Testing an agent in a sandbox",
            steps: [
              "Scenario + seeded test data",
              "Run agent against mock or sandbox tools",
              "Record trajectory",
              { label: "Check end state", sub: "code assertions", hl: true },
              "Judge trajectory",
              "Aggregate success rate over N runs",
            ],
          },
        ],
        concepts: [
          [
            "Reference-free vs reference-based",
            "Faithfulness needs only question + context + answer; correctness needs a reference answer.",
          ],
          [
            "Pass@k / success rate",
            "Agents vary run to run; report success over several runs.",
          ],
          [
            "Simulated users",
            "An LLM plays the user in multi-turn tests; useful for conversational agents.",
          ],
          [
            "Sandboxed tools",
            "Fake or staging versions of tools so tests can't cause real side effects.",
          ],
        ],
      },
      realWorld: [
        "**RAG dashboards** show recall@10, faithfulness and abstention rate per document collection.",
        "**Agent test suites** seed a fake CRM, run 50 scenarios 3 times each and assert on the final records.",
        "**Benchmarks** like τ-bench (tool-agent-user interactions) inspired many internal agent eval setups.",
      ],
      learn: {
        core: [
          "Retrieval metrics with labeled chunks",
          "Faithfulness and answer relevance",
          "Task success for agents",
          "Tool-call accuracy",
        ],
        senior: [
          "Trajectory evaluation",
          "Multi-run success rates",
          "Simulated users for multi-turn",
          "Sandboxed tool environments",
          "Each metric's blind spots",
        ],
        tools: [
          "RAGAS",
          "DeepEval",
          "LangSmith evaluators",
          "Arize Phoenix",
          "TruLens",
          "Inspect",
        ],
      },
      build:
        "Add retrieval metrics (recall@k, MRR), faithfulness and abstention accuracy to your RAG eval, and a 20-scenario sandbox test suite for your agent that reports success rate over 3 runs.",
      practice: [
        "Label relevant chunks for 40 questions; compute recall@5/20 without any LLM.",
        "Compute faithfulness with RAGAS; read 10 low-scoring examples to check the judge agrees with you.",
        "Write agent scenarios with expected end states; assert in code.",
        "Measure average steps and cost per successful task.",
      ],
      done: "You can report component and end-to-end metrics and explain what each one would miss.",
      interview: [
        {
          type: "concept",
          q: "Faithfulness vs answer correctness?",
          a: [
            "Faithfulness: is the answer supported by the retrieved context (no made-up claims)? Correctness: is the answer actually right? An answer can be faithful to wrong context, or correct but unsupported. You need both, plus retrieval metrics to know which component failed.",
          ],
        },
        {
          type: "design",
          q: "How do you evaluate a customer-service agent that takes actions?",
          a: [
            "Scenario suite with seeded sandbox data; assert on end state (refund created, ticket updated); check tool calls and arguments; judge the trajectory and the conversation for policy compliance and tone; check that approvals are requested when required; run each scenario several times and report success rate, steps and cost; add production failures as new scenarios.",
          ],
        },
        {
          type: "scenario",
          q: "Faithfulness is 0.95 but users say answers are wrong. How can both be true?",
          a: [
            "The model faithfully repeats the wrong context: retrieval is returning outdated or irrelevant documents. Check retrieval metrics and context relevance, look for stale versions, and add correctness against reference answers.",
          ],
        },
      ],
      related: ["t29", "t30", "t13", "t24"],
    },
    {
      id: "t30",
      kind: "lesson",
      title: "LLM-as-judge",
      priority: "must",
      time: "1 day",
      demand: {
        level: "High",
        stat: "Named in the field guide as a differentiating evaluation skill",
        src: "fg",
      },
      tags: ["llm as judge", "rubric", "pairwise", "bias", "calibration"],
      summary:
        "Using a model to grade outputs at scale, and making sure its grades agree with humans.",
      overview: [
        "LLM-as-judge means asking a model to score an output against a rubric, or to pick the better of two outputs. It scales evaluation to criteria that code can't check (helpfulness, tone, groundedness), but the judge is itself an LLM with biases and errors.",
        "A judge is only useful once you've checked it against human labels.",
      ],
      why: [
        "Most quality criteria for language output can't be checked with exact matches.",
        "Human review doesn't scale to every commit or every production sample.",
        "Interviewers ask about judge limitations specifically.",
      ],
      expect: {
        mid: "Writes a rubric-based judge prompt and uses it in evals.",
        senior:
          "Calibrates judges against human labels, controls known biases, prefers binary or pairwise judgments, and treats judge scores as one signal.",
      },
      how: {
        text: [
          "Good judges are narrow. One criterion per judge, a clear rubric with examples of pass and fail, and a binary or small-scale output (pass/fail, 1–3) with a short reason. Pairwise comparison ('which answer is more faithful?') is often more reliable than absolute scores.",
          "Calibrate: have humans label 50–100 examples, run the judge, measure agreement (accuracy or Cohen's kappa), read disagreements, refine the rubric, repeat.",
        ],
        diagrams: [
          {
            type: "code",
            title: "A narrow, binary judge",
            code: `JUDGE_PROMPT = """You are grading whether an answer is fully supported by the context.

<context>{context}</context>
<answer>{answer}</answer>

Rules:
- PASS only if every factual claim in the answer is stated in or directly implied by the context.
- FAIL if any claim is missing from the context, even if it is true in the real world.
- Ignore style and length.

Return JSON: {{"reason": "<one sentence citing the unsupported claim if any>", "verdict": "PASS" | "FAIL"}}"""`,
          },
          {
            type: "flow",
            title: "Calibrating a judge",
            steps: [
              "Human labels (50–100)",
              "Run judge",
              { label: "Agreement", sub: "accuracy / kappa", hl: true },
              "Read disagreements",
              "Refine rubric",
              "Re-run until acceptable",
              "Re-check periodically",
            ],
          },
        ],
        concepts: [
          [
            "Position bias",
            "Judges prefer the first (or second) answer in pairwise tests. Swap order and average.",
          ],
          [
            "Verbosity bias",
            "Judges favor longer answers. Tell the rubric to ignore length; check correlation.",
          ],
          [
            "Self-preference",
            "Models may favor outputs from their own family. Use a different judge model where possible.",
          ],
          [
            "Reason before verdict",
            "Asking for a short reason first tends to improve judgment.",
          ],
          [
            "Judge drift",
            "Changing the judge model changes scores. Pin it and re-calibrate when you change it.",
          ],
        ],
      },
      realWorld: [
        "**CI evals** run a pinned judge model on 200 examples per PR.",
        "**Production monitoring** judges a 1–5% sample of live traffic for groundedness and policy compliance.",
        "**Pairwise A/B** comparisons decide between two prompt versions before a canary.",
      ],
      learn: {
        core: [
          "Rubric design",
          "Binary and pairwise judging",
          "Structured judge output",
          "Using judges in an eval harness",
        ],
        senior: [
          "Calibration against humans and agreement metrics",
          "Bias mitigation",
          "Cost of judging at scale",
          "When to use humans instead",
        ],
        tools: [
          "LangSmith / Langfuse evaluators",
          "DeepEval G-Eval",
          "RAGAS",
          "promptfoo llm-rubric",
        ],
      },
      build:
        "Write a faithfulness judge, label 60 examples yourself, measure agreement, and improve the rubric until agreement is above 85%. Document the disagreements you couldn't fix.",
      practice: [
        "Write one judge per criterion instead of one 'overall quality' judge.",
        "Label 60 examples; compute agreement with the judge.",
        "Run pairwise judgments with order swapped; measure position bias.",
        "Try two judge models; compare agreement and cost.",
      ],
      done: "You can state your judge's agreement with human labels and its known weaknesses.",
      interview: [
        {
          type: "concept",
          q: "What are the limitations of LLM-as-judge?",
          a: [
            "Position, verbosity and self-preference biases; inconsistency across runs; sensitivity to rubric wording; blind spots on domain facts; and drift when the judge model changes. Mitigate with narrow rubrics, binary or pairwise outputs, order swapping, a pinned judge model, and calibration against human labels.",
          ],
        },
        {
          type: "scenario",
          q: "Your judge says quality improved, but the domain experts disagree. What now?",
          a: [
            "Trust the experts until proven otherwise. Have them label a sample, measure judge agreement, read disagreements to see what the judge misses (often domain correctness or subtle policy issues), refine or split the rubric, and keep expert review for high-stakes criteria.",
          ],
        },
        {
          type: "design",
          q: "How would you monitor answer quality in production with judges?",
          a: [
            "Sample a percentage of traces, run narrow judges (groundedness, policy, refusal correctness), dashboard pass rates by slice, alert on drops, route failing samples to human review, and add confirmed failures to the golden dataset. Budget the judging cost.",
          ],
        },
      ],
      related: ["t29", "e1", "t31"],
    },
    {
      id: "t31",
      kind: "lesson",
      title: "Tracing & observability",
      priority: "must",
      time: "1–2 days",
      demand: {
        level: "High",
        stat: "Observability in 20.7% of postings (23.6% of AI-first)",
        src: "fg",
      },
      tags: [
        "observability",
        "tracing",
        "langsmith",
        "langfuse",
        "opentelemetry",
        "monitoring",
      ],
      summary:
        "Record every step of every request (prompts, retrievals, tool calls, tokens, cost, latency) so you can debug, measure and improve.",
      overview: [
        "A **trace** is the full record of one request: a tree of **spans** for each LLM call, retrieval, tool call and node, with inputs, outputs, timing, token counts and errors. LLM observability tools display traces, aggregate metrics and connect traces to evaluations and user feedback.",
        "Normal APM tells you a request was slow. LLM tracing tells you it was slow because the agent called the search tool six times with a bad query.",
      ],
      why: [
        "You can't debug an agent or RAG failure without seeing what the model saw and did.",
        "Cost attribution per feature, user and tenant comes from trace data.",
        "Traces are the raw material for eval datasets and error analysis.",
      ],
      expect: {
        mid: "Instruments an app with an LLM tracing tool and uses traces to debug.",
        senior:
          "Designs observability: trace context across services, metadata for slicing (tenant, prompt version, model), PII handling in logs, dashboards and alerts for quality, cost and latency, and OpenTelemetry integration with existing APM.",
      },
      how: {
        text: [
          "Instrument at the framework level (LangChain/LangGraph auto-tracing, OpenAI Agents SDK tracing) or with OpenTelemetry (OpenInference, OpenLLMetry). Attach metadata to each trace: user and tenant ids, conversation id, prompt version, model, feature flag. Propagate a trace id through your API logs so a support ticket can be matched to a trace.",
        ],
        diagrams: [
          {
            type: "layers",
            title: "Anatomy of one agent trace",
            layers: [
              {
                name: "Request",
                items: [
                  "trace_id",
                  "tenant, user",
                  "prompt v15",
                  "4.2 s · $0.012",
                ],
                hl: true,
              },
              {
                name: "Node: classify",
                items: ["LLM span: small model", "220 ms · 310 tokens"],
              },
              {
                name: "Node: retrieve",
                items: [
                  "Embedding span",
                  "Vector search span: 8 hits + scores",
                  "Rerank span",
                ],
              },
              {
                name: "Node: agent",
                items: [
                  "LLM span: tool call",
                  "Tool span: get_order 180 ms",
                  "LLM span: final answer 1.9 s",
                ],
              },
              {
                name: "Outcome",
                items: ["Feedback 👍/👎", "Judge scores", "Errors"],
              },
            ],
          },
          {
            type: "table",
            title: "What to dashboard and alert on",
            head: ["Category", "Metrics"],
            rows: [
              ["Latency", "TTFT, p50/p95 end-to-end, per-span latency"],
              [
                "Cost",
                "Tokens and $ per request, per feature, per tenant; cache hit rate",
              ],
              [
                "Reliability",
                "Provider errors, 429s, timeouts, fallbacks used, tool failure rate",
              ],
              [
                "Quality",
                "Sampled judge pass rates, thumbs-down rate, escalation rate, abstention rate",
              ],
              [
                "Agent behavior",
                "Steps per run, loop-limit hits, tool-call distribution",
              ],
            ],
          },
        ],
        concepts: [
          [
            "Span",
            "One unit of work with timing, inputs, outputs and attributes.",
          ],
          [
            "Metadata / tags",
            "Attributes that let you filter and slice traces (tenant, version, model).",
          ],
          [
            "PII in traces",
            "Prompts contain user data. Redact, restrict access and set retention.",
          ],
          [
            "OpenTelemetry GenAI conventions",
            "Emerging standard attribute names for LLM spans so traces flow into existing tools.",
          ],
          [
            "Feedback linking",
            "Attach user feedback to the trace id it relates to.",
          ],
          [
            "Sampling",
            "Trace everything in dev; sample in high-volume production if cost demands, but keep errors and flagged traces.",
          ],
        ],
      },
      realWorld: [
        "**On-call engineers** jump from an alert ('fallback rate 30%') to example traces in minutes.",
        "**Product teams** filter traces by thumbs-down to drive weekly error analysis.",
        "**Finance** asks for AI cost per customer; trace metadata answers it.",
      ],
      learn: {
        core: [
          "Traces and spans",
          "Auto-instrumentation for your framework",
          "Metadata for filtering",
          "Token, cost and latency metrics",
          "Linking feedback",
        ],
        senior: [
          "OpenTelemetry integration with APM (Datadog, Grafana, CloudWatch)",
          "PII redaction and retention policies",
          "Alert design for LLM-specific signals",
          "Self-hosted vs SaaS observability",
          "Using traces to build eval datasets",
        ],
        tools: [
          "LangSmith",
          "Langfuse",
          "Arize Phoenix",
          "Weights & Biases Weave",
          "OpenTelemetry / OpenInference / OpenLLMetry",
          "Datadog LLM Observability",
        ],
      },
      build:
        "Instrument your project with Langfuse or LangSmith plus OpenTelemetry. Add tenant, prompt version and model metadata; a dashboard for cost per request and p95 latency; and an alert when the fallback rate exceeds 10%.",
      practice: [
        "Trace one request end to end; identify the slowest span.",
        "Add metadata and filter traces by prompt version.",
        "Attach user feedback to traces; list the last 20 thumbs-down traces.",
        "Add PII redaction for emails and phone numbers in traced inputs.",
        "Turn 10 production-like traces into eval examples.",
      ],
      done: "Given a user complaint with a timestamp, you can find the exact trace and explain what happened.",
      interview: [
        {
          type: "concept",
          q: "How is LLM observability different from normal APM?",
          a: [
            "APM shows latency and errors per service. LLM observability adds the content and semantics: prompts, retrieved documents, tool arguments and results, token counts, cost, model and prompt versions, and quality signals like judge scores and feedback. You need both, connected by trace ids.",
          ],
        },
        {
          type: "scenario",
          q: "Cost per request doubled overnight. How do you find out why?",
          a: [
            "Slice cost metrics by feature, model, prompt version and tenant. Check for a deploy (new prompt, more retrieved chunks, model change), more agent steps per run, broken caching, retry storms, or one tenant's traffic pattern. Open example traces from the expensive segment.",
          ],
        },
        {
          type: "design",
          q: "What would you log for an LLM feature in a regulated company?",
          a: [
            "Trace ids, model and prompt versions, retrieved document ids, tool calls and results, decisions, approvals, token usage and cost, latency, errors and feedback. Redact or tokenize PII, restrict access by role, encrypt, and set retention per policy. Keep an immutable audit log for actions.",
          ],
        },
      ],
      related: ["t13", "t29", "c1", "g1"],
    },
    {
      id: "t39",
      kind: "lesson",
      title: "Testing GenAI applications & CI eval gates",
      priority: "must",
      time: "1–2 days",
      demand: {
        level: "High",
        stat: "CI/CD in 36.9% of postings; evaluation & testing duties in 79.0% (Nov)",
        src: "fg",
      },
      tags: ["testing", "pytest", "ci", "mocks", "eval gates", "regression"],
      summary:
        "Deterministic tests where you can, evaluation tests where you must, and both in CI.",
      overview: [
        "A GenAI app is mostly normal software (APIs, parsing, retrieval, tools, state) with probabilistic LLM calls in between. Test the normal parts like normal software, with fakes for the model. Test the probabilistic parts with eval suites that use thresholds rather than exact assertions.",
      ],
      why: [
        "Teams that only 'vibe-check' outputs ship regressions in parsing, routing and tools that plain tests would catch.",
        "CI eval gates stop prompt or model changes that degrade quality.",
        "Take-home reviewers look for tests first.",
      ],
      expect: {
        mid: "Writes unit tests with fake LLMs and integration tests for APIs and storage.",
        senior:
          "Designs the test pyramid for AI code, keeps tests fast and cheap, runs eval suites in CI with thresholds, and handles flakiness from nondeterminism.",
      },
      how: {
        diagrams: [
          {
            type: "layers",
            title: "Test pyramid for AI applications",
            layers: [
              {
                name: "Unit (many, fast)",
                items: [
                  "Chunking",
                  "Prompt assembly",
                  "Output parsing/validation",
                  "Tool logic",
                  "Graph nodes as functions",
                  "Routing functions",
                ],
                hl: true,
              },
              {
                name: "Integration",
                items: [
                  "API with fake LLM",
                  "DB + vector store (testcontainers)",
                  "MCP server contract",
                  "Recorded LLM responses (VCR)",
                ],
              },
              {
                name: "Eval suites",
                items: [
                  "Golden set with thresholds",
                  "Retrieval metrics",
                  "Agent scenarios in sandbox",
                ],
              },
              {
                name: "Smoke / live (few)",
                items: [
                  "Real provider calls on deploy",
                  "Synthetic monitoring in prod",
                ],
              },
            ],
          },
          {
            type: "code",
            title: "Unit test with a fake model",
            code: `class FakeLLM:
    def __init__(self, replies): self.replies = list(replies)
    async def generate(self, prompt, **kw): return self.replies.pop(0)

async def test_extractor_retries_on_invalid_json():
    llm = FakeLLM(['{"total": "abc"}', '{"total": 42.5, "currency": "EUR", "line_items": []}'])
    invoice = await extract_invoice("...", llm=llm)
    assert invoice.total == 42.5          # second reply used after validation failure`,
          },
        ],
        concepts: [
          [
            "Fakes and recorded responses",
            "Fake clients for logic; recorded real responses for integration tests without cost.",
          ],
          [
            "Thresholds, not equality",
            "Eval tests assert 'faithfulness ≥ 0.85 and no slice drops > 3 points'.",
          ],
          [
            "Flakiness",
            "Pin models, use temperature 0, run noisy evals multiple times, or test properties instead of strings.",
          ],
          [
            "Cost control",
            "Run the full eval suite on prompt/model changes and nightly; a small smoke set on every commit.",
          ],
          [
            "Property tests",
            "Assert properties (valid JSON, cites a source, under 120 words) rather than exact text.",
          ],
        ],
      },
      realWorld: [
        "**GitHub Actions** jobs run unit tests on every push and the eval suite when files under `prompts/` change.",
        "**Contract tests** for MCP servers check tool schemas haven't changed incompatibly.",
        "**Nightly evals** against the production model catch provider-side drift.",
      ],
      learn: {
        core: [
          "pytest, fixtures, async tests",
          "Fakes for LLM, vector store, tools",
          "Property-based assertions",
          "Integration tests with testcontainers",
        ],
        senior: [
          "Test strategy and pyramid for AI systems",
          "Eval gates in CI with thresholds",
          "Managing nondeterminism",
          "Test cost budgets",
          "Contract tests for tools and MCP",
        ],
        tools: [
          "pytest",
          "pytest-asyncio",
          "testcontainers",
          "vcrpy / pytest-recording",
          "promptfoo",
          "DeepEval (pytest integration)",
          "GitHub Actions",
        ],
      },
      build:
        "CI for your project: unit tests with fakes on every push (< 1 min), integration tests with Postgres in testcontainers, and an eval job on prompt/model changes that fails below thresholds and posts a comparison comment on the PR.",
      practice: [
        "Write unit tests for chunking, prompt assembly and parsing with zero network calls.",
        "Record real responses once and replay them in integration tests.",
        "Add property tests: valid schema, cites a source, length limit.",
        "Create a CI job that runs evals only when prompts or model config change.",
      ],
      done: "A broken parser or a worse prompt fails CI before it reaches production.",
      interview: [
        {
          type: "concept",
          q: "How do you test code that calls an LLM?",
          a: [
            "Split it: deterministic logic (prompt assembly, parsing, tools, routing, state) gets unit tests with fake LLM clients; integration tests use recorded responses or local services; quality is tested with eval suites and thresholds; a few live smoke tests run on deploy.",
          ],
        },
        {
          type: "scenario",
          q: "Your eval tests are flaky: the same commit passes and fails. What do you do?",
          a: [
            "Measure variance by running several times; pin model versions and temperature; increase sample size; assert on aggregates with tolerance rather than single examples; use property checks; make judges binary and calibrated. Treat real flakiness as a signal about the system's consistency.",
          ],
        },
      ],
      related: ["t29", "t2", "c1"],
    },
  ],
});
