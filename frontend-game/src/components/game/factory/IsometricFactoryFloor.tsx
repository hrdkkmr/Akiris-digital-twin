// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Isometric Factory Floor
// Proper 2.5D isometric SVG rendering of all 42 stations.
// No 3D library — pure SVG with isometric coordinate math.
// ============================================================

import React, { useCallback } from 'react';
import { useFactoryStore } from '../../../game/state/factoryStore';
import { useGameStore } from '../../../game/state/gameStore';
import { STATION_CONFIGS } from '../../../game/config/stations.config';
import type { StationId, StationStatus, StationArchetype, StationState } from '../../../game/types';
import type { StationConfig } from '../../../game/types';

// ── Isometric tile dimensions ─────────────────────────────────
const TW = 84;   // top-face width (left-right extent of rhombus)
const TH = 40;   // top-face height (top-bottom extent of rhombus)
const TD = 44;   // box depth (side height going downward)

// ── Status color palette ──────────────────────────────────────
const STATUS_COLORS: Record<StationStatus, {
  top: string; right: string; left: string; stroke: string; glow: string;
}> = {
  ok:        { top: '#0D1E0F', right: '#080E0A', left: '#0A1A0C', stroke: '#22C55E', glow: 'rgba(34,197,94,0.55)' },
  warning:   { top: '#251800', right: '#180E00', left: '#1E1200', stroke: '#F59E0B', glow: 'rgba(245,158,11,0.55)' },
  critical:  { top: '#280606', right: '#180404', left: '#1E0505', stroke: '#EF4444', glow: 'rgba(239,68,68,0.65)' },
  offline:   { top: '#121010', right: '#0A0A0A', left: '#0E0E0E', stroke: '#475569', glow: '' },
  repairing: { top: '#06162A', right: '#040E1A', left: '#051220', stroke: '#3B82F6', glow: 'rgba(59,130,246,0.55)' },
};

// ── Archetype zone colors (subtle top-face tint on border) ───
const ZONE_COLOR: Record<string, string> = {
  body:  '#3B82F6',
  paint: '#8B5CF6',
  final: '#10B981',
};

// ── Screen position for each station ─────────────────────────
// Body zone:  12 stations running diagonally left-to-right (cols 0-11)
// Paint zone: 12 stations in a parallel row below body
// Final zone: 18 stations split into two parallel rows (0-8, 9-17)

function stationPos(config: StationConfig): { sx: number; sy: number } {
  const col = config.col;
  const zone = config.zone;

  if (zone === 'body') {
    return {
      sx: 100 + col * 97,
      sy: 130 + col * 13,
    };
  }

  if (zone === 'paint') {
    return {
      sx: 100 + col * 97,
      sy: 360 + col * 13,
    };
  }

  // final zone — split into two rows of 9
  if (col < 9) {
    return {
      sx: 100 + col * 97,
      sy: 585 + col * 10,
    };
  } else {
    const c = col - 9;
    return {
      sx: 100 + c * 97,
      sy: 695 + c * 10,
    };
  }
}

// ── Isometric face point helpers ──────────────────────────────

function topFacePoints(sx: number, sy: number): string {
  return [
    `${sx},${sy - TH / 2}`,
    `${sx + TW / 2},${sy}`,
    `${sx},${sy + TH / 2}`,
    `${sx - TW / 2},${sy}`,
  ].join(' ');
}

function rightFacePoints(sx: number, sy: number): string {
  return [
    `${sx + TW / 2},${sy}`,
    `${sx},${sy + TH / 2}`,
    `${sx},${sy + TH / 2 + TD}`,
    `${sx + TW / 2},${sy + TD}`,
  ].join(' ');
}

function leftFacePoints(sx: number, sy: number): string {
  return [
    `${sx - TW / 2},${sy}`,
    `${sx},${sy + TH / 2}`,
    `${sx},${sy + TH / 2 + TD}`,
    `${sx - TW / 2},${sy + TD}`,
  ].join(' ');
}

// ── Archetype machine shapes on top face ──────────────────────

function ArchetypeShape({ archetype, sx, sy, color }: {
  archetype: StationArchetype; sx: number; sy: number; color: string;
}) {
  const cx = sx;
  const cy = sy - 2;
  const c = `${color}BB`;

  switch (archetype) {
    case 'welding':
      return (
        <g>
          <line x1={cx - 10} y1={cy - 6} x2={cx + 10} y2={cy + 6} stroke={c} strokeWidth="2" strokeLinecap="round" />
          <line x1={cx + 10} y1={cy - 6} x2={cx - 10} y2={cy + 6} stroke={c} strokeWidth="2" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={3} fill={color} opacity={0.7} />
        </g>
      );
    case 'fastening':
      return (
        <g>
          <circle cx={cx} cy={cy} r={9} fill="none" stroke={c} strokeWidth="1.5" />
          <line x1={cx} y1={cy - 9} x2={cx} y2={cy + 9} stroke={c} strokeWidth="1.5" />
          <line x1={cx - 9} y1={cy} x2={cx + 9} y2={cy} stroke={c} strokeWidth="1.5" />
        </g>
      );
    case 'alignment':
      return (
        <g>
          <circle cx={cx} cy={cy} r={8} fill="none" stroke={c} strokeWidth="1" />
          <circle cx={cx} cy={cy} r={3} fill={color} opacity={0.6} />
          <line x1={cx - 12} y1={cy} x2={cx - 4} y2={cy} stroke={c} strokeWidth="1" />
          <line x1={cx + 4} y1={cy} x2={cx + 12} y2={cy} stroke={c} strokeWidth="1" />
        </g>
      );
    case 'pretreatment':
      return (
        <g>
          <path d={`M ${cx - 10},${cy} Q ${cx - 5},${cy - 7} ${cx},${cy} Q ${cx + 5},${cy + 7} ${cx + 10},${cy}`}
            fill="none" stroke={c} strokeWidth="1.5" />
          <path d={`M ${cx - 10},${cy + 5} Q ${cx - 5},${cy - 2} ${cx},${cy + 5} Q ${cx + 5},${cy + 12} ${cx + 10},${cy + 5}`}
            fill="none" stroke={c} strokeWidth="1" opacity={0.6} />
        </g>
      );
    case 'painting':
      return (
        <g>
          <path d={`M ${cx},${cy - 10} L ${cx - 12},${cy + 6} L ${cx + 12},${cy + 6} Z`}
            fill={color} opacity={0.4} stroke={c} strokeWidth="1" />
          <line x1={cx} y1={cy - 10} x2={cx} y2={cy - 15} stroke={c} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'curing':
      return (
        <g>
          {[-8, -4, 0, 4, 8].map((dx) => (
            <line key={dx} x1={cx + dx} y1={cy + 8} x2={cx + dx} y2={cy - 6} stroke={c} strokeWidth="1.5" strokeLinecap="round" />
          ))}
        </g>
      );
    case 'torque':
      return (
        <g>
          <circle cx={cx} cy={cy} r={9} fill="none" stroke={c} strokeWidth="1.5" />
          <path d={`M ${cx},${cy - 9} A 9,9 0 0,1 ${cx + 9},${cy}`}
            fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'electrical':
      return (
        <g>
          <path d={`M ${cx + 4},${cy - 10} L ${cx - 2},${cy - 1} L ${cx + 4},${cy - 1} L ${cx - 4},${cy + 10}`}
            fill={color} opacity={0.7} stroke={c} strokeWidth="0.5" />
        </g>
      );
    case 'fluid_fill':
      return (
        <g>
          <path d={`M ${cx},${cy - 10} Q ${cx + 10},${cy - 5} ${cx + 8},${cy + 5} Q ${cx + 5},${cy + 10} ${cx},${cy + 8} Q ${cx - 5},${cy + 10} ${cx - 8},${cy + 5} Q ${cx - 10},${cy - 5} ${cx},${cy - 10} Z`}
            fill={color} opacity={0.4} stroke={c} strokeWidth="1.5" />
        </g>
      );
    case 'trim':
      return (
        <g>
          <rect x={cx - 10} y={cy - 7} width={20} height={14} rx={2}
            fill="none" stroke={c} strokeWidth="1.5" />
          <line x1={cx - 6} y1={cy - 3} x2={cx + 6} y2={cy - 3} stroke={c} strokeWidth="1" />
          <line x1={cx - 6} y1={cy + 1} x2={cx + 6} y2={cy + 1} stroke={c} strokeWidth="1" />
        </g>
      );
    case 'inspection':
      return (
        <g>
          <ellipse cx={cx} cy={cy} rx={10} ry={6} fill="none" stroke={c} strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r={3} fill={color} opacity={0.7} />
        </g>
      );
    case 'final_test':
      return (
        <g>
          <path d={`M ${cx - 10},${cy} L ${cx - 4},${cy + 8} L ${cx + 10},${cy - 8}`}
            fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    default:
      return null;
  }
}

// ── Individual isometric station tile ─────────────────────────

interface IsoTileProps {
  station: StationState;
  config: StationConfig;
  isSelected: boolean;
  onSelect: (id: StationId) => void;
}

const IsoTile = React.memo(function IsoTile({ station, config, isSelected, onSelect }: IsoTileProps) {
  const { sx, sy } = stationPos(config);
  const colors = STATUS_COLORS[station.status];
  const hasIncident = station.pendingIncidentId !== null &&
    station.status !== 'ok' && station.status !== 'offline';
  const isOk = station.status === 'ok';
  const isOffline = station.status === 'offline';
  const isRepairing = station.status === 'repairing';

  const topFilter = !isOk && !isOffline
    ? `drop-shadow(0 0 5px ${colors.glow})`
    : undefined;

  const statusDotX = sx + TW / 2 - 10;
  const statusDotY = sy - TH / 4 - 2;

  return (
    <g
      onClick={() => onSelect(config.id)}
      style={{ cursor: 'pointer' }}
    >
      {/* Left face */}
      <polygon
        points={leftFacePoints(sx, sy)}
        fill={colors.left}
        stroke={colors.stroke}
        strokeWidth="0.5"
        strokeOpacity={0.4}
      />

      {/* Right face */}
      <polygon
        points={rightFacePoints(sx, sy)}
        fill={colors.right}
        stroke={colors.stroke}
        strokeWidth="0.5"
        strokeOpacity={0.4}
      />

      {/* Top face */}
      <polygon
        points={topFacePoints(sx, sy)}
        fill={colors.top}
        stroke={colors.stroke}
        strokeWidth={isSelected ? 2.5 : 1.5}
        style={{ filter: topFilter }}
      />

      {/* Selection amber highlight on top face */}
      {isSelected && (
        <polygon
          points={topFacePoints(sx, sy)}
          fill="#E6A020"
          fillOpacity={0.14}
          stroke="#E6A020"
          strokeWidth={2.5}
        />
      )}

      {/* Zone colour accent line on left edge of top */}
      <line
        x1={sx - TW / 2} y1={sy}
        x2={sx} y2={sy - TH / 2}
        stroke={ZONE_COLOR[config.zone]}
        strokeWidth={1.5}
        strokeOpacity={0.5}
      />

      {/* Archetype machine shape on top */}
      {!isOffline && (
        <ArchetypeShape
          archetype={config.archetype}
          sx={sx}
          sy={sy - 4}
          color={colors.stroke}
        />
      )}

      {/* Station ID label */}
      <text
        x={sx}
        y={sy + TH / 2 - 4}
        fill="#B4A882"
        fontSize="7"
        fontFamily="'JetBrains Mono', monospace"
        fontWeight="bold"
        textAnchor="middle"
        letterSpacing="1"
      >
        {config.id}
      </text>

      {/* Health bar along bottom of top face */}
      <line
        x1={sx - TW / 2 + 4} y1={sy + TH / 2 - 1}
        x2={sx + TW / 2 - 4} y2={sy + TH / 2 - 1}
        stroke="#1C1A14"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <line
        x1={sx - TW / 2 + 4} y1={sy + TH / 2 - 1}
        x2={sx - TW / 2 + 4 + (TW - 8) * (station.health / 100)} y2={sy + TH / 2 - 1}
        stroke={station.health > 65 ? '#22C55E' : station.health > 35 ? '#F59E0B' : '#EF4444'}
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.85}
      />

      {/* Status dot top-right of tile */}
      <circle
        cx={statusDotX}
        cy={statusDotY}
        r={4}
        fill={colors.stroke}
        opacity={0.9}
      >
        {(station.status === 'warning' || station.status === 'critical') && (
          <animate attributeName="opacity" values="0.9;0.3;0.9"
            dur={station.status === 'critical' ? '0.7s' : '1.4s'}
            repeatCount="indefinite"
          />
        )}
      </circle>

      {/* Repairing: blue spinner ring on top */}
      {isRepairing && (
        <circle
          cx={sx} cy={sy - 4}
          r={14}
          fill="none"
          stroke="#3B82F6"
          strokeWidth={2}
          strokeDasharray="20 24"
          strokeLinecap="round"
          style={{ animation: 'iso-spin 2s linear infinite', transformOrigin: `${sx}px ${sy - 4}px` }}
        />
      )}

      {/* Offline overlay — X mark */}
      {isOffline && (
        <g opacity={0.5}>
          <line x1={sx - 12} y1={sy - 8} x2={sx + 12} y2={sy + 4}
            stroke="#475569" strokeWidth={2} strokeLinecap="round" />
          <line x1={sx + 12} y1={sy - 8} x2={sx - 12} y2={sy + 4}
            stroke="#475569" strokeWidth={2} strokeLinecap="round" />
        </g>
      )}

      {/* Incident badge */}
      {hasIncident && (
        <g>
          <circle
            cx={sx + TW / 2 - 4} cy={sy - TH / 2 + 4}
            r={7}
            fill="#EF4444"
            stroke="#141008"
            strokeWidth={1.5}
          >
            <animate attributeName="opacity" values="1;0.4;1" dur="0.9s" repeatCount="indefinite" />
          </circle>
          <text
            x={sx + TW / 2 - 4} y={sy - TH / 2 + 8}
            fill="#ffffff"
            fontSize="8"
            fontFamily="monospace"
            fontWeight="bold"
            textAnchor="middle"
          >
            !
          </text>
        </g>
      )}
    </g>
  );
});

// ── Animated car shape on conveyor ────────────────────────────

function ConveyorCar({ x, y, animDuration, animDelay, color = '#2B6CB0' }: {
  x: number; y: number; animDuration: string; animDelay: string; color?: string;
}) {
  return (
    <g style={{ animation: `conveyor-car-move ${animDuration} ${animDelay} linear infinite` }}>
      {/* Car body — simplified top-down parallelogram */}
      <polygon
        points={`${x},${y - 7} ${x + 20},${y - 2} ${x + 20},${y + 7} ${x},${y + 2}`}
        fill={color}
        opacity={0.75}
      />
      {/* Car roof */}
      <polygon
        points={`${x + 3},${y - 5} ${x + 17},${y - 1} ${x + 17},${y + 2} ${x + 3},${y - 2}`}
        fill={color}
        opacity={0.5}
      />
      {/* Wheels */}
      <ellipse cx={x + 4}  cy={y + 4} rx={3} ry={2} fill="#1A1410" opacity={0.8} />
      <ellipse cx={x + 16} cy={y + 4} rx={3} ry={2} fill="#1A1410" opacity={0.8} />
    </g>
  );
}

// ── Zone connector / conveyor belt between zones ───────────────

function ZoneConveyor({ x1, y1, x2, y2, label }: {
  x1: number; y1: number; x2: number; y2: number; label: string;
}) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;

  return (
    <g>
      {/* Main conveyor path */}
      <line x1={x1} y1={y1} x2={x2} y2={y2}
        stroke="#3A3530" strokeWidth={12} strokeLinecap="round" />
      {/* Animated stripe overlay */}
      <line x1={x1} y1={y1} x2={x2} y2={y2}
        stroke="#C8A820" strokeWidth={2} strokeLinecap="round"
        strokeDasharray="20 25" opacity={0.5}
        style={{ animation: 'conveyor-dash 1.2s linear infinite' }}
      />
      {/* Direction arrows */}
      <text x={mx} y={my - 10}
        fill="#C87A18" fontSize={8} fontFamily="monospace"
        textAnchor="middle" letterSpacing={3} opacity={0.7}
      >
        ▶ ▶ ▶
      </text>
      {/* Label */}
      <text x={mx + 60} y={my + 5}
        fill="#6B5F42" fontSize={7} fontFamily="monospace"
        textAnchor="middle" letterSpacing={2}
      >
        {label}
      </text>
    </g>
  );
}

// ── Factory structural elements ───────────────────────────────

function FactoryPillar({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {/* Column base */}
      <rect x={x - 5} y={y - 5} width={10} height={5} fill="#2A2820" stroke="#3D3425" strokeWidth={0.5} />
      {/* Column body */}
      <rect x={x - 4} y={y - 40} width={8} height={40} fill="#222018" stroke="#3D3425" strokeWidth={0.5} />
      {/* Capital */}
      <rect x={x - 7} y={y - 42} width={14} height={4} fill="#2A2820" stroke="#3D3425" strokeWidth={0.5} />
    </g>
  );
}

function OverheadLight({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 20} y={y} width={40} height={4} rx={1} fill="#1C1A14" stroke="#3D3425" strokeWidth={0.5} />
      <rect x={x - 16} y={y + 2} width={32} height={2} fill="#F0E8D0" opacity={0.15} />
      {/* Light cone */}
      <polygon
        points={`${x - 16},${y + 4} ${x + 16},${y + 4} ${x + 28},${y + 40} ${x - 28},${y + 40}`}
        fill="#F0E8D0"
        opacity={0.025}
      />
    </g>
  );
}

function StorageCrate({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {/* Front face */}
      <rect x={x} y={y} width={22} height={16} rx={1} fill="#5A4020" stroke="#3D3425" strokeWidth={0.5} />
      {/* Top face (parallelogram) */}
      <polygon
        points={`${x},${y} ${x + 22},${y} ${x + 28},${y - 8} ${x + 6},${y - 8}`}
        fill="#6A5028" stroke="#3D3425" strokeWidth={0.5}
      />
      {/* Right face */}
      <polygon
        points={`${x + 22},${y} ${x + 22},${y + 16} ${x + 28},${y + 8} ${x + 28},${y - 8}`}
        fill="#4A3818" stroke="#3D3425" strokeWidth={0.5}
      />
      {/* Slat lines on front */}
      <line x1={x} y1={y + 5} x2={x + 22} y2={y + 5} stroke="#4A3018" strokeWidth={0.5} />
      <line x1={x} y1={y + 10} x2={x + 22} y2={y + 10} stroke="#4A3018" strokeWidth={0.5} />
      <line x1={x + 7} y1={y} x2={x + 7} y2={y + 16} stroke="#4A3018" strokeWidth={0.5} />
      <line x1={x + 15} y1={y} x2={x + 15} y2={y + 16} stroke="#4A3018" strokeWidth={0.5} />
    </g>
  );
}

// ── Floor marking (yellow safety stripe) ──────────────────────

function FloorStripe({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <line x1={x1} y1={y1} x2={x2} y2={y2}
      stroke="#C8A820" strokeWidth={3} strokeOpacity={0.4}
      strokeDasharray="12 8"
    />
  );
}

// ── Main exported component ───────────────────────────────────

export function IsometricFactoryFloor() {
  const { stations, selectedStationId, incidents } = useFactoryStore((s) => ({
    stations:          s.stations,
    selectedStationId: s.selectedStationId,
    incidents:         s.incidents,
  }));
  const { setActiveView, openCamera } = useGameStore((s) => ({
    setActiveView: s.setActiveView,
    openCamera:    s.openCamera,
  }));

  const stationMap = new Map(stations.map((s) => [s.id, s]));

  const handleSelect = useCallback((id: StationId) => {
    const current = useFactoryStore.getState().selectedStationId;
    if (current === id) {
      useFactoryStore.getState().selectStation(null);
    } else {
      useFactoryStore.getState().selectStation(id);
      setActiveView('cctv');
      openCamera(id as Parameters<typeof openCamera>[0]);
    }
  }, [setActiveView, openCamera]);

  // Conveyor endpoints — connect end of each zone to start of next
  // Body zone last station (col=11, zone=body):
  const bodyEnd = stationPos({ ...STATION_CONFIGS[11], zone: 'body' });
  const paintStart = stationPos({ ...STATION_CONFIGS[12], zone: 'paint' });
  // Paint zone last station (col=11, zone=paint):
  const paintEnd = stationPos({ ...STATION_CONFIGS[23], zone: 'paint' });
  const finalStart = stationPos({ ...STATION_CONFIGS[24], zone: 'final' });

  // incidents used for future highlight pass
  void incidents;

  return (
    <div className="w-full h-full overflow-auto">
      <svg
        viewBox="0 0 1360 870"
        className="w-full"
        style={{ minWidth: '900px', minHeight: '600px' }}
      >
        <defs>
          {/* Floor concrete grid */}
          <pattern id="iso-concrete" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill="#100E08" />
            <line x1="40" y1="0" x2="40" y2="40" stroke="#161410" strokeWidth="0.5" />
            <line x1="0" y1="40" x2="40" y2="40" stroke="#161410" strokeWidth="0.5" />
          </pattern>

          {/* Conveyor belt striped pattern */}
          <pattern id="conveyor-belt" width="28" height="8" patternUnits="userSpaceOnUse">
            <rect width="28" height="8" fill="#2A2520" />
            <rect x="0" y="0" width="14" height="8" fill="#323028" />
          </pattern>

          {/* Body zone background */}
          <linearGradient id="zone-body-bg" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0E1A28" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#0E1A28" stopOpacity="0.2" />
          </linearGradient>

          {/* Paint zone background */}
          <linearGradient id="zone-paint-bg" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#160E28" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#160E28" stopOpacity="0.2" />
          </linearGradient>

          {/* Final zone background */}
          <linearGradient id="zone-final-bg" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0E2016" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#0E2016" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        <style>{`
          @keyframes iso-spin {
            from { transform: rotate(0deg); }
            to   { transform: rotate(360deg); }
          }
          @keyframes conveyor-dash {
            from { stroke-dashoffset: 45; }
            to   { stroke-dashoffset: 0; }
          }
          @keyframes conveyor-car-move {
            0%   { transform: translateX(0px); }
            100% { transform: translateX(1200px); }
          }
        `}</style>

        {/* ── Full floor ──────────────────────────────────── */}
        <rect width="1360" height="870" fill="url(#iso-concrete)" />

        {/* ── Zone background shading ─────────────────────── */}

        {/* Body zone */}
        <rect x="30" y="68" width="1300" height="175" rx="8"
          fill="url(#zone-body-bg)" />
        <rect x="30" y="68" width="4" height="175" rx="2" fill="#3B82F6" opacity={0.6} />

        {/* Paint zone */}
        <rect x="30" y="300" width="1300" height="175" rx="8"
          fill="url(#zone-paint-bg)" />
        <rect x="30" y="300" width="4" height="175" rx="2" fill="#8B5CF6" opacity={0.6} />

        {/* Final assembly zone */}
        <rect x="30" y="525" width="1300" height="295" rx="8"
          fill="url(#zone-final-bg)" />
        <rect x="30" y="525" width="4" height="295" rx="2" fill="#10B981" opacity={0.6} />

        {/* ── Zone labels ─────────────────────────────────── */}
        <text x="50" y="92" fill="#3B82F6" fontSize="10" fontFamily="'Orbitron', monospace"
          fontWeight="bold" letterSpacing="3" opacity={0.9}>
          BODY SHOP
        </text>
        <text x="50" y="104" fill="#3B82F6" fontSize="7" fontFamily="monospace"
          letterSpacing="2" opacity={0.5}>
          S01 – S12 · WELDING / FASTENING / ALIGNMENT
        </text>

        <text x="50" y="324" fill="#8B5CF6" fontSize="10" fontFamily="'Orbitron', monospace"
          fontWeight="bold" letterSpacing="3" opacity={0.9}>
          PAINT ZONE
        </text>
        <text x="50" y="336" fill="#8B5CF6" fontSize="7" fontFamily="monospace"
          letterSpacing="2" opacity={0.5}>
          S13 – S24 · PRETREAT / PAINT / CURING
        </text>

        <text x="50" y="549" fill="#10B981" fontSize="10" fontFamily="'Orbitron', monospace"
          fontWeight="bold" letterSpacing="3" opacity={0.9}>
          FINAL ASSEMBLY
        </text>
        <text x="50" y="561" fill="#10B981" fontSize="7" fontFamily="monospace"
          letterSpacing="2" opacity={0.5}>
          S25 – S42 · TORQUE / ELECTRICAL / TRIM / QC
        </text>

        {/* ── Floor markings ───────────────────────────────── */}

        {/* Zone boundary safety stripes */}
        <FloorStripe x1={30} y1={255} x2={1330} y2={255} />
        <FloorStripe x1={30} y1={487} x2={1330} y2={487} />
        <FloorStripe x1={30} y1={520} x2={1330} y2={520} />

        {/* ── Factory structural elements ──────────────────── */}

        {/* Ceiling pillars along left side */}
        {[120, 320, 520, 680].map((py) => (
          <FactoryPillar key={py} x={22} y={py} />
        ))}
        {/* Ceiling pillars along right side */}
        {[120, 320, 520, 680].map((py) => (
          <FactoryPillar key={py} x={1338} y={py} />
        ))}

        {/* Overhead lights */}
        {[150, 400, 580, 710].map((py) => (
          <React.Fragment key={py}>
            <OverheadLight x={300} y={py - 50} />
            <OverheadLight x={700} y={py - 50} />
            <OverheadLight x={1100} y={py - 50} />
          </React.Fragment>
        ))}

        {/* Storage crates at zone edges */}
        <StorageCrate x={34} y={110} />
        <StorageCrate x={34} y={132} />
        <StorageCrate x={34} y={350} />
        <StorageCrate x={1278} y={110} />
        <StorageCrate x={1278} y={350} />
        <StorageCrate x={1278} y={590} />

        {/* ── Zone conveyors ───────────────────────────────── */}

        <ZoneConveyor
          x1={bodyEnd.sx + TW / 2}
          y1={bodyEnd.sy + TH / 2 + TD / 2}
          x2={paintStart.sx - TW / 2 + 100}
          y2={paintStart.sy - TH / 2 + 20}
          label="BODY → PAINT"
        />

        <ZoneConveyor
          x1={paintEnd.sx + TW / 2}
          y1={paintEnd.sy + TH / 2 + TD / 2}
          x2={finalStart.sx - TW / 2 + 100}
          y2={finalStart.sy - TH / 2 + 20}
          label="PAINT → ASSEMBLY"
        />

        {/* ── Animated cars on conveyor ─────────────────────── */}

        {/* Cars in body zone (moving left to right) */}
        <ConveyorCar x={-80}  y={160}  animDuration="8s"  animDelay="0s"   color="#2B6CB0" />
        <ConveyorCar x={-80}  y={380}  animDuration="9s"  animDelay="2s"   color="#2B6CB0" />
        <ConveyorCar x={-80}  y={600}  animDuration="10s" animDelay="4s"   color="#2B6CB0" />
        <ConveyorCar x={-80}  y={160}  animDuration="8s"  animDelay="4.5s" color="#C05020" />

        {/* ── Station tiles ────────────────────────────────── */}
        {/* Render back-to-front (larger col index = closer to viewer for body/paint) */}

        {/* Body zone — render columns 11 down to 0 (back to front) */}
        {[...STATION_CONFIGS.filter((c) => c.zone === 'body')]
          .sort((a, b) => b.col - a.col)
          .map((cfg) => {
            const st = stationMap.get(cfg.id);
            if (!st) return null;
            return (
              <IsoTile
                key={cfg.id}
                station={st}
                config={cfg}
                isSelected={selectedStationId === cfg.id}
                onSelect={handleSelect}
              />
            );
          })}

        {/* Paint zone — render columns 11 down to 0 */}
        {[...STATION_CONFIGS.filter((c) => c.zone === 'paint')]
          .sort((a, b) => b.col - a.col)
          .map((cfg) => {
            const st = stationMap.get(cfg.id);
            if (!st) return null;
            return (
              <IsoTile
                key={cfg.id}
                station={st}
                config={cfg}
                isSelected={selectedStationId === cfg.id}
                onSelect={handleSelect}
              />
            );
          })}

        {/* Final zone — render col 17 down to 0 */}
        {[...STATION_CONFIGS.filter((c) => c.zone === 'final')]
          .sort((a, b) => b.col - a.col)
          .map((cfg) => {
            const st = stationMap.get(cfg.id);
            if (!st) return null;
            return (
              <IsoTile
                key={cfg.id}
                station={st}
                config={cfg}
                isSelected={selectedStationId === cfg.id}
                onSelect={handleSelect}
              />
            );
          })}

        {/* ── Legend ───────────────────────────────────────── */}
        <g transform="translate(1200, 32)">
          {(['ok', 'warning', 'critical', 'repairing', 'offline'] as StationStatus[]).map((s, i) => (
            <g key={s} transform={`translate(${i * 30}, 0)`}>
              <circle r={4} cx={0} cy={0} fill={STATUS_COLORS[s].stroke} />
              <text x={0} y={12} fill="#6B5F42" fontSize={6} fontFamily="monospace"
                textAnchor="middle" letterSpacing={0.5}>
                {s.slice(0, 3).toUpperCase()}
              </text>
            </g>
          ))}
        </g>

        {/* ── Station count summary ─────────────────────────── */}
        <text x={1340} y={860} fill="#3D3425" fontSize={7} fontFamily="monospace"
          textAnchor="end" letterSpacing={1}>
          42 STATIONS · AURORA MOTORS LINE A
        </text>
      </svg>
    </div>
  );
}

// ── Mini version for Supervisor Room (compact 42-station grid) ─

interface MiniMapProps {
  stations: StationState[];
  selectedId: string | null;
  onSelect?: (id: StationId) => void;
}

const MINI_TW = 26;
const MINI_TH = 13;
const MINI_TD = 14;

function miniPos(config: StationConfig): { sx: number; sy: number } {
  const col = config.col;
  const zone = config.zone;

  if (zone === 'body') {
    return { sx: 30 + col * 30, sy: 42 + col * 4 };
  }
  if (zone === 'paint') {
    return { sx: 30 + col * 30, sy: 110 + col * 4 };
  }
  if (col < 9) {
    return { sx: 30 + col * 30, sy: 175 + col * 4 };
  } else {
    const c = col - 9;
    return { sx: 30 + c * 30, sy: 210 + c * 4 };
  }
}

export function FactoryMiniMap({ stations, selectedId, onSelect }: MiniMapProps) {
  const stationMap = new Map(stations.map((s) => [s.id, s]));

  return (
    <svg viewBox="0 0 420 250" className="w-full h-full">
      <defs>
        <pattern id="mini-floor" width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill="#0A0E08" />
          <line x1="16" y1="0" x2="16" y2="16" stroke="#101410" strokeWidth="0.3" />
          <line x1="0" y1="16" x2="16" y2="16" stroke="#101410" strokeWidth="0.3" />
        </pattern>
      </defs>

      <rect width="420" height="250" fill="url(#mini-floor)" />

      {/* Zone labels */}
      <text x="10" y="30" fill="#3B82F6" fontSize="6" fontFamily="monospace" letterSpacing="2">BODY S01-S12</text>
      <text x="10" y="98" fill="#8B5CF6" fontSize="6" fontFamily="monospace" letterSpacing="2">PAINT S13-S24</text>
      <text x="10" y="163" fill="#10B981" fontSize="6" fontFamily="monospace" letterSpacing="2">FINAL S25-S42</text>

      {/* Render all 42 stations */}
      {STATION_CONFIGS.map((cfg) => {
        const st = stationMap.get(cfg.id);
        if (!st) return null;
        const { sx, sy } = miniPos(cfg);
        const colors = STATUS_COLORS[st.status];
        const isSel = selectedId === cfg.id;

        const topPts = [
          `${sx},${sy - MINI_TH / 2}`,
          `${sx + MINI_TW / 2},${sy}`,
          `${sx},${sy + MINI_TH / 2}`,
          `${sx - MINI_TW / 2},${sy}`,
        ].join(' ');
        const rPts = [
          `${sx + MINI_TW / 2},${sy}`,
          `${sx},${sy + MINI_TH / 2}`,
          `${sx},${sy + MINI_TH / 2 + MINI_TD}`,
          `${sx + MINI_TW / 2},${sy + MINI_TD}`,
        ].join(' ');
        const lPts = [
          `${sx - MINI_TW / 2},${sy}`,
          `${sx},${sy + MINI_TH / 2}`,
          `${sx},${sy + MINI_TH / 2 + MINI_TD}`,
          `${sx - MINI_TW / 2},${sy + MINI_TD}`,
        ].join(' ');

        return (
          <g
            key={cfg.id}
            onClick={() => onSelect?.(cfg.id)}
            style={{ cursor: onSelect ? 'pointer' : undefined }}
          >
            <polygon points={lPts} fill={colors.left} stroke={colors.stroke} strokeWidth="0.3" strokeOpacity={0.4} />
            <polygon points={rPts} fill={colors.right} stroke={colors.stroke} strokeWidth="0.3" strokeOpacity={0.4} />
            <polygon points={topPts}
              fill={colors.top}
              stroke={colors.stroke}
              strokeWidth={isSel ? 1.5 : 0.8}
            />
            {isSel && (
              <polygon points={topPts} fill="#E6A020" fillOpacity={0.2} stroke="#E6A020" strokeWidth={1.5} />
            )}
            {/* Status dot */}
            <circle
              cx={sx + MINI_TW / 2 - 4}
              cy={sy - MINI_TH / 4}
              r={2.5}
              fill={colors.stroke}
              opacity={0.9}
            >
              {(st.status === 'warning' || st.status === 'critical') && (
                <animate attributeName="opacity" values="0.9;0.2;0.9"
                  dur={st.status === 'critical' ? '0.7s' : '1.4s'}
                  repeatCount="indefinite"
                />
              )}
            </circle>
          </g>
        );
      })}

      {/* Legend */}
      <text x="10" y="244" fill="#3D3425" fontSize="5" fontFamily="monospace" letterSpacing="1">
        ● OK  ● WARN  ● CRIT  ● REPR  ● OFF
      </text>
      {(['ok', 'warning', 'critical', 'repairing', 'offline'] as StationStatus[]).map((s, i) => (
        <circle key={s} cx={12 + i * 42 + (i === 1 ? -4 : i === 2 ? 0 : i === 3 ? 6 : i === 4 ? 14 : 0)} cy={240}
          r={3} fill={STATUS_COLORS[s].stroke} />
      ))}
    </svg>
  );
}
