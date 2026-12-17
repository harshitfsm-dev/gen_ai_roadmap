/* GenAI Roadmap — interactivity + persistence */
(function () {
  "use strict";

  const STORE_KEY = "genai-roadmap-progress-v1";
  const THEME_KEY = "genai-roadmap-theme";
  const COLLAPSE_KEY = "genai-roadmap-collapsed";

  // ---- State ----
  const allItems = ROADMAP.flatMap((s) => s.items.map((i) => i.id));
  let done = loadSet(STORE_KEY);
  let collapsed = loadSet(COLLAPSE_KEY);
  let activeFilter = "all";
  let query = "";

  function loadSet(key) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "[]");
      return new Set(Array.isArray(raw) ? raw : []);
    } catch {
      return new Set();
    }
  }
  function saveSet(key, set) {
    try {
      localStorage.setItem(key, JSON.stringify([...set]));
    } catch {}
  }

  // ---- Render ----
  const content = document.getElementById("content");

  const CHECK_SVG = '<svg viewBox="0 0 20 20"><path d="M4 10l4 4 8-9"/></svg>';

  function render() {
    content.innerHTML = ROADMAP.map(renderSection).join("");
    bindCards();
    applyFilter();
    updateDashboard();
  }

  function renderSection(sec) {
    const isCollapsed = collapsed.has(sec.id) ? " collapsed" : "";
    return `
      <section class="section${isCollapsed}" data-section="${sec.id}">
        <div class="section-head" data-toggle="${sec.id}">
          <div class="section-icon">${sec.icon}</div>
          <div class="section-title-wrap">
            <h2 class="section-title">${esc(sec.title)}</h2>
            <p class="section-blurb">${esc(sec.blurb)}</p>
          </div>
          <div class="section-meta">
            <div class="mini-bar"><div class="mini-fill" data-mini="${sec.id}"></div></div>
            <span class="mini-count" data-count="${sec.id}">0/0</span>
            <span class="caret">▼</span>
          </div>
        </div>
        <div class="section-body">
          ${sec.items.map(renderCard).join("")}
        </div>
      </section>`;
  }

  function renderCard(item) {
    const isDone = done.has(item.id) ? " done" : "";
    const tags = (item.tags || [])
      .map((t) => `<span class="tag">#${esc(t)}</span>`)
      .join("");
    const points = (item.points || []).length
      ? `<ul class="points">${item.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`
      : "";
    const wf = item.workflow ? renderWorkflow(item.workflow) : "";
    const chart = item.chart ? renderChart(item.chart) : "";
    const chartLabels = item.chart ? item.chart.rows.map((r) => r.label) : [];
    const haystack = [
      item.name,
      ...(item.tags || []),
      ...(item.points || []),
      ...chartLabels,
      item.workflow && item.workflow.title,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return `
      <article class="card${isDone}${item.wide ? " card-wide" : ""}" data-id="${item.id}" data-search="${esc(haystack)}" tabindex="0" role="button" aria-pressed="${done.has(item.id)}">
        <span class="check" aria-hidden="true">${CHECK_SVG}</span>
        <h3 class="card-title">${esc(item.name)}${item.badge ? ` <span class="badge">${esc(item.badge)}</span>` : ""}</h3>
        ${tags ? `<div class="tags">${tags}</div>` : ""}
        ${chart}
        ${points}
        ${wf}
      </article>`;
  }

  function chartTier(value) {
    if (value >= 14) return "high";
    if (value >= 7) return "mid";
    return "low";
  }

  function renderChart(chart) {
    const max = Math.max(...chart.rows.map((r) => r.value));
    const total = chart.rows.reduce((sum, r) => sum + r.value, 0);
    const rows = chart.rows
      .map((r) => {
        const tier = chartTier(r.value);
        const width = Math.round((r.value / max) * 100);
        return `
          <li class="chart-row" data-tier="${tier}">
            <div class="chart-label">
              <span class="chart-name">${esc(r.label)}</span>
              ${r.hint ? `<span class="chart-hint">${esc(r.hint)}</span>` : ""}
            </div>
            <div class="chart-track" role="img" aria-label="${esc(r.label)}: ${r.value}%">
              <div class="chart-bar" style="--w:${width}%"></div>
            </div>
            <span class="chart-value">${r.value}%</span>
          </li>`;
      })
      .join("");
    return `
      <div class="chart">
        <div class="chart-head">
          <span class="chart-title">${esc(chart.title)}</span>
          <span class="chart-legend">
            <i class="dot" data-tier="high"></i>Core focus
            <i class="dot" data-tier="mid"></i>Supporting
            <i class="dot" data-tier="low"></i>Light touch
          </span>
        </div>
        <ul class="chart-rows">${rows}</ul>
        <div class="chart-foot">Total ${total}%</div>
      </div>`;
  }

  function renderWorkflow(wf) {
    const steps = wf.steps
      .map(
        (s, i) =>
          `${i ? '<span class="wf-arrow">→</span>' : ""}<span class="wf-step">${esc(s)}</span>`,
      )
      .join("");
    return `<div class="wf"><div class="wf-title">Workflow · ${esc(wf.title)}</div><div class="wf-flow">${steps}</div></div>`;
  }

  function esc(s) {
    return String(s).replace(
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

  // ---- Interactions ----
  function bindCards() {
    content.querySelectorAll(".card").forEach((card) => {
      card.addEventListener("click", () => toggle(card));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle(card);
        }
      });
    });
    content.querySelectorAll("[data-toggle]").forEach((head) => {
      head.addEventListener("click", () => {
        const id = head.getAttribute("data-toggle");
        const sec = head.closest(".section");
        sec.classList.toggle("collapsed");
        if (sec.classList.contains("collapsed")) collapsed.add(id);
        else collapsed.delete(id);
        saveSet(COLLAPSE_KEY, collapsed);
      });
    });
  }

  function toggle(card) {
    const id = card.getAttribute("data-id");
    const nowDone = !done.has(id);
    if (nowDone) {
      done.add(id);
      card.classList.add("done");
      burstConfetti(card);
    } else {
      done.delete(id);
      card.classList.remove("done");
    }
    card.setAttribute("aria-pressed", String(nowDone));
    saveSet(STORE_KEY, done);
    updateDashboard();
    applyFilter();
    maybeCelebrate();
  }

  // ---- Dashboard ----
  function updateDashboard() {
    const total = allItems.length;
    const completed = allItems.filter((id) => done.has(id)).length;
    const pct = total ? Math.round((completed / total) * 100) : 0;

    const ring = document.querySelector(".ring-fg");
    const circ = 2 * Math.PI * 52;
    ring.style.strokeDashoffset = String(circ - (circ * pct) / 100);
    document.getElementById("ringPct").textContent = pct + "%";
    document.getElementById("statDone").textContent = completed;
    document.getElementById("statTotal").textContent = total;
    document.getElementById("trackFill").style.width = pct + "%";

    let sectionsDone = 0;
    ROADMAP.forEach((sec) => {
      const ids = sec.items.map((i) => i.id);
      const d = ids.filter((id) => done.has(id)).length;
      const mini = document.querySelector(`[data-mini="${sec.id}"]`);
      const count = document.querySelector(`[data-count="${sec.id}"]`);
      if (mini)
        mini.style.width = (ids.length ? (d / ids.length) * 100 : 0) + "%";
      if (count) count.textContent = `${d}/${ids.length}`;
      if (ids.length && d === ids.length) sectionsDone++;
    });
    document.getElementById("statStreak").textContent = sectionsDone;

    const cap = document.getElementById("trackCaption");
    if (pct === 0)
      cap.textContent = "Start checking off topics to build momentum.";
    else if (pct === 100)
      cap.textContent = "🎉 Interview-ready. Every item is complete!";
    else if (pct >= 75)
      cap.textContent = "Almost there — strong candidate territory.";
    else if (pct >= 40) cap.textContent = "Great pace. Keep the streak going.";
    else cap.textContent = `${completed} of ${total} done. You're on your way.`;
  }

  // ---- Filter + search ----
  function applyFilter() {
    content.querySelectorAll(".card").forEach((card) => {
      const id = card.getAttribute("data-id");
      const isDone = done.has(id);
      const matchFilter =
        activeFilter === "all" ||
        (activeFilter === "done" && isDone) ||
        (activeFilter === "todo" && !isDone);
      const matchSearch =
        !query || card.getAttribute("data-search").includes(query);
      card.classList.toggle("hidden", !(matchFilter && matchSearch));
    });
    content.querySelectorAll(".section").forEach((sec) => {
      const anyVisible = sec.querySelectorAll(".card:not(.hidden)").length > 0;
      sec.classList.toggle("all-hidden", !anyVisible);
    });
  }

  document.getElementById("filterChips").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    document
      .querySelectorAll(".chip")
      .forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeFilter = chip.getAttribute("data-filter");
    applyFilter();
  });

  let searchTimer;
  document.getElementById("search").addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    const val = e.target.value.trim().toLowerCase();
    searchTimer = setTimeout(() => {
      query = val;
      applyFilter();
    }, 120);
  });

  // ---- Reset ----
  document.getElementById("resetBtn").addEventListener("click", () => {
    if (!done.size) {
      toast("Nothing to reset yet.");
      return;
    }
    if (!confirm("Reset all progress? This clears every checkmark.")) return;
    done = new Set();
    saveSet(STORE_KEY, done);
    content.querySelectorAll(".card.done").forEach((c) => {
      c.classList.remove("done");
      c.setAttribute("aria-pressed", "false");
    });
    updateDashboard();
    applyFilter();
    toast("Progress reset.");
  });

  // ---- Theme ----
  const themeToggle = document.getElementById("themeToggle");
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeToggle.querySelector(".theme-icon").textContent =
      theme === "light" ? "☀️" : "🌙";
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
  }
  themeToggle.addEventListener("click", () => {
    const next =
      document.documentElement.getAttribute("data-theme") === "light"
        ? "dark"
        : "light";
    applyTheme(next);
  });
  applyTheme(localStorage.getItem(THEME_KEY) || "dark");

  // ---- Back to top ----
  const toTop = document.getElementById("toTop");
  window.addEventListener("scroll", () => {
    toTop.classList.toggle("show", window.scrollY > 500);
  });
  toTop.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" }),
  );

  // ---- Toast ----
  let toastTimer;
  function toast(msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }

  // ---- Celebration on 100% ----
  let celebrated = done.size === allItems.length && done.size > 0;
  function maybeCelebrate() {
    const complete = allItems.every((id) => done.has(id));
    if (complete && !celebrated) {
      celebrated = true;
      toast("🎉 All topics complete — you're interview-ready!");
      for (let i = 0; i < 60; i++) setTimeout(() => bigConfetti(), i * 20);
    }
    if (!complete) celebrated = false;
  }

  // ---- Confetti ----
  const COLORS = ["#6d8bff", "#a66bff", "#22d3a8", "#ffd166", "#ff6b9d"];
  function burstConfetti(card) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = card.getBoundingClientRect();
    const x = rect.left + 24,
      y = rect.top + 26;
    for (let i = 0; i < 14; i++) spawnPiece(x, y, 40);
  }
  function bigConfetti() {
    spawnPiece(Math.random() * window.innerWidth, -10, 120, true);
  }
  function spawnPiece(x, y, spread, fall) {
    const p = document.createElement("div");
    p.className = "burst";
    p.style.background = COLORS[(Math.random() * COLORS.length) | 0];
    p.style.left = x + "px";
    p.style.top = y + "px";
    document.body.appendChild(p);
    const angle = Math.random() * Math.PI * 2;
    const dist = fall ? 0 : Math.random() * spread + 20;
    const dx = Math.cos(angle) * dist;
    const dy = fall ? window.innerHeight + 40 : Math.sin(angle) * dist - 30;
    const rot = Math.random() * 720 - 360 + "deg";
    const dur = fall ? 1400 + Math.random() * 1200 : 700 + Math.random() * 400;
    p.animate(
      [
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${rot})`, opacity: 0 },
      ],
      { duration: dur, easing: "cubic-bezier(.2,.6,.3,1)" },
    ).onfinish = () => p.remove();
  }

  // ---- Boot ----
  render();
})();
