// ============================================================
// AKIRIS: FACTORY RESCUE — Mission 1: The Silent Conveyor
// First playable mission. Tutorial-guided.
// ============================================================

import type { MissionConfig } from '../types';

export const MISSION_1: MissionConfig = {
  id: 'mission1',
  title: 'The Silent Conveyor',
  subtitle: 'DAY 01 — 06:00',
  description:
    'First day on the job. The factory is running — but it\'s running below target. ' +
    'No alarms have triggered, but something is wrong. ' +
    'Find the fault, fix it, and meet your shift production target.',
  seed: 42,
  startingCapital: 500_000,
  startingTechs: [
    { type: 'mechanical', name: 'Alex Chen' },
    { type: 'electrical', name: 'Jordan Park' },
    { type: 'general',    name: 'Sam Rivera' },
  ],
  difficulty: {
    incidentFrequencyMinutes: 240,
    maxSimultaneousIncidents: 1,
    repairCostMultiplier: 1.0,
    wearRateMultiplier: 0.8,
    productionTargetSlack: 20,
  },
  durationMinutes: 480,  // 8-hour shift
  objectives: [
    {
      id: 'obj_inspect',
      type: 'investigate',
      title: 'Inspect the Anomaly',
      description: 'Station S07 is reporting subtle deviations. Inspect it.',
      target: 1,
      unit: 'inspection',
      timeLimitMinutes: null,
      failureThreshold: null,
      hidden: false,
    },
    {
      id: 'obj_repair',
      type: 'repair',
      title: 'Repair the Fault',
      description: 'Assign a technician and restore Station S07 to operation.',
      target: 1,
      unit: 'repair',
      timeLimitMinutes: 60,
      failureThreshold: null,
      hidden: false,
    },
    {
      id: 'obj_production',
      type: 'production',
      title: 'Meet Shift Target',
      description: 'Complete at least 180 vehicles before end of shift.',
      target: 180,
      unit: 'vehicles',
      timeLimitMinutes: 480,
      failureThreshold: null,
      hidden: false,
    },
    {
      id: 'obj_financial',
      type: 'financial',
      title: 'Maintain Positive Balance',
      description: 'End the shift with at least $400,000 remaining.',
      target: 400_000,
      unit: '$',
      timeLimitMinutes: null,
      failureThreshold: 0,
      hidden: false,
    },
  ],
  scriptedEvents: [
    {
      id: 'evt_s07_fault',
      triggerTimeMinutes: 20,
      type: 'station_incident',
      stationId: 'S07',
      incidentType: 'conveyor_misalignment',
      severity: 'major',
    },
    {
      id: 'evt_tutorial_inspect',
      triggerTimeMinutes: 20,
      type: 'tutorial_prompt',
      promptText: 'Station S07 is now showing an anomaly. Click on it to inspect.',
    },
    {
      id: 'evt_journal_conveyor',
      triggerTimeMinutes: 25,
      type: 'journal_unlock',
      journalEntryId: 'conveyor_manual',
    },
  ],
  successMessage: 'Excellent work, Manager. The line is running smoothly and you\'ve met your first production target.',
  failureMessage: 'The shift ended without meeting objectives. Review the incident log and try again.',
};

export const ALL_MISSIONS: MissionConfig[] = [MISSION_1];
