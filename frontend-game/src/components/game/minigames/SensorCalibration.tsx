// SensorCalibration.tsx — Multi-slider calibration minigame: adjust sliders to match target ranges

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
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

interface SliderDef {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  initialValue: number;
  targetMin: number;
  targetMax: number;
}

const SLIDERS_BY_DIFFICULTY: Record<MinigameDifficulty, SliderDef[]> = {
  easy: [
    { id: 'gain', label: 'GAIN',   unit: '%', min: 0, max: 100, initialValue: 28, targetMin: 55, targetMax: 75 },
    { id: 'off',  label: 'OFFSET', unit: 'V', min: 0, max: 100, initialValue: 82, targetMin: 40, targetMax: 60 },
  ],
  medium: [
    { id: 'gain', label: 'GAIN',   unit: '%', min: 0, max: 100, initialValue: 28, targetMin: 60, targetMax: 70 },
    { id: 'off',  label: 'OFFSET', unit: 'V', min: 0, max: 100, initialValue: 82, targetMin: 45, targetMax: 55 },
  ],
  hard: [
    { id: 'gain', label: 'GAIN',       unit: '%',  min: 0, max: 100, initialValue: 28, targetMin: 60, targetMax: 70 },
    { id: 'off',  label: 'OFFSET',     unit: 'V',  min: 0, max: 100, initialValue: 82, targetMin: 45, targetMax: 55 },
    { id: 'temp', label: 'TEMP COMP',  unit: '°C', min: 0, max: 100, initialValue: 15, targetMin: 48, targetMax: 58 },
  ],
  expert: [
    { id: 'gain', label: 'GAIN',       unit: '%',  min: 0, max: 100, initialValue: 28, targetMin: 62, targetMax: 68 },
    { id: 'off',  label: 'OFFSET',     unit: 'V',  min: 0, max: 100, initialValue: 82, targetMin: 47, targetMax: 53 },
    { id: 'temp', label: 'TEMP COMP',  unit: '°C', min: 0, max: 100, initialValue: 15, targetMin: 50, targetMax: 56 },
  ],
};

function isInRange(value: number, def: SliderDef): boolean {
  return value >= def.targetMin && value <= def.targetMax;
}

function isCentered(value: number, def: SliderDef): boolean {
  const center = (def.targetMin + def.targetMax) / 2;
  const halfWidth = (def.targetMax - def.targetMin) / 2;
  return Math.abs(value - center) <= halfWidth * 0.5;
}

export function SensorCalibration({ difficulty, onComplete, onForfeit }: MinigameProps): React.ReactElement {
  const sliders = SLIDERS_BY_DIFFICULTY[difficulty];
  const timeLimit = TIME_LIMITS[difficulty];

  const initialValues = Object.fromEntries(sliders.map((s) => [s.id, s.initialValue]));
  const [values, setValues] = useState<Record<string, number>>(initialValues);
  const [timeLeft, setTimeLeft] = useState(timeLimit);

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

  const allInRange = sliders.every((s) => isInRange(values[s.id], s));

  const handleCalibrate = () => {
    if (!allInRange) return;
    const allCentered = sliders.every((s) => isCentered(values[s.id], s));
    handleComplete(allCentered ? 'perfect' : 'success');
  };

  const timerPct = timeLimit > 0 ? (timeLeft / timeLimit) * 100 : 100;

  return (
    <div className="flex flex-col gap-4">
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
        Adjust each sensor parameter into the{' '}
        <span className="text-status-ok font-semibold">GREEN</span> target zone.
        All sensors must be in range simultaneously.
      </p>

      {/* Sliders */}
      <div className="flex flex-col gap-5">
        {sliders.map((def) => {
          const val = values[def.id];
          const inRange = isInRange(val, def);
          const pct = ((val - def.min) / (def.max - def.min)) * 100;
          const targetLeftPct = ((def.targetMin - def.min) / (def.max - def.min)) * 100;
          const targetWidthPct = ((def.targetMax - def.targetMin) / (def.max - def.min)) * 100;

          return (
            <div key={def.id} className="flex flex-col gap-1">
              {/* Label row */}
              <div className="flex justify-between items-center">
                <span className="font-mono text-sm text-text-primary font-semibold">{def.label}</span>
                <div className="flex items-center gap-2">
                  <span className={`font-mono text-sm font-bold ${inRange ? 'text-status-ok' : 'text-text-secondary'}`}>
                    {val.toFixed(0)}{def.unit}
                  </span>
                  {inRange ? (
                    <CheckCircle2 size={16} className="text-status-ok" />
                  ) : (
                    <XCircle size={16} className="text-status-critical" />
                  )}
                </div>
              </div>

              {/* Target range hint */}
              <div className="text-xs text-text-muted font-mono">
                Target: {def.targetMin}–{def.targetMax}{def.unit}
              </div>

              {/* Track */}
              <div className="relative h-6 flex items-center">
                {/* Track background */}
                <div className="absolute inset-x-0 h-2 bg-game-elevated rounded-full" />
                {/* Green target zone */}
                <div
                  className="absolute h-2 bg-status-ok/30 rounded"
                  style={{ left: `${targetLeftPct}%`, width: `${targetWidthPct}%` }}
                />
                {/* Green zone border */}
                <div
                  className="absolute h-2 border border-status-ok/60 rounded"
                  style={{ left: `${targetLeftPct}%`, width: `${targetWidthPct}%` }}
                />
                {/* Fill indicator */}
                <div
                  className={`absolute h-2 rounded-full transition-all ${inRange ? 'bg-status-ok/60' : 'bg-accent-bright/40'}`}
                  style={{ width: `${pct}%` }}
                />
                {/* Input range */}
                <input
                  type="range"
                  min={def.min}
                  max={def.max}
                  value={val}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [def.id]: Number(e.target.value) }))
                  }
                  className="absolute inset-x-0 w-full opacity-0 h-6 cursor-pointer"
                  style={{ zIndex: 10 }}
                />
                {/* Thumb indicator */}
                <div
                  className={`absolute w-4 h-4 rounded-full border-2 shadow-lg transition-colors pointer-events-none ${
                    inRange ? 'bg-status-ok border-white' : 'bg-white border-game-border'
                  }`}
                  style={{ left: `calc(${pct}% - 8px)` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Calibrate button */}
      <div className="flex justify-center mt-2">
        <button
          onClick={handleCalibrate}
          disabled={!allInRange}
          className={`px-8 py-3 rounded-lg font-display font-bold text-sm tracking-widest transition-all ${
            allInRange
              ? 'bg-status-ok/20 hover:bg-status-ok/30 border border-status-ok text-status-ok active:scale-95'
              : 'bg-game-elevated border border-game-border text-text-muted cursor-not-allowed opacity-50'
          }`}
        >
          CALIBRATE
        </button>
      </div>

      {/* Status */}
      <div className="text-center text-xs font-mono text-text-muted">
        {sliders.filter((s) => isInRange(values[s.id], s)).length}/{sliders.length} sensors in range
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

export default SensorCalibration;
