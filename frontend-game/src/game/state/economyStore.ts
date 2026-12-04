// ============================================================
// AKIRIS: FACTORY RESCUE — Economy Store (Zustand)
// ============================================================

import { create } from 'zustand';
import type { EconomyState, Vehicle, Incident, Technician, MissionObjective } from '../types';
import { EconomyEngine } from '../engine/EconomyEngine';

interface EconomyStore {
  economy: EconomyState;

  // Actions
  initEconomy: (startingCapital: number) => void;
  applyRunningCosts: (gameMinutes: number, techCount: number) => void;
  addVehicleRevenue: (vehicle: Vehicle, gameTime: number) => number;
  deductRepairCost: (incident: Incident, techId: string, techType: string, gameTime: number, emergency?: boolean) => void;
  deductUpgradeCost: (cost: number, description: string, gameTime: number) => void;
  deductHireCost: (tech: Technician, gameTime: number) => void;
  applyPenalty: (amount: number, reason: string, gameTime: number) => void;
  applyBonus: (amount: number, reason: string, gameTime: number) => void;
  evaluateShiftTarget: (vehiclesCompleted: number, shiftTarget: number, gameTime: number) => void;
  applyUnacknowledgedPenalties: (incidents: Incident[], gameTime: number) => void;
  evaluateObjectiveBonuses: (objectives: MissionObjective[], gameTime: number) => void;
  isBankrupt: () => boolean;
  getBurnRate: () => number;
}

export const useEconomyStore = create<EconomyStore>((set, get) => ({
  economy: EconomyEngine.initialState(0),

  initEconomy: (startingCapital) =>
    set({ economy: EconomyEngine.initialState(startingCapital) }),

  applyRunningCosts: (gameMinutes, techCount) =>
    set((s) => ({
      economy: EconomyEngine.applyRunningCosts(s.economy, gameMinutes, techCount),
    })),

  addVehicleRevenue: (vehicle, gameTime) => {
    let revenue = 0;
    set((s) => {
      const result = EconomyEngine.addVehicleRevenue(s.economy, vehicle, gameTime);
      revenue = result.revenueAmount;
      return { economy: result.state };
    });
    return revenue;
  },

  deductRepairCost: (incident, techId, techType, gameTime, emergency = false) =>
    set((s) => ({
      economy: EconomyEngine.deductRepairCost(s.economy, incident, techId, techType, gameTime, emergency),
    })),

  deductUpgradeCost: (cost, description, gameTime) =>
    set((s) => ({
      economy: EconomyEngine.deductUpgradeCost(s.economy, cost, description, gameTime),
    })),

  deductHireCost: (tech, gameTime) =>
    set((s) => ({
      economy: EconomyEngine.deductHireCost(s.economy, tech, gameTime),
    })),

  applyPenalty: (amount, reason, gameTime) =>
    set((s) => ({
      economy: EconomyEngine.applyPenalty(s.economy, amount, reason, gameTime),
    })),

  applyBonus: (amount, reason, gameTime) =>
    set((s) => ({
      economy: EconomyEngine.applyBonus(s.economy, amount, reason, gameTime),
    })),

  evaluateShiftTarget: (vehiclesCompleted, shiftTarget, gameTime) =>
    set((s) => ({
      economy: EconomyEngine.evaluateShiftTarget(s.economy, vehiclesCompleted, shiftTarget, gameTime),
    })),

  applyUnacknowledgedPenalties: (incidents, gameTime) =>
    set((s) => ({
      economy: EconomyEngine.applyUnacknowledgedPenalties(s.economy, incidents, gameTime),
    })),

  evaluateObjectiveBonuses: (objectives, gameTime) =>
    set((s) => ({
      economy: EconomyEngine.evaluateObjectiveBonuses(s.economy, objectives, gameTime),
    })),

  isBankrupt: () => EconomyEngine.isBankrupt(get().economy),
  getBurnRate: () => EconomyEngine.getBurnRate(get().economy),
}));
