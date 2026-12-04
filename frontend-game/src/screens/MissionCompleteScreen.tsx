// ============================================================
// AKIRIS: FACTORY RESCUE — Mission Complete Screen
// ============================================================

import { motion } from 'framer-motion';
import { Trophy, RotateCcw, Home, TrendingUp, Factory, Star } from 'lucide-react';
import { useMissionStore } from '../game/state/missionStore';
import { useEconomyStore } from '../game/state/economyStore';
import { useFactoryStore } from '../game/state/factoryStore';
import { useGameStore } from '../game/state/gameStore';
import { formatMoney, formatPct } from '../game/utils/formatters';
import { Button } from '../components/ui/Button';

// ── Rank config ──────────────────────────────────────────────

interface RankStyle {
  label: string;
  textClass: string;
  borderClass: string;
  bgClass: string;
  shadowClass: string;
}

const RANK_STYLES: Record<string, RankStyle> = {
  S: {
    label: 'S',
    textClass: 'text-yellow-300',
    borderClass: 'border-yellow-400/60',
    bgClass: 'bg-yellow-900/20',
    shadowClass: 'shadow-[0_0_32px_rgba(234,179,8,0.45)]',
  },
  A: {
    label: 'A',
    textClass: 'text-status-ok',
    borderClass: 'border-status-ok/60',
    bgClass: 'bg-status-ok/10',
    shadowClass: 'shadow-[0_0_20px_rgba(16,185,129,0.3)]',
  },
  B: {
    label: 'B',
    textClass: 'text-blue-400',
    borderClass: 'border-blue-500/60',
    bgClass: 'bg-blue-900/20',
    shadowClass: 'shadow-[0_0_16px_rgba(59,130,246,0.25)]',
  },
  C: {
    label: 'C',
    textClass: 'text-status-warning',
    borderClass: 'border-status-warning/60',
    bgClass: 'bg-status-warning/10',
    shadowClass: 'shadow-[0_0_12px_rgba(245,158,11,0.2)]',
  },
  D: {
    label: 'D',
    textClass: 'text-status-critical',
    borderClass: 'border-status-critical/60',
    bgClass: 'bg-status-critical/10',
    shadowClass: '',
  },
};

// ── Objective status badge ────────────────────────────────────

function ObjectiveStatusBadge({ status }: { status: string }) {
  if (status === 'completed') {
    return <span className="text-[9px] font-mono font-bold text-status-ok bg-status-ok/10 border border-status-ok/30 px-2 py-0.5 rounded-full">DONE</span>;
  }
  if (status === 'failed') {
    return <span className="text-[9px] font-mono font-bold text-status-critical bg-status-critical/10 border border-status-critical/30 px-2 py-0.5 rounded-full">FAILED</span>;
  }
  return <span className="text-[9px] font-mono font-bold text-text-muted bg-game-elevated border border-game-border px-2 py-0.5 rounded-full">PARTIAL</span>;
}

// ── Section header ────────────────────────────────────────────

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-4 py-2 border-b border-game-border">
      <span className="text-[9px] font-mono tracking-[0.2em] text-text-muted uppercase">{children}</span>
    </div>
  );
}

// ── Main screen ───────────────────────────────────────────────

export function MissionCompleteScreen() {
  const { navigateTo } = useGameStore();
  const { mission } = useMissionStore();
  const { economy } = useEconomyStore();
  const { production } = useFactoryStore();

  const rank = mission?.rank ?? 'C';
  const score = mission?.score ?? 0;
  const rankStyle = RANK_STYLES[rank] ?? RANK_STYLES.C;

  // P&L
  const revenue = economy.transactions
    .filter((t) => t.amount > 0)
    .reduce((acc, t) => acc + t.amount, 0);
  const expenses = economy.transactions
    .filter((t) => t.amount < 0)
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  // Production quality
  const { vehiclesCompleted, vehiclesByQuality, currentFPY } = production;
  const qualityRows: Array<{ label: string; count: number; colorClass: string }> = [
    { label: 'Grade A', count: vehiclesByQuality.A ?? 0, colorClass: 'text-status-ok' },
    { label: 'Grade B', count: vehiclesByQuality.B ?? 0, colorClass: 'text-blue-400' },
    { label: 'Grade C', count: vehiclesByQuality.C ?? 0, colorClass: 'text-status-warning' },
    { label: 'Defective', count: vehiclesByQuality.defective ?? 0, colorClass: 'text-status-critical' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="min-h-screen bg-game-bg text-text-primary flex flex-col items-center justify-center p-6"
    >
      {/* Background grid */}
      <div className="fixed inset-0 bg-grid-dark opacity-20 pointer-events-none" />

      <div className="relative max-w-lg w-full space-y-5">

        {/* ── Header ── */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 200, damping: 20 }}
          className="text-center"
        >
          <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-status-ok/10 border border-status-ok/30 mb-4">
            <Trophy size={28} className="text-status-ok" />
          </div>
          <h1 className="text-3xl font-display font-black tracking-wider text-accent-bright mb-1">
            MISSION COMPLETE
          </h1>
          <p className="text-sm font-mono text-text-muted">
            {mission?.id ? mission.id.replace('_', ' ').toUpperCase() : 'Aurora Motors — Line A'}
          </p>
        </motion.div>

        {/* ── Rank + Score ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`flex items-center gap-6 justify-center rounded-2xl border p-5 ${rankStyle.bgClass} ${rankStyle.borderClass} ${rankStyle.shadowClass}`}
        >
          <div className="text-center">
            <p className="text-[9px] font-mono tracking-[0.2em] text-text-muted uppercase mb-1">Rank</p>
            <span className={`text-7xl font-display font-black ${rankStyle.textClass}`}>{rank}</span>
          </div>
          <div className="w-px h-16 bg-game-border" />
          <div className="text-center">
            <p className="text-[9px] font-mono tracking-[0.2em] text-text-muted uppercase mb-1">Score</p>
            <span className="text-4xl font-mono font-bold text-text-primary">
              {score.toLocaleString('en-US')}
            </span>
            <div className="flex items-center justify-center gap-1 mt-1">
              {[1,2,3,4,5].map((i) => (
                <Star
                  key={i}
                  size={12}
                  className={
                    (rank === 'S' && i <= 5) ||
                    (rank === 'A' && i <= 4) ||
                    (rank === 'B' && i <= 3) ||
                    (rank === 'C' && i <= 2) ||
                    (rank === 'D' && i <= 1)
                      ? rankStyle.textClass
                      : 'text-text-muted/30'
                  }
                  fill={
                    (rank === 'S' && i <= 5) ||
                    (rank === 'A' && i <= 4) ||
                    (rank === 'B' && i <= 3) ||
                    (rank === 'C' && i <= 2) ||
                    (rank === 'D' && i <= 1)
                      ? 'currentColor'
                      : 'none'
                  }
                />
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── Objectives ── */}
        {mission && mission.objectives.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28 }}
            className="bg-game-panel border border-game-border rounded-2xl overflow-hidden"
          >
            <SectionHeader>Objectives</SectionHeader>
            <div className="divide-y divide-game-border/50">
              {mission.objectives
                .filter((o) => !o.hidden)
                .map((obj) => {
                  const pct = obj.target > 0 ? Math.min(1, obj.current / obj.target) : 1;
                  return (
                    <div key={obj.id} className="px-4 py-3">
                      <div className="flex items-start justify-between gap-3 mb-1.5">
                        <div>
                          <p className="text-xs font-display font-semibold text-text-primary leading-tight">
                            {obj.title}
                          </p>
                          <p className="text-[10px] font-mono text-text-muted mt-0.5">{obj.description}</p>
                        </div>
                        <div className="shrink-0 flex flex-col items-end gap-1">
                          <ObjectiveStatusBadge status={obj.status} />
                          <span className="text-[10px] font-mono text-text-secondary">
                            {obj.current.toLocaleString()} / {obj.target.toLocaleString()} {obj.unit}
                          </span>
                        </div>
                      </div>
                      {obj.target > 0 && (
                        <div className="h-1.5 bg-game-bg rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct * 100}%` }}
                            transition={{ delay: 0.5 + mission.objectives.indexOf(obj) * 0.07, duration: 0.6, ease: 'easeOut' }}
                            className={`h-full rounded-full ${
                              obj.status === 'completed' ? 'bg-status-ok' :
                              obj.status === 'failed'    ? 'bg-status-critical' :
                                                           'bg-status-warning'
                            }`}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </motion.div>
        )}

        {/* ── P&L ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.34 }}
          className="bg-game-panel border border-game-border rounded-2xl overflow-hidden"
        >
          <SectionHeader>Profit &amp; Loss</SectionHeader>
          <div className="divide-y divide-game-border/50">
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-xs font-mono text-text-muted flex items-center gap-2">
                <TrendingUp size={12} className="text-text-muted/50" />
                Final Balance
              </span>
              <span className={`text-sm font-display font-bold ${
                economy.balance > 50_000 ? 'text-status-ok' :
                economy.balance > 0      ? 'text-status-warning' :
                                           'text-status-critical'
              }`}>
                {formatMoney(economy.balance)}
              </span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-xs font-mono text-text-muted">Total Revenue</span>
              <span className="text-sm font-display font-bold text-status-ok">+{formatMoney(revenue)}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-xs font-mono text-text-muted">Total Expenses</span>
              <span className="text-sm font-display font-bold text-status-warning">-{formatMoney(expenses)}</span>
            </div>
          </div>
        </motion.div>

        {/* ── Production ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-game-panel border border-game-border rounded-2xl overflow-hidden"
        >
          <SectionHeader>Production Summary</SectionHeader>
          <div className="px-4 py-3 border-b border-game-border/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-text-muted flex items-center gap-2">
                <Factory size={12} className="text-text-muted/50" />
                Vehicles Completed
              </span>
              <span className="text-sm font-display font-bold text-accent-bright">{vehiclesCompleted}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-text-muted">First Pass Yield (FPY)</span>
              <span className={`text-sm font-display font-bold ${currentFPY >= 0.95 ? 'text-status-ok' : currentFPY >= 0.85 ? 'text-status-warning' : 'text-status-critical'}`}>
                {formatPct(currentFPY)}
              </span>
            </div>
          </div>
          <div className="divide-y divide-game-border/50">
            {qualityRows.map((row) => {
              const pct = vehiclesCompleted > 0 ? row.count / vehiclesCompleted : 0;
              return (
                <div key={row.label} className="px-4 py-2.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono text-text-muted">{row.label}</span>
                    <span className={`text-xs font-mono font-bold ${row.colorClass}`}>
                      {row.count} <span className="text-text-muted/60 font-normal">({(pct * 100).toFixed(1)}%)</span>
                    </span>
                  </div>
                  <div className="h-1 bg-game-bg rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct * 100}%` }}
                      transition={{ delay: 0.65 + qualityRows.indexOf(row) * 0.06, duration: 0.5, ease: 'easeOut' }}
                      className={`h-full rounded-full ${
                        row.label === 'Grade A' ? 'bg-status-ok' :
                        row.label === 'Grade B' ? 'bg-blue-400' :
                        row.label === 'Grade C' ? 'bg-status-warning' :
                                                  'bg-status-critical'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* ── Unlock message ── */}
        {mission?.unlockMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="px-4 py-3 rounded-xl border border-accent/30 bg-accent/5"
          >
            <p className="text-xs font-mono text-accent-bright leading-relaxed">{mission.unlockMessage}</p>
          </motion.div>
        )}

        {/* ── Action buttons ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="flex gap-3 pb-2"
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
            onClick={() => navigateTo('mission_select')}
            className="flex-1"
          >
            Play Again
          </Button>
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-center text-[10px] font-mono text-text-muted/40 tracking-widest"
        >
          AKIRIS · AURORA MOTORS · LINE A
        </motion.p>
      </div>
    </motion.div>
  );
}
