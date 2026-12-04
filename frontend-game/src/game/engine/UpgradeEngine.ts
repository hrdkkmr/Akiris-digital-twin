// ============================================================
// AKIRIS: FACTORY RESCUE — Upgrade Engine
// Computes per-station upgrade effects for simulation and UI.
// ============================================================

import type { StationUpgrades, UpgradeCategory } from '../types';

export interface UpgradeEffect {
  category: UpgradeCategory;
  level: 1 | 2 | 3;
  cost: number;
  description: string;
  stat: string;
  prerequisite: string | null;
}

// Cost tables from GDD (7 categories × 3 levels)
const UPGRADE_COSTS: Record<UpgradeCategory, [number, number, number]> = {
  reliability:            [45_000,  120_000, 280_000],
  speed:                  [60_000,  160_000, 380_000],
  maintenanceEfficiency:  [30_000,   80_000, 200_000],
  energyEfficiency:       [25_000,   70_000, 180_000],
  sensorAccuracy:         [15_000,   40_000, 120_000],
  sensorFrequency:        [ 8_000,   22_000,  65_000],
  predictiveMaintenance:  [50_000,  130_000, 320_000],
};

const UPGRADE_STATS: Record<UpgradeCategory, [string, string, string]> = {
  reliability:           ['−20% failure rate', '−40% failure, −15% wear', '−60% failure, −30% wear, +10% cycle'],
  speed:                 ['+10% throughput', '+22% throughput', '+38% throughput'],
  maintenanceEfficiency: ['−15% repair time', '−30% repair time', '−50% repair time'],
  energyEfficiency:      ['−12% energy cost', '−25% energy cost', '−40% energy cost'],
  sensorAccuracy:        ['+1 sensor, 10% earlier detection', '+25% earlier detection', '+45% earlier, predictive alerts'],
  sensorFrequency:       ['2× sampling rate', '5× sampling rate', '10× real-time'],
  predictiveMaintenance: ['30min fault warning', 'Auto-schedule, 60% penalty avoidance', 'Full predictive loop'],
};

const UPGRADE_DESC: Record<UpgradeCategory, [string, string, string]> = {
  reliability:           ['Reinforced components reduce wear accumulation and failure probability.', 'Advanced alloys with active monitoring.', 'Premium hardened systems with auto-recovery.'],
  speed:                 ['Optimized motion profiles increase cycle throughput.', 'High-speed servo tuning across all axes.', 'Maximum-speed mode with dynamic load balancing.'],
  maintenanceEfficiency: ['Improved service access and tooling reduces maintenance time.', 'Remote diagnostics + pre-staged parts.', 'AI-guided repair with auto-scheduling.'],
  energyEfficiency:      ['Variable frequency drives reduce idle consumption.', 'Smart power management across all loads.', 'Zero-waste energy recovery system.'],
  sensorAccuracy:        ['Additional sensor points improve anomaly detection.', 'High-accuracy sensor array with filtering.', 'Multi-sensor fusion with predictive scoring.'],
  sensorFrequency:       ['Doubled sensor polling rate catches transient faults.', '5× real-time continuous monitoring.', '10× ultra-fast sampling with edge processing.'],
  predictiveMaintenance: ['Early warning system using sensor trend analysis.', 'Automated maintenance scheduling.', 'Full predictive maintenance loop with zero unplanned downtime.'],
};

const PREREQUISITES: Partial<Record<UpgradeCategory, Partial<Record<number, string>>>> = {
  speed:                { 3: 'Reliability L2 required' },
  energyEfficiency:     { 3: 'Reliability L2 required' },
  predictiveMaintenance: { 1: 'Sensor Accuracy L2 required' },
};

export class UpgradeEngine {
  static wearRateMultiplier(upgrades: StationUpgrades): number {
    return [1.0, 0.80, 0.60, 0.40][upgrades.reliability];
  }

  static throughputMultiplier(upgrades: StationUpgrades): number {
    return [1.0, 1.10, 1.22, 1.38][upgrades.speed];
  }

  static incidentProbMultiplier(upgrades: StationUpgrades): number {
    return [1.0, 0.85, 0.70, 0.50][upgrades.reliability];
  }

  static repairCostMultiplier(upgrades: StationUpgrades): number {
    return [1.0, 0.90, 0.80, 0.65][upgrades.maintenanceEfficiency];
  }

  static getNextUpgrade(
    category: UpgradeCategory,
    upgrades: StationUpgrades,
  ): UpgradeEffect | null {
    const current = upgrades[category];
    if (current >= 3) return null;
    const next = (current + 1) as 1 | 2 | 3;
    const idx = next - 1;

    // Prerequisite check
    const prereqMsg = PREREQUISITES[category]?.[next];
    if (prereqMsg) {
      if (category === 'speed' && next === 3 && upgrades.reliability < 2) return null;
      if (category === 'energyEfficiency' && next === 3 && upgrades.reliability < 2) return null;
      if (category === 'predictiveMaintenance' && next >= 1 && upgrades.sensorAccuracy < 2) return null;
    }

    return {
      category,
      level: next,
      cost: UPGRADE_COSTS[category][idx],
      description: UPGRADE_DESC[category][idx],
      stat: UPGRADE_STATS[category][idx],
      prerequisite: prereqMsg ?? null,
    };
  }

  static getSummary(upgrades: StationUpgrades): string[] {
    const lines: string[] = [];
    const cats: UpgradeCategory[] = ['reliability','speed','maintenanceEfficiency','energyEfficiency','sensorAccuracy','sensorFrequency','predictiveMaintenance'];
    const labels = ['Reliability','Speed','Maintenance','Energy','Sensor Acc.','Sensor Freq.','Predictive AI'];
    cats.forEach((cat, i) => {
      if (upgrades[cat] > 0) {
        lines.push(`${labels[i]} L${upgrades[cat]}: ${UPGRADE_STATS[cat][upgrades[cat]-1]}`);
      }
    });
    return lines;
  }
}
