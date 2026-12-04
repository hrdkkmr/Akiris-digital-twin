// ============================================================
// AKIRIS: FACTORY RESCUE — Global Game Store (Zustand)
// ============================================================

import { create } from 'zustand';
import type {
  GameScreenId, SimSpeed, MissionId, StationId,
  MinigameType, MinigameDifficulty,
} from '../types';

export interface ActiveMinigame {
  incidentId: string;
  techId: string;
  stationId: StationId;
  type: MinigameType;
  difficulty: MinigameDifficulty;
}

interface GameStore {
  screen: GameScreenId;
  activeMissionId: MissionId | null;
  speed: SimSpeed;
  paused: boolean;
  gameTime: number;
  tutorialStep: number | null;
  showSettings: boolean;

  // Minigame
  activeMinigame: ActiveMinigame | null;
  speedBeforeMinigame: SimSpeed;

  // Journal
  journalOpen: boolean;
  unlockedJournalEntries: string[];

  // Camera
  cameraStationId: StationId | null;

  // Phase 2 — view, scenario selection, qualification & disaster
  activeView: 'factory' | 'cctv' | 'sensors' | 'investigation';
  selectedScenarioId: string | null;
  qualificationProgress: number;   // 0–10
  mechanicUnlocked: boolean;
  disasterWarningActive: boolean;

  // Actions
  navigateTo: (screen: GameScreenId) => void;
  setActiveMission: (id: MissionId | null) => void;
  setSpeed: (speed: SimSpeed) => void;
  setPaused: (paused: boolean) => void;
  togglePause: () => void;
  tickGameTime: (deltaMinutes: number) => void;
  setTutorialStep: (step: number | null) => void;
  advanceTutorial: () => void;
  setShowSettings: (show: boolean) => void;
  resetGameTime: () => void;

  openMinigame: (mg: ActiveMinigame) => void;
  closeMinigame: () => void;
  openJournal: () => void;
  closeJournal: () => void;
  unlockJournalEntry: (entryId: string) => void;
  openCamera: (id: StationId) => void;
  closeCamera: () => void;

  // Phase 2 actions
  setActiveView: (view: 'factory' | 'cctv' | 'sensors' | 'investigation') => void;
  setSelectedScenario: (id: string | null) => void;
  setQualificationProgress: (n: number) => void;
  unlockMechanic: () => void;
  setDisasterWarning: (active: boolean) => void;
}

export const useGameStore = create<GameStore>((set) => ({
  screen: 'intro',
  activeMissionId: null,
  speed: 1,
  paused: false,
  gameTime: 0,
  tutorialStep: null,
  showSettings: false,

  activeMinigame: null,
  speedBeforeMinigame: 1,

  journalOpen: false,
  unlockedJournalEntries: [],

  cameraStationId: null,

  activeView: 'factory',
  selectedScenarioId: null,
  qualificationProgress: 0,
  mechanicUnlocked: false,
  disasterWarningActive: false,

  navigateTo: (screen) => set({ screen }),
  setActiveMission: (id) => set({ activeMissionId: id }),
  setSpeed: (speed) => set({ speed, paused: speed === 0 }),
  setPaused: (paused) => set({ paused }),
  togglePause: () =>
    set((s) => ({ paused: !s.paused, speed: s.paused ? (s.speed || 1) : s.speed })),
  tickGameTime: (delta) => set((s) => ({ gameTime: s.gameTime + delta })),
  setTutorialStep: (step) => set({ tutorialStep: step }),
  advanceTutorial: () =>
    set((s) => ({
      tutorialStep: s.tutorialStep !== null ? s.tutorialStep + 1 : null,
    })),
  setShowSettings: (show) => set({ showSettings: show }),
  resetGameTime: () => set({ gameTime: 0 }),

  openMinigame: (mg) =>
    set((s) => ({
      activeMinigame: mg,
      speedBeforeMinigame: s.speed as SimSpeed,
      paused: true,
    })),
  closeMinigame: () =>
    set((s) => ({
      activeMinigame: null,
      paused: false,
      speed: (s.speedBeforeMinigame || 1) as SimSpeed,
    })),

  openJournal: () => set({ journalOpen: true }),
  closeJournal: () => set({ journalOpen: false }),
  unlockJournalEntry: (entryId) =>
    set((s) => ({
      unlockedJournalEntries: s.unlockedJournalEntries.includes(entryId)
        ? s.unlockedJournalEntries
        : [...s.unlockedJournalEntries, entryId],
    })),

  openCamera: (id) => set({ cameraStationId: id }),
  closeCamera: () => set({ cameraStationId: null }),

  setActiveView: (view) => set({ activeView: view }),
  setSelectedScenario: (id) => set({ selectedScenarioId: id }),
  setQualificationProgress: (n) => set({ qualificationProgress: n }),
  unlockMechanic: () => set({ mechanicUnlocked: true }),
  setDisasterWarning: (active) => set({ disasterWarningActive: active }),
}));
