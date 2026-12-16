// Complete dataset of 68 execution systems + 11 declarative/HCI/AI works
// synchronized with the SIGMOD 2027 Geospatial Data Visualization tutorial taxonomy.
// Benchmark figures are taken from each system's flagship publication or official specification.

window.TAXONOMY_SYSTEMS = [
  // =========================================================================
  // PART 2: VECTOR DATA (40 execution systems)
  // =========================================================================
  {
    id: "hadoopviz", name: "HadoopViz", year: 2016, venue: "ICDE", comm: "DB",
    input: "Vector", engine: "Distributed", payload: "Pixels", index: "Image", iface: "Pre-rendered tiles", render: "Server",
    dataset: "14B NASA points / 219 GB OSM",
    latency: "~90 s (14B gigapixel image)",
    mechanism: "MapReduce partition–plot–merge multilevel image pyramid",
    summary: "Formulates big spatial visualization as extensible distributed partition, plot, and merge operators on Hadoop MapReduce to pre-render gigapixel tile pyramids.",
    cite: "Eldawy et al., HadoopViz: A MapReduce Framework for Extensible Visualization of Big Spatial Data, ICDE 2016.",
    demoMode: "tile_pyramid", demoOpts: { style: "heat", zoomDefault: 12 }
  },
  {
    id: "geosparkviz", name: "GeoSparkViz", year: 2018, venue: "SSDBM", comm: "DB",
    input: "Vector", engine: "Distributed", payload: "Pixels", index: "Image", iface: "Pre-rendered tiles", render: "Server",
    dataset: "1.7B OSM + 1.3B NYC taxi (219 GB)",
    latency: "4–5 min (gigapixel pyramid)",
    mechanism: "In-memory Apache Spark spatial RDD rasterization & tile stitching",
    summary: "Extends GeoSpark (Apache Sedona) with distributed in-memory spatial rasterization and overlay operators that generate gigapixel heatmaps and scatterplots on Spark clusters.",
    cite: "Yu et al., GeoSparkViz: A Scalable Geospatial Data Visualization Framework in the Apache Spark Ecosystem, SSDBM 2018.",
    demoMode: "tile_pyramid", demoOpts: { style: "scatter", zoomDefault: 12 }
  },
  {
    id: "aidstar", name: "AID / AID*", year: 2022, venue: "IEEE TKDE / ICDE", comm: "DB",
    input: "Vector", engine: "Distributed", payload: "Pixels", index: "Both", iface: "Pre-rendered tiles", render: "Server",
    dataset: "1.1B+ points (UCR-STAR)",
    latency: "<50 ms tile serve; 10x smaller index",
    mechanism: "Adaptive hybrid Image+Data quadtree avoiding sparse-tile explosion",
    summary: "Classifies tiles into dense image tiles (pre-rendered) and sparse data tiles (indexed for on-demand plotting), powering the UCR-STAR repository without exhaustive deep-zoom storage blowup.",
    cite: "Ghosh & Eldawy, AID*: A Spatial Index for Visual Exploration of Geo-Spatial Data, IEEE TKDE 2022.",
    demoMode: "adaptive_pyramid", demoOpts: { thresholdDefault: 38, mode: "aid" }
  },
  {
    id: "hivision", name: "HiVision", year: 2021, venue: "Comput. Geosci.", comm: "GIS",
    input: "Vector", engine: "Distributed", payload: "Pixels", index: "Data", iface: "Styling", render: "Server",
    dataset: "1B+ OSM vector segments",
    latency: "<300 ms on-demand tile render",
    mechanism: "Display-driven pixel-centric distributed rasterization",
    summary: "Inverts traditional data-driven plotting by iterating over display pixels in parallel against a distributed spatial index, keeping latency bounded regardless of raw vector density.",
    cite: "Ma et al., HiVision: Rapid Visualization of Large-Scale Spatial Vector Data, Comput. Geosci. 2021.",
    demoMode: "server_raster_style", demoOpts: { cmap: "viridis", allowFilter: false }
  },
  {
    id: "hifive", name: "HiFIVE", year: 2026, venue: "ACM SIGSPATIAL", comm: "DB",
    input: "Vector", engine: "Distributed", payload: "Features", index: "Data", iface: "Styling", render: "Client",
    dataset: "TB-scale OSM & urban vector repos",
    latency: "Sub-100 ms MVT serve; bounded byte budget",
    mechanism: "Visualization-aware distributed vector-tile reduction & simplification",
    summary: "Formalizes the NP-hard visualization-aware vector-tile reduction problem for points, lines, and polygons, combining two-stage triage and sparsification to enforce strict per-tile byte budgets while preserving visual fidelity.",
    cite: "Bahadori & Eldawy, HiFIVE: High-Fidelity Vector-Tile Reduction for Map Exploration, ACM SIGSPATIAL 2026.",
    demoMode: "vector_tiles_style", demoOpts: { showBudget: true, budgetDefault: 65 }
  },
  {
    id: "mapthinning", name: "Map Thinning", year: 2012, venue: "SIGMOD", comm: "DB",
    input: "Vector", engine: "Distributed", payload: "Features", index: "Data", iface: "Pre-rendered tiles", render: "Client",
    dataset: "100M+ geographic table rows",
    latency: "Interactive pan/zoom over thinned hierarchy",
    mechanism: "Zoom-consistent importance-weighted spatial sampling forest",
    summary: "Selects zoom-consistent subsets of geographic features across map scales via distributed forest construction so zoomed-out views stay clutter-free while retaining high-priority objects.",
    cite: "Das Sarma et al., Efficient Spatial Sampling of Large Geographical Tables, SIGMOD 2012.",
    demoMode: "vector_features_query", demoOpts: { fixedTiles: true, budgetDefault: 35 }
  },
  {
    id: "tabula", name: "Tabula", year: 2020, venue: "ICDE", comm: "DB",
    input: "Vector", engine: "Distributed", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "1.3B NYC taxi trips on Spark",
    latency: "<200 ms dashboard query",
    mechanism: "Materialized spatial sampling cube for dashboard predicates",
    summary: "Constructs a distributed materialized sampling cube over Spark that accelerates arbitrary spatiotemporal range and attribute filters for interactive geospatial dashboards.",
    cite: "Yu & Sarwat, Turbocharging Geospatial Visualization Dashboards via a Materialized Sampling Cube Approach, ICDE 2020.",
    demoMode: "vector_features_query", demoOpts: { fixedTiles: false, budgetDefault: 55 }
  },
  {
    id: "kyrixs", name: "Kyrix-S", year: 2021, venue: "IEEE TVCG", comm: "VIS",
    input: "Vector", engine: "Distributed", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "1B+ scatterplot objects",
    latency: "<500 ms pan/zoom & filter",
    mechanism: "Declarative multi-node spatial index & zoom-level layout compiler",
    summary: "Extends Kyrix to billion-scale scatterplots and spatial point clouds via distributed spatial partitioning and automatic zoom-level decluttering.",
    cite: "Tao et al., Kyrix-S: Authoring Scalable Scatterplot Visualizations of Big Data, IEEE TVCG 2021.",
    demoMode: "vector_features_query", demoOpts: { fixedTiles: false, budgetDefault: 60 }
  },
  {
    id: "cloudberry", name: "Cloudberry", year: 2016, venue: "ACM SIGSPATIAL", comm: "DB",
    input: "Vector", engine: "Distributed", payload: "Aggregates", index: "Both", iface: "Filter / query", render: "Client",
    dataset: "1B geotagged tweets (~2 TB)",
    latency: "<500 ms progressive sliced queries",
    mechanism: "AsterixDB middleware with materialized view reuse & query slicing",
    summary: "Middleware between web map UIs (TwitterMap) and distributed stores that reuses cached spatiotemporal aggregate views and slices fresh queries into incremental mini-queries.",
    cite: "Jia et al., Towards Interactive Analytics and Visualization on One Billion Tweets, ACM SIGSPATIAL 2016.",
    demoMode: "cube_linked", demoOpts: { hybridCache: true }
  },
  {
    id: "mapvis", name: "MAP-Vis", year: 2020, venue: "Appl. Sci.", comm: "GIS",
    input: "Vector", engine: "Distributed", payload: "Aggregates", index: "Image", iface: "Filter / query", render: "Client",
    dataset: "500M+ spatiotemporal points (Spark/HBase)",
    latency: "<100 ms tile aggregate lookup",
    mechanism: "Multi-dimensional Aggregation Pyramid stored in HBase",
    summary: "Pre-aggregates massive point streams into a distributed Multi-dimensional Aggregation Pyramid indexed in HBase for millisecond spatiotemporal heatmap exploration.",
    cite: "Guan et al., MAP-Vis: A Distributed Spatio-Temporal Big Data Visualization Framework, Appl. Sci. 2020.",
    demoMode: "cube_linked", demoOpts: { hybridCache: false }
  },

  // Vector -> CPU
  {
    id: "nanocubes", name: "Nanocubes", year: 2013, venue: "IEEE TVCG", comm: "VIS",
    input: "Vector", engine: "CPU", payload: "Aggregates", index: "Image", iface: "Filter / query", render: "Client",
    dataset: "210M–1B+ events (flights / tweets)",
    latency: "<20 ms linked brushing (in-RAM)",
    mechanism: "Pointer-sharing quadtree + categorical/temporal data cube",
    summary: "Pioneering in-memory spatiotemporal data cube that shares identical subtrees across spatial and attribute hierarchies to answer linked heatmap and histogram queries in milliseconds.",
    cite: "Lins et al., Nanocubes for Real-Time Exploration of Spatiotemporal Datasets, IEEE TVCG 2013.",
    demoMode: "cube_linked", demoOpts: { hybridCache: false }
  },
  {
    id: "hashedcubes", name: "Hashedcubes", year: 2017, venue: "IEEE TVCG", comm: "VIS",
    input: "Vector", engine: "CPU", payload: "Aggregates", index: "Image", iface: "Filter / query", render: "Client",
    dataset: "500M+ spatiotemporal points",
    latency: "<30 ms query; 4–10x lower RAM than Nanocubes",
    mechanism: "Flat sorted pivot arrays replacing pointer-heavy tree cubes",
    summary: "Replaces pointer-heavy quadtree cubes with compact sorted arrays and pivot tables, slashing memory overhead while preserving real-time linked brushing.",
    cite: "Pahins et al., Hashedcubes: Simple, Low Memory, Real-Time Visual Exploration of Big Data, IEEE TVCG 2017.",
    demoMode: "cube_linked", demoOpts: { hybridCache: false }
  },
  {
    id: "topkube", name: "TopKube", year: 2018, venue: "IEEE TVCG", comm: "VIS",
    input: "Vector", engine: "CPU", payload: "Aggregates", index: "Image", iface: "Filter / query", render: "Client",
    dataset: "200M+ microblog & mobility events",
    latency: "<50 ms rank-aware top-k map query",
    mechanism: "Rank-aware spatiotemporal cube for dynamic top-k aggregates",
    summary: "Extends spatial data cubes with rank-aware summaries so analysts can interactively query top-k categories or hotspots across arbitrary spatial/temporal selections.",
    cite: "Miranda et al., TopKube: A Rank-Aware Data Cube for Real-Time Exploration of Spatiotemporal Data, IEEE TVCG 2018.",
    demoMode: "cube_linked", demoOpts: { topK: true }
  },
  {
    id: "geoblocks", name: "GeoBlocks", year: 2021, venue: "EDBT", comm: "DB",
    input: "Vector", engine: "CPU", payload: "Aggregates", index: "Image", iface: "Filter / query", render: "Client",
    dataset: "1.1B NYC taxi trips + arbitrary polygons",
    latency: "<100 ms polygon aggregation",
    mechanism: "Uniform grid pre-aggregation with interior/boundary query cache",
    summary: "Accelerates interactive aggregation over arbitrary user polygons by caching pre-aggregated spatial grid blocks that fall fully inside polygons and scanning only boundary cells.",
    cite: "Winter et al., GeoBlocks: A Query-Cache Accelerated Data Structure for Spatial Aggregation over Polygons, EDBT 2021.",
    demoMode: "polygon_agg", demoOpts: { engineNote: "Grid-Block Interior Cache" }
  },
  {
    id: "neurosketch", name: "NeuroSketch", year: 2023, venue: "PACMMOD (SIGMOD)", comm: "DB",
    input: "Vector", engine: "CPU", payload: "Aggregates", index: "Image", iface: "Filter / query", render: "Client",
    dataset: "100M+ spatial & tabular records",
    latency: "<1 ms neural range-aggregate inference",
    mechanism: "Learned neural query-answer model replacing multi-GB cubes",
    summary: "Trains compact neural networks directly on range aggregate query answers, achieving sub-millisecond interactive visual exploration in a few megabytes of memory.",
    cite: "Zeighami et al., NeuroSketch: Fast and Approximate Evaluation of Range Aggregate Queries with Neural Networks, PACMMOD 2023.",
    demoMode: "cube_linked", demoOpts: { approxBadge: "Neural Approx. (±1.4% err)" }
  },
  {
    id: "falcon", name: "Falcon", year: 2019, venue: "ACM CHI", comm: "HCI",
    input: "Vector", engine: "CPU", payload: "Aggregates", index: "Both", iface: "Filter / query", render: "Client",
    dataset: "1B+ records (flight / mobility)",
    latency: "50 FPS (<20 ms) pixel-level brushing",
    mechanism: "Prefetched 1D/2D resolution-matched data cubes on active brush",
    summary: "Pre-computes compact resolution-matched data cubes for the currently active view on hover/click so continuous brushing across billion-row SQL backends runs at 50 FPS.",
    cite: "Moritz et al., Falcon: Balancing Interactive Latency and Resolution Sensitivity for Scalable Linked Visualizations, ACM CHI 2019.",
    demoMode: "cube_linked", demoOpts: { hybridCache: true }
  },
  {
    id: "marviq", name: "Marviq", year: 2020, venue: "SIGMOD", comm: "DB",
    input: "Vector", engine: "CPU", payload: "Aggregates", index: "Both", iface: "Filter / query", render: "Client",
    dataset: "100M+ geotagged tweets / points",
    latency: "<200 ms quality-bounded spatial query",
    mechanism: "Quality-aware materialized view selection under latency budgets",
    summary: "Dynamically chooses between exact queries and materialized spatial summary views to guarantee visual quality bounds within strict interactive latency targets.",
    cite: "Dong et al., Marviq: Quality-Aware Geospatial Visualization of Range-Selection Queries Using Materialization, SIGMOD 2020.",
    demoMode: "cube_linked", demoOpts: { hybridCache: true, approxBadge: "Quality-Aware Cache" }
  },
  {
    id: "rawvis", name: "RawVis (VALINOR)", year: 2021, venue: "SIGMOD", comm: "DB",
    input: "Vector", engine: "CPU", payload: "Aggregates", index: "Both", iface: "Filter / query", render: "Client",
    dataset: "100M+ objects in raw CSV/JSON files",
    latency: "Sub-second in-situ cold-start exploration",
    mechanism: "On-the-fly adaptive in-memory tile index over raw files",
    summary: "Eliminates database loading overhead by building a lightweight adaptive tile-and-data index (VALINOR) incrementally on raw spatial files as users pan and filter.",
    cite: "Maroulis et al., RawVis: A System for Efficient In-Situ Visual Analytics, SIGMOD 2021.",
    demoMode: "cube_linked", demoOpts: { hybridCache: true }
  },
  {
    id: "mosaic", name: "Mosaic", year: 2024, venue: "IEEE TVCG", comm: "VIS",
    input: "Vector", engine: "CPU", payload: "Aggregates", index: "Both", iface: "Filter / query", render: "Client",
    dataset: "1.8B Gaia stars / 100M+ NYC rides",
    latency: "<16 ms linked views (DuckDB + pre-agg cubes)",
    mechanism: "Coordinator compiling linked selections into DuckDB pre-aggregated cubes",
    summary: "Decouples interactive visualization clients from SQL/DuckDB execution via a central coordinator that automatically materializes and reuses pre-aggregated cubes across linked map views.",
    cite: "Heer & Moritz, Mosaic: An Architecture for Scalable & Interoperable Data Views, IEEE TVCG 2024.",
    demoMode: "cube_linked", demoOpts: { hybridCache: true }
  },
  {
    id: "libkdv", name: "LIBKDV / KDV-Explorer", year: 2022, venue: "PVLDB / SIGMOD", comm: "DB",
    input: "Vector", engine: "CPU", payload: "Aggregates", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "10M+ spatial & road-network points",
    latency: "<100 ms exact/approx KDV (1000x over naive)",
    mechanism: "Quadratic-bound pruning (QUAD), sweep-line (SLAM), bandwidth sharing (SAFE)",
    summary: "Unifies complexity-optimized database algorithms for exact and approximate 2D, spatiotemporal, and road-network (PLAN) Kernel Density Visualization.",
    cite: "Chan et al., LIBKDV: A Versatile Kernel Density Visualization Library for Geospatial Analytics, PVLDB 2022.",
    demoMode: "kdv_heatmap", demoOpts: { bwDefault: 28 }
  },
  {
    id: "taxivis", name: "TaxiVis", year: 2013, venue: "IEEE TVCG", comm: "VIS",
    input: "Vector", engine: "CPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "170M+ NYC taxi trips / year",
    latency: "<500 ms origin-destination k-d tree query",
    mechanism: "Spatiotemporal k-d tree for visual origin–destination queries",
    summary: "Pioneered visual query languages for urban mobility, indexing hundreds of millions of taxi trips in a spatiotemporal k-d tree for interactive origin–destination map exploration.",
    cite: "Ferreira et al., Visual Exploration of Big Spatio-Temporal Urban Data: A Study of NYC Taxi Trips, IEEE TVCG 2013.",
    demoMode: "vector_features_query", demoOpts: { fixedTiles: false, budgetDefault: 50, trajectories: true }
  },
  {
    id: "sos", name: "SOS", year: 2015, venue: "PVLDB", comm: "DB",
    input: "Vector", engine: "CPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "100M+ spatial points (OSM / synthetic)",
    latency: "<50 ms online progressive sample",
    mechanism: "RS-tree index for independent spatial online sampling & aggregation",
    summary: "Augments an R-tree with reservoir samples at internal nodes to deliver statistically unbiased progressive spatial samples inside arbitrary viewport range queries.",
    cite: "Wang et al., Spatial Online Sampling and Aggregation, PVLDB 2015.",
    demoMode: "vector_features_query", demoOpts: { fixedTiles: false, budgetDefault: 45 }
  },
  {
    id: "vas", name: "VAS", year: 2016, venue: "ICDE", comm: "DB",
    input: "Vector", engine: "CPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "200M+ spatial records",
    latency: "Sub-second visualization-aware sample",
    mechanism: "Interchange sampling minimizing visual density distortion",
    summary: "Selects a bounded sample of tuples optimized for visual fidelity rather than uniform probability, preventing sparse regions and outliers from vanishing on zoomed-out maps.",
    cite: "Park et al., Visualization-Aware Sampling for Very Large Databases, ICDE 2016.",
    demoMode: "vector_features_query", demoOpts: { fixedTiles: false, budgetDefault: 40 }
  },
  {
    id: "poisam", name: "POIsam", year: 2018, venue: "SIGMOD", comm: "DB",
    input: "Vector", engine: "CPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "10M+ POIs (OSM / Foursquare)",
    latency: "<100 ms diversified POI selection",
    mechanism: "Spatial-diversity-maximizing k-POI selection index",
    summary: "Indexes points of interest so interactive map viewports return a small, spatially well-spread, non-overlapping set of representative POIs under zoom and filter changes.",
    cite: "Guo et al., Efficient Selection of Geospatial Data on Maps for Interactive and Visualized Exploration, SIGMOD 2018.",
    demoMode: "vector_features_query", demoOpts: { fixedTiles: false, budgetDefault: 30, diversify: true }
  },
  {
    id: "kyrix", name: "Kyrix", year: 2019, venue: "CGF (EuroVis)", comm: "VIS",
    input: "Vector", engine: "CPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "10M–100M database records (PostgreSQL)",
    latency: "<500 ms semantic zoom & pan",
    mechanism: "Declarative multi-scale spatial tile index & prefetching engine",
    summary: "Compiles declarative details-on-demand map/canvas specs into PostgreSQL spatial indexes and client tile prefetchers for smooth semantic zooming.",
    cite: "Tao et al., Kyrix: Interactive Pan/Zoom Visualizations at Scale, CGF 2019.",
    demoMode: "vector_features_query", demoOpts: { fixedTiles: false, budgetDefault: 50 }
  },
  {
    id: "rainbow", name: "Rainbow", year: 2022, venue: "EGPGV", comm: "VIS",
    input: "Vector", engine: "CPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "100M+ spatial scatterplot points",
    latency: "<100 ms result-budgeted query",
    mechanism: "Rendering-aware spatial index eliminating overplotted transfer",
    summary: "Embeds pixel-level rendering visibility into a spatial tree index so queries retrieve only visually distinct features within a strict client result-size budget.",
    cite: "Bai et al., Rainbow: A Rendering-Aware Index for High-Quality Spatial Scatterplots with Result-Size Budgets, EGPGV 2022.",
    demoMode: "vector_features_query", demoOpts: { fixedTiles: false, budgetDefault: 42 }
  },
  {
    id: "postgis", name: "PostGIS (ST_AsMVT)", year: 2017, venue: "Open-Source DB", comm: "DB",
    input: "Vector", engine: "CPU", payload: "Features", index: "Data", iface: "Styling", render: "Client",
    dataset: "10M–100M+ relational spatial rows",
    latency: "20–300 ms dynamic SQL MVT tile",
    mechanism: "In-database GiST index + SQL ST_AsMVT vector-tile encoder",
    summary: "Industry-standard PostgreSQL spatial extension that clips, simplifies, and encodes relational geometries directly into binary Mapbox Vector Tiles via SQL.",
    cite: "Open-source software (PostGIS Project, ST_AsMVT) — no archival paper.",
    demoMode: "vector_tiles_style", demoOpts: { showBudget: false, budgetDefault: 85 }
  },
  {
    id: "starlet", name: "Starlet", year: 2026, venue: "ACM SIGSPATIAL", comm: "DB",
    input: "Vector", engine: "CPU", payload: "Features", index: "Data", iface: "Styling", render: "Client",
    dataset: "42.8M polygons / 1B vertices (17.6 GB)",
    latency: "38.5 min build (<9.6 GB RAM on laptop); ms tile serve",
    mechanism: "Bounded-memory Python GeoParquet partitioning & MVT serving",
    summary: "End-to-end pip-installable Python library bridging raw GeoParquet/GeoJSON files to scalable vector-tile partitioning, indexing, and low-latency local/web serving on commodity hardware.",
    cite: "Bahadori et al., Starlet: An End-to-End Python Library for Scalable Geospatial Tiling and Vector-Tile Serving, ACM SIGSPATIAL 2026.",
    demoMode: "vector_tiles_style", demoOpts: { showBudget: true, budgetDefault: 80 }
  },
  {
    id: "geoserver", name: "GeoServer (WMS)", year: 2024, venue: "Open-Source GIS", comm: "GIS",
    input: "Vector", engine: "CPU", payload: "Pixels", index: "Data", iface: "Styling", render: "Server",
    dataset: "Enterprise PostGIS / Shapefile layers",
    latency: "100–800 ms server WMS PNG render",
    mechanism: "OGC WMS server with SLD cartographic styling rules",
    summary: "Widely deployed OGC-compliant GIS server rendering vector and raster layers on-demand into styled PNG/JPEG map images using Styled Layer Descriptor (SLD) stylesheets.",
    cite: "Open-source software (GeoServer / OSGeo) — no archival paper.",
    demoMode: "server_raster_style", demoOpts: { cmap: "civic", allowFilter: false }
  },
  {
    id: "datashader", name: "Datashader", year: 2016, venue: "Open-Source VIS", comm: "VIS",
    input: "Vector", engine: "CPU", payload: "Pixels", index: "Data", iface: "Filter / query", render: "Server",
    dataset: "300M+ US Census points (Numba/Dask)",
    latency: "50–400 ms per-frame server rasterization",
    mechanism: "Histogram-equalized per-pixel aggregation pipeline avoiding overplotting",
    summary: "Python graphics pipeline that aggregates billions of points/lines into screen-resolution pixel grids via Numba/Dask and applies perceptually uniform colormapping without overplotting.",
    cite: "Open-source software (HoloViz / Datashader) — no archival paper.",
    demoMode: "server_raster_style", demoOpts: { cmap: "inferno", allowFilter: true }
  },

  // Vector -> GPU
  {
    id: "mapd", name: "MapD / HeavyDB", year: 2016, venue: "SIGGRAPH Talks", comm: "DB",
    input: "Vector", engine: "GPU", payload: "Pixels", index: "Data", iface: "Filter / query", render: "Server",
    dataset: "1B+ points / tweets in GPU VRAM",
    latency: "<50 ms SQL filter + server GPU render",
    mechanism: "LLVM-JIT GPU SQL execution + in-situ OpenGL framebuffer rendering",
    summary: "GPU-native columnar analytical database that executes spatial SQL queries and renders billion-point maps directly in GPU memory, streaming only compressed PNG frames to the browser.",
    cite: "Root & Mostak, MapD: A GPU-Powered Big Data Analytics and Visualization Platform, SIGGRAPH Talks 2016.",
    demoMode: "server_raster_style", demoOpts: { cmap: "magma", allowFilter: true }
  },
  {
    id: "immens", name: "imMens", year: 2013, venue: "CGF (EuroVis)", comm: "VIS",
    input: "Vector", engine: "GPU", payload: "Aggregates", index: "Image", iface: "Filter / query", render: "Client",
    dataset: "1B+ records (binned multivariate tiles)",
    latency: "50 FPS (<20 ms) WebGL brushing & linking",
    mechanism: "Pre-computed multivariate binned data tiles composited in WebGL",
    summary: "Decomposes high-dimensional datasets into compact 2D/3D binned data tiles and runs parallel WebGL texture reductions on the client GPU for 50 FPS linked brushing.",
    cite: "Liu et al., imMens: Real-time Visual Querying of Big Data, CGF 2013.",
    demoMode: "cube_linked", demoOpts: { hybridCache: false }
  },
  {
    id: "neuralcubes", name: "NeuralCubes", year: 2021, venue: "IEEE BigData", comm: "VIS",
    input: "Vector", engine: "GPU", payload: "Aggregates", index: "Image", iface: "Filter / query", render: "Client",
    dataset: "100M+ spatiotemporal events",
    latency: "<15 ms GPU neural cube inference",
    mechanism: "Deep neural surrogate compressing spatiotemporal visual cubes",
    summary: "Replaces memory-intensive spatiotemporal data cubes with a GPU-accelerated neural network that predicts binned spatial and temporal counts interactively.",
    cite: "Wang et al., NeuralCubes: Deep Representations for Visual Data Exploration, IEEE BigData 2021.",
    demoMode: "cube_linked", demoOpts: { approxBadge: "Neural Surrogate (±1.8% err)" }
  },
  {
    id: "rasterjoin", name: "Raster Join", year: 2017, venue: "PVLDB", comm: "DB",
    input: "Vector", engine: "GPU", payload: "Aggregates", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "800M+ NYC taxi trips × arbitrary polygons",
    latency: "<150 ms exact/bounded polygon join",
    mechanism: "Repurposes GPU graphics rasterization for point-in-polygon joins",
    summary: "Classified under Vector because its input is 2D vector points and arbitrary polygons; leverages the GPU hardware rasterizer to project polygons onto a canvas so point containment reduces to O(1) pixel lookups.",
    cite: "Tzirita Zacharatou et al., GPU Rasterization for Real-Time Spatial Aggregation over Arbitrary Polygons, PVLDB 2017.",
    demoMode: "polygon_agg", demoOpts: { engineNote: "GPU Hardware Rasterizer" }
  },
  {
    id: "spade", name: "SPADE", year: 2022, venue: "ICDE", comm: "DB",
    input: "Vector", engine: "GPU", payload: "Aggregates", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "1B+ spatial objects on commodity GPU",
    latency: "<100–300 ms GPU spatial join & agg",
    mechanism: "GPU-friendly geometric data model & canvas algebra",
    summary: "Provides a general-purpose GPU spatial database engine built on a geometric canvas algebra, supporting interactive spatial joins, filters, and aggregations on commodity GPUs.",
    cite: "Doraiswamy & Freire, SPADE: GPU-Powered Spatial Database Engine for Commodity Hardware, ICDE 2022.",
    demoMode: "cube_linked", demoOpts: { hybridCache: false }
  },
  {
    id: "stig", name: "STIG", year: 2016, venue: "ICDE", comm: "DB",
    input: "Vector", engine: "GPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "500M+ NYC taxi & Twitter records",
    latency: "<250 ms spatiotemporal range query",
    mechanism: "CPU–GPU k-d tree spatial index for historical exploration",
    summary: "Organizes historical spatiotemporal datasets in a GPU-accelerated k-d tree enabling sub-second interactive range filtering and visual exploration.",
    cite: "Doraiswamy et al., A GPU-based Index to Support Interactive Spatio-temporal Queries over Historical Data, ICDE 2016.",
    demoMode: "vector_features_query", demoOpts: { fixedTiles: false, budgetDefault: 65 }
  },
  {
    id: "keplergl", name: "Kepler.gl", year: 2018, venue: "Open-Source GIS/VIS", comm: "GIS",
    input: "Vector", engine: "GPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "1M–10M+ points in browser (DuckDB/Arrow)",
    latency: "60 FPS WebGL time-slider & brush",
    mechanism: "Browser-native WebGL geospatial analytics app atop deck.gl",
    summary: "Widely used browser-based geospatial exploration studio built on deck.gl offering interactive time filters, hexbins, arc layers, and GPU vector rendering.",
    cite: "Open-source software (kepler.gl / OpenJS Foundation) — no archival paper.",
    demoMode: "vector_features_query", demoOpts: { fixedTiles: false, budgetDefault: 70, trajectories: true }
  },
  {
    id: "deckgl", name: "deck.gl", year: 2019, venue: "Open-Source VIS/GIS", comm: "VIS",
    input: "Vector", engine: "GPU", payload: "Features", index: "Data", iface: "Styling", render: "Client",
    dataset: "10M+ GPU-instanced features (WebGL2/WebGPU)",
    latency: "60 FPS client GPU instanced layers",
    mechanism: "Declarative GPU-accelerated layered map rendering framework",
    summary: "WebGL2/WebGPU visualization framework rendering massive point, path, polygon, and hexbin layers directly on client GPUs with declarative layer composition.",
    cite: "Open-source software (vis.gl / deck.gl) — also listed in Part 5.",
    demoMode: "vector_tiles_style", demoOpts: { showBudget: false, budgetDefault: 90 }
  },
  {
    id: "maplibre", name: "MapLibre GL JS", year: 2024, venue: "Open-Source GIS", comm: "GIS",
    input: "Vector", engine: "GPU", payload: "Features", index: "Data", iface: "Styling", render: "Client",
    dataset: "Planet-scale OSM via MVT / PMTiles",
    latency: "60 FPS continuous zoom & style updates",
    mechanism: "Client WebGL vector-tile engine with data-driven style specs",
    summary: "Open-source WebGL map renderer that decodes binary vector tiles on the client and evaluates expressive data-driven styling rules at 60 FPS.",
    cite: "Open-source software (MapLibre) — no archival paper.",
    demoMode: "vector_tiles_style", demoOpts: { showBudget: false, budgetDefault: 85 }
  },
  {
    id: "lonboard", name: "Lonboard", year: 2024, venue: "Open-Source GIS", comm: "GIS",
    input: "Vector", engine: "GPU", payload: "Features", index: "Data", iface: "Styling", render: "Client",
    dataset: "5M–10M+ GeoArrow features in Jupyter",
    latency: "60 FPS zero-copy Arrow→GPU upload",
    mechanism: "GeoArrow columnar binary transfer directly into deck.gl GPU buffers",
    summary: "Python/Jupyter geospatial library bypassing JSON serialization by streaming GeoArrow columnar buffers directly to browser WebGL shaders.",
    cite: "Open-source software (Development Seed / Lonboard) — no archival paper.",
    demoMode: "vector_tiles_style", demoOpts: { showBudget: false, budgetDefault: 95 }
  },

  // =========================================================================
  // PART 3: RASTER DATA (13 execution systems)
  // =========================================================================
  {
    id: "scalar", name: "ScalaR (SciDB)", year: 2013, venue: "IEEE BigData", comm: "DB",
    input: "Raster", engine: "Distributed", payload: "Aggregates", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "Multi-GB/TB SciDB scientific arrays",
    latency: "<100 ms dynamically reduced array query",
    mechanism: "Dynamic array regridding & aggregation middleware over SciDB",
    summary: "Intercepts web map queries over multi-dimensional SciDB arrays and inserts server-side resolution-reduction operators so returned payloads stay small and interactive.",
    cite: "Battle et al., Dynamic Reduction of Query Result Sets for Interactive Visualization, IEEE BigData 2013.",
    demoMode: "raster_bands", demoOpts: { mode: "scalar", band: "elev" }
  },
  {
    id: "shahed", name: "SHAHED", year: 2015, venue: "ICDE", comm: "DB",
    input: "Raster", engine: "Distributed", payload: "Pixels", index: "Data", iface: "Filter / query", render: "Server",
    dataset: "NASA LP DAAC satellite archive (TB+)",
    latency: "Seconds for spatio-temporal map queries",
    mechanism: "MapReduce spatio-temporal satellite quadtree & heat-video builder",
    summary: "Indexes massive NASA satellite raster archives on Hadoop to support spatio-temporal selection queries, aggregate heatmaps, and animated time-lapse visualizations.",
    cite: "Eldawy et al., SHAHED: A MapReduce-based System for Querying and Visualizing Spatio-temporal Satellite Data, ICDE 2015.",
    demoMode: "raster_bands", demoOpts: { mode: "standard", band: "heat" }
  },
  {
    id: "rdpro", name: "RDPro", year: 2024, venue: "PVLDB", comm: "DB",
    input: "Raster", engine: "Distributed", payload: "Pixels", index: "Data", iface: "Filter / query", render: "Server",
    dataset: "Multi-TB Sentinel/Landsat imagery",
    latency: "Up to 100x faster than prior raster engines",
    mechanism: "Maplet distributed raster data model on Apache Spark",
    summary: "Introduces the Maplet data model on Spark to handle tile-boundary dependencies in shared-nothing clusters for scalable multi-terabyte raster analytics and visualization.",
    cite: "Shang et al., RDPro: Distributed Processing of Big Raster Data, PVLDB 2024.",
    demoMode: "raster_bands", demoOpts: { mode: "standard", band: "ndvi" }
  },
  {
    id: "gee", name: "Google Earth Engine", year: 2017, venue: "Remote Sens. Environ.", comm: "GIS",
    input: "Raster", engine: "Distributed", payload: "Pixels", index: "Image", iface: "Styling", render: "Server",
    dataset: "Petabytes of global satellite imagery",
    latency: "Sub-second lazy per-viewport tile eval",
    mechanism: "Lazy demand-driven tile pyramid evaluation on Google cloud",
    summary: "Evaluates planetary-scale band math, cloud masking, and spectral indices lazily only for the requested screen tiles at the user's current zoom level.",
    cite: "Gorelick et al., Google Earth Engine: Planetary-Scale Geospatial Analysis for Everyone, Remote Sens. Environ. 2017.",
    demoMode: "raster_bands", demoOpts: { mode: "standard", band: "ndvi" }
  },
  {
    id: "nasagibs", name: "NASA GIBS", year: 2018, venue: "Operational GIS", comm: "GIS",
    input: "Raster", engine: "Distributed", payload: "Pixels", index: "Image", iface: "Pre-rendered tiles", render: "Server",
    dataset: "20+ years global daily MODIS/VIIRS",
    latency: "<50 ms CDN WMTS tile delivery",
    mechanism: "Global pre-rendered OGC WMTS satellite imagery pyramid",
    summary: "Serves over 1,000 global daily satellite imagery products as pre-rendered OGC WMTS raster tile pyramids powering NASA Worldview.",
    cite: "Operational system (NASA Earthdata GIBS) — no archival paper.",
    demoMode: "tile_pyramid", demoOpts: { style: "raster", zoomDefault: 12 }
  },
  {
    id: "khameleon", name: "Khameleon", year: 2020, venue: "PVLDB", comm: "DB",
    input: "Raster", engine: "CPU", payload: "Pixels", index: "Image", iface: "Pre-rendered tiles", render: "Server",
    dataset: "High-resolution multi-zoom tile sets",
    latency: "~30 ms perceived latency (up to 1666x speedup)",
    mechanism: "Continuous predictive prefetching + progressive quality tuning",
    summary: "Hides network and backend I/O latency by continuously prefetching likely next tiles and progressively refining image quality as bandwidth allows.",
    cite: "Mohammed et al., Continuous Prefetch for Interactive Data Applications, PVLDB 2020.",
    demoMode: "adaptive_pyramid", demoOpts: { thresholdDefault: 45, mode: "prefetch" }
  },
  {
    id: "titiler", name: "TiTiler (COG)", year: 2021, venue: "Open-Source GIS", comm: "GIS",
    input: "Raster", engine: "CPU", payload: "Pixels", index: "Both", iface: "Styling", render: "Server",
    dataset: "Cloud object-store COG archives (TB+)",
    latency: "50–250 ms HTTP-Range COG tile render",
    mechanism: "Dynamic tile server reading Cloud Optimized GeoTIFF overviews",
    summary: "Reads embedded multi-resolution overviews and internal tiles from Cloud Optimized GeoTIFFs via HTTP range requests to render dynamically styled raster tiles on the fly.",
    cite: "Open-source software (Development Seed / TiTiler) — no archival paper.",
    demoMode: "raster_bands", demoOpts: { mode: "standard", band: "ndvi" }
  },
  {
    id: "rasdaman", name: "rasdaman (WMS)", year: 1998, venue: "SIGMOD", comm: "DB",
    input: "Raster", engine: "CPU", payload: "Pixels", index: "Data", iface: "Filter / query", render: "Server",
    dataset: "Multi-TB 2D/3D/4D datacubes",
    latency: "Sub-second tiled array query + WMS",
    mechanism: "Array DBMS with tiled storage & SQL-like raster query algebra",
    summary: "Pioneering multidimensional array DBMS storing arbitrarily tiled rasters and executing algebraic raster queries served directly over OGC WMS/WCPS.",
    cite: "Baumann et al., The Multidimensional Database System RasDaMan, SIGMOD 1998.",
    demoMode: "raster_bands", demoOpts: { mode: "standard", band: "elev" }
  },
  {
    id: "grass", name: "GRASS GIS", year: 2012, venue: "Environ. Model. Softw.", comm: "GIS",
    input: "Raster", engine: "CPU", payload: "Pixels", index: "Data", iface: "Filter / query", render: "Server",
    dataset: "Regional–continental DEMs & rasters",
    latency: "Interactive local/server raster algebra",
    mechanism: "Native tiled raster engine & r.mapcalc spatial modeling suite",
    summary: "Flagship open-source GIS featuring a mature row/tile-based CPU raster engine for terrain hillshading, hydrology, map algebra, and multi-layer visualization.",
    cite: "Neteler et al., GRASS GIS: A Multi-Purpose Open Source GIS, Environ. Model. Softw. 2012.",
    demoMode: "raster_bands", demoOpts: { mode: "standard", band: "hillshade" }
  },
  {
    id: "forecache", name: "ForeCache", year: 2016, venue: "SIGMOD", comm: "DB",
    input: "Raster", engine: "CPU", payload: "Aggregates", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "NASA MODIS global satellite arrays",
    latency: "<500 ms avg (430% faster than no-prefetch)",
    mechanism: "Markov user-navigation model prefetching array data tiles",
    summary: "Predicts analyst pan-and-zoom trajectories over scientific array databases to prefetch upcoming data tiles into a client/middleware cache before the user moves.",
    cite: "Battle et al., Dynamic Prefetching of Data Tiles for Interactive Visualization, SIGMOD 2016.",
    demoMode: "raster_bands", demoOpts: { mode: "prefetch", band: "heat" }
  },
  {
    id: "deckglraster", name: "deck.gl-raster", year: 2020, venue: "Open-Source WebGIS", comm: "GIS",
    input: "Raster", engine: "GPU", payload: "Pixels", index: "Image", iface: "Styling", render: "Client",
    dataset: "Cloud COG / Zarr tiles streamed to browser",
    latency: "60 FPS client WebGL2 band math",
    mechanism: "Client-side GPU shader band math & mesh reprojection for COGs",
    summary: "Streams raw COG/Zarr tiles straight into browser WebGL2 textures so band combinations (e.g., NDVI), colormaps, and reprojection execute client-side without a tile server.",
    cite: "Open-source software (Development Seed / deck.gl-raster) — no archival paper.",
    demoMode: "raster_bands", demoOpts: { mode: "gpu_client", band: "ndvi" }
  },
  {
    id: "openlayers", name: "OpenLayers WebGLTile", year: 2023, venue: "Open-Source WebGIS", comm: "GIS",
    input: "Raster", engine: "GPU", payload: "Pixels", index: "Image", iface: "Styling", render: "Client",
    dataset: "Multi-band GeoTIFF / COG web pyramids",
    latency: "60 FPS WebGL GLSL raster styling",
    mechanism: "Client WebGLTile layer with expression-compiled GLSL shaders",
    summary: "Compiles declarative raster band-math and contrast expressions into client-side WebGL fragment shaders for zero-round-trip interactive raster styling.",
    cite: "Open-source software (OpenLayers) — no archival paper.",
    demoMode: "raster_bands", demoOpts: { mode: "gpu_client", band: "heat" }
  },
  {
    id: "xarrayspatial", name: "Xarray-Spatial", year: 2023, venue: "Open-Source GIS", comm: "GIS",
    input: "Raster", engine: "GPU", payload: "Pixels", index: "Data", iface: "Filter / query", render: "Server",
    dataset: "Large NumPy / Dask / CuPy raster grids",
    latency: "Millisecond CUDA/CuPy focal & surface ops",
    mechanism: "GDAL-free Numba & CuPy GPU raster surface/hillshade engine",
    summary: "Executes hillshading, viewshed, slope, focal, and zonal statistics directly on server GPUs via CuPy and Dask arrays for Python geospatial pipelines.",
    cite: "Open-source software (Makepath / Xarray-Spatial) — no archival paper.",
    demoMode: "raster_bands", demoOpts: { mode: "standard", band: "hillshade" }
  },

  // =========================================================================
  // PART 4: 3D GEOSPATIAL DATA (15 execution systems)
  // =========================================================================
  {
    id: "paraview", name: "ParaView (MPI)", year: 2015, venue: "Kitware / HPC", comm: "VIS",
    input: "3D", engine: "Distributed", payload: "Pixels", index: "Data", iface: "Filter / query", render: "Server",
    dataset: "Billions of 3D cells/points across HPC nodes",
    latency: "Interactive parallel IceT image compositing",
    mechanism: "MPI-distributed 3D geometry partitioning + server pixel compositing",
    summary: "Partitions massive 3D point clouds, meshes, and volumetric simulations across MPI cluster nodes, compositing rendered frames server-side and streaming pixels to clients.",
    cite: "Ayachit, The ParaView Guide: A Parallel Visualization Application, Kitware 2015.",
    demoMode: "3d_urban", demoOpts: { mode: "mpi" }
  },
  {
    id: "tiledb", name: "TileDB-PointCloud", year: 2016, venue: "PVLDB", comm: "DB",
    input: "3D", engine: "Distributed", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "Trillion-point cloud-native LiDAR arrays",
    latency: "Sub-second sparse 3D range slice on S3",
    mechanism: "Cloud-native sparse multidimensional array storage manager",
    summary: "Stores massive LiDAR point clouds as compressed, cloud-object-store-native sparse 3D arrays supporting distributed range queries and streaming to 3D clients.",
    cite: "Papadopoulos et al., The TileDB Array Data Storage Manager, PVLDB 2016.",
    demoMode: "3d_urban", demoOpts: { mode: "pointcloud" }
  },
  {
    id: "cesiumion", name: "Cesium ion", year: 2018, venue: "Operational 3D GIS", comm: "GIS",
    input: "3D", engine: "Distributed", payload: "Features", index: "Data", iface: "Styling", render: "Client",
    dataset: "City-to-global photogrammetry & LiDAR (TB+)",
    latency: "60 FPS hierarchical 3D Tiles streaming",
    mechanism: "Distributed cloud 3D Tiles octree/mesh tiling pipeline",
    summary: "Cloud tiling platform converting raw city meshes, BIM models, and LiDAR into multi-resolution OGC 3D Tiles streamed to WebGL globes.",
    cite: "Operational platform (Cesium ion) — no archival paper.",
    demoMode: "3d_urban", demoOpts: { mode: "buildings" }
  },
  {
    id: "pgpointcloud", name: "pgPointcloud", year: 2014, venue: "Open-Source DB", comm: "DB",
    input: "3D", engine: "CPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "100M–1B+ LiDAR points in PostgreSQL",
    latency: "Sub-second SQL patch bounding-box filter",
    mechanism: "PostGIS compressed point-patch storage & GiST spatial index",
    summary: "Groups LiDAR points into spatially coherent compressed patches inside PostgreSQL/PostGIS so analysts can query 3D point clouds via standard SQL.",
    cite: "Open-source software (pgPointcloud) — no archival paper.",
    demoMode: "3d_urban", demoOpts: { mode: "pointcloud" }
  },
  {
    id: "lidarserv", name: "Lidarserv", year: 2022, venue: "CGVC", comm: "VIS",
    input: "3D", engine: "CPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "Live streaming LiDAR (Velodyne VLP-16+)",
    latency: "Up to 1.8M pts/s real-time octree ingest",
    mechanism: "Multi-threaded real-time out-of-core octree indexing server",
    summary: "Indexes incoming live LiDAR sensor streams on the fly into a queryable multi-resolution octree at up to 1.8M points/sec while serving interactive 3D clients simultaneously.",
    cite: "Bormann et al., Real-Time Indexing of Point Cloud Data During LiDAR Capture, CGVC 2022.",
    demoMode: "3d_urban", demoOpts: { mode: "pointcloud" }
  },
  {
    id: "entwine", name: "Entwine (COPC)", year: 2021, venue: "Open-Source GIS", comm: "GIS",
    input: "3D", engine: "CPU", payload: "Features", index: "Data", iface: "Styling", render: "Client",
    dataset: "USGS 3DEP national LiDAR (trillions of pts)",
    latency: "Sub-100 ms HTTP-Range octree chunk fetch",
    mechanism: "Cloud Optimized Point Cloud (COPC) single-file LAZ octree",
    summary: "Organizes massive LiDAR collections into hierarchical LAZ octrees (EPT/COPC) so clients fetch only visible LOD octree nodes directly via HTTP range requests.",
    cite: "Open-source standard/tool (Entwine / COPC) — no archival paper.",
    demoMode: "3d_urban", demoOpts: { mode: "pointcloud" }
  },
  {
    id: "lidarview", name: "LidarView (trame)", year: 2024, venue: "Open-Source VIS", comm: "VIS",
    input: "3D", engine: "GPU", payload: "Pixels", index: "Data", iface: "Filter / query", render: "Server",
    dataset: "Multi-sensor live & recorded 3D LiDAR",
    latency: "Interactive remote GPU WebRTC/trame stream",
    mechanism: "ParaView-based GPU LiDAR rendering streamed to web via trame",
    summary: "Exposes real-time 3D LiDAR SLAM, segmentation, and GPU point rendering inside standard browsers by streaming server-rendered frames through Kitware's trame framework.",
    cite: "Open-source software (Kitware LidarView + trame) — no archival paper.",
    demoMode: "3d_urban", demoOpts: { mode: "pointcloud" }
  },
  {
    id: "shadowaccrual", name: "Shadow Accrual Maps", year: 2019, venue: "IEEE TVCG", comm: "VIS",
    input: "3D", engine: "GPU", payload: "Aggregates", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "Full Manhattan 3D city model (45k+ bldgs)",
    latency: "Sub-second seasonal shadow accumulation (100x+ speedup)",
    mechanism: "Linear sun-trajectory GPU 3D shadow accrual textures",
    summary: "Exploits near-linear sun motion over short intervals to accumulate city-scale building shadows across hours, seasons, or years interactively on the GPU.",
    cite: "Miranda et al., Shadow Accrual Maps: Efficient Accumulation of City-Scale Shadows Over Time, IEEE TVCG 2019.",
    demoMode: "3d_urban", demoOpts: { mode: "shadow" }
  },
  {
    id: "urbane", name: "Urbane", year: 2015, venue: "IEEE VAST", comm: "VIS",
    input: "3D", engine: "GPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "NYC 3D buildings + sky/landmark impact layers",
    latency: "Interactive GPU 3D what-if urban impact",
    mechanism: "Multi-resolution 3D urban framework coupling geometry & impact queries",
    summary: "Enables urban planners to insert proposed skyscrapers into 3D city models and interactively evaluate sky exposure, landmark visibility, and neighborhood metrics on the GPU.",
    cite: "Ferreira et al., Urbane: A 3D Framework to Support Data Driven Decision Making in Urban Development, IEEE VAST 2015.",
    demoMode: "3d_urban", demoOpts: { mode: "buildings" }
  },
  {
    id: "citydb", name: "3DCityDB Web Client", year: 2018, venue: "Open Geospat. Data", comm: "GIS",
    input: "3D", engine: "GPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "City-scale CityGML models (Berlin / NYC)",
    latency: "60 FPS Cesium 3D semantic inspection",
    mechanism: "PostGIS/Oracle CityGML database + WebGL semantic 3D explorer",
    summary: "Links relational 3D semantic city databases (CityGML) with a Cesium-based WebGL client for interactive thematic filtering and attribute inspection over city buildings.",
    cite: "Yao et al., 3DCityDB – A 3D Geodatabase Solution for Semantic 3D City Models, Open Geospat. Data 2018.",
    demoMode: "3d_urban", demoOpts: { mode: "buildings" }
  },
  {
    id: "urbanrama", name: "UrbanRama", year: 2022, venue: "IEEE TVCG", comm: "VIS",
    input: "3D", engine: "GPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "City-scale 3D urban datasets (NYC / Chicago)",
    latency: "Interactive GPU cylindrical/street distortion",
    mechanism: "Dynamic focus+context 3D urban navigation & skyline bending",
    summary: "Combines street-level immersion and bird's-eye overview via GPU-accelerated dynamic spatial bending so analysts compare distant urban regions without losing local context.",
    cite: "Chen et al., UrbanRama: Navigating Cities in Virtual Reality, IEEE TVCG 2022.",
    demoMode: "3d_urban", demoOpts: { mode: "buildings" }
  },
  {
    id: "utk", name: "Urban Toolkit (UTK)", year: 2024, venue: "IEEE TVCG", comm: "VIS",
    input: "3D", engine: "GPU", payload: "Features", index: "Data", iface: "Filter / query", render: "Client",
    dataset: "Multi-layer 3D buildings, streets, shadow & census",
    latency: "60 FPS WebGL2 urban grammar runtime",
    mechanism: "Grammar-based spatial knots fusing physical 3D & thematic layers",
    summary: "Unifies 2D and 3D urban visual analytics through a declarative grammar ('knots') that joins physical city layers (buildings, streets, parks) with thematic data on the GPU.",
    cite: "Moreira et al., The Urban Toolkit: A Grammar-Based Framework for Urban Visual Analytics, IEEE TVCG 2024.",
    demoMode: "3d_urban", demoOpts: { mode: "buildings" }
  },
  {
    id: "plasio", name: "Plasio", year: 2014, venue: "Open-Source WebGIS", comm: "GIS",
    input: "3D", engine: "GPU", payload: "Features", index: "Data", iface: "Styling", render: "Client",
    dataset: "Tens of millions of LAS/LAZ points in browser",
    latency: "60 FPS browser WebGL LAS/LAZ decoding",
    mechanism: "Pioneering in-browser WebGL ASPRS LAS/LAZ point cloud renderer",
    summary: "Demonstrated native browser decoding and GPU rendering of compressed LiDAR (.laz) files with interactive elevation, intensity, and RGB color styling.",
    cite: "Open-source software (plas.io) — no archival paper.",
    demoMode: "3d_urban", demoOpts: { mode: "pointcloud" }
  },
  {
    id: "potree", name: "Potree", year: 2020, venue: "CGF", comm: "VIS",
    input: "3D", engine: "GPU", payload: "Features", index: "Data", iface: "Styling", render: "Client",
    dataset: "1B+ points (up to 100B+ out-of-core octree)",
    latency: "60 FPS progressive GPU / LOD streaming",
    mechanism: "Fast out-of-core octree LOD hierarchy & WebGL point splatting",
    summary: "Flagship open-source WebGL point-cloud renderer using hierarchical out-of-core octrees and progressive GPU buffers to stream billion-point LiDAR scans interactively.",
    cite: "Schütz et al., Fast Out-of-Core Octree Generation for Massive Point Clouds, CGF 2020.",
    demoMode: "3d_urban", demoOpts: { mode: "pointcloud" }
  },
  {
    id: "cesiumjs", name: "CesiumJS (3D Tiles)", year: 2017, venue: "Open-Source 3D GIS", comm: "GIS",
    input: "3D", engine: "GPU", payload: "Features", index: "Data", iface: "Styling", render: "Client",
    dataset: "Global 3D terrain, photogrammetry & city models",
    latency: "60 FPS screen-space-error LOD streaming",
    mechanism: "OGC 3D Tiles WebGL globe engine with declarative 3D styling",
    summary: "Industry-standard open-source WebGL virtual globe streaming heterogeneous 3D buildings, terrain, and point clouds according to geometric screen-space error.",
    cite: "Open-source software (CesiumJS / OGC 3D Tiles) — no archival paper.",
    demoMode: "3d_urban", demoOpts: { mode: "buildings" }
  },

  // =========================================================================
  // PART 5: DECLARATIVE LANGUAGES, HCI & AI AUTHORING (11 works)
  // =========================================================================
  {
    id: "gog", name: "Grammar of Graphics", year: 2005, venue: "Springer Book", comm: "VIS",
    input: "Declarative", engine: "Grammars", payload: "Specs", index: "Orthogonal", iface: "Declarative", render: "Authoring",
    dataset: "Conceptual algebraic specification",
    latency: "N/A (foundational theory)",
    mechanism: "Algebraic separation of data, transforms, scales, coords & marks",
    summary: "Foundational theoretical grammar decomposing any statistical graphic or thematic map into composable orthogonal layers, inspiring ggplot2, Vega-Lite, and UTK.",
    cite: "Wilkinson, The Grammar of Graphics (2nd ed.), Springer 2005.",
    demoMode: "declarative_llm", demoOpts: { preset: "grammar" }
  },
  {
    id: "d3", name: "D3", year: 2011, venue: "IEEE TVCG", comm: "VIS",
    input: "Declarative", engine: "Grammars", payload: "Specs", index: "Orthogonal", iface: "Declarative", render: "Authoring",
    dataset: "1k–100k DOM/SVG/Canvas geo features",
    latency: "Interactive browser DOM/Canvas binding",
    mechanism: "Data-driven DOM/SVG joins + built-in geographic projections",
    summary: "Binds arbitrary data directly to web DOM/SVG/Canvas elements with comprehensive cartographic projections (`d3-geo`), forming the backbone of custom web maps.",
    cite: "Bostock et al., D3: Data-Driven Documents, IEEE TVCG 2011.",
    demoMode: "declarative_llm", demoOpts: { preset: "grammar" }
  },
  {
    id: "vegalite", name: "Vega-Lite", year: 2017, venue: "IEEE TVCG", comm: "VIS",
    input: "Declarative", engine: "Grammars", payload: "Specs", index: "Orthogonal", iface: "Declarative", render: "Authoring",
    dataset: "10k–100k rows (scales to 1B via Mosaic/VegaFusion)",
    latency: "Interactive JSON grammar compilation",
    mechanism: "Concise JSON grammar for interactive charts, maps & selections",
    summary: "High-level declarative JSON grammar compiling visual encodings and interactive selections into reactive Vega dataflows (and database-backed Mosaic plans).",
    cite: "Satyanarayan et al., Vega-Lite: A Grammar of Interactive Graphics, IEEE TVCG 2017.",
    demoMode: "declarative_llm", demoOpts: { preset: "vegalite" }
  },
  {
    id: "voyager", name: "Voyager", year: 2016, venue: "IEEE TVCG", comm: "HCI",
    input: "Declarative", engine: "Grammars", payload: "Specs", index: "Orthogonal", iface: "Recommend", render: "Authoring",
    dataset: "Exploratory tabular & spatial schemas",
    latency: "Interactive faceted recommendation gallery",
    mechanism: "Perceptually ranked automatic chart & map recommendation",
    summary: "Couples manual specification with automated CompassQL recommendations so analysts systematically discover spatial and statistical patterns during open-ended exploration.",
    cite: "Wongsuphasawat et al., Voyager: Exploratory Analysis via Faceted Browsing of Visualization Recommendations, IEEE TVCG 2016.",
    demoMode: "declarative_llm", demoOpts: { preset: "voyager" }
  },
  {
    id: "deckgl_p5", name: "deck.gl (Layer API)", year: 2019, venue: "Open-Source VIS/GIS", comm: "VIS",
    input: "Declarative", engine: "Grammars", payload: "WebGL/3D", index: "Orthogonal", iface: "Layer API", render: "Authoring",
    dataset: "10M+ GPU-accelerated layered features",
    latency: "60 FPS reactive layer diffing",
    mechanism: "Declarative WebGL/WebGPU composite geospatial layer grammar",
    summary: "Exposes a clean declarative API for composing scatterplot, arc, hexbin, GeoJSON, MVT, and 3D tile layers without writing raw GLSL shaders.",
    cite: "Open-source software (vis.gl / deck.gl) — also in Part 2 Vector.",
    demoMode: "declarative_llm", demoOpts: { preset: "deckgl" }
  },
  {
    id: "utk_p5", name: "Urban Toolkit (Grammar)", year: 2024, venue: "IEEE TVCG", comm: "VIS",
    input: "Declarative", engine: "Grammars", payload: "WebGL/3D", index: "Orthogonal", iface: "Urban API", render: "Authoring",
    dataset: "Multi-modal 2D/3D urban layers",
    latency: "60 FPS compiled urban views",
    mechanism: "Declarative grammar fusing physical city geometry & thematic knots",
    summary: "Provides a concise JSON grammar for authoring linked 2D/3D urban maps, street overlays, and shadow/mobility analyses.",
    cite: "Moreira et al., The Urban Toolkit, IEEE TVCG 2024 — also in Part 4 3D.",
    demoMode: "declarative_llm", demoOpts: { preset: "utk" }
  },
  {
    id: "physvis", name: "Physical Vis. Design", year: 2025, venue: "PACMMOD (SIGMOD)", comm: "DB",
    input: "Declarative", engine: "Grammars", payload: "Compiler", index: "Orthogonal", iface: "Phys. Design", render: "Authoring",
    dataset: "Multi-million-row interactive interfaces",
    latency: "Cost-optimized plans meeting <100–500 ms SLAs",
    mechanism: "Decouples logical interface specs from physical execution/cache plans",
    summary: "Applies physical database design to visualization: automatically selects indexes, materialized cubes, and client–server splits for a declarative interface specification.",
    cite: "Chen et al., Physical Visualization Design: Decoupling Interface and System Design, PACMMOD 2025.",
    demoMode: "declarative_llm", demoOpts: { preset: "physvis" }
  },
  {
    id: "mapgpt", name: "MapGPT", year: 2024, venue: "CaGIS", comm: "GIS",
    input: "Declarative", engine: "LLM & HCI", payload: "Agents", index: "Orthogonal", iface: "Cartography", render: "Authoring",
    dataset: "Multi-layer thematic GIS workflows",
    latency: "Few-second LLM tool-calling map authoring",
    mechanism: "Autonomous LLM agent orchestrating cartographic tool chains",
    summary: "Translates natural-language mapping requests into multi-step cartographic operations (projection, classification, symbolization, layout) via LLM tool orchestration.",
    cite: "Zhang et al., MapGPT: An Autonomous Framework for Mapping by Integrating LLM and Cartographic Tools, CaGIS 2024.",
    demoMode: "declarative_llm", demoOpts: { preset: "mapgpt" }
  },
  {
    id: "lasek", name: "LASEK", year: 2025, venue: "PVLDB", comm: "DB",
    input: "Declarative", engine: "LLM & HCI", payload: "Agents", index: "Orthogonal", iface: "Style Expl.", render: "Authoring",
    dataset: "Scalable vector-tile geospatial repositories",
    latency: "Interactive LLM-guided MapLibre style synthesis",
    mechanism: "LLM-assisted cartographic style exploration over vector tiles",
    summary: "Bridges natural-language intent and client GPU vector-tile styling by generating, validating, and iteratively refining expressive MapLibre/cartographic style specifications.",
    cite: "Bahadori et al., LASEK: LLM-Assisted Style Exploration Kit for Geospatial Data, PVLDB 2025.",
    demoMode: "declarative_llm", demoOpts: { preset: "lasek" }
  },
  {
    id: "catalyst", name: "CATALYST", year: 2026, venue: "ACM SIGSPATIAL", comm: "DB",
    input: "Declarative", engine: "LLM & HCI", payload: "Agents", index: "Orthogonal", iface: "Tile Catalog", render: "Authoring",
    dataset: "42.8M features / 1.16B vertices catalog",
    latency: "Schema-bounded LLM payload + linear tiling",
    mechanism: "Catalogue-driven LLM discovery, spatial ops & automated tiling",
    summary: "Uses schema-grounded LLM reasoning to discover spatial datasets in a catalog, compose spatial joins/overlays, and materialize scalable vector tile indexes on demand.",
    cite: "Bahadori & Eldawy, CATALYST: Catalogue-driven LLM System for Spatial Tiling, ACM SIGSPATIAL 2026.",
    demoMode: "declarative_llm", demoOpts: { preset: "catalyst" }
  },
  {
    id: "geovisa11y", name: "GeoVisA11y", year: 2026, venue: "ACM CHI", comm: "HCI",
    input: "Declarative", engine: "LLM & HCI", payload: "Access.", index: "Orthogonal", iface: "Screen-Rdr QA", render: "Authoring",
    dataset: "Multi-scale thematic & interactive web maps",
    latency: "Interactive multi-scale spatial QA narration",
    mechanism: "LLM-backed accessible geovisualization QA for screen-reader users",
    summary: "Makes interactive web maps accessible to blind and low-vision analysts through structured natural-language spatial QA, regional comparisons, and multi-scale navigation.",
    cite: "Li et al., GeoVisA11y: An AI-based Geovisualization Question-Answering System for Screen-Reader Users, ACM CHI 2026.",
    demoMode: "declarative_llm", demoOpts: { preset: "geovisa11y" }
  }
];
