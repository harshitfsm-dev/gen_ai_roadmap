/* Content model for the AI Engineer Roadmap.

   window.ROADMAP.tracks  = main sidebar entries (high-level topics)
   track.topics           = secondary sidebar entries (subtopics)

   Topic kinds
   - "lesson"  : tabbed learning page (overview, how, real-world, learn, hands-on, interview)
   - "project" : tabbed real-world project brief
   - "page"    : free-form blocks (market data, plans, checklists)

   IDs are localStorage keys for progress. Never rename an existing id.
   Ids t1..t43 / u1..u12 / ck1..ck39 are kept from the v1 roadmap so old progress carries over.

   Inline markup inside any text: **bold**, `code`, [[topicId]] or [[topicId|label]] for links. */

window.ROADMAP = {
  tracks: [],

  priorities: {
    must: {
      label: "Must-have",
      short: "Must",
      desc: "Screened for in most intermediate and senior AI-engineer loops. Missing it usually ends the process.",
    },
    nice: {
      label: "Nice-to-have",
      short: "Plus",
      desc: "A strong plus that separates candidates, and often expected at senior level. Learn after the must-haves.",
    },
    spec: {
      label: "Specialized",
      short: "Spec",
      desc: "Needed only for specific roles or domains. Learn it when a target posting asks for it.",
    },
  },

  // Demand levels shown on each lesson. "stat" text cites the source where a number exists.
  demandLevels: ["Very high", "High", "Medium", "Growing", "Niche"],

  sources: {
    fg: {
      title: "AI Engineering Field Guide: skills analysis of 9,760 'AI Engineer' postings (builtin.com, Feb–Nov 2026)",
      url: "https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/main/role/02-skills.md",
    },
    fgResp: {
      title: "AI Engineering Field Guide: 69,498 responsibilities, Feb vs Nov 2026 shifts",
      url: "https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/main/role/03-responsibilities.md",
    },
    fgUse: {
      title: "AI Engineering Field Guide: 43,822 real use cases from postings",
      url: "https://github.com/alexeygrigorev/ai-engineering-field-guide/blob/main/role/04-use-cases.md",
    },
    p390: {
      title: "AI Engineer Roadmap 2026: what 390 job postings require (July 2026)",
      url: "https://dev.to/ali_82f3409ed625e8ba8515b/ai-engineer-roadmap-2026-what-390-job-postings-actually-require-3jdo",
    },
    metana: {
      title: "Metana: summary of InterviewStack (3,449 listings, May 2026) and KDnuggets-reported findings",
      url: "https://metana.io/blog/ai-skills-to-learn",
    },
    loop: {
      title: "techinterview.coach: AI engineer interview rounds (Nov 2026)",
      url: "https://techinterview.coach/blog/ai-engineer-interview",
    },
    adasci: {
      title: "ADaSci: AI skills employers asked for in 2026 (Dice, Indeed Hiring Lab data)",
      url: "https://adasci.org/blog/ai-skills-employers-asked-for-2026-how-to-learn-them",
    },
    owasp: {
      title: "OWASP Top 10 for LLM Applications (2025)",
      url: "https://genai.owasp.org/llm-top-10/",
    },
    mcp: {
      title: "Model Context Protocol specification",
      url: "https://modelcontextprotocol.io/specification",
    },
    a2a: {
      title: "Agent2Agent (A2A) protocol",
      url: "https://a2a-protocol.org/",
    },
    langgraph: {
      title: "LangGraph documentation",
      url: "https://docs.langchain.com/oss/python/langgraph/overview",
    },
  },
};

/* Helper used by every data file. */
window.addTrack = function (track) {
  window.ROADMAP.tracks.push(track);
};
