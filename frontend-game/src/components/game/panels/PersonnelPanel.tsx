import { motion } from 'framer-motion';
import { Users, Clock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { usePersonnelStore } from '../../../game/state/personnelStore';
import { useEconomyStore } from '../../../game/state/economyStore';
import { useGameStore } from '../../../game/state/gameStore';
import { TECHNICIAN_CONFIGS } from '../../../game/config/game.config';
import { formatMoney } from '../../../game/utils/formatters';
import type { TechnicianType } from '../../../game/types';

const TECH_TYPE_COLORS: Record<TechnicianType, string> = {
  mechanical: 'text-blue-400',
  electrical: 'text-yellow-400',
  sensor:     'text-purple-400',
  general:    'text-gray-400',
  senior:     'text-amber-400',
};

export function PersonnelPanel() {
  const { technicians, hireTechnician } = usePersonnelStore();
  const { deductHireCost, economy } = useEconomyStore();
  const { gameTime } = useGameStore();

  function handleHire(type: TechnicianType) {
    const cfg = TECHNICIAN_CONFIGS[type];
    if (economy.balance < cfg.hireCost) return;
    const tech = hireTechnician(type);
    deductHireCost(tech, gameTime);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-game-panel border border-game-border rounded-xl overflow-hidden shadow-panel"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-game-border">
        <div className="flex items-center gap-2">
          <Users size={14} className="text-accent-bright" />
          <span className="text-sm font-display font-bold tracking-wide text-text-primary">
            MAINTENANCE TEAM
          </span>
        </div>
        <span className="text-xs font-mono text-text-muted">{technicians.length} / 6</span>
      </div>

      {/* Tech list */}
      <div className="p-3 space-y-2">
        {technicians.length === 0 ? (
          <p className="text-xs text-text-muted text-center py-4">No technicians hired</p>
        ) : (
          technicians.map((tech) => (
            <TechRow key={tech.id} tech={tech} />
          ))
        )}
      </div>

      {/* Hire panel */}
      {technicians.length < 6 && (
        <div className="px-3 pb-3 pt-1 border-t border-game-border">
          <div className="text-[9px] font-mono tracking-widest text-text-muted mb-2">HIRE TECHNICIAN</div>
          <div className="grid grid-cols-2 gap-1.5">
            {(['general', 'mechanical', 'electrical', 'sensor'] as TechnicianType[]).map((type) => {
              const cfg = TECHNICIAN_CONFIGS[type];
              const canAfford = economy.balance >= cfg.hireCost;
              return (
                <button
                  key={type}
                  onClick={() => canAfford && handleHire(type)}
                  disabled={!canAfford}
                  className={`
                    px-2 py-2 rounded-lg border text-left transition-all
                    ${canAfford
                      ? 'border-game-border hover:border-accent/40 hover:bg-game-hover bg-game-elevated cursor-pointer'
                      : 'border-game-border/40 bg-game-bg/40 opacity-40 cursor-not-allowed'
                    }
                  `}
                >
                  <div className={`text-[10px] font-semibold capitalize ${TECH_TYPE_COLORS[type]}`}>
                    {type}
                  </div>
                  <div className="text-[9px] font-mono text-text-muted mt-0.5">
                    {formatMoney(cfg.hireCost, true)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function TechRow({ tech }: { tech: ReturnType<typeof usePersonnelStore.getState>['technicians'][0] }) {
  const stateColor = {
    available: 'text-status-ok',
    traveling: 'text-accent-bright',
    repairing: 'text-status-repair',
    resting:   'text-text-muted',
    fatigued:  'text-status-warning',
  }[tech.state];

  const stateIcon = {
    available: <CheckCircle2 size={10} />,
    traveling: <Clock size={10} />,
    repairing: <AlertTriangle size={10} />,
    resting:   <Clock size={10} />,
    fatigued:  <AlertTriangle size={10} />,
  }[tech.state];

  return (
    <div className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-game-bg/40 border border-game-border/60">
      <div>
        <div className="text-xs font-semibold text-text-primary">{tech.name}</div>
        <div className={`text-[9px] font-mono capitalize ${TECH_TYPE_COLORS[tech.type]}`}>{tech.type}</div>
      </div>
      <div className={`flex items-center gap-1 text-[9px] font-mono font-bold uppercase ${stateColor}`}>
        {stateIcon}
        {tech.state}
        {tech.assignedStationId && (
          <span className="text-text-muted ml-1">→ {tech.assignedStationId}</span>
        )}
      </div>
    </div>
  );
}
