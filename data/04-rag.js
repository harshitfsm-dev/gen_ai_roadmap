addTrack({
  id: "rag",
  group: "Core skills",
  icon: "📚",
  title: "RAG & Retrieval",
  blurb:
    "Connecting models to company data. RAG is in 40.1% of all postings and 55.2% of AI-first roles. Learn it deeply, especially debugging.",
  topics: [
    {
      id: "t8",
      kind: "lesson",
      title: "RAG architecture end to end",
      priority: "must",
      time: "2–3 days",
      demand: {
        level: "Very high",
        stat: "RAG in 40.1% of postings (55.2% of AI-first)",
        src: "fg",
      },
      tags: ["rag", "retrieval", "architecture", "citations", "grounding"],
      summary:
        "Retrieve the right evidence, give it to the model, and get an answer grounded in that evidence with citations.",
      overview: [
        "Retrieval-Augmented Generation (RAG) answers questions using your own data. At query time the system searches a document index, puts the most relevant passages into the prompt, and asks the model to answer from those passages only.",
        "RAG has two pipelines. **Indexing** (offline) turns documents into searchable chunks. **Query** (online) turns a question into an answer. Each stage can fail separately, which is why you design and test them separately.",
      ],
      analogy:
        "An open-book exam. The model is a smart student who hasn't read your company's documents; RAG hands it the right pages before it answers.",
      why: [
        "Models don't know your private or recent data. Retraining them for that is slow and expensive; retrieval is fast and updatable.",
        "Citations let users and auditors check answers, which matters in legal, finance and healthcare.",
        "Access control lives in retrieval: users only see answers built from documents they're allowed to read.",
      ],
      expect: {
        mid: "Builds an indexing and query pipeline with a framework, returns cited answers, and filters by metadata.",
        senior:
          "Treats each stage as independently testable, chooses components with measured evidence, handles permissions, freshness and deletion, and can explain the cost and latency of each stage.",
      },
      how: {
        text: [
          "Indexing: load documents → parse to clean text with structure → split into chunks → attach metadata (source, section, date, permissions) → embed → store in a vector (and often keyword) index.",
          "Query: optionally rewrite the question → retrieve candidates (vector, keyword or both) with metadata filters → rerank → select and order the top passages within a token budget → generate an answer that cites passage ids → optionally verify that claims are supported.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Indexing pipeline (offline)",
            steps: [
              "Sources (SharePoint, Confluence, S3, DB)",
              { label: "Parse", sub: "PDF, HTML, tables" },
              { label: "Chunk", sub: "structure-aware" },
              { label: "Metadata", sub: "source, date, ACL" },
              { label: "Embed", sub: "batch" },
              { label: "Index", sub: "vector + keyword", hl: true },
            ],
          },
          {
            type: "flow",
            title: "Query pipeline (online)",
            steps: [
              "Question",
              { label: "Rewrite", sub: "optional" },
              { label: "Retrieve", sub: "hybrid + ACL filter" },
              { label: "Rerank", sub: "top 50 → top 8" },
              { label: "Build context", sub: "budget + order" },
              { label: "Generate", sub: "cite sources", hl: true },
              { label: "Verify / eval", sub: "faithfulness" },
            ],
          },
        ],
        concepts: [
          [
            "Grounding",
            "The answer is supported by the retrieved passages. Measured as faithfulness (see [[e1]]).",
          ],
          [
            "Recall vs precision",
            "Recall: did we retrieve the needed passage at all? Precision: how much of the context is relevant? Missing evidence can't be fixed downstream.",
          ],
          [
            "Top-k",
            "How many passages go to the model. More raises recall and cost, and can add noise.",
          ],
          [
            "Freshness",
            "Re-index changed documents incrementally; remove deleted ones, including their vectors.",
          ],
          [
            "Abstention",
            "The system says 'I don't know' when evidence is missing instead of guessing.",
          ],
        ],
      },
      realWorld: [
        "**Internal knowledge assistants** over policies, wikis and tickets are the most common enterprise GenAI project.",
        "**Customer support** answers from product docs with links to sources, handing off to humans when evidence is weak.",
        "**Legal and compliance** search across contracts and regulations where every claim must cite a clause.",
      ],
      learn: {
        core: [
          "Both pipelines and every stage's job",
          "A working pipeline with LangChain or LlamaIndex, then without a framework",
          "Metadata filters and citations",
          "Basic retrieval metrics: recall@k, MRR",
          "Prompting for grounded answers and abstention",
        ],
        senior: [
          "Testing each stage independently with its own dataset",
          "Permission-aware retrieval and tenant isolation",
          "Incremental indexing, deletes and re-embedding",
          "Latency and cost breakdown per stage",
          "When long context or a SQL/API tool beats RAG",
        ],
        tools: [
          "LangChain",
          "LlamaIndex",
          "pgvector / Qdrant / Pinecone / Weaviate / OpenSearch",
          "Cohere / Voyage / OpenAI embeddings",
          "RAGAS",
        ],
      },
      build:
        "A cited Q&A service over 300+ real documents (your company's public docs, or a public dataset such as a government policy site), with metadata filters and an 'I don't know' path.",
      practice: [
        "Build the simplest pipeline with a framework in under 100 lines.",
        "Rebuild it without the framework so you understand each step.",
        "Write 40 questions with known source passages; compute recall@5 and recall@20.",
        "Add a 'not in documents' rule and 10 unanswerable questions; measure how often the system correctly abstains.",
        "Log per-stage latency for 100 queries.",
      ],
      done: "You can draw both pipelines from memory and name a metric for each stage.",
      interview: [
        {
          type: "concept",
          q: "Walk me through a RAG system end to end.",
          a: [
            "Two pipelines. Indexing: parse, chunk with structure, add metadata and permissions, embed, index (vector plus keyword). Query: rewrite if needed, hybrid retrieve with filters, rerank, assemble context within a budget, generate with citations, verify or evaluate. Then name how you test each stage.",
          ],
        },
        {
          type: "concept",
          q: "RAG or fine-tuning for a company knowledge assistant?",
          a: [
            "RAG: knowledge changes, needs citations and needs per-user access control. Fine-tuning bakes knowledge into weights where it is stale, hard to delete and can't be permission-filtered. Fine-tuning can complement RAG for tone or format.",
          ],
        },
        {
          type: "design",
          q: "Design RAG over 2 million documents with per-user permissions.",
          a: [
            "Ingest via connectors with change detection; parse and chunk by structure; store ACL groups as metadata; hybrid index that supports filtered search (or partition by tenant). At query time, resolve the user's groups from the identity provider, filter during retrieval, rerank, and cite. Handle permission changes by updating metadata, not re-embedding. Monitor recall with a golden set and log retrievals for audit. See [[sd1]].",
          ],
        },
        {
          type: "scenario",
          q: "Users say answers are 'outdated'. Where do you look?",
          a: [
            "Indexing freshness: are changed documents re-indexed and deleted ones removed? Are multiple versions indexed with no date metadata? Is ranking ignoring recency? Fixes: incremental sync, version metadata with only the latest active, recency boosting for time-sensitive content.",
          ],
        },
      ],
      related: ["t9", "t11", "t13", "e1", "p1"],
    },
    {
      id: "t9",
      kind: "lesson",
      title: "Document ingestion & chunking",
      priority: "must",
      time: "2 days",
      demand: {
        level: "High",
        stat: "Data & pipelines duties rose from 19.7% to 29.7% of postings",
        src: "fgResp",
      },
      tags: [
        "chunking",
        "parsing",
        "pdf",
        "tables",
        "metadata",
        "contextual retrieval",
      ],
      summary:
        "Most RAG quality problems start here: bad parsing and bad chunks can't be fixed by a better model.",
      overview: [
        "Ingestion turns messy files (PDFs, slides, HTML, spreadsheets, scans) into clean text with structure. Chunking splits that text into passages small enough to retrieve precisely but large enough to make sense on their own.",
        "A chunk is what the retriever finds and what the model reads. If a table is split from its header, or a clause from its section title, retrieval and answers both suffer.",
      ],
      why: [
        "Garbage in, garbage out: scanned PDFs without OCR, broken tables and duplicated headers silently poison retrieval.",
        "Chunk size is a trade-off between precision (small) and context (large). The right setting depends on your documents and questions.",
        "Metadata attached at chunking time (source, section, date, permissions) powers filters, citations and access control.",
      ],
      expect: {
        mid: "Parses common formats, chunks with overlap, attaches metadata, and inspects chunks by eye.",
        senior:
          "Picks chunking per document type with evidence from retrieval evals, handles tables and layouts, and runs ingestion as a reliable incremental pipeline.",
      },
      how: {
        text: [
          "Start by looking at your parsed text. Many problems are visible: headers repeated on every page, tables flattened into word soup, two-column layouts interleaved. Use a layout-aware parser for complex PDFs and OCR for scans.",
          "Then chunk along structure where possible: headings, sections, list items, table rows. Fixed-size chunks (for example 300–800 tokens with 10–20% overlap) are a reasonable baseline. Prepending the document title and section path to each chunk often helps retrieval a lot. Anthropic's 'contextual retrieval' generalizes this by having a model write a short context line for each chunk; they reported large drops in failed retrievals, especially combined with BM25 and reranking.",
        ],
        diagrams: [
          {
            type: "table",
            title: "Chunking strategies",
            head: ["Strategy", "How it works", "Use when"],
            rows: [
              [
                "Fixed size + overlap",
                "Split every N tokens, overlap M",
                "Baseline; uniform prose",
              ],
              [
                "Recursive",
                "Split on paragraphs, then sentences, then words until under N",
                "General default in most frameworks",
              ],
              [
                "Structure-aware",
                "Split on headings, sections, slides, table rows",
                "Manuals, policies, contracts, HTML/Markdown",
              ],
              [
                "Semantic",
                "Split where embedding similarity between sentences drops",
                "Long unstructured text; check it beats recursive",
              ],
              [
                "Parent–child",
                "Retrieve small chunks, send their larger parent section to the model",
                "Need precision in search and context in answers",
              ],
              [
                "Contextual",
                "Prepend a generated summary of where the chunk sits in the document",
                "Chunks that are ambiguous alone ('the fee is 2%')",
              ],
            ],
          },
          {
            type: "flow",
            title: "Incremental ingestion",
            steps: [
              "Change detected (webhook / crawl)",
              "Hash content",
              { label: "Unchanged?", sub: "skip" },
              "Parse + chunk",
              "Embed new chunks",
              { label: "Upsert + delete stale", hl: true },
              "Update metadata / ACL",
            ],
          },
        ],
        concepts: [
          [
            "Chunk overlap",
            "Repeats some text across neighbors so a fact split at a boundary still appears whole in one chunk.",
          ],
          [
            "Tables",
            "Keep each table with its caption and header; consider one row per chunk with headers repeated, or a text summary plus the table.",
          ],
          [
            "Deduplication",
            "Near-duplicate documents (versions, copies) crowd out other results. Hash and dedupe.",
          ],
          [
            "Metadata",
            "Source URL, title, section path, page, date, version, owner, ACL groups, language.",
          ],
          [
            "Idempotent ingestion",
            "Re-running the job produces the same index; chunk ids derive from document id + position + content hash.",
          ],
        ],
      },
      realWorld: [
        "**Insurance and banking** teams spend more time on PDF parsing (forms, tables, scans) than on prompts.",
        "**Policy assistants** chunk by section and prefix every chunk with 'Travel Policy > 4.2 Meals > International'.",
        "**Connectors** to SharePoint, Confluence, Google Drive and Jira carry permissions into chunk metadata.",
      ],
      learn: {
        core: [
          "Parsers for PDF, HTML, DOCX, PPTX; OCR for scans",
          "Recursive and structure-aware chunking; size and overlap",
          "Metadata design for filters and citations",
          "Inspecting chunks manually before indexing",
        ],
        senior: [
          "Choosing chunking per document type with retrieval evals",
          "Tables, figures and multi-column layouts",
          "Parent–child and contextual chunking",
          "Incremental, idempotent ingestion with deletes",
          "Cost of re-indexing and how to avoid it",
        ],
        tools: [
          "Unstructured",
          "Docling",
          "PyMuPDF",
          "LlamaParse",
          "Azure Document Intelligence / AWS Textract",
          "LangChain text splitters",
        ],
      },
      build:
        "An ingestion job for 3 document types (PDF manual, HTML pages, a spreadsheet) that chunks each type differently, stores metadata and content hashes, and skips unchanged files on re-run.",
      practice: [
        "Parse 10 real PDFs with two parsers; diff the output and note the failures.",
        "Index the same corpus with chunk sizes 256, 512 and 1024 tokens; compare recall@5 on your question set.",
        "Add 'title > section' prefixes to chunks and measure recall again.",
        "Implement parent–child retrieval and compare answer quality on 20 questions.",
        "Re-run ingestion after editing one document; confirm only its chunks change.",
      ],
      done: "You can show a recall table that justifies your chunking choice.",
      interview: [
        {
          type: "concept",
          q: "How do you choose chunk size?",
          a: [
            "Start with a baseline (for example ~500 tokens, 10–20% overlap, structure-aware splits), then measure retrieval recall and answer quality on a labeled question set for a few sizes. Smaller chunks give precise matches but lose context; larger ones carry context but dilute the embedding and cost more tokens. Parent–child retrieval gets some of both.",
          ],
        },
        {
          type: "scenario",
          q: "Questions about numbers in tables are answered wrong. What do you check?",
          a: [
            "Look at the parsed text of those tables: are rows and columns preserved? Is the header attached? Fix with a layout-aware parser, table-specific chunking (row per chunk with headers, or Markdown tables kept whole), and add table questions to the eval set. For heavy numeric questions, a SQL tool over extracted tables may beat RAG.",
          ],
        },
        {
          type: "design",
          q: "Design ingestion for 50,000 documents that change daily, with permissions.",
          a: [
            "Connectors with change feeds or periodic crawls; content hashing to skip unchanged docs; a queue of parse-chunk-embed jobs with retries; deterministic chunk ids for upserts; delete stale chunks; ACLs synced as metadata (permission changes update metadata without re-embedding); metrics on lag, failures and parse quality.",
          ],
        },
      ],
      related: ["t8", "t10", "t11", "p2"],
    },
    {
      id: "t10",
      kind: "lesson",
      title: "Embeddings",
      priority: "must",
      time: "1–2 days",
      demand: {
        level: "Medium",
        stat: "Embeddings in 16.3% of postings (23.2% of AI-first)",
        src: "fg",
      },
      tags: ["embeddings", "cosine", "similarity", "mteb", "dimensions"],
      summary:
        "Turning text into vectors so 'similar meaning' becomes 'nearby in space'.",
      overview: [
        "An embedding model maps a piece of text to a fixed-length vector (for example 768 or 1,536 numbers). Texts with similar meaning land close together, so search becomes 'find the nearest vectors to the question's vector'.",
        "Embeddings capture meaning well but miss exact matches: product codes, names, error numbers. That is why production systems pair them with keyword search (see [[t11]]).",
      ],
      why: [
        "Embedding choice sets the ceiling for vector retrieval quality.",
        "Changing the embedding model means re-embedding everything. It is a migration, so choose deliberately.",
        "Dimension size drives storage and search cost at scale.",
      ],
      expect: {
        mid: "Explains embeddings and cosine similarity, and uses an embedding API correctly for queries and documents.",
        senior:
          "Benchmarks models on their own data, plans re-embedding migrations, considers multilingual and domain needs, and trades dimensions against cost.",
      },
      how: {
        text: [
          "Similarity is usually cosine similarity: the angle between vectors. If vectors are normalized to length 1, cosine similarity equals the dot product, which is faster. Euclidean distance gives the same ranking on normalized vectors.",
          "Some models expect different prefixes or modes for queries and documents (asymmetric search). Using the wrong one quietly lowers quality.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Search with embeddings",
            steps: [
              { label: "Question", sub: "'reset 2FA'" },
              { label: "Embed (query mode)", sub: "→ [0.12, -0.4, …]" },
              {
                label: "Nearest neighbors",
                sub: "cosine similarity",
                hl: true,
              },
              { label: "Chunks", sub: "'How to recover two-factor…'" },
            ],
            note: "'reset 2FA' and 'recover two-factor authentication' share almost no words but end up close in vector space.",
          },
        ],
        concepts: [
          [
            "Dense vs sparse",
            "Dense: every dimension used, captures meaning. Sparse (BM25, SPLADE): mostly zeros, captures exact terms.",
          ],
          [
            "Dimensions",
            "More dimensions can capture more nuance but cost more storage and compute. Some models (Matryoshka-trained) can be truncated with small quality loss.",
          ],
          [
            "Model versioning",
            "Store the model name/version with each vector. Never mix vectors from different models in one index.",
          ],
          [
            "Domain fit",
            "General models can struggle with legal, medical or code text. Benchmark on your data; consider domain or fine-tuned embeddings.",
          ],
          [
            "Multilingual",
            "Multilingual models put translations near each other, enabling cross-language search.",
          ],
        ],
      },
      realWorld: [
        "**Semantic search** in support portals finds articles even when customers use different words.",
        "**Deduplication and clustering** of tickets or feedback using embedding similarity.",
        "**Migrations**: moving to a better embedding model requires a dual index, a backfill job and a switch-over, often taking days for large corpora.",
      ],
      learn: {
        core: [
          "What embeddings represent",
          "Cosine, dot product, normalization",
          "Query vs document modes",
          "Batch embedding and rate limits",
          "Storing model version with vectors",
        ],
        senior: [
          "Benchmarking on your own data (recall@k)",
          "Dimension vs cost trade-offs, quantization of vectors",
          "Re-embedding migration plan",
          "Multilingual and domain-specific choices",
          "Fine-tuning embeddings (when retrieval is the bottleneck)",
        ],
        tools: [
          "OpenAI text-embedding-3",
          "Cohere Embed",
          "Voyage",
          "BGE-M3 / E5 (open)",
          "sentence-transformers",
          "MTEB leaderboard",
        ],
      },
      build:
        "Benchmark three embedding models (one open-source) on your 40-question set: recall@5, recall@20, cost per million tokens, and index size.",
      practice: [
        "Embed 20 sentences and print a similarity matrix; check that paraphrases score high.",
        "Find 5 queries where embeddings fail (codes, names) and keep them for the hybrid-search lesson.",
        "Compare normalized dot product vs cosine; confirm identical rankings.",
        "Write a re-embedding migration plan for a 10M-chunk index.",
      ],
      done: "You can explain why you picked your embedding model with a benchmark table.",
      interview: [
        {
          type: "concept",
          q: "Why do embeddings miss exact identifiers like 'ERR-4031'?",
          a: [
            "Embeddings encode meaning; rare tokens and codes have weak, generic representations, so nearby vectors are about similar topics, not the exact string. Keyword search (BM25) matches exact terms, which is why hybrid retrieval is standard.",
          ],
        },
        {
          type: "scenario",
          q: "You want to switch embedding models. How do you do it safely?",
          a: [
            "Benchmark the new model on the golden set first. Then create a new index, backfill embeddings in batches while dual-writing new documents to both, run evals on both, shift traffic gradually, and remove the old index after a rollback window. Store model version per vector.",
          ],
        },
        {
          type: "concept",
          q: "Cosine similarity vs dot product vs Euclidean distance?",
          a: [
            "Cosine measures angle, ignoring length. Dot product includes length. On normalized vectors all three produce the same ranking, and dot product is cheapest. Use what the model was trained for; most text models assume cosine.",
          ],
        },
      ],
      related: ["t14", "t11", "t37"],
    },
    {
      id: "t14",
      kind: "lesson",
      title: "Vector databases & indexing",
      priority: "must",
      time: "1–2 days",
      demand: {
        level: "High",
        stat: "Vector databases in 22.6% of postings; Pinecone 6.9%, Weaviate 4.7%",
        src: "fg",
      },
      tags: [
        "vector database",
        "hnsw",
        "ivf",
        "ann",
        "qdrant",
        "pinecone",
        "filtering",
      ],
      summary:
        "How vector stores search millions of vectors in milliseconds, and how to choose and operate one.",
      overview: [
        "A vector database stores embeddings with metadata and answers 'give me the k nearest vectors to this one, matching these filters'. Exact search compares against every vector and is too slow at scale, so stores use approximate nearest neighbor (ANN) indexes that trade a little recall for a large speed gain.",
        "Options range from extensions of databases you already run (pgvector, OpenSearch, Elasticsearch, MongoDB Atlas) to dedicated stores (Qdrant, Pinecone, Weaviate, Milvus).",
      ],
      why: [
        "Index choice and parameters set your latency, recall and memory cost.",
        "Filtering (tenant, permissions, date) interacts with ANN search in ways that can silently drop results.",
        "Operational concerns (backups, scaling, multi-tenancy, deletes) decide the total cost more than benchmark speed.",
      ],
      expect: {
        mid: "Uses a vector store with metadata filters and upserts/deletes; knows what HNSW is.",
        senior:
          "Explains HNSW vs IVF trade-offs, tunes for recall vs latency, designs multi-tenant layouts, and makes a reasoned build-vs-buy choice.",
      },
      how: {
        text: [
          "**HNSW** builds a layered graph: each vector links to its neighbors; search starts at the top sparse layer and greedily walks closer, dropping to denser layers. It is fast with high recall, but uses a lot of memory and is slower to build. **IVF** clusters vectors and only searches the closest clusters; it uses less memory and needs training on your data. **Product quantization** compresses vectors to save memory at some recall cost.",
          "Filters can be applied before search (exact but maybe slow), after search (fast but may return fewer than k), or inside the index traversal (filtered HNSW, the best when the store supports it).",
        ],
        diagrams: [
          {
            type: "table",
            title: "Index types",
            head: ["Index", "Speed", "Recall", "Memory", "Knobs"],
            rows: [
              [
                "Flat (exact)",
                "Slow at scale",
                "100%",
                "Raw size",
                "None; fine under ~100k vectors",
              ],
              [
                "HNSW",
                "Very fast",
                "High",
                "High",
                "`M`, `ef_construction`, `ef_search`",
              ],
              ["IVF", "Fast", "Medium–high", "Lower", "`nlist`, `nprobe`"],
              [
                "IVF + PQ",
                "Fast",
                "Lower",
                "Very low",
                "Code size; for very large indexes",
              ],
            ],
          },
          {
            type: "table",
            title: "Choosing a store",
            head: ["Option", "Strengths", "Trade-offs"],
            rows: [
              [
                "pgvector",
                "One DB, transactions, SQL filters, RLS",
                "Shares resources with OLTP; tuning needed at large scale",
              ],
              [
                "OpenSearch / Elasticsearch",
                "Mature keyword + vector hybrid, existing ops",
                "Heavier cluster ops",
              ],
              [
                "Qdrant / Weaviate / Milvus",
                "Fast filtered search, hybrid, open source or managed",
                "Another system to run and secure",
              ],
              [
                "Pinecone (managed)",
                "No ops, serverless scaling",
                "Vendor lock-in, data leaves your DB, cost at scale",
              ],
            ],
          },
        ],
        concepts: [
          [
            "Recall@k of the index",
            "Compare ANN results to exact search on a sample. Track it when tuning.",
          ],
          [
            "Upserts and deletes",
            "Deletes in HNSW are often soft; compaction or rebuilds reclaim space.",
          ],
          [
            "Namespaces / collections",
            "Partition by tenant or data type to isolate and speed up filtering.",
          ],
          [
            "Hybrid support",
            "Some stores combine BM25 and vector scores natively.",
          ],
        ],
      },
      realWorld: [
        "**Start with pgvector** is a common 2026 default when Postgres is already in the stack; teams move to a dedicated store when scale or filtered QPS demands it.",
        "**Per-tenant namespaces** in Pinecone or collections in Qdrant isolate large customers.",
        "**OpenSearch** is common in AWS shops that already run it for logs or search.",
      ],
      learn: {
        core: [
          "ANN vs exact search",
          "HNSW and IVF at whiteboard level",
          "Distance metrics",
          "Metadata filters, upserts, deletes",
          "One managed or open-source store hands-on",
        ],
        senior: [
          "Recall vs latency tuning with measurements",
          "Filtering strategies and their failure modes",
          "Multi-tenant layouts",
          "Capacity planning: memory per million vectors",
          "Backup, restore and re-index procedures",
        ],
        tools: [
          "pgvector",
          "Qdrant",
          "Pinecone",
          "Weaviate",
          "OpenSearch",
          "FAISS (library)",
          "Milvus",
        ],
      },
      build:
        "Load 1M vectors (synthetic or real) into pgvector and Qdrant. Measure p95 latency and recall@10 vs exact search for three `ef_search` values, with and without a selective filter.",
      practice: [
        "Estimate memory for 10M vectors × 1,536 dims × float32 (about 61 GB raw, before index overhead).",
        "Tune `ef_search` and plot recall vs latency.",
        "Run a query with a filter that matches 1% of rows; check whether you still get k results.",
        "Delete 10% of documents and confirm they no longer appear in results.",
      ],
      done: "You can defend your vector store choice with a latency/recall table and an ops plan.",
      interview: [
        {
          type: "concept",
          q: "Explain HNSW in two minutes.",
          a: [
            "A multi-layer graph where each vector connects to its nearest neighbors. Upper layers are sparse for long jumps, lower layers dense for precision. Search starts at the top, greedily moves toward the query, and descends layers. `ef_search` sets how many candidates are kept: higher is more accurate and slower. Memory-hungry but fast with high recall.",
          ],
        },
        {
          type: "scenario",
          q: "Recall dropped after you added a tenant filter. Why and what do you do?",
          a: [
            "Post-filtering: the index returned the nearest candidates overall, and most belonged to other tenants. Use filtered HNSW if supported, raise candidate counts, partition by tenant, or use iterative scans. Then verify recall with exact search on a sample.",
          ],
        },
        {
          type: "design",
          q: "pgvector or a dedicated vector DB for a 5M-chunk multi-tenant product?",
          a: [
            "5M is well within pgvector's range if Postgres has the memory and the vector load doesn't hurt transactional traffic; you gain RLS and transactions. Pick a dedicated store if you need high filtered QPS, native hybrid search, or independent scaling. Decide by benchmarking with your filters and growth projections.",
          ],
        },
      ],
      related: ["t10", "t37", "t11"],
    },
    {
      id: "t11",
      kind: "lesson",
      title: "Retrieval quality: hybrid search, query rewriting & reranking",
      priority: "must",
      time: "2–3 days",
      demand: {
        level: "High",
        stat: "Hybrid retrieval and reranking are standard senior RAG interview topics",
      },
      tags: [
        "hybrid search",
        "bm25",
        "rrf",
        "reranking",
        "cross-encoder",
        "hyde",
        "query rewriting",
      ],
      summary:
        "The techniques that move RAG from 'demo' to 'reliable': combine keyword and vector search, improve the query, and rerank.",
      overview: [
        "Vector search alone misses exact terms; keyword search alone misses paraphrases. **Hybrid search** runs both and merges the results. **Query rewriting** turns vague or conversational questions into better search queries. **Reranking** uses a stronger model to reorder the top candidates so the best passages reach the LLM.",
        "The pattern is wide then narrow: retrieve many candidates cheaply (high recall), then spend more compute picking the best few (high precision).",
      ],
      why: [
        "These are the highest-impact, lowest-risk RAG improvements, and interviewers expect you to know them.",
        "Follow-up questions in chat ('what about for contractors?') are unsearchable without rewriting.",
        "Rerankers often lift answer quality more than switching to a bigger LLM, at a fraction of the cost.",
      ],
      expect: {
        mid: "Implements hybrid search with RRF and adds a reranker.",
        senior:
          "Measures each technique's contribution, budgets the added latency, and chooses between rewrite, multi-query, HyDE and decomposition for the question types they see.",
      },
      how: {
        text: [
          "**Reciprocal Rank Fusion (RRF)** merges ranked lists without needing comparable scores: each document gets Σ 1 / (k + rank) across lists, with k around 60. Simple, and works well.",
          "A **cross-encoder reranker** reads the query and a passage together and outputs a relevance score. It is far more accurate than comparing two separate embeddings, but too slow to run over the whole corpus, so it runs over the top 30–100 candidates.",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Wide, then narrow",
            steps: [
              {
                label: "Conversational question",
                sub: "'and for contractors?'",
              },
              {
                label: "Rewrite with history",
                sub: "'Travel reimbursement policy for contractors'",
              },
              { label: "BM25 top 50", sub: "exact terms" },
              { label: "Vector top 50", sub: "meaning" },
              { label: "RRF merge", sub: "~80 unique" },
              { label: "Cross-encoder rerank", sub: "→ top 8", hl: true },
              "LLM",
            ],
          },
          {
            type: "code",
            title: "Reciprocal Rank Fusion",
            code: `def rrf(result_lists: list[list[str]], k: int = 60) -> list[str]:
    scores: dict[str, float] = {}
    for results in result_lists:
        for rank, doc_id in enumerate(results, start=1):
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    return sorted(scores, key=scores.get, reverse=True)

merged = rrf([bm25_ids, vector_ids])[:80]
top = reranker.rerank(query, [chunks[i] for i in merged], top_n=8)`,
          },
        ],
        concepts: [
          [
            "BM25",
            "Classic keyword ranking: rewards rare query terms, normalizes for document length.",
          ],
          [
            "Multi-query",
            "Generate 3–5 phrasings of the question, retrieve for each, merge. Raises recall.",
          ],
          [
            "HyDE",
            "Generate a hypothetical answer, embed it, search with it. Helps when questions and documents use very different language.",
          ],
          [
            "Query decomposition",
            "Split multi-part questions into sub-questions, retrieve for each.",
          ],
          [
            "Metadata routing",
            "Extract filters from the question ('2024', 'EU') and apply them in retrieval.",
          ],
          [
            "Bi-encoder vs cross-encoder",
            "Bi-encoder embeds separately (fast, indexable). Cross-encoder reads both together (accurate, slow).",
          ],
        ],
      },
      realWorld: [
        "**Enterprise search** stacks (OpenSearch, Elastic, Azure AI Search, Vertex AI Search) offer hybrid search and semantic reranking as built-in features.",
        "**Support bots** rewrite follow-ups using chat history before retrieving.",
        "**Hosted rerankers** (Cohere Rerank, Voyage, Jina) or open models (BGE reranker) typically add tens to a few hundred milliseconds.",
      ],
      learn: {
        core: [
          "BM25 basics",
          "Hybrid search + RRF",
          "Conversational query rewriting",
          "Cross-encoder reranking over top-N",
          "Measuring recall@k and MRR before and after",
        ],
        senior: [
          "Ablation: measure each technique's lift separately",
          "Latency budget: rerank size vs quality",
          "Multi-query, HyDE, decomposition: when each helps",
          "Metadata extraction for filters",
          "Score thresholds for abstention",
        ],
        tools: [
          "rank_bm25 / Postgres full-text / OpenSearch",
          "Cohere Rerank",
          "BGE reranker",
          "sentence-transformers CrossEncoder",
          "LangChain EnsembleRetriever",
        ],
      },
      build:
        "Add BM25, RRF, query rewriting and a reranker to your RAG service, each behind a flag. Produce an ablation table: recall@8, answer faithfulness and p95 latency for each combination.",
      practice: [
        "Use the 5 'embedding failure' queries from [[t10]]; show hybrid search fixes them.",
        "Implement RRF and compare against a weighted score sum.",
        "Add a reranker over the top 50; then try top 20 and top 100; record quality and latency.",
        "Add conversational rewriting; test 15 follow-up questions.",
      ],
      done: "You have an ablation table and can say which technique gave the most lift and what it cost.",
      interview: [
        {
          type: "concept",
          q: "Why does hybrid search beat pure vector search?",
          a: [
            "They fail differently. Vectors capture meaning but miss exact identifiers, names and rare terms; BM25 matches exact terms but misses paraphrases. Merging with RRF covers both. Show it with your recall numbers.",
          ],
        },
        {
          type: "concept",
          q: "Why rerank instead of just retrieving fewer, better results?",
          a: [
            "First-stage retrievers are optimized for speed and score query and document separately. A cross-encoder reads them together and judges relevance far more accurately, but it's too slow for the whole corpus. So retrieve wide, then rerank narrow.",
          ],
        },
        {
          type: "scenario",
          q: "Adding a reranker improved quality but p95 latency rose by 400 ms. What are your options?",
          a: [
            "Rerank fewer candidates, use a smaller or faster reranker, run rerank in parallel with other work, cache reranks for frequent queries, or skip reranking when first-stage confidence is high. Measure the quality/latency curve and pick a point that fits the product's budget.",
          ],
        },
        {
          type: "design",
          q: "Users ask multi-part questions like 'Compare our EU and US parental leave policies'. How do you retrieve for that?",
          a: [
            "Decompose into sub-queries (EU policy, US policy), extract metadata filters (region), retrieve and rerank each separately, and give the model clearly labeled evidence per part. This can be a fixed workflow step or an agentic RAG loop (see [[t28]]).",
          ],
        },
      ],
      related: ["t10", "t13", "t28", "e1"],
    },
    {
      id: "t13",
      kind: "lesson",
      title: "Debugging RAG failures",
      priority: "must",
      senior: true,
      time: "2 days",
      demand: {
        level: "Very high",
        stat: "Interview loops include debugging a broken pipeline",
        src: "loop",
      },
      tags: [
        "rag",
        "debugging",
        "failure analysis",
        "hallucination",
        "error analysis",
      ],
      summary:
        "Find which stage caused a bad answer: missing data, bad retrieval, bad context, bad prompt or the model itself.",
      overview: [
        "When a RAG answer is wrong, the cause is usually upstream of the model. Debugging means walking the pipeline backwards with the trace: was the answer in the index at all, was it retrieved, did it make it into the context, and did the model use it?",
        "This is one of the most common senior interview scenarios. Interviewers listen for a systematic method, not a list of fixes.",
      ],
      why: [
        "Calling everything 'hallucination' leads to the wrong fix (a bigger model) and wasted money.",
        "Each stage has a different fix: re-parse, re-chunk, change retrieval, trim context, edit the prompt.",
        "Error analysis on a sample of failures tells you where to invest next. It is the most valuable habit in applied AI.",
      ],
      expect: {
        mid: "Inspects retrieved chunks for a bad answer and adjusts retrieval or prompts.",
        senior:
          "Runs structured error analysis: samples failures, labels the failing stage, quantifies categories, fixes the biggest one, and re-runs evals to confirm.",
      },
      how: {
        text: [
          "Use the trace for the bad answer (see [[t31]]). Then check, in order: **Data**: is the correct information in the source and was it parsed correctly? **Retrieval**: is the right chunk in the top-k candidates? **Ranking/context**: did it survive reranking and the token budget, and where is it placed? **Generation**: given the right context, did the model answer correctly, cite it and follow instructions?",
          "Do this for 30–50 failures, tag each with the stage, and count. The biggest bucket is your next project.",
        ],
        diagrams: [
          {
            type: "flow",
            dir: "down",
            title: "Diagnosis order for a wrong answer",
            steps: [
              {
                label: "1. Is the answer in the source data?",
                sub: "No → content gap: add data or abstain",
              },
              {
                label: "2. Was it parsed and chunked correctly?",
                sub: "No → fix parser, chunking, tables",
              },
              {
                label: "3. Is the right chunk in the top 50?",
                sub: "No → retrieval: hybrid, rewrite, embeddings, filters",
              },
              {
                label: "4. Is it in the final context?",
                sub: "No → rerank, top-k, token budget, dedupe",
              },
              {
                label: "5. Given it, does the model answer right?",
                sub: "No → prompt, ordering, conflicting sources, model",
                hl: true,
              },
              {
                label: "6. Fix one thing → re-run evals",
                sub: "Did the category shrink? Any regressions?",
              },
            ],
          },
          {
            type: "table",
            title: "Symptom → likely cause",
            head: ["Symptom", "Likely cause", "First fix"],
            rows: [
              [
                "Confident wrong answer, wrong source cited",
                "Retrieval returned similar but wrong doc",
                "Hybrid search, metadata filters, rerank",
              ],
              [
                "'I don't know' though docs have it",
                "Retrieval miss or over-strict prompt",
                "Check recall; relax abstention threshold",
              ],
              [
                "Mixes two policy versions",
                "Duplicate or outdated docs indexed",
                "Version metadata, recency filter, dedupe",
              ],
              [
                "Correct chunk in context, answer still wrong",
                "Generation: lost in the middle, conflicting evidence",
                "Reorder, fewer chunks, explicit conflict rule",
              ],
              [
                "Wrong numbers from tables",
                "Parsing destroyed table structure",
                "Layout-aware parsing, table chunks",
              ],
              [
                "Good on short questions, bad on follow-ups",
                "No conversational rewrite",
                "Rewrite using chat history",
              ],
            ],
          },
        ],
        concepts: [
          [
            "Error analysis",
            "Read real failures, label root cause, count categories. Do it before adding features.",
          ],
          [
            "Oracle test",
            "Give the model the known-correct passage directly. If it still fails, the problem is generation.",
          ],
          [
            "Retrieval-only eval",
            "Measure recall@k with labeled relevant chunks, without calling the LLM. Fast and cheap.",
          ],
          [
            "Conflicting context",
            "Two sources disagree. Tell the model how to handle it (prefer newer, mention both).",
          ],
        ],
      },
      realWorld: [
        "**Weekly error review**: teams pull 50 thumbs-down conversations, label the stage, and pick the top bucket for the next sprint.",
        "**Policy bots** often fail because old PDF versions are still indexed; version metadata and filters fix it.",
        "**Trace-driven debugging** in LangSmith, Langfuse or Phoenix shows each retrieved chunk and its score for a single bad answer.",
      ],
      learn: {
        core: [
          "Reading a trace stage by stage",
          "Retrieval-only evaluation",
          "Oracle tests for generation",
          "Common symptom → cause mappings",
        ],
        senior: [
          "Structured error analysis with counts",
          "Building eval slices from failure categories",
          "Prioritizing fixes by impact",
          "Explaining a fix's before/after numbers",
        ],
        tools: [
          "LangSmith / Langfuse / Arize Phoenix traces",
          "A spreadsheet for labeling",
          "RAGAS / custom metrics",
        ],
      },
      build:
        "Collect 40 failed answers from your RAG project, label each with the failing stage, produce a bar chart of categories, fix the largest, and show before/after eval numbers.",
      practice: [
        "Break your own pipeline on purpose five ways (bad parsing, tiny chunks, no BM25, top-k=1, contradictory doc). Diagnose each from traces only.",
        "Run an oracle test on 20 failures to separate retrieval from generation problems.",
        "Write the diagnosis for one failure as a short incident note: symptom, evidence, root cause, fix, result.",
      ],
      done: "Given any bad answer and its trace, you can name the failing stage in under five minutes.",
      interview: [
        {
          type: "scenario",
          q: "A user says the bot gave a wrong answer about the vacation policy. Walk me through your debugging.",
          a: [
            "Get the trace. Check whether the correct policy text exists and parsed correctly; whether the right chunk was among retrieved candidates; whether it reached the final context and where; and whether the model used it. Name the stage, fix that stage, add the case to the eval set, re-run evals for regressions. If several similar reports exist, sample and categorize them first.",
          ],
          pitfall:
            "'It hallucinated, so I'd change the prompt or use a bigger model.'",
        },
        {
          type: "scenario",
          q: "Retrieval recall@20 is 92% but answer accuracy is 70%. Where is the problem?",
          a: [
            "Retrieval finds the evidence; it's lost between candidates and the answer. Check reranking (is the right chunk in the final top-k?), context assembly (budget cuts, ordering, duplicates), and generation (oracle test). Fix with better reranking, fewer but better chunks, ordering, and prompt rules for conflicts.",
          ],
        },
        {
          type: "design",
          q: "How would you set up continuous RAG quality improvement in a team?",
          a: [
            "Capture feedback and sample traces; weekly error analysis with stage labels; maintain a golden set plus slices from each failure category; every change runs retrieval and answer evals in CI; dashboards track faithfulness, abstention rate and thumbs-down by topic.",
          ],
        },
      ],
      related: ["t11", "e1", "t31", "t29"],
    },
    {
      id: "t28",
      kind: "lesson",
      title: "Advanced & agentic RAG",
      priority: "nice",
      time: "2 days",
      demand: {
        level: "Growing",
        stat: "Agentic systems became a majority use case (50.7% of Nov postings)",
        src: "fgUse",
      },
      tags: [
        "agentic rag",
        "graphrag",
        "routing",
        "text-to-sql",
        "self-rag",
        "corrective rag",
      ],
      summary:
        "When one retrieve-then-answer pass isn't enough: route between sources, retrieve iteratively, check sufficiency, or use a knowledge graph.",
      overview: [
        "Basic RAG retrieves once and answers. **Agentic RAG** lets the model decide what to search, in which source, and whether it has enough evidence, looping until it does. **Routing** sends a question to the right tool: vector search for documents, SQL for numbers, an API for live data.",
        "**GraphRAG** builds a knowledge graph of entities and relationships from documents, which helps with questions about connections or whole-corpus themes.",
      ],
      why: [
        "Real questions mix sources: 'What did customer X spend last quarter and what does their contract say about discounts?'",
        "Multi-hop questions need several retrievals where each depends on the previous answer.",
        "These patterns add latency, cost and failure modes, so seniors are asked when *not* to use them.",
      ],
      expect: {
        mid: "Builds a router between a vector retriever and a SQL tool.",
        senior:
          "Chooses between fixed pipelines and agentic loops based on question types and evals, caps loop cost, and knows where GraphRAG earns its indexing cost.",
      },
      how: {
        text: [
          "A common agentic RAG loop: plan the search → retrieve → grade the results for relevance → if insufficient, rewrite the query or try another source → answer → check the answer is grounded. Patterns from the literature include Corrective RAG (grade and fall back to other sources) and Self-RAG (the model critiques its own retrieval and answer).",
        ],
        diagrams: [
          {
            type: "flow",
            title: "Agentic RAG loop",
            steps: [
              "Question",
              { label: "Route", sub: "docs / SQL / API" },
              "Retrieve",
              { label: "Grade evidence", sub: "enough?", hl: true },
              {
                label: "Rewrite / other source",
                sub: "max 3 loops",
                warn: true,
              },
              "Answer",
              { label: "Groundedness check" },
            ],
            loop: "Loop back to Retrieve while evidence is insufficient and the step budget remains.",
          },
          {
            type: "table",
            title: "Which pattern for which question",
            head: ["Question type", "Pattern"],
            rows: [
              ["Single fact in documents", "Basic RAG with hybrid + rerank"],
              [
                "Numbers, aggregates, filters",
                "Text-to-SQL tool (see [[t38]])",
              ],
              [
                "Multi-hop ('manager of the person who approved X')",
                "Iterative retrieval / agentic loop",
              ],
              [
                "Corpus-wide themes ('main complaints this year')",
                "GraphRAG community summaries or map-reduce over clusters",
              ],
              ["Live data (order status)", "API tool, not retrieval"],
            ],
          },
        ],
        concepts: [
          [
            "Router",
            "A classifier or LLM call picks the source. Evaluate routing accuracy separately.",
          ],
          [
            "Sufficiency check",
            "LLM grades whether retrieved evidence answers the question.",
          ],
          [
            "Step budget",
            "Max loops, max tokens; stop and answer with caveats when hit.",
          ],
          [
            "Knowledge graph",
            "Entities and relations extracted from text; expensive to build and maintain.",
          ],
        ],
      },
      realWorld: [
        "**Financial analyst assistants** combine SQL over transactions with RAG over filings.",
        "**Research assistants** run multiple searches and synthesize a report (deep-research style).",
        "**GraphRAG** in investigations, compliance and supply-chain analysis where relationships matter.",
      ],
      learn: {
        core: [
          "Source routing",
          "Iterative retrieval with a step limit",
          "Evidence grading",
          "RAG as a tool inside an agent",
        ],
        senior: [
          "Cost/latency of agentic vs fixed pipelines",
          "Evaluating routing and trajectories",
          "GraphRAG trade-offs",
          "Fallback behavior when budgets are exhausted",
        ],
        tools: [
          "LangGraph",
          "LlamaIndex query engines / routers",
          "Microsoft GraphRAG",
          "Neo4j",
        ],
      },
      build:
        "Add a router to your RAG project that sends numeric questions to a read-only SQL tool and document questions to retrieval; report routing accuracy on 50 labeled questions.",
      practice: [
        "Classify 50 real questions by type using the table above.",
        "Implement a corrective loop: grade evidence, rewrite once if weak.",
        "Measure latency and cost of the loop vs the basic pipeline.",
        "Try GraphRAG on a small corpus and list questions it answers better.",
      ],
      done: "You can explain, with numbers, when your agentic loop is worth its extra cost.",
      interview: [
        {
          type: "concept",
          q: "What is agentic RAG and when is it worth it?",
          a: [
            "The model controls retrieval: picks sources, retrieves repeatedly, checks sufficiency. Worth it for multi-source and multi-hop questions where a single pass fails. Not worth it for simple lookups, where it adds latency, cost and nondeterminism. Decide with evals on your question mix.",
          ],
        },
        {
          type: "design",
          q: "Design an assistant that answers both 'What's our refund policy?' and 'How many refunds did we issue in March?'",
          a: [
            "A router: policy questions → RAG; metrics questions → a safe read-only SQL tool with schema context, validation and row limits. Evaluate routing accuracy and each path separately. Mixed questions call both and combine, with citations for documents and query details for numbers.",
          ],
        },
        {
          type: "scenario",
          q: "Your agentic RAG sometimes loops 10 times and costs $0.40 per question. Fix it.",
          a: [
            "Add a step and token budget; improve the first retrieval so loops are rare; make the sufficiency grader stricter about progress (stop when new retrieval adds nothing); cache repeated searches; log loop counts and alert on outliers. Answer with what you have and flag uncertainty when the budget is hit.",
          ],
        },
      ],
      related: ["t24", "t38", "t11", "t8"],
    },
  ],
});
