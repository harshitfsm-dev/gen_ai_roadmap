/* AI Engineer Roadmap: three-pane interactive learning guide.
   Main sidebar (tracks) -> secondary sidebar (topics) -> content (tabs or blocks).
   Hash routes: #/home  |  #/<trackId>  |  #/<trackId>/<topicId>  |  #/<trackId>/<topicId>/<tab> */
(function () {
  "use strict";

  const R = window.ROADMAP;
  const TRACKS = R.tracks;
  const STATUS_KEY = "genai-roadmap-status-v2";
  const LEGACY_KEY = "genai-roadmap-progress-v1";
  const THEME_KEY = "genai-roadmap-theme";
  const LAST_KEY = "genai-roadmap-last";

  // ---------- Index ----------
  const byId = new Map();
  const flat = [];
  TRACKS.forEach((track) =>
    track.topics.forEach((topic, i) => {
      if (byId.has(topic.id)) console.warn("Duplicate topic id:", topic.id);
      byId.set(topic.id, { topic, track, i });
      flat.push(topic.id);
    }),
  );
  const isTrackable = (t) => t.kind !== "page";
  const trackableIds = flat.filter((id) => isTrackable(byId.get(id).topic));
  const lessonIds = flat.filter((id) => byId.get(id).topic.kind === "lesson");

  // ---------- Storage ----------
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  let status = load(STATUS_KEY, null);
  if (!status || typeof status !== "object" || Array.isArray(status)) {
    status = {};
    const legacy = load(LEGACY_KEY, []);
    if (Array.isArray(legacy)) legacy.forEach((id) => (status[id] = "done"));
    save(STATUS_KEY, status);
  }
  const getStatus = (id) => status[id] || "todo";
  function setStatus(id, s) {
    if (s === "todo") delete status[id];
    else status[id] = s;
    save(STATUS_KEY, status);
  }

  // ---------- Helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const rail = $("#rail");
  const subnav = $("#subnav");
  const content = $("#content");
  const app = $("#app");

  function esc(s) {
    return String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  }

  // Inline markup: **bold**, `code`, [[id]] / [[id|label]]
  function md(s) {
    let out = esc(s);
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g, (m, id, label) => {
      const e = byId.get(id);
      if (!e) return label || id;
      return `<a class="xref" href="${href(id)}">${label || esc(e.topic.title)}</a>`;
    });
    return out;
  }
  const paras = (v) =>
    (Array.isArray(v) ? v : v ? [v] : [])
      .map((p) => `<p>${md(p)}</p>`)
      .join("");
  const list = (items, cls = "") =>
    items && items.length
      ? `<ul class="bul ${cls}">${items.map((i) => `<li>${md(i)}</li>`).join("")}</ul>`
      : "";

  function href(topicId, tab) {
    const e = byId.get(topicId);
    return e ? `#/${e.track.id}/${topicId}${tab ? "/" + tab : ""}` : "#/home";
  }

  function priPill(p, long) {
    if (!p || !R.priorities[p]) return "";
    const def = R.priorities[p];
    return `<span class="pri pri-${p}" title="${esc(def.desc)}">${esc(long ? def.label : def.short)}</span>`;
  }

  const STATUS_ICON = { todo: "○", learning: "◐", done: "●" };
  const STATUS_LABEL = {
    todo: "Not started",
    learning: "Learning",
    done: "Done",
  };

  function trackStats(track) {
    const ids = track.topics.filter(isTrackable).map((t) => t.id);
    const done = ids.filter((id) => getStatus(id) === "done").length;
    const learning = ids.filter((id) => getStatus(id) === "learning").length;
    const must = track.topics.filter((t) => t.priority === "must");
    const mustLeft = must.filter((t) => getStatus(t.id) !== "done").length;
    return {
      total: ids.length,
      done,
      learning,
      mustTotal: must.length,
      mustLeft,
    };
  }

  // ---------- Routing ----------
  let navFilter = "all";

  function parseHash() {
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    if (!parts.length || parts[0] === "home") return { view: "home" };
    const [trackId, topicId, tab] = parts;
    const track = TRACKS.find((t) => t.id === trackId);
    if (!track) return { view: "home" };
    const e = topicId && byId.get(topicId);
    const topic = e && e.track === track ? e.topic : track.topics[0];
    return { view: "topic", track, topic, tab };
  }

  function route() {
    const r = parseHash();
    renderRail(r);
    renderSubnav(r);
    renderContent(r);
    updateTopProgress();
    closeMenu();
    if (r.view === "topic") save(LAST_KEY, r.topic.id);
    const activeSub = subnav.querySelector(".sub-item.active");
    if (activeSub) activeSub.scrollIntoView({ block: "nearest" });
    const activeRail = rail.querySelector(".rail-item.active");
    if (activeRail) activeRail.scrollIntoView({ block: "nearest" });
  }

  // ---------- Main sidebar ----------
  function renderRail(r) {
    let html = `<a class="rail-item home${r.view === "home" ? " active" : ""}" href="#/home">
        <span class="rail-icon">🏠</span><span class="rail-text"><span class="rail-title">Dashboard</span><span class="rail-meta">Progress & next steps</span></span></a>`;
    let group = null;
    TRACKS.forEach((tr) => {
      if (tr.group !== group) {
        group = tr.group;
        html += `<div class="rail-label">${esc(group)}</div>`;
      }
      const s = trackStats(tr);
      const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
      const active = r.track === tr ? " active" : "";
      const meta = s.total
        ? `${s.done}/${s.total} done`
        : tr.metaLabel || "Guide";
      html += `<a class="rail-item${active}" href="#/${tr.id}">
          <span class="rail-icon">${tr.icon}</span>
          <span class="rail-text"><span class="rail-title">${esc(tr.title)}</span><span class="rail-meta">${esc(meta)}${tr.priority ? " · " + esc(R.priorities[tr.priority].label) : ""}</span></span>
          ${s.total ? `<span class="rail-bar"><i style="width:${pct}%"></i></span>` : ""}
        </a>`;
    });
    rail.innerHTML = html;
  }

  // ---------- Secondary sidebar ----------
  function renderSubnav(r) {
    if (r.view === "home") {
      const next = recommended(12);
      subnav.innerHTML = `
        <div class="sub-head"><div class="sub-kicker">Up next</div><h2>Must-have topics to finish</h2>
        <p>In learning-path order. Click the circle to mark a topic done.</p></div>
        <ul class="sub-list">${next.map((id) => subItem(byId.get(id).topic, null, true)).join("") || `<li class="sub-empty">All must-have topics are done. Move on to Nice-to-have topics and projects.</li>`}</ul>`;
      return;
    }
    const tr = r.track;
    const s = trackStats(tr);
    const topics = tr.topics.filter((t) => {
      if (navFilter === "must") return t.priority === "must";
      if (navFilter === "todo")
        return isTrackable(t) && getStatus(t.id) !== "done";
      return true;
    });
    const pct = s.total ? Math.round((s.done / s.total) * 100) : 0;
    subnav.innerHTML = `
      <div class="sub-head">
        <div class="sub-kicker">${tr.icon} ${esc(tr.group || "")}</div>
        <h2>${esc(tr.title)}</h2>
        ${tr.blurb ? `<p>${md(tr.blurb)}</p>` : ""}
        ${s.total ? `<div class="sub-progress"><div class="bar"><i style="width:${pct}%"></i></div><span>${s.done}/${s.total}</span></div>` : ""}
      </div>
      ${
        s.total
          ? `<div class="sub-filters" role="group" aria-label="Filter topics">
        ${["all", "must", "todo"]
          .map(
            (f) =>
              `<button class="chip${navFilter === f ? " active" : ""}" data-filter="${f}">${{ all: "All", must: "Must-have", todo: "Not done" }[f]}</button>`,
          )
          .join("")}
      </div>`
          : ""
      }
      <ul class="sub-list">${topics.map((t) => subItem(t, r.topic)).join("") || `<li class="sub-empty">Nothing here for this filter.</li>`}</ul>`;
  }

  function subItem(t, activeTopic, showTrack) {
    const st = getStatus(t.id);
    const active = activeTopic && activeTopic.id === t.id ? " active" : "";
    const e = byId.get(t.id);
    const meta = [
      priPill(t.priority),
      t.kind === "project" ? `<span class="kind">Project</span>` : "",
      t.kind === "page" ? `<span class="kind">Guide</span>` : "",
      t.senior ? `<span class="kind senior">Senior</span>` : "",
      showTrack
        ? `<span class="muted">${esc(e.track.title)}</span>`
        : t.time
          ? `<span class="muted">${esc(t.time)}</span>`
          : "",
    ].join("");
    const btn = isTrackable(t)
      ? `<button class="st-btn st-${st}" data-cycle="${t.id}" title="${STATUS_LABEL[st]}: click to mark ${st === "done" ? "not started" : "done"}" aria-label="${esc(t.title)}: ${STATUS_LABEL[st]}">${STATUS_ICON[st]}</button>`
      : `<span class="st-btn st-page" aria-hidden="true">▤</span>`;
    return `<li class="sub-item${active} is-${st}">${btn}<a href="${href(t.id)}"><span class="sub-title">${esc(t.title)}</span><span class="sub-meta">${meta}</span></a></li>`;
  }

  subnav.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-filter]");
    if (chip) {
      navFilter = chip.dataset.filter;
      renderSubnav(parseHash());
      return;
    }
    const cyc = e.target.closest("[data-cycle]");
    if (cyc) {
      e.preventDefault();
      const id = cyc.dataset.cycle;
      setStatus(id, getStatus(id) === "done" ? "todo" : "done");
      refreshChrome();
    }
  });

  function refreshChrome() {
    const r = parseHash();
    renderRail(r);
    renderSubnav(r);
    updateTopProgress();
    // keep content status control in sync without re-rendering the open tab
    const seg = content.querySelector(".status-seg");
    if (seg && r.view === "topic") {
      const st = getStatus(r.topic.id);
      seg
        .querySelectorAll("button")
        .forEach((b) => b.classList.toggle("on", b.dataset.status === st));
    }
    if (r.view === "home") renderContent(r);
  }

  // ---------- Content ----------
  function renderContent(r) {
    if (r.view === "home") {
      content.innerHTML = renderHome();
    } else {
      const t = r.topic;
      if (t.kind === "lesson")
        content.innerHTML = renderLesson(r.track, t, r.tab);
      else if (t.kind === "project")
        content.innerHTML = renderProject(r.track, t, r.tab);
      else content.innerHTML = renderPage(r.track, t);
    }
    content.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  function header(track, t) {
    const chips = [];
    if (t.priority) chips.push(priPill(t.priority, true));
    if (t.senior)
      chips.push(`<span class="chip-info senior">Senior focus</span>`);
    if (t.demand) {
      const src = t.demand.src && R.sources[t.demand.src];
      chips.push(
        `<span class="chip-info demand" title="${esc(src ? src.title : "Author judgment, no posting count")}">📈 Demand: <b>${esc(t.demand.level)}</b>${t.demand.stat ? " · " + md(t.demand.stat) : ""}${src ? ` <a href="${esc(src.url)}" target="_blank" rel="noopener" class="src-link">source</a>` : " <i class='muted'>(judgment)</i>"}</span>`,
      );
    }
    if (t.time) chips.push(`<span class="chip-info">⏱ ${esc(t.time)}</span>`);
    if (t.difficulty)
      chips.push(`<span class="chip-info">🎚 ${esc(t.difficulty)}</span>`);
    if (t.domain)
      chips.push(`<span class="chip-info">🏢 ${esc(t.domain)}</span>`);

    const st = getStatus(t.id);
    const seg = isTrackable(t)
      ? `<div class="status-seg" role="group" aria-label="Learning status">
          ${["todo", "learning", "done"].map((s) => `<button data-status="${s}" class="${st === s ? "on" : ""}">${STATUS_ICON[s]} ${STATUS_LABEL[s]}</button>`).join("")}
        </div>`
      : "";
    return `
      <div class="crumbs"><a href="#/${track.id}">${track.icon} ${esc(track.title)}</a><span>›</span><span>${esc(t.title)}</span></div>
      <div class="page-head">
        <div>
          <h1>${esc(t.title)}</h1>
          ${t.summary ? `<p class="summary">${md(t.summary)}</p>` : ""}
        </div>
        ${seg}
      </div>
      ${chips.length ? `<div class="chips">${chips.join("")}</div>` : ""}`;
  }

  function tabsBar(t, tabs, activeKey) {
    return `<div class="tabs" role="tablist" aria-label="Sections">
      ${tabs
        .map(
          ([k, label, n]) =>
            `<a role="tab" class="tab${k === activeKey ? " active" : ""}" aria-selected="${k === activeKey}" href="${href(t.id, k)}">${esc(label)}${n ? `<span class="tab-n">${n}</span>` : ""}</a>`,
        )
        .join("")}
    </div>`;
  }

  function footerNav(t) {
    const i = flat.indexOf(t.id);
    const prev = i > 0 ? byId.get(flat[i - 1]).topic : null;
    const next = i < flat.length - 1 ? byId.get(flat[i + 1]).topic : null;
    const rel = (t.related || []).filter((id) => byId.has(id));
    return `
      ${
        rel.length
          ? `<div class="related"><span class="related-label">Connects to</span>${rel
              .map(
                (id) =>
                  `<a class="rel-chip" href="${href(id)}">${esc(byId.get(id).topic.title)}</a>`,
              )
              .join("")}</div>`
          : ""
      }
      <div class="pager">
        ${prev ? `<a class="pager-btn" href="${href(prev.id)}"><small>← Previous (p)</small>${esc(prev.title)}</a>` : "<span></span>"}
        ${next ? `<a class="pager-btn next" href="${href(next.id)}"><small>Next (n) →</small>${esc(next.title)}</a>` : "<span></span>"}
      </div>`;
  }

  // ----- Lesson -----
  function renderLesson(track, t, tab) {
    const tabs = [
      ["overview", "Overview"],
      ["how", "How it works"],
      ["real", "Real-world use"],
      ["learn", "What to learn"],
      ["practice", "Hands-on"],
      ["interview", "Interview prep", (t.interview || []).length],
    ];
    const key = tabs.some((x) => x[0] === tab) ? tab : "overview";
    let body = "";

    if (key === "overview") {
      body = `
        <section class="panel">
          <h3 class="h-sec">What it is</h3>
          <div class="lead">${paras(t.overview)}</div>
          ${t.analogy ? `<div class="callout tip"><b>Think of it like this:</b> ${md(t.analogy)}</div>` : ""}
          <h3 class="h-sec">Why it matters</h3>
          ${list(t.why, "why")}
          ${
            t.expect
              ? `<h3 class="h-sec">What companies expect</h3>
            <div class="expect">
              <div class="expect-col"><div class="expect-tag">Intermediate (2–5 yrs)</div><p>${md(t.expect.mid)}</p></div>
              <div class="expect-col senior"><div class="expect-tag">Senior (5+ yrs)</div><p>${md(t.expect.senior)}</p></div>
            </div>`
              : ""
          }
          ${t.prereq && t.prereq.length ? `<p class="prereq"><b>Learn first:</b> ${t.prereq.map((id) => md(`[[${id}]]`)).join(", ")}</p>` : ""}
        </section>`;
    } else if (key === "how") {
      const h = t.how || {};
      body = `<section class="panel">
          ${paras(h.text)}
          ${(h.diagrams || []).map(renderDiagram).join("")}
          ${
            h.concepts && h.concepts.length
              ? `<h3 class="h-sec">Key concepts</h3><dl class="concepts">${h.concepts
                  .map(
                    ([term, def]) =>
                      `<div><dt>${md(term)}</dt><dd>${md(def)}</dd></div>`,
                  )
                  .join("")}</dl>`
              : ""
          }
          ${(h.after || []).map(renderDiagram).join("")}
        </section>`;
    } else if (key === "real") {
      body = `<section class="panel">
          <h3 class="h-sec">Where you'll see it in production</h3>
          ${list(t.realWorld, "real")}
          ${t.realNote ? `<div class="callout">${md(t.realNote)}</div>` : ""}
        </section>`;
    } else if (key === "learn") {
      const L = t.learn || {};
      body = `<section class="panel">
          <div class="learn-grid">
            <div class="learn-col"><h3 class="h-sec">Core: expected of everyone</h3>${list(L.core, "check")}</div>
            <div class="learn-col senior"><h3 class="h-sec">Senior depth: what interviewers probe</h3>${list(L.senior, "check")}</div>
          </div>
          ${L.tools && L.tools.length ? `<h3 class="h-sec">Tools to know</h3><div class="tool-chips">${L.tools.map((x) => `<span>${md(x)}</span>`).join("")}</div>` : ""}
          ${L.skip && L.skip.length ? `<h3 class="h-sec">Skip or skim</h3>${list(L.skip, "skip")}` : ""}
        </section>`;
    } else if (key === "practice") {
      const P = t.practice || [];
      body = `<section class="panel">
          ${t.build ? `<div class="callout build"><b>🛠 Mini build:</b> ${md(t.build)}</div>` : ""}
          <h3 class="h-sec">Exercises (do them in order)</h3>
          <ol class="steps">${P.map((p) => `<li>${md(p)}</li>`).join("")}</ol>
          ${t.done ? `<div class="callout ok"><b>You're done when:</b> ${md(t.done)}</div>` : ""}
        </section>`;
    } else if (key === "interview") {
      body = renderInterview(t.interview || []);
    }

    return `<article class="topic">${header(track, t)}${tabsBar(t, tabs, key)}${body}${footerNav(t)}</article>`;
  }

  function renderInterview(qs) {
    const groups = [
      ["concept", "Conceptual", "Can you explain it clearly and correctly?"],
      [
        "scenario",
        "Scenario & debugging",
        "Can you reason about a real failure or trade-off?",
      ],
      ["design", "Design", "Can you design and defend a solution?"],
    ];
    const html = groups
      .map(([type, label, sub]) => {
        const items = qs.filter((q) => (q.type || "concept") === type);
        if (!items.length) return "";
        return `<h3 class="h-sec">${label} <span class="muted small">${sub}</span></h3>
        <div class="qa-list">${items
          .map(
            (
              q,
            ) => `<details class="qa"><summary><span class="qa-type qa-${type}">${type === "concept" ? "Q" : type === "scenario" ? "S" : "D"}</span>${md(q.q)}</summary>
            <div class="qa-a"><div class="qa-label">How to answer</div>${paras(q.a)}${q.pitfall ? `<div class="pitfall"><b>Weak answer:</b> ${md(q.pitfall)}</div>` : ""}</div></details>`,
          )
          .join("")}</div>`;
      })
      .join("");
    return `<section class="panel">
      <div class="callout tip"><b>How to use this:</b> say your answer out loud before you open the outline. Senior answers go past the definition: give a trade-off, a failure you handled, and a number.</div>
      ${html}
      <div class="qa-tools"><button class="btn ghost small" data-qa="open">Expand all</button><button class="btn ghost small" data-qa="close">Collapse all</button></div>
    </section>`;
  }

  // ----- Project -----
  function renderProject(track, t, tab) {
    const tabs = [
      ["problem", "Problem & requirements"],
      ["build", "Architecture & steps"],
      ["challenges", "Challenges"],
      ["production", "Make it production-ready"],
      ["story", "Interview story"],
    ];
    const key = tabs.some((x) => x[0] === tab) ? tab : "problem";
    let body = "";
    if (key === "problem") {
      body = `<section class="panel">
        <h3 class="h-sec">The real-world problem</h3><div class="lead">${paras(t.problem)}</div>
        ${t.users ? `<p><b>Who uses it:</b> ${md(t.users)}</p>` : ""}
        <div class="learn-grid">
          <div class="learn-col"><h3 class="h-sec">Functional requirements</h3>${list(t.requirements && t.requirements.functional, "check")}</div>
          <div class="learn-col"><h3 class="h-sec">Non-functional requirements</h3>${list(t.requirements && t.requirements.nonFunctional, "check")}</div>
        </div>
        <h3 class="h-sec">Roadmap topics you'll practice</h3>
        <div class="related inline">${(t.concepts || [])
          .filter((id) => byId.has(id))
          .map(
            (id) =>
              `<a class="rel-chip" href="${href(id)}">${esc(byId.get(id).topic.title)}</a>`,
          )
          .join("")}</div>
      </section>`;
    } else if (key === "build") {
      body = `<section class="panel">
        ${(t.architecture ? [t.architecture] : []).map(renderDiagram).join("")}
        <h3 class="h-sec">Implementation steps</h3>
        <ol class="steps rich">${(t.steps || [])
          .map(
            (s) =>
              `<li><b>${md(s.title)}</b>${s.detail ? `<p>${md(s.detail)}</p>` : ""}</li>`,
          )
          .join("")}</ol>
      </section>`;
    } else if (key === "challenges") {
      body = `<section class="panel"><h3 class="h-sec">Where this gets hard</h3>${list(t.challenges, "warn")}</section>`;
    } else if (key === "production") {
      body = `<section class="panel"><h3 class="h-sec">From portfolio project to production system</h3>${list(t.production, "check")}</section>`;
    } else if (key === "story") {
      body = `<section class="panel">
        <h3 class="h-sec">How to present it</h3>${paras(t.story)}
        ${t.questions ? `<h3 class="h-sec">Questions you should expect</h3>${list(t.questions, "q")}` : ""}
      </section>`;
    }
    return `<article class="topic">${header(track, t)}${tabsBar(t, tabs, key)}${body}${footerNav(t)}</article>`;
  }

  // ----- Page (blocks) -----
  function renderPage(track, t) {
    return `<article class="topic">${header(track, t)}<section class="panel">${(t.blocks || []).map(renderBlock).join("")}</section>${footerNav(t)}</article>`;
  }

  function renderBlock(b) {
    switch (b.type) {
      case "text":
        return `${b.title ? `<h3 class="h-sec">${md(b.title)}</h3>` : ""}${paras(b.text)}`;
      case "callout":
        return `<div class="callout ${b.tone || ""}">${b.title ? `<b>${md(b.title)}</b> ` : ""}${md(b.text)}</div>`;
      case "list":
        return `${b.title ? `<h3 class="h-sec">${md(b.title)}</h3>` : ""}${list(b.items, b.style || "")}`;
      case "stats":
        return `<div class="stat-grid">${b.items
          .map(
            (s) =>
              `<div class="stat-card"><div class="stat-num">${esc(s.value)}</div><div class="stat-lbl">${md(s.label)}</div>${s.note ? `<div class="stat-note">${md(s.note)}</div>` : ""}</div>`,
          )
          .join("")}</div>`;
      case "bars":
        return renderBars(b);
      case "trend":
        return renderTrend(b);
      case "table":
        return renderDiagram(b);
      case "cards":
        return `${b.title ? `<h3 class="h-sec">${md(b.title)}</h3>` : ""}<div class="card-grid">${b.items
          .map(
            (c) =>
              `<${c.link ? `a href="${href(c.link)}"` : "div"} class="info-card">${c.icon ? `<span class="ic">${c.icon}</span>` : ""}<b>${md(c.title)}</b><p>${md(c.text)}</p></${c.link ? "a" : "div"}>`,
          )
          .join("")}</div>`;
      case "matrix":
        return renderMatrix();
      case "plan":
        return renderPlan(b);
      case "checklist":
        return renderChecklist(b);
      case "sources":
        return `<h3 class="h-sec">${md(b.title || "Sources")}</h3><ol class="sources">${b.items
          .map((k) => {
            const s = R.sources[k];
            return s
              ? `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a></li>`
              : "";
          })
          .join("")}</ol>`;
      case "diagram":
        return renderDiagram(b.diagram);
      default:
        return "";
    }
  }

  function renderBars(b) {
    const max = b.max || Math.max(...b.rows.map((r) => r.value));
    return `<div class="bars">
      <div class="bars-head"><span class="bars-title">${md(b.title)}</span>${b.src && R.sources[b.src] ? `<a class="src-link" target="_blank" rel="noopener" href="${esc(R.sources[b.src].url)}">source</a>` : b.judgment ? `<i class="muted small">author judgment</i>` : ""}</div>
      <ul>${b.rows
        .map((r) => {
          const w = Math.max(2, Math.round((r.value / max) * 100));
          const link = r.link && byId.has(r.link) ? href(r.link) : null;
          const label = link
            ? `<a href="${link}">${esc(r.label)}</a>`
            : esc(r.label);
          return `<li class="bar-row tier-${r.tier || "mid"}"><div class="bar-label">${label}${r.note ? `<small>${md(r.note)}</small>` : ""}</div><div class="bar-track"><div class="bar-fill" style="--w:${w}%"></div></div><span class="bar-val">${r.value}${b.unit || "%"}</span></li>`;
        })
        .join("")}</ul>
      ${b.foot ? `<div class="bars-foot">${md(b.foot)}</div>` : ""}
    </div>`;
  }

  function renderTrend(b) {
    return `<div class="bars trend">
      <div class="bars-head"><span class="bars-title">${md(b.title)}</span>${b.src && R.sources[b.src] ? `<a class="src-link" target="_blank" rel="noopener" href="${esc(R.sources[b.src].url)}">source</a>` : ""}</div>
      <div class="trend-legend"><span><i class="from"></i>${esc(b.fromLabel || "Before")}</span><span><i class="to"></i>${esc(b.toLabel || "After")}</span></div>
      <ul>${b.rows
        .map((r) => {
          const d = Math.round((r.to - r.from) * 10) / 10;
          return `<li class="trend-row"><div class="bar-label">${esc(r.label)}</div>
          <div class="trend-bars"><div class="bar-track"><div class="bar-fill from" style="--w:${r.from}%"></div></div><div class="bar-track"><div class="bar-fill to" style="--w:${r.to}%"></div></div></div>
          <span class="delta ${d >= 0 ? "up" : "down"}">${d >= 0 ? "▲ +" : "▼ "}${d} pts</span></li>`;
        })
        .join("")}</ul>
    </div>`;
  }

  function renderMatrix() {
    const cols = ["must", "nice", "spec"].map((p) => {
      const items = lessonIds
        .map((id) => byId.get(id))
        .filter((e) => e.topic.priority === p);
      return `<div class="matrix-col pri-col-${p}">
        <div class="matrix-head">${priPill(p, true)}<span>${items.length} topics</span></div>
        <p class="matrix-desc">${esc(R.priorities[p].desc)}</p>
        <ul>${items
          .map(
            (e) =>
              `<li class="is-${getStatus(e.topic.id)}"><a href="${href(e.topic.id)}"><span class="mx-st">${STATUS_ICON[getStatus(e.topic.id)]}</span><span><b>${esc(e.topic.title)}</b><small>${esc(e.track.title)}${e.topic.demand ? " · Demand " + esc(e.topic.demand.level) : ""}</small></span></a></li>`,
          )
          .join("")}</ul>
      </div>`;
    });
    return `<div class="matrix">${cols.join("")}</div>`;
  }

  function renderPlan(b) {
    return `<div class="plan">${b.weeks
      .map((w, i) => {
        const ids = (w.topics || []).filter((id) => byId.has(id));
        const d = ids.filter((id) => getStatus(id) === "done").length;
        return `<div class="plan-week">
        <div class="plan-num">${esc(w.label || "Week " + (i + 1))}</div>
        <div class="plan-body">
          <h4>${md(w.title)} ${ids.length ? `<span class="muted small">${d}/${ids.length} done</span>` : ""}</h4>
          ${w.goal ? `<p>${md(w.goal)}</p>` : ""}
          <div class="related inline">${ids.map((id) => `<a class="rel-chip is-${getStatus(id)}" href="${href(id)}">${STATUS_ICON[getStatus(id)]} ${esc(byId.get(id).topic.title)}</a>`).join("")}</div>
          ${w.checkpoint ? `<div class="checkpoint">🏁 <b>Checkpoint:</b> ${md(w.checkpoint)}</div>` : ""}
        </div>
      </div>`;
      })
      .join("")}</div>`;
  }

  function renderChecklist(b) {
    const d = b.items.filter((i) => getStatus(i.id) === "done").length;
    return `<div class="checklist" data-checklist>
      <div class="bars-head"><span class="bars-title">${md(b.title || "Checklist")}</span><span class="muted small" data-ck-count>${d}/${b.items.length}</span></div>
      ${b.items
        .map(
          (i) =>
            `<label class="ck${getStatus(i.id) === "done" ? " on" : ""}"><input type="checkbox" data-ck="${i.id}" ${getStatus(i.id) === "done" ? "checked" : ""}/><span>${md(i.text)}</span>${i.link ? `<a href="${href(i.link)}" class="ck-link">review</a>` : ""}</label>`,
        )
        .join("")}
    </div>`;
  }

  // ----- Diagrams -----
  function renderDiagram(d) {
    if (!d) return "";
    const title = d.title ? `<div class="dg-title">${md(d.title)}</div>` : "";
    const note = d.note ? `<div class="dg-note">${md(d.note)}</div>` : "";
    if (d.type === "flow") {
      const steps = d.steps
        .map((s) => {
          const o = typeof s === "string" ? { label: s } : s;
          return `<li class="${o.hl ? "hl" : ""}${o.warn ? " warn" : ""}"><span>${md(o.label)}</span>${o.sub ? `<small>${md(o.sub)}</small>` : ""}</li>`;
        })
        .join("");
      return `<figure class="dg">${title}<ol class="flow${d.dir === "down" ? " down" : ""}">${steps}</ol>${d.loop ? `<div class="flow-loop">↺ ${md(d.loop)}</div>` : ""}${note}</figure>`;
    }
    if (d.type === "layers") {
      return `<figure class="dg">${title}<div class="layers">${d.layers
        .map(
          (l) =>
            `<div class="layer${l.hl ? " hl" : ""}"><div class="layer-name">${md(l.name)}</div><div class="layer-items">${(l.items || []).map((x) => `<span>${md(x)}</span>`).join("")}</div></div>`,
        )
        .join("")}</div>${note}</figure>`;
    }
    if (d.type === "table") {
      return `<figure class="dg">${title}<div class="tbl-wrap"><table class="tbl"><thead><tr>${d.head
        .map((h) => `<th>${md(h)}</th>`)
        .join("")}</tr></thead><tbody>${d.rows
        .map(
          (row) =>
            `<tr>${row.map((c, i) => (i === 0 ? `<th scope="row">${md(c)}</th>` : `<td>${md(c)}</td>`)).join("")}</tr>`,
        )
        .join("")}</tbody></table></div>${note}</figure>`;
    }
    if (d.type === "code") {
      return `<figure class="dg code">${title}<div class="code-wrap"><button class="copy" data-copy>Copy</button><pre><code>${esc(d.code)}</code></pre></div>${note}</figure>`;
    }
    if (d.type === "split") {
      // side-by-side comparison of two short lists
      return `<figure class="dg">${title}<div class="split">${d.cols
        .map(
          (c) =>
            `<div class="split-col ${c.tone || ""}"><div class="split-head">${md(c.title)}</div>${list(c.items)}</div>`,
        )
        .join("")}</div>${note}</figure>`;
    }
    return "";
  }

  // ----- Home -----
  function recommended(n) {
    const order = (R.path || []).filter((id) => byId.has(id));
    const rest = lessonIds.filter((id) => !order.includes(id));
    return [...order, ...rest]
      .filter(
        (id) =>
          byId.get(id).topic.priority === "must" && getStatus(id) !== "done",
      )
      .slice(0, n);
  }

  function renderHome() {
    const H = R.home || {};
    const done = trackableIds.filter((id) => getStatus(id) === "done").length;
    const learning = trackableIds.filter(
      (id) => getStatus(id) === "learning",
    ).length;
    const mustAll = lessonIds.filter(
      (id) => byId.get(id).topic.priority === "must",
    );
    const mustDone = mustAll.filter((id) => getStatus(id) === "done").length;
    const last = load(LAST_KEY, null);
    const next = recommended(1)[0];
    const inProgress = trackableIds
      .filter((id) => getStatus(id) === "learning")
      .slice(0, 4);

    const trackCards = TRACKS.filter((tr) => trackStats(tr).total)
      .map((tr) => {
        const s = trackStats(tr);
        const pct = Math.round((s.done / s.total) * 100);
        return `<a class="track-card" href="#/${tr.id}">
          <div class="tc-top"><span class="tc-icon">${tr.icon}</span><span class="tc-title">${esc(tr.title)}</span>${tr.priority ? priPill(tr.priority) : ""}</div>
          <div class="bar"><i style="width:${pct}%"></i></div>
          <div class="tc-meta"><span>${s.done}/${s.total} done</span>${s.mustTotal ? `<span>${s.mustLeft ? s.mustLeft + " must-have left" : "✓ must-haves done"}</span>` : ""}</div>
        </a>`;
      })
      .join("");

    return `<article class="topic home">
      <div class="hero">
        <div class="sub-kicker">Dashboard</div>
        <h1>${md(H.title || "What companies expect from experienced AI engineers")}</h1>
        ${paras(H.intro)}
      </div>
      ${H.stats ? renderBlock({ type: "stats", items: H.stats }) : ""}
      ${H.srcNote ? `<p class="muted small">${md(H.srcNote)}</p>` : ""}

      <div class="home-grid">
        <div class="home-card">
          <h3 class="h-sec">Your progress</h3>
          <div class="big-progress"><div class="bar big"><i style="width:${trackableIds.length ? Math.round((done / trackableIds.length) * 100) : 0}%"></i></div>
          <p><b>${done}</b> of ${trackableIds.length} lessons and projects done · <b>${learning}</b> in progress · <b>${mustDone}/${mustAll.length}</b> must-have topics done</p></div>
          <div class="home-actions">
            ${next ? `<a class="btn primary" href="${href(next)}">▶ Next must-have: ${esc(byId.get(next).topic.title)}</a>` : ""}
            ${last && byId.has(last) ? `<a class="btn ghost" href="${href(last)}">↩ Resume: ${esc(byId.get(last).topic.title)}</a>` : `<a class="btn ghost" href="${href(R.startId || flat[0])}">Start with the market overview</a>`}
          </div>
          ${inProgress.length ? `<p class="muted small" style="margin-top:12px">In progress: ${inProgress.map((id) => `<a class="xref" href="${href(id)}">${esc(byId.get(id).topic.title)}</a>`).join(", ")}</p>` : ""}
        </div>
        <div class="home-card">
          <h3 class="h-sec">How to use this guide</h3>
          ${list(H.howTo || [])}
        </div>
      </div>

      <h3 class="h-sec">Tracks</h3>
      <div class="track-grid">${trackCards}</div>
      <div class="legend">${["must", "nice", "spec"].map((p) => `<span>${priPill(p, true)} ${esc(R.priorities[p].desc)}</span>`).join("")}</div>
    </article>`;
  }

  // ---------- Content events ----------
  content.addEventListener("click", (e) => {
    const sb = e.target.closest(".status-seg button");
    if (sb) {
      const r = parseHash();
      if (r.view !== "topic") return;
      const s = sb.dataset.status;
      setStatus(r.topic.id, s);
      refreshChrome();
      if (s === "done") toast(`✓ Marked "${r.topic.title}" as done`);
      return;
    }
    const qa = e.target.closest("[data-qa]");
    if (qa) {
      const open = qa.dataset.qa === "open";
      content.querySelectorAll("details.qa").forEach((d) => (d.open = open));
      return;
    }
    const cp = e.target.closest("[data-copy]");
    if (cp) {
      const code = cp.parentElement.querySelector("code").textContent;
      navigator.clipboard &&
        navigator.clipboard.writeText(code).then(() => toast("Copied"));
    }
  });

  content.addEventListener("change", (e) => {
    const ck = e.target.closest("[data-ck]");
    if (!ck) return;
    setStatus(ck.dataset.ck, ck.checked ? "done" : "todo");
    ck.closest(".ck").classList.toggle("on", ck.checked);
    const wrap = ck.closest("[data-checklist]");
    if (wrap) {
      const all = wrap.querySelectorAll("[data-ck]");
      const d = [...all].filter((x) => x.checked).length;
      wrap.querySelector("[data-ck-count]").textContent = `${d}/${all.length}`;
    }
  });

  // ---------- Top progress ----------
  function updateTopProgress() {
    const total = trackableIds.length;
    const done = trackableIds.filter((id) => getStatus(id) === "done").length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const circ = 2 * Math.PI * 15;
    const ring = $("#topRing");
    ring.style.strokeDasharray = String(circ);
    ring.style.strokeDashoffset = String(circ - (circ * pct) / 100);
    $("#topPct").textContent = pct + "%";
    $("#topCount").textContent = `${done} / ${total}`;
  }

  // ---------- Search ----------
  const searchInput = $("#search");
  const results = $("#searchResults");
  const searchIndex = flat.map((id) => {
    const { topic: t, track } = byId.get(id);
    const parts = [
      t.title,
      t.summary,
      ...(t.tags || []),
      ...(t.learn
        ? [
            ...(t.learn.core || []),
            ...(t.learn.senior || []),
            ...(t.learn.tools || []),
          ]
        : []),
      ...(t.interview || []).map((q) => q.q),
      ...(t.overview ? [].concat(t.overview) : []),
      ...(t.problem ? [].concat(t.problem) : []),
    ];
    return {
      id,
      track,
      title: t.title,
      text: parts.filter(Boolean).join(" ").toLowerCase(),
    };
  });
  let sel = 0;
  let current = [];

  function doSearch(q) {
    q = q.trim().toLowerCase();
    if (!q) {
      results.hidden = true;
      return;
    }
    const words = q.split(/\s+/);
    current = searchIndex
      .map((s) => {
        if (!words.every((w) => s.text.includes(w))) return null;
        const inTitle = words.filter((w) =>
          s.title.toLowerCase().includes(w),
        ).length;
        return {
          s,
          score: inTitle * 10 + (s.title.toLowerCase().startsWith(q) ? 20 : 0),
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map((x) => x.s);
    sel = 0;
    results.innerHTML = current.length
      ? current
          .map(
            (s, i) =>
              `<a role="option" class="sr-item${i === sel ? " sel" : ""}" href="${href(s.id)}"><span>${esc(s.title)}</span><small>${s.track.icon} ${esc(s.track.title)}</small></a>`,
          )
          .join("")
      : `<div class="sr-empty">No topics match "${esc(q)}"</div>`;
    results.hidden = false;
  }
  let searchTimer;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => doSearch(searchInput.value), 80);
  });
  searchInput.addEventListener("keydown", (e) => {
    if (results.hidden) return;
    const items = results.querySelectorAll(".sr-item");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!items.length) return;
      sel =
        (sel + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items.forEach((el, i) => el.classList.toggle("sel", i === sel));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (current[sel]) {
        location.hash = href(current[sel].id).slice(1);
        clearSearch();
      }
    } else if (e.key === "Escape") {
      clearSearch();
    }
  });
  results.addEventListener("click", (e) => {
    if (e.target.closest(".sr-item")) setTimeout(clearSearch, 0);
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search")) results.hidden = true;
  });
  function clearSearch() {
    searchInput.value = "";
    results.hidden = true;
    searchInput.blur();
  }

  // ---------- Keyboard ----------
  document.addEventListener("keydown", (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (e.key === "/" && !typing) {
      e.preventDefault();
      searchInput.focus();
      return;
    }
    if (e.key === "Escape") closeMenu();
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    const r = parseHash();
    if (r.view !== "topic") return;
    const i = flat.indexOf(r.topic.id);
    if (e.key === "n" && i < flat.length - 1)
      location.hash = href(flat[i + 1]).slice(1);
    if (e.key === "p" && i > 0) location.hash = href(flat[i - 1]).slice(1);
  });

  // ---------- Mobile menu ----------
  const menuBtn = $("#menuBtn");
  const scrim = $("#scrim");
  function openMenu() {
    app.classList.add("nav-open");
    scrim.hidden = false;
    menuBtn.setAttribute("aria-expanded", "true");
  }
  function closeMenu() {
    app.classList.remove("nav-open");
    scrim.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
  }
  menuBtn.addEventListener("click", () =>
    app.classList.contains("nav-open") ? closeMenu() : openMenu(),
  );
  scrim.addEventListener("click", closeMenu);
  // Tapping a track on mobile should keep the drawer open so the user can pick a subtopic.
  rail.addEventListener("click", (e) => {
    if (
      e.target.closest(".rail-item") &&
      window.matchMedia("(max-width: 960px)").matches
    ) {
      setTimeout(openMenu, 0);
    }
  });

  // ---------- Theme ----------
  const themeToggle = $("#themeToggle");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeToggle.textContent = theme === "light" ? "☀️" : "🌙";
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
  }
  themeToggle.addEventListener("click", () =>
    applyTheme(
      document.documentElement.getAttribute("data-theme") === "light"
        ? "dark"
        : "light",
    ),
  );
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch {}
  applyTheme(savedTheme || "dark");

  // ---------- Reset ----------
  $("#resetBtn").addEventListener("click", () => {
    if (!Object.keys(status).length) return toast("Nothing to reset yet.");
    if (
      !confirm(
        "Reset all progress? This clears every status and checklist tick.",
      )
    )
      return;
    status = {};
    save(STATUS_KEY, status);
    route();
    toast("Progress reset.");
  });

  // ---------- Toast ----------
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
  }

  // ---------- Boot ----------
  window.addEventListener("hashchange", route);
  route();
})();
