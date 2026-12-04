import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface OpeningCinematicProps {
  onComplete: () => void;
}

type Scene = 0 | 1 | 2 | 3 | 4;

const SCENE_DURATIONS_MS: Record<Scene, number> = {
  0: 1500, // black silence — AKIRIS title
  1: 2500, // factory floor
  2: 2500, // incident detected
  3: 2000, // your role
  4: 1500, // fade to menu
};

export function OpeningCinematic({ onComplete }: OpeningCinematicProps) {
  const [scene, setScene] = useState<Scene>(0);
  const [skipped, setSkipped] = useState(false);

  const advance = useCallback(() => {
    setScene((prev) => {
      const next = (prev + 1) as Scene;
      if (next > 4) return prev;
      return next;
    });
  }, []);

  useEffect(() => {
    if (skipped) return;
    const timer = setTimeout(() => {
      if (scene >= 4) {
        onComplete();
      } else {
        advance();
      }
    }, SCENE_DURATIONS_MS[scene]);
    return () => clearTimeout(timer);
  }, [scene, skipped, onComplete, advance]);

  const handleSkip = useCallback(() => {
    setSkipped(true);
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    const onKey = () => handleSkip();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleSkip]);

  return (
    <div
      className="fixed inset-0 bg-game-bg flex items-center justify-center overflow-hidden cursor-pointer select-none"
      onClick={handleSkip}
    >
      {/* Scanline overlay */}
      <div className="absolute inset-0 bg-scanline opacity-20 pointer-events-none z-10" />

      {/* Skip hint */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.35 }}
        transition={{ delay: 0.8 }}
        className="absolute bottom-6 right-8 text-[10px] font-mono tracking-[0.25em] text-text-muted z-20 pointer-events-none"
      >
        PRESS ANY KEY TO SKIP
      </motion.p>

      <AnimatePresence mode="wait">
        {/* ── Scene 0: Black silence — AKIRIS appears ── */}
        {scene === 0 && (
          <motion.div
            key="s0"
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <motion.h1
              initial={{ opacity: 0, letterSpacing: '0.6em' }}
              animate={{ opacity: 1, letterSpacing: '0.15em' }}
              transition={{ duration: 1.0, ease: 'easeOut' }}
              className="font-display text-6xl md:text-8xl font-black text-white tracking-[0.15em]"
            >
              AKIRIS
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 0.5, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6 }}
              className="font-mono text-xs tracking-[0.4em] text-accent-bright mt-3"
            >
              INDUSTRIAL CONTROL
            </motion.p>
          </motion.div>
        )}

        {/* ── Scene 1: The Factory Floor ── */}
        {scene === 1 && (
          <motion.div
            key="s1"
            className="w-full max-w-4xl px-6 flex flex-col items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.p
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 0.7, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="font-display text-xs tracking-[0.3em] text-accent-bright mb-1"
            >
              AURORA MOTORS — ASSEMBLY LINE A
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              transition={{ delay: 0.5, duration: 0.4 }}
              className="font-mono text-[10px] tracking-[0.2em] text-text-muted mb-5"
            >
              42 STATIONS · 8-HOUR SHIFT · 200 VEHICLES TARGET
            </motion.p>
            <FactoryFloorSVG alertStation={null} />
          </motion.div>
        )}

        {/* ── Scene 2: Incident Detected ── */}
        {scene === 2 && (
          <motion.div
            key="s2"
            className="w-full max-w-4xl px-6 flex flex-col items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              className="flex items-center gap-3 mb-1"
            >
              <motion.span
                animate={{ opacity: [1, 0.2, 1] }}
                transition={{ repeat: Infinity, duration: 0.5 }}
                className="font-mono text-xs tracking-[0.25em] text-status-critical"
              >
                ⚠ CRITICAL ALERT — STATION S07
              </motion.span>
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="font-mono text-[10px] tracking-[0.25em] text-text-muted mb-5"
            >
              08:14:22 — WELDING FAULT DETECTED
            </motion.p>
            <FactoryFloorSVG alertStation="S07" />
          </motion.div>
        )}

        {/* ── Scene 3: Your Role ── */}
        {scene === 3 && (
          <motion.div
            key="s3"
            className="text-center max-w-xl px-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 0.5, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="font-mono text-[10px] tracking-[0.4em] text-text-muted mb-6"
            >
              YOUR ASSIGNMENT
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="font-display text-3xl md:text-4xl font-black text-white tracking-wider mb-4"
            >
              CHIEF OPERATIONS<br />ENGINEER
            </motion.h2>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.6, duration: 0.4 }}
              className="h-px bg-accent/40 mb-5"
            />
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 0.8, y: 0 }}
              transition={{ delay: 0.7, duration: 0.4 }}
              className="font-mono text-sm tracking-[0.15em] text-accent-bright mb-2"
            >
              DIAGNOSE. INVESTIGATE. RESTORE.
            </motion.p>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5, y: 0 }}
              transition={{ delay: 1.0, duration: 0.4 }}
              className="font-body text-sm text-text-secondary italic"
            >
              The factory cannot stop.
            </motion.p>
          </motion.div>
        )}

        {/* ── Scene 4: Fade to menu ── */}
        {scene === 4 && (
          <motion.div
            key="s4"
            className="absolute inset-0 flex items-center justify-center bg-game-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="text-center"
            >
              <h1 className="font-display text-5xl font-black tracking-[0.15em] text-white">
                AKIRIS
              </h1>
              <p className="font-mono text-xs tracking-[0.4em] text-accent-bright mt-2 opacity-60">
                INDUSTRIAL CONTROL
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Factory Floor SVG ─────────────────────────────────────────

const ZONES = [
  { label: 'BODY SHOP',       y: 20,  color: '#3B82F6', stations: 14 },
  { label: 'PAINT SHOP',      y: 150, color: '#8B5CF6', stations: 14 },
  { label: 'FINAL ASSEMBLY',  y: 280, color: '#10B981', stations: 14 },
];

const ZONE_H = 100;
const CONVEYOR_Y_OFFSET = 50; // center of each zone band
const STATION_SPACING = 50;
const STATION_START_X = 60;
// S07 is in zone 0 (body shop), index 6
const S07_ZONE = 0;
const S07_IDX = 6;

function getStationX(idx: number) {
  return STATION_START_X + idx * STATION_SPACING + 20;
}

function FactoryFloorSVG({ alertStation }: { alertStation: string | null }) {
  return (
    <svg
      viewBox="0 0 800 400"
      className="w-full max-h-56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Grid */}
        <pattern id="ci-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(59,130,246,0.06)" strokeWidth="0.5" />
        </pattern>
        {/* Industrial light radial glow */}
        <radialGradient id="ci-light" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF9C4" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#FFF9C4" stopOpacity="0" />
        </radialGradient>
        {/* Alert pulse ring clip */}
        <radialGradient id="ci-alert-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#EF4444" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Background grid */}
      <rect width="800" height="400" fill="url(#ci-grid)" />

      {/* Ceiling industrial lights */}
      {[80, 200, 320, 440, 560, 680].map((lx, i) => (
        <g key={`light-${i}`}>
          <line x1={lx} y1="0" x2={lx} y2="12" stroke="#374151" strokeWidth="1" />
          <circle cx={lx} cy="14" r="10" fill="url(#ci-light)" />
          <circle cx={lx} cy="14" r="4" fill="#FFF9C4" opacity="0.6" />
          <ellipse cx={lx} cy="20" rx="30" ry="40" fill="url(#ci-light)" opacity="0.15" />
        </g>
      ))}

      {/* Zone bands and content */}
      {ZONES.map((zone, zIdx) => {
        const bandY = zone.y;
        return (
          <g key={`zone-${zIdx}`}>
            {/* Zone band background */}
            <rect
              x="0" y={bandY} width="800" height={ZONE_H}
              fill={`${zone.color}08`}
              stroke={`${zone.color}20`}
              strokeWidth="0.5"
            />

            {/* Zone label */}
            <text
              x="8" y={bandY + 14}
              fill={zone.color}
              fontSize="7"
              fontFamily="JetBrains Mono, monospace"
              letterSpacing="2"
              opacity="0.7"
            >
              {zone.label}
            </text>

            {/* Conveyor rail (horizontal center line) */}
            <line
              x1={STATION_START_X} y1={bandY + CONVEYOR_Y_OFFSET}
              x2="790" y2={bandY + CONVEYOR_Y_OFFSET}
              stroke="#1E293B"
              strokeWidth="12"
            />
            <line
              x1={STATION_START_X} y1={bandY + CONVEYOR_Y_OFFSET}
              x2="790" y2={bandY + CONVEYOR_Y_OFFSET}
              stroke="#374151"
              strokeWidth="1.5"
              strokeDasharray="8 4"
              opacity="0.6"
            />

            {/* Station squares */}
            {Array.from({ length: zone.stations }).map((_, sIdx) => {
              const sx = getStationX(sIdx);
              const sy = bandY + CONVEYOR_Y_OFFSET - 20;
              const isAlert = alertStation === 'S07' && zIdx === S07_ZONE && sIdx === S07_IDX;
              const color = isAlert ? '#EF4444' : zone.color;
              const dimmed = alertStation !== null && !isAlert;

              return (
                <g key={`s-${zIdx}-${sIdx}`}>
                  {/* Station block */}
                  <motion.rect
                    x={sx - 10} y={sy}
                    width={20} height={20}
                    rx="2"
                    fill={`${color}20`}
                    stroke={color}
                    strokeWidth="0.5"
                    opacity={dimmed ? 0.3 : 1}
                    animate={isAlert
                      ? { fill: [`${color}20`, `${color}60`, `${color}20`] }
                      : {}}
                    transition={isAlert
                      ? { repeat: Infinity, duration: 0.5 }
                      : {}}
                  />
                  {/* Status LED */}
                  <circle
                    cx={sx} cy={sy + 10}
                    r="2.5"
                    fill={color}
                    opacity={dimmed ? 0.2 : 0.8}
                  />
                </g>
              );
            })}

            {/* Vehicle dots moving along conveyor */}
            <motion.rect
              x={0} y={bandY + CONVEYOR_Y_OFFSET - 3}
              width={8} height={5}
              rx="1.5"
              fill={zone.color}
              opacity={alertStation !== null ? 0.3 : 0.7}
              animate={{ x: [STATION_START_X - 10, 780] }}
              transition={{ repeat: Infinity, duration: 3.5 + zIdx * 0.7, ease: 'linear', delay: zIdx * 0.4 }}
            />
            <motion.rect
              x={0} y={bandY + CONVEYOR_Y_OFFSET - 3}
              width={8} height={5}
              rx="1.5"
              fill={zone.color}
              opacity={alertStation !== null ? 0.2 : 0.5}
              animate={{ x: [STATION_START_X - 10, 780] }}
              transition={{ repeat: Infinity, duration: 3.5 + zIdx * 0.7, ease: 'linear', delay: zIdx * 0.4 + 1.2 }}
            />
          </g>
        );
      })}

      {/* Alert pulse rings on S07 */}
      {alertStation === 'S07' && (() => {
        const sx = getStationX(S07_IDX);
        const sy = ZONES[S07_ZONE].y + CONVEYOR_Y_OFFSET - 10;
        return (
          <g>
            <motion.circle
              cx={sx} cy={sy}
              r={12}
              fill="none"
              stroke="#EF4444"
              strokeWidth="1.5"
              animate={{ r: [12, 32], opacity: [0.8, 0] }}
              transition={{ repeat: Infinity, duration: 1.2, ease: 'easeOut' }}
            />
            <motion.circle
              cx={sx} cy={sy}
              r={12}
              fill="none"
              stroke="#EF4444"
              strokeWidth="1"
              animate={{ r: [12, 28], opacity: [0.6, 0] }}
              transition={{ repeat: Infinity, duration: 1.2, ease: 'easeOut', delay: 0.4 }}
            />
            {/* Scan line across zone */}
            <motion.rect
              x="0" y={ZONES[S07_ZONE].y}
              width="800" height="2"
              fill="rgba(239,68,68,0.15)"
              animate={{ y: [ZONES[S07_ZONE].y, ZONES[S07_ZONE].y + ZONE_H] }}
              transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
            />
          </g>
        );
      })()}

      {/* Zone separator lines */}
      <line x1="0" y1={ZONES[1].y} x2="800" y2={ZONES[1].y} stroke="#1E2D4A" strokeWidth="1" />
      <line x1="0" y1={ZONES[2].y} x2="800" y2={ZONES[2].y} stroke="#1E2D4A" strokeWidth="1" />
    </svg>
  );
}
