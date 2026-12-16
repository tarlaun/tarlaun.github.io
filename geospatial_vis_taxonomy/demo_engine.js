// Shared Comparable Dataset ("MetroGrid NYC") + 11 Tailored Interactive UI Demos
// All 79 systems operate on the exact same geographic extent [0..1] x [0..1] so
// users can directly compare UI paradigms, payloads, and interactivity.

(function () {
  // ---- Deterministic PRNG (Mulberry32) ----
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function randn(rng) {
    const u = Math.max(1e-6, rng()), v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  // ---- Build Shared Comparable Dataset: "MetroGrid NYC" ----
  function buildSharedDataset() {
    const rng = mulberry32(20270515);

    // 12 named urban district polygons covering [0.04..0.96] x [0.05..0.95]
    const districtNames = [
      "Waterfront North", "Central Park", "Upper East", "Harbor East",
      "Midtown West", "Midtown Core", "Murray Hill", "River Corridor",
      "Financial Dist.", "SoHo / Civic", "Lower East", "Bridge District"
    ];
    const polygons = [];
    const cols = 4, rows = 3;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const x0 = 0.04 + c * 0.23, x1 = x0 + 0.225;
        const y0 = 0.05 + r * 0.30, y1 = y0 + 0.292;
        // Slightly organic jitter on interior vertices
        const jx = (rng() - 0.5) * 0.014, jy = (rng() - 0.5) * 0.014;
        polygons.push({
          id: idx,
          name: districtNames[idx],
          isPark: idx === 1,
          isWater: c === 0 && r === 0,
          pts: [
            [x0, y0], [x1 + jx * 0.4, y0 + jy * 0.3],
            [x1, y1], [x0 - jx * 0.3, y1 - jy * 0.3]
          ],
          cx: (x0 + x1) * 0.5, cy: (y0 + y1) * 0.5,
          x0, x1, y0, y1
        });
      }
    }

    // 2,400 deterministic mobility events (points) clustered around Midtown, Financial, Transit
    const hotspots = [
      { x: 0.41, y: 0.50, sx: 0.095, sy: 0.085, w: 0.34, peakH: 17, cat: 0 }, // Midtown Core
      { x: 0.20, y: 0.78, sx: 0.080, sy: 0.075, w: 0.24, peakH: 9,  cat: 1 }, // Financial Dist
      { x: 0.65, y: 0.42, sx: 0.110, sy: 0.100, w: 0.17, peakH: 13, cat: 0 }, // Murray Hill
      { x: 0.40, y: 0.20, sx: 0.090, sy: 0.070, w: 0.10, peakH: 15, cat: 2 }, // Central Park
      { x: 0.76, y: 0.74, sx: 0.100, sy: 0.090, w: 0.10, peakH: 20, cat: 3 }, // Bridge Corridor
      { x: 0.50, y: 0.50, sx: 0.280, sy: 0.260, w: 0.05, peakH: 12, cat: 2 }  // Citywide background
    ];
    const cats = ["Transit", "Commercial", "Leisure", "Freight"];
    const points = [];
    for (let i = 0; i < 2400; i++) {
      let pick = rng(), acc = 0, hs = hotspots[0];
      for (const h of hotspots) { acc += h.w; if (pick <= acc) { hs = h; break; } }
      let x = Math.min(0.95, Math.max(0.05, hs.x + randn(rng) * hs.sx));
      let y = Math.min(0.94, Math.max(0.06, hs.y + randn(rng) * hs.sy));
      let hour = (Math.round(hs.peakH + randn(rng) * 3.4) % 24 + 24) % 24;
      let catIdx = rng() < 0.72 ? hs.cat : Math.floor(rng() * 4);
      let polyId = Math.min(11, Math.max(0, Math.floor((y - 0.05) / 0.30) * 4 + Math.floor((x - 0.04) / 0.23)));
      // Destination for trajectory mode
      const dx = Math.min(0.95, Math.max(0.05, x + randn(rng) * 0.14));
      const dy = Math.min(0.94, Math.max(0.06, y + randn(rng) * 0.14));
      points.push({
        id: i, x, y, dx, dy, hour,
        cat: cats[catIdx], catIdx,
        polyId,
        priority: rng() // importance score for thinning / sampling
      });
    }

    // 14 arterial roads
    const roads = [];
    for (let i = 0; i < 6; i++) {
      const x = 0.14 + i * 0.145;
      roads.push([[x, 0.05], [x + 0.015, 0.48], [x - 0.01, 0.94]]);
    }
    for (let j = 0; j < 6; j++) {
      const y = 0.14 + j * 0.15;
      roads.push([[0.05, y], [0.48, y - 0.012], [0.95, y + 0.01]]);
    }

    // 64 x 64 multi-band raster grid over exact same [0..1] x [0..1] domain
    const N = 64;
    const elev = new Float32Array(N * N);
    const ndvi = new Float32Array(N * N);
    const heat = new Float32Array(N * N);
    const hillshade = new Float32Array(N * N);

    for (let gy = 0; gy < N; gy++) {
      for (let gx = 0; gx < N; gx++) {
        const u = gx / (N - 1), v = gy / (N - 1);
        // Elevation: rises from west river toward northeast ridge
        const ridge = Math.exp(-((u - 0.72) ** 2 / 0.09 + (v - 0.28) ** 2 / 0.08)) * 0.65;
        const hill2 = Math.exp(-((u - 0.35) ** 2 / 0.07 + (v - 0.68) ** 2 / 0.09)) * 0.45;
        const slope = 0.22 * u + 0.12 * (1 - v);
        const e = Math.min(1, Math.max(0, slope + ridge + hill2));
        elev[gy * N + gx] = e;

        // NDVI: peaks strongly in Central Park (u in [0.27..0.49], v in [0.06..0.34]) and East riverfront
        const park = (u > 0.27 && u < 0.49 && v > 0.06 && v < 0.34) ? 0.68 : 0;
        const greenBelt = Math.exp(-((u - 0.88) ** 2 / 0.012)) * 0.38;
        const urbanVeg = 0.14 + 0.09 * Math.sin(u * 14) * Math.cos(v * 11);
        ndvi[gy * N + gx] = Math.min(1, Math.max(0, park + greenBelt + urbanVeg));

        // Urban Heat Island: peaks over Midtown Core (0.41, 0.50) and Financial Dist (0.20, 0.78), cooler in park & river
        const hMid = Math.exp(-((u - 0.41) ** 2 / 0.028 + (v - 0.50) ** 2 / 0.025)) * 0.78;
        const hFin = Math.exp(-((u - 0.20) ** 2 / 0.022 + (v - 0.78) ** 2 / 0.022)) * 0.65;
        const hCool = park * 0.52 + (u < 0.09 ? 0.35 : 0);
        heat[gy * N + gx] = Math.min(1, Math.max(0.05, 0.25 + hMid + hFin - hCool));
      }
    }
    // Hillshade from elevation gradients
    for (let gy = 0; gy < N; gy++) {
      for (let gx = 0; gx < N; gx++) {
        const xm = Math.max(0, gx - 1), xp = Math.min(N - 1, gx + 1);
        const ym = Math.max(0, gy - 1), yp = Math.min(N - 1, gy + 1);
        const dzdx = (elev[gy * N + xp] - elev[gy * N + xm]) * 6.5;
        const dzdy = (elev[yp * N + gx] - elev[ym * N + gx]) * 6.5;
        const shade = Math.max(0.08, Math.min(1, 0.55 - dzdx * 0.65 - dzdy * 0.55));
        hillshade[gy * N + gx] = shade;
      }
    }

    // 42 extruded 3D buildings on the exact same Midtown / Financial / East blocks
    const buildings = [];
    const uses = ["Office", "Residential", "Mixed-Use", "Civic"];
    for (let i = 0; i < 42; i++) {
      const cluster = i < 20 ? 0 : (i < 32 ? 1 : 2);
      let bx, by, bh;
      if (cluster === 0) { // Midtown skyscrapers
        bx = 0.30 + rng() * 0.26; by = 0.37 + rng() * 0.26;
        bh = 0.38 + rng() * 0.62;
      } else if (cluster === 1) { // Financial towers
        bx = 0.11 + rng() * 0.22; by = 0.66 + rng() * 0.22;
        bh = 0.32 + rng() * 0.56;
      } else { // Mid-rise East residential
        bx = 0.58 + rng() * 0.30; by = 0.18 + rng() * 0.66;
        bh = 0.14 + rng() * 0.26;
      }
      const bw = 0.032 + rng() * 0.032;
      const bd = 0.032 + rng() * 0.032;
      buildings.push({
        id: i + 1, x: bx, y: by, w: bw, d: bd, h: bh,
        floors: Math.round(bh * 62),
        use: uses[Math.floor(rng() * uses.length)],
        mpiRank: (bx < 0.5 ? 0 : 1) + (by < 0.5 ? 0 : 2)
      });
    }

    // 1,600 3D LiDAR point cloud samples over buildings + terrain
    const lidar = [];
    for (let i = 0; i < 1600; i++) {
      if (i < 1050) {
        const b = buildings[i % buildings.length];
        const onRoof = rng() < 0.52;
        const px = b.x + (rng() - 0.5) * b.w;
        const py = b.y + (rng() - 0.5) * b.d;
        const pz = onRoof ? b.h : rng() * b.h;
        lidar.push({ x: px, y: py, z: pz, lod: rng(), rank: b.mpiRank });
      } else {
        const px = 0.08 + rng() * 0.84, py = 0.08 + rng() * 0.84;
        const gx = Math.min(N - 1, Math.floor(px * N));
        const gy = Math.min(N - 1, Math.floor(py * N));
        lidar.push({ x: px, y: py, z: elev[gy * N + gx] * 0.09, lod: rng(), rank: (px < 0.5 ? 0 : 1) + (py < 0.5 ? 0 : 2) });
      }
    }

    return { points, polygons, roads, raster: { N, elev, ndvi, heat, hillshade }, buildings, lidar, cats };
  }

  const DATA = buildSharedDataset();

  // ---- Color Ramps ----
  function lerpColor(stops, t) {
    const c = Math.max(0, Math.min(1, t));
    const idx = c * (stops.length - 1);
    const i0 = Math.floor(idx), i1 = Math.min(stops.length - 1, i0 + 1);
    const f = idx - i0;
    const a = stops[i0], b = stops[i1];
    return `rgb(${Math.round(a[0] + (b[0] - a[0]) * f)},${Math.round(a[1] + (b[1] - a[1]) * f)},${Math.round(a[2] + (b[2] - a[2]) * f)})`;
  }
  const RAMPS = {
    viridis: [[68,1,84],[59,82,139],[33,145,140],[94,201,98],[253,231,37]],
    inferno: [[10,8,34],[120,28,109],[221,81,58],[252,165,10],[252,255,164]],
    magma:   [[12,10,32],[114,31,129],[241,96,93],[254,196,136],[252,253,191]],
    civic:   [[239,246,255],[147,197,253],[59,130,246],[29,78,216],[30,58,138]],
    ndvi:    [[120,76,42],[214,193,140],[166,217,106],[49,163,84],[0,104,55]],
    elev:    [[28,69,115],[58,134,132],[152,193,120],[217,195,127],[166,118,86],[242,242,245]],
    gray:    [[24,30,42],[92,104,122],[168,178,194],[238,242,247]]
  };

  // Subtle city basemap underlay for 2D vector views
  function drawBasemap(ctx, W, H, dark = true) {
    ctx.fillStyle = dark ? "#0d1526" : "#f1f5f9";
    ctx.fillRect(0, 0, W, H);
    // West waterfront strip
    ctx.fillStyle = dark ? "#0b2239" : "#dbeafe";
    ctx.fillRect(0, 0, W * 0.065, H);
    // Central park tint
    ctx.fillStyle = dark ? "rgba(34,197,94,0.12)" : "rgba(34,197,94,0.18)";
    ctx.fillRect(W * 0.27, H * 0.05, W * 0.225, H * 0.292);
    // Subtle district outlines
    ctx.strokeStyle = dark ? "rgba(148,163,184,0.15)" : "rgba(100,116,139,0.22)";
    ctx.lineWidth = 1;
    for (const p of DATA.polygons) {
      ctx.beginPath();
      p.pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x * W, y * H) : ctx.lineTo(x * W, y * H));
      ctx.closePath();
      ctx.stroke();
    }
  }

  // ---- Main Mount Function called by app.js whenever a system is clicked ----
  window.mountSystemDemo = function (sys, containerEl) {
    const W = 540, H = 310;
    const mode = sys.demoMode;
    const opts = sys.demoOpts || {};

    containerEl.innerHTML = `
      <div class="demo-topbar">
        <span><strong>Interactive UI Demo:</strong> ${sys.name}</span>
        <span class="demo-dataset-tag">Shared Dataset: MetroGrid NYC</span>
      </div>
      <div class="demo-canvas-wrap">
        <canvas id="demoCanvas" width="${W}" height="${H}"></canvas>
        <div id="demoHud" class="demo-hud"></div>
        <div id="demoTip" class="demo-tooltip" style="display:none"></div>
      </div>
      <div id="demoControls" class="demo-controls"></div>
      <div id="demoSpec" class="demo-spec-box" style="display:none"></div>
    `;

    const canvas = containerEl.querySelector("#demoCanvas");
    const ctx = canvas.getContext("2d");
    const hud = containerEl.querySelector("#demoHud");
    const tip = containerEl.querySelector("#demoTip");
    const ctrls = containerEl.querySelector("#demoControls");
    const specBox = containerEl.querySelector("#demoSpec");

    const showTip = (txt) => {
      if (!txt) { tip.style.display = "none"; return; }
      tip.textContent = txt;
      tip.style.display = "block";
    };

    // =========================================================================
    // MODE 1: PRE-RENDERED TILE PYRAMID (HadoopViz, GeoSparkViz, NASA GIBS)
    // =========================================================================
    if (mode === "tile_pyramid") {
      let zoom = opts.zoomDefault || 12;
      let showGrid = true;
      ctrls.innerHTML = `
        <label>Zoom Level <input type="range" id="cZoom" min="11" max="15" value="${zoom}"><span id="cZoomVal">z${zoom}</span></label>
        <label><input type="checkbox" id="cGrid" checked> Show Tile Grid (z/x/y)</label>
        <span style="color:#64748b">Fixed server PNG tiles (pan/zoom only)</span>
      `;
      function draw() {
        const tilesPerSide = zoom === 11 ? 2 : (zoom === 12 ? 4 : (zoom === 13 ? 6 : 8));
        const res = zoom === 11 ? 24 : (zoom === 12 ? 42 : (zoom === 13 ? 60 : 72));
        if (opts.style === "raster") {
          const { N, ndvi } = DATA.raster;
          const cw = W / res, ch = H / res;
          for (let gy = 0; gy < res; gy++) {
            for (let gx = 0; gx < res; gx++) {
              const sx = Math.floor((gx / res) * N), sy = Math.floor((gy / res) * N);
              ctx.fillStyle = lerpColor(RAMPS.ndvi, ndvi[sy * N + sx]);
              ctx.fillRect(gx * cw, gy * ch, cw + 0.6, ch + 0.6);
            }
          }
        } else {
          drawBasemap(ctx, W, H, true);
          const grid = new Float32Array(res * res);
          let mx = 1;
          for (const p of DATA.points) {
            const gx = Math.min(res - 1, Math.floor(p.x * res));
            const gy = Math.min(res - 1, Math.floor(p.y * res));
            const v = ++grid[gy * res + gx];
            if (v > mx) mx = v;
          }
          const cw = W / res, ch = H / res;
          for (let gy = 0; gy < res; gy++) {
            for (let gx = 0; gx < res; gx++) {
              const v = grid[gy * res + gx];
              if (!v) continue;
              const t = Math.pow(v / mx, 0.55);
              ctx.fillStyle = opts.style === "scatter" ? `rgba(96,165,250,${0.25 + 0.75 * t})` : lerpColor(RAMPS.inferno, t);
              ctx.fillRect(gx * cw, gy * ch, cw + 0.5, ch + 0.5);
            }
          }
        }
        if (showGrid) {
          ctx.strokeStyle = "rgba(255,255,255,0.28)";
          ctx.lineWidth = 1;
          ctx.font = "10px monospace";
          ctx.fillStyle = "rgba(255,255,255,0.65)";
          const tw = W / tilesPerSide, th = H / tilesPerSide;
          for (let tx = 0; tx < tilesPerSide; tx++) {
            for (let ty = 0; ty < tilesPerSide; ty++) {
              ctx.strokeRect(tx * tw, ty * th, tw, th);
              if (tilesPerSide <= 6) ctx.fillText(`${zoom}/${tx}/${ty}`, tx * tw + 4, ty * th + 12);
            }
          }
        }
        hud.textContent = `Payload: PNG Pixels | Zoom: z${zoom} | Tiles: ${tilesPerSide * tilesPerSide} | Client work: O(1)`;
      }
      ctrls.querySelector("#cZoom").oninput = (e) => { zoom = +e.target.value; ctrls.querySelector("#cZoomVal").textContent = "z" + zoom; draw(); };
      ctrls.querySelector("#cGrid").onchange = (e) => { showGrid = e.target.checked; draw(); };
      draw();
      return;
    }

    // =========================================================================
    // MODE 2: ADAPTIVE HYBRID PYRAMID / PREFETCH (AID / AID*, Khameleon)
    // =========================================================================
    if (mode === "adaptive_pyramid") {
      let thresh = opts.thresholdDefault || 38;
      let hoverTile = [2, 2];
      ctrls.innerHTML = opts.mode === "prefetch"
        ? `<span style="color:#334155;font-weight:600">Move cursor across map to trigger predictive prefetch halo</span>`
        : `<label>Dense/Sparse Threshold <input type="range" id="cTh" min="10" max="120" value="${thresh}"><span id="cThVal">${thresh} pts</span></label>
           <span style="color:#64748b">Orange = Pre-rendered Image Tile · Blue = Sparse Data Tile</span>`;
      function draw() {
        drawBasemap(ctx, W, H, true);
        const cols = 6, rows = 4;
        const tw = W / cols, th = H / rows;
        let imgCnt = 0, dataCnt = 0;
        for (let ty = 0; ty < rows; ty++) {
          for (let tx = 0; tx < cols; tx++) {
            const x0 = tx / cols, x1 = (tx + 1) / cols, y0 = ty / rows, y1 = (ty + 1) / rows;
            const pts = DATA.points.filter(p => p.x >= x0 && p.x < x1 && p.y >= y0 && p.y < y1);
            if (opts.mode === "prefetch") {
              const dist = Math.hypot(tx - hoverTile[0], ty - hoverTile[1]);
              if (dist < 0.5) {
                ctx.fillStyle = "rgba(34,197,94,0.28)";
              } else if (dist <= 1.5) {
                ctx.fillStyle = "rgba(56,189,248,0.18)";
              } else {
                ctx.fillStyle = "rgba(15,23,42,0.45)";
              }
              ctx.fillRect(tx * tw, ty * th, tw, th);
              for (const p of pts) {
                ctx.fillStyle = dist <= 1.5 ? "rgba(251,191,36,0.75)" : "rgba(148,163,184,0.3)";
                ctx.fillRect(p.x * W, p.y * H, 2, 2);
              }
              ctx.strokeStyle = dist < 0.5 ? "#22c55e" : (dist <= 1.5 ? "#38bdf8" : "rgba(255,255,255,0.18)");
              ctx.lineWidth = dist < 0.5 ? 2 : 1;
              ctx.strokeRect(tx * tw, ty * th, tw, th);
            } else {
              const isDense = pts.length >= thresh;
              if (isDense) imgCnt++; else dataCnt++;
              ctx.fillStyle = isDense ? "rgba(249,115,22,0.22)" : "rgba(56,189,248,0.10)";
              ctx.fillRect(tx * tw, ty * th, tw, th);
              for (const p of pts) {
                ctx.fillStyle = isDense ? "rgba(253,186,116,0.72)" : "rgba(125,211,252,0.85)";
                ctx.fillRect(p.x * W, p.y * H, isDense ? 2.2 : 2.6, isDense ? 2.2 : 2.6);
              }
              ctx.strokeStyle = isDense ? "rgba(249,115,22,0.8)" : "rgba(56,189,248,0.55)";
              ctx.lineWidth = 1.2;
              ctx.strokeRect(tx * tw + 0.5, ty * th + 0.5, tw - 1, th - 1);
              ctx.fillStyle = "#fff";
              ctx.font = "9px monospace";
              ctx.fillText(isDense ? `IMG(${pts.length})` : `DATA(${pts.length})`, tx * tw + 4, ty * th + 12);
            }
          }
        }
        hud.textContent = opts.mode === "prefetch"
          ? `Active tile: (${hoverTile[0]},${hoverTile[1]}) | Prefetched neighbors: 8 | Perceived latency: ~30 ms`
          : `Hybrid Index (Both): ${imgCnt} Image tiles + ${dataCnt} Data tiles | Adaptive threshold=${thresh}`;
      }
      if (opts.mode === "prefetch") {
        canvas.onmousemove = (e) => {
          const r = canvas.getBoundingClientRect();
          const tx = Math.min(5, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 6)));
          const ty = Math.min(3, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * 4)));
          if (tx !== hoverTile[0] || ty !== hoverTile[1]) { hoverTile = [tx, ty]; draw(); }
        };
      } else {
        ctrls.querySelector("#cTh").oninput = (e) => { thresh = +e.target.value; ctrls.querySelector("#cThVal").textContent = thresh + " pts"; draw(); };
      }
      draw();
      return;
    }

    // =========================================================================
    // MODE 3: SERVER ON-DEMAND RASTERIZATION & STYLING (HiVision, GeoServer, Datashader, MapD)
    // =========================================================================
    if (mode === "server_raster_style") {
      let cmap = opts.cmap || "inferno";
      let gamma = 0.5;
      let catFilter = "ALL";
      ctrls.innerHTML = `
        <label>Colormap
          <select id="cMap">
            <option value="inferno" ${cmap === "inferno" ? "selected" : ""}>Inferno</option>
            <option value="viridis" ${cmap === "viridis" ? "selected" : ""}>Viridis</option>
            <option value="magma" ${cmap === "magma" ? "selected" : ""}>Magma</option>
            <option value="civic" ${cmap === "civic" ? "selected" : ""}>Civic Blue</option>
          </select>
        </label>
        <label>Gamma <input type="range" id="cGam" min="25" max="100" value="50"></label>
        ${opts.allowFilter ? `<label>Category <select id="cCat"><option value="ALL">All (2,400)</option><option value="Transit">Transit</option><option value="Commercial">Commercial</option><option value="Leisure">Leisure</option><option value="Freight">Freight</option></select></label>` : ""}
      `;
      function draw() {
        drawBasemap(ctx, W, H, cmap !== "civic");
        const gxN = 90, gyN = 52;
        const grid = new Float32Array(gxN * gyN);
        let mx = 1, shown = 0;
        for (const p of DATA.points) {
          if (catFilter !== "ALL" && p.cat !== catFilter) continue;
          shown++;
          const gx = Math.min(gxN - 1, Math.floor(p.x * gxN));
          const gy = Math.min(gyN - 1, Math.floor(p.y * gyN));
          const v = ++grid[gy * gxN + gx];
          if (v > mx) mx = v;
        }
        const cw = W / gxN, ch = H / gyN;
        const ramp = RAMPS[cmap];
        for (let gy = 0; gy < gyN; gy++) {
          for (let gx = 0; gx < gxN; gx++) {
            const v = grid[gy * gxN + gx];
            if (!v) continue;
            ctx.fillStyle = lerpColor(ramp, Math.pow(v / mx, gamma));
            ctx.fillRect(gx * cw, gy * ch, cw + 0.5, ch + 0.5);
          }
        }
        hud.textContent = `Server Render (${sys.engine}) -> PNG Pixels | Matched: ${shown.toLocaleString()} pts | Colormap: ${cmap}`;
      }
      ctrls.querySelector("#cMap").onchange = (e) => { cmap = e.target.value; draw(); };
      ctrls.querySelector("#cGam").oninput = (e) => { gamma = +e.target.value / 100; draw(); };
      if (opts.allowFilter) ctrls.querySelector("#cCat").onchange = (e) => { catFilter = e.target.value; draw(); };
      draw();
      return;
    }

    // =========================================================================
    // MODE 4: KERNEL DENSITY VISUALIZATION (LIBKDV / KDV-Explorer)
    // =========================================================================
    if (mode === "kdv_heatmap") {
      let bw = opts.bwDefault || 28;
      let res = 54;
      ctrls.innerHTML = `
        <label>Gaussian Bandwidth h <input type="range" id="cBw" min="10" max="60" value="${bw}"><span id="cBwVal">${bw} px</span></label>
        <label>Grid Resolution
          <select id="cRes"><option value="36">36×22 (Fast)</option><option value="54" selected>54×32 (Balanced)</option><option value="72">72×42 (Fine)</option></select>
        </label>
      `;
      function draw() {
        const t0 = performance.now();
        drawBasemap(ctx, W, H, true);
        const gxN = res, gyN = Math.round(res * H / W);
        const cw = W / gxN, ch = H / gyN;
        // Fast binned histogram + separable Gaussian blur (mirrors LIBKDV complexity optimization)
        const bin = new Float32Array(gxN * gyN);
        for (const p of DATA.points) {
          const gx = Math.min(gxN - 1, Math.floor(p.x * gxN));
          const gy = Math.min(gyN - 1, Math.floor(p.y * gyN));
          bin[gy * gxN + gx] += 1;
        }
        const sig = Math.max(0.7, (bw / W) * gxN);
        const rad = Math.ceil(sig * 2.5);
        const kern = [];
        for (let k = -rad; k <= rad; k++) kern.push(Math.exp(-(k * k) / (2 * sig * sig)));
        const tmp = new Float32Array(gxN * gyN);
        const out = new Float32Array(gxN * gyN);
        for (let y = 0; y < gyN; y++) {
          for (let x = 0; x < gxN; x++) {
            let s = 0;
            for (let k = -rad; k <= rad; k++) {
              const xx = x + k;
              if (xx >= 0 && xx < gxN) s += bin[y * gxN + xx] * kern[k + rad];
            }
            tmp[y * gxN + x] = s;
          }
        }
        let mx = 1e-6;
        for (let y = 0; y < gyN; y++) {
          for (let x = 0; x < gxN; x++) {
            let s = 0;
            for (let k = -rad; k <= rad; k++) {
              const yy = y + k;
              if (yy >= 0 && yy < gyN) s += tmp[yy * gxN + x] * kern[k + rad];
            }
            out[y * gxN + x] = s;
            if (s > mx) mx = s;
          }
        }
        for (let y = 0; y < gyN; y++) {
          for (let x = 0; x < gxN; x++) {
            const v = out[y * gxN + x] / mx;
            if (v < 0.04) continue;
            ctx.fillStyle = lerpColor(RAMPS.viridis, Math.pow(v, 0.72));
            ctx.globalAlpha = Math.min(0.92, v * 1.45);
            ctx.fillRect(x * cw, y * ch, cw + 0.6, ch + 0.6);
          }
        }
        ctx.globalAlpha = 1;
        const dt = (performance.now() - t0).toFixed(1);
        hud.textContent = `KDV (h=${bw}px) | ${gxN}×${gyN} surface | Local compute: ${dt} ms`;
      }
      ctrls.querySelector("#cBw").oninput = (e) => { bw = +e.target.value; ctrls.querySelector("#cBwVal").textContent = bw + " px"; draw(); };
      ctrls.querySelector("#cRes").onchange = (e) => { res = +e.target.value; draw(); };
      draw();
      return;
    }

    // =========================================================================
    // MODE 5: LINKED SPATIAL CUBE + 24H TIME HISTOGRAM BRUSH (Nanocubes, Falcon, Mosaic, Cloudberry, NeuroSketch, etc.)
    // =========================================================================
    if (mode === "cube_linked") {
      let hMin = 6, hMax = 21;
      let catFilter = "ALL";
      const mapH = 220, histY = 230, histH = 72;
      ctrls.innerHTML = `
        <label>Hours <input type="range" id="cH0" min="0" max="22" value="${hMin}"> to <input type="range" id="cH1" min="1" max="23" value="${hMax}"> <span id="cHVal" style="font-weight:700">${hMin}:00–${hMax}:00</span></label>
        <label>Category
          <select id="cCat"><option value="ALL">All</option><option value="Transit">Transit</option><option value="Commercial">Commercial</option><option value="Leisure">Leisure</option><option value="Freight">Freight</option></select>
        </label>
      `;
      function draw() {
        drawBasemap(ctx, W, mapH, true);
        const gxN = 48, gyN = 24;
        const grid = new Float32Array(gxN * gyN);
        const histAll = new Int32Array(24);
        const histSel = new Int32Array(24);
        let mx = 1, matched = 0;
        const polyCounts = new Int32Array(12);
        for (const p of DATA.points) {
          if (catFilter !== "ALL" && p.cat !== catFilter) continue;
          histAll[p.hour]++;
          if (p.hour >= hMin && p.hour <= hMax) {
            histSel[p.hour]++;
            matched++;
            polyCounts[p.polyId]++;
            const gx = Math.min(gxN - 1, Math.floor(p.x * gxN));
            const gy = Math.min(gyN - 1, Math.floor(p.y * gyN));
            const v = ++grid[gy * gxN + gx];
            if (v > mx) mx = v;
          }
        }
        const cw = W / gxN, ch = mapH / gyN;
        for (let gy = 0; gy < gyN; gy++) {
          for (let gx = 0; gx < gxN; gx++) {
            const v = grid[gy * gxN + gx];
            if (!v) continue;
            ctx.fillStyle = lerpColor(RAMPS.magma, Math.pow(v / mx, 0.55));
            ctx.fillRect(gx * cw, gy * ch, cw + 0.5, ch + 0.5);
          }
        }
        if (opts.topK) {
          const top3 = DATA.polygons.map((p, i) => ({ name: p.name, cx: p.cx, cy: p.cy, c: polyCounts[i] }))
            .sort((a, b) => b.c - a.c).slice(0, 3);
          top3.forEach((t, idx) => {
            ctx.fillStyle = "rgba(15,23,42,0.85)";
            ctx.fillRect(t.cx * W - 44, t.cy * mapH - 9, 88, 17);
            ctx.strokeStyle = "#fbbf24";
            ctx.strokeRect(t.cx * W - 44, t.cy * mapH - 9, 88, 17);
            ctx.fillStyle = "#fde68a";
            ctx.font = "bold 9px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(`#${idx + 1} ${t.name.split(" ")[0]} (${t.c})`, t.cx * W, t.cy * mapH + 3);
          });
          ctx.textAlign = "left";
        }
        // Bottom 24h Linked Histogram
        ctx.fillStyle = "#111827";
        ctx.fillRect(0, mapH, W, H - mapH);
        ctx.strokeStyle = "#334155";
        ctx.beginPath(); ctx.moveTo(0, mapH); ctx.lineTo(W, mapH); ctx.stroke();
        const maxH = Math.max(1, ...histAll);
        const bw = (W - 24) / 24;
        for (let h = 0; h < 24; h++) {
          const x = 12 + h * bw;
          const bhAll = (histAll[h] / maxH) * (histH - 18);
          const bhSel = (histSel[h] / maxH) * (histH - 18);
          ctx.fillStyle = "#334155";
          ctx.fillRect(x + 1, histY + (histH - 18) - bhAll, bw - 3, bhAll);
          if (bhSel > 0) {
            ctx.fillStyle = "#38bdf8";
            ctx.fillRect(x + 1, histY + (histH - 18) - bhSel, bw - 3, bhSel);
          }
          if (h % 3 === 0) {
            ctx.fillStyle = "#94a3b8";
            ctx.font = "9px monospace";
            ctx.fillText(`${h}h`, x + 1, H - 5);
          }
        }
        const extra = opts.approxBadge ? ` | ${opts.approxBadge}` : (opts.hybridCache ? " | Hybrid Cube Cache: HIT" : " | Pre-binned Cube: <5 ms");
        hud.textContent = `Aggregates (${matched.toLocaleString()} / 2,400 events)${extra}`;
      }
      ctrls.querySelector("#cH0").oninput = (e) => { hMin = Math.min(+e.target.value, hMax); ctrls.querySelector("#cHVal").textContent = `${hMin}:00–${hMax}:00`; draw(); };
      ctrls.querySelector("#cH1").oninput = (e) => { hMax = Math.max(+e.target.value, hMin); ctrls.querySelector("#cHVal").textContent = `${hMin}:00–${hMax}:00`; draw(); };
      ctrls.querySelector("#cCat").onchange = (e) => { catFilter = e.target.value; draw(); };
      draw();
      return;
    }

    // =========================================================================
    // MODE 6: POLYGON AGGREGATION (Raster Join, GeoBlocks)
    // =========================================================================
    if (mode === "polygon_agg") {
      let showOverlay = true;
      let selPoly = 5;
      ctrls.innerHTML = `
        <label><input type="checkbox" id="cOv" checked> Show ${opts.engineNote || "Acceleration Grid"}</label>
        <span style="color:#64748b">Click any district polygon to inspect point-in-polygon count</span>
      `;
      const counts = new Int32Array(12);
      for (const p of DATA.points) counts[p.polyId]++;
      const mx = Math.max(1, ...counts);
      function draw() {
        drawBasemap(ctx, W, H, true);
        if (showOverlay) {
          ctx.strokeStyle = "rgba(56,189,248,0.16)";
          ctx.lineWidth = 0.8;
          for (let x = 0; x < W; x += 18) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
          for (let y = 0; y < H; y += 18) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
        }
        for (const p of DATA.polygons) {
          const t = counts[p.id] / mx;
          ctx.beginPath();
          p.pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x * W, y * H) : ctx.lineTo(x * W, y * H));
          ctx.closePath();
          ctx.fillStyle = lerpColor(RAMPS.viridis, t);
          ctx.globalAlpha = p.id === selPoly ? 0.92 : 0.68;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = p.id === selPoly ? "#fef08a" : "#e2e8f0";
          ctx.lineWidth = p.id === selPoly ? 2.4 : 1;
          ctx.stroke();
          ctx.fillStyle = "#fff";
          ctx.font = "bold 10px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(p.name.split(" ")[0], p.cx * W, p.cy * H - 3);
          ctx.font = "10px monospace";
          ctx.fillText(`${counts[p.id]} pts`, p.cx * W, p.cy * H + 10);
        }
        ctx.textAlign = "left";
        const sp = DATA.polygons[selPoly];
        hud.textContent = `${opts.engineNote} | Selected: ${sp.name} = ${counts[selPoly]} pts`;
      }
      canvas.onclick = (e) => {
        const r = canvas.getBoundingClientRect();
        const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
        const found = DATA.polygons.find(p => u >= p.x0 && u <= p.x1 && v >= p.y0 && v <= p.y1);
        if (found) { selPoly = found.id; draw(); }
      };
      ctrls.querySelector("#cOv").onchange = (e) => { showOverlay = e.target.checked; draw(); };
      draw();
      return;
    }

    // =========================================================================
    // MODE 7: VECTOR FEATURES — SAMPLING / SELECTION / QUERY (Map Thinning, SOS, VAS, POIsam, Rainbow, TaxiVis, Tabula, Kyrix, STIG, Kepler.gl)
    // =========================================================================
    if (mode === "vector_features_query") {
      let budget = opts.budgetDefault || 45; // percentage of points (scaled)
      let catFilter = "ALL";
      let hoverPt = null;
      ctrls.innerHTML = `
        <label>Feature Budget <input type="range" id="cBud" min="5" max="100" value="${budget}"><span id="cBudVal">${Math.round(budget * 12)} pts</span></label>
        ${!opts.fixedTiles ? `<label>Filter <select id="cCat"><option value="ALL">All Categories</option><option value="Transit">Transit</option><option value="Commercial">Commercial</option><option value="Leisure">Leisure</option><option value="Freight">Freight</option></select></label>` : `<span style="color:#64748b">Fixed per-zoom thinned hierarchy</span>`}
      `;
      const catColors = { Transit: "#38bdf8", Commercial: "#f59e0b", Leisure: "#4ade80", Freight: "#f472b6" };
      let currentShown = [];
      function draw() {
        drawBasemap(ctx, W, H, true);
        const limit = Math.round(budget * 12);
        let pool = DATA.points.filter(p => catFilter === "ALL" || p.cat === catFilter);
        if (opts.diversify) {
          // Grid-diversified selection (POIsam style)
          const taken = new Set(), out = [];
          const cell = Math.max(12, Math.round(62 - budget * 0.45));
          for (const p of pool) {
            const key = `${Math.floor(p.x * cell)}_${Math.floor(p.y * cell)}`;
            if (!taken.has(key)) { taken.add(key); out.push(p); if (out.length >= limit) break; }
          }
          currentShown = out;
        } else {
          currentShown = pool.slice(0, limit);
        }
        if (opts.trajectories) {
          ctx.lineWidth = 0.85;
          for (let i = 0; i < Math.min(180, currentShown.length); i++) {
            const p = currentShown[i];
            ctx.strokeStyle = "rgba(56,189,248,0.22)";
            ctx.beginPath(); ctx.moveTo(p.x * W, p.y * H); ctx.lineTo(p.dx * W, p.dy * H); ctx.stroke();
          }
        }
        for (const p of currentShown) {
          ctx.fillStyle = catColors[p.cat];
          ctx.beginPath();
          ctx.arc(p.x * W, p.y * H, opts.diversify ? 3.2 : 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
        if (hoverPt) {
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(hoverPt.x * W, hoverPt.y * H, 6, 0, Math.PI * 2); ctx.stroke();
        }
        hud.textContent = `Served Payload: Features (${currentShown.length} / 2,400) | Client Render | Hover a point`;
      }
      canvas.onmousemove = (e) => {
        const r = canvas.getBoundingClientRect();
        const mx = (e.clientX - r.left) / r.width, my = (e.clientY - r.top) / r.height;
        let best = null, bd = 0.025;
        for (const p of currentShown) {
          const d = Math.hypot(p.x - mx, p.y - my);
          if (d < bd) { bd = d; best = p; }
        }
        hoverPt = best;
        showTip(best ? `Feature #${best.id} · ${best.cat} · ${best.hour}:00 · ${DATA.polygons[best.polyId].name}` : "");
        draw();
      };
      ctrls.querySelector("#cBud").oninput = (e) => { budget = +e.target.value; ctrls.querySelector("#cBudVal").textContent = Math.round(budget * 12) + " pts"; draw(); };
      if (!opts.fixedTiles) ctrls.querySelector("#cCat").onchange = (e) => { catFilter = e.target.value; draw(); };
      draw();
      return;
    }

    // =========================================================================
    // MODE 8: CLIENT VECTOR TILES & STYLING (HiFIVE, Starlet, PostGIS, MapLibre, deck.gl, Lonboard)
    // =========================================================================
    if (mode === "vector_tiles_style") {
      let theme = "dark";
      let budget = opts.budgetDefault || 80;
      let strokeW = 1.6;
      ctrls.innerHTML = `
        <label>Client Style
          <select id="cTh"><option value="dark">Midnight Dark</option><option value="light">Carto Light</option><option value="blueprint">Blueprint</option></select>
        </label>
        <label>Road Width <input type="range" id="cSw" min="1" max="4" step="0.5" value="${strokeW}"></label>
        ${opts.showBudget ? `<label>Tile Byte Budget <input type="range" id="cBud" min="15" max="100" value="${budget}"><span id="cBudVal">${Math.round(budget * 1.6)} KB</span></label>` : ""}
      `;
      function draw() {
        const bg = theme === "dark" ? "#0f172a" : (theme === "light" ? "#f8fafc" : "#0b2545");
        const roadCol = theme === "dark" ? "#38bdf8" : (theme === "light" ? "#475569" : "#93c5fd");
        const polyFill = theme === "dark" ? "rgba(51,65,85,0.45)" : (theme === "light" ? "rgba(226,232,240,0.7)" : "rgba(30,64,175,0.28)");
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
        // Vector tile boundaries (2x2)
        ctx.strokeStyle = theme === "light" ? "rgba(15,23,42,0.14)" : "rgba(255,255,255,0.14)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
        ctx.setLineDash([]);
        // Polygons
        for (const p of DATA.polygons) {
          ctx.beginPath();
          p.pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x * W, y * H) : ctx.lineTo(x * W, y * H));
          ctx.closePath();
          ctx.fillStyle = p.isPark ? (theme === "light" ? "#bbf7d0" : "rgba(34,197,94,0.28)") : polyFill;
          ctx.fill();
          ctx.strokeStyle = theme === "light" ? "#94a3b8" : "rgba(148,163,184,0.35)";
          ctx.lineWidth = 1; ctx.stroke();
        }
        // Arterial roads
        ctx.strokeStyle = roadCol; ctx.lineWidth = strokeW;
        for (const rd of DATA.roads) {
          ctx.beginPath();
          rd.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x * W, y * H) : ctx.lineTo(x * W, y * H));
          ctx.stroke();
        }
        // Features scaled by byte budget
        const count = Math.round((budget / 100) * 1400);
        const ptCol = theme === "dark" ? "#fbbf24" : (theme === "light" ? "#dc2626" : "#67e8f9");
        ctx.fillStyle = ptCol;
        for (let i = 0; i < count; i++) {
          const p = DATA.points[i];
          ctx.beginPath(); ctx.arc(p.x * W, p.y * H, 2.0, 0, Math.PI * 2); ctx.fill();
        }
        hud.textContent = `Client Vector Tiles (MVT) | ${count} features | Instant GPU restyle (0 server calls)`;
      }
      ctrls.querySelector("#cTh").onchange = (e) => { theme = e.target.value; draw(); };
      ctrls.querySelector("#cSw").oninput = (e) => { strokeW = +e.target.value; draw(); };
      if (opts.showBudget) ctrls.querySelector("#cBud").oninput = (e) => { budget = +e.target.value; ctrls.querySelector("#cBudVal").textContent = Math.round(budget * 1.6) + " KB"; draw(); };
      draw();
      return;
    }

    // =========================================================================
    // MODE 9: RASTER BANDS / MAP ALGEBRA / PREFETCH (RDPro, SHAHED, GEE, TiTiler, rasdaman, GRASS GIS, ForeCache, deck.gl-raster, OpenLayers, Xarray-Spatial, ScalaR)
    // =========================================================================
    if (mode === "raster_bands") {
      let band = opts.band || "ndvi";
      let stretch = 1.0;
      let resDiv = opts.mode === "scalar" ? 2 : 1;
      ctrls.innerHTML = `
        <label>Raster Band / Op
          <select id="cBand">
            <option value="ndvi" ${band === "ndvi" ? "selected" : ""}>NDVI Vegetation</option>
            <option value="heat" ${band === "heat" ? "selected" : ""}>Urban Heat Island</option>
            <option value="elev" ${band === "elev" ? "selected" : ""}>DEM Elevation</option>
            <option value="hillshade" ${band === "hillshade" ? "selected" : ""}>Terrain Hillshade</option>
          </select>
        </label>
        <label>Contrast <input type="range" id="cStr" min="60" max="160" value="100"></label>
        ${opts.mode === "scalar" ? `<label>Regrid Reduction <select id="cDiv"><option value="1">1× (64×64)</option><option value="2" selected>2× (32×32)</option><option value="4">4× (16×16)</option></select></label>` : ""}
      `;
      const bandMeta = {
        ndvi:      { arr: DATA.raster.ndvi,      ramp: RAMPS.ndvi,    unit: "NDVI", label: "Vegetation Index" },
        heat:      { arr: DATA.raster.heat,      ramp: RAMPS.inferno, unit: "°C",   label: "Surface Temp" },
        elev:      { arr: DATA.raster.elev,      ramp: RAMPS.elev,    unit: "m",    label: "Elevation" },
        hillshade: { arr: DATA.raster.hillshade, ramp: RAMPS.gray,    unit: "ill.", label: "Hillshade" }
      };
      function draw() {
        const { N } = DATA.raster;
        const m = bandMeta[band];
        const step = resDiv;
        const cw = (W / N) * step, ch = (H / N) * step;
        for (let gy = 0; gy < N; gy += step) {
          for (let gx = 0; gx < N; gx += step) {
            const v = Math.min(1, Math.max(0, (m.arr[gy * N + gx] - 0.5) * stretch + 0.5));
            ctx.fillStyle = lerpColor(m.ramp, v);
            ctx.fillRect((gx / N) * W, (gy / N) * H, cw + 0.6, ch + 0.6);
          }
        }
        // Subtle overlay of shared Central Park & Waterfront frame for comparability
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 1;
        ctx.strokeRect(W * 0.27, H * 0.05, W * 0.225, H * 0.292);
        if (opts.mode === "prefetch") {
          ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1.5; ctx.setLineDash([5, 3]);
          ctx.strokeRect(W * 0.25, H * 0.20, W * 0.50, H * 0.60);
          ctx.setLineDash([]);
        }
        const tag = opts.mode === "gpu_client" ? "Client WebGL2 Shader (60 FPS)" : (opts.mode === "scalar" ? `SciDB Regrid ${N / step}×${N / step}` : `${sys.engine} Raster Engine`);
        hud.textContent = `${tag} | Band: ${m.label} | Hover to probe pixel`;
      }
      canvas.onmousemove = (e) => {
        const r = canvas.getBoundingClientRect();
        const gx = Math.min(63, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 64)));
        const gy = Math.min(63, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * 64)));
        const val = bandMeta[band].arr[gy * 64 + gx];
        const disp = band === "heat" ? `${(22 + val * 16).toFixed(1)} °C` : (band === "elev" ? `${Math.round(val * 145)} m` : val.toFixed(2));
        showTip(`Cell (${gx}, ${gy}) · ${bandMeta[band].label}: ${disp}`);
      };
      ctrls.querySelector("#cBand").onchange = (e) => { band = e.target.value; draw(); };
      ctrls.querySelector("#cStr").oninput = (e) => { stretch = +e.target.value / 100; draw(); };
      if (opts.mode === "scalar") ctrls.querySelector("#cDiv").onchange = (e) => { resDiv = +e.target.value; draw(); };
      draw();
      return;
    }

    // =========================================================================
    // MODE 10: INTERACTIVE 3D URBAN BUILDINGS, LIDAR & SHADOW ACCRUAL
    // =========================================================================
    if (mode === "3d_urban") {
      let yaw = -0.62;
      let pitch = 0.56;
      let lodPct = 75;
      let sunHour = 14;
      let minFloors = 0;
      let dragging = false, lastX = 0;

      const mode3d = opts.mode || "buildings";
      ctrls.innerHTML = `
        <label>Orbit Yaw <input type="range" id="cYaw" min="-314" max="314" value="${Math.round(yaw * 100)}"></label>
        ${mode3d === "pointcloud" ? `<label>LOD Point Budget <input type="range" id="cLod" min="15" max="100" value="${lodPct}"><span id="cLodVal">${Math.round(lodPct * 16)} pts</span></label>` : ""}
        ${mode3d === "shadow" ? `<label>Sun Hour <input type="range" id="cSun" min="7" max="18" value="${sunHour}"><span id="cSunVal">${sunHour}:00</span></label>` : ""}
        ${mode3d === "buildings" ? `<label>Min Floors <input type="range" id="cFl" min="0" max="45" value="0"><span id="cFlVal">0+</span></label>` : ""}
        <span style="color:#64748b">Drag canvas to orbit 3D city</span>
      `;

      function project(x, y, z) {
        // Center around (0.5, 0.5)
        const cx = x - 0.5, cy = y - 0.5;
        const rx = cx * Math.cos(yaw) - cy * Math.sin(yaw);
        const ry = cx * Math.sin(yaw) + cy * Math.cos(yaw);
        const scale = 370;
        const sx = W * 0.5 + rx * scale;
        const sy = H * 0.58 + ry * scale * Math.sin(pitch) - z * 145 * Math.cos(pitch);
        return [sx, sy, ry];
      }

      function draw() {
        ctx.fillStyle = "#0b1324";
        ctx.fillRect(0, 0, W, H);
        // Base ground plane
        const corners = [[0.04, 0.05], [0.96, 0.05], [0.96, 0.95], [0.04, 0.95]].map(([x, y]) => project(x, y, 0));
        ctx.beginPath();
        corners.forEach(([sx, sy], i) => i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy));
        ctx.closePath();
        ctx.fillStyle = "#162137"; ctx.fill();
        ctx.strokeStyle = "#334155"; ctx.lineWidth = 1.2; ctx.stroke();

        // Central Park green footprint on ground
        const pk = [[0.27, 0.06], [0.49, 0.06], [0.49, 0.34], [0.27, 0.34]].map(([x, y]) => project(x, y, 0.002));
        ctx.beginPath();
        pk.forEach(([sx, sy], i) => i === 0 ? ctx.moveTo(sx, sy) : ctx.lineTo(sx, sy));
        ctx.closePath();
        ctx.fillStyle = "rgba(34,197,94,0.28)"; ctx.fill();

        if (mode3d === "pointcloud") {
          const nPts = Math.round((lodPct / 100) * DATA.lidar.length);
          const pts = DATA.lidar.slice(0, nPts).map(p => ({ p, pr: project(p.x, p.y, p.z) }));
          pts.sort((a, b) => a.pr[2] - b.pr[2]);
          for (const { p, pr } of pts) {
            ctx.fillStyle = lerpColor(RAMPS.viridis, Math.min(1, p.z * 1.1));
            ctx.fillRect(pr[0] - 1.1, pr[1] - 1.1, 2.3, 2.3);
          }
          hud.textContent = `3D Point Cloud LOD: ${nPts.toLocaleString()} pts | ${sys.engine} · ${sys.render}`;
          return;
        }

        // Painter's sort buildings back-to-front
        const sorted = DATA.buildings.filter(b => b.floors >= minFloors)
          .map(b => ({ b, depth: project(b.x, b.y, 0)[2] }))
          .sort((a, b) => a.depth - b.depth);

        // Cast shadows first if Shadow Accrual mode
        if (mode3d === "shadow") {
          const sunAngle = ((sunHour - 12) / 6) * 1.05;
          const sxOff = Math.sin(sunAngle) * 0.24;
          const syOff = -Math.cos(sunAngle) * 0.16;
          ctx.fillStyle = "rgba(30, 58, 138, 0.44)";
          for (const { b } of sorted) {
            const p0 = project(b.x - b.w / 2, b.y - b.d / 2, 0.003);
            const p1 = project(b.x + b.w / 2, b.y - b.d / 2, 0.003);
            const p2 = project(b.x + b.w / 2 + sxOff * b.h, b.y + b.d / 2 + syOff * b.h, 0.003);
            const p3 = project(b.x - b.w / 2 + sxOff * b.h, b.y + b.d / 2 + syOff * b.h, 0.003);
            ctx.beginPath();
            ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]);
            ctx.closePath(); ctx.fill();
          }
        }

        const rankCols = ["#38bdf8", "#f472b6", "#4ade80", "#fbbf24"];
        const useCols = { Office: "#60a5fa", Residential: "#34d399", "Mixed-Use": "#fbbf24", Civic: "#c084fc" };
        for (const { b } of sorted) {
          const hw = b.w / 2, hd = b.d / 2;
          const b0 = project(b.x - hw, b.y - hd, 0), b1 = project(b.x + hw, b.y - hd, 0);
          const b2 = project(b.x + hw, b.y + hd, 0), b3 = project(b.x - hw, b.y + hd, 0);
          const t0 = project(b.x - hw, b.y - hd, b.h), t1 = project(b.x + hw, b.y - hd, b.h);
          const t2 = project(b.x + hw, b.y + hd, b.h), t3 = project(b.x - hw, b.y + hd, b.h);
          const baseCol = mode3d === "mpi" ? rankCols[b.mpiRank] : (mode3d === "shadow" ? "#cbd5e1" : useCols[b.use]);
          // Side faces
          ctx.fillStyle = baseCol; ctx.globalAlpha = 0.62;
          [[b0, b1, t1, t0], [b1, b2, t2, t1], [b2, b3, t3, t2], [b3, b0, t0, t3]].forEach(f => {
            ctx.beginPath();
            f.forEach((pt, i) => i === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]));
            ctx.closePath(); ctx.fill();
          });
          // Roof
          ctx.globalAlpha = 0.95;
          ctx.beginPath();
          [t0, t1, t2, t3].forEach((pt, i) => i === 0 ? ctx.moveTo(pt[0], pt[1]) : ctx.lineTo(pt[0], pt[1]));
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(15,23,42,0.75)"; ctx.lineWidth = 0.8; ctx.stroke();
          ctx.globalAlpha = 1;
        }
        hud.textContent = mode3d === "shadow"
          ? `Shadow Accrual Maps | Sun ${sunHour}:00 | ${sorted.length} buildings GPU shadow accumulation`
          : (mode3d === "mpi" ? `ParaView MPI (4 Ranks color-coded) | Server IceT composite` : `3D Urban Model (${sorted.length} / 42 bldgs ≥ ${minFloors}F) | Colored by Land Use`);
      }

      canvas.onmousedown = (e) => { dragging = true; lastX = e.clientX; };
      window.addEventListener("mouseup", () => { dragging = false; });
      canvas.onmousemove = (e) => {
        if (!dragging) return;
        yaw += (e.clientX - lastX) * 0.012;
        lastX = e.clientX;
        ctrls.querySelector("#cYaw").value = Math.round(((yaw + Math.PI) % (2 * Math.PI) - Math.PI) * 100);
        draw();
      };
      ctrls.querySelector("#cYaw").oninput = (e) => { yaw = +e.target.value / 100; draw(); };
      if (mode3d === "pointcloud") ctrls.querySelector("#cLod").oninput = (e) => { lodPct = +e.target.value; ctrls.querySelector("#cLodVal").textContent = Math.round(lodPct * 16) + " pts"; draw(); };
      if (mode3d === "shadow") ctrls.querySelector("#cSun").oninput = (e) => { sunHour = +e.target.value; ctrls.querySelector("#cSunVal").textContent = sunHour + ":00"; draw(); };
      if (mode3d === "buildings") ctrls.querySelector("#cFl").oninput = (e) => { minFloors = +e.target.value; ctrls.querySelector("#cFlVal").textContent = minFloors + "+"; draw(); };
      draw();
      return;
    }

    // =========================================================================
    // MODE 11: DECLARATIVE GRAMMARS, PHYSICAL VIS DESIGN & LLM/HCI AUTHORING
    // =========================================================================
    if (mode === "declarative_llm") {
      specBox.style.display = "block";
      const presets = {
        lasek: [
          { label: "Prompt 1: Magma Night Hotspots", style: "magma", spec: 'Prompt: "Highlight evening transit corridors in magma on a dark basemap"\n-> Generated MapLibre Style JSON: { paint: { circle-color: interpolate(density, magma), background: "#0b1220" } }' },
          { label: "Prompt 2: Colorblind-Safe Civic", style: "civic", spec: 'Prompt: "Make a colorblind-safe civic map showing district choropleths"\n-> Generated MapLibre Style JSON: { paint: { fill-color: viridis(count), line-opacity: 0.7 } }' }
        ],
        catalyst: [
          { label: "Query 1: Discover & Tile Transit", style: "magma", spec: 'Prompt: "Find NYC mobility layers in catalog, join with districts, build MVT tiles"\n-> CATALYST Plan: catalog.search("nyc_mobility") -> spatial_join(districts) -> starlet.build_mvt(z=10..15)' },
          { label: "Query 2: Park Proximity Overlay", style: "ndvi", spec: 'Prompt: "Overlay Central Park green space with evening leisure trips"\n-> CATALYST Plan: catalog.search("parks") -> filter(hour>=16) -> tile_index.serve()' }
        ],
        geovisa11y: [
          { label: "Screen-Reader QA: Hotspot Summary", style: "civic", spec: 'User Q: "Where is the highest trip density and how does it compare to Central Park?"\n-> GeoVisA11y Audio Summary: "Midtown Core has the highest density (816 trips, 34% of total), 3.4x higher than Central Park (240 trips, north-center)."' },
          { label: "Screen-Reader QA: Regional Trend", style: "magma", spec: 'User Q: "Compare Financial District vs. East Bridge Corridor."\n-> GeoVisA11y Audio Summary: "Financial District (southwest) peaks at 9:00 AM (576 trips); Bridge Corridor (southeast) peaks at 8:00 PM (240 trips)."' }
        ],
        physvis: [
          { label: "SLA < 50 ms (Choose Cube)", style: "magma", spec: 'Logical Spec: linked(geo_heatmap, hour_hist)\nSLA: 50 ms -> Physical Optimizer selects: [CPU Pre-Aggregated Cube + Client Canvas] (est. 14 ms, 42 MB RAM)' },
          { label: "SLA < 250 ms + Styling (Choose MVT)", style: "civic", spec: 'Logical Spec: pan_zoom(vector_features, dynamic_style)\nSLA: 250 ms -> Physical Optimizer selects: [Vector Tiles (HiFIVE/Starlet) + WebGL Client] (est. 68 ms)' }
        ],
        default: [
          { label: "Encoding: Density Heatmap", style: "magma", spec: '{\n  "$schema": "vega-lite / declarative-geo",\n  "mark": "geoshape + rect_bin",\n  "encoding": { "x": "lon", "y": "lat", "color": {"aggregate": "count", "scheme": "magma"} }\n}' },
          { label: "Encoding: District Choropleth", style: "civic", spec: '{\n  "$schema": "vega-lite / declarative-geo",\n  "mark": "geoshape",\n  "encoding": { "color": {"field": "trip_count", "scale": {"scheme": "viridis"}} }\n}' }
        ]
      };
      const items = presets[opts.preset] || presets.default;
      let activeIdx = 0;

      ctrls.innerHTML = items.map((it, idx) =>
        `<button type="button" class="${idx === 0 ? "ctrl-active" : ""}" data-pidx="${idx}">${it.label}</button>`
      ).join("");

      function draw() {
        const cur = items[activeIdx];
        specBox.textContent = cur.spec;
        if (cur.style === "civic") {
          const counts = new Int32Array(12);
          for (const p of DATA.points) counts[p.polyId]++;
          const mx = Math.max(1, ...counts);
          drawBasemap(ctx, W, H, false);
          for (const p of DATA.polygons) {
            ctx.beginPath();
            p.pts.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x * W, y * H) : ctx.lineTo(x * W, y * H));
            ctx.closePath();
            ctx.fillStyle = lerpColor(RAMPS.viridis, counts[p.id] / mx);
            ctx.globalAlpha = 0.78; ctx.fill(); ctx.globalAlpha = 1;
            ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.4; ctx.stroke();
            ctx.fillStyle = "#0f172a"; ctx.font = "bold 9.5px sans-serif"; ctx.textAlign = "center";
            ctx.fillText(`${p.name.split(" ")[0]} (${counts[p.id]})`, p.cx * W, p.cy * H + 3);
          }
          ctx.textAlign = "left";
        } else if (cur.style === "ndvi") {
          const { N, ndvi } = DATA.raster;
          const cw = W / N, ch = H / N;
          for (let gy = 0; gy < N; gy++) for (let gx = 0; gx < N; gx++) {
            ctx.fillStyle = lerpColor(RAMPS.ndvi, ndvi[gy * N + gx]);
            ctx.fillRect(gx * cw, gy * ch, cw + 0.5, ch + 0.5);
          }
          ctx.fillStyle = "rgba(251,191,36,0.72)";
          for (const p of DATA.points) if (p.hour >= 16) ctx.fillRect(p.x * W, p.y * H, 2.2, 2.2);
        } else {
          drawBasemap(ctx, W, H, true);
          const gxN = 64, gyN = 38;
          const grid = new Float32Array(gxN * gyN);
          let mx = 1;
          for (const p of DATA.points) {
            const gx = Math.min(gxN - 1, Math.floor(p.x * gxN));
            const gy = Math.min(gyN - 1, Math.floor(p.y * gyN));
            const v = ++grid[gy * gxN + gx];
            if (v > mx) mx = v;
          }
          const cw = W / gxN, ch = H / gyN;
          for (let gy = 0; gy < gyN; gy++) for (let gx = 0; gx < gxN; gx++) {
            const v = grid[gy * gxN + gx]; if (!v) continue;
            ctx.fillStyle = lerpColor(RAMPS.magma, Math.pow(v / mx, 0.52));
            ctx.fillRect(gx * cw, gy * ch, cw + 0.6, ch + 0.6);
          }
        }
        hud.textContent = `Part 5 Orthogonal Layer: ${sys.name} | Click buttons below to switch spec/prompt`;
      }

      ctrls.querySelectorAll("button").forEach(btn => {
        btn.onclick = () => {
          activeIdx = +btn.dataset.pidx;
          ctrls.querySelectorAll("button").forEach(b => b.classList.remove("ctrl-active"));
          btn.classList.add("ctrl-active");
          draw();
        };
      });
      draw();
    }
  };
})();
