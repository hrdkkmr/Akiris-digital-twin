// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Disaster Store (Zustand)
// Manages factory-wide disaster events (blackout, earthquake).
// ============================================================

import { create } from 'zustand';
import type { DisasterScenario } from '../types';

interface DisasterStore {
  activeDisaster: DisasterScenario | null;
  disasterState: 'none' | 'warning' | 'active' | 'recovering' | 'resolved';
  warningSeenAt: number | null;      // game-time minutes when warning was first shown
  disasterStartedAt: number | null;  // game-time minutes when disaster went active
  completedRecoverySteps: string[];  // IDs of completed recovery steps

  triggerWarning: (disaster: DisasterScenario, gameTime: number) => void;
  triggerDisaster: (gameTime: number) => void;
  completeRecoveryStep: (stepId: string) => void;
  resolveDisaster: (gameTime: number) => void;
  clearDisaster: () => void;
}

export const useDisasterStore = create<DisasterStore>((set) => ({
  activeDisaster: null,
  disasterState: 'none',
  warningSeenAt: null,
  disasterStartedAt: null,
  completedRecoverySteps: [],

  triggerWarning: (disaster, gameTime) => {
    set({
      activeDisaster: disaster,
      disasterState: 'warning',
      warningSeenAt: gameTime,
    });
  },

  triggerDisaster: (gameTime) => {
    set({
      disasterState: 'active',
      disasterStartedAt: gameTime,
    });
  },

  completeRecoveryStep: (stepId) => {
    set((s) => {
      const steps = s.completedRecoverySteps.includes(stepId)
        ? s.completedRecoverySteps
        : [...s.completedRecoverySteps, stepId];

      // Transition to 'recovering' once every defined step is complete
      const allDone =
        s.activeDisaster?.recoverySteps.every((r) => steps.includes(r.id)) ?? false;

      return {
        completedRecoverySteps: steps,
        disasterState: allDone ? 'recovering' : s.disasterState,
      };
    });
  },

  resolveDisaster: (_gameTime) => {
    set({ disasterState: 'resolved' });
  },

  clearDisaster: () => {
    set({
      activeDisaster: null,
      disasterState: 'none',
      warningSeenAt: null,
      disasterStartedAt: null,
      completedRecoverySteps: [],
    });
  },
}));
