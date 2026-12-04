// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Intervention Selection Panel
// Player selects and executes a maintenance intervention
// ============================================================

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Zap, Clock, ArrowRight } from 'lucide-react';
import { useDiagnosticStore } from '../../game/state/diagnosticStore';
import { useGameStore } from '../../game/state/gameStore';
import { Button } from '../ui/Button';
import type { InterventionOption } from '../../game/types';

function realDuration(durationMinutes: number): number {
  return Math.max(3000, Math.min(durationMinutes * 500, 10000));
}

function formatCost(n: number) {
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n}`;
}

export function InterventionPanel() {
  const {
    activeScenario,
    session,
    submitIntervention,
    completeIntervention,
    completeScenario,
  } = useDiagnosticStore();
  const { gameTime } = useGameStore();

  const [selected, setSelected] = useState<string | null>(null);
  const [executing, setExecuting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [outcome, setOutcome] = useState<{ success: boolean; message?: string } | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  if (!activeScenario || !session) return null;

  const confirmedDiagnosisId = session.submittedDiagnosisId;
  const diagnosisOption = activeScenario.diagnosisOptions.find(
    (d) => d.id === confirmedDiagnosisId
  );

  function handleExecute() {
    if (!selected || !activeScenario) return;
    const opt = activeScenario.interventionOptions.find((o) => o.id === selected);
    if (!opt) return;

    submitIntervention(selected, gameTime);
    setExecuting(true);
    setProgress(0);

    const totalMs = realDuration(opt.durationMinutes);
    const tickMs = 100;
    const ticksTotal = totalMs / tickMs;
    let ticks = 0;

    intervalRef.current = setInterval(() => {
      ticks++;
      setProgress(Math.min(100, (ticks / ticksTotal) * 100));
      if (ticks >= ticksTotal) {
        if (intervalRef.current) clearInterval(intervalRef.current);
      }
    }, tickMs);

    timeoutRef.current = setTimeout(() => {
      const success = opt.isCorrect;
      completeIntervention(success, gameTime);
      completeScenario(success);
      setExecuting(false);
      setCompleted(true);
      setProgress(100);
      setOutcome({
        success,
        message: success ? undefined : opt.incorrectEffect?.message,
      });
    }, totalMs);
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-game-border bg-game-elevated/60 shrink-0">
        <div className="text-[9px] font-mono tracking-[0.2em] text-text-muted uppercase">
          Maintenance Intervention
        </div>
        <div className="text-xs font-display font-bold text-text-primary mt-0.5">
          Select Maintenance Action
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Confirmed diagnosis badge */}
        {diagnosisOption && (
          <div className="rounded-lg border border-status-ok/30 bg-status-ok/8 px-3 py-2 flex items-center gap-2">
            <CheckCircle2 size={12} className="text-status-ok shrink-0" />
            <div>
              <div className="text-[9px] font-mono text-status-ok tracking-widest">CONFIRMED DIAGNOSIS</div>
              <div className="text-xs font-mono font-semibold text-text-primary mt-0.5">
                {diagnosisOption.label}
              </div>
            </div>
          </div>
        )}

        {/* Outcome card */}
        <AnimatePresence>
          {completed && outcome && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`rounded-lg border p-4 ${
                outcome.success
                  ? 'border-status-ok/40 bg-status-ok/8'
                  : 'border-status-critical/40 bg-status-critical/8'
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                {outcome.success
                  ? <CheckCircle2 size={16} className="text-status-ok" />
                  : <XCircle size={16} className="text-status-critical" />
                }
                <span className={`text-sm font-display font-bold ${
                  outcome.success ? 'text-status-ok' : 'text-status-critical'
                }`}>
                  {outcome.success ? 'INTERVENTION SUCCESSFUL' : 'INTERVENTION FAILED'}
                </span>
              </div>
              {outcome.success ? (
                <p className="text-[10px] font-mono text-text-secondary leading-relaxed">
                  Repair complete. Station health and anomaly scores are improving.
                </p>
              ) : (
                <p className="text-[10px] font-mono text-text-secondary leading-relaxed">
                  {outcome.message ?? 'The intervention did not resolve the fault.'}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress bar during execution */}
        <AnimatePresence>
          {executing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-lg border border-accent/30 bg-accent/5 p-3"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <Zap size={12} className="text-accent animate-pulse" />
                  <span className="text-[10px] font-mono text-accent tracking-widest">
                    EXECUTING INTERVENTION
                  </span>
                </div>
                <span className="text-[10px] font-mono text-text-muted tabular-nums">
                  {Math.round(progress)}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-game-bg overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${progress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Intervention options */}
        {!executing && !completed && (
          <div className="space-y-2">
            <div className="text-[9px] font-mono tracking-widest text-text-muted uppercase">
              Available Actions
            </div>
            {activeScenario.interventionOptions.map((opt: InterventionOption) => {
              const isSelected = selected === opt.id;
              return (
                <motion.button
                  key={opt.id}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelected(opt.id)}
                  className={`w-full text-left rounded-lg border p-3 transition-all ${
                    isSelected
                      ? 'border-accent bg-accent/10'
                      : 'border-game-border bg-game-elevated/40 hover:border-accent/40 hover:bg-accent/5'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div className={`mt-0.5 shrink-0 w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isSelected ? 'border-accent bg-accent' : 'border-game-border'
                    }`}>
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-mono font-semibold text-text-primary leading-tight">
                        {opt.label}
                      </div>
                      <p className="text-[10px] font-mono text-text-secondary mt-1 leading-relaxed">
                        {opt.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="flex items-center gap-1 text-[9px] font-mono text-text-muted px-1.5 py-0.5 rounded bg-game-bg border border-game-border">
                          <Clock size={9} />
                          {opt.durationMinutes} min
                        </span>
                        <span className="text-[9px] font-mono text-text-muted px-1.5 py-0.5 rounded bg-game-bg border border-game-border">
                          {formatCost(opt.estimatedCost)}
                        </span>
                        {opt.requiresMechanic && (
                          <span className="text-[9px] font-mono text-status-warning px-1.5 py-0.5 rounded bg-status-warning/10 border border-status-warning/30">
                            Mechanic required
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {/* Execute button */}
      {!executing && !completed && (
        <div className="shrink-0 p-3 border-t border-game-border bg-game-elevated/60">
          <Button
            variant="primary"
            className="w-full"
            glow={!!selected}
            disabled={!selected}
            onClick={handleExecute}
            icon={<ArrowRight size={14} />}
          >
            Execute Intervention
          </Button>
        </div>
      )}
    </div>
  );
}
