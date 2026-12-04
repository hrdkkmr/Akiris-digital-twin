// ============================================================
// AKIRIS: FACTORY RESCUE — Core Type Definitions
// ============================================================

// ── Station types ────────────────────────────────────────────

export type StationId =
  | 'S01' | 'S02' | 'S03' | 'S04' | 'S05' | 'S06' | 'S07' | 'S08' | 'S09'
  | 'S10' | 'S11' | 'S12' | 'S13' | 'S14' | 'S15' | 'S16' | 'S17' | 'S18'
  | 'S19' | 'S20' | 'S21' | 'S22' | 'S23' | 'S24' | 'S25' | 'S26' | 'S27'
  | 'S28' | 'S29' | 'S30' | 'S31' | 'S32' | 'S33' | 'S34' | 'S35' | 'S36'
  | 'S37' | 'S38' | 'S39' | 'S40' | 'S41' | 'S42';

export type StationArchetype =
  | 'welding' | 'fastening' | 'alignment' | 'pretreatment'
  | 'painting' | 'curing' | 'torque' | 'electrical'
  | 'fluid_fill' | 'trim' | 'inspection' | 'final_test';

export type ZoneId = 'body' | 'paint' | 'final';

export type StationStatus = 'ok' | 'warning' | 'critical' | 'offline' | 'repairing';

export type SensorProfile = 'full' | 'mid' | 'sparse' | 'manual';

export interface ArchetypeConfig {
  cycle_mu: number;
  cycle_sigma: number;
  capacity: number;
  sensor_profile: SensorProfile;
  tool: string | null;
  base_defect: number;
  env_sensitive: boolean;
  is_inspection?: boolean;
  sensors: string[];
}

export interface StationConfig {
  id: StationId;
  zone: ZoneId;
  archetype: StationArchetype;
  name: string;
  col: number;        // position in zone (0-based)
  zoneRow: number;    // zone index (0=body, 1=paint, 2=final)
  overrides?: {
    capacity?: number;
    cycle_mu?: number;
  };
  isBottleneck?: boolean;
  isShadowBottleneck?: boolean;
}

export interface SensorReading {
  name: string;
  value: number;
  min: number;
  max: number;
  nominal_min: number;
  nominal_max: number;
  unit: string;
  status: 'normal' | 'elevated' | 'alarm';
}

export interface StationState {
  id: StationId;
  status: StationStatus;
  health: number;           // 0–100
  wear: number;             // 0–1
  anomalyScore: number;     // 0–1
  utilization: number;      // 0–1
  vehiclesCompleted: number;
  vehiclesInProcess: number;
  sensors: SensorReading[];
  pendingIncidentId: string | null;
  repairProgress: number;   // 0–100 (only when repairing)
  repairTechId: string | null;
  upgrades: StationUpgrades;
  lastEventTime: number;    // game-time minutes
  cycleTimeMs: number;      // current effective cycle time
}

export interface StationUpgrades {
  reliability: 0 | 1 | 2 | 3;
  speed: 0 | 1 | 2 | 3;
  maintenanceEfficiency: 0 | 1 | 2 | 3;
  energyEfficiency: 0 | 1 | 2 | 3;
  sensorAccuracy: 0 | 1 | 2 | 3;
  sensorFrequency: 0 | 1 | 2 | 3;
  predictiveMaintenance: 0 | 1 | 2 | 3;
}

// ── Incidents ─────────────────────────────────────────────────

export type IncidentType =
  | 'tool_wear'
  | 'sensor_fault'
  | 'mechanical_jam'
  | 'electrical_fault'
  | 'conveyor_misalignment'
  | 'batch_contamination'
  | 'overheating'
  | 'calibration_drift';

export type IncidentSeverity = 'minor' | 'major' | 'critical';

export type MinigameType =
  | 'circuit_reconnect'
  | 'mechanical_alignment'
  | 'sensor_calibration'
  | 'component_replace'
  | 'conveyor_restore';

export interface Incident {
  id: string;
  stationId: StationId;
  type: IncidentType;
  severity: IncidentSeverity;
  title: string;
  description: string;
  detectedAt: number;        // game-time minutes
  acknowledged: boolean;
  acknowledgedAt: number | null;
  resolved: boolean;
  resolvedAt: number | null;
  repairCost: number;
  penaltyPerUnacknowledgedHour: number;
  requiredMinigame: MinigameType;
  minigameDifficulty: MinigameDifficulty;
  affectsHealth: number;     // health reduction per game-minute if unresolved
}

// ── Repair minigames ──────────────────────────────────────────

export type MinigameDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type RepairOutcome = 'perfect' | 'success' | 'partial' | 'fail';

export interface MinigameResult {
  outcome: RepairOutcome;
  stationId: StationId;
  incidentId: string;
  technicianId: string;
  timeTakenMs: number;
  costMultiplier: number;    // 0.85 on perfect, 1.0 on success, etc.
  healthRestored: number;    // amount added back to station health
}

// ── Personnel ─────────────────────────────────────────────────

export type TechnicianType = 'mechanical' | 'electrical' | 'sensor' | 'general' | 'senior';
export type TechnicianState = 'available' | 'traveling' | 'repairing' | 'resting' | 'fatigued';

export interface Technician {
  id: string;
  name: string;
  type: TechnicianType;
  state: TechnicianState;
  assignedStationId: StationId | null;
  assignedIncidentId: string | null;
  repairCompleteAt: number | null;  // game-time minutes
  travelCompleteAt: number | null;
  fatigueLevel: number;             // 0–100
  repairsThisShift: number;
  salaryPerHour: number;
  hireCost: number;
  repairSpeedBonus: number;         // 0–0.5 (reduces repair time %)
  repairCostBonus: number;          // 0–0.4 (reduces repair cost %)
}

// ── Economy ───────────────────────────────────────────────────

export type TransactionType =
  | 'vehicle_revenue'
  | 'running_cost'
  | 'salary'
  | 'repair_cost'
  | 'upgrade_cost'
  | 'hire_cost'
  | 'penalty'
  | 'bonus'
  | 'emergency_repair'
  | 'batch_quarantine'
  | 'sensor_replacement';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;             // positive = credit, negative = debit
  description: string;
  gameTime: number;           // in-game minutes
  timestamp: number;          // real milliseconds
}

export interface EconomyState {
  balance: number;
  revenue: number;
  expenses: number;
  transactions: Transaction[];
  lastCostTick: number;       // game-time when costs last applied
  bankruptcyWarning: boolean;
  bankruptcyCritical: boolean;
}

// ── Production ────────────────────────────────────────────────

export type VehicleQuality = 'A' | 'B' | 'C' | 'defective';
export type VehicleVariant = 'SEDAN' | 'SUV';

export interface Vehicle {
  id: string;
  variant: VehicleVariant;
  quality: VehicleQuality;
  producedAt: number;         // game-time minutes
  revenue: number;
}

export interface ProductionStats {
  vehiclesCompleted: number;
  vehiclesByQuality: Record<VehicleQuality, number>;
  currentFPY: number;         // 0–1 (first pass yield)
  throughputPerHour: number;
  shiftTarget: number;
  shiftVehicles: number;
  shiftStartTime: number;
  recentVehicles: Vehicle[];  // last 20
}

// ── Game clock ────────────────────────────────────────────────

export type SimSpeed = 0 | 1 | 2 | 4;
export type ShiftId = 'day' | 'evening' | 'night';

export interface GameClock {
  gameMinutes: number;        // total in-game minutes elapsed
  day: number;                // 1-based
  hour: number;               // 0–23
  minute: number;             // 0–59
  shift: ShiftId;
  speed: SimSpeed;
  paused: boolean;
}

// ── Missions ─────────────────────────────────────────────────

export type MissionId = 'mission1' | 'mission2' | 'mission3' | 'mission4' | 'mission5' | 'freeplay';
export type MissionStatus = 'locked' | 'available' | 'in_progress' | 'completed' | 'failed';
export type ObjectiveType = 'production' | 'quality' | 'financial' | 'repair' | 'investigate' | 'survival';

export interface MissionObjective {
  id: string;
  type: ObjectiveType;
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  timeLimitMinutes: number | null;
  failureThreshold: number | null;
  status: 'pending' | 'active' | 'completed' | 'failed';
  hidden: boolean;              // revealed only when triggered
}

export interface ScriptedEvent {
  id: string;
  triggerTimeMinutes: number;
  type: 'station_incident' | 'tutorial_prompt' | 'journal_unlock' | 'batch_event';
  stationId?: StationId;
  incidentType?: IncidentType;
  severity?: IncidentSeverity;
  promptText?: string;
  journalEntryId?: string;
  fired: boolean;
}

export interface MissionConfig {
  id: MissionId;
  title: string;
  subtitle: string;
  description: string;
  seed: number;
  startingCapital: number;
  startingTechs: TechnicianStartConfig[];
  difficulty: DifficultyConfig;
  objectives: Omit<MissionObjective, 'current' | 'status'>[];
  scriptedEvents: Omit<ScriptedEvent, 'fired'>[];
  durationMinutes: number;    // mission time limit in game-minutes
  successMessage: string;
  failureMessage: string;
}

export interface TechnicianStartConfig {
  type: TechnicianType;
  name: string;
}

export interface DifficultyConfig {
  incidentFrequencyMinutes: number;
  maxSimultaneousIncidents: number;
  repairCostMultiplier: number;
  wearRateMultiplier: number;
  productionTargetSlack: number; // positive = easier, negative = harder
}

export interface MissionState {
  id: MissionId;
  status: MissionStatus;
  objectives: MissionObjective[];
  scriptedEvents: ScriptedEvent[];
  startedAt: number | null;      // real timestamp
  completedAt: number | null;
  score: number;
  rank: 'S' | 'A' | 'B' | 'C' | 'D' | null;
  unlockMessage: string | null;
}

// ── Upgrades ─────────────────────────────────────────────────

export type UpgradeCategory =
  | 'reliability' | 'speed' | 'maintenanceEfficiency'
  | 'energyEfficiency' | 'sensorAccuracy' | 'sensorFrequency'
  | 'predictiveMaintenance';

export interface UpgradePurchase {
  stationId: StationId;
  category: UpgradeCategory;
  level: 1 | 2 | 3;
  cost: number;
  purchasedAt: number;    // game-time minutes
}

// ── Journal ───────────────────────────────────────────────────

export type JournalSection =
  | 'overview' | 'manuals' | 'sensors' | 'incidents'
  | 'troubleshooting' | 'symptoms' | 'repairs' | 'glossary';

export interface JournalEntry {
  id: string;
  section: JournalSection;
  title: string;
  content: string;
  unlocked: boolean;
  unlockedAt: number | null;    // game-time minutes
  tags: string[];
  relatedArchetypes?: StationArchetype[];
}

// ── Game state (top-level) ────────────────────────────────────

export type GameScreenId =
  | 'intro' | 'menu' | 'mission_select' | 'scenario_select' | 'settings'
  | 'game' | 'game_over' | 'mission_complete' | 'factory_overview' | 'supervisor';

export interface GameSession {
  id: string;
  version: number;              // save format version
  missionId: MissionId;
  clock: GameClock;
  economy: EconomyState;
  production: ProductionStats;
  stations: StationState[];
  technicians: Technician[];
  incidents: Incident[];
  mission: MissionState;
  upgrades: UpgradePurchase[];
  journalUnlocks: string[];     // unlocked journal entry IDs
  savedAt: number;
  totalPlayTimeMs: number;
}

export interface GlobalProgress {
  version: number;
  completedMissions: MissionId[];
  missionScores: Partial<Record<MissionId, { score: number; rank: string }>>;
  debugUnlockAll: boolean;
}

// ── Scoring ───────────────────────────────────────────────────

export interface ScoreBreakdown {
  baseProduction: number;
  qualityMultiplier: number;
  financialScore: number;
  speedBonus: number;
  penaltyDeductions: number;
  total: number;
  rank: 'S' | 'A' | 'B' | 'C' | 'D';
}

// ── Diagnostic types (re-exported from diagnostic.ts) ────────

export * from './diagnostic';
