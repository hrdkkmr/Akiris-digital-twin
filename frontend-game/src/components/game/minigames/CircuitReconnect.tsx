// CircuitReconnect.tsx — Circuit reconnection minigame: click broken connections to restore the circuit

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

// 12 nodes: 4 columns × 3 rows
const COLS = [60, 140, 220, 300];
const ROWS = [50, 120, 190];

function nodePos(index: number): { x: number; y: number } {
  const row = Math.floor(index / 4);
  const col = index % 4;
  return { x: COLS[col], y: ROWS[row] };
}

// 17 connections
const CONNECTIONS: Array<{ from: number; to: number }> = [
  // Horizontal row 0
  { from: 0, to: 1 },
  { from: 1, to: 2 },
  { from: 2, to: 3 },
  // Horizontal row 1
  { from: 4, to: 5 },
  { from: 5, to: 6 },
  { from: 6, to: 7 },
  // Horizontal row 2
  { from: 8, to: 9 },
  { from: 9, to: 10 },
  { from: 10, to: 11 },
  // Vertical
  { from: 0, to: 4 },
  { from: 1, to: 5 },
  { from: 2, to: 6 },
  { from: 3, to: 7 },
  { from: 4, to: 8 },
  { from: 5, to: 9 },
  { from: 6, to: 10 },
  { from: 7, to: 11 },
];

const BROKEN: Record<MinigameDifficulty, number[]> = {
  easy:   [0, 5, 10],
  medium: [0, 2, 5, 7, 10],
  hard:   [0, 2, 4, 6, 8, 10, 12],
  expert: [0, 1, 3, 5, 7, 9, 10, 12, 14, 16],
};

export function CircuitReconnect({ difficulty, onComplete, onForfeit }: MinigameProps): React.ReactElement {
  const brokenConnections = BROKEN[difficulty].filter((i) => i < CONNECTIONS.length);
  const timeLimit = TIME_LIMITS[difficulty];

  const [repairedSet, setRepairedSet] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [hoveredConn, setHoveredConn] = useState<number | null>(null);
  const [allRepaired, setAllRepaired] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const completedRef = useRef(false);

  const handleComplete = useCallback(
    (outcome: RepairOutcome) => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete(outcome);
    },
    [onComplete],
  );

  // Timer countdown
  useEffect(() => {
    if (timeLimit === 0 || allRepaired) return;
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
  }, [timeLimit, allRepaired, timeLeft, handleComplete]);

  const handleClickConnection = (connIndex: number) => {
    if (!brokenConnections.includes(connIndex)) return;
    if (repairedSet.has(connIndex)) return;

    const newSet = new Set(repairedSet);
    newSet.add(connIndex);
    setRepairedSet(newSet);

    // Check win
    const allFixed = brokenConnections.every((i) => newSet.has(i));
    if (allFixed) {
      setAllRepaired(true);
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      let outcome: RepairOutcome = 'success';
      if (timeLimit > 0) {
        const ratio = elapsed / timeLimit;
        if (ratio < 0.4) outcome = 'perfect';
        else if (ratio < 0.7) outcome = 'success';
        else outcome = 'partial';
      }
      setTimeout(() => handleComplete(outcome), 600);
    }
  };

  const timerPct = timeLimit > 0 ? (timeLeft / timeLimit) * 100 : 100;

  return (
    <div className="flex flex-col gap-3">
      {/* Timer bar */}
      {timeLimit > 0 && (
        <div className="w-full h-2 bg-game-elevated rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full transition-colors ${
              timerPct > 50 ? 'bg-status-ok' : timerPct > 25 ? 'bg-status-warning' : 'bg-status-critical'
            }`}
            style={{ width: `${timerPct}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}
      {timeLimit > 0 && (
        <div className="text-right font-mono text-sm text-text-secondary">{timeLeft}s</div>
      )}

      {/* Instructions */}
      <p className="text-sm text-text-secondary text-center">
        Click on the broken connections{' '}
        <span className="text-status-critical font-semibold">(red)</span> to restore the circuit.
        Connect all nodes to restore power.
      </p>

      {/* Progress */}
      <div className="text-center font-mono text-xs text-text-muted">
        {repairedSet.size} / {brokenConnections.length} connections repaired
      </div>

      {/* SVG Circuit */}
      <div className="flex justify-center">
        <svg
          width="380"
          height="240"
          viewBox="0 0 380 240"
          className="rounded-lg bg-game-elevated border border-game-border"
        >
          {/* Connections */}
          {CONNECTIONS.map((conn, idx) => {
            const a = nodePos(conn.from);
            const b = nodePos(conn.to);
            const isBroken = brokenConnections.includes(idx);
            const isRepaired = repairedSet.has(idx);
            const isHovered = hoveredConn === idx;

            if (!isBroken || isRepaired) {
              return (
                <line
                  key={idx}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={isRepaired ? '#10B981' : '#3B4D6B'}
                  strokeWidth={isRepaired ? 3 : 1.5}
                  opacity={isRepaired ? 1 : 0.4}
                />
              );
            }

            // Broken, not yet repaired
            return (
              <g key={idx}>
                {/* Wide transparent hitbox */}
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="transparent"
                  strokeWidth={16}
                  style={{ cursor: 'pointer' }}
                  onClick={() => handleClickConnection(idx)}
                  onMouseEnter={() => setHoveredConn(idx)}
                  onMouseLeave={() => setHoveredConn(null)}
                />
                {/* Visible broken line */}
                <line
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={isHovered ? '#FF6B6B' : '#EF4444'}
                  strokeWidth={2}
                  strokeDasharray="6 4"
                  style={{ cursor: 'pointer', pointerEvents: 'none' }}
                />
              </g>
            );
          })}

          {/* Nodes */}
          {Array.from({ length: 12 }, (_, i) => {
            const { x, y } = nodePos(i);
            let fill = '#1E293B';
            let stroke = '#4A6480';
            if (i === 0) { fill = '#10B981'; stroke = '#10B981'; }
            if (i === 11) { fill = '#F59E0B'; stroke = '#F59E0B'; }

            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={8}
                fill={fill}
                stroke={stroke}
                strokeWidth={2}
              />
            );
          })}

          {/* Source / Target labels */}
          <text x={60} y={35} textAnchor="middle" fontSize={9} fill="#10B981" fontFamily="monospace">
            SRC
          </text>
          <text x={300} y={210} textAnchor="middle" fontSize={9} fill="#F59E0B" fontFamily="monospace">
            TGT
          </text>
        </svg>
      </div>

      {/* All repaired flash */}
      {allRepaired && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center text-status-ok font-display font-bold text-lg"
        >
          CIRCUIT RESTORED!
        </motion.div>
      )}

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

export default CircuitReconnect;
