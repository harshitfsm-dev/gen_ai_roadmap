addTrack({
  id: "specialized",
  group: "Specialized",
  icon: "🧪",
  title: "Specialized Topics",
  priority: "spec",
  blurb:
    "Learn these when a target posting asks. Only 3.2% of AI-first roles have fine-tuning as the main job, and 86% don't mention it in duties at all.",
  topics: [
    {
      id: "t43",
      kind: "lesson",
      title: "Fine-tuning & self-hosted models",
      priority: "spec",
      time: "3–5 days",
      demand: {
        level: "Niche",
        stat: "Fine-tuning mentioned in 26.5% of AI-first roles, primary duty in 3.2%; PyTorch 17.0%",
        src: "fg",
      },
      tags: [
        "fine-tuning",
        "lora",
        "qlora",
        "peft",
        "vllm",
        "quantization",
        "distillation",
        "pytorch",
      ],
      summary:
        "When adapting model weights or hosting your own model beats prompting and RAG, and what it takes.",
      overview: [
        "**Fine-tuning** continues training a pre-trained model on your examples so it adopts a behavior, format or style. **Parameter-efficient** methods like LoRA train small adapter matrices instead of all weights; QLoRA does this on a 4-bit quantized base model, so it fits on smaller GPUs.",
        "**Self-hosting** means running open-weight models on your own GPUs with an inference server such as vLLM, for privacy, cost at high volume, or customization.",
      ],
      why: [
        "A fine-tuned small model can match a large model on a narrow task at a fraction of the cost and latency.",
        "Some data can't leave your infrastructure.",
        "Interviewers ask 'RAG or fine-tuning?' even for roles that never fine-tune, to test judgment.",
      ],
      expect: {
        mid: "Explains when fine-tuning helps and when RAG or prompting is better; knows LoRA conceptually.",
        senior:
          "Runs a fine-tuning project end to end (data, training, evaluation, serving) or can argue convincingly why not to; understands serving economics for self-hosted models.",
      },
      how: {
        text: [
          "Choose fine-tuning for **behavior** (consistent format, tone, domain classification, tool-use style, shorter prompts), not for **knowledge** that changes. Typical path: collect a few hundred to a few thousand high-quality examples → split train/validation → train LoRA adapters (SFT; preference tuning like DPO for style) → evaluate against the base model with your eval set → serve.",
          "Serving: vLLM and similar servers use continuous batching and paged KV-cache memory for throughput. Quantization (8-bit, 4-bit) cuts memory and cost with some quality loss. Measure tokens/s, TTFT and cost per million tokens against API prices.",
        ],
        diagrams: [
          {
            type: "table",
            title: "Prompting vs RAG vs fine-tuning",
            head: ["Need", "Best first choice"],
            rows: [
              ["Model lacks your (changing) knowledge", "RAG"],
              [
                "Inconsistent format or style",
                "Prompting + structured output; then fine-tuning",
              ],
              [
                "Narrow high-volume task too costly on a big model",
                "Fine-tune (or distill into) a small model",
              ],
              [
                "Data must stay on-prem",
                "Self-hosted open-weight model (+ RAG)",
              ],
              [
                "New skill the base model can't do at all",
                "Usually not solvable by light fine-tuning; reconsider",
              ],
            ],
          },
          {
            type: "flow",
            title: "Fine-tuning project",
            steps: [
              "Baseline evals (prompted model)",
              "Collect + clean examples",
              { label: "LoRA / QLoRA SFT", sub: "train/val split" },
              { label: "Evaluate vs baseline", hl: true },
              "Serve (vLLM / managed)",
              "Monitor + retrain",
            ],
          },
        ],
        concepts: [
          [
            "LoRA",
            "Train low-rank adapter matrices added to frozen weights; small files, cheap to train, swappable.",
          ],
          [
            "QLoRA",
            "LoRA on a 4-bit quantized base model; fits bigger models on smaller GPUs.",
          ],
          [
            "Distillation",
            "Train a small model on a large model's outputs for a specific task.",
          ],
          [
            "Catastrophic forgetting",
            "Fine-tuning can degrade general abilities; evaluate broadly.",
          ],
          [
            "Continuous batching",
            "Server adds and removes requests from the batch each step; high GPU utilization.",
          ],
          [
            "Managed fine-tuning",
            "Providers and clouds (OpenAI, Bedrock, Vertex, Azure) offer fine-tuning without running GPUs.",
          ],
        ],
      },
      realWorld: [
        "**Classification and extraction** distilled into small models to cut cost at millions of calls per day.",
        "**On-prem deployments** in healthcare, defense and some banks run open-weight models with vLLM on Kubernetes GPU nodes.",
        "**Style tuning** for brand voice in content generation.",
      ],
      learn: {
        core: [
          "When to fine-tune vs RAG vs prompt",
          "LoRA/QLoRA concepts",
          "Dataset preparation and evaluation",
          "Managed fine-tuning APIs",
        ],
        senior: [
          "Running a LoRA SFT job end to end",
          "vLLM serving and throughput math",
          "Quantization trade-offs",
          "Total cost: GPUs + ops vs API",
          "PyTorch and Hugging Face basics",
        ],
        tools: [
          "Hugging Face Transformers / PEFT / TRL",
          "Unsloth",
          "Axolotl",
          "vLLM",
          "SGLang",
          "Ollama",
          "PyTorch",
        ],
        skip: [
          "Pre-training from scratch",
          "Writing CUDA kernels (unless the role is inference optimization)",
        ],
      },
      build:
        "Fine-tune a small open model with LoRA on a classification or extraction task from your project, compare it with a prompted frontier model on your eval set (quality, latency, cost), and serve it with vLLM.",
      practice: [
        "Run a QLoRA tutorial on a free or cheap GPU (Colab, cloud spot instance).",
        "Prepare 500 examples from your own task; train and evaluate against the base model.",
        "Serve with vLLM; measure tokens/s and TTFT under concurrent load.",
        "Compute cost per million tokens on your GPU vs API pricing at your volume.",
      ],
      done: "You can argue for or against fine-tuning on a given problem with numbers.",
      interview: [
        {
          type: "concept",
          q: "RAG or fine-tuning for adding company knowledge?",
          a: [
            "RAG. Knowledge changes, needs citations and permission filtering, and fine-tuning bakes facts in poorly (hallucinates details, can't be updated or deleted easily). Fine-tune for behavior and format, or to make a small model do a narrow task well.",
          ],
        },
        {
          type: "concept",
          q: "What is LoRA and why is it popular?",
          a: [
            "It freezes the base model and trains small low-rank matrices added to some layers. Far less memory and compute than full fine-tuning, adapters are small files you can swap per task, and quality is close to full fine-tuning for many tasks.",
          ],
        },
        {
          type: "design",
          q: "When does self-hosting an open-weight model make financial sense?",
          a: [
            "At high, steady volume where GPU utilization stays high, when a smaller tuned model meets quality, or when data rules require it. Include GPU cost, ops engineers, redundancy, and upgrades; compare against API cost per million tokens at your real volume and quality.",
          ],
        },
      ],
      related: ["u8", "t7", "t40"],
    },
    {
      id: "u12",
      kind: "lesson",
      title: "Multimodal & voice pipelines",
      priority: "spec",
      time: "1–2 days",
      demand: {
        level: "Niche",
        stat: "Role-specific; Speechify was the largest single hirer in the dataset (2.5% of postings)",
        src: "fg",
      },
      tags: [
        "multimodal",
        "voice",
        "speech",
        "vision",
        "realtime",
        "stt",
        "tts",
      ],
      summary:
        "Images, scanned documents, audio and real-time voice: what changes in architecture and latency.",
      overview: [
        "Multimodal models accept images (and sometimes audio or video) alongside text. Voice agents chain speech-to-text, an LLM and text-to-speech, or use speech-to-speech models, under tight latency budgets.",
      ],
      why: [
        "Document-heavy industries need vision for scans, forms, charts and photos.",
        "Voice agents for call centers are a growing category with distinct engineering challenges.",
      ],
      expect: {
        mid: "Uses vision models for document understanding; knows the voice pipeline stages.",
        senior:
          "Designs a voice agent within a ~1 s response budget, handles interruptions, and evaluates multimodal extraction.",
      },
      how: {
        diagrams: [
          {
            type: "flow",
            title: "Voice agent pipeline",
            steps: [
              { label: "Audio stream", sub: "WebRTC / phone" },
              { label: "VAD + streaming STT", sub: "partial transcripts" },
              { label: "LLM", sub: "streamed, short replies", hl: true },
              { label: "Streaming TTS" },
              { label: "Barge-in handling", sub: "stop TTS when user speaks" },
            ],
            note: "Target total turn latency is roughly under a second for natural conversation; every stage must stream.",
          },
        ],
        concepts: [
          [
            "VAD",
            "Voice activity detection decides when the user stopped talking.",
          ],
          ["Barge-in", "User interrupts; stop speaking and cancel generation."],
          [
            "Speech-to-speech",
            "Realtime models skip text in the middle; lower latency, less control.",
          ],
          [
            "Vision for documents",
            "Send page images for layout-heavy pages; combine with OCR text for accuracy.",
          ],
        ],
      },
      realWorld: [
        "**Call-center voice agents** for scheduling, order status and triage.",
        "**Claims and KYC** pipelines read photos of IDs and damaged goods.",
      ],
      learn: {
        core: [
          "Vision input for documents",
          "STT/LLM/TTS chain",
          "Latency budget per stage",
        ],
        senior: [
          "Real-time streaming architecture (WebRTC)",
          "Interruptions and turn-taking",
          "Multimodal evaluation",
        ],
        tools: [
          "OpenAI Realtime / Gemini Live",
          "Deepgram / Whisper",
          "ElevenLabs / provider TTS",
          "LiveKit / Pipecat",
          "Vision-capable LLMs",
        ],
      },
      practice: [
        "Extract fields from 20 scanned forms using page images vs OCR text; compare accuracy.",
        "Build a voice demo with Pipecat or LiveKit Agents; measure each stage's latency.",
      ],
      done: "You can draw a voice agent pipeline with a latency number at each stage.",
      interview: [
        {
          type: "design",
          q: "How do you get a voice agent's response time under one second?",
          a: [
            "Stream everything: streaming STT with fast end-of-speech detection, start the LLM on the final transcript immediately, short first sentences, streaming TTS that starts on the first phrase, co-located services, and a fast model. Handle barge-in by cancelling TTS and generation.",
          ],
        },
      ],
      related: ["t5", "t17", "sd3"],
    },
    {
      id: "u10",
      kind: "lesson",
      title: "Coding agents, browser agents & sandboxes",
      priority: "spec",
      time: "1–2 days",
      demand: {
        level: "Growing",
        stat: "Claude Code, Cursor and Copilot appear in 6.7–8.3% of AI-support postings",
        src: "fg",
      },
      tags: [
        "coding agents",
        "computer use",
        "browser agents",
        "sandbox",
        "e2b",
        "microvm",
      ],
      summary:
        "Agents that write and run code or operate browsers, and the isolation they require.",
      overview: [
        "Coding agents edit repositories, run tests and open pull requests. Browser and computer-use agents click, type and read screens. Both execute actions with real effects, so they run in **sandboxes**: isolated containers or microVMs with limited filesystem, network and credentials.",
        "Separately, employers increasingly expect engineers to *use* AI coding tools well. That's a productivity skill, not a design topic, but it shows up in postings and in coding rounds that allow AI assistants.",
      ],
      why: [
        "Code execution is the highest-risk tool an agent can have.",
        "Web pages are untrusted input; browser agents are prime injection targets.",
      ],
      expect: {
        mid: "Runs agent-generated code in a container sandbox.",
        senior:
          "Designs sandbox isolation, secret handling, network egress policy, review gates and test-driven feedback loops.",
      },
      how: {
        diagrams: [
          {
            type: "flow",
            title: "Sandboxed code execution",
            steps: [
              "Agent writes code",
              {
                label: "Sandbox (microVM / gVisor)",
                sub: "no secrets, limited CPU/mem/time",
                hl: true,
              },
              { label: "Egress allowlist", sub: "package mirror only" },
              "Run tests",
              "Results back to agent",
              { label: "Diff + human review", sub: "before merge" },
            ],
          },
        ],
        concepts: [
          [
            "Isolation levels",
            "Plain container < gVisor/Kata < Firecracker microVM. Pick by risk.",
          ],
          [
            "Ephemeral environments",
            "Fresh sandbox per task; destroy afterwards.",
          ],
          [
            "Tests as feedback",
            "Agents improve when they can run tests and read failures.",
          ],
          [
            "Browser agents",
            "Use accessibility tree/DOM when possible; domain allowlists; confirm irreversible actions.",
          ],
        ],
      },
      realWorld: [
        "**CI bots** fix failing tests and open PRs; humans review.",
        "**Data-analysis agents** run Python in sandboxes to produce charts.",
        "**Back-office automation** of legacy web apps with browser agents, with human confirmation for submissions.",
      ],
      learn: {
        core: [
          "Why sandboxes; container basics",
          "Resource and time limits",
          "No secrets in the sandbox",
        ],
        senior: [
          "Isolation technologies and trade-offs",
          "Egress control",
          "Review and approval gates",
          "Injection risks from web content",
        ],
        tools: [
          "E2B",
          "Modal",
          "Daytona",
          "Firecracker",
          "gVisor",
          "Playwright",
          "Claude Agent SDK / Codex / OpenHands",
        ],
      },
      practice: [
        "Give an agent a Python-execution tool backed by a sandbox service; try escaping it (network, filesystem).",
        "Build a small agent that fixes a failing unit test in a toy repo and opens a diff for review.",
      ],
      done: "You can explain what your sandbox prevents and what it doesn't.",
      interview: [
        {
          type: "design",
          q: "Design a code-execution tool for a data-analysis agent used by 500 analysts.",
          a: [
            "Per-session ephemeral sandboxes (microVM or gVisor) from a pool; CPU, memory and time limits; no credentials inside; data mounted read-only or fetched via a scoped proxy; egress only to a package mirror; outputs scanned before returning; per-user quotas; audit of executed code.",
          ],
        },
      ],
      related: ["u3", "t34", "t24"],
    },
  ],
});
