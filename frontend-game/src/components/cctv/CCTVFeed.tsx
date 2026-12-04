// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — CCTV Feed (Main Container)
// Full-screen CRT-aesthetic camera overlay for station monitoring
// ============================================================

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useGameStore } from '../../game/state/gameStore';
import { useFactoryStore } from '../../game/state/factoryStore';
import { STATION_MAP, STATION_CONFIGS } from '../../game/config/stations.config';
import { formatGameTime } from '../../game/utils/formatters';
import type { StationState, StationArchetype, StationId } from '../../game/types';
import { WeldingScene } from './scenes/WeldingScene';
import { PaintScene } from './scenes/PaintScene';
import { AssemblyScene } from './scenes/AssemblyScene';
import { ConveyorScene } from './scenes/ConveyorScene';

// ── Archetype routing ─────────────────────────────────────────

const BODY_ARCHETYPES: StationArchetype[] = ['welding', 'fastening', 'alignment'];
const PAINT_ARCHETYPES: StationArchetype[] = ['pretreatment', 'painting', 'curing'];

function SceneRouter({ station, archetype }: { station: StationState; archetype: StationArchetype }) {
  if (archetype === 'alignment') {
    return <ConveyorScene station={station} />;
  }
  if (BODY_ARCHETYPES.includes(archetype)) {
    return <WeldingScene station={station} archetype={archetype} />;
  }
  if (PAINT_ARCHETYPES.includes(archetype)) {
    return <PaintScene station={station} archetype={archetype} />;
  }
  return <AssemblyScene station={station} archetype={archetype} />;
}

// ── Status helpers ────────────────────────────────────────────

type StatusColor = { hex: string; dim: string; glow: string; label: string };

function getStatusColors(status: StationState['status']): StatusColor {
  switch (status) {
    case 'ok':       return { hex: '#10B981', dim: '#064E3B', glow: 'rgba(16,185,129,0.5)',  label: 'NOMINAL' };
    case 'warning':  return { hex: '#F59E0B', dim: '#78350F', glow: 'rgba(245,158,11,0.5)',  label: 'WARNING' };
    case 'critical': return { hex: '#EF4444', dim: '#7F1D1D', glow: 'rgba(239,68,68,0.6)',   label: 'CRITICAL' };
    case 'offline':  return { hex: '#475569', dim: '#1E293B', glow: 'rgba(71,85,105,0.4)',   label: 'OFFLINE' };
    case 'repairing':return { hex: '#3B82F6', dim: '#1E3A8A', glow: 'rgba(59,130,246,0.5)', label: 'REPAIR' };
    default:         return { hex: '#94A3B8', dim: '#1E293B', glow: 'rgba(148,163,184,0.3)', label: 'UNKNOWN' };
  }
}

// ── Sensor dot + reading ──────────────────────────────────────

function SensorStrip({ station }: { station: StationState }) {
  const displaySensors = station.sensors.slice(0, 4);

  if (displaySensors.length === 0) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-[9px] font-mono text-text-muted uppercase tracking-wider">No sensor data</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4 flex-wrap">
      {displaySensors.map((sensor) => {
        const dotColor =
          sensor.status === 'normal'  ? '#10B981' :
          sensor.status === 'elevated'? '#F59E0B' : '#EF4444';
        const textColor =
          sensor.status === 'normal'  ? '#6EE7B7' :
          sensor.status === 'elevated'? '#FCD34D' : '#FCA5A5';
        const isPulsing = sensor.status !== 'normal';

        return (
          <div key={sensor.name} className="flex items-center gap-1.5">
            <span
              className="size-1.5 rounded-full flex-shrink-0"
              style={{
                backgroundColor: dotColor,
                animation: isPulsing ? 'statusPulse 1s ease-in-out infinite' : undefined,
              }}
            />
            <div className="flex flex-col leading-none">
              <span className="text-[8px] font-mono text-text-muted uppercase tracking-wider">
                {sensor.name}
              </span>
              <span className="text-[9px] font-mono font-bold" style={{ color: textColor }}>
                {sensor.value.toFixed(1)}<span className="text-text-muted">{sensor.unit}</span>
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Health bar ────────────────────────────────────────────────

function HealthBar({ health, status }: { health: number; status: StationState['status'] }) {
  const colors = getStatusColors(status);
  const pct = Math.max(0, Math.min(100, health));

  return (
    <div className="flex items-center gap-2">
      <div className="relative w-20 h-2 rounded-full bg-game-bg overflow-hidden border border-game-border">
        <div
          className="absolute left-0 top-0 h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            backgroundColor: colors.hex,
            boxShadow: `0 0 6px ${colors.glow}`,
          }}
        />
      </div>
      <span className="text-[9px] font-mono font-bold" style={{ color: colors.hex }}>
        {Math.round(pct)}%
      </span>
    </div>
  );
}

// ── Scanline overlay ──────────────────────────────────────────

function Scanlines() {
  return (
    <div
      className="absolute inset-0 pointer-events-none z-10"
      style={{
        background: `repeating-linear-gradient(
          0deg,
          transparent,
          transparent 2px,
          rgba(0,0,0,0.14) 2px,
          rgba(0,0,0,0.14) 4px
        )`,
        borderRadius: 'inherit',
      }}
    />
  );
}

// ── CRT vignette ──────────────────────────────────────────────

function CRTVignette() {
  return (
    <div
      className="absolute inset-0 pointer-events-none z-10 rounded-xl"
      style={{
        background: `radial-gradient(ellipse at center,
          transparent 55%,
          rgba(0,0,0,0.5) 100%
        )`,
      }}
    />
  );
}

// ── Camera navigation: find adjacent station IDs ─────────────

function getAdjacentStations(currentId: StationId): { prev: StationId | null; next: StationId | null } {
  const all = STATION_CONFIGS;
  const idx = all.findIndex((s) => s.id === currentId);
  return {
    prev: idx > 0 ? all[idx - 1].id : null,
    next: idx < all.length - 1 ? all[idx + 1].id : null,
  };
}

// ── Main component ────────────────────────────────────────────

export function CCTVFeed(): React.ReactElement | null {
  const cameraStationId = useGameStore((s) => s.cameraStationId);
  const { openCamera, closeCamera } = useGameStore((s) => ({
    openCamera: s.openCamera,
    closeCamera: s.closeCamera,
  }));
  const gameTime = useGameStore((s) => s.gameTime);

  const station = useFactoryStore((s) =>
    s.stations.find((st) => st.id === cameraStationId) ?? null,
  );

  // Local display timestamp — ticks in real time for clock feel
  const [displayTime, setDisplayTime] = useState(gameTime);
  useEffect(() => {
    setDisplayTime(gameTime);
  }, [gameTime]);

  if (!cameraStationId) return null;

  const config      = STATION_MAP.get(cameraStationId);
  const archetype   = config?.archetype ?? 'inspection';
  const stationName = config?.name ?? cameraStationId;
  const zone        = config?.zone ?? 'final';

  const statusColors = station ? getStatusColors(station.status) : getStatusColors('offline');
  const { prev, next } = getAdjacentStations(cameraStationId);

  const zoneLabel =
    zone === 'body'  ? 'BODY SHOP' :
    zone === 'paint' ? 'PAINT ZONE' : 'FINAL ASSEMBLY';

  const outerGlow = station
    ? `0 0 0 1px #3D3425, 0 0 40px ${statusColors.glow}, 0 0 80px rgba(0,0,0,0.9)`
    : '0 0 0 1px #3D3425, 0 0 40px rgba(0,0,0,0.9)';

  return (
    <AnimatePresence>
      <motion.div
        key="cctv-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: 'rgba(4,6,12,0.88)', backdropFilter: 'blur(4px)' }}
        onClick={(e) => { if (e.target === e.currentTarget) closeCamera(); }}
      >
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.94, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative flex flex-col overflow-hidden rounded-xl"
          style={{
            width: 'min(760px, 95vw)',
            background: '#100E08',
            border: `1px solid ${statusColors.dim}`,
            boxShadow: outerGlow,
          }}
        >

          {/* ── Top bar ─────────────────────────────────── */}
          <div
            className="flex items-center justify-between px-4 py-2 flex-shrink-0"
            style={{ background: '#1C1612', borderBottom: `1px solid #3D3425` }}
          >
            {/* Left cluster */}
            <div className="flex items-center gap-3">
              {/* Live indicator */}
              <div className="flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full"
                  style={{
                    backgroundColor: '#EF4444',
                    animation: 'statusPulse 1.2s ease-in-out infinite',
                  }}
                />
                <span className="text-[9px] font-mono font-bold text-red-400 tracking-widest">LIVE</span>
              </div>

              <div className="w-px h-3 bg-game-elevated" />

              {/* Camera ID */}
              <span className="text-[10px] font-mono text-text-muted tracking-widest">
                CAM-{cameraStationId}
              </span>

              <div className="w-px h-3 bg-game-elevated" />

              {/* Zone label */}
              <span className="text-[9px] font-mono text-text-muted tracking-wider hidden sm:block">
                {zoneLabel}
              </span>
            </div>

            {/* Center: station name */}
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
              <span
                className="text-[11px] font-mono font-bold tracking-widest uppercase"
                style={{ color: statusColors.hex }}
              >
                {stationName}
              </span>
            </div>

            {/* Right cluster */}
            <div className="flex items-center gap-3">
              {/* Game clock */}
              <span className="text-[9px] font-mono text-text-muted tabular-nums tracking-wider">
                {formatGameTime(displayTime)}
              </span>

              <div className="w-px h-3 bg-game-elevated" />

              {/* Status badge */}
              <div
                className="flex items-center gap-1 px-1.5 py-0.5 rounded"
                style={{ background: statusColors.dim, border: `1px solid ${statusColors.hex}30` }}
              >
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: statusColors.hex }}
                />
                <span
                  className="text-[8px] font-mono font-bold tracking-widest"
                  style={{ color: statusColors.hex }}
                >
                  {statusColors.label}
                </span>
              </div>

              {/* Close button */}
              <button
                onClick={closeCamera}
                className="flex items-center justify-center size-6 rounded text-text-muted hover:text-white hover:bg-game-elevated transition-colors"
                aria-label="Close camera"
              >
                <X size={12} />
              </button>
            </div>
          </div>

          {/* ── Main feed area ──────────────────────────── */}
          <div
            className="relative flex items-center"
            style={{ background: '#100E08', minHeight: 300 }}
          >
            <Scanlines />
            <CRTVignette />

            {/* Camera navigation buttons */}
            <button
              onClick={() => prev && openCamera(prev)}
              disabled={!prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center size-8 rounded
                         bg-black/60 border border-game-border text-text-muted hover:text-text-primary hover:border-accent/40
                         disabled:opacity-20 disabled:cursor-not-allowed transition-all"
              aria-label="Previous station"
            >
              <ChevronLeft size={14} />
            </button>

            <button
              onClick={() => next && openCamera(next)}
              disabled={!next}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 flex items-center justify-center size-8 rounded
                         bg-black/60 border border-game-border text-text-muted hover:text-text-primary hover:border-accent/40
                         disabled:opacity-20 disabled:cursor-not-allowed transition-all"
              aria-label="Next station"
            >
              <ChevronRight size={14} />
            </button>

            {/* Corner overlays */}
            <div className="absolute top-2 left-10 z-20 text-[8px] font-mono text-text-muted/50 select-none pointer-events-none">
              {String(Math.floor(displayTime / 60) % 24).padStart(2, '0')}:
              {String(Math.floor(displayTime % 60)).padStart(2, '0')}:00
            </div>
            <div className="absolute top-2 right-10 z-20 text-[8px] font-mono text-text-muted/50 select-none pointer-events-none">
              CH:{cameraStationId} ■ REC
            </div>
            <div className="absolute bottom-2 left-10 z-20 text-[8px] font-mono text-text-muted/50 select-none pointer-events-none">
              AKIRIS CCTV v2.4 / {archetype.toUpperCase().replace('_', ' ')}
            </div>
            <div className="absolute bottom-2 right-10 z-20">
              <span
                className="text-[8px] font-mono font-bold"
                style={{ color: statusColors.hex, opacity: 0.7 }}
              >
                ● {statusColors.label}
              </span>
            </div>

            {/* Scene render */}
            <div className="relative z-0 w-full" style={{ height: 300 }}>
              {station ? (
                <SceneRouter station={station} archetype={archetype as StationArchetype} />
              ) : (
                <div className="flex items-center justify-center w-full h-full">
                  <span className="text-[11px] font-mono text-text-muted/50 tracking-widest">
                    NO SIGNAL
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* ── Bottom stats bar ────────────────────────── */}
          <div
            className="flex items-center gap-0 flex-shrink-0"
            style={{ background: '#1C1612', borderTop: '1px solid #3D3425' }}
          >
            {/* Health */}
            <div className="flex flex-col gap-1 px-4 py-2.5 border-r border-game-border">
              <span className="text-[8px] font-mono text-text-muted uppercase tracking-widest">Health</span>
              {station ? (
                <HealthBar health={station.health} status={station.status} />
              ) : (
                <span className="text-[9px] font-mono text-text-muted/50">———</span>
              )}
            </div>

            {/* Utilization */}
            <div className="flex flex-col gap-1 px-4 py-2.5 border-r border-game-border">
              <span className="text-[8px] font-mono text-text-muted uppercase tracking-widest">Utilization</span>
              <span className="text-[10px] font-mono font-bold text-text-secondary tabular-nums">
                {station ? `${Math.round(station.utilization * 100)}%` : '———'}
              </span>
            </div>

            {/* Wear */}
            <div className="flex flex-col gap-1 px-4 py-2.5 border-r border-game-border">
              <span className="text-[8px] font-mono text-text-muted uppercase tracking-widest">Wear</span>
              <span
                className="text-[10px] font-mono font-bold tabular-nums"
                style={{
                  color: station
                    ? station.wear > 0.75 ? '#EF4444' : station.wear > 0.5 ? '#F59E0B' : '#10B981'
                    : '#475569',
                }}
              >
                {station ? `${Math.round(station.wear * 100)}%` : '———'}
              </span>
            </div>

            {/* Anomaly */}
            <div className="flex flex-col gap-1 px-4 py-2.5 border-r border-game-border">
              <span className="text-[8px] font-mono text-text-muted uppercase tracking-widest">Anomaly</span>
              <span
                className="text-[10px] font-mono font-bold tabular-nums"
                style={{
                  color: station
                    ? station.anomalyScore > 0.65 ? '#EF4444' : station.anomalyScore > 0.35 ? '#F59E0B' : '#10B981'
                    : '#475569',
                }}
              >
                {station ? `${Math.round(station.anomalyScore * 100)}%` : '———'}
              </span>
            </div>

            {/* Sensor readings — takes remaining space */}
            <div className="flex flex-col gap-1 px-4 py-2.5 flex-1 min-w-0">
              <span className="text-[8px] font-mono text-text-muted uppercase tracking-widest">Sensors</span>
              {station ? (
                <SensorStrip station={station} />
              ) : (
                <span className="text-[9px] font-mono text-text-muted/50">No data</span>
              )}
            </div>
          </div>

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
