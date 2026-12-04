// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Evidence Board
// Compact summary of investigation progress
// ============================================================

import { motion } from 'framer-motion';
import { Activity, Camera, Clock, Search, ChevronRight } from 'lucide-react';
import { useDiagnosticStore } from '../../game/state/diagnosticStore';
import type { EvidenceType, InvestigationState } from '../../game/types';

interface EvidenceBoardProps {
  compact?: boolean;
}

const TYPE_ICON: Record<EvidenceType, React.ReactNode> = {
  sensor:     <Activity size={9} />,
  cctv:       <Camera size={9} />,
  history:    <Clock size={9} />,
  journal:    <Clock size={9} />,
  inspection: <Search size={9} />,
};

const TYPE_COLOR: Record<EvidenceType, string> = {
  sensor:     'bg-accent/20 text-accent-bright border-accent/30',
  cctv:       'bg-purple-900/30 text-purple-300 border-purple-700/40',
  history:    'bg-yellow-900/20 text-yellow-300 border-yellow-700/40',
  journal:    'bg-yellow-900/20 text-yellow-400 border-yellow-700/40',
  inspection: 'bg-cyan-900/20 text-cyan-300 border-cyan-700/40',
};

const STATE_LABEL: Partial<Record<InvestigationState, { label: string; cls: string }>> = {
  INVESTIGATING:            { label: 'INVESTIGATING',       cls: 'text-accent border-accent/40 bg-accent/10' },
  DIAGNOSIS_SUBMITTED:      { label: 'DIAGNOSIS SUBMITTED', cls: 'text-status-warning border-status-warning/40 bg-status-warning/10' },
  INTERVENTION_IN_PROGRESS: { label: 'INTERVENTION ACTIVE', cls: 'text-status-warning border-status-warning/40 bg-status-warning/10' },
  VERIFICATION:             { label: 'VERIFYING',           cls: 'text-status-ok border-status-ok/40 bg-status-ok/10' },
  RESOLVED:                 { label: 'RESOLVED',            cls: 'text-status-ok border-status-ok/40 bg-status-ok/10' },
  FAILED:                   { label: 'FAILED',              cls: 'text-status-critical border-status-critical/40 bg-status-critical/10' },
};

export function EvidenceBoard({ compact = false }: EvidenceBoardProps) {
  const { activeScenario, session, collectedEvidence, openInvestigationPanel } =
    useDiagnosticStore();

  if (!activeScenario) return null;

  const total     = activeScenario.evidence.length;
  const collected = collectedEvidence.filter((e) => e.discoveredAt !== null);
  const pct       = total > 0 ? (collected.length / total) * 100 : 0;
  const stateInfo = session ? STATE_LABEL[session.state] : null;

  if (compact) {
    return (
      <div className="flex items-center gap-2 flex-wrap">
        {/* State badge */}
        {stateInfo && (
          <span className={`text-[8px] font-mono font-bold tracking-widest px-1.5 py-0.5 rounded border ${stateInfo.cls}`}>
            {stateInfo.label}
          </span>
        )}

        {/* Evidence count */}
        <span className="text-[9px] font-mono text-text-muted">
          <span className="text-text-secondary font-bold">{collected.length}</span>/{total} evidence
        </span>

        {/* Evidence type badges */}
        {collected.map((e) => (
          <motion.span
            key={e.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`inline-flex items-center gap-1 text-[8px] font-mono px-1.5 py-0.5 rounded border ${TYPE_COLOR[e.type]}`}
          >
            {TYPE_ICON[e.type]}
            {e.type}
          </motion.span>
        ))}

        {/* Open link */}
        <button
          onClick={openInvestigationPanel}
          className="flex items-center gap-0.5 text-[9px] font-mono text-accent hover:text-accent-bright transition-colors ml-auto"
        >
          Open <ChevronRight size={9} />
        </button>
      </div>
    );
  }

  // Full view
  return (
    <div className="rounded-lg border border-game-border bg-game-elevated/50 p-3 space-y-3">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[9px] font-mono tracking-[0.2em] text-text-muted uppercase">
            Evidence Board
          </div>
          <div className="text-xs font-display font-semibold text-text-primary mt-0.5">
            {activeScenario.title}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {stateInfo && (
            <span className={`text-[8px] font-mono font-bold tracking-widest px-2 py-0.5 rounded border ${stateInfo.cls}`}>
              {stateInfo.label}
            </span>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-[9px] font-mono text-text-muted mb-1">
          <span>Evidence collected</span>
          <span className="text-text-secondary">{collected.length} / {total}</span>
        </div>
        <div className="h-1 w-full rounded-full bg-game-bg">
          <motion.div
            className="h-full rounded-full bg-accent"
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Evidence badges */}
      {collected.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {collected.map((e) => (
            <motion.div
              key={e.id}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={`inline-flex items-center gap-1 text-[9px] font-mono px-2 py-1 rounded border ${TYPE_COLOR[e.type]}`}
              title={e.title}
            >
              {TYPE_ICON[e.type]}
              <span className="max-w-[80px] truncate">{e.title}</span>
              {e.isKeyEvidence && (
                <span className="text-[7px] font-bold text-status-warning">★</span>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {collected.length === 0 && (
        <div className="text-[10px] font-mono text-text-muted text-center py-1">
          No evidence collected yet
        </div>
      )}

      {/* Open investigation */}
      <button
        onClick={openInvestigationPanel}
        className="flex items-center justify-between w-full text-[10px] font-mono text-accent hover:text-accent-bright transition-colors pt-2 border-t border-game-border"
      >
        <span>Open Investigation Panel</span>
        <ChevronRight size={11} />
      </button>
    </div>
  );
}
