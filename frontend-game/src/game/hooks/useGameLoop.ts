// ============================================================
// AKIRIS: FACTORY RESCUE — Game Loop Hook
// ============================================================
// Pattern: stable interval + stable tick ref that reads fresh
// state via .getState() — no reactive closures, no interval churn.
// ============================================================

import { useEffect, useRef } from 'react';
import { useGameStore } from '../state/gameStore';
import { useFactoryStore } from '../state/factoryStore';
import { useEconomyStore } from '../state/economyStore';
import { usePersonnelStore } from '../state/personnelStore';
import { useMissionStore } from '../state/missionStore';
import { simTick } from '../engine/FactorySimulation';
import { SeededRNG } from '../engine/SeededRNG';
import { REAL_SECONDS_PER_GAME_MINUTE } from '../config/game.config';

const TICK_INTERVAL_MS = 200;
const PENALTY_INTERVAL = 30;   // game-minutes between unacknowledged penalty checks
const MISSION_DURATION = 480;  // 8-hour shift in game-minutes

export function useGameLoop(seed: number) {
  const rngRef         = useRef<SeededRNG>(new SeededRNG(seed));
  const lastRealRef    = useRef<number>(Date.now());
  const lastPenaltyRef = useRef<number>(0);
  const tickRef        = useRef<() => void>(() => {});

  // Update tick function ref every render (but interval stays stable).
  // No dependency array — intentionally runs after every render so the
  // ref always has the latest closures without recreating the interval.
  useEffect(() => {
    tickRef.current = () => {
      // ── Read ALL state directly from store singletons ──────────
      // Never close over reactive hook values here; always call .getState().
      const {
        speed, paused, gameTime, activeMinigame,
        tickGameTime, navigateTo,
      } = useGameStore.getState();

      const {
        stations, incidents, production,
        updateStations, addIncidents, addVehicles, resolveIncident,
      } = useFactoryStore.getState();

      const {
        economy,
        applyRunningCosts, addVehicleRevenue, applyUnacknowledgedPenalties,
      } = useEconomyStore.getState();

      const { technicians, tickPersonnel } = usePersonnelStore.getState();

      const {
        mission, markScriptedEventFired, updateObjective,
        completeMission, failMission,
      } = useMissionStore.getState();

      // ── Guard: paused / stopped / minigame active ──────────────
      if (paused || speed === 0 || activeMinigame !== null) {
        lastRealRef.current = Date.now();
        return;
      }

      const now         = Date.now();
      const realElapsed = now - lastRealRef.current;
      lastRealRef.current = now;

      const delta = (realElapsed / 1000) * (speed / REAL_SECONDS_PER_GAME_MINUTE);

      // Guard against tab-hidden spikes and zero/negative deltas
      if (delta <= 0 || delta > 60) return;

      const newTime = gameTime + delta;
      tickGameTime(delta);

      // ── Mission time limit ────────────────────────────────────
      if (mission?.status === 'in_progress' && newTime >= MISSION_DURATION) {
        const prodTarget = mission.objectives.find((o) => o.id === 'obj_production')?.target ?? 180;
        const finTarget  = mission.objectives.find((o) => o.id === 'obj_financial')?.target  ?? 400_000;
        const metProd    = production.vehiclesCompleted >= prodTarget;
        const metFin     = economy.balance >= finTarget;
        if (metProd && metFin) {
          const score = useMissionStore.getState().computeScore(
            production.vehiclesCompleted,
            production.currentFPY,
            economy.balance,
            500_000,
            newTime,
            MISSION_DURATION,
          );
          completeMission(score);
          navigateTo('mission_complete');
        } else {
          failMission();
          navigateTo('game_over');
        }
        return;
      }

      // ── Bankruptcy ────────────────────────────────────────────
      if (economy.balance <= 0) {
        navigateTo('game_over');
        return;
      }

      // ── Simulation tick ───────────────────────────────────────
      const scriptedEvents = mission?.scriptedEvents ?? [];
      const { updatedStations, newVehicles, newIncidents, resolvedIncidentIds } = simTick(
        newTime,
        stations,
        incidents,
        scriptedEvents.filter((e) => !e.fired),
        rngRef.current,
        1.0,
        delta,
      );

      updateStations(updatedStations);
      if (newIncidents.length > 0) addIncidents(newIncidents);
      for (const id of resolvedIncidentIds) resolveIncident(id, newTime);

      // ── Vehicles + revenue ─────────────────────────────────────
      if (newVehicles.length > 0) {
        addVehicles(newVehicles);
        for (const v of newVehicles) addVehicleRevenue(v, newTime);
      }

      // ── Objective tracking ─────────────────────────────────────
      // Read vehiclesCompleted AFTER addVehicles has executed to avoid double-count.
      const updatedProduction = useFactoryStore.getState().production;
      const po = mission?.objectives.find((o) => o.id === 'obj_production');
      if (po && po.status !== 'completed') {
        updateObjective('obj_production', updatedProduction.vehiclesCompleted);
      }
      const fo = mission?.objectives.find((o) => o.id === 'obj_financial');
      if (fo && fo.status !== 'completed' && fo.status !== 'failed') {
        updateObjective('obj_financial', economy.balance);
      }

      // ── Running costs ─────────────────────────────────────────
      if (Math.floor(newTime) > Math.floor(gameTime)) {
        applyRunningCosts(Math.floor(newTime), technicians.length);
      }

      // ── Unacknowledged penalties ───────────────────────────────
      if (newTime - lastPenaltyRef.current >= PENALTY_INTERVAL) {
        lastPenaltyRef.current = newTime;
        applyUnacknowledgedPenalties(incidents, newTime);
      }

      // ── Personnel ─────────────────────────────────────────────
      tickPersonnel(newTime);

      // ── Scripted events ───────────────────────────────────────
      for (const ev of scriptedEvents) {
        if (!ev.fired && newTime >= ev.triggerTimeMinutes) {
          markScriptedEventFired(ev.id);
          if (ev.type === 'journal_unlock' && ev.journalEntryId) {
            useGameStore.getState().unlockJournalEntry(ev.journalEntryId);
          }
        }
      }
    };
  }); // No deps — intentional: updates ref each render, interval stays stable

  // Single stable interval — created once, never recreated
  useEffect(() => {
    const id = setInterval(() => tickRef.current(), TICK_INTERVAL_MS);
    return () => clearInterval(id);
  }, []); // Empty deps — stable for the lifetime of the component
}
