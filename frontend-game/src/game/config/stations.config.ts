// ============================================================
// AKIRIS: FACTORY RESCUE — Station Configuration
// Source: configs/automotive_line.yaml from digital-twin project
// All 42 stations with their actual archetypes, zones, and positions
// ============================================================

import type { StationConfig, ArchetypeConfig, StationArchetype } from '../types';

export const ARCHETYPE_CONFIGS: Record<StationArchetype, ArchetypeConfig> = {
  welding: {
    cycle_mu: 48, cycle_sigma: 4.0, capacity: 2,
    sensor_profile: 'full',
    tool: 'spot_welder',
    base_defect: 0.0005,
    env_sensitive: false,
    sensors: ['torque', 'vibration', 'temperature', 'motor_current'],
  },
  fastening: {
    cycle_mu: 30, cycle_sigma: 3.0, capacity: 1,
    sensor_profile: 'full',
    tool: 'nutrunner',
    base_defect: 0.0004,
    env_sensitive: false,
    sensors: ['torque', 'vibration', 'temperature', 'motor_current'],
  },
  alignment: {
    cycle_mu: 33, cycle_sigma: 3.0, capacity: 1,
    sensor_profile: 'mid',
    tool: null,
    base_defect: 0.0003,
    env_sensitive: false,
    sensors: ['temperature'],
  },
  pretreatment: {
    cycle_mu: 44, cycle_sigma: 3.4, capacity: 2,
    sensor_profile: 'mid',
    tool: null,
    base_defect: 0.0003,
    env_sensitive: false,
    sensors: ['temperature'],
  },
  painting: {
    cycle_mu: 52, cycle_sigma: 4.5, capacity: 2,
    sensor_profile: 'full',
    tool: 'bell_atomizer',
    base_defect: 0.0008,
    env_sensitive: true,
    sensors: ['torque', 'vibration', 'temperature', 'motor_current'],
  },
  curing: {
    cycle_mu: 60, cycle_sigma: 2.8, capacity: 2,
    sensor_profile: 'mid',
    tool: null,
    base_defect: 0.0002,
    env_sensitive: true,
    sensors: ['temperature'],
  },
  torque: {
    cycle_mu: 30, cycle_sigma: 2.6, capacity: 1,
    sensor_profile: 'full',
    tool: 'dc_tool',
    base_defect: 0.0008,
    env_sensitive: false,
    sensors: ['torque', 'vibration', 'temperature', 'motor_current'],
  },
  electrical: {
    cycle_mu: 33, cycle_sigma: 3.8, capacity: 1,
    sensor_profile: 'sparse',
    tool: null,
    base_defect: 0.0006,
    env_sensitive: false,
    sensors: [],
  },
  fluid_fill: {
    cycle_mu: 28, cycle_sigma: 2.4, capacity: 1,
    sensor_profile: 'mid',
    tool: null,
    base_defect: 0.0002,
    env_sensitive: false,
    sensors: ['temperature'],
  },
  trim: {
    cycle_mu: 35, cycle_sigma: 4.2, capacity: 1,
    sensor_profile: 'manual',
    tool: null,
    base_defect: 0.0008,
    env_sensitive: false,
    sensors: [],
  },
  inspection: {
    cycle_mu: 25, cycle_sigma: 2.0, capacity: 1,
    sensor_profile: 'sparse',
    tool: null,
    base_defect: 0,
    env_sensitive: false,
    is_inspection: true,
    sensors: [],
  },
  final_test: {
    cycle_mu: 46, cycle_sigma: 3.6, capacity: 2,
    sensor_profile: 'mid',
    tool: null,
    base_defect: 0,
    env_sensitive: false,
    is_inspection: true,
    sensors: ['temperature'],
  },
};

export const STATION_DISPLAY_NAMES: Record<StationArchetype, string> = {
  welding:        'Welding',
  fastening:      'Fastening',
  alignment:      'Alignment',
  pretreatment:   'Pretreatment',
  painting:       'Paint Booth',
  curing:         'Curing Oven',
  torque:         'Torque Station',
  electrical:     'Electrical',
  fluid_fill:     'Fluid Fill',
  trim:           'Trim & Fit',
  inspection:     'Inspection',
  final_test:     'Final Test',
};

export const STATION_CONFIGS: StationConfig[] = [
  // ── BODY ZONE (S01–S12) ──────────────────────────────────
  { id: 'S01', zone: 'body', archetype: 'welding',   name: 'Welding 1',    col: 0,  zoneRow: 0 },
  { id: 'S02', zone: 'body', archetype: 'welding',   name: 'Welding 2',    col: 1,  zoneRow: 0 },
  { id: 'S03', zone: 'body', archetype: 'welding',   name: 'Welding 3',    col: 2,  zoneRow: 0 },
  { id: 'S04', zone: 'body', archetype: 'welding',   name: 'Welding 4',    col: 3,  zoneRow: 0 },
  { id: 'S05', zone: 'body', archetype: 'welding',   name: 'Welding 5',    col: 4,  zoneRow: 0 },
  { id: 'S06', zone: 'body', archetype: 'fastening', name: 'Fastening 1',  col: 5,  zoneRow: 0 },
  { id: 'S07', zone: 'body', archetype: 'fastening', name: 'Fastening 2',  col: 6,  zoneRow: 0 },
  { id: 'S08', zone: 'body', archetype: 'fastening', name: 'Fastening 3',  col: 7,  zoneRow: 0 },
  { id: 'S09', zone: 'body', archetype: 'alignment', name: 'Alignment 1',  col: 8,  zoneRow: 0 },
  { id: 'S10', zone: 'body', archetype: 'alignment', name: 'Alignment 2',  col: 9,  zoneRow: 0 },
  { id: 'S11', zone: 'body', archetype: 'alignment', name: 'Alignment 3',  col: 10, zoneRow: 0 },
  { id: 'S12', zone: 'body', archetype: 'inspection', name: 'Body Inspect', col: 11, zoneRow: 0 },

  // ── PAINT ZONE (S13–S24) ─────────────────────────────────
  { id: 'S13', zone: 'paint', archetype: 'pretreatment', name: 'Pretreat 1',  col: 0,  zoneRow: 1 },
  { id: 'S14', zone: 'paint', archetype: 'pretreatment', name: 'Pretreat 2',  col: 1,  zoneRow: 1 },
  { id: 'S15', zone: 'paint', archetype: 'pretreatment', name: 'Pretreat 3',  col: 2,  zoneRow: 1 },
  { id: 'S16', zone: 'paint', archetype: 'painting',     name: 'Paint Booth 1',col: 3, zoneRow: 1 },
  { id: 'S17', zone: 'paint', archetype: 'painting',     name: 'Paint Booth 2 ★', col: 4, zoneRow: 1,
    overrides: { capacity: 1, cycle_mu: 58 }, isBottleneck: true },
  { id: 'S18', zone: 'paint', archetype: 'painting',     name: 'Paint Booth 3',col: 5, zoneRow: 1 },
  { id: 'S19', zone: 'paint', archetype: 'painting',     name: 'Paint Booth 4',col: 6, zoneRow: 1 },
  { id: 'S20', zone: 'paint', archetype: 'curing',       name: 'Curing 1',    col: 7,  zoneRow: 1 },
  { id: 'S21', zone: 'paint', archetype: 'curing',       name: 'Curing 2',    col: 8,  zoneRow: 1 },
  { id: 'S22', zone: 'paint', archetype: 'curing',       name: 'Curing 3',    col: 9,  zoneRow: 1 },
  { id: 'S23', zone: 'paint', archetype: 'inspection',   name: 'Paint Inspect 1', col: 10, zoneRow: 1 },
  { id: 'S24', zone: 'paint', archetype: 'inspection',   name: 'Paint Inspect 2', col: 11, zoneRow: 1 },

  // ── FINAL ASSEMBLY (S25–S42) ─────────────────────────────
  { id: 'S25', zone: 'final', archetype: 'torque',    name: 'Torque 1',    col: 0,  zoneRow: 2 },
  { id: 'S26', zone: 'final', archetype: 'torque',    name: 'Torque 2 ◆',  col: 1,  zoneRow: 2,
    overrides: { cycle_mu: 38 }, isShadowBottleneck: true },
  { id: 'S27', zone: 'final', archetype: 'torque',    name: 'Torque 3',    col: 2,  zoneRow: 2 },
  { id: 'S28', zone: 'final', archetype: 'torque',    name: 'Torque 4',    col: 3,  zoneRow: 2 },
  { id: 'S29', zone: 'final', archetype: 'torque',    name: 'Torque 5',    col: 4,  zoneRow: 2 },
  { id: 'S30', zone: 'final', archetype: 'electrical', name: 'Electrical 1', col: 5, zoneRow: 2 },
  { id: 'S31', zone: 'final', archetype: 'electrical', name: 'Electrical 2', col: 6, zoneRow: 2 },
  { id: 'S32', zone: 'final', archetype: 'electrical', name: 'Electrical 3', col: 7, zoneRow: 2 },
  { id: 'S33', zone: 'final', archetype: 'electrical', name: 'Electrical 4', col: 8, zoneRow: 2 },
  { id: 'S34', zone: 'final', archetype: 'fluid_fill', name: 'Fluid Fill 1', col: 9, zoneRow: 2 },
  { id: 'S35', zone: 'final', archetype: 'fluid_fill', name: 'Fluid Fill 2', col: 10,zoneRow: 2 },
  { id: 'S36', zone: 'final', archetype: 'trim',       name: 'Trim 1',      col: 11, zoneRow: 2 },
  { id: 'S37', zone: 'final', archetype: 'trim',       name: 'Trim 2',      col: 12, zoneRow: 2 },
  { id: 'S38', zone: 'final', archetype: 'trim',       name: 'Trim 3',      col: 13, zoneRow: 2 },
  { id: 'S39', zone: 'final', archetype: 'trim',       name: 'Trim 4',      col: 14, zoneRow: 2 },
  { id: 'S40', zone: 'final', archetype: 'inspection', name: 'Final Inspect 1', col: 15, zoneRow: 2 },
  { id: 'S41', zone: 'final', archetype: 'inspection', name: 'Final Inspect 2', col: 16, zoneRow: 2 },
  { id: 'S42', zone: 'final', archetype: 'final_test', name: 'Final Test',   col: 17, zoneRow: 2 },
];

export const STATION_MAP = new Map(STATION_CONFIGS.map((s) => [s.id, s]));

export const ZONE_STATIONS: Record<string, StationConfig[]> = {
  body:  STATION_CONFIGS.filter((s) => s.zone === 'body'),
  paint: STATION_CONFIGS.filter((s) => s.zone === 'paint'),
  final: STATION_CONFIGS.filter((s) => s.zone === 'final'),
};

export const ZONE_LABELS: Record<string, { title: string; subtitle: string; color: string }> = {
  body:  { title: 'BODY SHOP',      subtitle: 'S01 – S12', color: '#3B82F6' },
  paint: { title: 'PAINT ZONE',     subtitle: 'S13 – S24', color: '#8B5CF6' },
  final: { title: 'FINAL ASSEMBLY', subtitle: 'S25 – S42', color: '#10B981' },
};
