// ComponentReplace.tsx — Component identification minigame: select faulty components for replacement

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Zap, Cpu, Target, Settings, Activity, Gauge,
  Layers, Shield, CheckCircle2,
} from 'lucide-react';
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

type IconName = 'Zap' | 'Cpu' | 'Target' | 'Settings' | 'Activity' | 'Gauge' | 'Layers' | 'Shield';

interface ComponentDef {
  id: string;
  name: string;
  icon: IconName;
}

const ALL_COMPONENTS: ComponentDef[] = [
  { id: 'dm',  name: 'Drive Motor',      icon: 'Zap'      },
  { id: 'cb',  name: 'Control PCB',      icon: 'Cpu'      },
  { id: 'pe',  name: 'Position Encoder', icon: 'Target'   },
  { id: 'ga',  name: 'Gear Assembly',    icon: 'Settings' },
  { id: 'db',  name: 'Drive Belt',       icon: 'Activity' },
  { id: 'pv',  name: 'Pressure Valve',   icon: 'Gauge'    },
  { id: 'em',  name: 'Encoder Module',   icon: 'Layers'   },
  { id: 'sr',  name: 'Safety Relay',     icon: 'Shield'   },
  { id: 'mc',  name: 'Motor Contactor',  icon: 'Zap'      },
  { id: 'pl',  name: 'PLC Module',       icon: 'Cpu'      },
];

const FAULT_SETS: Record<MinigameDifficulty, { shown: number; faulty: number[] }> = {
  easy:   { shown: 6,  faulty: [0, 3] },
  medium: { shown: 8,  faulty: [1, 4, 6] },
  hard:   { shown: 8,  faulty: [0, 2, 5] },
  expert: { shown: 10, faulty: [1, 3, 6, 8] },
};

const MAX_ATTEMPTS: Record<MinigameDifficulty, number> = {
  easy: 2,
  medium: 2,
  hard: 2,
  expert: 1,
};

const ICON_MAP: Record<IconName, React.ElementType> = {
  Zap: Zap,
  Cpu: Cpu,
  Target: Target,
  Settings: Settings,
  Activity: Activity,
  Gauge: Gauge,
  Layers: Layers,
  Shield: Shield,
};

// Deterministic wear values for display
function getWear(index: number, isFaulty: boolean, difficulty: MinigameDifficulty): number {
  if (!isFaulty) {
    // Normal: 40–70% wear
    return 40 + ((index * 7 + 13) % 31);
  }
  // Faulty wear values by difficulty
  if (difficulty === 'hard') return 92 + (index % 5);     // 92–96%
  if (difficulty === 'expert') return 72 + (index % 4);   // 72–75% — subtle
  return 88 + (index % 10);                                // easy/medium: 88–97%
}

export function ComponentReplace({ difficulty, onComplete, onForfeit }: MinigameProps): React.ReactElement {
  const { shown, faulty: faultyIndices } = FAULT_SETS[difficulty];
  const timeLimit = TIME_LIMITS[difficulty];
  const maxAttempts = MAX_ATTEMPTS[difficulty];

  const components = ALL_COMPONENTS.slice(0, shown);
  const faultySet = new Set(faultyIndices);

  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [attempts, setAttempts] = useState(maxAttempts);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [firstAttempt, setFirstAttempt] = useState(true);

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
    if (timeLimit === 0) return;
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
  }, [timeLimit, timeLeft, handleComplete]);

  const toggleSelect = (index: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const handleSubmit = () => {
    // Check exact match
    const selectedArr = Array.from(selected).sort();
    const faultyArr = Array.from(faultySet).sort();
    const correct =
      selectedArr.length === faultyArr.length &&
      selectedArr.every((v, i) => v === faultyArr[i]);

    if (correct) {
      handleComplete(firstAttempt ? 'perfect' : 'success');
    } else {
      const newAttempts = attempts - 1;
      setAttempts(newAttempts);
      setFirstAttempt(false);
      if (newAttempts <= 0) {
        setFeedback('INCORRECT — no attempts remaining');
        setTimeout(() => handleComplete('fail'), 800);
      } else {
        setFeedback(`INCORRECT — ${newAttempts} attempt${newAttempts > 1 ? 's' : ''} remaining`);
        setTimeout(() => setFeedback(null), 2000);
      }
    }
  };

  const timerPct = timeLimit > 0 ? (timeLeft / timeLimit) * 100 : 100;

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
        Identify and select the{' '}
        <span className="text-status-critical font-semibold">FAULTY</span> components that require
        replacement. Check wear indicators carefully.
      </p>

      {/* Feedback */}
      {feedback && (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center text-status-warning font-mono text-sm font-bold bg-status-warning/10 border border-status-warning/30 rounded px-3 py-2"
        >
          {feedback}
        </motion.div>
      )}

      {/* Component grid */}
      <div className="grid grid-cols-2 gap-2">
        {components.map((comp, idx) => {
          const isFaulty = faultySet.has(idx);
          const isSelected = selected.has(idx);
          const wear = getWear(idx, isFaulty, difficulty);
          const IconComp = ICON_MAP[comp.icon];

          // Badge visibility based on difficulty
          const showBadge = difficulty === 'easy' || difficulty === 'medium';
          const showWearBar = difficulty === 'hard' || difficulty === 'expert';
          const badgeText = difficulty === 'easy' ? 'FAULT' : 'ANOMALY';
          const badgeColor = difficulty === 'easy'
            ? 'bg-status-critical/20 text-status-critical border border-status-critical/40'
            : 'bg-status-warning/20 text-status-warning border border-status-warning/40';

          const wearBarColor =
            wear >= 90 ? 'bg-status-critical' :
            wear >= 75 ? 'bg-status-warning' :
            'bg-status-ok';

          return (
            <motion.button
              key={comp.id}
              onClick={() => toggleSelect(idx)}
              whileTap={{ scale: 0.97 }}
              className={`relative p-3 rounded-lg border text-left transition-all ${
                isSelected
                  ? 'border-accent-bright bg-accent-bright/10'
                  : isFaulty && difficulty === 'easy'
                  ? 'border-status-critical/40 bg-status-critical/5 hover:border-status-critical/60'
                  : isFaulty && difficulty === 'medium'
                  ? 'border-status-warning/40 bg-status-warning/5 hover:border-status-warning/60'
                  : 'border-game-border bg-game-elevated hover:border-game-border/80'
              }`}
            >
              <div className="flex items-start gap-2">
                <div className={`p-1.5 rounded ${isSelected ? 'text-accent-bright' : 'text-text-secondary'}`}>
                  <IconComp size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-xs font-semibold text-text-primary truncate">{comp.name}</div>

                  {/* Wear bar */}
                  {(showWearBar || !showBadge) && (
                    <div className="mt-1">
                      <div className="flex justify-between items-center mb-0.5">
                        <span className="text-xs text-text-muted font-mono">WEAR</span>
                        <span className={`text-xs font-mono font-bold ${wearBarColor.replace('bg-', 'text-')}`}>
                          {wear}%
                        </span>
                      </div>
                      <div className="h-1.5 bg-game-bg rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${wearBarColor}`}
                          style={{ width: `${wear}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Fault badge */}
                  {showBadge && isFaulty && (
                    <span className={`inline-block mt-1 px-1.5 py-0.5 text-xs font-mono font-bold rounded ${badgeColor}`}>
                      {badgeText}
                    </span>
                  )}
                </div>

                {/* Selected check */}
                {isSelected && (
                  <CheckCircle2 size={14} className="text-accent-bright flex-shrink-0 mt-0.5" />
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Selection count + attempts */}
      <div className="flex justify-between items-center px-1">
        <span className="text-xs font-mono text-text-muted">
          {selected.size} selected
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted font-mono">ATTEMPTS:</span>
          {Array.from({ length: maxAttempts }, (_, i) => (
            <div
              key={i}
              className={`w-2.5 h-2.5 rounded-full border ${
                i < attempts ? 'bg-accent-bright border-accent-bright' : 'bg-transparent border-game-border'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Submit button */}
      <button
        onClick={handleSubmit}
        disabled={selected.size === 0 || completedRef.current}
        className={`w-full py-3 rounded-lg font-display font-bold text-sm tracking-widest transition-all ${
          selected.size > 0 && !completedRef.current
            ? 'bg-accent-bright/10 hover:bg-accent-bright/20 border border-accent-bright text-accent-bright active:scale-95'
            : 'bg-game-elevated border border-game-border text-text-muted cursor-not-allowed opacity-50'
        }`}
      >
        SUBMIT SELECTION
      </button>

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

export default ComponentReplace;
