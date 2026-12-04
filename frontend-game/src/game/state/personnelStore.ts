// ============================================================
// AKIRIS: FACTORY RESCUE — Personnel Store (Zustand)
// ============================================================

import { create } from 'zustand';
import type { Technician, TechnicianType, StationId } from '../types';
import { TECHNICIAN_CONFIGS } from '../config/game.config';
import { generateId } from '../utils/formatters';

const TECH_NAMES = [
  'Alex Chen', 'Jordan Park', 'Sam Rivera', 'Morgan Lee',
  'Casey Quinn', 'Riley Okafor', 'Drew Martinez', 'Blake Thompson',
];

let _nameIdx = 0;
function nextTechName(): string {
  return TECH_NAMES[_nameIdx++ % TECH_NAMES.length];
}

export function createTechnician(type: TechnicianType, name?: string): Technician {
  const cfg = TECHNICIAN_CONFIGS[type];
  return {
    id: generateId(),
    name: name ?? nextTechName(),
    type,
    state: 'available',
    assignedStationId: null,
    assignedIncidentId: null,
    repairCompleteAt: null,
    travelCompleteAt: null,
    fatigueLevel: 0,
    repairsThisShift: 0,
    salaryPerHour: cfg.salaryPerHour,
    hireCost: cfg.hireCost,
    repairSpeedBonus: cfg.repairSpeedBonus,
    repairCostBonus: cfg.repairCostBonus,
  };
}

interface PersonnelStore {
  technicians: Technician[];

  // Actions
  initTechnicians: (configs: Array<{ type: TechnicianType; name: string }>) => void;
  hireTechnician: (type: TechnicianType) => Technician;
  assignTechnician: (techId: string, stationId: StationId, incidentId: string, gameTime: number, durationMinutes: number) => void;
  completeTechRepair: (techId: string) => void;
  updateTechState: (techId: string, partial: Partial<Technician>) => void;
  tickPersonnel: (gameMinutes: number) => string[];  // returns completed techIds
  resetShiftFatigue: () => void;
}

export const usePersonnelStore = create<PersonnelStore>((set) => ({
  technicians: [],

  initTechnicians: (configs) =>
    set({ technicians: configs.map((c) => createTechnician(c.type, c.name)) }),

  hireTechnician: (type) => {
    const tech = createTechnician(type);
    set((s) => ({ technicians: [...s.technicians, tech] }));
    return tech;
  },

  assignTechnician: (techId, stationId, incidentId, gameTime, durationMinutes) =>
    set((s) => ({
      technicians: s.technicians.map((t) => {
        if (t.id !== techId) return t;
        const cfg = TECHNICIAN_CONFIGS[t.type];
        const speedBonus = cfg.repairSpeedBonus;
        const effectiveDuration = durationMinutes * (1 - speedBonus);
        return {
          ...t,
          state: 'traveling' as const,
          assignedStationId: stationId,
          assignedIncidentId: incidentId,
          travelCompleteAt: gameTime + 2,          // 2 min travel
          repairCompleteAt: gameTime + 2 + effectiveDuration,
          repairsThisShift: t.repairsThisShift,
        };
      }),
    })),

  completeTechRepair: (techId) =>
    set((s) => ({
      technicians: s.technicians.map((t) =>
        t.id === techId
          ? {
              ...t,
              state: 'available' as const,
              assignedStationId: null,
              assignedIncidentId: null,
              repairCompleteAt: null,
              travelCompleteAt: null,
              repairsThisShift: t.repairsThisShift + 1,
              fatigueLevel: Math.min(100, t.fatigueLevel + 20),
            }
          : t,
      ),
    })),

  updateTechState: (techId, partial) =>
    set((s) => ({
      technicians: s.technicians.map((t) => (t.id === techId ? { ...t, ...partial } : t)),
    })),

  tickPersonnel: (gameMinutes) => {
    const completed: string[] = [];
    set((s) => {
      const updated = s.technicians.map((t) => {
        if (t.state === 'traveling' && t.travelCompleteAt !== null && gameMinutes >= t.travelCompleteAt) {
          return { ...t, state: 'repairing' as const };
        }
        if (t.state === 'repairing' && t.repairCompleteAt !== null && gameMinutes >= t.repairCompleteAt) {
          completed.push(t.id);
          return {
            ...t,
            state: 'available' as const,
            assignedStationId: null,
            assignedIncidentId: null,
            repairCompleteAt: null,
            travelCompleteAt: null,
            repairsThisShift: t.repairsThisShift + 1,
            fatigueLevel: Math.min(100, t.fatigueLevel + 20),
          };
        }
        return t;
      });
      return { technicians: updated };
    });
    return completed;
  },

  resetShiftFatigue: () =>
    set((s) => ({
      technicians: s.technicians.map((t) => ({
        ...t,
        repairsThisShift: 0,
        fatigueLevel: Math.max(0, t.fatigueLevel - 50),
      })),
    })),
}));

// Selector helpers
export const getAvailableTechs = (techs: Technician[]): Technician[] =>
  techs.filter((t) => t.state === 'available');
