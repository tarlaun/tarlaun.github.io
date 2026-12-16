// Interactive Proportional-Span Taxonomy Tree, Sunburst Phylogenetic SVG,
// Benchmark Table, Authentic Author Figures & Side-by-Side Compare Drawer
(function () {
  const SYSTEMS = window.TAXONOMY_SYSTEMS;

  const state = {
    view: "tree",
    selectedId: "hifive",
    pinned: [],
    // Subtree selection (from clicking any branch box or strip header)
    subtree: null, // { key, labelParts, match: { part?, eng?, pay?, idx?, iface?, rnd?, isOp? } }
    treeMode: "highlight", // "highlight" (full tree + dim others) | "isolate" (only matching subtree)
    // Toolbar filters
    search: "",
    fInput: "",
    fEngine: "",
    fPayload: "",
    fIface: "",
    sortCol: "year",
    sortDir: -1
  };

  // Exact proportional column layout matching SIGMOD 2027 Figure 1 (% of stage width)
  const COLS = {
    in:  [0.0,  7.8],
    en:  [9.2,  18.8],
    pa:  [20.2, 29.8],
    ix:  [31.2, 37.2],
    if_: [38.6, 49.8],
    rn:  [51.2, 57.8],
    sy:  [59.2, 100.0]
  };

  // Deep link via URL hash (e.g. #starlet, #viper, #sliderule)
  const initHash = window.location.hash.replace("#", "").trim().toLowerCase();
  if (initHash && SYSTEMS.some(s => s.id === initHash)) {
    state.selectedId = initHash;
  }

  const explorerEl = document.getElementById("explorerContainer");
  const detailEl = document.getElementById("detailPane");
  const matchEl = document.getElementById("matchCount");
  const subtreeBarEl = document.getElementById("subtreeBar");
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
  function closeLightbox() { lbModal.classList.remove("open"); }
  lbClose.onclick = closeLightbox;
  lbModal.onclick = (e) => { if (e.target === lbModal) closeLightbox(); };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

  function escHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function ifaceClass(iface) {
    if (iface === "Pan / zoom") return "if-Pan";
    if (iface === "Styling") return "if-Styling";
    if (iface.startsWith("Filter")) return "if-Filter";
    if (iface === "Operator") return "op-pill";
    return "part5";
  }

  function renderPills(s) {
    if (s.input === "Declarative") {
      return `
        <span class="pill part5">${escHtml(s.engine)}</span>
        <span class="pill part5">${escHtml(s.payload)}</span>
        <span class="pill part5">${escHtml(s.iface)}</span>
      `;
    }
    if (s.isOperator) {
      return `
        <span class="pill eng-${s.engine}" title="Execution Engine">${escHtml(s.engine)}</span>
        <span class="pill pay-${s.payload}" title="Served Payload">${escHtml(s.payload)}</span>
        <span class="pill op-pill" title="Non-interactive operator primitive">Operator: ${escHtml(s.opDesc)}</span>
      `;
    }
    return `
      <span class="pill eng-${s.engine}" title="Execution Engine">${escHtml(s.engine)}</span>
      <span class="pill pay-${s.payload}" title="Served Payload">${escHtml(s.payload)}</span>
      <span class="pill idx-${s.index}" title="Index">${escHtml(s.index)}</span>
      <span class="pill ${ifaceClass(s.iface)}" title="Exploration Interface">${escHtml(s.iface)}</span>
      <span class="pill rnd-${s.render}" title="Rendering">${escHtml(s.render)}</span>
    `;
  }

  function matchesSubtree(s, sub) {
    if (!sub) return true;
    const m = sub.match;
    if (m.part && s.input !== m.part) return false;
    if (m.eng && s.engine !== m.eng) return false;
    if (m.pay && s.payload !== m.pay) return false;
    if (m.idx && s.index !== m.idx) return false;
    if (m.iface && s.iface !== m.iface) return false;
    if (m.rnd && s.render !== m.rnd) return false;
    if (m.isOp !== undefined && Boolean(s.isOperator) !== m.isOp) return false;
    return true;
  }

  function hasActiveFilterOrSubtree() {
    return Boolean(
      state.subtree ||
      state.search.trim() ||
      state.fInput ||
      state.fEngine ||
      state.fPayload ||
      state.fIface
    );
  }

  function matchesSystem(s) {
    if (!matchesSubtree(s, state.subtree)) return false;
    if (state.fInput && s.input !== state.fInput) return false;
    if (state.fEngine && s.engine !== state.fEngine) return false;
    if (state.fPayload && s.payload !== state.fPayload) return false;
    if (state.fIface && s.iface !== state.fIface) return false;
    const q = state.search.trim().toLowerCase();
    if (q) {
      const hay = `${s.name} ${s.venue} ${s.year} ${s.comm} ${s.input} ${s.engine} ${s.payload} ${s.index} ${s.iface} ${s.opDesc || ""} ${s.mechanism} ${s.summary} ${s.dataset} ${s.doi || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function getFiltered() {
    return SYSTEMS.filter(matchesSystem);
  }

  function toggleSubtree(key, labelParts, matchObj) {
    if (state.subtree && state.subtree.key === key) {
      state.subtree = null;
    } else {
      state.subtree = { key, labelParts, match: matchObj };
      // Auto-select the first system inside this subtree if the current one isn't in it
      const firstMatch = SYSTEMS.find(s => matchesSubtree(s, state.subtree));
      if (firstMatch && !matchesSubtree(SYSTEMS.find(x => x.id === state.selectedId) || firstMatch, state.subtree)) {
        state.selectedId = firstMatch.id;
        history.replaceState(null, "", "#" + firstMatch.id);
        renderDetail();
      }
    }
    renderExplorer();
  }

  function selectSystem(id) {
    state.selectedId = id;
    history.replaceState(null, "", "#" + id);
    renderDetail();
    // Update active chip & selected-path highlight cleanly
    if (state.view === "tree") {
      updateTreeSelectedHighlight();
    } else {
      explorerEl.querySelectorAll("[data-sysid]").forEach(el => {
        el.classList.toggle("active", el.getAttribute("data-sysid") === id);
      });
    }
  }

  function togglePin(id) {
    const idx = state.pinned.indexOf(id);
    if (idx >= 0) state.pinned.splice(idx, 1);
    else {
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
      const pathStr = s.isOperator
        ? `${s.input} → ${s.engine} → ${s.payload} → [Operator: ${s.opDesc}]`
        : `${s.input} → ${s.engine} → ${s.payload} → ${s.index} → ${s.iface} → ${s.render}`;
      return `
        <div class="compare-card">
          <h4><span>${escHtml(s.name)} (${s.year})</span><button type="button" data-unpin="${s.id}" title="Remove">&times;</button></h4>
          <div><strong>Path:</strong> ${escHtml(pathStr)}</div>
          <div><strong>Scale:</strong> ${escHtml(s.dataset)}</div>
          <div><strong>Speed:</strong> ${escHtml(s.latency)}</div>
          <div><a href="${s.paperUrl}" target="_blank" rel="noopener" style="color:#93c5fd;text-decoration:underline">${escHtml(s.paperLabel)} &nearr;</a></div>
        </div>
      `;
    }).join("");
    compareCardsEl.querySelectorAll("[data-unpin]").forEach(b => {
      b.onclick = () => togglePin(b.getAttribute("data-unpin"));
    });
  }

  // ---- Subtree Status / Mode Toggle Bar ----
  function renderSubtreeBar(filteredList) {
    const active = hasActiveFilterOrSubtree();
    subtreeBarEl.classList.toggle("active", active);

    let crumbHtml = "";
    if (state.subtree) {
      const badges = state.subtree.labelParts
        .map(p => `<span class="crumb-badge">${escHtml(p)}</span>`)
        .join(`<span class="crumb-sep">&rsaquo;</span>`);
      crumbHtml = `<strong>Subtree:</strong> ${badges} <span class="crumb-count">(${filteredList.length} ${filteredList.length === 1 ? "entry" : "entries"})</span>`;
    } else if (active) {
      const parts = [];
      if (state.fInput) parts.push(`Input: ${state.fInput}`);
      if (state.fEngine) parts.push(`Engine: ${state.fEngine}`);
      if (state.fPayload) parts.push(`Payload: ${state.fPayload}`);
      if (state.fIface) parts.push(`Interface: ${state.fIface}`);
      if (state.search.trim()) parts.push(`"${state.search.trim()}"`);
      crumbHtml = `<strong>Filtered:</strong> ${parts.map(p => `<span class="crumb-badge">${escHtml(p)}</span>`).join(" ")} <span class="crumb-count">(${filteredList.length} ${filteredList.length === 1 ? "entry" : "entries"})</span>`;
    } else {
      crumbHtml = `<span class="hint-txt"><strong>Entire Tree (${SYSTEMS.length} entries):</strong> Click any colored branch box below to highlight or isolate its subtree; click any system chip to inspect its figure &amp; paper.</span>`;
    }

    const modeControls = state.view === "tree"
      ? `
        <div class="mode-toggle" role="group" aria-label="Subtree display mode">
          <button type="button" class="mode-btn ${state.treeMode === "highlight" ? "active" : ""}" data-mode="highlight" title="Keep the entire proportional tree visible and highlight matching branches">Highlight in Full Tree</button>
          <button type="button" class="mode-btn ${state.treeMode === "isolate" ? "active" : ""}" data-mode="isolate" title="Show only the selected subtree">Isolate Subtree</button>
        </div>
      `
      : "";

    const clearBtn = active
      ? `<button type="button" id="btnClearSubtree" class="btn-clear-sub">Show Entire Tree</button>`
      : "";

    subtreeBarEl.innerHTML = `
      <div class="subtree-crumb">${crumbHtml}</div>
      <div class="subtree-actions">${modeControls}${clearBtn}</div>
    `;

    subtreeBarEl.querySelectorAll(".mode-btn").forEach(btn => {
      btn.onclick = () => {
        state.treeMode = btn.getAttribute("data-mode");
        renderExplorer();
      };
    });
    const clr = subtreeBarEl.querySelector("#btnClearSubtree");
    if (clr) {
      clr.onclick = resetAll;
    }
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
            <span class="figure-kind-tag">${escHtml(s.figKind || "Author Figure")}</span>
            <button type="button" id="btnZoomFig" class="btn-zoom-fig">Zoom Full Size &#x2922;</button>
          </div>
          <div class="figure-stage" id="figStage" title="Click to inspect full resolution">
            <img src="${s.fig}" alt="${escHtml(s.figCaption || s.name)}" loading="eager" />
          </div>
          <div class="figure-caption">${escHtml(s.figCaption)}</div>
        </div>
      `
      : `
        <div class="figure-card">
          <div class="figure-topbar">
            <span class="figure-kind-tag">External Reference</span>
          </div>
          <div class="figure-unavailable">
            <strong>Inspect Original Figures at Source</strong>
            ${escHtml(s.noFigReason)}
          </div>
        </div>
      `;

    const citeLinkHtml = s.paperUrl
      ? `<div style="margin-top:4px"><a href="${s.paperUrl}" target="_blank" rel="noopener">${escHtml(s.doi ? "https://doi.org/" + s.doi : s.paperUrl)} &nearr;</a></div>`
      : "";

    detailEl.innerHTML = `
      <div class="detail-top">
        <div>
          <h2>${escHtml(s.name)}</h2>
          <div class="detail-meta">
            <span class="comm-dot comm-${s.comm}"></span>
            <strong>${escHtml(s.comm)}</strong> &middot; ${escHtml(s.venue)} (${s.year}) &middot; Input: <strong>${escHtml(s.input)}</strong>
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
          <div class="metric-val">${escHtml(s.dataset)}</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Reported Latency / Runtime</div>
          <div class="metric-val">${escHtml(s.latency)}</div>
        </div>
        <div class="metric-card wide">
          <div class="metric-label">Core Mechanism</div>
          <div class="metric-val" style="font-family:inherit;font-size:0.81rem">${escHtml(s.mechanism)}</div>
        </div>
      </div>

      <p class="paper-blurb">${escHtml(s.summary)}</p>
      <div class="paper-cite">
        <strong>Reference:</strong> ${escHtml(s.cite)}
        ${citeLinkHtml}
      </div>
    `;

    detailEl.querySelector("#btnPin").onclick = () => togglePin(s.id);
    if (s.fig) {
      detailEl.querySelector("#btnZoomFig").onclick = () => openLightbox(s);
      detailEl.querySelector("#figStage").onclick = () => openLightbox(s);
    }
  }

  // =========================================================================
  // VIEW 1: INTERACTIVE PROPORTIONAL-SPAN BRANCHING TREE (mirrors SIGMOD Fig 1)
  // =========================================================================
  function groupIdenticalPaths(rows) {
    const groups = [];
    for (const s of rows) {
      const sig = `${s.input}|${s.engine}|${s.payload}|${s.isOperator ? "OP:" + s.opDesc : s.index + "|" + s.iface + "|" + s.render}`;
      if (groups.length && groups[groups.length - 1].sig === sig) {
        groups[groups.length - 1].items.push(s);
      } else {
        groups.push({
          sig,
          part: s.input,
          eng: s.engine,
          pay: s.payload,
          idx: s.index,
          iface: s.iface,
          rnd: s.render,
          isOp: Boolean(s.isOperator),
          opDesc: s.opDesc || null,
          items: [s]
        });
      }
    }
    return groups;
  }

  function getRuns(arr, keyFn) {
    const out = [];
    if (!arr.length) return out;
    let start = 0;
    let cur = keyFn(arr[0]);
    for (let i = 1; i < arr.length; i++) {
      const v = keyFn(arr[i]);
      if (v !== cur) {
        out.push([start, i - 1, cur]);
        start = i;
        cur = v;
      }
    }
    out.push([start, arr.length - 1, cur]);
    return out;
  }

  function estimateGroupHeight(items) {
    // 2 rows if 3+ systems or long combined text, else crisp single row
    const totalChars = items.reduce((acc, s) => acc + s.name.length + 5, 0);
    if (items.length >= 3 || totalChars > 46) return 56;
    return 33;
  }

  function renderProportionalTreeView(filteredList) {
    const activeQuery = hasActiveFilterOrSubtree();
    const matchedIds = new Set(filteredList.map(s => s.id));
    const isolate = activeQuery && state.treeMode === "isolate";

    // Execution systems (Vector, Raster, 3D)
    const execPool = SYSTEMS.filter(s => s.input === "Vector" || s.input === "Raster" || s.input === "3D");
    const execToRender = isolate ? execPool.filter(s => matchedIds.has(s.id)) : execPool;

    const jointPool = SYSTEMS.filter(s => s.input === "Raster+Vector");
    const jointToRender = isolate ? jointPool.filter(s => matchedIds.has(s.id)) : jointPool;

    const declPool = SYSTEMS.filter(s => s.input === "Declarative");
    const declToRender = isolate ? declPool.filter(s => matchedIds.has(s.id)) : declPool;

    const modalities = ["Vector", "Raster", "3D"];
    const sections = [];
    for (const mod of modalities) {
      const rows = execToRender.filter(s => s.input === mod);
      if (rows.length) sections.push({ mod, groups: groupIdenticalPaths(rows) });
    }

    const boxes = [];
    const leaves = [];
    const svgPaths = [];
    const sepYs = [];
    const padInset = 2;
    const gapPart = 16;
    let y = 2;

    const addConn = (xL, yP, xR, childYs, pathKeys, isLit, isDim) => {
      const xl = xL * 10;
      const xr = xR * 10;
      const xm = 0.5 * (xl + xr);
      let d = "";
      if (childYs.length === 1) {
        d = `M ${xl.toFixed(1)} ${yP.toFixed(1)} L ${xr.toFixed(1)} ${childYs[0].toFixed(1)}`;
      } else {
        const ymin = Math.min(...childYs);
        const ymax = Math.max(...childYs);
        d = `M ${xl.toFixed(1)} ${yP.toFixed(1)} L ${xm.toFixed(1)} ${yP.toFixed(1)} M ${xm.toFixed(1)} ${ymin.toFixed(1)} L ${xm.toFixed(1)} ${ymax.toFixed(1)}`;
        for (const cy of childYs) {
          d += ` M ${xm.toFixed(1)} ${cy.toFixed(1)} L ${xr.toFixed(1)} ${cy.toFixed(1)}`;
        }
      }
      const cls = `ptree-conn${isLit ? " is-lit" : ""}${isDim ? " is-dim" : ""}`;
      svgPaths.push(`<path class="${cls}" data-ancestors="${escHtml(pathKeys.join(" "))}" d="${d}" vector-effect="non-scaling-stroke"/>`);
    };

    const selectedSys = SYSTEMS.find(s => s.id === state.selectedId);

    // Helper: check if a list of leaf groups contains any matched item
    const groupHasMatch = (grps) => grps.some(g => g.items.some(s => matchedIds.has(s.id)));
    const groupHasSelected = (grps) => Boolean(selectedSys && grps.some(g => g.items.some(s => s.id === selectedSys.id)));

    for (let sIdx = 0; sIdx < sections.length; sIdx++) {
      const { mod, groups } = sections[sIdx];
      if (sIdx > 0) {
        sepYs.push(y + gapPart * 0.5);
        y += gapPart;
      }

      for (const g of groups) {
        g.h = estimateGroupHeight(g.items);
        g.yt = y;
        g.yb = y + g.h;
        g.ym = y + g.h * 0.5;
        y += g.h;
      }

      const nPart = groups.reduce((a, g) => a + g.items.length, 0);
      const ytP = groups[0].yt + padInset;
      const ybP = groups[groups.length - 1].yb - padInset;
      const ymP = 0.5 * (ytP + ybP);
      const kPart = `P:${mod}`;
      const partLit = activeQuery && groupHasMatch(groups);
      const partDim = activeQuery && !groupHasMatch(groups);

      boxes.push({
        col: COLS.in, yt: ytP, yb: ybP,
        cls: `col-in${partDim ? " is-dim" : ""}${state.subtree && state.subtree.key === kPart ? " is-branch-root" : ""}${groupHasSelected(groups) ? " is-selected-path" : ""}`,
        html: `<span>${mod}</span><span class="cnt">(${nPart})</span>`,
        key: kPart,
        ancestors: [kPart],
        labelParts: [mod],
        match: { part: mod }
      });

      const engRuns = getRuns(groups, g => g.eng);
      const engMids = [];
      for (const [es, ee, engVal] of engRuns) {
        const subE = groups.slice(es, ee + 1);
        const cntE = subE.reduce((a, g) => a + g.items.length, 0);
        const ytE = groups[es].yt + padInset;
        const ybE = groups[ee].yb - padInset;
        const ymE = 0.5 * (ytE + ybE);
        engMids.push(ymE);

        const kEng = `${kPart}|E:${engVal}`;
        const eLit = activeQuery && groupHasMatch(subE);
        const eDim = activeQuery && !groupHasMatch(subE);
        const showCntE = (ybE - ytE) >= 48;

        boxes.push({
          col: COLS.en, yt: ytE, yb: ybE,
          cls: `eng-${engVal}${eDim ? " is-dim" : ""}${state.subtree && state.subtree.key === kEng ? " is-branch-root" : ""}${groupHasSelected(subE) ? " is-selected-path" : ""}`,
          html: showCntE ? `<span>${engVal}</span><span class="cnt">(${cntE})</span>` : `<span>${engVal}</span>`,
          key: kEng,
          ancestors: [kPart, kEng],
          labelParts: [mod, engVal],
          match: { part: mod, eng: engVal }
        });

        const payRuns = getRuns(subE, g => g.pay);
        const payMids = [];
        for (const [ps, pe, payVal] of payRuns) {
          const gs = es + ps, ge = es + pe;
          const subPa = groups.slice(gs, ge + 1);
          const cntPa = subPa.reduce((a, g) => a + g.items.length, 0);
          const ytPa = groups[gs].yt + padInset;
          const ybPa = groups[ge].yb - padInset;
          const ymPa = 0.5 * (ytPa + ybPa);
          payMids.push(ymPa);

          const kPay = `${kEng}|A:${payVal}`;
          const paLit = activeQuery && groupHasMatch(subPa);
          const paDim = activeQuery && !groupHasMatch(subPa);
          const showCntPa = (ybPa - ytPa) >= 48;

          boxes.push({
            col: COLS.pa, yt: ytPa, yb: ybPa,
            cls: `pay-${payVal}${paDim ? " is-dim" : ""}${state.subtree && state.subtree.key === kPay ? " is-branch-root" : ""}${groupHasSelected(subPa) ? " is-selected-path" : ""}`,
            html: showCntPa ? `<span>${payVal}</span><span class="cnt">(${cntPa})</span>` : `<span>${payVal}</span>`,
            key: kPay,
            ancestors: [kPart, kEng, kPay],
            labelParts: [mod, engVal, payVal],
            match: { part: mod, eng: engVal, pay: payVal }
          });

          const idxRuns = getRuns(subPa, g => (g.isOp ? `OP:${g.opDesc}` : `SYS:${g.idx}`));
          const idxMids = [];
          for (const [is_, ie_, idxTag] of idxRuns) {
            const gis = gs + is_, gie = gs + ie_;
            const subIx = groups.slice(gis, gie + 1);
            const ytIx = groups[gis].yt + padInset;
            const ybIx = groups[gie].yb - padInset;
            const ymIx = 0.5 * (ytIx + ybIx);
            idxMids.push(ymIx);

            const ixLit = activeQuery && groupHasMatch(subIx);
            const ixDim = activeQuery && !groupHasMatch(subIx);

            if (idxTag.startsWith("OP:")) {
              const desc = idxTag.slice(3);
              const kOp = `${kPay}|OP`;
              boxes.push({
                col: [COLS.ix[0], COLS.rn[1]], yt: ytIx, yb: ybIx,
                cls: `op-bar${ixDim ? " is-dim" : ""}${state.subtree && state.subtree.key === kOp ? " is-branch-root" : ""}${groupHasSelected(subIx) ? " is-selected-path" : ""}`,
                html: `<span>${escHtml(desc)}</span>`,
                key: kOp,
                ancestors: [kPart, kEng, kPay, kOp],
                labelParts: [mod, engVal, payVal, "Operator"],
                match: { part: mod, eng: engVal, pay: payVal, isOp: true }
              });
              const leafMids = [];
              for (let gi = gis; gi <= gie; gi++) {
                const g = groups[gi];
                leafMids.push(g.ym);
                leaves.push({ g, ancestors: [kPart, kEng, kPay, kOp] });
              }
              addConn(COLS.rn[1], ymIx, COLS.sy[0], leafMids, [kPart, kEng, kPay, kOp], ixLit, ixDim);
            } else {
              const idxVal = idxTag.slice(4);
              const kIdx = `${kPay}|I:${idxVal}`;
              boxes.push({
                col: COLS.ix, yt: ytIx, yb: ybIx,
                cls: `idx-${idxVal}${ixDim ? " is-dim" : ""}${state.subtree && state.subtree.key === kIdx ? " is-branch-root" : ""}${groupHasSelected(subIx) ? " is-selected-path" : ""}`,
                html: `<span>${idxVal}</span>`,
                key: kIdx,
                ancestors: [kPart, kEng, kPay, kIdx],
                labelParts: [mod, engVal, payVal, `Index: ${idxVal}`],
                match: { part: mod, eng: engVal, pay: payVal, idx: idxVal }
              });

              const ifRuns = getRuns(subIx, g => g.iface);
              const ifMids = [];
              for (const [fs, fe, ifVal] of ifRuns) {
                const gfs = gis + fs, gfe = gis + fe;
                const subIf = groups.slice(gfs, gfe + 1);
                const ytIf = groups[gfs].yt + padInset;
                const ybIf = groups[gfe].yb - padInset;
                const ymIf = 0.5 * (ytIf + ybIf);
                ifMids.push(ymIf);

                const kIf = `${kIdx}|F:${ifVal}`;
                const ifLit = activeQuery && groupHasMatch(subIf);
                const ifDim = activeQuery && !groupHasMatch(subIf);

                boxes.push({
                  col: COLS.if_, yt: ytIf, yb: ybIf,
                  cls: `${ifaceClass(ifVal)}${ifDim ? " is-dim" : ""}${state.subtree && state.subtree.key === kIf ? " is-branch-root" : ""}${groupHasSelected(subIf) ? " is-selected-path" : ""}`,
                  html: `<span>${escHtml(ifVal)}</span>`,
                  key: kIf,
                  ancestors: [kPart, kEng, kPay, kIdx, kIf],
                  labelParts: [mod, engVal, payVal, idxVal, ifVal],
                  match: { part: mod, eng: engVal, pay: payVal, idx: idxVal, iface: ifVal }
                });

                const rnRuns = getRuns(subIf, g => g.rnd);
                const rnMids = [];
                for (const [rs, re_, rnVal] of rnRuns) {
                  const grs = gfs + rs, gre = gfs + re_;
                  const subRn = groups.slice(grs, gre + 1);
                  const ytRn = groups[grs].yt + padInset;
                  const ybRn = groups[gre].yb - padInset;
                  const ymRn = 0.5 * (ytRn + ybRn);
                  rnMids.push(ymRn);

                  const kRn = `${kIf}|R:${rnVal}`;
                  const rnLit = activeQuery && groupHasMatch(subRn);
                  const rnDim = activeQuery && !groupHasMatch(subRn);

                  boxes.push({
                    col: COLS.rn, yt: ytRn, yb: ybRn,
                    cls: `rnd-${rnVal}${rnDim ? " is-dim" : ""}${state.subtree && state.subtree.key === kRn ? " is-branch-root" : ""}${groupHasSelected(subRn) ? " is-selected-path" : ""}`,
                    html: `<span>${rnVal}</span>`,
                    key: kRn,
                    ancestors: [kPart, kEng, kPay, kIdx, kIf, kRn],
                    labelParts: [mod, engVal, payVal, idxVal, ifVal, rnVal],
                    match: { part: mod, eng: engVal, pay: payVal, idx: idxVal, iface: ifVal, rnd: rnVal }
                  });

                  const leafMids = [];
                  for (let gi = grs; gi <= gre; gi++) {
                    const g = groups[gi];
                    leafMids.push(g.ym);
                    leaves.push({ g, ancestors: [kPart, kEng, kPay, kIdx, kIf, kRn] });
                  }
                  addConn(COLS.rn[1], ymRn, COLS.sy[0], leafMids, [kPart, kEng, kPay, kIdx, kIf, kRn], rnLit, rnDim);
                }
                addConn(COLS.if_[1], ymIf, COLS.rn[0], rnMids, [kPart, kEng, kPay, kIdx, kIf], ifLit, ifDim);
              }
              addConn(COLS.ix[1], ymIx, COLS.if_[0], ifMids, [kPart, kEng, kPay, kIdx], ixLit, ixDim);
            }
          }
          addConn(COLS.pa[1], ymPa, COLS.ix[0], idxMids, [kPart, kEng, kPay], paLit, paDim);
        }
        addConn(COLS.en[1], ymE, COLS.pa[0], payMids, [kPart, kEng], eLit, eDim);
      }
      addConn(COLS.in[1], ymP, COLS.en[0], engMids, [kPart], partLit, partDim);
    }

    const totalH = Math.max(y + 4, 0);

    // Header bar positioned with exact COLS percentages so columns align pixel-for-pixel
    const headerCols = [
      [COLS.in,  "Input"],
      [COLS.en,  "Execution<br>Engine"],
      [COLS.pa,  "Served<br>Payload"],
      [COLS.ix,  "Index"],
      [COLS.if_, "Exploration<br>Interface"],
      [COLS.rn,  "Rendering"],
      [COLS.sy,  "Systems &amp; operators (click any branch or chip)"]
    ];
    const headerHtml = `
      <div class="ptree-header" style="position:relative;height:36px;display:block;padding:0;">
        ${headerCols.map(([c, lbl], idx) => `
          <div style="position:absolute;left:${c[0]}%;width:${(c[1]-c[0]).toFixed(2)}%;top:0;bottom:0;display:flex;align-items:center;justify-content:${idx === 6 ? "flex-start" : "center"};${idx === 6 ? "padding-left:8px;" : ""}">${lbl}</div>
        `).join("")}
      </div>
    `;

    // Main proportional tree stage
    const stageHtml = sections.length
      ? `
        <div class="ptree-stage" style="height:${totalH}px">
          <svg class="ptree-svg" viewBox="0 0 1000 ${totalH}" preserveAspectRatio="none" aria-hidden="true">
            ${sepYs.map(sy => `<line class="ptree-sep" x1="0" y1="${sy.toFixed(1)}" x2="1000" y2="${sy.toFixed(1)}" vector-effect="non-scaling-stroke"/>`).join("")}
            ${svgPaths.join("")}
          </svg>
          ${boxes.map((b, i) => `
            <button type="button"
              class="ptree-box ${b.cls}"
              data-box-idx="${i}"
              data-branch-key="${escHtml(b.key)}"
              data-ancestors="${escHtml(b.ancestors.join(" "))}"
              title="Click to highlight/isolate subtree: ${escHtml(b.labelParts.join(" › "))}"
              style="left:${b.col[0]}%;width:${(b.col[1] - b.col[0]).toFixed(2)}%;top:${b.yt}px;height:${Math.max(20, b.yb - b.yt)}px;">
              ${b.html}
            </button>
          `).join("")}
          ${leaves.map(({ g, ancestors }) => {
            const anyMatch = g.items.some(s => matchedIds.has(s.id));
            const rowDim = activeQuery && !anyMatch;
            return `
              <div class="ptree-leaves${rowDim ? " is-dim" : ""}"
                   data-ancestors="${escHtml(ancestors.join(" "))}"
                   style="left:${COLS.sy[0]}%;width:${(COLS.sy[1] - COLS.sy[0]).toFixed(2)}%;top:${g.yt}px;height:${g.h}px;">
                ${g.items.map(s => {
                  const chipDim = activeQuery && !matchedIds.has(s.id);
                  return `
                    <button type="button" class="sys-chip${s.id === state.selectedId ? " active" : ""}${chipDim ? " is-dim" : ""}" data-sysid="${s.id}">
                      <span class="comm-dot comm-${s.comm}" title="${s.comm}"></span>
                      ${escHtml(s.name)} <span class="yr">'${String(s.year).slice(2)}</span>
                    </button>
                  `;
                }).join("")}
              </div>
            `;
          }).join("")}
        </div>
      `
      : "";

    // Bottom strips (Teal operator legend + Joint Raster & Vector + Part 5)
    const renderChip = (s) => {
      const chipDim = activeQuery && !matchedIds.has(s.id);
      return `
        <button type="button" class="sys-chip${s.id === state.selectedId ? " active" : ""}${chipDim ? " is-dim" : ""}" data-sysid="${s.id}">
          <span class="comm-dot comm-${s.comm}" title="${s.comm}"></span>
          ${escHtml(s.name)} <span class="yr">'${String(s.year).slice(2)}</span>
        </button>
      `;
    };

    const jointHasMatch = jointPool.some(s => matchedIds.has(s.id));
    const jointStripHtml = jointToRender.length
      ? `
        <div class="ptree-strip joint-strip${activeQuery && !jointHasMatch ? " is-dim" : ""}${state.subtree && state.subtree.key === "P:Raster+Vector" ? " is-branch-root" : ""}">
          <div class="strip-row">
            <button type="button" class="strip-heading-btn" data-strip-key="P:Raster+Vector">Joint Raster &amp; Vector inputs (${jointToRender.length}):</button>
            ${jointToRender.map(renderChip).join("")}
            <span class="strip-note">(distributed cell–polygon join &amp; progressive zonal statistics)</span>
          </div>
        </div>
      `
      : "";

    const declHasMatch = declPool.some(s => matchedIds.has(s.id));
    const declGrammars = declToRender.filter(s => s.engine === "Grammars");
    const declLlm = declToRender.filter(s => s.engine === "LLM & HCI");
    const part5StripHtml = declToRender.length
      ? `
        <div class="ptree-strip${activeQuery && !declHasMatch ? " is-dim" : ""}${state.subtree && state.subtree.key === "P:Declarative" ? " is-branch-root" : ""}">
          <div class="strip-row">
            <button type="button" class="strip-heading-btn" data-strip-key="P:Declarative">&dagger; Part 5 — Declarative Languages, HCI &amp; AI Authoring (${declToRender.length})</button>
            <span class="strip-note">(orthogonal layer above execution engines)</span>
          </div>
          ${declGrammars.length ? `
            <div class="strip-row">
              <button type="button" class="strip-sublabel" data-strip-key="P:Declarative|E:Grammars">Grammars &amp; libs (${declGrammars.length})</button>
              ${declGrammars.map(renderChip).join("")}
            </div>
          ` : ""}
          ${declLlm.length ? `
            <div class="strip-row">
              <button type="button" class="strip-sublabel" data-strip-key="P:Declarative|E:LLM & HCI">LLM &amp; HCI (${declLlm.length})</button>
              ${declLlm.map(renderChip).join("")}
            </div>
          ` : ""}
        </div>
      `
      : "";

    const legendStripHtml = sections.length
      ? `
        <div class="ptree-legend-strip">
          <span class="op-swatch-pill" aria-hidden="true"></span>
          <span>Teal bars denote non-interactive operator primitives (not full interactive visualization systems). Click any colored node to focus its subtree.</span>
        </div>
      `
      : "";

    const emptyMsg = (!sections.length && !jointToRender.length && !declToRender.length)
      ? `<p style="color:var(--muted);padding:24px;text-align:center">No systems match the current selection. <button type="button" class="btn-clear-sub" id="btnEmptyReset">Show Entire Tree</button></p>`
      : "";

    explorerEl.innerHTML = `
      <div class="ptree-wrap${activeQuery && !isolate ? " has-subtree" : ""}">
        ${sections.length ? headerHtml : ""}
        ${stageHtml}
        ${emptyMsg}
        <div class="ptree-strips">
          ${legendStripHtml}
          ${jointStripHtml}
          ${part5StripHtml}
        </div>
      </div>
    `;

    // Wire empty reset
    const emptyBtn = explorerEl.querySelector("#btnEmptyReset");
    if (emptyBtn) emptyBtn.onclick = resetAll;

    // Wire branch box clicks & live hover subtree path preview
    explorerEl.querySelectorAll(".ptree-box").forEach(btn => {
      const idx = Number(btn.getAttribute("data-box-idx"));
      const b = boxes[idx];
      btn.onclick = () => toggleSubtree(b.key, b.labelParts, b.match);
      btn.onmouseenter = () => setHoverBranch(b.key);
      btn.onmouseleave = () => clearHoverBranch();
    });

    // Wire strip headings (Joint Raster+Vector, Part 5, Grammars, LLM & HCI)
    const stripDefs = {
      "P:Raster+Vector": { labelParts: ["Joint Raster & Vector"], match: { part: "Raster+Vector" } },
      "P:Declarative": { labelParts: ["Part 5: Declarative / AI / HCI"], match: { part: "Declarative" } },
      "P:Declarative|E:Grammars": { labelParts: ["Part 5", "Grammars & libs"], match: { part: "Declarative", eng: "Grammars" } },
      "P:Declarative|E:LLM & HCI": { labelParts: ["Part 5", "LLM & HCI"], match: { part: "Declarative", eng: "LLM & HCI" } }
    };
    explorerEl.querySelectorAll("[data-strip-key]").forEach(btn => {
      const k = btn.getAttribute("data-strip-key");
      const def = stripDefs[k];
      if (def) btn.onclick = () => toggleSubtree(k, def.labelParts, def.match);
    });

    // Wire system chips
    explorerEl.querySelectorAll(".sys-chip").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        selectSystem(btn.getAttribute("data-sysid"));
      };
    });
  }

  function setHoverBranch(branchKey) {
    explorerEl.querySelectorAll(".ptree-conn, .ptree-box").forEach(el => {
      const anc = (el.getAttribute("data-ancestors") || "").split(" ");
      if (anc.includes(branchKey)) {
        el.classList.add("is-hover-lit");
      }
    });
  }

  function clearHoverBranch() {
    explorerEl.querySelectorAll(".is-hover-lit").forEach(el => el.classList.remove("is-hover-lit"));
  }

  function updateTreeSelectedHighlight() {
    const s = SYSTEMS.find(x => x.id === state.selectedId);
    explorerEl.querySelectorAll(".sys-chip").forEach(el => {
      el.classList.toggle("active", el.getAttribute("data-sysid") === state.selectedId);
    });
    if (!s) return;
    // Highlight the exact boxes along the selected system's path
    const selKeys = new Set([
      `P:${s.input}`,
      `P:${s.input}|E:${s.engine}`,
      `P:${s.input}|E:${s.engine}|A:${s.payload}`
    ]);
    if (s.isOperator) {
      selKeys.add(`P:${s.input}|E:${s.engine}|A:${s.payload}|OP`);
    } else {
      selKeys.add(`P:${s.input}|E:${s.engine}|A:${s.payload}|I:${s.index}`);
      selKeys.add(`P:${s.input}|E:${s.engine}|A:${s.payload}|I:${s.index}|F:${s.iface}`);
      selKeys.add(`P:${s.input}|E:${s.engine}|A:${s.payload}|I:${s.index}|F:${s.iface}|R:${s.render}`);
    }
    explorerEl.querySelectorAll(".ptree-box").forEach(el => {
      el.classList.toggle("is-selected-path", selKeys.has(el.getAttribute("data-branch-key")));
    });
  }

  // =========================================================================
  // VIEW 2: INTERACTIVE 2-RING SUNBURST + PHYLOGENETIC SVG
  // =========================================================================
  function renderRadialView(list) {
    const cx = 360, cy = 360;
    const R0 = 37, R1 = 96, R2 = 156, R5 = 232, Rlbl = 242;

    const order = ["Raster", "Raster+Vector", "3D", "Declarative", "Vector"];
    const meta = {
      Vector:          { r1: "#9ec3ee", eng: { Distributed: "#b4d2f3", CPU: "#cce1f8", GPU: "#e3effc" }, acc: "#1f4e8c", bg: "#f1f6fd" },
      Raster:          { r1: "#e9a9c7", eng: { Distributed: "#f0bed5", CPU: "#f6d5e4", GPU: "#fce9f2" }, acc: "#8e295a", bg: "#fdf3f8" },
      "Raster+Vector": { r1: "#9cd6d1", eng: { Distributed: "#b8e3df", CPU: "#d4f0ed" },                 acc: "#125453", bg: "#eef8f7" },
      "3D":            { r1: "#97d9b9", eng: { Distributed: "#b0e5ca", CPU: "#cbefde", GPU: "#e5f7ee" }, acc: "#1c6b48", bg: "#f1fbf6" },
      Declarative:     { r1: "#c1ade4", eng: { Grammars: "#d2c2ec", "LLM & HCI": "#e8dffa" },            acc: "#56368a", bg: "#f6f2fc" }
    };

    const ordered = [];
    for (const sec of order) ordered.push(...list.filter(s => s.input === sec));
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
      const span = aHi - aLo;
      if (span >= 359.5) {
        // Full circle safe path
        const aMid = aLo + 180;
        const [x1, y1] = pt(rOut, aLo), [x2, y2] = pt(rOut, aMid);
        const [x3, y3] = pt(rIn, aMid), [x4, y4] = pt(rIn, aLo);
        return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOut} ${rOut} 0 1 0 ${x2.toFixed(1)} ${y2.toFixed(1)} A ${rOut} ${rOut} 0 1 0 ${x1.toFixed(1)} ${y1.toFixed(1)} M ${x4.toFixed(1)} ${y4.toFixed(1)} A ${rIn} ${rIn} 0 1 1 ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rIn} ${rIn} 0 1 1 ${x4.toFixed(1)} ${y4.toFixed(1)} Z`;
      }
      const large = span > 180 ? 1 : 0;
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
      svgParts.push(`<path class="radial-arc" data-rad-part="${sec}" d="${arcPath(R0, R1, aLo, aHi)}" fill="${m.r1}" stroke="#fff" stroke-width="1.8"/>`);
      const midS = (aLo + aHi) / 2;
      const [lx, ly] = pt(R0 + (R1 - R0) * 0.54, midS);
      const secLbl = sec === "Declarative" ? "Decl./AI" : (sec === "Raster+Vector" ? "R+V" : sec);
      svgLabels.push(
        `<text x="${lx.toFixed(1)}" y="${(ly - 5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="9" font-weight="700" fill="${m.acc}" pointer-events="none">${secLbl}</text>` +
        `<text x="${lx.toFixed(1)}" y="${(ly + 6).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="8" font-weight="600" fill="${m.acc}" pointer-events="none">(${sItems.length})</text>`
      );

      const engs = [...new Set(sItems.map(x => x.s.engine))];
      for (const eng of engs) {
        const eItems = sItems.filter(x => x.s.engine === eng);
        const eHi = Math.max(...eItems.map(x => x.ang)) + step * 0.5;
        const eLo = Math.min(...eItems.map(x => x.ang)) - step * 0.5;
        const fill2 = m.eng[eng] || m.r1;
        svgParts.push(`<path class="radial-arc" data-rad-part="${sec}" data-rad-eng="${eng}" d="${arcPath(R1, R2, eLo, eHi)}" fill="${fill2}" stroke="#fff" stroke-width="1.2"/>`);
        const midE = (eLo + eHi) / 2;
        const [ex, ey] = pt((R1 + R2) / 2, midE);
        const spanE = eHi - eLo;
        const shortE = eng === "Distributed" && spanE < 28 ? "Dist." : (eng === "LLM & HCI" ? "LLM/HCI" : eng);
        if (spanE >= 10) {
          svgLabels.push(
            `<text x="${ex.toFixed(1)}" y="${(ey - 4.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="8" font-weight="700" fill="${m.acc}" pointer-events="none">${shortE}</text>` +
            `<text x="${ex.toFixed(1)}" y="${(ey + 5.5).toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="7.4" font-weight="600" fill="${m.acc}" pointer-events="none">(${eItems.length})</text>`
          );
        }

        for (const it of eItems) {
          const [bx0, by0] = pt(R2, midE * 0.25 + it.ang * 0.75);
          const [bm1, bm2] = pt((R2 + R5) * 0.5, it.ang);
          const [bx1, by1] = pt(R5, it.ang);
          svgParts.push(`<path d="M ${bx0.toFixed(1)} ${by0.toFixed(1)} Q ${bm1.toFixed(1)} ${bm2.toFixed(1)} ${bx1.toFixed(1)} ${by1.toFixed(1)}" fill="none" stroke="#94a3b8" stroke-width="0.9"/>`);
        }
      }
    }

    svgParts.push(`<circle cx="${cx}" cy="${cy}" r="${R0}" fill="#fff" stroke="#1c2833" stroke-width="1.8" style="cursor:pointer" id="radCenterReset"/>`);
    svgParts.push(`<text x="${cx}" y="${cy - 5}" text-anchor="middle" font-size="9" font-weight="800" fill="#1c2833" pointer-events="none">Geospatial</text>`);
    svgParts.push(`<text x="${cx}" y="${cy + 7}" text-anchor="middle" font-size="9" font-weight="800" fill="#1c2833" pointer-events="none">Vis.</text>`);
    svgParts.push(...svgLabels);

    for (const { s, ang } of items) {
      const [dx, dy] = pt(R5, ang);
      const [tx, ty] = pt(Rlbl, ang);
      const norm = ((ang % 360) + 360) % 360;
      const flip = norm > 90 && norm < 270;
      const rot = flip ? -(norm - 180) : -norm;
      const anchor = flip ? "end" : "start";
      const dotFill = s.isOperator ? "#125453" : (s.render === "Server" ? "#d96236" : (s.render === "Client" ? "#ffffff" : "#6e46a6"));
      const dotStroke = s.render === "Client" ? "#1e8a7a" : "#ffffff";
      const isAct = s.id === state.selectedId ? "active" : "";
      svgParts.push(`
        <g class="radial-leaf ${isAct}" data-sysid="${s.id}">
          <circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="3.6" fill="${dotFill}" stroke="${dotStroke}" stroke-width="1.4"/>
          <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${rot.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})" text-anchor="${anchor}" dominant-baseline="central" font-size="8.4" fill="${isAct ? "#0f172a" : "#334155"}">${escHtml(s.name)} '${String(s.year).slice(2)}</text>
        </g>
      `);
    }

    explorerEl.innerHTML = `
      <div class="radial-wrap">
        <svg viewBox="0 0 720 720" role="img" aria-label="Interactive sunburst phylogenetic taxonomy">
          ${svgParts.join("")}
        </svg>
        <div class="radial-hint">
          Click any inner wedge to filter that subtree, click the center circle to reset, or click any perimeter leaf to inspect its figure &amp; paper.
          Rim dot: <strong style="color:#d96236">&#9679; Server</strong> &middot; <strong style="color:#1e8a7a">&#9675; Client</strong> &middot; <strong style="color:#125453">&#9679; Operator</strong> &middot; <strong style="color:#6e46a6">&#9679; Authoring</strong>.
        </div>
      </div>
    `;
    explorerEl.querySelectorAll(".radial-leaf").forEach(g => {
      g.onclick = () => selectSystem(g.getAttribute("data-sysid"));
    });
    explorerEl.querySelectorAll(".radial-arc").forEach(arc => {
      arc.onclick = () => {
        const part = arc.getAttribute("data-rad-part");
        const eng = arc.getAttribute("data-rad-eng");
        if (eng) toggleSubtree(`P:${part}|E:${eng}`, [part, eng], { part, eng });
        else toggleSubtree(`P:${part}`, [part], { part });
      };
    });
    const centerBtn = explorerEl.querySelector("#radCenterReset");
    if (centerBtn) centerBtn.onclick = resetAll;
  }

  // =========================================================================
  // VIEW 3: SORTABLE BENCHMARK TABLE
  // =========================================================================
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
                <td><span class="comm-dot comm-${s.comm}"></span> <strong>${escHtml(s.name)}</strong><br><small style="color:var(--muted)">${escHtml(s.venue)}</small></td>
                <td>${s.year}</td>
                <td>${escHtml(s.input)}</td>
                <td>${escHtml(s.engine)}</td>
                <td>${escHtml(s.dataset)}</td>
                <td>${escHtml(s.latency)}</td>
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
    renderSubtreeBar(list);
    if (state.view === "tree") renderProportionalTreeView(list);
    else if (state.view === "radial") renderRadialView(list);
    else renderTableView(list);
  }

  function resetAll() {
    state.subtree = null;
    state.search = ""; state.fInput = ""; state.fEngine = ""; state.fPayload = ""; state.fIface = "";
    document.getElementById("searchInput").value = "";
    document.getElementById("filterInput").value = "";
    document.getElementById("filterEngine").value = "";
    document.getElementById("filterPayload").value = "";
    document.getElementById("filterInterface").value = "";
    renderExplorer();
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
  document.getElementById("filterInput").onchange = (e) => { state.fInput = e.target.value; state.subtree = null; renderExplorer(); };
  document.getElementById("filterEngine").onchange = (e) => { state.fEngine = e.target.value; state.subtree = null; renderExplorer(); };
  document.getElementById("filterPayload").onchange = (e) => { state.fPayload = e.target.value; state.subtree = null; renderExplorer(); };
  document.getElementById("filterInterface").onchange = (e) => { state.fIface = e.target.value; state.subtree = null; renderExplorer(); };
  document.getElementById("btnReset").onclick = resetAll;
  document.getElementById("btnClearCompare").onclick = () => { state.pinned = []; renderDetail(); renderCompareDrawer(); };

  renderExplorer();
  renderDetail();
})();
