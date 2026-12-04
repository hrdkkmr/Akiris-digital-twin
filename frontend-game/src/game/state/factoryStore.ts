// ============================================================
// AKIRIS: FACTORY RESCUE — Factory Store (Zustand)
// ============================================================

import { create } from 'zustand';
import type {
  StationState, StationId, Incident, Vehicle,
  ProductionStats, VehicleQuality, UpgradeCategory,
} from '../types';
import { createInitialStationStates } from '../engine/FactorySimulation';
import { SHIFT_TARGET_VEHICLES, VEHICLE_REVENUE } from '../config/game.config';
import type { RepairEffect } from '../engine/RepairEngine';

interface FactoryStore {
  stations: StationState[];
  incidents: Incident[];
  production: ProductionStats;
  selectedStationId: StationId | null;

  initFactory: (seed: number) => void;
  updateStations: (stations: StationState[]) => void;
  updateStation: (id: StationId, partial: Partial<StationState>) => void;
  addIncidents: (incidents: Incident[]) => void;
  acknowledgeIncident: (id: string, gameTime: number) => void;
  resolveIncident: (id: string, gameTime: number) => void;
  startRepair: (stationId: StationId, incidentId: string, techId: string) => void;
  completeRepairWithOutcome: (stationId: StationId, incidentId: string, effect: RepairEffect) => void;
  applyUpgrade: (stationId: StationId, category: UpgradeCategory) => void;
  addVehicles: (vehicles: Vehicle[]) => void;
  selectStation: (id: StationId | null) => void;
  resetShiftProduction: (gameTime: number) => void;
}

function makeInitialProduction(gameTime = 0): ProductionStats {
  return {
    vehiclesCompleted: 0,
    vehiclesByQuality: { A: 0, B: 0, C: 0, defective: 0 },
    currentFPY: 1.0,
    throughputPerHour: 0,
    shiftTarget: SHIFT_TARGET_VEHICLES,
    shiftVehicles: 0,
    shiftStartTime: gameTime,
    recentVehicles: [],
  };
}

export const useFactoryStore = create<FactoryStore>((set) => ({
  stations: [],
  incidents: [],
  production: makeInitialProduction(),
  selectedStationId: null,

  initFactory: (seed) =>
    set({ stations: createInitialStationStates(seed), incidents: [], production: makeInitialProduction() }),

  updateStations: (stations) => set({ stations }),

  updateStation: (id, partial) =>
    set((s) => ({ stations: s.stations.map((st) => (st.id === id ? { ...st, ...partial } : st)) })),

  addIncidents: (newIncidents) =>
    set((s) => ({ incidents: [...s.incidents, ...newIncidents] })),

  acknowledgeIncident: (id, gameTime) =>
    set((s) => ({
      incidents: s.incidents.map((i) =>
        i.id === id ? { ...i, acknowledged: true, acknowledgedAt: gameTime } : i,
      ),
    })),

  resolveIncident: (id, gameTime) =>
    set((s) => ({
      incidents: s.incidents.map((i) =>
        i.id === id ? { ...i, resolved: true, resolvedAt: gameTime } : i,
      ),
      stations: s.stations.map((st) =>
        st.pendingIncidentId === id ? { ...st, pendingIncidentId: null } : st,
      ),
    })),

  startRepair: (stationId, incidentId, techId) =>
    set((s) => ({
      stations: s.stations.map((st) =>
        st.id === stationId
          ? { ...st, status: 'repairing', repairProgress: 0, repairTechId: techId, pendingIncidentId: incidentId }
          : st,
      ),
    })),

  completeRepairWithOutcome: (stationId, incidentId, effect) =>
    set((s) => ({
      stations: s.stations.map((st) => {
        if (st.id !== stationId) return st;
        return {
          ...st,
          status: 'ok' as const,
          health: Math.min(100, st.health + effect.healthRestored),
          anomalyScore: Math.max(0, st.anomalyScore * effect.anomalyMultiplier),
          wear: Math.max(0, st.wear - effect.wearReduction),
          repairProgress: 100,
          repairTechId: null,
          pendingIncidentId: null,
        };
      }),
      incidents: s.incidents.map((i) =>
        i.id === incidentId ? { ...i, resolved: true, resolvedAt: Date.now() } : i,
      ),
    })),

  applyUpgrade: (stationId, category) =>
    set((s) => ({
      stations: s.stations.map((st) => {
        if (st.id !== stationId) return st;
        const cur = st.upgrades[category];
        if (cur >= 3) return st;
        return { ...st, upgrades: { ...st.upgrades, [category]: cur + 1 } };
      }),
    })),

  addVehicles: (newVehicles) =>
    set((s) => {
      const updated = { ...s.production };
      for (const v of newVehicles) {
        updated.vehiclesCompleted += 1;
        updated.shiftVehicles += 1;
        updated.vehiclesByQuality[v.quality as VehicleQuality] =
          (updated.vehiclesByQuality[v.quality as VehicleQuality] ?? 0) + 1;
        updated.recentVehicles = [...updated.recentVehicles.slice(-19), { ...v, revenue: VEHICLE_REVENUE[v.quality] }];
      }
      const total  = updated.vehiclesCompleted;
      const passed = total - updated.vehiclesByQuality.defective;
      updated.currentFPY = total > 0 ? passed / total : 1.0;
      return { production: updated };
    }),

  selectStation: (id) => set({ selectedStationId: id }),

  resetShiftProduction: (gameTime) =>
    set((s) => ({ production: { ...s.production, shiftVehicles: 0, shiftStartTime: gameTime } })),
}));
