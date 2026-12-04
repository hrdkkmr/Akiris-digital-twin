// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Diagnostic Store (Zustand)
// Manages the investigation workflow for diagnostic gameplay.
// ============================================================

import { create } from 'zustand';
import type {
  DiagnosticScenario,
  DiagnosticSession,
  InvestigationState,
  Evidence,
} from '../types';
import { getScenarioById } from '../scenarios/catalog';

interface DiagnosticStore {
  // Current scenario being played
  activeScenario: DiagnosticScenario | null;

  // Current investigation session
  session: DiagnosticSession | null;

  // Which station is under investigation
  investigatingStationId: string | null;

  // Evidence state — same items as scenario.evidence but with discoveredAt filled in
  collectedEvidence: Evidence[];

  // Investigation panel visibility
  investigationPanelOpen: boolean;
  diagnosisPanelOpen: boolean;
  interventionPanelOpen: boolean;

  // Qualification progress
  completedScenarios: string[];  // scenario IDs
  mechanicUnlocked: boolean;     // unlocked after completing all 10 qualification scenarios

  // Actions
  loadScenario: (scenarioId: string) => void;
  beginInvestigation: (stationId: string, gameTime: number) => void;
  collectEvidence: (evidenceId: string, gameTime: number) => void;
  submitDiagnosis: (diagnosisId: string, gameTime: number) => void;
  submitIntervention: (interventionId: string, gameTime: number) => void;
  completeIntervention: (success: boolean, gameTime: number) => void;
  completeScenario: (success: boolean) => void;
  resetSession: () => void;
  openInvestigationPanel: () => void;
  closeInvestigationPanel: () => void;
  openDiagnosisPanel: () => void;
  closeDiagnosisPanel: () => void;
}

export const useDiagnosticStore = create<DiagnosticStore>((set, get) => ({
  activeScenario: null,
  session: null,
  investigatingStationId: null,
  collectedEvidence: [],
  investigationPanelOpen: false,
  diagnosisPanelOpen: false,
  interventionPanelOpen: false,
  completedScenarios: [],
  mechanicUnlocked: false,

  loadScenario: (scenarioId) => {
    const scenario = getScenarioById(scenarioId);
    if (!scenario) return;
    // Initialize evidence with discoveredAt: null
    const evidence: Evidence[] = scenario.evidence.map((e) => ({
      ...e,
      discoveredAt: null,
    }));
    set({
      activeScenario: scenario,
      collectedEvidence: evidence,
      session: null,
      investigatingStationId: null,
    });
  },

  beginInvestigation: (stationId, gameTime) => {
    const { activeScenario } = get();
    if (!activeScenario) return;
    const session: DiagnosticSession = {
      scenarioId: activeScenario.id,
      incidentId: null,
      state: 'INVESTIGATING',
      collectedEvidenceIds: [],
      submittedDiagnosisId: null,
      submittedInterventionId: null,
      diagnosisCorrect: null,
      interventionCorrect: null,
      startedAt: gameTime,
      completedAt: null,
      qualificationScore: 0,
    };
    set({
      session,
      investigatingStationId: stationId,
      investigationPanelOpen: true,
    });
  },

  collectEvidence: (evidenceId, gameTime) => {
    set((s) => ({
      collectedEvidence: s.collectedEvidence.map((e) =>
        e.id === evidenceId && e.discoveredAt === null
          ? { ...e, discoveredAt: gameTime }
          : e
      ),
      session: s.session
        ? {
            ...s.session,
            collectedEvidenceIds: s.session.collectedEvidenceIds.includes(evidenceId)
              ? s.session.collectedEvidenceIds
              : [...s.session.collectedEvidenceIds, evidenceId],
          }
        : s.session,
    }));
  },

  submitDiagnosis: (diagnosisId, _gameTime) => {
    const { activeScenario } = get();
    if (!activeScenario) return;
    const isCorrect =
      activeScenario.diagnosisOptions.find((d) => d.id === diagnosisId)?.isCorrect ?? false;
    set((s) => ({
      session: s.session
        ? {
            ...s.session,
            submittedDiagnosisId: diagnosisId,
            diagnosisCorrect: isCorrect,
            state: 'DIAGNOSIS_SUBMITTED' as InvestigationState,
          }
        : s.session,
      diagnosisPanelOpen: false,
      interventionPanelOpen: isCorrect,
    }));
  },

  submitIntervention: (interventionId, _gameTime) => {
    const { activeScenario } = get();
    if (!activeScenario) return;
    const isCorrect =
      activeScenario.interventionOptions.find((i) => i.id === interventionId)?.isCorrect ?? false;
    set((s) => ({
      session: s.session
        ? {
            ...s.session,
            submittedInterventionId: interventionId,
            interventionCorrect: isCorrect,
            state: 'INTERVENTION_IN_PROGRESS' as InvestigationState,
          }
        : s.session,
      interventionPanelOpen: false,
    }));
  },

  completeIntervention: (success, gameTime) => {
    set((s) => ({
      session: s.session
        ? {
            ...s.session,
            state: (success ? 'VERIFICATION' : 'FAILED') as InvestigationState,
            completedAt: gameTime,
          }
        : s.session,
    }));
  },

  completeScenario: (success) => {
    const { activeScenario, session, completedScenarios } = get();
    if (!activeScenario || !session) return;

    const wasAlreadyCompleted = completedScenarios.includes(activeScenario.id);
    const newCompleted = wasAlreadyCompleted
      ? completedScenarios
      : [...completedScenarios, activeScenario.id];

    // Check if all 10 qualification scenarios are done
    const qualCompleted = newCompleted.filter((id) => id.startsWith('qs_')).length;
    const mechUnlocked = qualCompleted >= 10;

    // Calculate score: evidence (up to 40) + diagnosis (35) + intervention (25)
    const evidenceScore = Math.min(40, session.collectedEvidenceIds.length * 8);
    const diagScore = session.diagnosisCorrect ? 35 : 0;
    const intScore = session.interventionCorrect ? 25 : 0;
    const totalScore = evidenceScore + diagScore + intScore;

    set({
      completedScenarios: newCompleted,
      mechanicUnlocked: mechUnlocked,
      session: {
        ...session,
        state: (success ? 'RESOLVED' : 'FAILED') as InvestigationState,
        qualificationScore: totalScore,
      },
    });
  },

  resetSession: () =>
    set({
      session: null,
      investigatingStationId: null,
      investigationPanelOpen: false,
      diagnosisPanelOpen: false,
      interventionPanelOpen: false,
    }),

  openInvestigationPanel: () => set({ investigationPanelOpen: true }),
  closeInvestigationPanel: () => set({ investigationPanelOpen: false }),
  openDiagnosisPanel: () => set({ diagnosisPanelOpen: true }),
  closeDiagnosisPanel: () => set({ diagnosisPanelOpen: false }),
}));
