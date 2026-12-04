import { motion } from 'framer-motion';
import { Target, CheckCircle2, XCircle, Circle, Clock } from 'lucide-react';
import { useMissionStore } from '../../../game/state/missionStore';
import { useGameStore } from '../../../game/state/gameStore';
import { formatDurationMins } from '../../../game/utils/formatters';
import { MISSION_1 } from '../../../game/missions/mission1';

export function MissionPanel() {
  const { mission } = useMissionStore();
  const { gameTime } = useGameStore();

  if (!mission) return null;

  const cfg = MISSION_1; // Phase 1: only mission1
  const timeRemaining = Math.max(0, cfg.durationMinutes - gameTime);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-game-panel border border-game-border rounded-xl overflow-hidden shadow-panel"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-game-border">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Target size={14} className="text-accent-bright" />
            <span className="text-xs font-mono tracking-widest text-text-muted">ACTIVE MISSION</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-text-muted">
            <Clock size={10} />
            <span className={timeRemaining < 60 ? 'text-status-warning' : ''}>{formatDurationMins(timeRemaining)}</span>
          </div>
        </div>
        <div className="text-sm font-display font-bold text-text-primary">{cfg.title}</div>
        <div className="text-[10px] font-mono text-text-muted mt-0.5">{cfg.subtitle}</div>
      </div>

      {/* Objectives */}
      <div className="p-3 space-y-2">
        {mission.objectives.filter((o) => !o.hidden).map((obj) => (
          <ObjectiveRow key={obj.id} objective={obj} />
        ))}
      </div>
    </motion.div>
  );
}

function ObjectiveRow({ objective }: {
  objective: {
    id: string; title: string; description: string;
    target: number; current: number; unit: string;
    status: string;
  };
}) {
  const icon =
    objective.status === 'completed' ? <CheckCircle2 size={12} className="text-status-ok" /> :
    objective.status === 'failed'    ? <XCircle size={12} className="text-status-critical" /> :
    <Circle size={12} className="text-text-muted" />;

  const pct = objective.target > 0 ? Math.min(1, objective.current / objective.target) : 0;

  return (
    <div className={`rounded-lg border px-3 py-2.5 ${
      objective.status === 'completed' ? 'border-status-ok/30 bg-status-ok/5' :
      objective.status === 'failed'    ? 'border-status-critical/30 bg-status-critical/5' :
      'border-game-border bg-game-bg/30'
    }`}>
      <div className="flex items-start gap-2">
        <div className="mt-0.5 flex-shrink-0">{icon}</div>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-semibold text-text-primary leading-tight">{objective.title}</div>
          <div className="text-[10px] font-mono text-text-muted mt-0.5 leading-tight">{objective.description}</div>
          {objective.target > 1 && objective.status !== 'completed' && (
            <div className="mt-1.5">
              <div className="flex justify-between text-[9px] font-mono text-text-muted mb-1">
                <span>{objective.current} / {objective.target} {objective.unit}</span>
                <span>{Math.round(pct * 100)}%</span>
              </div>
              <div className="h-1 w-full bg-game-bg rounded-full overflow-hidden">
                <div
                  className="h-1 rounded-full bg-accent transition-[width] duration-500"
                  style={{ width: `${pct * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
