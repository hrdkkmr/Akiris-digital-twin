import { motion } from 'framer-motion';
import { AlertTriangle, RotateCcw, Home, TrendingDown, Clock, Factory } from 'lucide-react';
import { useGameStore } from '../game/state/gameStore';
import { useEconomyStore } from '../game/state/economyStore';
import { useFactoryStore } from '../game/state/factoryStore';
import { useMissionStore } from '../game/state/missionStore';
import { usePersonnelStore } from '../game/state/personnelStore';
import { formatMoney, formatGameTime } from '../game/utils/formatters';
import { clearSession } from '../game/utils/persistence';
import { Button } from '../components/ui/Button';
import { MISSION_1 } from '../game/missions/mission1';

export function GameOverScreen() {
  const { navigateTo, gameTime } = useGameStore();
  const { economy } = useEconomyStore();
  const { production } = useFactoryStore();
  const { mission } = useMissionStore();

  const totalVehicles = production.vehiclesCompleted;
  const defectiveCount = production.vehiclesByQuality?.defective ?? 0;
  const defectRate = totalVehicles > 0
    ? Math.round((defectiveCount / totalVehicles) * 100)
    : 0;
  const targetVehicles = mission?.objectives.find(o => o.id === 'obj_production')?.target ?? 180;
  const progressPct = Math.min(100, Math.round((totalVehicles / (targetVehicles as number)) * 100));

  function handleRetry() {
    clearSession();
    const { initEconomy } = useEconomyStore.getState();
    const { initFactory } = useFactoryStore.getState();
    const { initTechnicians } = usePersonnelStore.getState();
    const { initMission } = useMissionStore.getState();
    const { setActiveMission, setTutorialStep } = useGameStore.getState();

    initEconomy(MISSION_1.startingCapital);
    initFactory(MISSION_1.seed);
    initTechnicians(MISSION_1.startingTechs);
    initMission({ id: MISSION_1.id, objectives: MISSION_1.objectives, scriptedEvents: MISSION_1.scriptedEvents });
    setActiveMission(MISSION_1.id);
    setTutorialStep(0);
    navigateTo('game');
  }

  const stats: Array<{ label: string; value: string; icon: React.ReactNode; color?: string }> = [
    {
      label: 'Shift Duration',
      value: formatGameTime(gameTime),
      icon: <Clock size={14} />,
    },
    {
      label: 'Vehicles Produced',
      value: `${totalVehicles} / ${targetVehicles}`,
      icon: <Factory size={14} />,
      color: progressPct >= 100 ? '#10B981' : '#F59E0B',
    },
    {
      label: 'Final Balance',
      value: formatMoney(economy.balance),
      icon: <TrendingDown size={14} />,
      color: economy.balance <= 0 ? '#EF4444' : '#F59E0B',
    },
    {
      label: 'Defect Rate',
      value: `${defectRate}%`,
      icon: <AlertTriangle size={14} />,
      color: defectRate > 15 ? '#EF4444' : '#F59E0B',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-game-bg text-text-primary flex flex-col items-center justify-center p-6"
    >
      {/* Background grid */}
      <div className="fixed inset-0 bg-grid-dark opacity-20 pointer-events-none" />

      <div className="relative max-w-md w-full">
        {/* Icon + heading */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 20 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center size-20 rounded-2xl bg-status-critical/15 border border-status-critical/40 mb-5 shadow-glow-critical">
            <AlertTriangle size={36} className="text-status-critical" />
          </div>
          <h1 className="text-4xl font-display font-black tracking-wider text-status-critical mb-2">
            BANKRUPT
          </h1>
          <p className="text-sm font-mono text-text-muted">
            Aurora Motors — Line A has halted operations.
          </p>
          <p className="text-xs font-mono text-text-muted/60 mt-1">
            The board has been notified.
          </p>
        </motion.div>

        {/* Stats grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="bg-game-panel border border-game-border rounded-2xl overflow-hidden mb-5"
        >
          <div className="px-4 py-2.5 border-b border-game-border">
            <span className="text-[9px] font-mono tracking-[0.2em] text-text-muted uppercase">Shift Report</span>
          </div>
          <div className="divide-y divide-game-border/50">
            {stats.map((s) => (
              <div key={s.label} className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
                  <span className="text-text-muted/50">{s.icon}</span>
                  {s.label}
                </div>
                <span
                  className="text-sm font-display font-bold"
                  style={{ color: s.color ?? '#94A3B8' }}
                >
                  {s.value}
                </span>
              </div>
            ))}
          </div>

          {/* Production progress bar */}
          <div className="px-4 pb-4 pt-1">
            <div className="flex justify-between text-[10px] font-mono text-text-muted mb-1.5">
              <span>Production Progress</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2 bg-game-bg rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ delay: 0.4, duration: 0.8, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ backgroundColor: progressPct >= 100 ? '#10B981' : '#F59E0B' }}
              />
            </div>
          </div>
        </motion.div>

        {/* Post-mortem message */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mb-6 px-4 py-3 rounded-xl border border-status-critical/20 bg-status-critical/5"
        >
          <p className="text-xs font-mono text-text-secondary leading-relaxed">
            {economy.balance <= 0
              ? 'Operating capital reached zero. Repair costs and hourly overheads drained the account before production targets could be met.'
              : 'The shift ended before production targets were achieved. Unresolved incidents compounded the output shortfall.'}
          </p>
        </motion.div>

        {/* Action buttons */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="flex gap-3"
        >
          <Button
            variant="ghost"
            icon={<Home size={14} />}
            onClick={() => navigateTo('menu')}
            className="flex-1"
          >
            Main Menu
          </Button>
          <Button
            variant="primary"
            icon={<RotateCcw size={14} />}
            onClick={handleRetry}
            className="flex-1"
          >
            Retry Mission
          </Button>
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-[10px] font-mono text-text-muted/40 mt-6 tracking-widest"
        >
          AKIRIS · AURORA MOTORS · LINE A
        </motion.p>
      </div>
    </motion.div>
  );
}
