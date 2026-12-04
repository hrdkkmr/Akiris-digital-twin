// ============================================================
// AKIRIS: FACTORY RESCUE — Factory Simulation Engine
// Self-contained TypeScript simulation; no backend required.
// Advances one tick (1 in-game minute) per call.
// ============================================================

import { SeededRNG } from './SeededRNG';
import { STATION_CONFIGS, ARCHETYPE_CONFIGS } from '../config/stations.config';

import type {
  StationState,
  SensorReading, Vehicle, VehicleQuality, VehicleVariant,
  Incident, IncidentType, IncidentSeverity, MinigameType,
  ScriptedEvent, StationUpgrades,
} from '../types';

// ── Initial state factory ─────────────────────────────────────

function makeDefaultUpgrades(): StationUpgrades {
  return {
    reliability: 0, speed: 0, maintenanceEfficiency: 0,
    energyEfficiency: 0, sensorAccuracy: 0, sensorFrequency: 0,
    predictiveMaintenance: 0,
  };
}

function makeSensorReadings(archetype: string, rng: SeededRNG): SensorReading[] {
  const cfg = ARCHETYPE_CONFIGS[archetype as keyof typeof ARCHETYPE_CONFIGS];
  if (!cfg) return [];
  return cfg.sensors.map((name): SensorReading => {
    const ranges: Record<string, { min: number; max: number; nom_min: number; nom_max: number; unit: string }> = {
      torque:        { min: 0,    max: 120, nom_min: 20,  nom_max: 80,  unit: 'Nm' },
      vibration:     { min: 0,    max: 10,  nom_min: 0.5, nom_max: 4.0, unit: 'mm/s' },
      temperature:   { min: 15,   max: 85,  nom_min: 20,  nom_max: 55,  unit: '°C' },
      motor_current: { min: 0,    max: 30,  nom_min: 4,   nom_max: 18,  unit: 'A' },
    };
    const r = ranges[name] ?? ranges.temperature;
    const value = rng.float(r.nom_min, r.nom_max);
    return { name, value, min: r.min, max: r.max, nominal_min: r.nom_min, nominal_max: r.nom_max, unit: r.unit, status: 'normal' };
  });
}

export function createInitialStationStates(seed: number): StationState[] {
  const rng = new SeededRNG(seed);
  return STATION_CONFIGS.map((cfg): StationState => {
    const archCfg = ARCHETYPE_CONFIGS[cfg.archetype];
    return {
      id: cfg.id,
      status: 'ok',
      health: rng.float(88, 100),
      wear: rng.float(0.02, 0.15),
      anomalyScore: rng.float(0.01, 0.12),
      utilization: rng.float(0.60, 0.85),
      vehiclesCompleted: 0,
      vehiclesInProcess: 0,
      sensors: makeSensorReadings(cfg.archetype, rng),
      pendingIncidentId: null,
      repairProgress: 0,
      repairTechId: null,
      upgrades: makeDefaultUpgrades(),
      lastEventTime: 0,
      cycleTimeMs: (cfg.overrides?.cycle_mu ?? archCfg.cycle_mu) * 1000,
    };
  });
}

// ── Incident catalog ──────────────────────────────────────────

interface IncidentTemplate {
  type: IncidentType;
  severity: IncidentSeverity;
  title: string;
  descriptionFn: (stationName: string) => string;
  minigame: MinigameType;
  repairCost: number;
  affectsHealth: number;
  penaltyPerUnacknowledgedHour: number;
}

const INCIDENT_TEMPLATES: IncidentTemplate[] = [
  {
    type: 'conveyor_misalignment',
    severity: 'major',
    title: 'Conveyor Tension Deviation',
    descriptionFn: (n) => `${n} is reporting abnormal conveyor belt tension. Production rate dropping silently.`,
    minigame: 'conveyor_restore',
    repairCost: 12_000,
    affectsHealth: 0.5,
    penaltyPerUnacknowledgedHour: 10_000,
  },
  {
    type: 'tool_wear',
    severity: 'major',
    title: 'Tool Wear — Service Required',
    descriptionFn: (n) => `${n} tool wear has exceeded safe threshold. Defect risk rising.`,
    minigame: 'mechanical_alignment',
    repairCost: 8_000,
    affectsHealth: 0.4,
    penaltyPerUnacknowledgedHour: 8_000,
  },
  {
    type: 'sensor_fault',
    severity: 'minor',
    title: 'Sensor Drift Detected',
    descriptionFn: (n) => `${n} sensor readings are drifting outside calibration bounds.`,
    minigame: 'sensor_calibration',
    repairCost: 5_500,
    affectsHealth: 0.2,
    penaltyPerUnacknowledgedHour: 5_000,
  },
  {
    type: 'mechanical_jam',
    severity: 'critical',
    title: 'Mechanical Jam — Station Halted',
    descriptionFn: (n) => `${n} has experienced a mechanical jam. Station offline.`,
    minigame: 'component_replace',
    repairCost: 35_000,
    affectsHealth: 2.0,
    penaltyPerUnacknowledgedHour: 15_000,
  },
  {
    type: 'electrical_fault',
    severity: 'major',
    title: 'Electrical Control Fault',
    descriptionFn: (n) => `${n} control panel is reporting intermittent electrical faults.`,
    minigame: 'circuit_reconnect',
    repairCost: 14_000,
    affectsHealth: 0.6,
    penaltyPerUnacknowledgedHour: 10_000,
  },
  {
    type: 'calibration_drift',
    severity: 'minor',
    title: 'Calibration Drift',
    descriptionFn: (n) => `${n} measurement systems have drifted from reference. Quality at risk.`,
    minigame: 'sensor_calibration',
    repairCost: 4_500,
    affectsHealth: 0.15,
    penaltyPerUnacknowledgedHour: 4_000,
  },
  {
    type: 'overheating',
    severity: 'critical',
    title: 'Thermal Overload Warning',
    descriptionFn: (n) => `${n} motor temperature exceeding safe limits. Immediate action required.`,
    minigame: 'mechanical_alignment',
    repairCost: 28_000,
    affectsHealth: 1.5,
    penaltyPerUnacknowledgedHour: 12_000,
  },
];

// ── Simulation tick ───────────────────────────────────────────

export interface SimTickResult {
  updatedStations: StationState[];
  newVehicles: Vehicle[];
  newIncidents: Incident[];
  resolvedIncidentIds: string[];
}

let _incidentCounter = 0;
function nextIncidentId(): string {
  return `inc_${Date.now()}_${++_incidentCounter}`;
}

let _vehicleCounter = 0;
function nextVehicleId(): string {
  return `v_${Date.now()}_${++_vehicleCounter}`;
}

export function simTick(
  gameMinutes: number,
  stations: StationState[],
  existingIncidents: Incident[],
  scriptedEvents: ScriptedEvent[],
  rng: SeededRNG,
  difficultyMultiplier = 1.0,
  delta = 0.2,  // game-minutes elapsed since last tick (used to scale continuous rates)
): SimTickResult {
  const updatedStations = stations.map((s) => ({ ...s, sensors: s.sensors.map((sr) => ({ ...sr })) }));
  const newVehicles: Vehicle[] = [];
  const newIncidents: Incident[] = [];
  const resolvedIncidentIds: string[] = [];

  const activeIncidentStations = new Set(
    existingIncidents.filter((i) => !i.resolved).map((i) => i.stationId),
  );

  for (const station of updatedStations) {
    const cfg = STATION_CONFIGS.find((c) => c.id === station.id)!;
    const archCfg = ARCHETYPE_CONFIGS[cfg.archetype];

    // ── Repairing progress ────────────────────────────────
    if (station.status === 'repairing') {
      station.repairProgress = Math.min(100, station.repairProgress + 2);
      if (station.repairProgress >= 100) {
        station.status = 'ok';
        station.health = Math.min(100, station.health + 40);
        station.anomalyScore *= 0.2;
        station.wear = Math.max(0, station.wear - 0.3);
        station.repairProgress = 0;
        station.repairTechId = null;
        const incident = existingIncidents.find(
          (i) => i.stationId === station.id && !i.resolved,
        );
        if (incident) resolvedIncidentIds.push(incident.id);
      }
      continue;
    }

    // ── Offline decay ─────────────────────────────────────
    if (station.status === 'offline') {
      station.utilization = 0;
      station.vehiclesInProcess = 0;
      continue;
    }

    // ── Wear accumulation (rate = per game-minute, scaled by delta) ─────
    const reliabilityBonus = 1 - (station.upgrades.reliability * 0.2);
    // Base rate: tool stations reach warning (~0.80) in ~300 game-min from 0.1 start
    const wearRatePerMin = archCfg.tool
      ? 0.0023 * reliabilityBonus * difficultyMultiplier
      : 0.0007 * reliabilityBonus;
    station.wear = Math.min(1, station.wear + wearRatePerMin * delta);

    // ── Anomaly score evolution (per game-minute, scaled by delta) ───────
    const wearPressure = 6 * station.wear ** 2;
    const baseAnomaly = archCfg.base_defect * 100 * (1 + wearPressure);
    // Per-minute drift: small positive bias so anomalies build gradually
    const anomalyDrift = rng.float(-0.015, 0.025) + baseAnomaly * 0.003;
    station.anomalyScore = Math.min(1, station.anomalyScore + anomalyDrift * delta);
    station.anomalyScore = Math.max(0, station.anomalyScore);

    // ── Health drain if incident active (per game-minute, scaled by delta) ─
    if (activeIncidentStations.has(station.id)) {
      const incident = existingIncidents.find(
        (i) => i.stationId === station.id && !i.resolved,
      );
      if (incident) {
        // affectsHealth values are "health points per game-minute"
        // A major incident (0.4) drains 88hp / 0.4/min = 220 game-min ≈ 3.7 real-min
        station.health = Math.max(0, station.health - incident.affectsHealth * delta);
      }
    }

    // ── Status transitions ────────────────────────────────
    const prevStatus = station.status;
    if (station.health <= 0 || station.wear >= 0.98) {
      station.status = 'offline';
      station.utilization = 0;
    } else if (station.anomalyScore > 0.75 || station.health < 30) {
      station.status = 'critical';
    } else if (station.anomalyScore > 0.50 || station.health < 55 || station.wear > 0.80) {
      station.status = 'warning';
    } else {
      station.status = 'ok';
    }

    // ── Trigger new incident if status escalated ──────────
    if (
      prevStatus !== station.status &&
      (station.status === 'critical' || station.status === 'warning') &&
      !activeIncidentStations.has(station.id)
    ) {
      const template = INCIDENT_TEMPLATES.find(
        (t) =>
          (station.status === 'critical' ? t.severity === 'critical' || t.severity === 'major' : t.severity !== 'critical') &&
          isCompatibleIncident(cfg.archetype, t.type),
      ) ?? INCIDENT_TEMPLATES[0];

      const stationName = cfg.name;
      const incident: Incident = {
        id: nextIncidentId(),
        stationId: station.id,
        type: template.type,
        severity: station.status === 'critical' ? 'critical' : template.severity,
        title: template.title,
        description: template.descriptionFn(stationName),
        detectedAt: gameMinutes,
        acknowledged: false,
        acknowledgedAt: null,
        resolved: false,
        resolvedAt: null,
        repairCost: template.repairCost,
        penaltyPerUnacknowledgedHour: template.penaltyPerUnacknowledgedHour,
        requiredMinigame: template.minigame,
        minigameDifficulty: station.status === 'critical' ? 'hard' : 'medium',
        affectsHealth: template.affectsHealth,
      };
      newIncidents.push(incident);
      station.pendingIncidentId = incident.id;
    }

    // ── Update sensors ────────────────────────────────────
    for (const sensor of station.sensors) {
      const drift = rng.float(-0.5, 0.5);
      sensor.value = Math.max(sensor.min, Math.min(sensor.max, sensor.value + drift));
      if (station.status === 'critical' || station.status === 'warning') {
        // push sensor toward alarm range
        const range = sensor.nominal_max - sensor.nominal_min;
        sensor.value = Math.min(sensor.max, sensor.value + range * 0.03 * rng.next());
      }
      sensor.status =
        sensor.value < sensor.nominal_min || sensor.value > sensor.nominal_max
          ? sensor.value < sensor.min * 1.1 || sensor.value > sensor.max * 0.9 ? 'alarm' : 'elevated'
          : 'normal';
    }

    // ── Vehicle production ────────────────────────────────
    const cycleMinutes = station.cycleTimeMs / 60_000;
    const speedBonus = 1 + station.upgrades.speed * 0.10;
    const effectiveCycle = cycleMinutes / speedBonus;
    if (station.status === 'ok' && gameMinutes % Math.ceil(effectiveCycle) === 0 && rng.chance(0.85)) {
      station.vehiclesCompleted += 1;
      station.vehiclesInProcess = Math.max(0, station.vehiclesInProcess + rng.int(-1, 1));
    }
    station.utilization = station.status === 'ok' ? rng.float(0.60, 0.95) : rng.float(0.1, 0.4);
  }

  // ── Fire scripted events ──────────────────────────────────
  for (const ev of scriptedEvents) {
    if (!ev.fired && gameMinutes >= ev.triggerTimeMinutes && ev.type === 'station_incident') {
      const targetStation = updatedStations.find((s) => s.id === ev.stationId);
      if (targetStation && !activeIncidentStations.has(targetStation.id)) {
        const archetype = STATION_CONFIGS.find((c) => c.id === ev.stationId)?.archetype ?? 'fastening';
        const severity: IncidentSeverity = ev.severity ?? 'major';
        const type: IncidentType = ev.incidentType ?? 'conveyor_misalignment';
        const template =
          INCIDENT_TEMPLATES.find((t) => t.type === type) ?? INCIDENT_TEMPLATES[0];

        const incident: Incident = {
          id: nextIncidentId(),
          stationId: ev.stationId!,
          type,
          severity,
          title: template.title,
          description: template.descriptionFn(STATION_CONFIGS.find((c) => c.id === ev.stationId)?.name ?? ev.stationId!),
          detectedAt: gameMinutes,
          acknowledged: false,
          acknowledgedAt: null,
          resolved: false,
          resolvedAt: null,
          repairCost: template.repairCost,
          penaltyPerUnacknowledgedHour: template.penaltyPerUnacknowledgedHour,
          requiredMinigame: template.minigame,
          minigameDifficulty: severity === 'critical' ? 'hard' : severity === 'major' ? 'medium' : 'easy',
          affectsHealth: template.affectsHealth,
        };
        newIncidents.push(incident);
        targetStation.status = 'warning';
        targetStation.anomalyScore = 0.65;
        targetStation.pendingIncidentId = incident.id;
        archetype; // used
      }
    }
  }

  // ── Generate completed vehicles (line output) ─────────────
  const lineStations = updatedStations.filter((s) => s.id === 'S42');
  for (const ls of lineStations) {
    if (gameMinutes > 0 && gameMinutes % 1 === 0) {
      const defectiveStations = updatedStations.filter(
        (s) => s.status === 'critical' || s.status === 'offline',
      ).length;
      const defectRate = Math.min(0.25, defectiveStations * 0.03);
      const r = rng.next();
      let quality: VehicleQuality;
      if (r < defectRate) {
        quality = 'defective';
      } else if (r < defectRate + 0.05) {
        quality = 'C';
      } else if (r < defectRate + 0.20) {
        quality = 'B';
      } else {
        quality = 'A';
      }
      const variant: VehicleVariant = rng.chance(0.60) ? 'SEDAN' : 'SUV';
      if (gameMinutes % 2 === 0 && ls.status === 'ok') {
        newVehicles.push({
          id: nextVehicleId(),
          variant,
          quality,
          producedAt: gameMinutes,
          revenue: 0, // EconomyEngine will set this
        });
      }
    }
  }

  return { updatedStations, newVehicles, newIncidents, resolvedIncidentIds };
}

function isCompatibleIncident(archetype: string, incidentType: IncidentType): boolean {
  const map: Partial<Record<string, IncidentType[]>> = {
    welding:     ['tool_wear', 'overheating', 'electrical_fault'],
    fastening:   ['tool_wear', 'conveyor_misalignment', 'mechanical_jam'],
    alignment:   ['calibration_drift', 'mechanical_jam'],
    pretreatment:['overheating', 'sensor_fault'],
    painting:    ['overheating', 'calibration_drift', 'sensor_fault'],
    curing:      ['overheating', 'sensor_fault'],
    torque:      ['tool_wear', 'calibration_drift'],
    electrical:  ['electrical_fault', 'sensor_fault'],
    fluid_fill:  ['sensor_fault', 'mechanical_jam'],
    trim:        ['conveyor_misalignment', 'mechanical_jam'],
    inspection:  ['calibration_drift', 'sensor_fault'],
    final_test:  ['calibration_drift', 'electrical_fault'],
  };
  return map[archetype]?.includes(incidentType) ?? true;
}
