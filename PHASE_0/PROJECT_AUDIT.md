# PROJECT_AUDIT.md
## Akiris Digital Twin — Repository Audit
**Phase 0 | Akiris: Factory Rescue**
*Audited: December 2026*

---

## 1. REPOSITORY OVERVIEW

The existing project is a production-grade **Digital Twin of an Automotive Assembly Line** built for the Accenture Innovation Challenge Round 2. It is clean, well-documented and architecturally sound. No orphaned, duplicate or broken files were found in the core application.

**Repository root:** `E:\Hardik\Programming\digitalTwinV2\digital-twin\`

```
digital-twin/
├── backend/            FastAPI application, simulation, ML, ingestion
├── frontend/           React + TypeScript + Vite application
├── configs/            YAML factory configurations and scenarios
├── data/               SQLite databases, model artifacts
├── docker/             Dockerfile(s)
├── docs/               Load test, scenario, security audit reports
├── load/               Locust load-test scripts
├── scripts/            Utility scripts (seed, smoke, etc.)
├── .env.example        All 50+ environment variable knobs
├── docker-compose.yml  Docker Compose (PostgreSQL + backend + frontend + ops)
├── INNOVATIONS_SUMMARY.md
├── README.md
├── RUN_ME.md
└── vercel.json         Vercel rewrite rules for /api proxy
```

---

## 2. FRONTEND AUDIT

**Location:** `frontend/`
**Framework:** React 18.3.1 + TypeScript 5.5.3 + Vite 5.3.4

### Dependencies (from package.json)

| Package | Version | Purpose |
|---------|---------|---------|
| react | 18.3.1 | UI framework |
| typescript | 5.5.3 | Type safety |
| vite | 5.3.4 | Build + dev server |
| tailwindcss | 3.4.6 | Utility CSS |
| @tanstack/react-query | 5.51.0 | Server state / data fetching |
| recharts | 2.12.7 | Charts and visualizations |
| react-router-dom | (implicit) | Routing |

### Source File Map

```
frontend/src/
├── App.tsx                 Main layout: factory selector, persona switcher, tab routing
├── main.tsx               React entry point
├── api.ts                 Shared API fetch layer with line_id selector
├── components.tsx         StatusChip, Legend, StateNotice, TechDetails — reusable UI atoms
│
├── pages/
│   ├── Supervisor.tsx     Floor supervisor: bottleneck alerts, at-risk vehicles, scenario injection
│   ├── Manager.tsx        Plant manager: trends, model trust, observability advisor
│   └── Leadership.tsx     Leadership: ROI calculations, scenario grid, maintenance queue
│
├── ObsAdvisor.tsx         Innovation 1 — Observability gap analysis (critical/high/medium/low)
├── CFAnalysis.tsx         Innovation 2 — Correlated contributing factors (ranked evidence)
├── ShadowSim.tsx          Innovation 3 — Shadow simulation for proposed changes
├── DefectTraceback.tsx    Innovation 4 — Defect origin tracing + exposure mapping
├── PredictionTrust.tsx    Innovation 5 — Model lifecycle + revalidation + deployment
├── FactorySetup.tsx       Factory configuration wizard (8-step)
├── StationDrawer.tsx      Station detail panel: KPIs, sensors, recommendations
└── VehiclePanel.tsx       Vehicle genealogy: journey trace + factor analysis
```

### Routing
- No dedicated router file found; navigation is persona-state-driven within `App.tsx`
- Vercel rewrites `/api/*` to backend

### State Management
- **React Query** for all server state (auto-cached, refetch on factory switch)
- **useState / useReducer** for local component state
- **Module-level activeLineId singleton** in `api.ts` — all hooks append `?line_id=`
- No Zustand in current build (was removed per INNOVATIONS_SUMMARY notes)

### Existing Visualizations
| Visualization | Location | Reusable for Game |
|---|---|---|
| Bottleneck ranking bar charts | Supervisor.tsx | YES — station health bars |
| Production trend line charts | Manager.tsx | YES — production KPI HUD |
| Station KPI snapshots (queue, utilization, wear) | StationDrawer.tsx | YES — station drill-down |
| Defect propagation grid | DefectTraceback.tsx | YES — incident spread view |
| Maintenance queue timeline | Leadership.tsx | YES — tech assignment board |
| Model performance metrics | PredictionTrust.tsx | PARTIAL — game trust indicator |
| Observability coverage map | ObsAdvisor.tsx | YES — sensor upgrade visualization |

### Build / Deployment
- `npm run dev` → Vite dev server `:5173`
- `npm run build` → `tsc && vite build`
- Deployed: **Vercel** (`akiris-digital-twin.vercel.app`)
- API proxy: Vercel rewrites `/api` → `akiris-digital-twin.onrender.com`

---

## 3. BACKEND AUDIT

**Location:** `backend/`
**Framework:** FastAPI + SQLAlchemy 2.0 + SimPy 4.1

### Dependencies (key)

| Package | Version | Purpose |
|---------|---------|---------|
| fastapi | 0.115+ | API framework |
| uvicorn | 0.30+ | ASGI server |
| sqlalchemy | 2.0 | ORM |
| pydantic | 2.7 | Validation |
| simpy | 4.1 | Discrete-event simulation |
| scikit-learn | 1.5 | ML models |
| pandas | 2.2 | Data processing |
| numpy | 1.26 | Numerical operations |
| joblib | 1.4 | Model serialization |
| alembic | 1.13 | DB migrations |

### API Route Map (50+ endpoints)

```
/api/health                            Liveness probe
/api/ready                             Readiness check (DB)
/api/metrics                           Prometheus metrics

/api/fleet/production/summary          FPY, throughput, lead time
/api/fleet/vehicles                    Vehicle list with risk scores
/api/fleet/vehicles/{id}              Vehicle genealogy + journey

/api/analytics/bottlenecks            Composite bottleneck score + ranking
/api/analytics/observability/advisor  Station observability gap analysis
/api/analytics/contributing-factors/* Multi-causal factor ranking
/api/analytics/anomalies              IsolationForest detections
/api/analytics/defect-risks           Per-vehicle defect probability
/api/analytics/predictions            ML prediction history
/api/analytics/recommendations        Rule-engine advisory actions
/api/analytics/defects                Defect list
/api/analytics/defects/{id}/trace     Backward trace + exposure window
/api/analytics/predictions/trust      Model lifecycle + validation metrics
/api/analytics/data-quality           Station observability metrics

/api/production/stations              Station snapshots (KPIs)
/api/production/bottlenecks           Time-scoped bottleneck analysis
/api/production/inspections           Inspection results

/api/ops/injection/inject             Scenario injection (tool drift, bad batches, etc.)
/api/ops/ml/refresh                   Retrain defect model
/api/ops/ml/revalidate                Revalidation with candidate threshold

/api/shadow/changes                   Proposed change library
/api/shadow/scenarios                 Create/run shadow simulations
/api/shadow/queue                     Maintenance queue

/api/factories                        List/create factories
/api/factories/active                 Get active factory
/api/factories/{id}                   Factory details + coverage
/api/factories/{id}/activate          Switch active factory
/api/factories/{id}/simulate          Run simulator on factory
```

### Service Module Map

```
backend/services/
├── twin_state.py              Station snapshots + machine state derivation
├── bottleneck.py              Composite score (0.40·util + 0.25·max_queue + 0.20·|cycle_dev| + 0.15·downtime)
├── genealogy.py               Vehicle journey + root-cause candidate ranking
├── data_quality.py            Coverage / completeness / freshness / anomaly_rate
├── recommendations.py         Rule engine: tool wear, batch quarantine, instrumentation, climate, cycle reduction
├── business.py                ROI calculations + scenario grid
├── observability_advisor.py   Station gap analysis + projected confidence
├── contributing_factors.py    Multi-causal factor ranking
├── shadow_sim.py              Isolated scenario simulation
├── defect_traceback.py        Backward trace + exposure window
├── prediction_trust.py        Model lifecycle + validation metrics
├── injection.py               Scenario injection hooks
└── factory_config.py          Factory setup wizard + provisioning
```

---

## 4. DATABASE AUDIT

**Current storage:** SQLite (local) / PostgreSQL (Docker + production)

**Database files in `data/generated/`:**
- `twinline.db` — 38 MB, main demo (mixed coverage)
- `twinline_full.db` — 36 MB, full coverage scenario
- `twinline_brownfield.db` — 12 MB, sparse/legacy coverage
- `smoke.db` — 3 MB, test fixture

### 18-Table Schema

```
Core Topology:
  plants                    Plant entities
  production_lines          Lines per plant
  station_types             Station archetypes (11 types)
  stations                  Actual station instances (42 per line)
  sensors                   Sensors per station
  twin_context              Active factory selector

Production:
  production_batches        Supplier batches
  vehicles                  VIN, variant, batch, status, quality_score
  vehicle_events            Station visits: cycle_time, cycle_dev, anomaly_score, inspection_result
  sensor_readings           Per-cycle aggregates: mean/std/min/max + status
  inspections               Pass/fail + defect_id link
  defects                   Severity, true_root_causes (ground truth for evaluation)
  machine_events            Tool maintenance events + wear values
  station_kpis              queue_len, utilization, wear, completed per station per time
  environment_samples       temp_c, humidity per time

Analytics:
  anomalies                 detector, score 0..1, severity, features
  predictions               defect_probability, confidence, data_completeness, outcome, correct
  recommendations           scope, issue, evidence, action, severity, confidence, status=advisory
  model_versions            name, algo, version, trained_at, metrics, artifact_path, status
  data_quality_metrics      coverage, completeness, freshness_s, anomaly_rate, prediction_confidence

Innovation Support:
  simulation_scenarios      Scenario rows for shadow sim + deployment history
  maintenance_queue         Queued changes + model deployments, item_type, status
```

---

## 5. ML / SIMULATION AUDIT

### Simulation Engine (`backend/simulation/engine.py`)

**Type:** SimPy discrete-event simulation

| Property | Value |
|---|---|
| Stations | 42 (5 zones: body, paint, final) |
| Archetypes | 11 (welding, fastening, alignment, painting, torque, inspection, etc.) |
| Vehicles per run | ~2000 (configurable via `TWIN_SEED_VEHICLES`) |
| Seed | Configurable (default: 42) — fully reproducible |
| Event types | part_enter, part_exit, sensor_readings, inspections, defects, machine_events, kpi_snapshots, environment_samples |

**Four causal defect mechanisms (in `simulation/mechanisms.py`):**
1. **Tool degradation** — wear → risk multiplier ~1 + 8·wear²
2. **Supplier batch failures** — 6% bad batches, 6× defect multiplier
3. **Operator shift effects** — new operators: 1.8× variance, 1.6× defect
4. **Paint environment** — temp >30°C or humidity >65% raises defect risk

**Replayability:** Deterministic when given same seed — critical for mission design.

### ML Models

**Defect Risk Model (`backend/ml/defect_model.py`):**
- Algorithm: RandomForestClassifier (300 trees, max_depth=12, balanced subsampling)
- Features: per-vehicle sensor stats + upstream anomaly pressure + tool wear + batch history + recent instability
- Output: defect_probability (0–1), confidence score
- Training split: time-ordered 70/30 (no temporal leakage)
- Serialization: Joblib → `data/models/defect_risk_v*.joblib` (20+ versions present)
- Baseline: ROC-AUC 0.598, recall 0.80 at alert cap

**Anomaly Detection (`backend/ml/anomaly.py`):**
- Algorithm: IsolationForest per sensor profile
- Features: Robust z-scores (MAD normalization)
- Threshold: 99th percentile of training window
- Output: anomaly_score 0–1 on vehicle_events

### Scenario Coverage Worlds
| World | Sensor Coverage | Analytics Confidence |
|---|---|---|
| full | 95–100% | 0.99 |
| mixed | 70–85% | 0.67 |
| brownfield | 40–60% | 0.42 |

---

## 6. EXISTING ASSETS AUDIT

### Visual Assets

| Asset | Location | Type | Notes |
|---|---|---|---|
| reference_factory.png | `docs/reference_factory.png` | PNG | Isometric factory management game screenshot — visual target |
| reference_atmosphere.png | `docs/reference_atmosphere.png` | PNG | Dark atmospheric industrial environment — mood reference |

**No existing SVG, 3D models, icons, or animation assets found in the application.**
All current visualizations are React/Recharts code-rendered.

### Media (now archived)
- `archive/` — presentation videos (1–1.2 GB .mov), demo recordings (.mp4), PDFs, PPTX files

---

## 7. CONFIGURATION & INFRASTRUCTURE

### Environment Variables (`.env.example` — 50+ knobs)

| Variable | Default | Purpose |
|---|---|---|
| TWIN_DATABASE_URL | sqlite:///... | Database connection |
| TWIN_DEFAULT_SEED | 42 | Simulation seed (reproducibility) |
| TWIN_SEED_VEHICLES | 1500 | Vehicles per simulation run |
| TWIN_SCENARIO | mixed | Coverage scenario |
| TWIN_COST_PER_SCRAPPED_VEHICLE | 1500 | Business cost knob |
| TWIN_COST_DOWNTIME_PER_HOUR | 1300 | Business cost knob |
| TWIN_API_KEY | (none) | Mutation guard |
| TWIN_CORS_ORIGINS | * | CORS whitelist |
| TWIN_RATE_LIMIT_PER_MIN | 120 | Per-IP rate limit |

### Deployment
- **Frontend:** Vercel (`akiris-digital-twin.vercel.app`)
- **Backend:** Render (`akiris-digital-twin.onrender.com`)
- **Local:** Docker Compose (PostgreSQL 16 + FastAPI + Vite)
- **Proxy:** Vercel rewrites `/api/*` → Render backend

### Performance (from load test)
- 60 concurrent users
- 1,062 req/s sustained
- 0 failures

---

## 8. REUSABLE FEATURES INVENTORY

The following existing capabilities can be directly reused or adapted for the game:

### HIGH REUSE — Use as-is or with minimal adaptation
| Feature | File(s) | Game Use |
|---|---|---|
| SimPy simulation engine | `simulation/engine.py` | Core factory simulation loop |
| Station KPIs | `services/twin_state.py`, `production/stations` API | Machine health display |
| Bottleneck detection | `services/bottleneck.py`, `analytics/bottlenecks` API | Station problem detection |
| Defect risk predictions | `ml/defect_model.py`, `analytics/defect-risks` API | "AI alert" game mechanic |
| Anomaly detection | `ml/anomaly.py` | Early warning indicators |
| Scenario injection | `services/injection.py`, `ops/injection/inject` | Mission event scripting |
| Recommendations engine | `services/recommendations.py` | In-game advisory / journal entries |
| Maintenance queue | `shadow/queue` API | Technician assignment system |
| Vehicle genealogy | `services/genealogy.py` | Vehicle tracking panel |
| Environment samples (temp/humidity) | Simulation + DB | Environmental hazard mechanic |
| Tool wear mechanism | `simulation/mechanisms.py` | Upgrade/maintenance progression |
| Supplier batch failures | `simulation/mechanisms.py` | Random event scripting |
| Factory configuration YAML | `configs/automotive_line.yaml` | Per-mission factory setup |
| Deterministic seed | `TWIN_DEFAULT_SEED` | Reproducible missions |
| Tailwind CSS | `frontend/` | Game UI styling |
| React Query | `frontend/` | API data fetching |
| StatusChip, Legend components | `components.tsx` | Game UI atoms |
| StationDrawer | `StationDrawer.tsx` | Station inspection panel |

### MEDIUM REUSE — Needs adaptation
| Feature | File(s) | Adaptation Needed |
|---|---|---|
| Supervisor page layout | `pages/Supervisor.tsx` | Convert to game HUD |
| Contributing factors | `services/contributing_factors.py` | Drive diagnosis minigame |
| Defect traceback | `services/defect_traceback.py` | Root-cause investigation mechanic |
| Observability advisor | `services/observability_advisor.py` | Drive sensor upgrade decisions |
| Shadow simulation | `services/shadow_sim.py` | "What-if" scenario planning |
| Business ROI | `services/business.py` | Game economy math foundation |
| Data quality metrics | `services/data_quality.py` | Sensor calibration feedback |

### LOW REUSE — Inspirational only
| Feature | Notes |
|---|---|
| Manager persona | Leadership-level dashboards are too abstract for moment-to-moment gameplay |
| Prediction trust lifecycle | Too meta for game — but can inspire journal entries about "AI confidence" |
| Model versioning | Not needed in game |

---

## 9. MISSING CAPABILITIES (Not Implemented in Original)

The following game-required systems do not exist in the original codebase and must be built:

| System | Why Missing | Priority |
|---|---|---|
| Game economy (money, costs, revenue) | Not a game — no financial simulation | CRITICAL |
| Player actions / decisions | Read-only advisory system | CRITICAL |
| Equipment upgrade system | No upgrade mechanic | CRITICAL |
| Maintenance personnel system | No staffing simulation | CRITICAL |
| Repair minigames | Not interactive | CRITICAL |
| Mission system / campaign | No narrative structure | CRITICAL |
| Game HUD / overlay | Dashboard, not game UI | CRITICAL |
| Opening cinematic / intro | Not present | HIGH |
| Tutorial system | Not present | HIGH |
| Engineering journal | Not present | HIGH |
| In-game time clock | Sim tracks time internally but not exposed | HIGH |
| Difficulty scaling | Static simulation | HIGH |
| Scoring system | No player score | HIGH |
| Game state persistence (save/load) | Not present | MEDIUM |
| Sound effects / ambient audio | Not present | MEDIUM |
| Isometric factory visualization | Only chart visualizations exist | MEDIUM |
| Animated machine states | No animation system | MEDIUM |
| Mobile-responsive game layout | Desktop-first only | MEDIUM |

---

## 10. TECHNICAL RISKS

| Risk | Severity | Notes |
|---|---|---|
| Render backend cold starts (free tier) | HIGH | 30–60s spin-up — game needs warm backend or offline mode |
| SimPy not real-time | HIGH | Runs as batch simulation, not tick-by-tick — needs adaptation |
| SQLite concurrency under game load | MEDIUM | Writes from simulation + reads from game UI may conflict |
| No existing animation system | MEDIUM | Will need Framer Motion or CSS transitions from scratch |
| Large video demo files in archive | LOW | 3 GB+ in archive/ — not code but wastes disk |
| 20+ model artifact versions in data/ | LOW | Housekeeping only, doesn't affect functionality |

---

## 11. WHAT REMAINS UNINSPECTED

The following areas were not fully read due to size, but are confirmed to exist:

| Area | Reason |
|---|---|
| `backend/tests/` | 24 tests confirmed passing; content not read line-by-line |
| `configs/factories/` | Per-factory YAML configs — structure confirmed, contents not fully read |
| `load/` | Locust scripts — not relevant to game |
| `data/models/` | 20+ joblib artifacts — confirmed present, not decompiled |
| Full Alembic migration history | Exists but migration content not read |

---

*End of PROJECT_AUDIT.md*
