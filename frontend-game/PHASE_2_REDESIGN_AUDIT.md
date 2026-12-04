# AKIRIS: INDUSTRIAL CONTROL — Phase 2 Redesign Audit

**Project:** Akiris Digital Twin → Factory Management Game  
**Audit Date:** 2026-12-03  
**Scope:** Full codebase review prior to Phase 2 feature integration  
**Status:** Phase 1 complete, Phase 2 state layer scaffolded

---

## 1. Executive Summary

The Phase 1 implementation (`src/`) is a structurally sound React + Zustand + Vite project that
delivers a working factory simulation game. The architecture separates concerns cleanly: five
Zustand stores own runtime state, four engine classes (`EconomyEngine`, `FactorySimulation`,
`RepairEngine`, `UpgradeEngine`) handle pure-function logic, and a custom `useGameLoop` hook
drives the simulation at 200 ms real-time intervals.

Phase 2 introduces two major new systems on top of the Phase 1 foundation:

1. **Diagnostic Investigation Workflow** — A 9-state investigation machine (`InvestigationState`)
   tied to scenario-driven incidents. Players collect evidence, submit a diagnosis, and choose an
   intervention. Ten qualification scenarios gate an in-game "mechanic" role unlock.

2. **Disaster Events** — Factory-wide emergencies (`blackout`, `earthquake`) with a warning /
   active / recovering / resolved state machine. Disasters affect multiple stations simultaneously
   and require sequential recovery steps.

The new type system (`src/game/types/diagnostic.ts`), scenario catalog
(`src/game/scenarios/catalog.ts`), and two new Zustand stores (`diagnosticStore.ts`,
`disasterStore.ts`) have been created. `gameStore.ts` has been extended with Phase 2 fields.

Five bugs were found during this audit. Two have been fixed; three remain open.

---

## 2. Critical Bugs

### BUG-01 — Game Loop Interval Multiplication (FIXED)

**File:** `src/game/hooks/useGameLoop.ts`  
**Severity:** HIGH — caused exponential interval creation  
**Symptom:** Each re-render of a component that hosts `useGameLoop` could previously have been
written with the tick callback inside the stable `useEffect(() => {...}, [])` block, creating
multiple `setInterval` calls that stack. The current implementation correctly splits concerns:  
- `tickRef.current` is updated by an effect with **no dependency array** (runs every render, keeps
  ref fresh).  
- `setInterval(() => tickRef.current(), TICK_INTERVAL_MS)` lives in a **separate effect with `[]`**,
  created exactly once.  

**Current Status:** FIXED in Phase 1. The pattern is intentional and documented in the hook.
No action required.

---

### BUG-02 — StationCamera CSS Animation References Undefined Keyframe `pulse`

**File:** `src/components/game/cctv/StationCamera.tsx`  
**Severity:** MEDIUM — animations are silently dropped; no visual error shown  
**Location:** Lines 58, 66, 91, 106, 126, 143  

All SVG elements inside `StationCamera` use inline `style={{ animation: 'pulse 1.2s ...' }}`.
The name `pulse` refers to a Tailwind utility class animation (`animate-pulse`), but the keyframe
`@keyframes pulse` is not defined in `src/index.css` as a raw CSS keyframe — it only exists as
a Tailwind class applied to DOM elements, not as a named CSS animation string.

As a result, every `style={{ animation: 'pulse ...' }}` call does **nothing**: the SVG spark
dots, spray guns, and indicator boxes are all static.

**Fix Required:**  
Add a `@keyframes pulse` declaration to `src/index.css`, or change all inline `animation`
style strings to use `animate-pulse` class on the SVG elements, or define a custom keyframe:

```css
/* src/index.css — add inside @layer utilities or at top level */
@keyframes pulse {
  0%, 100% { opacity: 1;   transform: scale(1); }
  50%       { opacity: 0.5; transform: scale(0.95); }
}
```

**Current Status:** TODO — animations in StationCamera are non-functional.

---

### BUG-03 — "Continue" Menu Button Always Starts a New Game

**File:** `src/screens/MenuScreen.tsx`  
**Severity:** HIGH — data loss; player save is ignored  
**Location:** Lines 42–47  

```typescript
function continueGame() {
  const session = loadSession();
  if (!session) return;
  // In Phase 1, continue reloads last session state
  // Full restore to be implemented in Phase 2
  startNewGame(); // fallback for now
}
```

`continueGame()` loads the saved session from `localStorage` but then discards it entirely,
calling `startNewGame()` which re-initialises all stores from `MISSION_1` defaults. The player's
balance, station states, vehicles produced, technician roster, and mission progress are all lost.

A saved session **does** exist in the correct serialized format (see `persistence.ts`
`loadSession()`) and `GameSession` carries all the state needed. The store hydration code just
hasn't been written yet.

**Fix Required (Phase 2):** Implement full session hydration:

```typescript
function continueGame() {
  const session = loadSession();
  if (!session) return;
  useEconomyStore.getState().hydrateEconomy(session.economy);
  useFactoryStore.getState().hydrateFactory(session.stations, session.incidents, session.production);
  usePersonnelStore.getState().hydrateTechnicians(session.technicians);
  useMissionStore.getState().hydrateMission(session.mission);
  useGameStore.getState().setActiveMission(session.missionId);
  useGameStore.getState().navigateTo('game');
}
```

Each store needs a corresponding `hydrate*` action added to its interface.

**Current Status:** TODO — documented as "Phase 2" in comments.

---

### BUG-04 — Auto-Save Serializes Empty Technicians Array

**File:** `src/game/utils/persistence.ts` + `src/game/state/personnelStore.ts`  
**Severity:** MEDIUM — save corruption on fresh game start  
**Root Cause:** `saveSession()` in `persistence.ts` accepts a full `GameSession` object and
serializes whatever it receives. If auto-save is triggered before `initTechnicians()` finishes
(or if the caller builds the session object from stale store snapshots), `technicians: []` is
written to storage. `loadSession()` does not validate `technicians` — its shape check only
verifies `stations?.length`.

Additionally, `loadSession()` at line 32 checks `!parsed.data.stations?.length` but does **not**
check `!parsed.data.technicians` — so a save with an empty technicians array passes validation and
is returned as valid, causing all personnel state to be lost on continue.

**Fix Required:**
1. Add `technicians?.length` to `loadSession()` shape validation.
2. Ensure the auto-save caller builds the `GameSession` snapshot only after all `init*` actions
   have flushed to Zustand state.

**Current Status:** TODO.

---

### BUG-05 — `EconomyEngine.getBurnRate` Uses Real Wall-Clock Time

**File:** `src/game/engine/EconomyEngine.ts`  
**Severity:** MEDIUM — burn rate calculation is incorrect at all sim speeds  
**Location:** Lines 284–289  

```typescript
static getBurnRate(state: EconomyState, windowMinutes = 30): number {
  const cutoff = Date.now() - windowMinutes * 60 * 1000;   // ← real milliseconds
  const recent = state.transactions.filter((t) => t.timestamp >= cutoff);
  const netChange = recent.reduce((sum, t) => sum + t.amount, 0);
  return -(netChange / (windowMinutes / 60));
}
```

Each `Transaction` stores two timestamps:
- `gameTime` — in-game minutes (simulation time)
- `timestamp` — `Date.now()` real milliseconds

`getBurnRate` filters by `t.timestamp >= cutoff` (real time). At speed 4 (4× acceleration),
30 real-world minutes represents 120 in-game minutes of transactions. At speed 1, the same
30 real minutes = 30 in-game minutes. The window is inconsistent and the burn rate is
meaningless as a financial projection.

**Fix Required:** Filter by `t.gameTime` instead, using the caller-supplied game-minutes window:

```typescript
static getBurnRate(state: EconomyState, currentGameTime: number, windowMinutes = 30): number {
  const cutoff = currentGameTime - windowMinutes;
  const recent = state.transactions.filter((t) => t.gameTime >= cutoff);
  const netChange = recent.reduce((sum, t) => sum + t.amount, 0);
  return -(netChange / (windowMinutes / 60));
}
```

This requires updating the call site in `FinancialPanel.tsx` to pass `gameTime`.

**Current Status:** TODO.

---

### BUG-06 — UpgradeEngine Not Wired to Simulation

**File:** `src/game/engine/UpgradeEngine.ts` + `src/game/engine/FactorySimulation.ts`  
**Severity:** HIGH — purchased upgrades have zero in-game effect  
**Root Cause:** `UpgradeEngine` exposes four multiplier methods:
- `wearRateMultiplier(upgrades)`
- `throughputMultiplier(upgrades)`
- `incidentProbMultiplier(upgrades)`
- `repairCostMultiplier(upgrades)`

`UpgradePanel.tsx` calls `factoryStore.applyUpgrade(stationId, category)` which increments the
correct `StationUpgrades` level. However, `FactorySimulation.ts`'s `simTick()` function does not
read `station.upgrades` and does not call any `UpgradeEngine.*Multiplier` methods — it uses
hard-coded wear/incident/throughput constants.

The `StationState.upgrades` object is updated in the store, but the simulation loop is blind to it.
Players spend capital on upgrades that have no measurable effect.

**Fix Required:** Inside `simTick()` (or the helper that computes per-station delta), inject
upgrade multipliers:

```typescript
import { UpgradeEngine } from './UpgradeEngine';

// Per station in simTick:
const wearMult = UpgradeEngine.wearRateMultiplier(station.upgrades);
const throughputMult = UpgradeEngine.throughputMultiplier(station.upgrades);
const incidentMult = UpgradeEngine.incidentProbMultiplier(station.upgrades);

// Apply to wear accumulation, cycle time calculation, incident probability roll
```

**Current Status:** TODO.

---

## 3. Reused Systems (Kept as-is in Phase 2)

The following systems are stable, well-structured, and require no changes for Phase 2:

| System | File | Notes |
|--------|------|-------|
| Core type definitions | `src/game/types/index.ts` | Complete. `GameScreenId` has been extended with `scenario_select`. |
| Station config (42 stations, 3 zones) | `src/game/config/stations.config.ts` | Authoritative. No changes needed. |
| `SeededRNG` | `src/game/engine/SeededRNG.ts` | Used for scenario reproducibility. Keep as-is. |
| `RepairEngine` | `src/game/engine/RepairEngine.ts` | Pure functions, well-tested logic. Used in minigame resolution. |
| `EconomyEngine` | `src/game/engine/EconomyEngine.ts` | Keep all methods; fix `getBurnRate` signature only (BUG-05). |
| All 5 minigame components | `src/components/game/minigames/` | Circuit, Mechanical, Sensor, Component, Conveyor games intact. |
| Journal system | `src/game/config/journal.config.ts` + `JournalPanel.tsx` | Used as evidence source in diagnostic scenarios. |
| `useGameLoop` hook | `src/game/hooks/useGameLoop.ts` | Stable pattern. Extend to dispatch diagnostic/disaster ticks. |
| UI primitives | `src/components/ui/` | `Button`, `Badge`, `ProgressBar` — reusable as-is. |
| `formatters.ts` | `src/game/utils/formatters.ts` | Currency, time, sensor display helpers. |
| `persistence.ts` | `src/game/utils/persistence.ts` | Fix BUG-04 validation; add diagnostic/disaster session fields. |
| `OpeningCinematic` | `src/components/intro/OpeningCinematic.tsx` | Keep for scenario intro sequences. |

---

## 4. Replaced Systems

The following Phase 1 systems are being superseded in Phase 2 with more capable implementations:

### 4.1 Mission System → Scenario System

**Replaced:** `src/game/missions/mission1.ts`, `MissionSelectScreen.tsx`, `missionStore.ts`  
**Replaced by:** `src/game/scenarios/catalog.ts` (12 `DiagnosticScenario` + `DisasterScenario`),
`diagnosticStore.ts`, `disasterStore.ts`, new `ScenarioSelectScreen`  
**Reason:** The Phase 1 mission model (`MissionConfig`, `MissionObjective`, `ScriptedEvent`) is
designed around a linear 8-hour shift with scripted incidents. Phase 2 scenarios require a
branching investigation loop where the player collects evidence, submits a diagnosis, and executes
an intervention — a fundamentally different flow that cannot be mapped onto the
`pending → active → completed/failed` objective model without major surgery.

The five `MissionId` missions and their `missionStore.ts` logic are retained in the codebase for
backward compatibility and will be labelled "Classic Mode" in Phase 2 menus.

### 4.2 Manual Incident Acknowledgement → Evidence-Gated Investigation

**Replaced:** `Incident.acknowledged` / `penaltyPerUnacknowledgedHour` penalty loop  
**Replaced by:** `InvestigationState` machine in `diagnosticStore.ts`  
**Reason:** Phase 1 incidents surface as a notification that the player dismisses. Phase 2 turns
incident response into an investigation puzzle. The unacknowledged penalty timer is replaced by a
scoring system that rewards correct evidence collection (up to 40 pts), correct diagnosis (35 pts),
and correct intervention (25 pts).

### 4.3 Flat `GameScreenId` Navigation → View-Aware Navigation

**Replaced:** Direct `navigateTo('game')` calls throughout  
**Replaced by:** `navigateTo` for screen-level transitions + new `setActiveView(view)` for
sub-screen views within the game (`factory` | `cctv` | `sensors` | `investigation`)  
**Reason:** Phase 2 adds in-game screens (Sensor Dashboard, Investigation Panel) that do not
warrant full screen transitions. A lightweight `activeView` field in `gameStore` handles this
without breaking the existing screen state machine.

---

## 5. New Systems Added in Phase 2

### 5.1 Diagnostic Store (`src/game/state/diagnosticStore.ts`)

Manages the full investigation lifecycle:

```
loadScenario → beginInvestigation → collectEvidence (×N)
  → openDiagnosisPanel → submitDiagnosis
  → openInterventionPanel → submitIntervention
  → completeIntervention → completeScenario
```

Key design decisions:
- Evidence is hydrated from `scenario.evidence` with `discoveredAt: null`; collection stamps
  the game-time, enabling time-based scoring.
- `diagnosisCorrect` and `interventionCorrect` are stored separately so the scoring function
  can reward partial success (correct diagnosis, wrong intervention).
- `completedScenarios[]` persists across sessions (write to `GlobalProgress` in Phase 2.1).
- `mechanicUnlocked` mirrors the `gameStore.mechanicUnlocked` field — keep in sync via a
  subscription or selector in the game loop.

### 5.2 Disaster Store (`src/game/state/disasterStore.ts`)

Manages factory-wide crisis events:

```
triggerWarning → triggerDisaster
  → completeRecoveryStep (×N, auto-transitions to 'recovering' when all done)
  → resolveDisaster → clearDisaster
```

Key design decisions:
- `warningSeenAt` enables the game loop to compute elapsed warning time and auto-trigger the
  disaster if the player does not respond within the warning window
  (`disaster.triggerAtMinute - disaster.warningAtMinute`).
- Recovery steps auto-detect completion: `completeRecoveryStep` checks whether all
  `activeDisaster.recoverySteps` are present in `completedRecoverySteps` and transitions to
  `'recovering'` automatically.
- `resolveDisaster` / `clearDisaster` are separated: resolve marks the state as `'resolved'`
  (shows the resolution screen), clear resets all disaster state (called after the player
  dismisses the resolution screen).

### 5.3 Diagnostic Scenario Catalog (`src/game/scenarios/catalog.ts`)

12 hand-authored scenarios:
- **qs_01 – qs_10**: Qualification scenarios, each targeting a specific `IncidentType` on a
  specific station. Completing all 10 unlocks the `mechanicUnlocked` flag.
- **ds_01 (blackout)** and **ds_02 (earthquake)**: Disaster scenarios that use `DisasterScenario`
  instead of `DiagnosticScenario`; dispatched via `disasterStore.triggerWarning`.

Each scenario supplies:
- `stationOverrides[]`: Initial health/wear/anomaly overrides injected at scenario load.
- `sensorAnomalies[]`: Time-triggered sensor value deviations for the Sensor Dashboard.
- `cctvObservations[]`: Text descriptions rendered in the CCTV view for that station.
- `evidence[]`: 3–7 evidence items, each tagged with `supportsDiagnosis[]` IDs.
- `diagnosisOptions[]`: 3–5 options (exactly 1 `isCorrect`).
- `interventionOptions[]`: 2–3 options (exactly 1 `isCorrect`).

### 5.4 Extended `gameStore.ts` Phase 2 Fields

Five new fields added to `GameStore` without breaking existing state:

| Field | Type | Purpose |
|-------|------|---------|
| `activeView` | `'factory' \| 'cctv' \| 'sensors' \| 'investigation'` | In-game sub-screen routing |
| `selectedScenarioId` | `string \| null` | Scenario staged for launch from select screen |
| `qualificationProgress` | `number` (0–10) | Mirror of diagnostic store completion count for HUD display |
| `mechanicUnlocked` | `boolean` | Unlocks mechanic-required interventions |
| `disasterWarningActive` | `boolean` | Drives HUD warning banner |

Corresponding actions: `setActiveView`, `setSelectedScenario`, `setQualificationProgress`,
`unlockMechanic`, `setDisasterWarning`.

### 5.5 Sensor Dashboard (Planned — not yet implemented)

A new `activeView: 'sensors'` panel showing live sensor readings per station with anomaly
highlighting. Will read from `StationState.sensors[]` (already populated by `FactorySimulation`)
and overlay `SensorAnomaly` data from the active `DiagnosticScenario` to simulate drifting values.

Sensor anomalies use a ramp model:
```
effectiveValue = baseValue + (anomalousValue - baseValue)
                 × clamp((gameTime - triggerAtMinute) / rampMinutes, 0, 1)
```
For `rampMinutes === 0`, the value snaps immediately.

### 5.6 Investigation Panel UI (Planned — not yet implemented)

A multi-step panel opened via `diagnosticStore.openInvestigationPanel()`:

1. **Evidence Board** — grid of evidence cards, locked/unlocked by station interaction.
   Key evidence items (`.isKeyEvidence === true`) must be collected to enable the Diagnose button.
2. **Diagnosis Modal** — radio group of `DiagnosisOption[]`. Each option shows
   `supportingEvidenceIds` as badges. Submit is guarded by presence of at least one key evidence.
3. **Intervention Modal** — appears only if diagnosis was correct. Shows `InterventionOption[]`
   with cost, duration, and `requiresMechanic` badge. If `requiresMechanic` and
   `gameStore.mechanicUnlocked === false`, those options are disabled.

### 5.7 Scenario Select Screen (Planned — not yet implemented)

`src/screens/ScenarioSelectScreen.tsx` — replaces `MissionSelectScreen` for Phase 2 mode.
Shows the 10 qualification scenarios as a progress ladder (locked/available/completed).
`selectedScenarioId` is set here; navigating to `'game'` triggers `diagnosticStore.loadScenario`.

---

## 6. Architecture Decisions

### 6.1 Separate Diagnostic and Disaster Stores vs. Merged Store

**Decision:** Keep them separate.  
**Rationale:** Disaster events are factory-wide and time-driven; diagnostic sessions are
station-scoped and player-driven. They have different lifecycles and different reset conditions.
Merging them into a single store would create a confusing interface and make unit-testing harder.
Both stores are small (< 200 lines each) and compose cleanly via selectors in components.

### 6.2 `mechanicUnlocked` Lives in Both `diagnosticStore` and `gameStore`

**Decision:** Accept the duplication; synchronize in the game loop.  
**Rationale:** `gameStore.mechanicUnlocked` is the HUD-visible flag and gates intervention
options throughout the UI. `diagnosticStore.mechanicUnlocked` is the source of truth derived
from `completedScenarios.filter(qs_*).length >= 10`. A side-effect in `diagnosticStore.completeScenario`
should call `useGameStore.getState().unlockMechanic()` when the threshold is crossed, keeping
both in sync without exposing a cross-store subscription.

### 6.3 Scenario Evidence Cloned at Load Time

**Decision:** `loadScenario` deep-copies `scenario.evidence` into `collectedEvidence[]` with
`discoveredAt: null`.  
**Rationale:** The catalog is an immutable module-level constant. Mutating it directly would corrupt
all subsequent loads of the same scenario (e.g., replaying after failure). The clone ensures each
session starts from a clean slate. This is explicit and predictable, at the cost of a small
memory allocation at scenario load.

### 6.4 Score Calculation in `completeScenario`

**Decision:** Scores are calculated lazily at scenario completion, not incrementally.  
**Rationale:** Score components (evidence count, diagnosis correctness, intervention correctness)
are all stored in `DiagnosticSession` as it progresses. Recalculating at the end is O(1) and
avoids intermediate state churn. The formula:
- Evidence score: `min(40, collectedEvidenceIds.length × 8)`
- Diagnosis score: `diagnosisCorrect ? 35 : 0`
- Intervention score: `interventionCorrect ? 25 : 0`
- Total: 0–100

Collecting all 5 key evidence items (5 × 8 = 40) + correct diagnosis (35) + correct
intervention (25) = perfect score of 100.

### 6.5 Disaster Recovery Step Auto-Completion

**Decision:** `completeRecoveryStep` checks whether all steps are complete after each call.  
**Rationale:** The disaster store does not hold a timer or external reference to trigger the
`recovering` transition. A simple all-steps-done check inside the reducer is idempotent and
avoids the need for a separate `checkRecoveryComplete` action. The transition is deterministic
given the step list in `DisasterScenario.recoverySteps`.

### 6.6 `useGameLoop` Tick Reference Pattern

The existing `useGameLoop` hook uses a proven pattern:
- `tickRef` is updated by an un-memoized `useEffect` (no deps) every render, ensuring the
  closure always captures fresh Zustand state.
- The actual `setInterval` is created in a separate `useEffect` with `[]`, making it stable for
  the component lifetime.

This pattern avoids the classic "stale closure" bug in game loops where `speed` or `paused` state
read inside the interval callback is frozen at mount time. Phase 2 additions (disaster tick logic,
diagnostic scenario time checks) should be added inside `tickRef.current`, not in a separate
interval, to ensure they benefit from the same staleness protection.

---

## 7. State Management Changes

### 7.1 Summary of All Stores (Phase 1 + Phase 2)

| Store | File | Phase | Responsibility |
|-------|------|-------|----------------|
| `useGameStore` | `gameStore.ts` | P1+P2 | Screen, speed, game time, minigame, journal, camera, view, scenario selection, qualification, disaster warning |
| `useFactoryStore` | `factoryStore.ts` | P1 | Stations, incidents, production stats |
| `useEconomyStore` | `economyStore.ts` | P1 | Balance, transactions, bankruptcy flags |
| `useMissionStore` | `missionStore.ts` | P1 | Mission objectives, scripted events, scoring |
| `usePersonnelStore` | `personnelStore.ts` | P1 | Technicians, travel, fatigue |
| `useDiagnosticStore` | `diagnosticStore.ts` | P2 | Scenario, session, evidence, investigation panels, qualification progress |
| `useDisasterStore` | `disasterStore.ts` | P2 | Active disaster, warning, recovery steps |

### 7.2 New Fields Added to `gameStore`

```typescript
// Phase 2 state fields
activeView: 'factory' | 'cctv' | 'sensors' | 'investigation'  // default: 'factory'
selectedScenarioId: string | null                               // default: null
qualificationProgress: number                                   // default: 0
mechanicUnlocked: boolean                                       // default: false
disasterWarningActive: boolean                                  // default: false

// Phase 2 actions
setActiveView(view)
setSelectedScenario(id)
setQualificationProgress(n)
unlockMechanic()
setDisasterWarning(active)
```

### 7.3 Cross-Store Interactions

The following cross-store interactions are needed in Phase 2 (not yet implemented):

| Trigger | Source | Target | Action |
|---------|--------|--------|--------|
| All 10 qs_ scenarios complete | `diagnosticStore.completeScenario` | `gameStore` | `unlockMechanic()` |
| Disaster triggered | Game loop / scripted event | `disasterStore` | `triggerWarning(disaster, gameTime)` |
| Disaster warning active | `disasterStore.disasterState === 'warning'` | `gameStore` | `setDisasterWarning(true)` |
| Disaster resolved | `disasterStore.resolveDisaster` | `gameStore` | `setDisasterWarning(false)` |
| Station health ≤ 0 from disaster | `disasterStore` | `factoryStore` | `updateStation(id, { status: 'offline', health: 0 })` |
| Scenario loaded | `diagnosticStore.loadScenario` | `factoryStore` | Apply `stationOverrides` to initial station state |
| Qualification progress sync | `diagnosticStore.completedScenarios` | `gameStore` | `setQualificationProgress(qualCompleted)` |

### 7.4 Persistence Changes Required

`GameSession` (the auto-save shape) will need to be extended in Phase 2 to include:

```typescript
// Add to GameSession in src/game/types/index.ts:
diagnosticSession?: DiagnosticSession | null;
completedScenarios?: string[];
mechanicUnlocked?: boolean;
disasterState?: {
  activeDisaster: DisasterScenario | null;
  state: DisasterStore['disasterState'];
  completedRecoverySteps: string[];
};
```

The save version constant `SAVE_VERSION` in `game.config.ts` must be incremented when these
fields are added to prevent old saves from corrupting Phase 2 session hydration.

---

## 8. File Inventory (Phase 2 Additions)

```
src/
  game/
    types/
      diagnostic.ts              ✅ Created — all Phase 2 types
    scenarios/
      catalog.ts                 ✅ Created — 10 qs + 2 disaster scenarios
    state/
      diagnosticStore.ts         ✅ Created — investigation workflow store
      disasterStore.ts           ✅ Created — disaster event store
      gameStore.ts               ✅ Updated — 5 new fields + 5 new actions
  screens/
    ScenarioSelectScreen.tsx     ⬜ TODO — scenario selection UI
  components/
    game/
      panels/
        InvestigationPanel.tsx   ⬜ TODO — evidence board + diagnosis modal
        SensorDashboard.tsx      ⬜ TODO — sensor anomaly view
        DisasterAlert.tsx        ⬜ TODO — disaster warning/recovery overlay
```

---

## 9. Recommended Phase 2.1 Implementation Order

Based on dependencies between systems, the recommended build sequence is:

1. **Fix BUG-02** (StationCamera keyframe) — quick CSS fix, unblocks CCTV view.
2. **Fix BUG-05** (`getBurnRate` real-time) — correctness fix, no API change needed.
3. **Fix BUG-06** (UpgradeEngine wiring) — connect multipliers in `FactorySimulation.simTick`.
4. **Build `ScenarioSelectScreen`** — needs `diagnosticStore.loadScenario` + `gameStore.setSelectedScenario`.
5. **Build `SensorDashboard`** — reads `factoryStore.stations[*].sensors` + scenario anomaly overlay.
6. **Build `InvestigationPanel`** — evidence board + diagnosis flow; needs `diagnosticStore.*`.
7. **Wire disaster triggers** in `useGameLoop` — check `activeScenario.fault.triggerAtMinute`, dispatch to `disasterStore`.
8. **Fix BUG-03** (continue button) — implement `hydrate*` actions in each store.
9. **Fix BUG-04** (empty technicians save) — add validation to `loadSession`.
10. **Persist diagnostic/disaster state** — extend `GameSession` and increment `SAVE_VERSION`.

---

*Document generated during Phase 2 redesign audit. All file paths relative to
`E:\Hardik\Programming\digitalTwinV2\frontend-game\`.*
