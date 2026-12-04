// ============================================================
// AKIRIS: FACTORY RESCUE — Station Camera (CCTV Overlay)
// ============================================================

import { useGameStore } from '../../../game/state/gameStore';
import { useFactoryStore } from '../../../game/state/factoryStore';
import { STATION_MAP } from '../../../game/config/stations.config';
import type { StationArchetype } from '../../../game/types';

// ── Car silhouette ────────────────────────────────────────────
// Top-down stylized car: rounded body rect + 4 wheel circles

function CarSilhouette({ className = '' }: { className?: string }) {
  return (
    <g className={className}>
      {/* Body */}
      <rect x="40" y="30" width="160" height="90" rx="18" ry="18"
        fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.8" />
      {/* Cabin roof */}
      <rect x="70" y="40" width="100" height="70" rx="10" ry="10"
        fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.4" />
      {/* Windshield line */}
      <line x1="72" y1="58" x2="168" y2="58" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      {/* Rear window line */}
      <line x1="72" y1="92" x2="168" y2="92" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      {/* Wheels */}
      <circle cx="68"  cy="30"  r="11" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.6" />
      <circle cx="172" cy="30"  r="11" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.6" />
      <circle cx="68"  cy="120" r="11" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.6" />
      <circle cx="172" cy="120" r="11" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.6" />
    </g>
  );
}

// ── Body zone animation (welding/fastening/alignment) ─────────

function BodyZoneAnimation() {
  const sparkPoints = [
    { cx: 68,  cy: 30  },
    { cx: 172, cy: 30  },
    { cx: 68,  cy: 120 },
    { cx: 172, cy: 120 },
    { cx: 40,  cy: 75  },
    { cx: 200, cy: 75  },
  ];

  return (
    <svg viewBox="0 0 240 150" className="w-full h-full" style={{ color: '#3B82F6' }}>
      <CarSilhouette />
      {sparkPoints.map((pt, i) => (
        <circle
          key={i}
          cx={pt.cx}
          cy={pt.cy}
          r="5"
          fill="#3B82F6"
          style={{
            animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
            transformOrigin: `${pt.cx}px ${pt.cy}px`,
          }}
        />
      ))}
      {/* Weld spark lines */}
      {sparkPoints.map((pt, i) => (
        <g key={`spark-${i}`}
          style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }}>
          <line x1={pt.cx - 6} y1={pt.cy - 6} x2={pt.cx + 6} y2={pt.cy + 6}
            stroke="#93C5FD" strokeWidth="1.5" opacity="0.9" />
          <line x1={pt.cx + 6} y1={pt.cy - 6} x2={pt.cx - 6} y2={pt.cy + 6}
            stroke="#93C5FD" strokeWidth="1.5" opacity="0.9" />
        </g>
      ))}
    </svg>
  );
}

// ── Paint zone animation (pretreatment/painting/curing) ───────

function PaintZoneAnimation() {
  const sprayGuns = [
    { x: 10,  y: 15,  tx: 55,  ty: 55  },
    { x: 230, y: 15,  tx: 185, ty: 55  },
    { x: 10,  y: 135, tx: 55,  ty: 95  },
    { x: 230, y: 135, tx: 185, ty: 95  },
  ];

  return (
    <svg viewBox="0 0 240 150" className="w-full h-full" style={{ color: '#8B5CF6' }}>
      <CarSilhouette />
      {sprayGuns.map((g, i) => (
        <g key={i} style={{ animation: `pulse 1.8s ease-in-out ${i * 0.45}s infinite` }}>
          {/* Spray arc */}
          <line x1={g.x} y1={g.y} x2={g.tx} y2={g.ty}
            stroke="#A78BFA" strokeWidth="2" strokeDasharray="3 3" opacity="0.7" />
          <line x1={g.x} y1={g.y} x2={(g.x + g.tx) / 2 - 5} y2={(g.y + g.ty) / 2}
            stroke="#C4B5FD" strokeWidth="1" strokeDasharray="2 4" opacity="0.5" />
          <line x1={g.x} y1={g.y} x2={(g.x + g.tx) / 2 + 5} y2={(g.y + g.ty) / 2}
            stroke="#C4B5FD" strokeWidth="1" strokeDasharray="2 4" opacity="0.5" />
          {/* Gun dot */}
          <circle cx={g.x} cy={g.y} r="4" fill="#8B5CF6" opacity="0.8" />
        </g>
      ))}
      {/* Paint coverage overlay */}
      <rect x="40" y="30" width="160" height="90" rx="18" ry="18"
        fill="#8B5CF6" opacity="0.07"
        style={{ animation: 'pulse 2s ease-in-out infinite' }} />
    </svg>
  );
}

// ── Final zone animation (torque/electrical/fluid/trim/inspection) ──

function FinalZoneAnimation() {
  const indicators = [
    { x: 55,  y: 50,  label: 'T', color: '#10B981' },
    { x: 120, y: 42,  label: 'E', color: '#F59E0B' },
    { x: 185, y: 50,  label: 'F', color: '#3B82F6' },
    { x: 55,  y: 100, label: 'T', color: '#10B981' },
    { x: 185, y: 100, label: 'F', color: '#3B82F6' },
  ];

  return (
    <svg viewBox="0 0 240 150" className="w-full h-full" style={{ color: '#10B981' }}>
      <CarSilhouette />
      {indicators.map((ind, i) => (
        <g key={i} style={{ animation: `pulse 1.5s ease-in-out ${i * 0.3}s infinite` }}>
          <rect x={ind.x - 10} y={ind.y - 8} width="20" height="16" rx="3"
            fill={ind.color} opacity="0.2" />
          <rect x={ind.x - 10} y={ind.y - 8} width="20" height="16" rx="3"
            fill="none" stroke={ind.color} strokeWidth="1" opacity="0.6" />
          <text x={ind.x} y={ind.y + 5} textAnchor="middle"
            fill={ind.color} fontSize="8" fontFamily="monospace" fontWeight="bold"
            opacity="0.9">
            {ind.label}
          </text>
        </g>
      ))}
      {/* Progress bar at bottom */}
      <rect x="40" y="130" width="160" height="6" rx="3"
        fill="none" stroke="#10B981" strokeWidth="1" opacity="0.4" />
      <rect x="40" y="130" width="120" height="6" rx="3"
        fill="#10B981" opacity="0.5"
        style={{ animation: 'pulse 2.5s ease-in-out infinite' }} />
    </svg>
  );
}

// ── Pick animation by archetype ───────────────────────────────

const BODY_ARCHETYPES: StationArchetype[] = ['welding', 'fastening', 'alignment'];
const PAINT_ARCHETYPES: StationArchetype[] = ['pretreatment', 'painting', 'curing'];

function ArchetypeAnimation({ archetype }: { archetype: StationArchetype }) {
  if (BODY_ARCHETYPES.includes(archetype)) return <BodyZoneAnimation />;
  if (PAINT_ARCHETYPES.includes(archetype)) return <PaintZoneAnimation />;
  return <FinalZoneAnimation />;
}

// ── Scanlines overlay ─────────────────────────────────────────

function Scanlines() {
  return (
    <div
      className="absolute inset-0 pointer-events-none rounded-xl overflow-hidden"
      style={{
        background: `repeating-linear-gradient(
          0deg,
          transparent,
          transparent 2px,
          rgba(0,0,0,0.12) 2px,
          rgba(0,0,0,0.12) 4px
        )`,
      }}
    />
  );
}

// ── Main component ────────────────────────────────────────────

export function StationCamera() {
  const cameraStationId = useGameStore((s) => s.cameraStationId);
  const closeCamera = useGameStore((s) => s.closeCamera);
  const stationState = useFactoryStore((s) =>
    s.stations.find((st) => st.id === cameraStationId) ?? null,
  );

  if (!cameraStationId) return null;

  const config = STATION_MAP.get(cameraStationId);
  const archetype: StationArchetype = config?.archetype ?? 'inspection';
  const stationName = config?.name ?? cameraStationId;

  const statusColor =
    stationState?.status === 'ok'       ? '#10B981' :
    stationState?.status === 'warning'  ? '#F59E0B' :
    stationState?.status === 'critical' ? '#EF4444' :
    stationState?.status === 'offline'  ? '#6B7280' :
    stationState?.status === 'repairing'? '#3B82F6' :
                                          '#94A3B8';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70 backdrop-blur-sm">
      {/* CRT monitor frame */}
      <div
        className="relative w-full max-w-2xl rounded-xl border-2 bg-black overflow-hidden shadow-2xl"
        style={{ borderColor: '#1E293B', boxShadow: '0 0 60px rgba(0,0,0,0.9), inset 0 0 40px rgba(0,0,0,0.5)' }}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-800 bg-slate-900/80">
          <div className="flex items-center gap-3">
            {/* Live badge */}
            <div className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-red-500 animate-pulse block" />
              <span className="text-[9px] font-mono font-bold text-red-400 tracking-widest uppercase">Live</span>
            </div>
            <div className="w-px h-3 bg-slate-700" />
            <span className="text-[10px] font-mono text-slate-400 tracking-wider uppercase">
              Camera Feed — {cameraStationId}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[9px] font-mono text-slate-500 tracking-wider uppercase">{stationName}</span>
            <button
              onClick={closeCamera}
              className="size-6 flex items-center justify-center rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors text-xs font-bold"
              aria-label="Close camera"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Camera feed area */}
        <div className="relative bg-slate-950 p-6" style={{ minHeight: 320 }}>
          <Scanlines />

          {/* Corner timestamp decorations */}
          <div className="absolute top-2 left-2 text-[8px] font-mono text-slate-600 select-none">
            REC ● 00:00:00
          </div>
          <div className="absolute top-2 right-2 text-[8px] font-mono text-slate-600 select-none">
            CH: {cameraStationId}
          </div>
          <div className="absolute bottom-2 left-2 text-[8px] font-mono text-slate-600 select-none">
            AKIRIS CCTV v2.4
          </div>

          {/* Status indicator */}
          <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
            <span className="size-1.5 rounded-full" style={{ backgroundColor: statusColor }} />
            <span className="text-[8px] font-mono uppercase" style={{ color: statusColor }}>
              {stationState?.status ?? 'unknown'}
            </span>
          </div>

          {/* SVG animation */}
          <div className="flex items-center justify-center" style={{ height: 260 }}>
            <div className="w-full max-w-md h-48">
              <ArchetypeAnimation archetype={archetype} />
            </div>
          </div>
        </div>

        {/* Bottom stats bar */}
        <div className="flex items-center justify-around px-4 py-2 border-t border-slate-800 bg-slate-900/60">
          <div className="text-center">
            <p className="text-[8px] font-mono text-slate-500 uppercase tracking-wider">Health</p>
            <p className="text-xs font-mono font-bold text-slate-200">
              {stationState ? `${Math.round(stationState.health)}%` : '---'}
            </p>
          </div>
          <div className="w-px h-6 bg-slate-800" />
          <div className="text-center">
            <p className="text-[8px] font-mono text-slate-500 uppercase tracking-wider">Utilization</p>
            <p className="text-xs font-mono font-bold text-slate-200">
              {stationState ? `${Math.round(stationState.utilization * 100)}%` : '---'}
            </p>
          </div>
          <div className="w-px h-6 bg-slate-800" />
          <div className="text-center">
            <p className="text-[8px] font-mono text-slate-500 uppercase tracking-wider">Vehicles</p>
            <p className="text-xs font-mono font-bold text-slate-200">
              {stationState?.vehiclesCompleted ?? '---'}
            </p>
          </div>
          <div className="w-px h-6 bg-slate-800" />
          <div className="text-center">
            <p className="text-[8px] font-mono text-slate-500 uppercase tracking-wider">Archetype</p>
            <p className="text-xs font-mono font-bold text-accent-bright uppercase">
              {archetype.replace('_', ' ')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
