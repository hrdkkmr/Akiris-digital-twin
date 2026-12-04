// ============================================================
// AKIRIS: FACTORY RESCUE — Repair Engine
// Translates minigame outcomes into station repair effects.
// Pure functions — no React, no side effects.
// ============================================================

import type { Incident, Technician, RepairOutcome, MinigameDifficulty } from '../types';

export interface RepairEffect {
  healthRestored: number;      // added to station.health (capped at 100)
  anomalyMultiplier: number;   // multiplied against station.anomalyScore (e.g. 0.15 = 85% reduction)
  wearReduction: number;       // subtracted from station.wear
  costMultiplier: number;      // applied to incident.repairCost after tech bonus
  outcome: RepairOutcome;
}

const HEALTH_RESTORE: Record<RepairOutcome, number> = {
  perfect: 90,
  success: 75,
  partial: 50,
  fail:    20,
};

const ANOMALY_MULT: Record<RepairOutcome, number> = {
  perfect: 0.05,
  success: 0.15,
  partial: 0.40,
  fail:    0.70,
};

const WEAR_REDUCTION: Record<RepairOutcome, number> = {
  perfect: 0.50,
  success: 0.35,
  partial: 0.15,
  fail:    0.05,
};

const BASE_COST_MULT: Record<RepairOutcome, number> = {
  perfect: 0.85,
  success: 1.00,
  partial: 1.20,
  fail:    1.50,
};

export class RepairEngine {
  static resolveMinigame(
    outcome: RepairOutcome,
    _incident: Incident,
    tech: Technician,
  ): RepairEffect {
    return {
      healthRestored:   HEALTH_RESTORE[outcome],
      anomalyMultiplier: ANOMALY_MULT[outcome],
      wearReduction:    WEAR_REDUCTION[outcome],
      costMultiplier:   BASE_COST_MULT[outcome] * (1 - tech.repairCostBonus),
      outcome,
    };
  }

  static getDifficulty(incident: Incident, stationHealth: number): MinigameDifficulty {
    if (incident.severity === 'critical' || stationHealth < 20) return 'hard';
    if (incident.severity === 'major'    || stationHealth < 45) return 'medium';
    return 'easy';
  }
}
