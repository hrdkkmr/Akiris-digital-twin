// ============================================================
// AKIRIS: FACTORY RESCUE — Game Configuration
// All economy values, upgrade costs, and difficulty settings.
// Source of truth from GAME_DESIGN_DOCUMENT.md
// ============================================================

import type { VehicleQuality, TechnicianType, MissionId, UpgradeCategory, MinigameDifficulty } from '../types';

// ── Economy ───────────────────────────────────────────────────

export const VEHICLE_REVENUE: Record<VehicleQuality, number> = {
  A:        18_000,
  B:        12_000,
  C:         6_000,
  defective: -1_500,
};

export const STARTING_CAPITAL: Record<MissionId, number> = {
  mission1: 500_000,
  mission2: 350_000,
  mission3: 250_000,
  mission4: 200_000,
  mission5: 150_000,
  freeplay: 500_000,
};

// Recurring costs per in-game hour
export const HOURLY_COSTS = {
  overheads:          8_000,  // cannot be reduced
  machineDepreciation: 1_200, // increases with wear
  energy_base:        1_800,  // baseline energy
};

// Per-event repair costs (base, before multipliers)
export const REPAIR_COSTS = {
  minor:    5_000,
  major:   15_000,
  critical: 40_000,
  emergency: 55_000,
  component_standard:    6_000,
  component_expedited:  18_000,  // 3x standard
  recalibration:         4_000,
  sensor_replacement:    2_500,
  production_downtime_per_hour: 12_000,
};

// Financial penalties
export const PENALTIES = {
  missed_target_10pct:   30_000,
  missed_target_25pct:   75_000,
  defect_rate_exceeded:  50_000,
  unacknowledged_critical_per_hour: 10_000,
  line_stopped_2h:      100_000,
  batch_quarantine:       8_000,
};

// Production bonuses
export const BONUSES = {
  shift_target_met_pct:   0.10,   // +10% revenue on batch
  shift_target_exceeded:  0.20,   // +20% revenue
  clean_shift_streak_3:  50_000,  // flat bonus
};

// Bankruptcy thresholds
export const BANKRUPTCY = {
  warning_threshold:   50_000,
  critical_threshold:  20_000,
};

// ── Technician Costs ─────────────────────────────────────────

export interface TechConfig {
  hireCost: number;
  salaryPerHour: number;
  repairSpeedBonus: number;  // 0–0.5 (reduces time by this %)
  repairCostBonus: number;   // 0–0.4 (reduces cost by this %)
  label: string;
  description: string;
}

export const TECHNICIAN_CONFIGS: Record<TechnicianType, TechConfig> = {
  mechanical: {
    hireCost:        80_000,
    salaryPerHour:    2_500,
    repairSpeedBonus: 0.30,
    repairCostBonus:  0.20,
    label: 'Mechanical Tech',
    description: 'Specialist in motors, conveyors and hydraulics. Fast on mechanical repairs.',
  },
  electrical: {
    hireCost:        90_000,
    salaryPerHour:    2_800,
    repairSpeedBonus: 0.30,
    repairCostBonus:  0.20,
    label: 'Electrical Tech',
    description: 'Expert in wiring, sensors and control panels. Reduces electrical repair time.',
  },
  sensor: {
    hireCost:        95_000,
    salaryPerHour:    3_000,
    repairSpeedBonus: 0.40,
    repairCostBonus:  0.15,
    label: 'Sensor & Instrumentation Tech',
    description: 'Calibration specialist. Unlocks remote diagnostics at Maintenance Efficiency L2.',
  },
  general: {
    hireCost:        60_000,
    salaryPerHour:    2_000,
    repairSpeedBonus: 0.00,
    repairCostBonus:  0.00,
    label: 'General Maintenance Tech',
    description: 'Handles all repair types at base efficiency. Best value for money.',
  },
  senior: {
    hireCost:       150_000,
    salaryPerHour:   5_500,
    repairSpeedBonus: 0.50,
    repairCostBonus:  0.30,
    label: 'Senior Specialist',
    description: 'All repair types at expert level. Can handle two assignments simultaneously.',
  },
};

// Base repair durations in in-game minutes
export const REPAIR_DURATION_MINUTES = {
  minor_calibration:      15,
  standard_component:     30,
  major_mechanical:       60,
  full_overhaul:         120,
  emergency_bypass:       20,  // 70% function only
};

// ── Upgrade Costs ─────────────────────────────────────────────

export interface UpgradeLevelConfig {
  cost: number;
  description: string;
  statLabel: string;
  tradeoff?: string;
  prerequisite?: { category: UpgradeCategory; level: number };
}

export interface UpgradeCategoryConfig {
  label: string;
  description: string;
  levels: [UpgradeLevelConfig, UpgradeLevelConfig, UpgradeLevelConfig];
}

export const UPGRADE_CONFIGS: Record<UpgradeCategory, UpgradeCategoryConfig> = {
  reliability: {
    label: 'Machine Reliability',
    description: 'Reduces failure probability and wear accumulation.',
    levels: [
      { cost: 45_000, description: 'Basic reliability package',         statLabel: '-20% failure probability' },
      { cost: 120_000, description: 'Advanced reliability systems',      statLabel: '-40% failure, -15% wear', tradeoff: '+5% energy use' },
      { cost: 280_000, description: 'Industrial-grade hardening',        statLabel: '-60% failure, -30% wear, +10% cycle efficiency', tradeoff: '+12% energy use' },
    ],
  },
  speed: {
    label: 'Production Speed',
    description: 'Increases station throughput.',
    levels: [
      { cost: 60_000, description: 'Speed optimization package',        statLabel: '+10% throughput',             tradeoff: '+8% wear rate' },
      { cost: 160_000, description: 'High-speed drive systems',          statLabel: '+22% throughput',             tradeoff: '+18% wear, +10% energy' },
      { cost: 380_000, description: 'Maximum-throughput configuration',  statLabel: '+38% throughput',             tradeoff: '+30% wear, +20% energy',
        prerequisite: { category: 'reliability', level: 2 } },
    ],
  },
  maintenanceEfficiency: {
    label: 'Maintenance Efficiency',
    description: 'Reduces repair time and technician hours.',
    levels: [
      { cost: 30_000, description: 'Quick-access maintenance panels',   statLabel: '-15% repair duration' },
      { cost: 80_000, description: 'Remote diagnostic interface',        statLabel: '-30% repair duration + remote diagnostic' },
      { cost: 200_000, description: 'Automated maintenance scheduling',  statLabel: '-50% repair duration + auto-schedule', tradeoff: '+$500/hr tech license' },
    ],
  },
  energyEfficiency: {
    label: 'Energy Efficiency',
    description: 'Reduces energy consumption and hourly running costs.',
    levels: [
      { cost: 25_000, description: 'Variable frequency drives',         statLabel: '-12% energy cost',           tradeoff: '3-hr install downtime' },
      { cost: 70_000, description: 'Smart power management',            statLabel: '-25% energy cost' },
      { cost: 180_000, description: 'Full energy recovery system',       statLabel: '-40% energy cost',
        prerequisite: { category: 'reliability', level: 2 } },
    ],
  },
  sensorAccuracy: {
    label: 'Sensor Accuracy',
    description: 'Better sensors detect anomalies earlier and improve AI predictions.',
    levels: [
      { cost: 15_000, description: 'Additional sensing point',          statLabel: '+1 sensor, 10% earlier detection' },
      { cost: 40_000, description: 'High-accuracy sensor array',        statLabel: '+2 sensors, 25% earlier, +0.08 AI confidence', tradeoff: 'Requires calibration' },
      { cost: 120_000, description: 'Full instrumentation suite',        statLabel: '+3 sensors, 45% earlier, predictive alerts' },
    ],
  },
  sensorFrequency: {
    label: 'Sensor Sampling Rate',
    description: 'Higher frequency captures finer-grained anomaly data.',
    levels: [
      { cost: 8_000, description: '2× sampling rate',                   statLabel: 'Better cycle deviation detection' },
      { cost: 22_000, description: '5× sampling rate',                  statLabel: 'Micro-vibration anomaly detection' },
      { cost: 65_000, description: '10× sampling rate',                 statLabel: 'Real-time continuous monitoring' },
    ],
  },
  predictiveMaintenance: {
    label: 'Predictive Maintenance AI',
    description: 'AI-driven maintenance alerts and scheduling.',
    levels: [
      { cost: 50_000, description: 'Basic predictive alerts',           statLabel: '+30 min early warning',
        prerequisite: { category: 'sensorAccuracy', level: 2 } },
      { cost: 130_000, description: 'Auto-scheduling maintenance',       statLabel: 'Auto-queue in windows, -60% penalty',
        prerequisite: { category: 'sensorAccuracy', level: 3 } },
      { cost: 320_000, description: 'Full predictive maintenance loop',  statLabel: 'Auto-orders parts, full prediction',
        prerequisite: { category: 'maintenanceEfficiency', level: 2 } },
    ],
  },
};

// ── Minigame difficulty thresholds ────────────────────────────

export const MINIGAME_DIFFICULTY_CONFIGS: Record<MinigameDifficulty, {
  timeLimitSeconds: number;
  errorTolerance: number;
  label: string;
}> = {
  easy:   { timeLimitSeconds: 90, errorTolerance: 0.3, label: 'Minor Fault' },
  medium: { timeLimitSeconds: 60, errorTolerance: 0.2, label: 'Moderate Fault' },
  hard:   { timeLimitSeconds: 45, errorTolerance: 0.1, label: 'Major Fault' },
  expert: { timeLimitSeconds: 30, errorTolerance: 0.05, label: 'Critical Fault' },
};

// ── Production targets ────────────────────────────────────────

export const SHIFT_TARGET_VEHICLES = 200;  // per 8-hour shift
export const TAKT_TIME_SECONDS     = 45;   // target cycle time
export const INTERARRIVAL_SECONDS  = 45;   // vehicle arrival rate

// ── Game speed ────────────────────────────────────────────────

// Real seconds per in-game minute at 1× speed
export const REAL_SECONDS_PER_GAME_MINUTE = 1;

// ── Difficulty defaults ───────────────────────────────────────

export const DIFFICULTY_NORMAL = {
  incidentFrequencyMinutes: 120,
  maxSimultaneousIncidents: 2,
  repairCostMultiplier: 1.0,
  wearRateMultiplier: 1.0,
  productionTargetSlack: 0,
};

// ── Scoring ───────────────────────────────────────────────────

export const SCORE_RANK_THRESHOLDS = {
  S: 150_000,
  A: 100_000,
  B:  60_000,
  C:  30_000,
  D:       0,
};

// ── Save format version ───────────────────────────────────────

export const SAVE_VERSION = 1;
export const SAVE_KEY     = 'akiris_factory_rescue_save';
export const PROGRESS_KEY = 'akiris_factory_rescue_progress';

// ── Debug ──────────────────────────────────────────────────────

export const IS_DEV = import.meta.env.DEV;
