// MinigameHost.tsx — Orchestrates all minigame overlays, applies repair outcomes to game state

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Settings, Activity, Package, ArrowRight,
  CheckCircle2, AlertTriangle, XCircle, X,
} from 'lucide-react';
import { useGameStore } from '../../../game/state/gameStore';
import { useFactoryStore } from '../../../game/state/factoryStore';
import { usePersonnelStore } from '../../../game/state/personnelStore';
import { useEconomyStore } from '../../../game/state/economyStore';
import { RepairEngine } from '../../../game/engine/RepairEngine';
import type { RepairOutcome, MinigameType } from '../../../game/types';
import { CircuitReconnect } from './CircuitReconnect';
import { MechanicalAlignment } from './MechanicalAlignment';
import { SensorCalibration } from './SensorCalibration';
import { ComponentReplace } from './ComponentReplace';
import { ConveyorRestore } from './ConveyorRestore';

const TITLES: Record<MinigameType, string> = {
  circuit_reconnect:    'CIRCUIT RECONNECTION',
  mechanical_alignment: 'MECHANICAL ALIGNMENT',
  sensor_calibration:   'SENSOR CALIBRATION',
  component_replace:    'COMPONENT REPLACEMENT',
  conveyor_restore:     'CONVEYOR RESTORATION',
};

const TYPE_ICONS: Record<MinigameType, React.ReactElement> = {
  circuit_reconnect:    <Zap size={18} />,
  mechanical_alignment: <Settings size={18} />,
  sensor_calibration:   <Activity size={18} />,
  component_replace:    <Package size={18} />,
  conveyor_restore:     <ArrowRight size={18} />,
};

const OUTCOME_TITLES: Record<RepairOutcome, string> = {
  perfect: 'PERFECT REPAIR',
  success: 'REPAIR COMPLETE',
  partial: 'PARTIAL REPAIR',
  fail:    'REPAIR FAILED',
};

const OUTCOME_DESCRIPTIONS: Record<RepairOutcome, string> = {
  perfect: 'Excellent work — maximum health & wear restored.',
  success: 'Repair complete — health and wear significantly restored.',
  partial: 'Partial fix — some health restored but wear remains high.',
  fail:    'Repair failed — minimal recovery, further damage possible.',
};

function outcomeColor(outcome: RepairOutcome): string {
  if (outcome === 'perfect' || outcome === 'success') return 'text-status-ok';
  if (outcome === 'partial') return 'text-status-warning';
  return 'text-status-critical';
}

function outcomeBg(outcome: RepairOutcome): string {
  if (outcome === 'perfect' || outcome === 'success') return 'border-status-ok/40 bg-status-ok/10';
  if (outcome === 'partial') return 'border-status-warning/40 bg-status-warning/10';
  return 'border-status-critical/40 bg-status-critical/10';
}

export function MinigameHost(): React.ReactElement | null {
  const { activeMinigame, closeMinigame, gameTime } = useGameStore();
  const incidents = useFactoryStore((s) => s.incidents);
  const technicians = usePersonnelStore((s) => s.technicians);

  const [result, setResult] = useState<RepairOutcome | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completedRef = useRef(false);

  if (!activeMinigame) return null;

  const incident = incidents.find((i) => i.id === activeMinigame.incidentId);
  const tech = technicians.find((t) => t.id === activeMinigame.techId);

  if (!incident || !tech) {
    closeMinigame();
    return null;
  }

  const handleComplete = (outcome: RepairOutcome) => {
    if (completedRef.current) return;
    completedRef.current = true;

    const effect = RepairEngine.resolveMinigame(outcome, incident, tech);

    useFactoryStore.getState().completeRepairWithOutcome(
      activeMinigame.stationId,
      incident.id,
      effect,
    );

    useEconomyStore.getState().deductRepairCost(
      incident,
      activeMinigame.techId,
      tech.type,
      gameTime,
      false,
    );

    usePersonnelStore.getState().completeTechRepair(activeMinigame.techId);

    setResult(outcome);

    closeTimerRef.current = setTimeout(() => {
      closeMinigame();
    }, 2200);
  };

  const handleForfeit = () => {
    handleComplete('fail');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
      />

      {/* Panel */}
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 300 }}
        className="relative z-10 w-full max-w-2xl mx-4 bg-game-panel border border-game-border rounded-xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-game-border bg-game-elevated">
          <div className="text-accent-bright">
            {TYPE_ICONS[activeMinigame.type]}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-display font-bold text-sm tracking-widest text-text-primary">
              {TITLES[activeMinigame.type]}
            </h2>
            <p className="text-xs text-text-muted font-mono mt-0.5">{incident.title}</p>
          </div>
          <div className="flex items-center gap-2">
            {/* Station badge */}
            <span className="font-mono text-xs px-2 py-1 rounded bg-game-bg border border-game-border text-text-secondary">
              {activeMinigame.stationId}
            </span>
            {/* Difficulty badge */}
            <span
              className={`font-mono text-xs px-2 py-1 rounded border ${
                activeMinigame.difficulty === 'expert'
                  ? 'bg-status-critical/10 border-status-critical/40 text-status-critical'
                  : activeMinigame.difficulty === 'hard'
                  ? 'bg-status-warning/10 border-status-warning/40 text-status-warning'
                  : 'bg-accent-bright/10 border-accent-bright/40 text-accent-bright'
              }`}
            >
              {activeMinigame.difficulty.toUpperCase()}
            </span>
            {/* Forfeit button */}
            {!result && (
              <button
                onClick={handleForfeit}
                className="p-1.5 rounded hover:bg-game-bg transition-colors text-text-muted hover:text-status-critical"
                title="Forfeit (counts as failed)"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="p-5">
          <AnimatePresence mode="wait">
            {result !== null ? (
              /* Result panel */
              <motion.div
                key="result"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', damping: 15, stiffness: 250 }}
                className={`flex flex-col items-center justify-center gap-4 py-8 rounded-xl border ${outcomeBg(result)}`}
              >
                <div className={outcomeColor(result)}>
                  {result === 'perfect' || result === 'success' ? (
                    <CheckCircle2 size={56} />
                  ) : result === 'partial' ? (
                    <AlertTriangle size={56} />
                  ) : (
                    <XCircle size={56} />
                  )}
                </div>
                <div className="text-center">
                  <h3 className={`font-display font-bold text-xl tracking-widest ${outcomeColor(result)}`}>
                    {OUTCOME_TITLES[result]}
                  </h3>
                  <p className="text-sm text-text-secondary mt-1 max-w-sm text-center">
                    {OUTCOME_DESCRIPTIONS[result]}
                  </p>
                </div>
                <div className="font-mono text-xs text-text-muted">
                  Closing automatically…
                </div>
              </motion.div>
            ) : (
              /* Active minigame */
              <motion.div key="minigame" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {activeMinigame.type === 'circuit_reconnect' && (
                  <CircuitReconnect
                    difficulty={activeMinigame.difficulty}
                    onComplete={handleComplete}
                    onForfeit={handleForfeit}
                  />
                )}
                {activeMinigame.type === 'mechanical_alignment' && (
                  <MechanicalAlignment
                    difficulty={activeMinigame.difficulty}
                    onComplete={handleComplete}
                    onForfeit={handleForfeit}
                  />
                )}
                {activeMinigame.type === 'sensor_calibration' && (
                  <SensorCalibration
                    difficulty={activeMinigame.difficulty}
                    onComplete={handleComplete}
                    onForfeit={handleForfeit}
                  />
                )}
                {activeMinigame.type === 'component_replace' && (
                  <ComponentReplace
                    difficulty={activeMinigame.difficulty}
                    onComplete={handleComplete}
                    onForfeit={handleForfeit}
                  />
                )}
                {activeMinigame.type === 'conveyor_restore' && (
                  <ConveyorRestore
                    difficulty={activeMinigame.difficulty}
                    onComplete={handleComplete}
                    onForfeit={handleForfeit}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

export default MinigameHost;
