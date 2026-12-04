// ============================================================
// AKIRIS: FACTORY RESCUE — Diagnostic System Types
// ============================================================

import type { StationId, IncidentType, IncidentSeverity, StationStatus } from './index';

// ── Investigation State Machine ───────────────────────────────

export type InvestigationState =
  | 'NORMAL'
  | 'WARNING'
  | 'INCIDENT_DETECTED'
  | 'INVESTIGATING'
  | 'DIAGNOSIS_SUBMITTED'
  | 'INTERVENTION_IN_PROGRESS'
  | 'VERIFICATION'
  | 'RESOLVED'
  | 'FAILED';

// ── Evidence ──────────────────────────────────────────────────

export type EvidenceType = 'sensor' | 'cctv' | 'history' | 'journal' | 'inspection';

export interface Evidence {
  id: string;
  type: EvidenceType;
  stationId: StationId;
  title: string;
  description: string;
  anomalyValue?: string;        // e.g. "342°C" or "RPM = 0"
  normalRange?: string;         // e.g. "Normal: 60–80°C"
  supportsDiagnosis: string[];  // IDs of diagnoses this evidence supports
  discoveredAt: number | null;  // game-time minutes when collected, null = not yet collected
  isKeyEvidence: boolean;       // must collect to unlock diagnosis
}

// ── Diagnosis ─────────────────────────────────────────────────

export interface DiagnosisOption {
  id: string;
  label: string;               // e.g. "Cooling fan failure"
  description: string;         // e.g. "The cooling fan motor has seized..."
  isCorrect: boolean;
  incorrectFeedback?: string;  // shown when player selects wrong diagnosis
  supportingEvidenceIds: string[]; // evidence IDs that point to this
}

// ── Intervention ──────────────────────────────────────────────

export interface InterventionOption {
  id: string;
  label: string;               // e.g. "Replace cooling fan"
  description: string;
  durationMinutes: number;     // in-game repair time
  estimatedCost: number;
  requiresMechanic: boolean;
  isCorrect: boolean;
  incorrectEffect?: {
    healthDelta: number;       // positive = improvement, negative = additional damage
    additionalCost: number;
    message: string;
  };
}

// ── Sensor Anomaly Definition ─────────────────────────────────

export interface SensorAnomaly {
  stationId: StationId;
  sensorName: string;
  baseValue: number;
  anomalousValue: number;
  unit: string;
  anomalyType: 'spike' | 'drift' | 'drop' | 'noise' | 'zero';
  triggerAtMinute: number;     // when anomaly starts
  rampMinutes: number;         // 0 = instant, >0 = gradual drift
}

// ── Station Init Override ─────────────────────────────────────

export interface StationInitOverride {
  stationId: StationId;
  health?: number;
  wear?: number;
  anomalyScore?: number;
  status?: StationStatus;
}

// ── Diagnostic Scenario ───────────────────────────────────────

export interface DiagnosticScenario {
  id: string;
  qualificationNumber: number;    // 1–10 for qualification; 11–12 for disasters
  title: string;
  subtitle: string;
  description: string;            // what the player sees
  seed: number;
  startingCapital: number;
  durationMinutes: number;

  primaryFaultStation: StationId;
  affectedStations: StationId[];

  fault: {
    type: IncidentType;
    severity: IncidentSeverity;
    title: string;
    hiddenDescription: string;    // what actually happened (not shown to player)
    triggerAtMinute: number;
  };

  stationOverrides: StationInitOverride[];
  sensorAnomalies: SensorAnomaly[];
  cctvObservations: string[];     // text descriptions of what CCTV shows

  evidence: Evidence[];
  diagnosisOptions: DiagnosisOption[];
  interventionOptions: InterventionOption[];

  journalHints: string[];         // journal entry IDs relevant to this scenario

  successCriteria: {
    correctDiagnosis: boolean;
    correctIntervention: boolean;
    minProductionAtEnd: number;
    minFinancialAtEnd: number;
  };

  successMessage: string;
  failureMessage: string;
}

// ── Diagnostic Session (runtime state) ───────────────────────

export interface DiagnosticSession {
  scenarioId: string;
  incidentId: string | null;
  state: InvestigationState;
  collectedEvidenceIds: string[];
  submittedDiagnosisId: string | null;
  submittedInterventionId: string | null;
  diagnosisCorrect: boolean | null;
  interventionCorrect: boolean | null;
  startedAt: number;      // game-time minutes
  completedAt: number | null;
  qualificationScore: number;  // 0–100
}

// ── Disaster Scenarios ────────────────────────────────────────

export type DisasterType = 'blackout' | 'earthquake';

export interface DisasterScenario {
  id: string;
  type: DisasterType;
  title: string;
  description: string;
  triggerAtMinute: number;
  warningAtMinute: number;    // minutes before trigger when warning shows
  affectedStations: StationId[];
  healthDamageRange: [number, number];
  conveyorStop: boolean;
  powerLoss: boolean;
  recoverySteps: {
    id: string;
    title: string;
    description: string;
    actionRequired: string;
  }[];
}
