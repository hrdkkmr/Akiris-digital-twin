// ============================================================
// AKIRIS: FACTORY RESCUE — Mission Store (Zustand)
// ============================================================

import { create } from 'zustand';
import type { MissionState, MissionObjective, ScriptedEvent, MissionId, MissionStatus } from '../types';
import { SCORE_RANK_THRESHOLDS } from '../config/game.config';

interface MissionStore {
  mission: MissionState | null;
  allMissionStatuses: Partial<Record<MissionId, MissionStatus>>;

  // Actions
  initMission: (config: {
    id: MissionId;
    objectives: Omit<MissionObjective, 'current' | 'status'>[];
    scriptedEvents: Omit<ScriptedEvent, 'fired'>[];
  }) => void;
  updateObjective: (objId: string, current: number) => void;
  completeObjective: (objId: string) => void;
  failObjective: (objId: string) => void;
  revealHiddenObjective: (objId: string) => void;
  markScriptedEventFired: (eventId: string) => void;
  completeMission: (score: number) => void;
  failMission: () => void;
  setMissionStatus: (id: MissionId, status: MissionStatus) => void;
  computeScore: (vehiclesCompleted: number, fpy: number, balance: number, startCapital: number, gameMinutes: number, missionDuration: number) => number;
}

export const useMissionStore = create<MissionStore>((set) => ({
  mission: null,
  allMissionStatuses: {},

  initMission: ({ id, objectives, scriptedEvents }) =>
    set({
      mission: {
        id,
        status: 'in_progress',
        objectives: objectives.map((o) => ({ ...o, current: 0, status: 'active' as const })),
        scriptedEvents: scriptedEvents.map((e) => ({ ...e, fired: false })),
        startedAt: Date.now(),
        completedAt: null,
        score: 0,
        rank: null,
        unlockMessage: null,
      },
    }),

  updateObjective: (objId, current) =>
    set((s) => {
      if (!s.mission) return s;
      return {
        mission: {
          ...s.mission,
          objectives: s.mission.objectives.map((o) => {
            if (o.id !== objId) return o;
            const updated = { ...o, current };
            if (updated.target > 0 && updated.current >= updated.target) {
              updated.status = 'completed';
            } else if (updated.failureThreshold !== null && updated.current <= updated.failureThreshold) {
              updated.status = 'failed';
            }
            return updated;
          }),
        },
      };
    }),

  completeObjective: (objId) =>
    set((s) => {
      if (!s.mission) return s;
      return {
        mission: {
          ...s.mission,
          objectives: s.mission.objectives.map((o) =>
            o.id === objId ? { ...o, status: 'completed' as const, current: o.target } : o,
          ),
        },
      };
    }),

  failObjective: (objId) =>
    set((s) => {
      if (!s.mission) return s;
      return {
        mission: {
          ...s.mission,
          objectives: s.mission.objectives.map((o) =>
            o.id === objId ? { ...o, status: 'failed' as const } : o,
          ),
        },
      };
    }),

  revealHiddenObjective: (objId) =>
    set((s) => {
      if (!s.mission) return s;
      return {
        mission: {
          ...s.mission,
          objectives: s.mission.objectives.map((o) =>
            o.id === objId ? { ...o, hidden: false } : o,
          ),
        },
      };
    }),

  markScriptedEventFired: (eventId) =>
    set((s) => {
      if (!s.mission) return s;
      return {
        mission: {
          ...s.mission,
          scriptedEvents: s.mission.scriptedEvents.map((e) =>
            e.id === eventId ? { ...e, fired: true } : e,
          ),
        },
      };
    }),

  completeMission: (score) => {
    const rank = computeRank(score);
    set((s) => ({
      mission: s.mission
        ? {
            ...s.mission,
            status: 'completed' as const,
            completedAt: Date.now(),
            score,
            rank,
          }
        : null,
    }));
  },

  failMission: () =>
    set((s) => ({
      mission: s.mission ? { ...s.mission, status: 'failed' as const, completedAt: Date.now() } : null,
    })),

  setMissionStatus: (id, status) =>
    set((s) => ({ allMissionStatuses: { ...s.allMissionStatuses, [id]: status } })),

  computeScore: (vehiclesCompleted, fpy, balance, startCapital, gameMinutes, missionDuration) => {
    const baseProduction = vehiclesCompleted * 100;
    const qualityMultiplier = fpy;
    const financialScore = Math.max(0, (balance / startCapital) * 50_000);
    const timeRemaining = Math.max(0, missionDuration - gameMinutes);
    const speedBonus = (timeRemaining / missionDuration) * 20_000;

    // Penalty deductions from recent transactions are handled via economy store
    const total = Math.round(
      baseProduction * qualityMultiplier + financialScore + speedBonus,
    );
    return Math.max(0, total);
  },
}));

function computeRank(score: number): 'S' | 'A' | 'B' | 'C' | 'D' {
  if (score >= SCORE_RANK_THRESHOLDS.S) return 'S';
  if (score >= SCORE_RANK_THRESHOLDS.A) return 'A';
  if (score >= SCORE_RANK_THRESHOLDS.B) return 'B';
  if (score >= SCORE_RANK_THRESHOLDS.C) return 'C';
  return 'D';
}
