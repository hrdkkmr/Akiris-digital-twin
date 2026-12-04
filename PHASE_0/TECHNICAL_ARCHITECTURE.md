# TECHNICAL_ARCHITECTURE.md
## Akiris: Factory Rescue — Technical Architecture
**Phase 0 | Version 1.0**
*December 2026*

---

## 1. ARCHITECTURAL OVERVIEW

The game is built in two distinct layers that communicate via a well-defined interface:

```
┌─────────────────────────────────────────────────────────────────┐
│                    GAME LAYER (new code)                        │
│  Game Engine · Economy · Missions · Minigames · UI · HUD        │
│  React + TypeScript + Tailwind + Zustand + Framer Motion        │
└────────────────────┬────────────────────────────────────────────┘
                     │  GameEvent bus / REST API calls
┌────────────────────▼────────────────────────────────────────────┐
│                SIMULATION LAYER (existing code)                 │
│  FastAPI · SimPy · ML Models · Database · Service Layer         │
│  (Existing backend — read-only or via defined mutation routes)  │
└─────────────────────────────────────────────────────────────────┘
```

**Key separation principles:**
1. The game layer never directly reads database rows — it uses API endpoints only.
2. The simulation layer never knows about game rules (money, scores, minigames).
3. ML model outputs are inputs to game decisions — they do NOT determine game score.
4. The game must remain playable in offline/mock mode if the backend is unavailable.

---

## 2. FRONTEND GAME ENGINE ARCHITECTURE

### Directory Structure (new `game/` directory alongside existing `src/`)

```
frontend/src/
├── [EXISTING — do not modify]
│   ├── App.tsx, api.ts, components.tsx
│   └── pages/, ObsAdvisor.tsx, etc.
│
└── game/                            ← ALL NEW GAME CODE HERE
    ├── engine/
    │   ├── GameEngine.ts            Orchestrates all sub-engines, tick loop
    │   ├── EconomyEngine.ts         Financial simulation (revenue, costs, penalties)
    │   ├── MissionEngine.ts         Mission objectives, success/failure evaluation
    │   ├── MaintenanceEngine.ts     Technician management, assignment, fatigue
    │   ├── RepairEngine.ts          Repair event coordination, minigame trigger
    │   ├── UpgradeEngine.ts         Upgrade purchase, stat application
    │   ├── ScoringEngine.ts         Score calculation, rank evaluation
    │   ├── EventManager.ts          Game event bus (station alerts, incidents, etc.)
    │   └── SimulationBridge.ts      Adapts backend API responses to game events
    │
    ├── state/
    │   ├── gameStore.ts             Zustand: global game state
    │   ├── factoryStore.ts          Zustand: factory simulation state
    │   ├── economyStore.ts          Zustand: financial state
    │   ├── personnelStore.ts        Zustand: technician assignments/fatigue
    │   └── missionStore.ts          Zustand: mission objectives/progress
    │
    ├── components/
    │   ├── hud/
    │   │   ├── ProductionHUD.tsx    Vehicles/hour, FPY, production counter
    │   │   ├── FinanceHUD.tsx       Current balance, burn rate, revenue ticker
    │   │   ├── AlertHUD.tsx         Active incident notifications
    │   │   └── ClockHUD.tsx         In-game time, shift indicator, speed controls
    │   │
    │   ├── factory/
    │   │   ├── FactoryFloor.tsx     Isometric factory visualization container
    │   │   ├── StationTile.tsx      Individual station with status indicator
    │   │   ├── ConveyorBelt.tsx     Animated conveyor between stations
    │   │   ├── VehicleFlow.tsx      Vehicle tokens moving through stations
    │   │   └── ZoneLabel.tsx        Body / Paint / Final zone markers
    │   │
    │   ├── panels/
    │   │   ├── StationInspector.tsx Station drill-down (extends existing StationDrawer)
    │   │   ├── PersonnelPanel.tsx   Technician list, assignment, hire/fire
    │   │   ├── UpgradePanel.tsx     Station upgrade tree
    │   │   ├── FinancePanel.tsx     Full financial breakdown
    │   │   ├── MissionPanel.tsx     Objectives, progress, timer
    │   │   └── JournalPanel.tsx     Engineering journal (tabbed, progressive unlock)
    │   │
    │   ├── minigames/
    │   │   ├── MinigameHost.tsx     Container: triggers correct minigame per event
    │   │   ├── CircuitReconnect.tsx Electrical repair minigame
    │   │   ├── MechAlignment.tsx    Mechanical alignment minigame
    │   │   ├── SensorCalibration.tsx Sensor calibration minigame
    │   │   ├── ComponentReplace.tsx Component identification minigame
    │   │   └── ConveyorRestore.tsx  Conveyor speed matching minigame
    │   │
    │   ├── intro/
    │   │   ├── OpeningCinematic.tsx CSS/Framer Motion animated intro sequence
    │   │   ├── MainMenu.tsx         Main menu with animated factory background
    │   │   └── TutorialOverlay.tsx  Step-by-step tutorial overlay system
    │   │
    │   └── ui/
    │       ├── GameButton.tsx       Game-styled button (extends existing components)
    │       ├── ProgressBar.tsx      Wear/health/progress bars
    │       ├── Badge.tsx            Status badge (Critical/Warning/OK/Offline)
    │       ├── CostTooltip.tsx      Hover cost preview before purchase
    │       └── ConfirmDialog.tsx    Confirm before destructive actions
    │
    ├── missions/
    │   ├── mission1.ts              The Silent Conveyor — objectives, events, scripts
    │   ├── mission2.ts              The Defective Batch
    │   ├── mission3.ts              The Hidden Bottleneck
    │   ├── mission4.ts              Cascading Failure
    │   ├── mission5.ts              Factory Blackout
    │   └── freplay.ts               Free Play configuration
    │
    ├── config/
    │   ├── game_config.ts           All tunable values (economy, difficulty, timing)
    │   ├── upgrade_config.ts        Upgrade tree definitions
    │   ├── journal_config.ts        Journal entries, unlock conditions
    │   ├── personnel_config.ts      Tech types, costs, bonuses
    │   └── minigame_config.ts       Minigame difficulty parameters
    │
    ├── hooks/
    │   ├── useGameClock.ts          In-game time management
    │   ├── useSimulationData.ts     Polls backend APIs, transforms to game events
    │   ├── useEconomy.ts            Economy state helpers
    │   ├── useMission.ts            Mission state helpers
    │   └── useRepair.ts             Repair coordination helpers
    │
    └── types/
        ├── game.types.ts            Core game type definitions
        ├── station.types.ts         Station, sensor, alert types
        ├── economy.types.ts         Financial types
        ├── mission.types.ts         Mission objective types
        └── personnel.types.ts       Technician types
```

---

## 3. GAME ENGINE RESPONSIBILITIES

### GameEngine.ts
The root orchestrator. Manages the game loop, coordinates sub-engines and handles the global state machine.

```typescript
interface GameState {
  status: 'menu' | 'intro' | 'tutorial' | 'playing' | 'paused' | 'minigame' | 'gameover';
  speed: 0 | 1 | 2 | 4;             // 0 = paused
  missionId: string | null;
  startTime: number;
  gameTime: number;                  // in-game minutes elapsed
}
```

**Tick loop (setInterval at 200ms real-time = 1 in-game minute at 1× speed):**
1. Advance game clock
2. Tick EconomyEngine (deduct running costs)
3. Tick MissionEngine (check objectives, deadlines)
4. Tick MaintenanceEngine (advance repair countdowns, fatigue accumulation)
5. Poll SimulationBridge for new incidents
6. Fire EventManager events
7. Check game-over conditions

---

### SimulationBridge.ts
Adapts the existing backend APIs into game events. This is the critical translation layer.

```typescript
interface SimulationBridge {
  // Polls /api/production/stations — transforms to StationHealthEvent[]
  pollStationHealth(): Promise<StationHealthEvent[]>;
  
  // Polls /api/analytics/anomalies — transforms to AnomalyAlertEvent[]
  pollAnomalies(): Promise<AnomalyAlertEvent[]>;
  
  // Polls /api/analytics/defect-risks — transforms to DefectRiskEvent[]
  pollDefectRisks(): Promise<DefectRiskEvent[]>;
  
  // Polls /api/analytics/bottlenecks — transforms to BottleneckEvent[]
  pollBottlenecks(): Promise<BottleneckEvent[]>;
  
  // Calls /api/ops/injection/inject — injects scenario for mission scripting
  injectScenario(type: ScenarioType): Promise<void>;
  
  // Returns mock data when backend unavailable
  getMockStationHealth(): StationHealthEvent[];
}
```

**Offline/Mock Mode:** If any API call fails, SimulationBridge returns pre-generated mock data from `config/mock_scenarios.ts`. The game continues with reduced fidelity (no live ML predictions, pre-scripted anomalies only).

---

### EconomyEngine.ts
Manages all financial transactions. Pure deterministic logic — no backend calls.

```typescript
interface EconomyEngine {
  deductRunningCosts(deltaMinutes: number): void;    // Hourly cost per minute
  addVehicleRevenue(vehicle: CompletedVehicle): void; // Per vehicle on completion
  applyPenalty(type: PenaltyType, amount: number): void;
  applyBonus(type: BonusType, amount: number): void;
  deductRepairCost(repair: RepairEvent): void;
  deductUpgradeCost(upgrade: UpgradeEvent): void;
  checkBankruptcy(): boolean;
  getBalance(): number;
  getBurnRate(): number;  // $/hour
}
```

---

### MissionEngine.ts
Evaluates mission objectives. Reads from factoryStore and economyStore — does not make API calls.

```typescript
interface MissionObjective {
  id: string;
  type: 'production' | 'quality' | 'financial' | 'repair' | 'investigate';
  target: number;
  current: number;
  timeLimit?: number;   // in-game minutes
  failureThreshold?: number;
  status: 'pending' | 'active' | 'completed' | 'failed';
}
```

---

### MaintenanceEngine.ts
Manages technician state machine.

```typescript
type TechnicianState = 'available' | 'assigned' | 'traveling' | 'repairing' | 'resting' | 'fatigued';

interface Technician {
  id: string;
  type: 'mechanical' | 'electrical' | 'sensor' | 'general' | 'senior';
  state: TechnicianState;
  assignedStation?: string;
  repairCompleteAt?: number;    // game-time minutes
  fatigueLevel: number;         // 0–100
  repairsThisShift: number;
}
```

---

### RepairEngine.ts
Coordinates the repair lifecycle: incident → tech assignment → minigame → outcome → station restoration.

```typescript
interface RepairEvent {
  stationId: string;
  failureType: FailureType;
  severity: 'minor' | 'major' | 'critical';
  technicianId: string;
  minigameType: MinigameType;
  difficulty: MinigameDifficulty;
  estimatedDuration: number;
  actualDuration?: number;
  outcome?: RepairOutcome;
  cost: number;
}
```

---

## 4. ZUSTAND STATE MANAGEMENT

**Why Zustand over React Query for game state:**
- Game state (economy, personnel, missions) is locally computed, not server-fetched
- Requires synchronous updates during game loop ticks
- Must persist across component remounts without prop drilling
- React Query is retained for all backend API calls (factory simulation data)

```typescript
// gameStore.ts — global game state
interface GameStore {
  status: GameStatus;
  speed: SimSpeed;
  gameTime: number;
  missionId: string | null;
  actions: {
    setSpeed: (s: SimSpeed) => void;
    pause: () => void;
    resume: () => void;
    startMission: (id: string) => void;
    endMission: (outcome: MissionOutcome) => void;
  };
}

// economyStore.ts — financial state
interface EconomyStore {
  balance: number;
  revenue: number;         // cumulative
  expenses: number;        // cumulative
  transactions: Transaction[];
  actions: {
    deduct: (amount: number, reason: string) => void;
    credit: (amount: number, reason: string) => void;
  };
}

// factoryStore.ts — mirrors backend simulation state
interface FactoryStore {
  stations: Record<string, StationState>;
  alerts: Alert[];
  anomalies: Anomaly[];
  vehicles: VehicleProgress[];
  lastUpdated: number;
  actions: {
    updateStations: (data: StationState[]) => void;
    acknowledgeAlert: (alertId: string) => void;
    clearAlert: (alertId: string) => void;
  };
}
```

---

## 5. BACKEND INTEGRATION STRATEGY

### What the Game Uses from the Existing Backend

| Backend Capability | API Endpoint | Game Use | Poll Interval |
|---|---|---|---|
| Station health/KPIs | `/api/production/stations` | Machine status display | 5s real |
| Bottleneck scores | `/api/analytics/bottlenecks` | Station problem indicator | 10s real |
| Anomaly detections | `/api/analytics/anomalies` | Alert generation | 5s real |
| Defect risk predictions | `/api/analytics/defect-risks` | "AI warning" mechanic | 15s real |
| Vehicle production | `/api/fleet/vehicles` | Production counter | 10s real |
| Scenario injection | `/api/ops/injection/inject` | Mission event scripting | On-demand |
| Recommendations | `/api/analytics/recommendations` | Journal entries | 30s real |
| Station sensors | `/api/production/stations` | Sensor panel content | 5s real |
| Maintenance queue | `/api/shadow/queue` | Tech assignment confirmation | On-demand |
| Defect traceback | `/api/analytics/defects/{id}/trace` | Diagnosis investigation | On-demand |

### What the Game Does NOT Use
- `/api/analytics/predictions/trust` — Model lifecycle (too meta for gameplay)
- `/api/shadow/changes` — Change library (replaced by in-game upgrade system)
- `/api/ops/ml/refresh` or `/revalidate` — ML retraining (not relevant to game)
- Multi-factory management — game uses single active factory

### SimPy Simulation Timing
**Problem:** SimPy runs as a batch simulation, not a real-time tick-by-tick system. The game needs real-time factory events.

**Solution:** Run the simulation in "streaming" mode — backend serves a continuous simulation that advances in discrete steps synchronized with game clock. The game's poll intervals drive the perceived real-time nature.

**Approach:**
1. At mission start, call `/api/factories/{id}/simulate` to initialize a fresh simulation with the mission seed.
2. Poll station state every 5 real seconds — backend returns the current snapshot.
3. The backend simulation advances time between polls, so each poll returns a "new" factory state.
4. Scenario injection (`/api/ops/injection/inject`) creates events that the simulation incorporates on the next advance.

**Determinism:** Use `TWIN_DEFAULT_SEED` from mission config → same seed = same failure patterns. Players who replay a mission encounter the same events.

---

## 6. OFFLINE / FALLBACK MODE

**Goal:** Game must be fully playable even without backend connectivity.

**Implementation:**

```typescript
// SimulationBridge offline fallback
const FALLBACK_SCENARIOS: Record<MissionId, MockScenario> = {
  mission1: { stations: [...], incidents: [...], vehicleRates: [...] },
  mission2: { ... },
  // etc.
};

async function pollStationHealth(): Promise<StationHealthEvent[]> {
  try {
    const data = await apiFetch('/api/production/stations');
    return transformToGameEvents(data);
  } catch {
    // Backend unavailable — use scripted mock data advanced by game clock
    return FALLBACK_SCENARIOS[currentMission].getStationState(currentGameTime);
  }
}
```

**Offline mode capabilities:**
- All 5 missions fully playable
- Pre-scripted incident sequences (not ML-driven, but representative)
- Economy, upgrades, personnel, minigames all function locally
- Journal, tutorial, scoring fully local
- No persistent leaderboard (local score only)

**Indication to player:** Small "Offline Mode" badge in corner when backend unavailable. No disruption to gameplay.

---

## 7. DATABASE REQUIREMENTS

### No New Database Tables Required for Phase 1–3
The existing 18-table schema is sufficient for the game's simulation needs. The game layer manages its own state in Zustand (in-memory per session).

### Phase 4+ — Game State Persistence
If save/load game functionality is added, a new minimal schema is needed:

```sql
-- New table: game_sessions (not part of existing schema)
CREATE TABLE game_sessions (
  id          TEXT PRIMARY KEY,
  player_name TEXT,
  mission_id  TEXT,
  game_time   INTEGER,
  balance     REAL,
  score       INTEGER,
  state_json  TEXT,    -- Serialized Zustand state
  created_at  TIMESTAMP,
  updated_at  TIMESTAMP
);

-- New table: player_progress
CREATE TABLE player_progress (
  player_id      TEXT PRIMARY KEY,
  missions_done  TEXT,  -- JSON array of completed mission IDs
  journal_unlocks TEXT, -- JSON array
  upgrades_owned TEXT,  -- JSON map
  total_score    INTEGER
);
```

**For Phase 1 (MVP):** No database changes needed. Session state is kept in Zustand (memory only). Refreshing the page resets the game — acceptable for initial release.

---

## 8. DETERMINISTIC MISSION SYSTEM

**Requirement:** Identical initial conditions + identical player decisions = identical outcomes.

**Implementation:**

```typescript
interface MissionConfig {
  id: string;
  seed: number;             // SimPy seed — determines failure events
  startingCapital: number;
  startingTechs: TechConfig[];
  initialStationState: StationOverride[];  // Any pre-set station conditions
  scriptedEvents: ScriptedEvent[];         // Time-stamped scenario injections
  difficulty: DifficultyConfig;
}

interface ScriptedEvent {
  triggerTime: number;    // in-game minutes from start
  type: 'inject_scenario' | 'force_incident' | 'reveal_journal' | 'tutorial_prompt';
  payload: unknown;
}
```

**Pseudo-random events:** For non-scripted random incidents (outside scripted events), use a seeded PRNG:

```typescript
class SeededRNG {
  private seed: number;
  
  constructor(seed: number) { this.seed = seed; }
  
  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) & 0xFFFFFFFF;
    return (this.seed >>> 0) / 0xFFFFFFFF;
  }
}
```

This ensures that two players starting Mission 3 with the same config see the same random events at the same times. Player decisions (which tech to assign, which upgrade to buy) then diverge the game state.

---

## 9. ISOMETRIC FACTORY VISUALIZATION

**Decision: SVG-based isometric rendering (no Three.js)**

**Rationale:**
- Three.js adds 500KB+ to bundle and requires WebGL — overkill for a 2D management game
- SVG isometric is well-established, performant, and CSS-animatable
- Framer Motion integrates directly with SVG elements
- 42 stations fit comfortably in an SVG viewport at appropriate zoom

**Layout approach:**
- Isometric grid: each cell is a rhombus (60° angles)
- 42 stations arranged in 5 zones across a scrollable factory floor
- CSS transforms for isometric projection: `rotateX(60deg) rotateZ(45deg)`
- Station tiles: SVG/CSS illustrations with status overlays
- Conveyor belts: animated SVG paths between stations
- Vehicle tokens: small SVG icons that move along conveyor paths

**Station states → visual encoding:**
- OK (green): normal tile, subtle ambient animation
- Warning (amber): amber glow, slow pulse
- Critical (red): red glow, fast pulse, alert icon
- Offline (grey): dark tile, X overlay
- Repairing (blue): blue shimmer, progress ring
- Upgraded (gold border): metallic border effect

**Animation library:** Framer Motion for all station state transitions, vehicle movement, and panel entrances.

---

## 10. GAME → BACKEND DATA FLOW

```
┌─────────────────────────────────────────────────────────────────┐
│  Mission Start                                                   │
│    GameEngine.startMission(mission1)                            │
│    → SimulationBridge.initMission(seed=42)                      │
│    → POST /api/factories/{id}/simulate (seed=42)                │
└─────────────────────────────────────────────────────────────────┘
                            ↓ every 5 real seconds
┌─────────────────────────────────────────────────────────────────┐
│  Simulation Poll                                                 │
│    SimulationBridge.pollStationHealth()                         │
│    → GET /api/production/stations?line_id=...                   │
│    → Transform to StationHealthEvent[]                          │
│    → factoryStore.updateStations(events)                        │
│    → EventManager.emit('stationUpdate', events)                 │
└─────────────────────────────────────────────────────────────────┘
                            ↓ event detected
┌─────────────────────────────────────────────────────────────────┐
│  Anomaly Alert                                                   │
│    EventManager.emit('anomalyDetected', { stationId, score })   │
│    → GameEngine.handleAnomaly()                                 │
│    → AlertHUD shows notification                                │
│    → If score > 0.75: RepairEngine.createIncident()             │
└─────────────────────────────────────────────────────────────────┘
                            ↓ player decides
┌─────────────────────────────────────────────────────────────────┐
│  Player Action: Assign Tech                                      │
│    MaintenanceEngine.assign(techId, stationId)                  │
│    → POST /api/shadow/queue (optional — for maintenance tracking)│
│    → MinigameHost.trigger(minigameType, difficulty)             │
└─────────────────────────────────────────────────────────────────┘
                            ↓ minigame resolved
┌─────────────────────────────────────────────────────────────────┐
│  Repair Complete                                                 │
│    RepairEngine.resolve(outcome)                                 │
│    → EconomyEngine.deductRepairCost(cost)                       │
│    → POST /api/ops/injection/inject (reset station wear)        │
│    → factoryStore.clearAlert(alertId)                           │
│    → ScoringEngine.recordRepair(outcome)                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 11. PERFORMANCE CONSIDERATIONS

| Concern | Mitigation |
|---|---|
| Backend cold start (Render free tier, 30–60s) | Show loading state; auto-activate offline mode if >5s |
| Poll frequency (5–30s intervals) | React Query with staleTime prevents redundant requests |
| SVG with 42 stations | Virtualize off-screen tiles; memoize unchanged stations |
| Framer Motion animation cost | Use `will-change: transform` on animated elements; limit simultaneous animations |
| Zustand re-renders | Fine-grained selectors; avoid storing large arrays in a single slice |
| Game loop at 200ms | Use `setInterval` only for game clock; decouple rendering from game state updates |
| SQLite concurrency | Backend is effectively read-only during game (injection writes are infrequent) |

---

## 12. TECH STACK SUMMARY

| Layer | Technology | Justification |
|---|---|---|
| UI Framework | React 18 + TypeScript | Existing — no change |
| Build Tool | Vite 5 | Existing — no change |
| Styling | Tailwind CSS 3 | Existing — extend with game tokens |
| Game State | Zustand | Lightweight, synchronous, no boilerplate |
| Server State | React Query 5 | Existing — retain for all API calls |
| Animation | Framer Motion | CSS-compatible, React-native, no Three.js needed |
| Charts | Recharts | Existing — retain for station KPI panels |
| Factory Viz | SVG + CSS isometric | No new dependency required |
| Backend | FastAPI (existing) | No changes — game is a client |
| Simulation | SimPy (existing) | Reuse as-is |
| ML | scikit-learn (existing) | Reuse as-is |
| Database | SQLite / PostgreSQL | No schema changes in Phase 1 |
| Deployment | Vercel + Render | Existing — no changes |

**New dependencies (Phase 1):**
- `zustand` — game state management
- `framer-motion` — animations
- *(No other new dependencies anticipated for Phase 1)*

---

*End of TECHNICAL_ARCHITECTURE.md*
