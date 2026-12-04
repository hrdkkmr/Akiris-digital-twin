// ============================================================
// AKIRIS: FACTORY RESCUE — Economy Engine
// Pure deterministic financial logic. No React, no side effects.
// ============================================================

import {
  VEHICLE_REVENUE,
  HOURLY_COSTS,
  REPAIR_COSTS,
  PENALTIES,
  BONUSES,
  BANKRUPTCY,
  TECHNICIAN_CONFIGS,
} from '../config/game.config';
import type {
  EconomyState, Transaction, TransactionType,
  Vehicle, Incident, Technician, MissionObjective,
} from '../types';

function txId(): string {
  return `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function makeTx(
  type: TransactionType,
  amount: number,
  description: string,
  gameTime: number,
): Transaction {
  return { id: txId(), type, amount, description, gameTime, timestamp: Date.now() };
}

export class EconomyEngine {
  static initialState(startingCapital: number): EconomyState {
    return {
      balance: startingCapital,
      revenue: 0,
      expenses: 0,
      transactions: [],
      lastCostTick: 0,
      bankruptcyWarning: false,
      bankruptcyCritical: false,
    };
  }

  /** Apply running costs for elapsed in-game minutes since last tick. */
  static applyRunningCosts(
    state: EconomyState,
    currentGameMinutes: number,
    technicianCount: number,
  ): EconomyState {
    const elapsedMinutes = currentGameMinutes - state.lastCostTick;
    if (elapsedMinutes <= 0) return state;

    const hourFraction = elapsedMinutes / 60;
    let total = 0;
    const txs: Transaction[] = [];

    const overhead = HOURLY_COSTS.overheads * hourFraction;
    total += overhead;
    txs.push(makeTx('running_cost', -overhead, 'Facility overheads', currentGameMinutes));

    const depreciation = HOURLY_COSTS.machineDepreciation * hourFraction;
    total += depreciation;
    txs.push(makeTx('running_cost', -depreciation, 'Machine depreciation', currentGameMinutes));

    const energy = HOURLY_COSTS.energy_base * hourFraction;
    total += energy;
    txs.push(makeTx('running_cost', -energy, 'Energy consumption', currentGameMinutes));

    const salary = technicianCount * HOURLY_COSTS.overheads * 0.3125 * hourFraction; // ~$2,500/hr per tech
    if (salary > 0) {
      total += salary;
      txs.push(makeTx('salary', -salary, `Technician salaries (${technicianCount})`, currentGameMinutes));
    }

    const newBalance = state.balance - total;
    return {
      ...state,
      balance: newBalance,
      expenses: state.expenses + total,
      transactions: [...state.transactions.slice(-500), ...txs],
      lastCostTick: currentGameMinutes,
      bankruptcyWarning: newBalance < BANKRUPTCY.warning_threshold,
      bankruptcyCritical: newBalance < BANKRUPTCY.critical_threshold,
    };
  }

  /** Credit vehicle revenue. Returns updated state and the revenue amount. */
  static addVehicleRevenue(
    state: EconomyState,
    vehicle: Vehicle,
    gameTime: number,
  ): { state: EconomyState; revenueAmount: number } {
    const base = VEHICLE_REVENUE[vehicle.quality];
    const revenueAmount = base;
    if (revenueAmount === 0) return { state, revenueAmount: 0 };

    const description =
      base > 0
        ? `${vehicle.variant} ${vehicle.quality}-grade vehicle`
        : `Scrapped vehicle (${vehicle.variant})`;

    const tx = makeTx('vehicle_revenue', revenueAmount, description, gameTime);
    const newState: EconomyState = {
      ...state,
      balance: state.balance + revenueAmount,
      revenue: revenueAmount > 0 ? state.revenue + revenueAmount : state.revenue,
      expenses: revenueAmount < 0 ? state.expenses + Math.abs(revenueAmount) : state.expenses,
      transactions: [...state.transactions.slice(-500), tx],
      bankruptcyWarning: (state.balance + revenueAmount) < BANKRUPTCY.warning_threshold,
      bankruptcyCritical: (state.balance + revenueAmount) < BANKRUPTCY.critical_threshold,
    };
    return { state: newState, revenueAmount };
  }

  /** Deduct repair costs. Returns updated state. */
  static deductRepairCost(
    state: EconomyState,
    incident: Incident,
    _technicianId: string,
    techType: string,
    gameTime: number,
    isEmergency = false,
  ): EconomyState {
    const techCfg = TECHNICIAN_CONFIGS[techType as keyof typeof TECHNICIAN_CONFIGS];
    const costBonus = techCfg?.repairCostBonus ?? 0;
    const baseCost = isEmergency ? REPAIR_COSTS.emergency : incident.repairCost;
    const finalCost = baseCost * (1 - costBonus);

    const tx = makeTx(
      isEmergency ? 'emergency_repair' : 'repair_cost',
      -finalCost,
      `Repair: ${incident.title} (${incident.stationId})`,
      gameTime,
    );
    return {
      ...state,
      balance: state.balance - finalCost,
      expenses: state.expenses + finalCost,
      transactions: [...state.transactions.slice(-500), tx],
      bankruptcyWarning: (state.balance - finalCost) < BANKRUPTCY.warning_threshold,
      bankruptcyCritical: (state.balance - finalCost) < BANKRUPTCY.critical_threshold,
    };
  }

  /** Deduct upgrade cost. */
  static deductUpgradeCost(
    state: EconomyState,
    cost: number,
    description: string,
    gameTime: number,
  ): EconomyState {
    const tx = makeTx('upgrade_cost', -cost, description, gameTime);
    return {
      ...state,
      balance: state.balance - cost,
      expenses: state.expenses + cost,
      transactions: [...state.transactions.slice(-500), tx],
      bankruptcyWarning: (state.balance - cost) < BANKRUPTCY.warning_threshold,
      bankruptcyCritical: (state.balance - cost) < BANKRUPTCY.critical_threshold,
    };
  }

  /** Deduct hire cost and add to running expenses. */
  static deductHireCost(
    state: EconomyState,
    tech: Technician,
    gameTime: number,
  ): EconomyState {
    const tx = makeTx('hire_cost', -tech.hireCost, `Hired: ${tech.name} (${tech.type})`, gameTime);
    return {
      ...state,
      balance: state.balance - tech.hireCost,
      expenses: state.expenses + tech.hireCost,
      transactions: [...state.transactions.slice(-500), tx],
      bankruptcyWarning: (state.balance - tech.hireCost) < BANKRUPTCY.warning_threshold,
      bankruptcyCritical: (state.balance - tech.hireCost) < BANKRUPTCY.critical_threshold,
    };
  }

  /** Apply a financial penalty. */
  static applyPenalty(
    state: EconomyState,
    amount: number,
    reason: string,
    gameTime: number,
  ): EconomyState {
    const tx = makeTx('penalty', -amount, `Penalty: ${reason}`, gameTime);
    return {
      ...state,
      balance: state.balance - amount,
      expenses: state.expenses + amount,
      transactions: [...state.transactions.slice(-500), tx],
      bankruptcyWarning: (state.balance - amount) < BANKRUPTCY.warning_threshold,
      bankruptcyCritical: (state.balance - amount) < BANKRUPTCY.critical_threshold,
    };
  }

  /** Apply a one-time bonus. */
  static applyBonus(
    state: EconomyState,
    amount: number,
    reason: string,
    gameTime: number,
  ): EconomyState {
    const tx = makeTx('bonus', amount, `Bonus: ${reason}`, gameTime);
    return {
      ...state,
      balance: state.balance + amount,
      revenue: state.revenue + amount,
      transactions: [...state.transactions.slice(-500), tx],
    };
  }

  /** Check shift target, apply bonuses/penalties. */
  static evaluateShiftTarget(
    state: EconomyState,
    vehiclesCompleted: number,
    shiftTarget: number,
    gameTime: number,
  ): EconomyState {
    const ratio = vehiclesCompleted / shiftTarget;
    let updated = { ...state };

    if (ratio >= 1.1) {
      const bonusAmount = vehiclesCompleted * VEHICLE_REVENUE['A'] * BONUSES.shift_target_exceeded;
      updated = EconomyEngine.applyBonus(updated, bonusAmount, 'Exceeded shift target by 10%+', gameTime);
    } else if (ratio >= 1.0) {
      const bonusAmount = vehiclesCompleted * VEHICLE_REVENUE['A'] * BONUSES.shift_target_met_pct;
      updated = EconomyEngine.applyBonus(updated, bonusAmount, 'Shift target met', gameTime);
    } else if (ratio < 0.75) {
      updated = EconomyEngine.applyPenalty(
        updated, PENALTIES.missed_target_25pct, 'Missed shift target by >25%', gameTime,
      );
    } else if (ratio < 0.9) {
      updated = EconomyEngine.applyPenalty(
        updated, PENALTIES.missed_target_10pct, 'Missed shift target by >10%', gameTime,
      );
    }
    return updated;
  }

  /** Apply unacknowledged incident penalties. */
  static applyUnacknowledgedPenalties(
    state: EconomyState,
    incidents: Incident[],
    currentGameMinutes: number,
  ): EconomyState {
    let updated = { ...state };
    for (const incident of incidents) {
      if (!incident.acknowledged && !incident.resolved && incident.severity === 'critical') {
        const elapsedHours = (currentGameMinutes - incident.detectedAt) / 60;
        if (elapsedHours >= 0.5 && Math.floor(elapsedHours * 2) > Math.floor((elapsedHours - 1 / 60) * 2)) {
          updated = EconomyEngine.applyPenalty(
            updated,
            incident.penaltyPerUnacknowledgedHour / 2,
            `Unacknowledged critical incident: ${incident.stationId}`,
            currentGameMinutes,
          );
        }
      }
    }
    return updated;
  }

  /** Evaluate shift production bonuses for objectives. */
  static evaluateObjectiveBonuses(
    state: EconomyState,
    objectives: MissionObjective[],
    gameTime: number,
  ): EconomyState {
    let updated = { ...state };
    const completedProductionObj = objectives.find(
      (o) => o.type === 'production' && o.status === 'completed',
    );
    if (completedProductionObj && state.revenue > 0) {
      updated = EconomyEngine.applyBonus(updated, 50_000, 'Production objective complete', gameTime);
    }
    return updated;
  }

  /** Net burn rate in $/hour (positive = spending more than earning). */
  static getBurnRate(state: EconomyState, windowMinutes = 30): number {
    const cutoff = Date.now() - windowMinutes * 60 * 1000;
    const recent = state.transactions.filter((t) => t.timestamp >= cutoff);
    const netChange = recent.reduce((sum, t) => sum + t.amount, 0);
    return -(netChange / (windowMinutes / 60));
  }

  /** Is the game financially over? */
  static isBankrupt(state: EconomyState): boolean {
    return state.balance <= 0;
  }
}
