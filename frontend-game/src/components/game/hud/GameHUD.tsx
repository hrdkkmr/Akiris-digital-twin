import { motion } from 'framer-motion';
import {
  DollarSign, Clock, Factory, Pause, Play,
  ChevronRight, ChevronsRight, AlertTriangle,
  Users, Zap,
} from 'lucide-react';
import { useGameStore } from '../../../game/state/gameStore';
import { useEconomyStore } from '../../../game/state/economyStore';
import { useFactoryStore } from '../../../game/state/factoryStore';
import { usePersonnelStore, getAvailableTechs } from '../../../game/state/personnelStore';
import { useMissionStore } from '../../../game/state/missionStore';
import { formatMoney, formatShift } from '../../../game/utils/formatters';
import type { SimSpeed } from '../../../game/types';

const SPEEDS: SimSpeed[] = [1, 2, 4];
const SPEED_ICONS = {
  1: <ChevronRight size={12} />,
  2: <ChevronsRight size={12} />,
  4: <Zap size={12} />,
};
const SPEED_LABELS = { 1: '1×', 2: '2×', 4: '4×' };

export function GameHUD() {
  const { gameTime, speed, paused, togglePause, setSpeed } = useGameStore();
  const { economy } = useEconomyStore();
  const { incidents, production } = useFactoryStore();
  const { technicians } = usePersonnelStore();
  const { mission } = useMissionStore();

  const totalHours = Math.floor(gameTime / 60);
  const hours = totalHours % 24;
  const minutes = Math.floor(gameTime % 60);
  const day = Math.floor(gameTime / (24 * 60)) + 1;
  const shiftLabel = formatShift(hours);

  const unacknowledged = incidents.filter((i) => !i.acknowledged && !i.resolved);
  const critical = unacknowledged.filter((i) => i.severity === 'critical');
  const availableTechs = getAvailableTechs(technicians);

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-hud-bg backdrop-blur border-b border-hud-border shadow-hud">
      {/* ── Finance ─────────────────────────────────────── */}
      <HUDSection className="flex items-center gap-2 min-w-[140px]">
        <div className={`p-1.5 rounded ${economy.bankruptcyCritical ? 'bg-status-critical/20' : economy.bankruptcyWarning ? 'bg-status-warning/20' : 'bg-money-positive/10'}`}>
          <DollarSign
            size={14}
            className={economy.bankruptcyCritical ? 'text-status-critical' : economy.bankruptcyWarning ? 'text-status-warning' : 'text-money-positive'}
          />
        </div>
        <div>
          <div
            className={`text-sm font-mono font-bold leading-none tabular-nums ${
              economy.bankruptcyCritical
                ? 'text-status-critical'
                : economy.bankruptcyWarning
                ? 'text-status-warning'
                : 'text-money-positive'
            }`}
          >
            {formatMoney(economy.balance, true)}
          </div>
          <div className="text-[9px] font-mono text-text-muted mt-0.5">BALANCE</div>
        </div>
      </HUDSection>

      <Divider />

      {/* ── Clock ───────────────────────────────────────── */}
      <HUDSection className="flex items-center gap-2 min-w-[150px]">
        <div className="p-1.5 rounded bg-accent/10">
          <Clock size={14} className="text-accent-bright" />
        </div>
        <div>
          <div className="text-sm font-mono font-bold text-text-primary tabular-nums leading-none">
            {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}
          </div>
          <div className="text-[9px] font-mono text-text-muted mt-0.5">
            DAY {day} · {shiftLabel}
          </div>
        </div>
      </HUDSection>

      <Divider />

      {/* ── Production ─────────────────────────────────── */}
      <HUDSection className="flex items-center gap-2 min-w-[140px]">
        <div className="p-1.5 rounded bg-accent/10">
          <Factory size={14} className="text-accent-bright" />
        </div>
        <div>
          <div className="text-sm font-mono font-bold text-text-primary tabular-nums leading-none">
            {production.shiftVehicles}
            <span className="text-text-muted text-xs font-normal"> / {production.shiftTarget}</span>
          </div>
          <div className="text-[9px] font-mono text-text-muted mt-0.5">
            FPY {(production.currentFPY * 100).toFixed(0)}%
          </div>
        </div>
      </HUDSection>

      <Divider />

      {/* ── Techs ──────────────────────────────────────── */}
      <HUDSection className="flex items-center gap-2 min-w-[100px]">
        <div className="p-1.5 rounded bg-game-elevated">
          <Users size={14} className="text-text-secondary" />
        </div>
        <div>
          <div className="text-sm font-mono font-bold text-text-primary leading-none">
            {availableTechs.length}
            <span className="text-text-muted text-xs font-normal"> / {technicians.length}</span>
          </div>
          <div className="text-[9px] font-mono text-text-muted mt-0.5">TECHS FREE</div>
        </div>
      </HUDSection>

      <Divider />

      {/* ── Mission progress ────────────────────────────── */}
      {mission && (
        <>
          <HUDSection className="flex items-center gap-2">
            <div className="text-[9px] font-mono text-text-muted uppercase tracking-wider">
              {mission.id.replace('mission', 'M').toUpperCase()}
            </div>
            <div className="flex gap-1">
              {mission.objectives.filter((o) => !o.hidden).map((o) => (
                <div
                  key={o.id}
                  className={`size-2 rounded-sm ${
                    o.status === 'completed' ? 'bg-status-ok' :
                    o.status === 'failed'    ? 'bg-status-critical' :
                    'bg-game-elevated border border-game-border'
                  }`}
                />
              ))}
            </div>
          </HUDSection>
          <Divider />
        </>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* ── Alerts ─────────────────────────────────────── */}
      {unacknowledged.length > 0 && (
        <motion.div
          animate={{ opacity: [1, 0.6, 1] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-status-warning/40 bg-status-warning/10"
        >
          <AlertTriangle
            size={12}
            className={critical.length > 0 ? 'text-status-critical' : 'text-status-warning'}
          />
          <span className={`text-xs font-mono font-bold ${critical.length > 0 ? 'text-status-critical' : 'text-status-warning'}`}>
            {unacknowledged.length} ALERT{unacknowledged.length !== 1 ? 'S' : ''}
          </span>
        </motion.div>
      )}

      <Divider />

      {/* ── Speed controls ──────────────────────────────── */}
      <div className="flex items-center gap-1">
        <button
          onClick={togglePause}
          className={`p-1.5 rounded transition-colors ${
            paused
              ? 'bg-accent/20 text-accent-bright border border-accent/30'
              : 'bg-game-elevated hover:bg-game-hover text-text-secondary hover:text-text-primary border border-game-border'
          }`}
          title={paused ? 'Resume' : 'Pause'}
        >
          {paused ? <Play size={12} /> : <Pause size={12} />}
        </button>

        {SPEEDS.map((s) => (
          <button
            key={s}
            onClick={() => { setSpeed(s); }}
            className={`flex items-center gap-1 px-2 py-1.5 rounded text-[10px] font-mono font-bold tracking-wide transition-colors ${
              !paused && speed === s
                ? 'bg-accent/20 text-accent-bright border border-accent/30'
                : 'bg-game-elevated hover:bg-game-hover text-text-muted hover:text-text-primary border border-game-border'
            }`}
          >
            {SPEED_ICONS[s as 1 | 2 | 4]}
            {SPEED_LABELS[s as 1 | 2 | 4]}
          </button>
        ))}
      </div>
    </div>
  );
}

function HUDSection({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

function Divider() {
  return <div className="w-px h-8 bg-game-border mx-1" />;
}
