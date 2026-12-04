import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../game/state/gameStore';
import { useFactoryStore } from '../game/state/factoryStore';
import { useEconomyStore } from '../game/state/economyStore';
import { usePersonnelStore } from '../game/state/personnelStore';
import { useMissionStore } from '../game/state/missionStore';
import { MISSION_1 } from '../game/missions/mission1';
import {
  loadProgress,
  hasSavedSession,
  clearSession,
} from '../game/utils/persistence';

// ── Menu item definitions ─────────────────────────────────────

const MENU_ITEMS = [
  { id: 'new',      label: 'NEW CAMPAIGN',        action: 'new' },
  { id: 'continue', label: 'CONTINUE SESSION',    action: 'continue' },
  { id: 'archive',  label: 'SCENARIO ARCHIVE',    action: 'archive' },
  { id: 'journal',  label: 'ENGINEERING JOURNAL', action: 'journal' },
  { id: 'settings', label: 'SETTINGS',            action: 'settings' },
] as const;

type MenuAction = (typeof MENU_ITEMS)[number]['action'];

// ── Component ─────────────────────────────────────────────────

export function MenuScreen() {
  const { navigateTo, setActiveMission, setTutorialStep, resetGameTime } = useGameStore();
  const [selected, setSelected] = useState<string>('new');
  const [flash, setFlash] = useState<string | null>(null);
  const [now, setNow] = useState(new Date());

  const hasSave = hasSavedSession();
  const progress = loadProgress();

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  function startNewGame() {
    const { initFactory } = useFactoryStore.getState();
    const { initEconomy } = useEconomyStore.getState();
    const { initTechnicians } = usePersonnelStore.getState();
    const { initMission } = useMissionStore.getState();

    initFactory(MISSION_1.seed);
    initEconomy(MISSION_1.startingCapital);
    initTechnicians(MISSION_1.startingTechs);
    initMission({ id: MISSION_1.id, objectives: MISSION_1.objectives, scriptedEvents: MISSION_1.scriptedEvents });
    setActiveMission(MISSION_1.id);
    setTutorialStep(0);
    resetGameTime();
    navigateTo('game');
  }

  function continueGame() {
    if (!hasSave) {
      setFlash('NO SAVED SESSION FOUND');
      setTimeout(() => setFlash(null), 2500);
      return;
    }
    navigateTo('game');
  }

  function handleAction(action: MenuAction) {
    if (action === 'new')      return startNewGame();
    if (action === 'continue') return continueGame();
    if (action === 'archive')  return navigateTo('scenario_select');
    if (action === 'journal')  return navigateTo('game');
    if (action === 'settings') return navigateTo('settings');
  }

  function isDisabled(action: MenuAction) {
    return action === 'continue' && !hasSave;
  }

  const timeStr = now.toLocaleTimeString('en-GB', { hour12: false });
  const dateStr = now.toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  }).toUpperCase();

  const completedCount = progress.completedMissions.length;
  const systemStatus = completedCount === 0 ? 'STANDBY' : 'ACTIVE';

  return (
    <div className="fixed inset-0 bg-game-bg flex flex-col overflow-hidden">
      {/* Scanline overlay */}
      <div className="absolute inset-0 bg-scanline opacity-10 pointer-events-none z-10" />

      {/* Background conveyor silhouette */}
      <MenuBackground />

      {/* ── Top bar ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-20 flex items-center justify-between px-6 py-3 border-b border-game-border bg-game-panel/80 backdrop-blur-sm"
      >
        <div className="flex items-center gap-3">
          <span className="size-2 rounded-full bg-status-ok animate-pulse" />
          <span className="font-display text-xs tracking-[0.3em] text-text-primary">
            AKIRIS INDUSTRIAL CONTROL
          </span>
        </div>
        <span className="font-mono text-xs tracking-[0.2em] text-text-muted">
          AURORA MOTORS — LINE A
        </span>
        <button
          onClick={() => navigateTo('settings')}
          className="font-mono text-[10px] tracking-[0.2em] text-text-muted hover:text-accent-bright transition-colors border border-game-border hover:border-accent/30 px-3 py-1 rounded"
        >
          SETTINGS
        </button>
      </motion.div>

      {/* ── Main content ── */}
      <div className="relative z-20 flex flex-1 overflow-hidden">

        {/* Left panel: factory status */}
        <motion.aside
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-64 border-r border-game-border bg-game-panel/60 backdrop-blur-sm flex flex-col p-5 gap-6 overflow-y-auto"
        >
          {/* Clock */}
          <div>
            <p className="font-mono text-[9px] tracking-[0.3em] text-text-muted mb-1">SYSTEM TIME</p>
            <p className="font-mono text-2xl text-text-primary tabular-nums">{timeStr}</p>
            <p className="font-mono text-[10px] text-text-muted mt-0.5">{dateStr}</p>
          </div>

          {/* Factory status */}
          <div className="border border-game-border rounded p-3 bg-game-bg/40">
            <p className="font-mono text-[9px] tracking-[0.3em] text-text-muted mb-3">FACTORY STATUS</p>
            <div className="space-y-2.5">
              <StatusRow label="LINE A" value="STANDBY" color="text-status-warning" />
              <StatusRow label="STATIONS" value="42 READY" color="text-status-ok" />
              <StatusRow label="LAST SESSION" value={hasSave ? 'SAVED' : '—'} color={hasSave ? 'text-status-ok' : 'text-text-muted'} />
              <StatusRow label="SYSTEM" value={systemStatus} color={systemStatus === 'ACTIVE' ? 'text-status-ok' : 'text-text-muted'} />
            </div>
          </div>

          {/* Qualification */}
          <div className="border border-game-border rounded p-3 bg-game-bg/40">
            <p className="font-mono text-[9px] tracking-[0.3em] text-text-muted mb-3">QUALIFICATION</p>
            <div className="space-y-2.5">
              <StatusRow label="PROGRESS" value={`${completedCount}/10`} color="text-text-primary" />
              <StatusRow
                label="MECHANIC"
                value={completedCount >= 10 ? 'CERTIFIED' : 'LOCKED'}
                color={completedCount >= 10 ? 'text-status-ok' : 'text-text-muted'}
              />
            </div>
            {/* Progress bar */}
            <div className="mt-3">
              <div className="h-1 bg-game-border rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-accent rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(completedCount / 10, 1) * 100}%` }}
                  transition={{ duration: 1, delay: 0.5, ease: 'easeOut' }}
                />
              </div>
              <p className="font-mono text-[9px] text-text-muted mt-1">
                {completedCount >= 10 ? 'ALL SCENARIOS COMPLETE' : `${10 - completedCount} SCENARIOS REMAINING`}
              </p>
            </div>
          </div>

          {/* Discard save button */}
          {hasSave && (
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => clearSession()}
              className="font-mono text-[10px] tracking-[0.2em] text-status-critical/60 hover:text-status-critical border border-status-critical/20 hover:border-status-critical/40 rounded px-3 py-2 transition-all text-left"
            >
              DISCARD SAVED SESSION
            </motion.button>
          )}
        </motion.aside>

        {/* Center/right: title + menu */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 gap-10">

          {/* Title block */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="text-center"
          >
            <p className="font-mono text-[9px] tracking-[0.5em] text-text-muted mb-3">
              AURORA MOTORS INC.
            </p>
            <h1 className="font-display text-6xl md:text-7xl font-black tracking-[0.12em] text-white leading-none">
              AKIRIS
            </h1>
            <p className="font-display text-sm font-bold tracking-[0.3em] text-accent-bright mt-2">
              INDUSTRIAL CONTROL
            </p>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="mt-4 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent"
            />
          </motion.div>

          {/* Flash message */}
          <AnimatePresence>
            {flash && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="font-mono text-xs tracking-[0.2em] text-status-critical border border-status-critical/30 bg-status-critical/10 rounded px-4 py-2"
              >
                {flash}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Menu items */}
          <motion.nav
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col gap-1 w-full max-w-sm"
          >
            {MENU_ITEMS.map((item, i) => {
              const disabled = isDisabled(item.action);
              const isSelected = selected === item.id;

              return (
                <motion.button
                  key={item.id}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.07 }}
                  disabled={disabled}
                  onClick={() => {
                    if (disabled) return;
                    setSelected(item.id);
                    handleAction(item.action);
                  }}
                  onMouseEnter={() => !disabled && setSelected(item.id)}
                  className={`
                    group relative flex items-center gap-3 px-5 py-3 rounded text-left
                    font-mono text-sm tracking-[0.2em] transition-all duration-150
                    ${disabled
                      ? 'opacity-25 cursor-not-allowed text-text-muted'
                      : isSelected
                        ? 'text-white bg-accent/10 border border-accent/30 cursor-pointer'
                        : 'text-text-secondary hover:text-text-primary border border-transparent hover:border-game-border cursor-pointer'
                    }
                  `}
                >
                  {/* Left accent bar */}
                  {isSelected && !disabled && (
                    <motion.div
                      layoutId="menu-accent"
                      className="absolute left-0 top-1 bottom-1 w-0.5 bg-accent rounded-full"
                    />
                  )}
                  <span className={`
                    font-mono text-xs
                    ${disabled ? 'text-text-muted' : isSelected ? 'text-accent' : 'text-text-muted group-hover:text-accent/60'}
                  `}>
                    &gt;
                  </span>
                  {item.label}
                  {item.id === 'continue' && hasSave && (
                    <span className="ml-auto font-mono text-[9px] tracking-wider text-status-ok opacity-70">
                      SAVED
                    </span>
                  )}
                  {item.id === 'continue' && !hasSave && (
                    <span className="ml-auto font-mono text-[9px] tracking-wider text-text-muted opacity-50">
                      NO SAVE
                    </span>
                  )}
                </motion.button>
              );
            })}
          </motion.nav>
        </div>
      </div>

      {/* ── Bottom status bar ── */}
      <motion.footer
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="relative z-20 flex items-center justify-between px-6 py-2 border-t border-game-border bg-game-panel/80 backdrop-blur-sm"
      >
        <span className="font-mono text-[9px] tracking-[0.2em] text-text-muted">
          AURORA MOTORS ASSEMBLY — LINE A — SHIFT OPERATIONS SYSTEM v1.0
        </span>
        <div className="flex items-center gap-4">
          <span className="font-mono text-[9px] tracking-[0.2em] text-status-ok">
            ALL SYSTEMS NOMINAL
          </span>
          <span className="size-1.5 rounded-full bg-status-ok animate-pulse" />
        </div>
      </motion.footer>
    </div>
  );
}

// ── Status row helper ─────────────────────────────────────────

function StatusRow({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="font-mono text-[9px] tracking-wider text-text-muted">{label}</span>
      <span className={`font-mono text-[9px] tracking-wider ${color}`}>{value}</span>
    </div>
  );
}

// ── Background factory silhouette ─────────────────────────────

function MenuBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Ambient glows */}
      <div className="absolute top-1/3 left-1/2 w-[500px] h-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/4 blur-[160px]" />
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-accent/3 blur-[120px]" />

      {/* Factory silhouette SVG */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.04]"
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Body zone stations */}
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={`bg-b${i}`} x={80 + i * 92} y={120} width={82} height={64} rx="4"
            fill="none" stroke="#3B82F6" strokeWidth="0.8" />
        ))}
        {/* Paint zone stations */}
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={`bg-p${i}`} x={80 + i * 92} y={330} width={82} height={64} rx="4"
            fill="none" stroke="#8B5CF6" strokeWidth="0.8" />
        ))}
        {/* Final zone stations */}
        {Array.from({ length: 16 }).map((_, i) => (
          <rect key={`bg-f${i}`} x={40 + i * 70} y={540} width={62} height={56} rx="4"
            fill="none" stroke="#10B981" strokeWidth="0.8" />
        ))}
        {/* Conveyor lines */}
        <line x1="80" y1="183" x2="1180" y2="183" stroke="#374151" strokeWidth="1" strokeDasharray="10 5" />
        <line x1="80" y1="393" x2="1180" y2="393" stroke="#374151" strokeWidth="1" strokeDasharray="10 5" />
        <line x1="40" y1="600" x2="1160" y2="600" stroke="#374151" strokeWidth="1" strokeDasharray="10 5" />
      </svg>

      {/* Animated conveyor strip — very subtle */}
      <div
        className="absolute left-0 right-0 h-3 bg-conveyor animate-conveyor-move opacity-[0.03]"
        style={{ top: '32%' }}
      />
      <div
        className="absolute left-0 right-0 h-3 bg-conveyor animate-conveyor-move opacity-[0.03]"
        style={{ top: '58%' }}
      />
    </div>
  );
}
