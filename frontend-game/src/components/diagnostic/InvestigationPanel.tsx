// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Investigation Panel
// Guides the player through evidence collection
// ============================================================

import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, Camera, Clock, Search, CheckCircle2, ChevronRight, AlertTriangle,
} from 'lucide-react';
import { useDiagnosticStore } from '../../game/state/diagnosticStore';
import { useGameStore } from '../../game/state/gameStore';
import { Button } from '../ui/Button';
import type { EvidenceType } from '../../game/types';

const EVIDENCE_ICONS: Record<EvidenceType, React.ReactNode> = {
  sensor:     <Activity size={13} />,
  cctv:       <Camera size={13} />,
  history:    <Clock size={13} />,
  journal:    <Clock size={13} />,
  inspection: <Search size={13} />,
};

const TYPE_COLOR: Record<EvidenceType, string> = {
  sensor:     'text-accent-bright',
  cctv:       'text-purple-400',
  history:    'text-yellow-400',
  journal:    'text-yellow-500',
  inspection: 'text-cyan-400',
};

export function InvestigationPanel() {
  const {
    activeScenario,
    session,
    collectedEvidence,
    beginInvestigation,
    collectEvidence,
    openDiagnosisPanel,
    investigatingStationId,
  } = useDiagnosticStore();
  const { gameTime } = useGameStore();

  if (!activeScenario) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-3 p-6 text-center">
        <AlertTriangle size={28} className="text-text-muted opacity-50" />
        <p className="text-xs font-mono text-text-muted">No active scenario loaded.</p>
      </div>
    );
  }

  const keyEvidenceIds = activeScenario.evidence
    .filter((e) => e.isKeyEvidence)
    .map((e) => e.id);

  const collectedIds = new Set(
    collectedEvidence.filter((e) => e.discoveredAt !== null).map((e) => e.id)
  );

  const allKeyCollected = keyEvidenceIds.every((id) => collectedIds.has(id));
  const investigationStarted = session !== null;
  const diagnosisReady = allKeyCollected && session?.state === 'INVESTIGATING';

  // Phase: not started
  if (!investigationStarted) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center h-full gap-5 p-6 text-center"
      >
        <div className="rounded-full bg-accent/10 border border-accent/30 p-4">
          <Search size={24} className="text-accent-bright" />
        </div>
        <div>
          <div className="text-xs font-mono tracking-[0.15em] text-text-muted uppercase mb-1">
            Investigation Available
          </div>
          <h3 className="text-sm font-display font-bold text-text-primary leading-snug">
            {activeScenario.title}
          </h3>
          <p className="text-xs text-text-secondary mt-2 leading-relaxed max-w-xs">
            {activeScenario.description}
          </p>
        </div>
        <Button
          variant="primary"
          icon={<ChevronRight size={14} />}
          onClick={() => beginInvestigation(
            investigatingStationId ?? activeScenario.primaryFaultStation,
            gameTime
          )}
        >
          Begin Investigation
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-game-border bg-game-elevated/60 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono tracking-[0.2em] text-text-muted uppercase">
              Active Investigation
            </div>
            <div className="text-xs font-display font-bold text-text-primary mt-0.5">
              {activeScenario.title}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[9px] font-mono text-text-muted">Evidence</div>
            <div className="text-sm font-mono font-bold text-accent-bright">
              {collectedIds.size}
              <span className="text-text-muted font-normal text-xs">
                /{activeScenario.evidence.length}
              </span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-2 h-1 w-full rounded-full bg-game-bg">
          <motion.div
            className="h-full rounded-full bg-accent"
            animate={{ width: `${(collectedIds.size / Math.max(activeScenario.evidence.length, 1)) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      {/* Evidence list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {collectedEvidence.map((evidence, idx) => {
          const isCollected = evidence.discoveredAt !== null;
          const isKey = evidence.isKeyEvidence;

          return (
            <motion.div
              key={evidence.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`rounded-lg border p-3 transition-colors ${
                isCollected
                  ? isKey
                    ? 'border-accent/40 bg-accent/5'
                    : 'border-game-border bg-game-elevated/50'
                  : 'border-game-border/50 bg-game-bg/30'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {/* Icon */}
                <div className={`mt-0.5 shrink-0 ${TYPE_COLOR[evidence.type]} ${isCollected ? '' : 'opacity-40'}`}>
                  {EVIDENCE_ICONS[evidence.type]}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-mono font-semibold leading-tight ${
                      isCollected ? 'text-text-primary' : 'text-text-muted'
                    }`}>
                      {evidence.title}
                    </span>
                    {isKey && (
                      <span className="text-[8px] font-mono font-bold tracking-widest px-1.5 py-0.5 rounded border border-status-warning/50 text-status-warning bg-status-warning/10">
                        CRITICAL
                      </span>
                    )}
                    {isCollected && (
                      <CheckCircle2 size={11} className="text-status-ok ml-auto shrink-0" />
                    )}
                  </div>

                  <p className={`text-[10px] font-mono mt-1 leading-relaxed ${
                    isCollected ? 'text-text-secondary' : 'text-text-muted'
                  }`}>
                    {evidence.description}
                  </p>

                  {isCollected && (evidence.anomalyValue || evidence.normalRange) && (
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {evidence.anomalyValue && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-status-critical/10 border border-status-critical/30 text-status-critical">
                          {evidence.anomalyValue}
                        </span>
                      )}
                      {evidence.normalRange && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-game-bg text-text-muted border border-game-border">
                          {evidence.normalRange}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Inspect button */}
              {!isCollected && session?.state === 'INVESTIGATING' && (
                <div className="mt-2 flex justify-end">
                  <button
                    onClick={() => collectEvidence(evidence.id, gameTime)}
                    className="flex items-center gap-1.5 text-[10px] font-mono text-accent hover:text-accent-bright transition-colors px-2 py-1 rounded border border-accent/30 hover:border-accent/60 bg-accent/5 hover:bg-accent/10"
                  >
                    <Search size={10} />
                    Inspect
                  </button>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Diagnose CTA */}
      <AnimatePresence>
        {diagnosisReady && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="shrink-0 p-3 border-t border-game-border bg-game-elevated/60"
          >
            <div className="text-[9px] font-mono text-status-ok tracking-widest mb-2 text-center">
              ALL KEY EVIDENCE COLLECTED
            </div>
            <Button
              variant="primary"
              className="w-full"
              glow
              onClick={openDiagnosisPanel}
              icon={<ChevronRight size={14} />}
            >
              Ready to Diagnose
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
