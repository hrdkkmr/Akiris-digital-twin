# RISKS_AND_DECISIONS.md
## Akiris: Factory Rescue — Risks and Architectural Decisions
**Phase 0 | Version 1.0**
*December 2026*

---

## 1. TECHNICAL RISKS

### RISK-01: Render Backend Cold Starts
**Severity:** HIGH
**Description:** The existing FastAPI backend is deployed on Render's free tier. Free-tier services spin down after 15 minutes of inactivity and take 30–60 seconds to cold-start. A player loading the game after a period of inactivity may face a 30–60s delay before backend data appears.

**Impact:** First-time player experience is broken. Tutorial may fail if backend is unavailable during tutorial poll.

**Mitigation options:**
1. **Offline mock mode (recommended):** SimulationBridge falls back to pre-scripted mock data immediately on timeout. Player sees "Offline Mode" badge but game is fully playable. Backend loads in background and game upgrades to live data when ready.
2. **Loading screen with keep-alive:** Show factory loading animation (60s max), ping backend every 5s, start game when ready.
3. **Upgrade to paid Render tier:** Eliminates cold starts entirely. Costs ~$7/month.

**Decision needed:** Accept offline mode? Upgrade Render tier? Both?
**Recommended:** Implement offline mode as the primary solution (makes the game resilient regardless of tier). Optionally upgrade Render if budget allows.

---

### RISK-02: SimPy Real-Time Synchronization
**Severity:** HIGH
**Description:** SimPy runs as a batch discrete-event simulation. It does not natively emit events in real time. The game needs factory events to arrive at a pace that feels real-time to the player.

**Impact:** If the backend runs the entire simulation upfront and stores it, the game becomes a replay viewer, not an interactive simulation. Scenario injection would not affect live factory state.

**Mitigation options:**
1. **Streaming simulation mode (recommended):** Add a backend endpoint that advances the SimPy simulation by N steps per API call. Each game poll triggers the simulation to advance. The simulation's state at that moment is returned. Scenario injections modify upcoming simulation steps.
2. **Pre-computed with injection hooks:** Run full simulation, store all events in DB. Game replays events from DB. Injections create new simulation branches from current point.
3. **Event queue with real-time dispatch:** Backend maintains a time-indexed event queue. Game clock polls and pulls events up to current time.

**Decision needed:** Which simulation-time approach to implement?
**Recommended:** Option 2 (pre-computed with injection hooks) for Phase 1. This reuses existing DB-backed simulation with minimal new backend work. Option 1 adds more interactivity in Phase 2.

---

### RISK-03: No Animation System
**Severity:** MEDIUM
**Description:** The existing codebase has no animation infrastructure. Framer Motion is a new dependency, and creating 42 animated station tiles + vehicle movement from scratch is a significant effort.

**Impact:** Delayed Phase 3 visual polish. Phase 1 ships with CSS-only visuals.

**Mitigation:** Accept CSS placeholder visuals for Phases 1–2. Invest in artwork only in Phase 3 when gameplay is validated. The game is fully playable without artwork — visual polish is a separate concern from gameplay correctness.

---

### RISK-04: SQLite Concurrency
**Severity:** MEDIUM
**Description:** SQLite has limited concurrent write support. If the game triggers frequent scenario injections (write operations) while the backend is simultaneously reading for poll responses, writes may queue or timeout.

**Impact:** Slow API responses during active gameplay. Visible as HUD data not updating during heavy repair phases.

**Mitigation options:**
1. **WAL mode (recommended):** Enable SQLite WAL (Write-Ahead Logging) mode. This allows concurrent reads while a write is in progress, eliminating most contention.
2. **Migrate to PostgreSQL:** Already supported — Docker Compose uses PostgreSQL. Vercel + Render production can use a managed PostgreSQL (Supabase free tier).
3. **Rate-limit injections:** Game only injects scenarios at mission start and on key player actions — not continuously. This minimizes write frequency.

**Decision needed:** Accept SQLite for Phase 1? Migrate to PostgreSQL for production?
**Recommended:** SQLite with WAL for Phase 1. PostgreSQL for Phase 4 production deployment.

---

### RISK-05: Bundle Size
**Severity:** MEDIUM
**Description:** Adding Zustand + Framer Motion + game assets to the existing Vite bundle will increase bundle size. If Phase 3 artwork (SVG files) is handled poorly, the bundle could become large and load slowly on mobile.

**Impact:** Slow initial load on mobile connections. Vercel edge functions may time out for large bundles.

**Mitigation:**
- Lazy-load game code (the game module is a separate route from the original digital twin)
- Use Vite code splitting: `React.lazy()` for each mission
- SVG sprites instead of individual SVG files
- Target: <2MB total JS, <5MB total assets on initial load
- Monitor with `vite-bundle-visualizer`

---

### RISK-06: Scope Creep
**Severity:** MEDIUM
**Description:** The game design is comprehensive. 5 missions, 5 minigames, upgrade trees, journal, personnel system, cinematic intro, scoring — all represent significant scope if pursued simultaneously.

**Impact:** Nothing ships on time.

**Mitigation:** Strictly follow the minimum viable game definition in IMPLEMENTATION_ROADMAP.md. Phase 1 (1 mission, 2 minigames, basic economy) must be complete before any Phase 2 work begins.

---

### RISK-07: Backend API Changes Break Game
**Severity:** LOW (but HIGH impact if it happens)
**Description:** If the original digital twin's API endpoints change, the SimulationBridge layer breaks silently.

**Mitigation:** SimulationBridge always has a mock fallback. TypeScript types on API responses will catch shape mismatches at compile time. Write integration tests that hit the actual backend before each deployment.

---

## 2. PERFORMANCE CONCERNS

### PERF-01: 42 Animated SVG Stations
**Concern:** Rendering 42 individually animated SVG elements at 60fps may cause jank, especially with alert pulse animations.

**Mitigation:**
- Use `will-change: transform` on animated elements
- Memoize StationTile components (React.memo) — only re-render when status changes
- Limit simultaneous active animations — only animate stations that changed state since last render
- CSS animations (keyframes) are GPU-accelerated; prefer over JS-driven animations for continuous loops

### PERF-02: React Query Polling at 5-Second Intervals
**Concern:** 5-second poll on `/api/production/stations` generates ~12 requests/minute. At 60 concurrent users (load test baseline), this is 720 req/min on the stations endpoint alone.

**Mitigation:**
- Existing backend load-tested at 1,062 req/s — well within capacity
- React Query deduplicates concurrent requests from the same client
- Consider WebSocket upgrade in Phase 4 to replace polling

### PERF-03: Framer Motion in Low-Power Mode
**Concern:** On mobile devices in low-power mode, complex Framer Motion animations may drop frames.

**Mitigation:**
- Respect `prefers-reduced-motion` media query — disable animations for users who prefer it
- Implement animation quality setting in Settings screen

---

## 3. SCOPE RISKS

### SCOPE-01: Isometric Artwork Volume
**Concern:** The asset strategy identifies ~95 assets requiring ~34 hours of artwork creation. This is a significant time investment that competes with code implementation time.

**Mitigation:** Strictly implement Phase 1 MVP with CSS placeholder tiles. No artwork work begins until Phase 1 gameplay is validated and tested.

### SCOPE-02: 5 Minigames are Each Non-Trivial
**Concern:** Each minigame requires its own interaction design, difficulty system, tech bonus integration and outcome handling. That's effectively 5 mini-projects.

**Mitigation:** Implement Conveyor Restore and Circuit Reconnect first (simplest interaction patterns). These cover 80% of use cases. Sensor Calibration and Component Replace can be deferred to Phase 2.

### SCOPE-03: Backend Has No Real-Time Event Stream
**Concern:** Building a real-time factory simulation over a poll-based API creates artificial synchronization complexity.

**Mitigation:** Accept poll-based simulation for the entire competition timeline. The perceived real-time experience (5s polling) is good enough for a management game. True real-time WebSocket streaming is a Phase 4 luxury.

---

## 4. UNRESOLVED ARCHITECTURAL DECISIONS

### DECISION-01: Game as New Route vs. Separate Application
**Question:** Should the game live as a new route in the existing React application (`/game`), or as a completely separate Vite project?

**Option A — New route in existing app:**
- Pros: Shares existing API utilities, Tailwind config, components
- Cons: Original digital twin and game code are coupled; shared bundle grows; risk of breaking original app
- Risk: Existing app is a competition submission — modifying it feels risky

**Option B — Separate application:**
- Pros: Complete isolation; original app untouched; independent deployment
- Cons: Some code duplication; two separate deployments; need to share backend
- Recommended: This keeps the original project intact as required by Phase 0 rules

**Recommendation:** Create the game as a **separate Vite project** at `frontend-game/` (new directory). Deploy to a new Vercel project pointing to the same Render backend. This guarantees the original application is never broken.

**STATUS: Requires your decision.**

---

### DECISION-02: Simulation Mode — Pre-computed or Streaming
**Question:** Should the SimPy simulation run once and store all events (which the game replays), or should it run incrementally, advancing with each game tick?

**Option A — Pre-computed replay:**
- Easier to implement (no backend changes)
- Less interactive (injected scenarios take effect only at next full run)
- Fully deterministic (same seed = same full event log)

**Option B — Incremental streaming:**
- More interactive (injections affect upcoming events immediately)
- Requires new backend endpoint for step-wise simulation advance
- Higher implementation complexity

**Recommendation:** Option A for Phase 1–2, Option B for Phase 3+.

**STATUS: Requires your decision.**

---

### DECISION-03: Persistence Strategy
**Question:** Should game sessions be saved? If so, where?

**Option A — No persistence (Phase 1):**
- Simplest
- Acceptable for competition demo
- Player loses progress on refresh

**Option B — localStorage:**
- Simple browser-side save
- No backend changes needed
- Lost if browser storage cleared

**Option C — Backend database:**
- Requires new DB tables and API endpoints
- Persistent across devices
- More work, but correct long-term solution

**Recommendation:** localStorage for Phase 1–2, backend persistence for Phase 4.

**STATUS: Accept recommendation? Or needs discussion?**

---

### DECISION-04: Original Digital Twin — Keep or Archive
**Question:** Should the original Akiris digital twin application remain accessible at its URL alongside the game? Or should the game replace it?

**Context:** The original app is at `akiris-digital-twin.vercel.app`. The game would be a new Vercel deployment at a new URL.

**Recommendation:** Keep the original digital twin live and unchanged. Create the game at a separate URL (e.g., `akiris-factory-rescue.vercel.app`). Both share the same Render backend.

**STATUS: Requires your decision.**

---

### DECISION-05: Mission Locking Mechanism
**Question:** Should missions be strictly sequential (complete M1 to unlock M2), or should all be accessible from the start?

**Option A — Sequential lock:** More game-like, but frustrating if a player wants to skip ahead.
**Option B — All accessible:** Better for demos and testing.
**Option C — Sequential by default, with unlock-all cheat in settings:** Best of both.

**Recommendation:** Option C — sequential by default, with a debug/demo unlock in Settings.

**STATUS: Accept recommendation? Or needs discussion?**

---

### DECISION-06: Embarko Deployment
**Question:** The brief mentions Embarko as the deployment target. No Embarko-specific configuration was found in the repository.

**What is Embarko?** Based on context, Embarko appears to be a deployment platform. Without confirmed documentation or configuration in the repository, the deployment plan cannot be fully specified.

**Findings:** No `embarko.json`, `.embarko`, `embarko.yml` or similar configuration file exists in the repository. The existing deployment is Vercel + Render.

**STATUS: Requires clarification — what is the Embarko deployment requirement? Is it a frontend-only host, or does it support backend hosting? Can you share the Embarko documentation or account?**

---

## 5. RECOMMENDED DECISIONS (Summary)

| Decision | Recommendation |
|---|---|
| Game location | Separate Vite project (`frontend-game/`) — do not modify original |
| Simulation mode (Phase 1) | Pre-computed replay (no backend changes needed) |
| Persistence (Phase 1–2) | localStorage only |
| Cold-start mitigation | Offline mock mode as primary approach |
| SQLite concurrency | WAL mode for Phase 1; PostgreSQL for Phase 4 |
| Mission locking | Sequential + debug unlock in Settings |
| Original digital twin | Keep live, unchanged, at existing URL |
| Asset strategy | CSS placeholders Phase 1, real artwork Phase 3 |
| Artwork tooling | Inkscape + Kenney CC0 assets as base |

---

*End of RISKS_AND_DECISIONS.md*
