// ConveyorRestore.tsx — Conveyor sequence minigame: rearrange shuffled segments into correct order

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Zap, ArrowRightLeft, CheckCircle2 } from 'lucide-react';
import type { MinigameDifficulty, RepairOutcome } from '../../../game/types';

interface MinigameProps {
  difficulty: MinigameDifficulty;
  onComplete: (outcome: RepairOutcome) => void;
  onForfeit: () => void;
}

const TIME_LIMITS: Record<MinigameDifficulty, number> = {
  easy: 0,
  medium: 0,
  hard: 60,
  expert: 45,
};

const MAX_ATTEMPTS: Record<MinigameDifficulty, number> = {
  easy: 3,
  medium: 2,
  hard: 2,
  expert: 1,
};

type SegmentKey = 'INTAKE' | 'DRIVE-A' | 'TRANSFER' | 'DRIVE-B' | 'EXIT';

const CORRECT_ORDER: SegmentKey[] = ['INTAKE', 'DRIVE-A', 'TRANSFER', 'DRIVE-B', 'EXIT'];

const SEGMENT_ICONS: Record<SegmentKey, React.ElementType> = {
  'INTAKE':    ChevronRight,
  'DRIVE-A':   Zap,
  'TRANSFER':  ArrowRightLeft,
  'DRIVE-B':   Zap,
  'EXIT':      CheckCircle2,
};

const SEGMENT_DESC: Record<SegmentKey, string> = {
  'INTAKE':    'Feed Input',
  'DRIVE-A':   'Primary Drive',
  'TRANSFER':  'Transfer Zone',
  'DRIVE-B':   'Secondary Drive',
  'EXIT':      'Exit Gate',
};

const SEGMENT_COLORS: Record<SegmentKey, string> = {
  'INTAKE':   'text-blue-400',
  'DRIVE-A':  'text-status-warning',
  'TRANSFER': 'text-purple-400',
  'DRIVE-B':  'text-status-warning',
  'EXIT':     'text-status-ok',
};

const INITIAL_ORDERS: Record<MinigameDifficulty, SegmentKey[]> = {
  easy:   ['DRIVE-A', 'INTAKE', 'TRANSFER', 'DRIVE-B', 'EXIT'],
  medium: ['TRANSFER', 'DRIVE-A', 'INTAKE', 'DRIVE-B', 'EXIT'],
  hard:   ['EXIT', 'DRIVE-B', 'INTAKE', 'TRANSFER', 'DRIVE-A'],
  expert: ['EXIT', 'DRIVE-B', 'TRANSFER', 'DRIVE-A', 'INTAKE'],
};

export function ConveyorRestore({ difficulty, onComplete, onForfeit }: MinigameProps): React.ReactElement {
  const timeLimit = TIME_LIMITS[difficulty];
  const maxAttempts = MAX_ATTEMPTS[difficulty];

  const [order, setOrder] = useState<SegmentKey[]>([...INITIAL_ORDERS[difficulty]]);
  const [selected, setSelected] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(maxAttempts);
  const [timeLeft, setTimeLeft] = useState(timeLimit);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [mistakesMade, setMistakesMade] = useState(false);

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

  const handleClickSegment = (index: number) => {
    if (completedRef.current) return;
    if (selected === null) {
      setSelected(index);
    } else if (selected === index) {
      setSelected(null);
    } else {
      // Swap
      const newOrder = [...order];
      [newOrder[selected], newOrder[index]] = [newOrder[index], newOrder[selected]];
      setOrder(newOrder);
      setSelected(null);
    }
  };

  const countCorrect = (currentOrder: SegmentKey[]): number =>
    currentOrder.filter((seg, i) => seg === CORRECT_ORDER[i]).length;

  const handleVerify = () => {
    const correct = countCorrect(order);

    if (correct === 5) {
      handleComplete(mistakesMade ? 'success' : 'perfect');
    } else if (correct === 4) {
      handleComplete('partial');
    } else {
      const newAttempts = attempts - 1;
      setAttempts(newAttempts);
      setMistakesMade(true);
      if (newAttempts <= 0) {
        setFeedback(`${correct}/5 correct — no attempts remaining`);
        setTimeout(() => handleComplete('fail'), 800);
      } else {
        setFeedback(`${correct}/5 correct — try again (${newAttempts} left)`);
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
        Arrange the conveyor segments in the correct operational sequence.
        Click to select, then click another to swap.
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

      {/* Segment tiles */}
      <div className="flex flex-col gap-2">
        {order.map((seg, idx) => {
          const isCorrect = seg === CORRECT_ORDER[idx];
          const isSelected = selected === idx;
          const IconComp = SEGMENT_ICONS[seg];
          const colorClass = SEGMENT_COLORS[seg];

          return (
            <motion.button
              key={`${seg}-${idx}`}
              onClick={() => handleClickSegment(idx)}
              whileTap={{ scale: 0.98 }}
              animate={{ scale: isSelected ? 1.02 : 1 }}
              transition={{ duration: 0.1 }}
              className={`flex items-center gap-3 w-full h-14 px-4 rounded-lg border transition-all ${
                isSelected
                  ? 'border-accent-bright bg-accent-bright/10 shadow-lg'
                  : isCorrect
                  ? 'border-status-ok/30 bg-status-ok/5 hover:bg-status-ok/10'
                  : 'border-game-border bg-game-elevated hover:border-game-border/60'
              }`}
            >
              {/* Position circle */}
              <div
                className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-bold border ${
                  isCorrect
                    ? 'bg-status-ok/20 border-status-ok/40 text-status-ok'
                    : isSelected
                    ? 'bg-accent-bright/20 border-accent-bright text-accent-bright'
                    : 'bg-game-bg border-game-border text-text-muted'
                }`}
              >
                {idx + 1}
              </div>

              {/* Icon */}
              <div className={`flex-shrink-0 ${colorClass}`}>
                <IconComp size={18} />
              </div>

              {/* Name + description */}
              <div className="flex-1 text-left min-w-0">
                <div className={`font-mono text-sm font-semibold ${isSelected ? 'text-accent-bright' : 'text-text-primary'}`}>
                  {seg}
                </div>
                <div className="text-xs text-text-muted font-mono">{SEGMENT_DESC[seg]}</div>
              </div>

              {/* Connector arrow */}
              <div className="flex-shrink-0 text-text-muted">
                <ChevronRight size={16} />
              </div>

              {/* Correct indicator */}
              {isCorrect && (
                <div className="flex-shrink-0">
                  <CheckCircle2 size={14} className="text-status-ok" />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Attempts + correct count */}
      <div className="flex justify-between items-center px-1">
        <span className="text-xs font-mono text-text-muted">
          {countCorrect(order)}/5 in position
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

      {/* Verify button */}
      <button
        onClick={handleVerify}
        disabled={completedRef.current}
        className="w-full py-3 rounded-lg font-display font-bold text-sm tracking-widest transition-all bg-accent-bright/10 hover:bg-accent-bright/20 border border-accent-bright text-accent-bright active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        VERIFY SEQUENCE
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

export default ConveyorRestore;
