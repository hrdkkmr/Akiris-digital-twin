// ============================================================
// AKIRIS: FACTORY RESCUE — Persistence (versioned localStorage)
// Handles save/load with version migration and corruption recovery.
// ============================================================

import { SAVE_KEY, PROGRESS_KEY, SAVE_VERSION } from '../config/game.config';
import type { GameSession, GlobalProgress, MissionId } from '../types';

// ── Save / Load session ───────────────────────────────────────

export function saveSession(session: GameSession): void {
  try {
    const payload = JSON.stringify({ version: SAVE_VERSION, data: session });
    localStorage.setItem(SAVE_KEY, payload);
  } catch (err) {
    console.warn('[Persistence] Failed to save session:', err);
  }
}

export function loadSession(): GameSession | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { version: number; data: GameSession };
    if (!parsed.version || !parsed.data) return null;
    if (parsed.version !== SAVE_VERSION) {
      console.warn('[Persistence] Save version mismatch — discarding save');
      clearSession();
      return null;
    }
    // Basic shape validation
    if (!parsed.data.id || !parsed.data.missionId || !parsed.data.stations?.length) {
      console.warn('[Persistence] Save data corrupted — discarding');
      clearSession();
      return null;
    }
    return parsed.data;
  } catch (err) {
    console.warn('[Persistence] Failed to load session — clearing:', err);
    clearSession();
    return null;
  }
}

export function clearSession(): void {
  localStorage.removeItem(SAVE_KEY);
}

export function hasSavedSession(): boolean {
  return loadSession() !== null;
}

// ── Global progress ───────────────────────────────────────────

export function saveProgress(progress: GlobalProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch (err) {
    console.warn('[Persistence] Failed to save progress:', err);
  }
}

export function loadProgress(): GlobalProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return makeDefaultProgress();
    const parsed = JSON.parse(raw) as GlobalProgress;
    if (!parsed.version || !parsed.completedMissions) return makeDefaultProgress();
    return parsed;
  } catch {
    return makeDefaultProgress();
  }
}

function makeDefaultProgress(): GlobalProgress {
  return {
    version: SAVE_VERSION,
    completedMissions: [],
    missionScores: {},
    debugUnlockAll: false,
  };
}

export function markMissionComplete(
  missionId: MissionId,
  score: number,
  rank: string,
): void {
  const progress = loadProgress();
  if (!progress.completedMissions.includes(missionId)) {
    progress.completedMissions.push(missionId);
  }
  const existing = progress.missionScores[missionId];
  if (!existing || score > existing.score) {
    progress.missionScores[missionId] = { score, rank };
  }
  saveProgress(progress);
}

export function isMissionUnlocked(missionId: MissionId): boolean {
  const progress = loadProgress();
  if (progress.debugUnlockAll) return true;
  const ORDER: MissionId[] = ['mission1', 'mission2', 'mission3', 'mission4', 'mission5', 'freeplay'];
  const idx = ORDER.indexOf(missionId);
  if (idx === 0) return true; // mission1 always available
  const prev = ORDER[idx - 1];
  return progress.completedMissions.includes(prev);
}

export function setDebugUnlockAll(value: boolean): void {
  const progress = loadProgress();
  progress.debugUnlockAll = value;
  saveProgress(progress);
}
