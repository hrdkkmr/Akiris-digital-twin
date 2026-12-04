# IMPLEMENTATION_ROADMAP.md
## Akiris: Factory Rescue — Implementation Roadmap
**Phase 0 | Version 1.0**
*December 2026*

---

## OVERVIEW

This roadmap defines the implementation phases from Phase 1 (MVP playable game) through final deployment. Each phase builds on the previous. Work within each phase is roughly parallelizable unless a dependency is noted.

**Core principle:** Ship a playable game as early as possible. Visual and audio polish comes after the core loop is functional.

---

## PHASE 1: CORE GAME LOOP (MVP)
*Goal: A playable game with the main loop, economy and one mission*
*Target: First playable prototype*

### 1.1 — Project Setup
**Dependencies:** None
**Effort:** Low

Tasks:
- [ ] Create `frontend/src/game/` directory structure as defined in TECHNICAL_ARCHITECTURE.md
- [ ] Install Zustand: `npm install zustand`
- [ ] Install Framer Motion: `npm install framer-motion`
- [ ] Install Lucide React: `npm install lucide-react`
- [ ] Create `game_config.ts` with all economy and difficulty values
- [ ] Establish TypeScript type definitions in `game/types/`
- [ ] Add `game_config.json` as a separate tunable config file

**Verification:** `npm run build` succeeds, no type errors.

---

### 1.2 — Game State Foundation
**Dependencies:** 1.1
**Effort:** Medium

Tasks:
- [ ] Implement `gameStore.ts` (Zustand) — game status, speed, mission, time
- [ ] Implement `economyStore.ts` (Zustand) — balance, transactions
- [ ] Implement `factoryStore.ts` (Zustand) — station states, alerts
- [ ] Implement `personnelStore.ts` (Zustand) — technician states
- [ ] Implement `missionStore.ts` (Zustand) — objectives, progress
- [ ] Implement `useGameClock.ts` hook — in-game time tick loop
- [ ] Implement `GameEngine.ts` — orchestrator, tick loop, game state machine
- [ ] Unit test: game clock advances correctly at all speed settings
- [ ] Unit test: economy deducts running costs at correct rate

**Verification:** Game clock runs, economy drains, state readable from any component.

---

### 1.3 — SimulationBridge
**Dependencies:** 1.1 (can parallel with 1.2)
**Effort:** Medium

Tasks:
- [ ] Implement `SimulationBridge.ts` with backend API polling
- [ ] Connect to `/api/production/stations` → transform to `StationHealthEvent[]`
- [ ] Connect to `/api/analytics/anomalies` → transform to `AnomalyAlertEvent[]`
- [ ] Connect to `/api/analytics/defect-risks` → transform to `DefectRiskEvent[]`
- [ ] Implement mock data fallback for all endpoints
- [ ] Implement offline mode detection (failed fetch → switch to mock)
- [ ] Create `config/mock_scenarios.ts` with Mission 1 scripted events
- [ ] Integration test: polling works against live backend
- [ ] Integration test: mock mode activates on backend unavailability

**Verification:** Factory state updates on poll, offline mode works with mock data.

---

### 1.4 — Economy Engine
**Dependencies:** 1.2
**Effort:** Medium

Tasks:
- [ ] Implement `EconomyEngine.ts` — all transaction types
- [ ] Wire running costs to game clock ticks
- [ ] Wire vehicle revenue to production events from SimulationBridge
- [ ] Implement penalty logic (missed targets, unacknowledged alerts)
- [ ] Implement bonus logic (streak rewards, efficiency premium)
- [ ] Implement bankruptcy detection and game-over trigger
- [ ] Unit test: all economy calculations match spec values in GAME_DESIGN_DOCUMENT.md
- [ ] Unit test: bankruptcy triggers at correct threshold

**Verification:** Balance changes correctly as game progresses, game over triggers on bankruptcy.

---

### 1.5 — Factory Floor Visualization (MVP)
**Dependencies:** 1.3
**Effort:** Medium-High

Tasks:
- [ ] Implement `FactoryFloor.tsx` — scrollable isometric container
- [ ] Implement `StationTile.tsx` — colored rectangle with status overlay (CSS-only, no artwork)
- [ ] Apply isometric CSS transform to factory grid
- [ ] Map 42 stations to grid positions by zone (5 zones)
- [ ] Wire station color to health status from factoryStore
- [ ] Implement status pulse animation (CSS keyframes) for warning/critical states
- [ ] Implement `ConveyorBelt.tsx` — animated gradient lines between stations
- [ ] Implement basic zoom controls (scroll wheel or +/− buttons)
- [ ] Implement station click → opens StationInspector panel

**Verification:** 42 stations visible, status colors update from live data, click to inspect works.

---

### 1.6 — HUD System
**Dependencies:** 1.2, 1.4
**Effort:** Medium

Tasks:
- [ ] Implement `ProductionHUD.tsx` — vehicles produced, FPY, hourly rate
- [ ] Implement `FinanceHUD.tsx` — current balance, hourly burn rate
- [ ] Implement `ClockHUD.tsx` — in-game time, shift indicator, speed controls (0×/1×/2×/4×)
- [ ] Implement `AlertHUD.tsx` — notification stack, alert count, acknowledge button
- [ ] Wire all HUDs to respective Zustand stores
- [ ] Implement pause (spacebar shortcut + button)

**Verification:** All HUD values update in real time, pause stops all game systems.

---

### 1.7 — Station Inspector Panel
**Dependencies:** 1.5
**Effort:** Medium

Tasks:
- [ ] Implement `StationInspector.tsx` — extends existing `StationDrawer.tsx` with game actions
- [ ] Display: station name, archetype, health %, wear level, anomaly score, sensor readings
- [ ] Display: active alerts with descriptions
- [ ] Add "Assign Technician" button (opens PersonnelPanel)
- [ ] Add "Upgrade Station" button (opens UpgradePanel)
- [ ] Add "Open in Journal" button (opens relevant journal entry)
- [ ] Wire to React Query for live station data from `/api/production/stations`

**Verification:** Click any station → panel shows correct real-time data with all action buttons.

---

### 1.8 — Maintenance Personnel System
**Dependencies:** 1.2, 1.7
**Effort:** Medium

Tasks:
- [ ] Implement `MaintenanceEngine.ts` — tech state machine, assignments, fatigue
- [ ] Implement `PersonnelPanel.tsx` — tech list, available/assigned status, hire button
- [ ] Implement tech assignment flow: select tech → confirm station → tech "traveling" state
- [ ] Implement repair countdown timer (visible in PersonnelPanel and on StationTile)
- [ ] Implement tech availability return on repair complete
- [ ] Implement hire tech flow (cost deducted from EconomyEngine)
- [ ] Implement salary deduction (recurring, per tech, per in-game hour)

**Verification:** Assign tech → countdown runs → tech returns available → salary drains balance.

---

### 1.9 — Repair Minigames (2 of 5 for MVP)
**Dependencies:** 1.8
**Effort:** High

Tasks:
- [ ] Implement `MinigameHost.tsx` — modal container, triggers correct minigame per failure type
- [ ] Implement `ConveyorRestore.tsx` — conveyor speed matching minigame (simplest first)
- [ ] Implement `CircuitReconnect.tsx` — circuit reconnection minigame
- [ ] Implement difficulty scaling based on failure severity
- [ ] Implement technician skill bonus (specialization reduces difficulty)
- [ ] Implement outcome handling: Perfect/Success/Partial/Fail → station restoration
- [ ] Wire outcome to EconomyEngine (cost deduction) and factoryStore (station health update)

**Verification:** Minigame triggers on repair assignment, outcome affects station state and balance.

---

### 1.10 — Mission 1: The Silent Conveyor
**Dependencies:** All above
**Effort:** Medium

Tasks:
- [ ] Implement `MissionEngine.ts` — objective tracking, deadline management, success/failure evaluation
- [ ] Implement `mission1.ts` — The Silent Conveyor config (objectives, scripted events, tutorial prompts)
- [ ] Implement `MissionPanel.tsx` — objectives list, progress bars, timer
- [ ] Implement `TutorialOverlay.tsx` — contextual step prompts
- [ ] Wire Mission 1 scripted conveyor event to scenario injection API
- [ ] Implement mission success screen (with score and S/A/B/C/D ranking)
- [ ] Implement mission failure screen
- [ ] Implement `ScoringEngine.ts` — score calculation per GAME_DESIGN_DOCUMENT.md formula

**Verification:** Mission 1 playable end-to-end. Tutorial walks through all 9 steps. Score calculated correctly.

---

### Phase 1 Testing Requirements
- [ ] Game runs in Chrome, Firefox and Edge (latest versions)
- [ ] Game runs on mobile viewport (1024px min width is acceptable for MVP)
- [ ] Offline mode: game completes Mission 1 with no backend
- [ ] Economy: completing Mission 1 successfully ends with positive balance
- [ ] All five tutorial steps trigger correctly in sequence
- [ ] No TypeScript errors in `npm run build`

### Phase 1 Deliverable
A deployed, playable game with Mission 1 complete, the core economy loop running and the factory floor visible. Everything else is bonus.

---

## PHASE 2: FULL GAME LOOP
*Goal: All 5 missions, all 5 minigames, full economy, upgrade system, journal*

### 2.1 — Remaining Minigames
**Dependencies:** Phase 1 complete
**Effort:** High

Tasks:
- [ ] Implement `MechAlignment.tsx` — oscillating needle minigame
- [ ] Implement `SensorCalibration.tsx` — dual slider calibration minigame
- [ ] Implement `ComponentReplace.tsx` — component identification minigame
- [ ] Add difficulty levels and technician bonuses to all minigames
- [ ] Integration test: each minigame triggers for the correct failure type

---

### 2.2 — Upgrade System
**Dependencies:** 1.7
**Effort:** Medium-High

Tasks:
- [ ] Implement `UpgradeEngine.ts` — upgrade state, purchase validation, stat application
- [ ] Implement `UpgradePanel.tsx` — upgrade tree visualization per station
- [ ] Wire sensor upgrade → changes sensor profile → affects ML prediction confidence (via backend)
- [ ] Wire speed upgrade → affects throughput calculation
- [ ] Wire reliability upgrade → affects failure probability in SimulationBridge
- [ ] Wire maintenance efficiency upgrade → reduces repair minigame difficulty
- [ ] Implement upgrade persistence within session (Zustand)
- [ ] Implement upgrade visual indicator on StationTile (gold border)

---

### 2.3 — Engineering Journal
**Dependencies:** 1.6
**Effort:** Medium-High

Tasks:
- [ ] Implement `JournalPanel.tsx` — full tabbed journal with 8 sections
- [ ] Implement progressive unlock system (conditions per entry)
- [ ] Populate all 11 machine manual entries
- [ ] Populate troubleshooting procedures (20+ failure types)
- [ ] Populate sensor reference ranges from actual backend sensor specs
- [ ] Implement incident report auto-population (from factoryStore alert history)
- [ ] Implement journal notification badge (new entry indicator)
- [ ] Wire journal "Open in Journal" links from StationInspector

---

### 2.4 — Missions 2–5
**Dependencies:** 2.1, 2.2, 2.3
**Effort:** High

Tasks:
- [ ] Implement `mission2.ts` — The Defective Batch (batch quarantine, defect traceback)
- [ ] Implement `mission3.ts` — The Hidden Bottleneck (bottleneck panel, speed upgrade unlock)
- [ ] Implement `mission4.ts` — Cascading Failure (cascade mechanics, shadow sim)
- [ ] Implement `mission5.ts` — Factory Blackout (sensor restoration, outsourcing)
- [ ] Wire each mission's scripted events to backend scenario injection API
- [ ] Implement free play / endless mode configuration

---

### 2.5 — Opening Cinematic and Main Menu
**Dependencies:** Phase 1 complete
**Effort:** Medium

Tasks:
- [ ] Implement `OpeningCinematic.tsx` — 90s Framer Motion animated intro sequence
- [ ] Implement `MainMenu.tsx` — animated factory background, menu options
- [ ] Implement mission selection screen with locked/unlocked state
- [ ] Implement settings screen (difficulty, speed defaults, audio on/off)
- [ ] Implement skip intro option (after first view)

---

### Phase 2 Testing Requirements
- [ ] All 5 missions completable end-to-end
- [ ] All 5 minigames functional on all difficulty levels
- [ ] Upgrade system persists through a full mission
- [ ] Journal unlocks work for all entries
- [ ] Mission 5 (Factory Blackout) playable in offline mode

---

## PHASE 3: POLISH AND ASSETS
*Goal: Visual polish, sound, real isometric artwork, mobile optimization*

### 3.1 — Visual Assets
**Dependencies:** Phase 2 complete
**Effort:** High (34h+ per ASSET_STRATEGY.md)

Tasks:
- [ ] Create all 11 isometric station tiles in SVG
- [ ] Create conveyor section SVGs with animated belt texture
- [ ] Create vehicle assembly progression SVGs (6 stages)
- [ ] Create worker/technician figure SVGs
- [ ] Create robotic arm SVGs (idle/working/damaged)
- [ ] Create machine damage effect animations
- [ ] Create game logo SVG
- [ ] Replace CSS placeholder tiles with final artwork

---

### 3.2 — Sound System
**Dependencies:** Phase 2 complete
**Effort:** Medium

Tasks:
- [ ] Source all sounds from Freesound CC0 (see ASSET_STRATEGY.md list)
- [ ] Implement audio manager (Web Audio API or Howler.js)
- [ ] Wire factory ambient to game playing state
- [ ] Wire alert sounds to alert events
- [ ] Wire repair outcome sounds to minigame results
- [ ] Wire economy sounds to transactions
- [ ] Implement mute toggle and volume control in settings

---

### 3.3 — Animation Polish
**Dependencies:** 3.1
**Effort:** Medium

Tasks:
- [ ] Animate vehicle tokens moving along conveyor paths
- [ ] Animate robotic arms during station work cycle
- [ ] Animate technician figures traveling to and repairing stations
- [ ] Implement smooth panel enter/exit transitions
- [ ] Implement alert pulse rings on critical stations
- [ ] Implement upgrade "flash" effect on purchase
- [ ] Implement factory floor camera smooth pan/zoom

---

### 3.4 — Mobile Optimization
**Dependencies:** Phase 2 complete
**Effort:** Medium

Tasks:
- [ ] Test on iPad viewport (1024×768)
- [ ] Implement touch controls for factory floor pan/zoom
- [ ] Adjust HUD layout for smaller screens (collapsible panels)
- [ ] Ensure minigames work with touch input
- [ ] Test on iPhone viewport (375px wide) — ensure at minimum readable, ideally playable

---

## PHASE 4: DEPLOYMENT AND PERSISTENCE
*Goal: Public deployment, save/load, leaderboard*

### 4.1 — Deployment Configuration
**Dependencies:** Phase 3 complete (or Phase 2 for early deployment)
**Effort:** Low

Tasks:
- [ ] Verify Vercel build succeeds with all new game assets
- [ ] Check total bundle size (target: <2MB JS, <5MB total assets)
- [ ] Verify backend on Render warms up within acceptable time
- [ ] Add offline mode indicator to production build
- [ ] Test full game on deployed URL (not localhost)
- [ ] Verify CORS configuration allows game → backend communication on production URLs

---

### 4.2 — Game Session Persistence (Optional)
**Dependencies:** 4.1
**Effort:** Medium

Tasks:
- [ ] Add `game_sessions` and `player_progress` tables to backend schema (migration)
- [ ] Implement save game API endpoint (POST `/api/game/sessions`)
- [ ] Implement load game (GET `/api/game/sessions/{id}`)
- [ ] Implement localStorage fallback save (no backend required)
- [ ] Implement auto-save on mission completion

---

### 4.3 — Leaderboard (Optional)
**Dependencies:** 4.2
**Effort:** Medium

Tasks:
- [ ] Add `leaderboard` table to backend
- [ ] Implement score submission endpoint
- [ ] Implement top-scores query endpoint
- [ ] Add leaderboard screen to main menu
- [ ] Anti-cheat: scores are server-computed from game events, not client-submitted totals

---

## DEPENDENCY GRAPH (Critical Path)

```
1.1 Setup
  ↓
1.2 State ──────────────────────────────────────────────────→ 1.4 Economy
  ↓                                                              ↓
1.3 Bridge ──────────────────────────────────────────────────→ 1.5 Factory Floor
  ↓                                                              ↓
  └──────────────────────→ 1.6 HUD ───────────────────────→ 1.10 Mission 1
                                                               ↓
                           1.7 Inspector                     Score
                                ↓
                           1.8 Personnel
                                ↓
                           1.9 Minigames (2)
```

**Critical Path:** 1.1 → 1.2 → 1.8 → 1.9 → 1.10 (everything else can parallel)

---

## EFFORT ESTIMATES

| Phase | Estimated Effort | Notes |
|---|---|---|
| Phase 1 (MVP) | 40–60 hours | Core loop, 1 mission, 2 minigames |
| Phase 2 (Full) | 60–80 hours | 5 missions, 5 minigames, journal, upgrades |
| Phase 3 (Polish) | 50–70 hours | Artwork (34h), sound (8h), animations (12h), mobile (8h) |
| Phase 4 (Deploy) | 10–15 hours | Deployment config, optional persistence |
| **Total** | **160–225 hours** | |

---

## MINIMUM VIABLE GAME (Competition Deadline)

If time is severely constrained, the following constitutes a shippable, credible game:

**Must have:**
- Phase 1 complete (Missions 1 only, 2 minigames)
- Phase 2.1 partial (at least 3 of 5 minigames)
- Phase 2.4 partial (Missions 1–3)
- Phase 2.5 (opening cinematic and main menu)

**Can defer:**
- Phase 3 (polish) — ship with CSS placeholder tiles
- Phase 4 (persistence) — no save/load
- Missions 4–5

This gives a playable 3-mission campaign with the core loop complete, visually serviceable with CSS tiles, deployed publicly.

---

## MILESTONES

| Milestone | Description | Phase |
|---|---|---|
| M1 | Factory floor visible, economy running, 1 station inspectable | 1.5–1.6 |
| M2 | Full repair loop: incident → tech → minigame → outcome | 1.8–1.9 |
| M3 | Mission 1 fully playable with tutorial | 1.10 |
| M4 | All 5 minigames implemented | 2.1 |
| M5 | Upgrade system live | 2.2 |
| M6 | All 5 missions playable | 2.4 |
| M7 | Opening cinematic and main menu | 2.5 |
| M8 | Full isometric artwork | 3.1 |
| M9 | Sound system complete | 3.2 |
| M10 | Publicly deployed and tested | 4.1 |

---

*End of IMPLEMENTATION_ROADMAP.md*
