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

// ── Component ─────────────────────────────────────────────────

export function MenuScreen() {
  const { navigateTo, setActiveMission, setTutorialStep, resetGameTime } = useGameStore();
  const [flash, setFlash] = useState<string | null>(null);
  const [now, setNow] = useState(new Date());
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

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

  const timeStr = now.toLocaleTimeString('en-GB', { hour12: false });
  const dateStr = now.toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  }).toUpperCase();

  const completedCount = progress.completedMissions.length;

  return (
    <div className="fixed inset-0 bg-game-bg flex flex-col overflow-hidden">
      {/* Scanline overlay */}
      <div className="absolute inset-0 bg-scanline opacity-10 pointer-events-none z-10" />

      {/* Background factory silhouette */}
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
        <span className="font-mono text-xs tracking-[0.2em] text-text-muted hidden md:block">
          AURORA MOTORS — LINE A
        </span>
        <button
          onClick={() => navigateTo('settings')}
          className="font-mono text-[10px] tracking-[0.2em] text-text-muted hover:text-accent-bright transition-colors border border-game-border hover:border-accent/50 px-3 py-1 rounded"
        >
          SETTINGS
        </button>
      </motion.div>

      {/* ── Main content — centered column ── */}
      <div className="relative z-20 flex flex-1 flex-col items-center justify-center overflow-hidden px-4 gap-8">

        {/* Title block */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-center"
        >
          <p className="font-mono text-[9px] tracking-[0.5em] text-text-muted mb-2">
            AURORA MOTORS INC.
          </p>
          <h1 className="font-display text-6xl md:text-7xl font-black tracking-[0.12em] text-text-primary leading-none">
            AKIRIS
          </h1>
          <p className="font-display text-sm font-bold tracking-[0.3em] text-accent-bright mt-2">
            INDUSTRIAL CONTROL
          </p>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.7, duration: 0.5 }}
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
              className="font-mono text-xs tracking-[0.2em] text-status-critical border border-status-critical/30 bg-status-critical/10 rounded px-4 py-2 absolute top-24"
            >
              {flash}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mode cards row */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="flex gap-4 items-stretch flex-wrap justify-center"
        >
          {/* Card 1: NEW CAMPAIGN */}
          <ModeCard
            id="new"
            label="NEW CAMPAIGN"
            subtitle="Begin qualification program"
            icon={<FactoryBlueprintIcon />}
            hovered={hoveredCard === 'new'}
            onHover={setHoveredCard}
            onClick={startNewGame}
          />

          {/* Card 2: CONTINUE */}
          <ModeCard
            id="continue"
            label="CONTINUE"
            subtitle={hasSave ? 'Resume saved progress' : 'No save found'}
            icon={<ResumeIcon />}
            hovered={hoveredCard === 'continue'}
            onHover={setHoveredCard}
            onClick={continueGame}
            disabled={!hasSave}
          />

          {/* Card 3: SCENARIOS */}
          <ModeCard
            id="scenarios"
            label="SCENARIOS"
            subtitle="Browse qualification archive"
            icon={<ScenarioIcon />}
            hovered={hoveredCard === 'scenarios'}
            onHover={setHoveredCard}
            onClick={() => navigateTo('scenario_select')}
          />
        </motion.div>

        {/* Secondary text buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="flex items-center gap-6"
        >
          <button
            onClick={() => navigateTo('game')}
            className="font-mono text-xs tracking-[0.2em] text-accent-bright hover:text-accent-glow transition-colors"
          >
            ENGINEERING JOURNAL
          </button>
          <span className="text-text-muted">·</span>
          <button
            onClick={() => navigateTo('settings')}
            className="font-mono text-xs tracking-[0.2em] text-text-muted hover:text-accent-bright transition-colors"
          >
            SETTINGS
          </button>
          {hasSave && (
            <>
              <span className="text-text-muted">·</span>
              <button
                onClick={() => clearSession()}
                className="font-mono text-[10px] tracking-[0.2em] text-status-critical/50 hover:text-status-critical transition-colors"
              >
                DISCARD SAVE
              </button>
            </>
          )}
        </motion.div>
      </div>

      {/* ── Bottom status bar ── */}
      <motion.footer
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="relative z-20 flex items-center justify-between px-6 py-2 border-t border-game-border bg-game-panel/80 backdrop-blur-sm"
      >
        <div className="flex items-center gap-4">
          <span className="font-mono text-[9px] tracking-[0.2em] text-text-muted">
            AURORA MOTORS ASSEMBLY — LINE A — SHIFT OPERATIONS SYSTEM v1.0
          </span>
          <span className="font-mono text-[9px] text-text-muted hidden md:block">
            {dateStr} · {timeStr}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-[9px] tracking-[0.2em] text-text-muted hidden sm:block">
            PROGRESS: {completedCount}/10
          </span>
          <span className="font-mono text-[9px] tracking-[0.2em] text-status-ok">
            ALL SYSTEMS NOMINAL
          </span>
          <span className="size-1.5 rounded-full bg-status-ok animate-pulse" />
        </div>
      </motion.footer>
    </div>
  );
}

// ── Mode Card ──────────────────────────────────────────────────

interface ModeCardProps {
  id: string;
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  hovered: boolean;
  onHover: (id: string | null) => void;
  onClick: () => void;
  disabled?: boolean;
}

function ModeCard({ id, label, subtitle, icon, hovered, onHover, onClick, disabled }: ModeCardProps) {
  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.03, y: -4 } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      onClick={!disabled ? onClick : undefined}
      onMouseEnter={() => !disabled && onHover(id)}
      onMouseLeave={() => onHover(null)}
      disabled={disabled}
      className={`
        relative flex flex-col overflow-hidden rounded-xl
        transition-all duration-200 text-left
        ${disabled
          ? 'opacity-40 cursor-not-allowed border border-game-border bg-game-panel'
          : hovered
            ? 'border-accent bg-game-elevated shadow-glow-accent cursor-pointer'
            : 'border-game-border bg-game-panel hover:border-accent/60 cursor-pointer'
        }
        border
      `}
      style={{ width: 200, minHeight: 180 }}
    >
      {/* Thumbnail area — top 60% */}
      <div
        className={`flex items-center justify-center transition-colors duration-200`}
        style={{
          height: 110,
          background: hovered && !disabled
            ? 'linear-gradient(135deg, #2A2418 0%, #221E16 100%)'
            : '#1C1612',
          borderBottom: `1px solid ${hovered && !disabled ? '#C87A18' : '#3D3425'}`,
        }}
      >
        {icon}
      </div>

      {/* Label area — bottom 40% */}
      <div className="px-4 py-3 flex flex-col gap-0.5">
        <span className={`font-display text-xs font-bold tracking-[0.2em] uppercase transition-colors duration-200 ${hovered && !disabled ? 'text-accent-bright' : 'text-text-primary'}`}>
          {label}
        </span>
        <span className="font-mono text-[9px] tracking-wider text-text-muted">
          {subtitle}
        </span>
      </div>

      {/* Hover amber accent line at top */}
      {hovered && !disabled && (
        <motion.div
          layoutId="card-accent-top"
          className="absolute top-0 left-0 right-0 h-0.5 bg-accent"
          initial={false}
        />
      )}
    </motion.button>
  );
}

// ── SVG Icon Components ────────────────────────────────────────

function FactoryBlueprintIcon() {
  return (
    <svg viewBox="0 0 80 80" width="64" height="64" fill="none">
      {/* Blueprint grid */}
      <rect x="8" y="8" width="64" height="64" rx="4" stroke="#3D3425" strokeWidth="1" fill="#141008" />
      {/* Grid lines */}
      {[20, 32, 44, 56].map((v) => (
        <g key={v}>
          <line x1="8" y1={v} x2="72" y2={v} stroke="#3D3425" strokeWidth="0.5" />
          <line x1={v} y1="8" x2={v} y2="72" stroke="#3D3425" strokeWidth="0.5" />
        </g>
      ))}
      {/* Factory outline */}
      <rect x="16" y="30" width="48" height="28" rx="2" stroke="#C87A18" strokeWidth="1.5" />
      {/* Roof */}
      <polyline points="12,30 40,16 68,30" stroke="#C87A18" strokeWidth="1.5" />
      {/* Door */}
      <rect x="34" y="44" width="12" height="14" rx="1" stroke="#E6A020" strokeWidth="1" />
      {/* Windows */}
      <rect x="20" y="36" width="10" height="8" rx="1" stroke="#E6A020" strokeWidth="1" />
      <rect x="50" y="36" width="10" height="8" rx="1" stroke="#E6A020" strokeWidth="1" />
      {/* Chimneys */}
      <rect x="22" y="20" width="5" height="10" stroke="#C87A18" strokeWidth="1" />
      <rect x="53" y="20" width="5" height="10" stroke="#C87A18" strokeWidth="1" />
    </svg>
  );
}

function ResumeIcon() {
  return (
    <svg viewBox="0 0 80 80" width="64" height="64" fill="none">
      {/* Outer circle */}
      <circle cx="40" cy="40" r="28" stroke="#3D3425" strokeWidth="1.5" />
      {/* Progress arc */}
      <circle cx="40" cy="40" r="28" stroke="#C87A18" strokeWidth="2.5"
        strokeDasharray="88 176" strokeDashoffset="22" strokeLinecap="round"
        transform="rotate(-90 40 40)" />
      {/* Play triangle */}
      <polygon points="34,30 56,40 34,50" fill="#E6A020" />
      {/* Inner circle */}
      <circle cx="40" cy="40" r="6" fill="none" stroke="#3D3425" strokeWidth="1" />
    </svg>
  );
}

function ScenarioIcon() {
  return (
    <svg viewBox="0 0 80 80" width="64" height="64" fill="none">
      {/* File/document */}
      <rect x="20" y="12" width="40" height="52" rx="3" stroke="#3D3425" strokeWidth="1.5" fill="#141008" />
      {/* Folded corner */}
      <polyline points="48,12 60,24 60,24 48,24 48,12" stroke="#3D3425" strokeWidth="1" fill="#1C1612" />
      {/* Text lines */}
      <line x1="27" y1="34" x2="53" y2="34" stroke="#C87A18" strokeWidth="1.5" />
      <line x1="27" y1="42" x2="47" y2="42" stroke="#3D3425" strokeWidth="1.5" />
      <line x1="27" y1="50" x2="50" y2="50" stroke="#3D3425" strokeWidth="1.5" />
      {/* Gear/badge on bottom right */}
      <circle cx="52" cy="58" r="8" fill="#221E16" stroke="#C87A18" strokeWidth="1.5" />
      <circle cx="52" cy="58" r="3" fill="#C87A18" />
    </svg>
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
            fill="none" stroke="#C87A18" strokeWidth="0.8" />
        ))}
        {/* Paint zone stations */}
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={`bg-p${i}`} x={80 + i * 92} y={330} width={82} height={64} rx="4"
            fill="none" stroke="#C87A18" strokeWidth="0.8" />
        ))}
        {/* Final zone stations */}
        {Array.from({ length: 16 }).map((_, i) => (
          <rect key={`bg-f${i}`} x={40 + i * 70} y={540} width={62} height={56} rx="4"
            fill="none" stroke="#C87A18" strokeWidth="0.8" />
        ))}
        {/* Conveyor lines */}
        <line x1="80" y1="183" x2="1180" y2="183" stroke="#3D3425" strokeWidth="1" strokeDasharray="10 5" />
        <line x1="80" y1="393" x2="1180" y2="393" stroke="#3D3425" strokeWidth="1" strokeDasharray="10 5" />
        <line x1="40" y1="600" x2="1160" y2="600" stroke="#3D3425" strokeWidth="1" strokeDasharray="10 5" />
      </svg>

      {/* Animated conveyor strip */}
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
