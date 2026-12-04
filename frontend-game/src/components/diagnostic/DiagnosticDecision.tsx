// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Diagnostic Decision Panel
// Player selects the fault diagnosis from collected evidence
// ============================================================

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, ArrowRight, Activity } from 'lucide-react';
import { useDiagnosticStore } from '../../game/state/diagnosticStore';
import { useGameStore } from '../../game/state/gameStore';
import { Button } from '../ui/Button';

export function DiagnosticDecision() {
  const {
    activeScenario,
    session,
    collectedEvidence,
    submitDiagnosis,
    openInvestigationPanel,
  } = useDiagnosticStore();
  const { gameTime } = useGameStore();
  const [selected, setSelected] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!activeScenario || !session) return null;

  const collectedIds = new Set(
    collectedEvidence.filter((e) => e.discoveredAt !== null).map((e) => e.id)
  );

  function handleSubmit() {
    if (!selected) return;
    submitDiagnosis(selected, gameTime);
    setSubmitted(true);
  }

  const submittedOption = submitted && selected
    ? activeScenario!.diagnosisOptions.find((d) => d.id === selected)
    : null;

  const isCorrect = submittedOption?.isCorrect ?? false;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-game-border bg-game-elevated/60 shrink-0">
        <div className="text-[9px] font-mono tracking-[0.2em] text-text-muted uppercase">
          Fault Diagnosis
        </div>
        <div className="text-xs font-display font-bold text-text-primary mt-0.5">
          Submit Your Assessment
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Collected evidence summary */}
        {collectedEvidence.filter((e) => e.discoveredAt !== null).length > 0 && (
          <div className="rounded-lg border border-game-border bg-game-bg/40 p-3">
            <div className="text-[9px] font-mono tracking-widest text-text-muted uppercase mb-2">
              Evidence Summary
            </div>
            <div className="space-y-1">
              {collectedEvidence
                .filter((e) => e.discoveredAt !== null)
                .map((e) => (
                  <div key={e.id} className="flex items-center gap-2">
                    <Activity size={9} className="text-accent shrink-0" />
                    <span className="text-[10px] font-mono text-text-secondary leading-tight">
                      {e.title}
                      {e.anomalyValue && (
                        <span className="text-status-critical ml-1">({e.anomalyValue})</span>
                      )}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Result panel after submission */}
        <AnimatePresence>
          {submitted && submittedOption && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`rounded-lg border p-4 ${
                isCorrect
                  ? 'border-status-ok/40 bg-status-ok/8'
                  : 'border-status-critical/40 bg-status-critical/8'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                {isCorrect
                  ? <CheckCircle2 size={16} className="text-status-ok" />
                  : <XCircle size={16} className="text-status-critical" />
                }
                <span className={`text-sm font-display font-bold ${
                  isCorrect ? 'text-status-ok' : 'text-status-critical'
                }`}>
                  {isCorrect ? 'CORRECT — Proceeding to Intervention' : 'INCORRECT ASSESSMENT'}
                </span>
              </div>
              {!isCorrect && submittedOption.incorrectFeedback && (
                <p className="text-xs font-mono text-text-secondary leading-relaxed">
                  {submittedOption.incorrectFeedback}
                </p>
              )}
              {!isCorrect && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                  onClick={() => { setSubmitted(false); setSelected(null); }}
                >
                  Re-evaluate
                </Button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Diagnosis options */}
        {!submitted && (
          <div className="space-y-2">
            <div className="text-[9px] font-mono tracking-widest text-text-muted uppercase">
              Select Diagnosis
            </div>
            {activeScenario.diagnosisOptions.map((option) => {
              const supportCount = option.supportingEvidenceIds.filter((id) =>
                collectedIds.has(id)
              ).length;
              const isSelected = selected === option.id;

              return (
                <motion.button
                  key={option.id}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelected(option.id)}
                  className={`w-full text-left rounded-lg border p-3 transition-all ${
                    isSelected
                      ? 'border-accent bg-accent/10'
                      : 'border-game-border bg-game-elevated/40 hover:border-accent/40 hover:bg-accent/5'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {/* Radio dot */}
                    <div className={`mt-0.5 shrink-0 w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isSelected ? 'border-accent bg-accent' : 'border-game-border'
                    }`}>
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-mono font-semibold text-text-primary leading-tight">
                        {option.label}
                      </div>
                      <p className="text-[10px] font-mono text-text-secondary mt-1 leading-relaxed">
                        {option.description}
                      </p>
                      {supportCount > 0 && (
                        <div className="mt-1.5 text-[9px] font-mono text-accent-bright">
                          {supportCount} piece{supportCount > 1 ? 's' : ''} of evidence support{supportCount === 1 ? 's' : ''} this
                        </div>
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </div>

      {/* Submit */}
      {!submitted && (
        <div className="shrink-0 p-3 border-t border-game-border bg-game-elevated/60">
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={openInvestigationPanel}
            >
              Back
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              glow={!!selected}
              disabled={!selected}
              onClick={handleSubmit}
              icon={<ArrowRight size={14} />}
            >
              Submit Diagnosis
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
