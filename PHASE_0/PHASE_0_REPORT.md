# PHASE_0_REPORT.md
## Akiris: Factory Rescue — Executive Summary
**Phase 0 Complete**
*December 2026*

---

## 1. WHAT WAS INSPECTED

The complete `digitalTwinV2` repository was audited. The following areas were examined:

| Area | Depth |
|---|---|
| Frontend source code (all 15 files) | Full read |
| Backend service layer (12 services) | Full read |
| Backend API routes (50+ endpoints) | Full read |
| Database schema (18 tables) | Full read |
| SimPy simulation engine | Full read |
| ML models (defect risk, anomaly) | Full read |
| Configuration files (.env.example, YAML configs) | Full read |
| Deployment configuration (Vercel, Render, Docker) | Full read |
| Existing assets | Full inventory |
| Top-level media/presentation files | Inventoried and archived |

**Repository cleanup performed:**
- Competition-era presentation files (PDFs, PPTs, 3 GB of .mov files, demo .mp4s, thumbnails) moved to `archive/` directory
- Research and uploads folders moved to `archive/`
- Core application (`digital-twin/`) untouched

---

## 2. WHAT CAN BE REUSED

### Directly reusable (use as-is)

| Component | Description |
|---|---|
| **SimPy simulation engine** | 42-station discrete-event line simulation with 4 causal failure mechanisms. The heartbeat of the game. |
| **Scenario injection API** | `POST /api/ops/injection/inject` — directly enables scripted mission events (tool drift, bad batches, sensor outage, flow shock) |
| **Anomaly detection service** | IsolationForest detecting anomalies per station — directly maps to in-game alerts |
| **Defect risk predictions** | Random Forest predictions per vehicle — powers the "AI warning" mechanic |
| **Bottleneck detection** | Composite scoring identifies overloaded stations — drives the Hidden Bottleneck mission |
| **Maintenance queue** | `POST/GET /api/shadow/queue` — backend for technician assignment tracking |
| **Recommendations engine** | Rule-based advisory — populates the Engineering Journal's incident reports |
| **Defect traceback** | Traces defects to origin stations — powers the Defective Batch mission investigation |
| **Vehicle genealogy** | Per-vehicle journey through 42 stations — drives vehicle tracking panel |
| **Station KPIs** | Queue length, utilization, wear, cycle deviation per station — machine health display |
| **Deterministic seed** | `TWIN_DEFAULT_SEED=42` — ensures reproducible missions |
| **Tailwind CSS setup** | Existing styling foundation |
| **React Query setup** | API data fetching infrastructure |
| **StationDrawer component** | Extends to become the in-game Station Inspector |
| **FastAPI infrastructure** | Security headers, rate limiting, CORS, health probes — all retained |

### Reusable with adaptation

| Component | Adaptation Required |
|---|---|
| **Supervisor page** | Strip persona framing → repurpose as game HUD layout reference |
| **Contributing factors service** | Drive diagnosis investigation mechanic |
| **Shadow simulation service** | Power "what-if" planning in Mission 4 |
| **Business ROI service** | Foundation for in-game financial calculations |
| **Data quality metrics** | Drive sensor upgrade purchase decisions |
| **StatusChip, Legend components** | Game UI atoms — extend with game-specific styling |

---

## 3. WHAT MUST BE BUILT

**Game layer is entirely new.** None of the following game systems exist in the original codebase:

| System | Priority |
|---|---|
| Game engine (clock, state machine, tick loop) | CRITICAL |
| Economy engine (revenue, costs, penalties, bankruptcy) | CRITICAL |
| Mission system (objectives, scripted events, success/fail) | CRITICAL |
| Maintenance personnel system (techs, assignment, fatigue) | CRITICAL |
| Repair minigames (5 types) | CRITICAL |
| Isometric factory visualization | CRITICAL |
| Game HUD (production, finance, clock, alerts) | CRITICAL |
| Upgrade system (7 upgrade categories, 3 levels each) | HIGH |
| Engineering journal (8 sections, progressive unlock) | HIGH |
| Opening cinematic and main menu | HIGH |
| Tutorial system | HIGH |
| Scoring system | HIGH |
| Offline mock mode | HIGH |
| Visual assets (station tiles, vehicles, workers, effects) | MEDIUM (Phase 3) |
| Sound system | MEDIUM (Phase 3) |
| Game state persistence | LOW (Phase 4) |

---

## 4. KEY FINDINGS FROM THE AUDIT

### Strengths of the Foundation
1. **The simulation engine is already calibrated.** Four causal defect mechanisms (tool wear, bad batches, operator shifts, environment) produce realistic failure patterns. The game inherits this realism for free.
2. **Deterministic seeding exists.** The same `TWIN_DEFAULT_SEED` produces the same events — missions will be reproducible.
3. **Scenario injection is built in.** The game can script mission events using the existing `/api/ops/injection/inject` endpoint.
4. **The backend is load-tested and production-hardened.** Security headers, rate limiting, 1,062 req/s capacity — no backend hardening work needed.
5. **The data model is complete.** 18 tables, 42 stations, full sensor hierarchy — the game's data needs are already met.

### Gaps
1. **No real-time event stream.** SimPy runs in batch mode; the game must work over polling.
2. **No artwork or animation system.** The entire visual experience must be built from scratch.
3. **No interactivity.** The original system is read-only advisory; every player action is a new concept.
4. **No Embarko configuration found.** Deployment requirements for Embarko are unknown — this needs clarification before Phase 4.

---

## 5. PROPOSED ARCHITECTURE

```
┌───────────────────────────────────────────────────────┐
│          frontend-game/ (new Vite project)            │
│                                                        │
│  ┌─────────────┐  ┌─────────────┐  ┌───────────────┐ │
│  │ Game Engine │  │ Economy Eng │  │ Mission Engine│ │
│  │ (TypeScript)│  │ (Zustand)   │  │ (TypeScript)  │ │
│  └──────┬──────┘  └──────┬──────┘  └───────┬───────┘ │
│         │                │                  │          │
│  ┌──────▼──────────────────────────────────▼───────┐  │
│  │                 SimulationBridge                 │  │
│  │  (polls backend APIs, falls back to mock data)  │  │
│  └──────────────────────┬──────────────────────────┘  │
│                         │                              │
│  ┌──────────────────────▼──────────────────────────┐  │
│  │           React UI + Framer Motion               │  │
│  │  Isometric Floor · HUD · Panels · Minigames      │  │
│  └──────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────┘
                           │
                     REST API calls
                           │
┌───────────────────────────────────────────────────────┐
│          digital-twin/backend/ (UNCHANGED)            │
│                                                        │
│  FastAPI · SimPy · ML Models · SQLite/PostgreSQL       │
│  (All existing functionality — no modifications)       │
└───────────────────────────────────────────────────────┘
```

**Key architectural decision:** The game is a **separate Vite project** that treats the existing backend as a read-mostly API service. The original digital twin application is never modified. Both applications share one Render backend.

---

## 6. RECOMMENDED ASSET PIPELINE

**Phase 1–2 (no artwork needed):**
- CSS placeholder tiles (colored rectangles with Tailwind)
- Lucide React icons for all UI elements
- CSS animations for status indicators and conveyors
- 3 Freesound CC0 sounds for minimum audio feedback

**Phase 3 (full artwork):**
- Custom SVG isometric station tiles (Inkscape/Figma)
- Kenney CC0 packs as base for floor tiles and generic machinery
- Custom SVG vehicles (6 assembly stages)
- OpenGameArt CC0 character figures or simple SVG abstracts
- Freesound CC0 for all sound effects
- Google Fonts for typography (Inter + JetBrains Mono + Orbitron)

**Total estimated artwork effort:** 34 hours (all details in ASSET_STRATEGY.md)

---

## 7. PHASE 1 IMPLEMENTATION PLAN

The minimum viable game can be built in this order:

| Step | Task | Effort |
|---|---|---|
| 1 | Project setup (new Vite project, install Zustand + Framer Motion) | 2h |
| 2 | Zustand game state stores (5 stores) | 6h |
| 3 | SimulationBridge (polling + mock fallback) | 6h |
| 4 | Economy Engine (all transaction types) | 6h |
| 5 | Isometric factory floor (CSS tiles, 42 stations) | 8h |
| 6 | HUD system (4 HUD panels) | 6h |
| 7 | Station Inspector panel | 4h |
| 8 | Personnel system (tech assignment, countdown) | 6h |
| 9 | Minigames: Conveyor Restore + Circuit Reconnect | 10h |
| 10 | Mission 1 + Tutorial | 8h |
| **Total** | | **~62 hours** |

This delivers: a playable factory management game with a working economy, real simulation data, two repair minigames and a tutorial-guided first mission.

---

## 8. QUESTIONS REQUIRING YOUR DECISION

Before Phase 1 begins, the following decisions are needed:

### REQUIRED (Phase 1 is blocked without these)

**Q1: Separate application or new route?**
Recommendation: Separate Vite project (`frontend-game/`). This avoids touching the original. Do you agree?

**Q2: Simulation mode (Phase 1)?**
Recommendation: Pre-computed replay (no backend changes). Injections affect next run. Acceptable?

**Q3: What is Embarko?**
No Embarko configuration was found in the repository. The original deployment is Vercel (frontend) + Render (backend). What is Embarko and how does it change the deployment plan? Can you share the Embarko docs or platform URL?

### PREFERRED (can proceed with defaults, but confirm)

**Q4: Persistence in Phase 1?**
Recommendation: localStorage only (no backend DB changes). Confirm?

**Q5: Keep original digital twin live?**
Recommendation: Yes, keep it at its existing URL unchanged. New game deploys to a separate URL. Confirm?

**Q6: Mission locking?**
Recommendation: Sequential + debug unlock in Settings. Confirm?

---

## 9. PHASE 0 DELIVERABLES CHECKLIST

| File | Status |
|---|---|
| `PHASE_0/PROJECT_AUDIT.md` | ✓ Complete |
| `PHASE_0/GAME_DESIGN_DOCUMENT.md` | ✓ Complete |
| `PHASE_0/TECHNICAL_ARCHITECTURE.md` | ✓ Complete |
| `PHASE_0/ASSET_STRATEGY.md` | ✓ Complete |
| `PHASE_0/IMPLEMENTATION_ROADMAP.md` | ✓ Complete |
| `PHASE_0/RISKS_AND_DECISIONS.md` | ✓ Complete |
| `PHASE_0/PHASE_0_REPORT.md` | ✓ This document |
| Repository cleanup (archive/) | ✓ Complete |
| Original application | ✓ Untouched |

---

**PHASE 0 IS COMPLETE.**
**Awaiting your approval and answers to Q1–Q6 before Phase 1 begins.**

---

*End of PHASE_0_REPORT.md*
