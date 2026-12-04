import { motion } from 'framer-motion';
import {
  Zap, Wrench, Target, Droplets, Paintbrush2,
  Flame, Settings, CircuitBoard, Scissors,
  Eye, CheckCircle2, AlertTriangle, Gauge,
} from 'lucide-react';
import type { StationState, StationStatus, StationArchetype } from '../../../game/types';
import type { StationConfig } from '../../../game/types';
import { ProgressBar } from '../../ui/ProgressBar';

// ── Archetype icon map ────────────────────────────────────────

function ArchetypeIcon({ archetype, size = 14 }: { archetype: StationArchetype; size?: number }) {
  const props = { size, strokeWidth: 1.5 };
  switch (archetype) {
    case 'welding':       return <Zap {...props} />;
    case 'fastening':     return <Wrench {...props} />;
    case 'alignment':     return <Target {...props} />;
    case 'pretreatment':  return <Droplets {...props} />;
    case 'painting':      return <Paintbrush2 {...props} />;
    case 'curing':        return <Flame {...props} />;
    case 'torque':        return <Settings {...props} />;
    case 'electrical':    return <CircuitBoard {...props} />;
    case 'fluid_fill':    return <Gauge {...props} />;
    case 'trim':          return <Scissors {...props} />;
    case 'inspection':    return <Eye {...props} />;
    case 'final_test':    return <CheckCircle2 {...props} />;
  }
}

// ── Status colors ─────────────────────────────────────────────

const STATUS_BORDER: Record<StationStatus, string> = {
  ok:        'border-status-ok/30',
  warning:   'border-status-warning/60',
  critical:  'border-status-critical/60',
  offline:   'border-game-border/40',
  repairing: 'border-status-repair/60',
};

const STATUS_BG: Record<StationStatus, string> = {
  ok:        'bg-tile-ok',
  warning:   'bg-tile-warning',
  critical:  'bg-tile-critical',
  offline:   'bg-tile-offline',
  repairing: 'bg-tile-repair',
};

const STATUS_ICON_COLOR: Record<StationStatus, string> = {
  ok:        'text-status-ok/70',
  warning:   'text-status-warning',
  critical:  'text-status-critical',
  offline:   'text-text-muted',
  repairing: 'text-status-repair',
};

const STATUS_GLOW: Record<StationStatus, string> = {
  ok:        '',
  warning:   'shadow-glow-warning animate-pulse-warning',
  critical:  'shadow-glow-critical animate-pulse-critical',
  offline:   '',
  repairing: 'shadow-glow-repair animate-pulse-repair',
};

const STATUS_DOT_COLOR: Record<StationStatus, string> = {
  ok:        'bg-status-ok',
  warning:   'bg-status-warning animate-pulse',
  critical:  'bg-status-critical animate-ping',
  offline:   'bg-status-offline',
  repairing: 'bg-status-repair animate-pulse',
};

// ── Component ─────────────────────────────────────────────────

interface Props {
  station: StationState;
  config: StationConfig;
  isSelected: boolean;
  onSelect: () => void;
  compact?: boolean;
}

export function StationTile({ station, config, isSelected, onSelect, compact = false }: Props) {
  const hasIncident = station.pendingIncidentId !== null && station.status !== 'ok' && station.status !== 'offline';

  if (compact) {
    return (
      <CompactTile
        station={station}
        config={config}
        isSelected={isSelected}
        onSelect={onSelect}
        hasIncident={hasIncident}
      />
    );
  }

  return (
    <FullTile
      station={station}
      config={config}
      isSelected={isSelected}
      onSelect={onSelect}
      hasIncident={hasIncident}
    />
  );
}

// ── Full tile (body/paint zones, standard size) ───────────────

function FullTile({ station, config, isSelected, onSelect, hasIncident }: {
  station: StationState;
  config: StationConfig;
  isSelected: boolean;
  onSelect: () => void;
  hasIncident: boolean;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.97 }}
      onClick={onSelect}
      className={`
        relative w-[88px] flex-shrink-0 rounded-lg cursor-pointer select-none
        border transition-all duration-300
        ${STATUS_BG[station.status]}
        ${STATUS_BORDER[station.status]}
        ${STATUS_GLOW[station.status]}
        ${isSelected ? 'ring-2 ring-accent ring-offset-1 ring-offset-game-bg shadow-glow-accent' : ''}
        shadow-tile hover:shadow-tile-hover
      `}
      layout
    >
      {/* 3D box effect — right/bottom darker edges */}
      <div className="absolute inset-0 rounded-lg pointer-events-none"
        style={{
          boxShadow: 'inset -2px -3px 0 rgba(0,0,0,0.4), inset 2px 2px 0 rgba(255,255,255,0.03)',
        }}
      />

      {/* Top — icon + status dot */}
      <div className="flex items-start justify-between px-2 pt-2 pb-1">
        <span className={STATUS_ICON_COLOR[station.status]}>
          <ArchetypeIcon archetype={config.archetype} size={15} />
        </span>
        <StatusDot status={station.status} />
      </div>

      {/* Station ID */}
      <div className="px-2 pb-0.5">
        <div className="text-[10px] font-mono font-bold text-text-muted tracking-wider leading-none">{config.id}</div>
      </div>

      {/* Health bar */}
      <div className="px-2 pb-2">
        <ProgressBar value={station.health} variant="health" size="xs" />
      </div>

      {/* Repair progress overlay */}
      {station.status === 'repairing' && (
        <div className="absolute inset-0 rounded-lg overflow-hidden pointer-events-none">
          <div
            className="absolute bottom-0 left-0 h-0.5 bg-status-repair transition-[width] duration-500"
            style={{ width: `${station.repairProgress}%` }}
          />
        </div>
      )}

      {/* Alert badge */}
      {hasIncident && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1.5 -right-1.5 size-4 rounded-full bg-status-critical border border-game-bg flex items-center justify-center"
        >
          <AlertTriangle size={8} className="text-white" strokeWidth={2.5} />
        </motion.div>
      )}

      {/* Offline overlay */}
      {station.status === 'offline' && (
        <div className="absolute inset-0 rounded-lg bg-game-bg/60 flex items-center justify-center">
          <span className="text-[8px] font-mono text-status-offline tracking-widest">OFFLINE</span>
        </div>
      )}
    </motion.div>
  );
}

// ── Compact tile (final zone, more stations) ──────────────────

function CompactTile({ station, config, isSelected, onSelect, hasIncident }: {
  station: StationState;
  config: StationConfig;
  isSelected: boolean;
  onSelect: () => void;
  hasIncident: boolean;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onSelect}
      className={`
        relative w-[64px] flex-shrink-0 rounded cursor-pointer select-none
        border transition-all duration-300
        ${STATUS_BG[station.status]}
        ${STATUS_BORDER[station.status]}
        ${STATUS_GLOW[station.status]}
        ${isSelected ? 'ring-2 ring-accent ring-offset-1 ring-offset-game-bg' : ''}
        shadow-tile
      `}
    >
      <div className="flex items-center justify-between px-1.5 pt-1.5">
        <span className={`${STATUS_ICON_COLOR[station.status]}`}>
          <ArchetypeIcon archetype={config.archetype} size={11} />
        </span>
        <StatusDot status={station.status} size="xs" />
      </div>
      <div className="px-1.5 pb-1.5 mt-0.5">
        <div className="text-[9px] font-mono font-bold text-text-muted leading-none">{config.id}</div>
        <ProgressBar value={station.health} variant="health" size="xs" className="mt-1" />
      </div>

      {hasIncident && (
        <div className="absolute -top-1 -right-1 size-3.5 rounded-full bg-status-critical flex items-center justify-center">
          <AlertTriangle size={6} className="text-white" strokeWidth={3} />
        </div>
      )}
    </motion.div>
  );
}

// ── Status dot ────────────────────────────────────────────────

function StatusDot({ status, size = 'sm' }: { status: StationStatus; size?: 'xs' | 'sm' }) {
  const sz = size === 'xs' ? 'size-1.5' : 'size-2';
  return <span className={`${sz} rounded-full ${STATUS_DOT_COLOR[status]}`} />;
}
