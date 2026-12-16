// Interactive Taxonomy Explorer, Sunburst Phylogenetic SVG, Benchmark Table, Authentic Figures & Compare Drawer
(function () {
  const SYSTEMS = window.TAXONOMY_SYSTEMS;

  const state = {
    view: "tree",
    selectedId: "hifive",
    pinned: [],
    search: "",
    fInput: "",
    fEngine: "",
    fPayload: "",
    fIface: "",
    sortCol: "year",
    sortDir: -1
  };

  // Check URL hash for deep link (e.g. #starlet, #catalyst, #grass)
  const initHash = window.location.hash.replace("#", "").trim().toLowerCase();
  if (initHash && SYSTEMS.some(s => s.id === initHash)) {
    state.selectedId = initHash;
  }

  const explorerEl = document.getElementById("explorerContainer");
  const detailEl = document.getElementById("detailPane");
  const matchEl = document.getElementById("matchCount");
  const drawerEl = document.getElementById("compareDrawer");
  const compareCardsEl = document.getElementById("compareCards");
  const compareCountEl = document.getElementById("compareCount");

  // Lightbox elements
  const lbModal = document.getElementById("lightboxModal");
  const lbTitle = document.getElementById("lightboxTitle");
  const lbImg = document.getElementById("lightboxImg");
  const lbCaption = document.getElementById("lightboxCaption");
  const lbPaperLink = document.getElementById("lightboxPaperLink");
  const lbClose = document.getElementById("lightboxClose");

  function openLightbox(s) {
    if (!s || !s.fig) return;
    lbTitle.textContent = `${s.name} (${s.venue}, ${s.year})`;
    lbImg.src = s.fig;
    lbImg.alt = s.figCaption || s.name;
    lbCaption.textContent = s.figCaption || "";
    lbPaperLink.href = s.paperUrl || "#";
    lbPaperLink.textContent = s.doi ? `Open Paper (DOI) ↗` : `Open Source / Paper ↗`;
    lbModal.classList.add("open");
  }

  function closeLightbox() {
    lbModal.classList.remove("open");
  }

  lbClose.onclick = closeLightbox;
  lbModal.onclick = (e) => { if (e.target === lbModal) closeLightbox(); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  function ifaceClass(iface) {
    if (iface.startsWith("Pre")) return "if-Pre";
    if (iface === "Styling") return "if-Styling";
    if (iface.startsWith("Filter")) return "if-Filter";
    return "part5";
  }

  function renderPills(s) {
    if (s.input === "Declarative") {
      return `
        <span class="pill part5">${s.engine}</span>
        <span class="pill part5">${s.payload}</span>
        <span class="pill part5">${s.iface}</span>
      `;
    }
    return `
      <span class="pill eng-${s.engine}" title="Execution Engine">${s.engine}</span>
      <span class="pill pay-${s.payload}" title="Served Payload">${s.payload}</span>
      <span class="pill idx-${s.index}" title="Index">${s.index}</span>
      <span class="pill ${ifaceClass(s.iface)}" title="Exploration Interface">${s.iface}</span>
      <span class="pill rnd-${s.render}" title="Rendering">${s.render}</span>
    `;
  }

  function getFiltered() {
    const q = state.search.trim().toLowerCase();
    return SYSTEMS.filter(s => {
      if (state.fInput && s.input !== state.fInput) return false;
      if (state.fEngine && s.engine !== state.fEngine) return false;
      if (state.fPayload && s.payload !== state.fPayload) return false;
      if (state.fIface && s.iface !== state.fIface) return false;
      if (q) {
        const hay = `${s.name} ${s.venue} ${s.year} ${s.comm} ${s.input} ${s.engine} ${s.payload} ${s.index} ${s.iface} ${s.mechanism} ${s.summary} ${s.dataset} ${s.doi || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function selectSystem(id) {
    state.selectedId = id;
    history.replaceState(null, "", "#" + id);
    renderDetail();
    explorerEl.querySelectorAll("[data-sysid]").forEach(el => {
      el.classList.toggle("active", el.getAttribute("data-sysid") === id);
    });
  }

  function togglePin(id) {
    const idx = state.pinned.indexOf(id);
    if (idx >= 0) {
      state.pinned.splice(idx, 1);
    } else {
      if (state.pinned.length >= 3) state.pinned.shift();
      state.pinned.push(id);
    }
    renderDetail();
    renderCompareDrawer();
  }

  function renderCompareDrawer() {
    compareCountEl.textContent = state.pinned.length;
    if (state.pinned.length === 0) {
      drawerEl.classList.remove("open");
      document.body.classList.remove("drawer-open");
      return;
    }
    drawerEl.classList.add("open");
    document.body.classList.add("drawer-open");
    compareCardsEl.innerHTML = state.pinned.map(id => {
      const s = SYSTEMS.find(x => x.id === id);
      return `
        <div class="compare-card">
          <h4><span>${s.name} (${s.year})</span><button type="button" data-unpin="${s.id}" title="Remove">&times;</button></h4>
          <div><strong>Path:</strong> ${s.input} &rarr; ${s.engine} &rarr; ${s.payload} &rarr; ${s.index} &rarr; ${s.iface} &rarr; ${s.render}</div>
          <div><strong>Scale:</strong> ${s.dataset}</div>
          <div><strong>Speed:</strong> ${s.latency}</div>
          <div><a href="${s.paperUrl}" target="_blank" rel="noopener" style="color:#93c5fd;text-decoration:underline">${s.paperLabel} &nearr;</a></div>
        </div>
      `;
    }).join("");
    compareCardsEl.querySelectorAll("[data-unpin]").forEach(b => {
      b.onclick = () => togglePin(b.getAttribute("data-unpin"));
    });
  }

  // ---- Render Right Detail, Authentic Figure & DOI Pane ----
  function renderDetail() {
    const s = SYSTEMS.find(x => x.id === state.selectedId) || SYSTEMS[0];
    const isPinned = state.pinned.includes(s.id);

    const primaryBtnText = s.doi
      ? `Open Paper (DOI) &nearr;`
      : (s.paperUrl && s.paperUrl.includes("arxiv.org") ? `Open Paper (arXiv) &nearr;` : `Official Website / Docs &nearr;`);

    const figureHtml = s.fig
      ? `
        <div class="figure-card">
          <div class="figure-topbar">
            <span class="figure-kind-tag">${s.figKind || "Author Figure"}</span>
            <button type="button" id="btnZoomFig" class="btn-zoom-fig">Zoom Full Size &#x2922;</button>
          </div>
          <div class="figure-stage" id="figStage" title="Click to inspect full resolution">
            <img src="${s.fig}" alt="${s.figCaption || s.name}" loading="eager" />
          </div>
          <div class="figure-caption">${s.figCaption}</div>
        </div>
      `
      : `
        <div class="figure-card">
          <div class="figure-topbar">
            <span class="figure-kind-tag">External Reference</span>
          </div>
          <div class="figure-unavailable">
            <strong>Inspect Original Figures at Source</strong>
            ${s.noFigReason}
          </div>
        </div>
      `;

    const citeLinkHtml = s.paperUrl
      ? `<div style="margin-top:4px"><a href="${s.paperUrl}" target="_blank" rel="noopener">${s.doi ? "https://doi.org/" + s.doi : s.paperUrl} &nearr;</a></div>`
      : "";

    detailEl.innerHTML = `
      <div class="detail-top">
        <div>
          <h2>${s.name}</h2>
          <div class="detail-meta">
            <span class="comm-dot comm-${s.comm}"></span>
            <strong>${s.comm}</strong> &middot; ${s.venue} (${s.year}) &middot; Input: <strong>${s.input}</strong>
          </div>
        </div>
        <button type="button" id="btnPin" class="btn-compare ${isPinned ? "pinned" : ""}">
          ${isPinned ? "&#10003; Pinned" : "+ Compare"}
        </button>
      </div>

      <div class="detail-badges">${renderPills(s)}</div>

      <div class="action-links">
        <a href="${s.paperUrl}" target="_blank" rel="noopener" class="btn-link-primary">${primaryBtnText}</a>
        ${s.projectUrl ? `<a href="${s.projectUrl}" target="_blank" rel="noopener" class="btn-link-secondary">Project / Code / Demo &nearr;</a>` : ""}
      </div>

      ${figureHtml}

      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-label">Largest Dataset Evaluated</div>
          <div class="metric-val">${s.dataset}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Reported Latency / Runtime</div>
          <div class="metric-val">${s.latency}</div>
        </div>
        <div class="metric-card wide">
          <div class="metric-label">Core Mechanism</div>
          <div class="metric-val" style="font-family:inherit;font-size:0.83rem">${s.mechanism}</div>
        </div>
      </div>

      <p class="paper-blurb">${s.summary}</p>
      <div class="paper-cite">
        <strong>Reference:</strong> ${s.cite}
        ${citeLinkHtml}
      </div>
    `;

    detailEl.querySelector("#btnPin").onclick = () => togglePin(s.id);
    if (s.fig) {
      detailEl.querySelector("#btnZoomFig").onclick = () => openLightbox(s);
      detailEl.querySelector("#figStage").onclick = () => openLightbox(s);
    }
  }

  // ---- VIEW 1: TAXONOMY TREE VIEW ----
  function renderTreeView(list) {
    const sections = [
      { key: "Vector",      cls: "vec", title: "Part 2 — Vector Data", sub: "Points, trajectories, polygons & vector tiles", frontiers: [] },
      { key: "Raster",      cls: "ras", title: "Part 3 — Raster Data", sub: "Satellite imagery, DEMs & scientific arrays", frontiers: ["Open frontier: Raster → GPU → Aggregates (GPU-native interactive raster cubes)", "Data-model narrow: Raster → Distributed / CPU → Features (derived contours only)"] },
      { key: "3D",          cls: "d3",  title: "Part 4 — 3D Geospatial Data", sub: "LiDAR point clouds & semantic 3D city models", frontiers: ["Open frontier: 3D → Distributed / CPU → Aggregates (distributed 3D volumetric cubes)"] },
      { key: "Declarative", cls: "dec", title: "Part 5 — Declarative Languages, HCI & AI Authoring", sub: "Orthogonal specification, compilation & LLM/accessibility layer", frontiers: [] }
    ];

    let html = "";
    for (const sec of sections) {
      const items = list.filter(s => s.input === sec.key);
      if (!items.length) continue;

      const groups = [];
      for (const s of items) {
        const sig = `${s.engine}|${s.payload}|${s.index}|${s.iface}|${s.render}`;
        const existing = groups.find(g => g.sig === sig);
        if (existing) existing.items.push(s);
        else groups.push({ sig, sample: s, items: [s] });
      }

      html += `<div class="mod-section">
        <div class="mod-header ${sec.cls}">
          <span>${sec.title} (${items.length})</span>
          <small>${sec.sub}</small>
        </div>`;

      for (const g of groups) {
        html += `<div class="tree-group">
          <div class="sig-pills">${renderPills(g.sample)}</div>
          <div class="sys-chips">
            ${g.items.map(s => `
              <button type="button" class="sys-chip ${s.id === state.selectedId ? "active" : ""}" data-sysid="${s.id}">
                <span class="comm-dot comm-${s.comm}" title="${s.comm}"></span>
                ${s.name} <span class="yr">'${String(s.year).slice(2)}</span>
              </button>
            `).join("")}
          </div>
        </div>`;
      }

      for (const fr of sec.frontiers) {
        html += `<div class="frontier-row">&#9676; ${fr}</div>`;
      }
      html += `</div>`;
    }

    explorerEl.innerHTML = html || `<p style="color:var(--muted);padding:20px;text-align:center">No systems match the current filters.</p>`;
    explorerEl.querySelectorAll(".sys-chip").forEach(btn => {
      btn.onclick = () => selectSystem(btn.getAttribute("data-sysid"));
    });
  }

  // ---- VIEW 2: INTERACTIVE 2-RING SUNBURST + PHYLOGENETIC SVG ----
  function renderRadialView(list) {
    const cx = 360, cy = 360;
    const R0 = 37, R1 = 96, R2 = 156, R5 = 232, Rlbl = 242;

    const order = ["Raster", "3D", "Declarative", "Vector"];
    const meta = {
      Vector:      { r1: "#9ec3ee", eng: { Distributed: "#b4d2f3", CPU: "#cce1f8", GPU: "#e3effc" }, acc: "#1f4e8c", bg: "#f1f6fd" },
      Raster:      { r1: "#e9a9c7", eng: { Distributed: "#f0bed5", CPU: "#f6d5e4", GPU: "#fce9f2" }, acc: "#8e295a", bg: "#fdf3f8" },
      "3D":        { r1: "#97d9b9", eng: { Distributed: "#b0e5ca", CPU: "#cbefde", GPU: "#e5f7ee" }, acc: "#1c6b48", bg: "#f1fbf6" },
      Declarative: { r1: "#c1ade4", eng: { Grammars: "#d2c2ec", "LLM & HCI": "#e8dffa" },            acc: "#56368a", bg: "#f6f2fc" }
    };

    const ordered = [];
    for (const sec of order) {
      ordered.push(...list.filter(s => s.input === sec));
    }
    if (!ordered.length) {
      explorerEl.innerHTML = `<p style="color:var(--muted);padding:20px;text-align:center">No systems match the current filters.</p>`;
      return;
    }

    const n = ordered.length;
    const step = 360 / n;
    const pt = (r, deg) => {
      const rad = (deg * Math.PI) / 180;
      return [cx + r * Math.cos(rad), cy - r * Math.sin(rad)];
    };
    const arcPath = (rIn, rOut, aLo, aHi) => {
      const large = (aHi - aLo) > 180 ? 1 : 0;
      const [x1, y1] = pt(rOut, aLo), [x2, y2] = pt(rOut, aHi);
      const [x3, y3] = pt(rIn, aHi), [x4, y4] = pt(rIn, aLo);
      return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOut} ${rOut} 0 ${large} 0 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rIn} ${rIn} 0 ${large} 1 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
    };

    const items = ordered.map((s, i) => ({ s, ang: 90 - (i + 0.5) * step }));

    let svgParts = [];
    let svgLabels = [];
    for (const sec of order) {
      const sItems = items.filter(x => x.s.input === sec);
      if (!sItems.length) continue;
      const aHi = Math.max(...sItems.map(x => x.ang)) + step * 0.5;
      const aLo = Math.min(...sItems.map(x => x.ang)) - step * 0.5;
      const m = meta[sec];
      svgParts.push(`<path d="${arcPath(R2, R5, aLo, aHi)}" fill="${m.bg}" stroke="#fff" stroke-width="1.2"/>`);
      svgParts.push(`<path d="${arcPath(R0, R1, aLo, aHi)}" fill="${m.r1}" stroke="#fff" stroke-width="1.8"/>`);
      const midS = (aLo + aHi) / 2;
      const [lx, ly] = pt(R0 + (R1 - R0) * 0.54, midS);
      const secLbl = sec === "Declarative" ? "Decl./AI" : sec;
      svgLabels.push(
        `<text x="${lx.toFixed(1)}" y="${(ly - 5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-weight="700" fill="${m.acc}">${secLbl}</text>` +
        `<text x="${lx.toFixed(1)}" y="${(ly + 6).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="8.2" font-weight="600" fill="${m.acc}">(${sItems.length})</text>`
      );

      const engs = [...new Set(sItems.map(x => x.s.engine))];
      for (const eng of engs) {
        const eItems = sItems.filter(x => x.s.engine === eng);
        const eHi = Math.max(...eItems.map(x => x.ang)) + step * 0.5;
        const eLo = Math.min(...eItems.map(x => x.ang)) - step * 0.5;
        const fill2 = m.eng[eng] || m.r1;
        svgParts.push(`<path d="${arcPath(R1, R2, eLo, eHi)}" fill="${fill2}" stroke="#fff" stroke-width="1.2"/>`);
        const midE = (eLo + eHi) / 2;
        const [ex, ey] = pt((R1 + R2) / 2, midE);
        const spanE = eHi - eLo;
        const shortE = eng === "Distributed" && spanE < 28 ? "Dist." : (eng === "LLM & HCI" ? "LLM/HCI" : eng);
        svgLabels.push(
          `<text x="${ex.toFixed(1)}" y="${(ey - 4.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="8.4" font-weight="700" fill="${m.acc}">${shortE}</text>` +
          `<text x="${ex.toFixed(1)}" y="${(ey + 5.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="7.6" font-weight="600" fill="${m.acc}">(${eItems.length})</text>`
        );

        for (const it of eItems) {
          const [bx0, by0] = pt(R2, midE * 0.25 + it.ang * 0.75);
          const [bm1, bm2] = pt((R2 + R5) * 0.5, it.ang);
          const [bx1, by1] = pt(R5, it.ang);
          svgParts.push(`<path d="M ${bx0.toFixed(1)} ${by0.toFixed(1)} Q ${bm1.toFixed(1)} ${bm2.toFixed(1)} ${bx1.toFixed(1)} ${by1.toFixed(1)}" fill="none" stroke="#94a3b8" stroke-width="0.9"/>`);
        }
      }
    }

    svgParts.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="#fff" stroke="#1c2833" stroke-width="1.8"/>`);
    svgParts.push(`<text x="${cx}" y="${cy - 5}" text-anchor="middle" font-size="9" font-weight="800" fill="#1c2833">Geospatial</text>`);
    svgParts.push(`<text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="9" font-weight="800" fill="#1c2833">Vis.</text>`);
    svgParts.push(...svgLabels);

    for (const { s, ang } of items) {
      const [dx, dy] = pt(R5, ang);
      const [tx, ty] = pt(Rlbl, ang);
      const norm = ((ang % 360) + 360) % 360;
      const flip = norm > 90 && norm < 270;
      const rot = flip ? -(norm - 180) : -norm;
      const anchor = flip ? "end" : "start";
      const dotFill = s.render === "Server" ? "#d96236" : (s.render === "Client" ? "#ffffff" : "#6e46a6");
      const dotStroke = s.render === "Server" ? "#ffffff" : (s.render === "Client" ? "#1e8a7a" : "#ffffff");
      const isAct = s.id === state.selectedId ? "active" : "";
      svgParts.push(`
        <g class="radial-leaf ${isAct}" data-sysid="${s.id}">
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="3.6" fill="${dotFill}" stroke="${dotStroke}" stroke-width="1.4"/>
          <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${rot.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})" text-anchor="${anchor}" dominant-baseline="central" font-size="8.6" fill="${isAct ? "#0f172a" : "#334155"}">${s.name} '${String(s.year).slice(2)}</text>
        </g>
      `);
    }

    explorerEl.innerHTML = `
      <div class="radial-wrap">
        <svg viewBox="0 0 720 720" role="img" aria-label="Interactive sunburst phylogenetic taxonomy">
          ${svgParts.join("")}
        </svg>
        <div class="radial-hint">
          Click any system around the perimeter to inspect its authentic author figure, published benchmarks &amp; DOI link.
          Rim dot: <strong style="color:#d96236">&#9679; Server</strong> &middot; <strong style="color:#1e8a7a">&#9675; Client</strong> &middot; <strong style="color:#6e46a6">&#9679; Authoring</strong>.
        </div>
      </div>
    `;
    explorerEl.querySelectorAll(".radial-leaf").forEach(g => {
      g.onclick = () => selectSystem(g.getAttribute("data-sysid"));
    });
  }

  // ---- VIEW 3: SORTABLE BENCHMARK TABLE ----
  function renderTableView(list) {
    const sorted = [...list].sort((a, b) => {
      const av = a[state.sortCol] ?? "", bv = b[state.sortCol] ?? "";
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * state.sortDir;
      return String(av).localeCompare(String(bv)) * state.sortDir;
    });

    const th = (col, lbl) => `<th data-sort="${col}">${lbl} ${state.sortCol === col ? (state.sortDir > 0 ? "▲" : "▼") : ""}</th>`;
    explorerEl.innerHTML = `
      <div class="bench-table-wrap">
        <table class="bench-table">
          <thead>
            <tr>
              ${th("name", "System")}
              ${th("year", "Year")}
              ${th("input", "Input")}
              ${th("engine", "Engine")}
              ${th("dataset", "Largest Dataset")}
              ${th("latency", "Reported Speed")}
              <th>Link</th>
            </tr>
          </thead>
          <tbody>
            ${sorted.map(s => `
              <tr class="${s.id === state.selectedId ? "active" : ""}" data-sysid="${s.id}">
                <td><span class="comm-dot comm-${s.comm}"></span> <strong>${s.name}</strong><br><small style="color:var(--muted)">${s.venue}</small></td>
                <td>${s.year}</td>
                <td>${s.input}</td>
                <td>${s.engine}</td>
                <td>${s.dataset}</td>
                <td>${s.latency}</td>
                <td><a class="table-doi-link" href="${s.paperUrl}" target="_blank" rel="noopener">${s.doi ? "DOI ↗" : (s.paperUrl.includes("arxiv") ? "arXiv ↗" : "Docs ↗")}</a></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
    explorerEl.querySelectorAll("th[data-sort]").forEach(h => {
      h.onclick = () => {
        const col = h.getAttribute("data-sort");
        if (state.sortCol === col) state.sortDir *= -1;
        else { state.sortCol = col; state.sortDir = col === "year" ? -1 : 1; }
        renderExplorer();
      };
    });
    explorerEl.querySelectorAll(".table-doi-link").forEach(a => {
      a.onclick = (e) => e.stopPropagation();
    });
    explorerEl.querySelectorAll("tbody tr").forEach(tr => {
      tr.onclick = () => selectSystem(tr.getAttribute("data-sysid"));
    });
  }

  function renderExplorer() {
    const list = getFiltered();
    matchEl.textContent = `${list.length} of ${SYSTEMS.length} entries`;
    if (state.view === "tree") renderTreeView(list);
    else if (state.view === "radial") renderRadialView(list);
    else renderTableView(list);
  }

  // ---- Wire Controls ----
  document.querySelectorAll(".view-tab").forEach(tab => {
    tab.onclick = () => {
      state.view = tab.getAttribute("data-view");
      document.querySelectorAll(".view-tab").forEach(t => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      renderExplorer();
    };
  });

  document.getElementById("searchInput").oninput = (e) => { state.search = e.target.value; renderExplorer(); };
  document.getElementById("filterInput").onchange = (e) => { state.fInput = e.target.value; renderExplorer(); };
  document.getElementById("filterEngine").onchange = (e) => { state.fEngine = e.target.value; renderExplorer(); };
  document.getElementById("filterPayload").onchange = (e) => { state.fPayload = e.target.value; renderExplorer(); };
  document.getElementById("filterInterface").onchange = (e) => { state.fIface = e.target.value; renderExplorer(); };
  document.getElementById("btnReset").onclick = () => {
    state.search = ""; state.fInput = ""; state.fEngine = ""; state.fPayload = ""; state.fIface = "";
    document.getElementById("searchInput").value = "";
    document.getElementById("filterInput").value = "";
    document.getElementById("filterEngine").value = "";
    document.getElementById("filterPayload").value = "";
    document.getElementById("filterInterface").value = "";
    renderExplorer();
  };
  document.getElementById("btnClearCompare").onclick = () => { state.pinned = []; renderDetail(); renderCompareDrawer(); };

  renderExplorer();
  renderDetail();
})();
