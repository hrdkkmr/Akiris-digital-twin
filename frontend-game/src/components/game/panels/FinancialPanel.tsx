// ============================================================
// AKIRIS: FACTORY RESCUE — Financial Panel
// ============================================================

import { useEconomyStore } from '../../../game/state/economyStore';
import { useGameStore } from '../../../game/state/gameStore';
import { formatMoney, formatGameTime } from '../../../game/utils/formatters';
import type { Transaction } from '../../../game/types';

// ── Transaction type colors ──────────────────────────────────

type BadgeStyle = { bg: string; text: string; label: string };

const TRANSACTION_BADGES: Record<string, BadgeStyle> = {
  vehicle_revenue: { bg: 'bg-emerald-900/60', text: 'text-emerald-300', label: 'REVENUE' },
  running_cost:    { bg: 'bg-slate-700/60',   text: 'text-slate-300',   label: 'RUNNING' },
  salary:          { bg: 'bg-slate-700/60',   text: 'text-slate-300',   label: 'SALARY' },
  repair_cost:     { bg: 'bg-amber-900/60',   text: 'text-amber-300',   label: 'REPAIR' },
  penalty:         { bg: 'bg-red-900/60',     text: 'text-red-300',     label: 'PENALTY' },
  bonus:           { bg: 'bg-green-900/60',   text: 'text-green-300',   label: 'BONUS' },
  hire_cost:       { bg: 'bg-purple-900/60',  text: 'text-purple-300',  label: 'HIRE' },
  upgrade_cost:    { bg: 'bg-blue-900/60',    text: 'text-blue-300',    label: 'UPGRADE' },
  emergency_repair:{ bg: 'bg-orange-900/60', text: 'text-orange-300',  label: 'EMERGENCY' },
  batch_quarantine:{ bg: 'bg-red-900/60',    text: 'text-red-300',     label: 'QUARANTINE' },
  sensor_replacement:{ bg: 'bg-cyan-900/60', text: 'text-cyan-300',    label: 'SENSOR' },
};

function getBadge(type: string): BadgeStyle {
  return TRANSACTION_BADGES[type] ?? { bg: 'bg-game-elevated', text: 'text-text-secondary', label: type.toUpperCase() };
}

// ── Sub-components ───────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
  colorClass: string;
  sub?: string;
}

function StatCard({ label, value, colorClass, sub }: StatCardProps) {
  return (
    <div className="bg-game-elevated border border-game-border rounded-lg p-3 flex flex-col gap-1">
      <span className="text-xs text-text-muted font-mono uppercase tracking-wider">{label}</span>
      <span className={`text-lg font-mono font-bold ${colorClass}`}>{value}</span>
      {sub && <span className="text-xs text-text-muted font-mono">{sub}</span>}
    </div>
  );
}

interface TransactionRowProps {
  tx: Transaction;
}

function TransactionRow({ tx }: TransactionRowProps) {
  const badge = getBadge(tx.type);
  const isPositive = tx.amount >= 0;
  return (
    <div className="flex items-center gap-2 px-3 py-2 hover:bg-game-hover rounded transition-colors">
      <span className="text-xs text-text-muted font-mono w-11 shrink-0">
        {formatGameTime(tx.gameTime)}
      </span>
      <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${badge.bg} ${badge.text} shrink-0 w-20 text-center`}>
        {badge.label}
      </span>
      <span className="text-xs text-text-secondary font-body flex-1 truncate">{tx.description}</span>
      <span className={`text-xs font-mono font-bold shrink-0 ${isPositive ? 'text-money-positive' : 'text-status-critical'}`}>
        {isPositive ? '+' : ''}{formatMoney(tx.amount)}
      </span>
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────

export function FinancialPanel() {
  const economy = useEconomyStore((s) => s.economy);
  const getBurnRate = useEconomyStore((s) => s.getBurnRate);
  const gameTime = useGameStore((s) => s.gameTime);

  // Derive revenue and expenses from transaction list
  const revenue = economy.transactions
    .filter((t) => t.amount > 0)
    .reduce((acc, t) => acc + t.amount, 0);

  const expenses = economy.transactions
    .filter((t) => t.amount < 0)
    .reduce((acc, t) => acc + Math.abs(t.amount), 0);

  const profitLoss = revenue - expenses;
  const burnRate = getBurnRate();

  // Balance color
  const balanceColor =
    economy.balance > 50_000
      ? 'text-money-positive'
      : economy.balance > 20_000
      ? 'text-status-warning'
      : 'text-status-critical';

  // P/L color
  const plColor = profitLoss >= 0 ? 'text-money-positive' : 'text-status-critical';

  // Burn rate bar: compare to implied revenue rate (revenue per game-minute, convert to per hour)
  const revenuePerHour = gameTime > 0 ? (revenue / gameTime) * 60 : 0;
  const burnRatio = revenuePerHour > 0 ? Math.min(burnRate / revenuePerHour, 1) : 1;
  const burnOverrun = burnRate > revenuePerHour;

  // Last 50 transactions, most recent first
  const recentTransactions = [...economy.transactions].reverse().slice(0, 50);

  return (
    <div className="flex flex-col h-full bg-game-panel text-text-primary">
      {/* Header */}
      <div className="px-4 py-3 border-b border-game-border shrink-0">
        <h2 className="text-sm font-display font-bold text-accent-bright uppercase tracking-widest">
          Financial Report
        </h2>
        <p className="text-xs text-text-muted font-mono mt-0.5">Shift P&amp;L · Transaction Log</p>
      </div>

      {/* Stat Cards */}
      <div className="px-4 pt-3 pb-2 shrink-0 grid grid-cols-2 gap-2">
        <StatCard
          label="Balance"
          value={formatMoney(economy.balance)}
          colorClass={balanceColor}
          sub={economy.bankruptcyCritical ? 'CRITICAL — BANKRUPTCY RISK' : economy.bankruptcyWarning ? 'WARNING — LOW FUNDS' : undefined}
        />
        <StatCard
          label="Revenue (Shift)"
          value={formatMoney(revenue)}
          colorClass="text-money-positive"
        />
        <StatCard
          label="Expenses (Shift)"
          value={formatMoney(expenses)}
          colorClass="text-status-warning"
        />
        <StatCard
          label="P / L"
          value={(profitLoss >= 0 ? '+' : '') + formatMoney(profitLoss)}
          colorClass={plColor}
        />
      </div>

      {/* Burn Rate Bar */}
      <div className="px-4 pb-3 shrink-0">
        <div className="bg-game-elevated border border-game-border rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-text-muted font-mono uppercase tracking-wider">Burn Rate</span>
            <span className={`text-sm font-mono font-bold ${burnOverrun ? 'text-status-critical' : 'text-text-primary'}`}>
              {formatMoney(burnRate, true)}/hr
            </span>
          </div>
          <div className="h-2 bg-game-bg rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${burnOverrun ? 'bg-status-critical' : 'bg-status-ok'}`}
              style={{ width: `${burnRatio * 100}%` }}
            />
          </div>
          {burnOverrun && (
            <p className="text-xs text-status-critical font-mono mt-1.5">
              BURN EXCEEDS REVENUE — reduce costs or increase production
            </p>
          )}
        </div>
      </div>

      {/* Transaction History */}
      <div className="px-4 pb-1 shrink-0">
        <h3 className="text-xs font-mono uppercase tracking-wider text-text-muted">
          Transaction History (last 50)
        </h3>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {recentTransactions.length === 0 ? (
          <p className="text-xs text-text-muted font-mono text-center py-8">No transactions yet.</p>
        ) : (
          <div className="flex flex-col">
            {recentTransactions.map((tx) => (
              <TransactionRow key={tx.id} tx={tx} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
