// MechanicalAlignment.tsx — Oscillating gauge minigame: lock the needle in the green zone

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import type { MinigameDifficulty, RepairOutcome } from '../../../game/types';

interface MinigameProps {
  difficulty: MinigameDifficulty;
  onComplete: (outcome: RepairOutcome) => void;
  onForfeit: () => void;
}

const TIME_LIMITS: Record<MinigameDifficulty, number> = {
  easy: 0,
  medium: 90,
  hard: 60,
  expert: 45,
};

const SPEED: Record<MinigameDifficulty, number> = {
  easy: 1.2,
  medium: 2.2,
  hard: 3.8,
  expert: 5.5,
};

const GREEN_HALF: Record<MinigameDifficulty, number> = {
  easy: 25,
  medium: 15,
  hard: 9,
  expert: 6,
};

const MAX_ATTEMPTS: Record<MinigameDifficulty, number> = {
  easy: 3,
  medium: 3,
  hard: 2,
  expert: 2,
};

function polarToXY(angleDeg: number, radius: number, cx: number, cy: number) {
  const rad = (angleDeg - 90) * (Math.PI / 180);
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const start = polarToXY(startDeg, r, cx, cy);
  const end = polarToXY(endDeg, r, cx, cy);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

export function MechanicalAlignment({ difficulty, onComplete, onForfeit }: MinigameProps): React.ReactElement {
  const timeLimit = TIME_LIMITS[difficulty];
  const speed = SPEED[difficulty];
  const greenHalf = GREEN_HALF[difficulty];
  const maxAttempts = MAX_ATTEMPTS[difficulty];

  const [angle, setAngle] = useState(0);
  const [attempts, setAttempts] = useState(maxAttempts);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [missFlash, setMissFlash] = useState(false);
  const [jitter, setJitter] = useState(0);
  const [locked, setLocked] = useState(false);

  const elapsedRef = useRef(0);
  const startTimeRef = useRef(Date.now());
  const completedRef = useRef(false);
  const angleRef = useRef(0);

  const handleComplete = useCallback(
    (outcome: RepairOutcome) => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete(outcome);
    },
    [onComplete],
  );

  // Needle oscillation
  useEffect(() => {
    if (locked) return;
    const id = setInterval(() => {
      elapsedRef.current += 0.016;
      const newAngle = 100 * Math.sin(elapsedRef.current * speed) + jitter;
      angleRef.current = newAngle;
      setAngle(newAngle);
    }, 16);
    return () => clearInterval(id);
  }, [speed, locked, jitter]);

  // Timer countdown
  useEffect(() => {
    if (timeLimit === 0 || locked) return;
    if (timeLeft <= 0) {
      handleComplete('fail');
      return;
    }
    const id = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(id);
          handleComplete('fail');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timeLimit, locked, timeLeft, handleComplete]);

  const handleLock = useCallback(() => {
    if (locked || completedRef.current) return;
    const currentAngle = angleRef.current;

    if (Math.abs(currentAngle) <= greenHalf) {
      setLocked(true);
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const centerRatio = Math.abs(currentAngle) / greenHalf;
      const timePct = timeLimit > 0 ? elapsed / timeLimit : 1;
      const outcome: RepairOutcome =
        centerRatio < 0.2 && timePct < 0.3 ? 'perfect' : 'success';
      setTimeout(() => handleComplete(outcome), 500);
    } else {
      const newAttempts = attempts - 1;
      setAttempts(newAttempts);
      setMissFlash(true);
      setJitter((Math.random() - 0.5) * 15);
      setTimeout(() => { setMissFlash(false); setJitter(0); }, 500);
      if (newAttempts <= 0) {
        setTimeout(() => handleComplete('fail'), 600);
      }
    }
  }, [locked, greenHalf, attempts, timeLimit, handleComplete]);

  // Space bar shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleLock();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleLock]);

  const timerPct = timeLimit > 0 ? (timeLeft / timeLimit) * 100 : 100;

  // SVG constants
  const CX = 150, CY = 150, OUTER_R = 120, NEEDLE_R = 105;
  const greenStartDeg = 90 - greenHalf;
  const greenEndDeg = 90 + greenHalf;

  // Needle tip
  const needleRad = (angle * Math.PI) / 180;
  const nx = CX + NEEDLE_R * Math.sin(needleRad);
  const ny = CY - NEEDLE_R * Math.cos(needleRad);

  // Tick marks every 20 degrees from -100 to +100
  const ticks = Array.from({ length: 11 }, (_, i) => -100 + i * 20);

  return (
    <div className="flex flex-col gap-3">
      {/* Timer bar */}
      {timeLimit > 0 && (
        <>
          <div className="w-full h-2 bg-game-elevated rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${
                timerPct > 50 ? 'bg-status-ok' : timerPct > 25 ? 'bg-status-warning' : 'bg-status-critical'
              }`}
              style={{ width: `${timerPct}%` }}
            />
          </div>
          <div className="text-right font-mono text-sm text-text-secondary">{timeLeft}s</div>
        </>
      )}

      {/* Instructions */}
      <p className="text-sm text-text-secondary text-center">
        Lock the needle when it enters the{' '}
        <span className="text-status-ok font-semibold">GREEN ZONE</span>. Time your click carefully.
      </p>

      {/* Miss flash */}
      {missFlash && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center text-status-critical font-display font-bold text-sm"
        >
          MISSED!
        </motion.div>
      )}

      {/* SVG Gauge */}
      <div className="flex justify-center">
        <svg width="300" height="300" viewBox="0 0 300 300">
          {/* Gauge background arc */}
          <path
            d={describeArc(CX, CY, OUTER_R, -30, 210)}
            fill="none"
            stroke="#1E293B"
            strokeWidth={28}
            strokeLinecap="round"
          />
          {/* Gray gauge track */}
          <path
            d={describeArc(CX, CY, OUTER_R, -30, 210)}
            fill="none"
            stroke="#334155"
            strokeWidth={22}
            strokeLinecap="round"
          />
          {/* Green zone */}
          <path
            d={describeArc(CX, CY, OUTER_R, greenStartDeg - 90, greenEndDeg - 90)}
            fill="none"
            stroke="#10B981"
            strokeWidth={22}
            strokeLinecap="round"
            opacity={0.8}
          />

          {/* Tick marks */}
          {ticks.map((tickAngle) => {
            const inner = polarToXY(tickAngle + 90, OUTER_R - 16, CX, CY);
            const outer = polarToXY(tickAngle + 90, OUTER_R + 2, CX, CY);
            const isMajor = tickAngle % 100 === 0 || tickAngle === 0;
            return (
              <line
                key={tickAngle}
                x1={inner.x} y1={inner.y}
                x2={outer.x} y2={outer.y}
                stroke={isMajor ? '#94A3B8' : '#475569'}
                strokeWidth={isMajor ? 2 : 1}
              />
            );
          })}

          {/* Min/Max labels */}
          <text x={30} y={200} textAnchor="middle" fontSize={10} fill="#94A3B8" fontFamily="monospace">-100</text>
          <text x={270} y={200} textAnchor="middle" fontSize={10} fill="#94A3B8" fontFamily="monospace">+100</text>
          <text x={150} y={50} textAnchor="middle" fontSize={10} fill="#10B981" fontFamily="monospace">0</text>

          {/* Center circle */}
          <circle cx={CX} cy={CY} r={8} fill="#334155" stroke="#475569" strokeWidth={2} />

          {/* Needle */}
          <line
            x1={CX} y1={CY}
            x2={nx} y2={ny}
            stroke={locked ? '#10B981' : '#F8FAFC'}
            strokeWidth={3}
            strokeLinecap="round"
          />
          <circle cx={CX} cy={CY} r={5} fill={locked ? '#10B981' : '#F8FAFC'} />
        </svg>
      </div>

      {/* Angle readout */}
      <div className="text-center font-mono text-sm text-text-secondary">
        {angle >= 0 ? '+' : ''}{angle.toFixed(1)}°
        {Math.abs(angle) <= greenHalf && !locked && (
          <span className="ml-2 text-status-ok font-bold">◄ IN ZONE ►</span>
        )}
      </div>

      {/* LOCK button */}
      <div className="flex justify-center">
        <button
          onClick={handleLock}
          disabled={locked || completedRef.current}
          className={`px-10 py-4 rounded-lg font-display font-bold text-lg tracking-widest transition-all ${
            locked
              ? 'bg-status-ok/20 text-status-ok border border-status-ok cursor-not-allowed'
              : 'bg-accent-bright/10 hover:bg-accent-bright/20 border border-accent-bright text-accent-bright active:scale-95'
          }`}
        >
          {locked ? 'LOCKED' : 'LOCK'} <span className="text-xs font-mono opacity-60">[SPACE]</span>
        </button>
      </div>

      {/* Attempts */}
      <div className="flex justify-center gap-2 items-center">
        <span className="text-xs text-text-muted font-mono">ATTEMPTS:</span>
        {Array.from({ length: maxAttempts }, (_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full border ${
              i < attempts
                ? 'bg-accent-bright border-accent-bright'
                : 'bg-transparent border-game-border'
            }`}
          />
        ))}
      </div>

      {/* Gauge range annotation */}
      <div className="text-center text-xs text-text-muted font-mono">
        GREEN ZONE: ±{greenHalf}°
      </div>

      {/* Forfeit */}
      <button
        onClick={onForfeit}
        className="text-xs text-text-muted hover:text-status-critical transition-colors self-center"
      >
        Forfeit repair
      </button>
    </div>
  );
}

export default MechanicalAlignment;
