import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Lock, Play, Zap, AlertTriangle } from 'lucide-react';
import { useGameStore } from '../game/state/gameStore';
import { useFactoryStore } from '../game/state/factoryStore';
import { useEconomyStore } from '../game/state/economyStore';
import { usePersonnelStore } from '../game/state/personnelStore';
import { useMissionStore } from '../game/state/missionStore';
import { useDiagnosticStore } from '../game/state/diagnosticStore';
import { MISSION_1 } from '../game/missions/mission1';
import {
  DIAGNOSTIC_SCENARIOS,
  DISASTER_SCENARIOS,
  QUALIFICATION_SCENARIOS,
} from '../game/scenarios/catalog';
import { loadProgress } from '../game/utils/persistence';
import type { DiagnosticScenario, DisasterScenario } from '../game/types/diagnostic';

// ── Helpers ───────────────────────────────────────────────────

function difficultyLabel(n: number): string {
  if (n <= 2) return 'INTRODUCTORY';
  if (n <= 4) return 'STANDARD';
  if (n <= 6) return 'ELEVATED';
  if (n <= 8) return 'ADVANCED';
  return 'CRITICAL';
}

function difficultyColor(n: number): string {
  if (n <= 2) return '#10B981';
  if (n <= 4) return '#3B82F6';
  if (n <= 6) return '#F59E0B';
  if (n <= 8) return '#EF4444';
  return '#DC2626';
}

function DifficultyDots({ n, max = 5 }: { n: number; max?: number }) {
  const filled = Math.round((n / 10) * max);
  const color = difficultyColor(n);
  return (
    <div className="flex gap-1">
      {Array.from({ length: max }).map((_, i) => (
        <span
          key={i}
          className="inline-block size-1.5 rounded-full"
          style={{ backgroundColor: i < filled ? color : '#3D3425' }}
        />
      ))}
    </div>
  );
}

// ── Component ─────────────────────────────────────────────────

export function ScenarioSelectScreen() {
  const { navigateTo, setActiveMission, setTutorialStep, resetGameTime } = useGameStore();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [launchError, setLaunchError] = useState<string | null>(null);

  const progress = loadProgress();
  const completedCount = progress.completedMissions.length;
  const allQualDone = completedCount >= QUALIFICATION_SCENARIOS.length;

  function isScenarioUnlocked(s: DiagnosticScenario): boolean {
    if (progress.debugUnlockAll) return true;
    if (s.qualificationNumber === 1) return true;
    // Each scenario unlocks when the previous one is completed
    const prevId = QUALIFICATION_SCENARIOS.find(
      (q) => q.qualificationNumber === s.qualificationNumber - 1,
    )?.id;
    if (!prevId) return true;
    return progress.completedMissions.includes(prevId as never);
  }

  function isCompleted(id: string): boolean {
    return progress.completedMissions.includes(id as never);
  }

  function launchScenario(scenario: DiagnosticScenario) {
    if (!isScenarioUnlocked(scenario)) {
      setLaunchError('COMPLETE PREVIOUS SCENARIO TO UNLOCK');
      setTimeout(() => setLaunchError(null), 2500);
      return;
    }

    const { initFactory } = useFactoryStore.getState();
    const { initEconomy } = useEconomyStore.getState();
    const { initTechnicians } = usePersonnelStore.getState();
    const { initMission } = useMissionStore.getState();
    const { loadScenario } = useDiagnosticStore.getState();

    initFactory(scenario.seed);
    initEconomy(scenario.startingCapital);
    initTechnicians(MISSION_1.startingTechs);
    initMission({ id: MISSION_1.id, objectives: MISSION_1.objectives, scriptedEvents: MISSION_1.scriptedEvents });
    setActiveMission(MISSION_1.id);
    setTutorialStep(null);
    resetGameTime();
    loadScenario(scenario.id);
    navigateTo('game');
  }

  function launchDisaster(_scenario: DisasterScenario) {
    if (!allQualDone) {
      setLaunchError('COMPLETE ALL QUALIFICATION SCENARIOS TO UNLOCK');
      setTimeout(() => setLaunchError(null), 2500);
      return;
    }

    const { initFactory } = useFactoryStore.getState();
    const { initEconomy } = useEconomyStore.getState();
    const { initTechnicians } = usePersonnelStore.getState();
    const { initMission } = useMissionStore.getState();

    initFactory(MISSION_1.seed);
    initEconomy(MISSION_1.startingCapital);
    initTechnicians(MISSION_1.startingTechs);
    initMission({ id: MISSION_1.id, objectives: MISSION_1.objectives, scriptedEvents: MISSION_1.scriptedEvents });
    setActiveMission(MISSION_1.id);
    setTutorialStep(null);
    resetGameTime();
    navigateTo('game');
  }

  return (
    <div className="fixed inset-0 bg-game-bg flex flex-col overflow-hidden">
      {/* Scanline */}
      <div className="absolute inset-0 bg-scanline opacity-10 pointer-events-none z-10" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-20 flex items-center gap-4 px-6 py-3 border-b border-game-border bg-game-panel/80 backdrop-blur-sm"
      >
        <button
          onClick={() => navigateTo('menu')}
          className="p-1.5 rounded border border-game-border hover:border-accent/40 hover:bg-game-hover text-text-muted hover:text-text-primary transition-all"
        >
          <ChevronLeft size={15} />
        </button>
        <div>
          <h1 className="font-display text-sm font-bold tracking-[0.2em] text-text-primary">
            SCENARIO ARCHIVE
          </h1>
          <p className="font-mono text-[9px] tracking-[0.2em] text-text-muted">
            TECHNICAL BRIEFING FOLDER — AURORA MOTORS LINE A
          </p>
        </div>

        {/* Error flash */}
        <AnimatePresence>
          {launchError && (
            <motion.span
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="ml-auto font-mono text-[10px] tracking-[0.2em] text-status-critical border border-status-critical/30 bg-status-critical/10 rounded px-3 py-1"
            >
              {launchError}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Main layout */}
      <div className="relative z-20 flex flex-1 overflow-hidden">

        {/* Left sidebar: qualification tracker */}
        <motion.aside
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="w-56 border-r border-game-border bg-game-panel/50 flex flex-col p-4 gap-4 overflow-y-auto shrink-0"
        >
          <div>
            <p className="font-mono text-[9px] tracking-[0.3em] text-text-muted mb-3">
              QUALIFICATION TRACK
            </p>
            <div className="space-y-1.5">
              {QUALIFICATION_SCENARIOS.map((s, i) => {
                const done = isCompleted(s.id);
                const unlocked = isScenarioUnlocked(s);
                const isCurrent = !done && unlocked;
                return (
                  <div key={s.id} className="flex items-center gap-2.5">
                    {/* Step indicator */}
                    <div className="relative flex-shrink-0">
                      {done ? (
                        <div className="size-4 rounded-sm bg-status-ok/20 border border-status-ok flex items-center justify-center">
                          <span className="text-status-ok text-[8px]">✓</span>
                        </div>
                      ) : isCurrent ? (
                        <motion.div
                          animate={{ opacity: [1, 0.4, 1] }}
                          transition={{ repeat: Infinity, duration: 1.2 }}
                          className="size-4 rounded-sm bg-accent/20 border border-accent"
                        />
                      ) : (
                        <div className="size-4 rounded-sm bg-game-border/40 border border-game-border opacity-40 flex items-center justify-center">
                          <Lock size={8} className="text-text-muted" />
                        </div>
                      )}
                    </div>
                    <span className={`font-mono text-[9px] tracking-wider truncate ${
                      done ? 'text-status-ok' : isCurrent ? 'text-accent-bright' : 'text-text-muted opacity-40'
                    }`}>
                      QS-{String(i + 1).padStart(2, '0')} {s.title.substring(0, 14)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Progress bar */}
          <div className="border-t border-game-border pt-3">
            <div className="flex justify-between font-mono text-[9px] text-text-muted mb-1.5">
              <span>PROGRESS</span>
              <span className={completedCount >= 10 ? 'text-status-ok' : 'text-text-primary'}>
                {Math.min(completedCount, 10)}/10
              </span>
            </div>
            <div className="h-1.5 bg-game-border rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-accent rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(completedCount / 10, 1) * 100}%` }}
                transition={{ duration: 1, delay: 0.4 }}
              />
            </div>
          </div>

          {/* Mechanic certified badge */}
          <AnimatePresence>
            {allQualDone && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="border border-status-ok/40 bg-status-ok/10 rounded p-3 text-center"
              >
                <div className="font-mono text-[9px] tracking-[0.2em] text-status-ok">
                  MECHANIC CERTIFIED
                </div>
                <div className="font-mono text-[8px] text-text-muted mt-1">
                  DISASTERS UNLOCKED
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Disaster lock notice */}
          {!allQualDone && (
            <div className="border border-game-border rounded p-3 opacity-40">
              <p className="font-mono text-[8px] tracking-[0.15em] text-text-muted text-center">
                ADVANCED SCENARIOS LOCKED<br />
                Complete all 10 qualification<br />
                scenarios to unlock
              </p>
            </div>
          )}
        </motion.aside>

        {/* Scenario catalog */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Qualification scenarios */}
          <section>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="font-mono text-[9px] tracking-[0.4em] text-text-muted mb-4"
            >
              QUALIFICATION SCENARIOS — {Math.min(completedCount, 10)}/{QUALIFICATION_SCENARIOS.length} COMPLETED
            </motion.p>
            <div className="grid gap-3 md:grid-cols-2">
              {DIAGNOSTIC_SCENARIOS.map((scenario, i) => (
                <ScenarioCard
                  key={scenario.id}
                  scenario={scenario}
                  index={i}
                  unlocked={isScenarioUnlocked(scenario)}
                  completed={isCompleted(scenario.id)}
                  hovered={hoveredId === scenario.id}
                  onHover={setHoveredId}
                  onLaunch={launchScenario}
                />
              ))}
            </div>
          </section>

          {/* Disaster scenarios */}
          <section>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex items-center gap-3 mb-4"
            >
              <Zap size={12} className="text-status-critical" />
              <p className="font-mono text-[9px] tracking-[0.4em] text-status-critical/70">
                ADVANCED SCENARIOS — DISASTERS
              </p>
              {!allQualDone && (
                <span className="font-mono text-[8px] tracking-wider text-text-muted border border-game-border rounded px-2 py-0.5">
                  LOCKED
                </span>
              )}
            </motion.div>
            <div className="grid gap-3 md:grid-cols-2">
              {DISASTER_SCENARIOS.map((scenario, i) => (
                <DisasterCard
                  key={scenario.id}
                  scenario={scenario}
                  index={i}
                  unlocked={allQualDone}
                  hovered={hoveredId === scenario.id}
                  onHover={setHoveredId}
                  onLaunch={launchDisaster}
                />
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

// ── Scenario Card ─────────────────────────────────────────────

interface ScenarioCardProps {
  scenario: DiagnosticScenario;
  index: number;
  unlocked: boolean;
  completed: boolean;
  hovered: boolean;
  onHover: (id: string | null) => void;
  onLaunch: (s: DiagnosticScenario) => void;
}

function ScenarioCard({
  scenario, index, unlocked, completed, hovered, onHover, onLaunch,
}: ScenarioCardProps) {
  const qNum = scenario.qualificationNumber;
  const color = difficultyColor(qNum);
  const diffLabel = difficultyLabel(qNum);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.05 }}
      onMouseEnter={() => onHover(scenario.id)}
      onMouseLeave={() => onHover(null)}
      className={`
        relative rounded border overflow-hidden transition-all duration-150
        ${unlocked
          ? hovered
            ? 'border-accent/40 bg-game-panel/80 cursor-pointer'
            : 'border-game-border bg-game-panel/60 cursor-pointer'
          : 'border-game-border/30 bg-game-panel/30 opacity-50 cursor-not-allowed'
        }
      `}
      onClick={() => unlocked && onLaunch(scenario)}
    >
      {/* Left color stripe */}
      <div
        className="absolute left-0 top-0 bottom-0 w-0.5"
        style={{ backgroundColor: completed ? '#10B981' : unlocked ? color : '#3D3425' }}
      />

      <div className="pl-4 pr-4 py-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          {/* Badge */}
          <div
            className="flex-shrink-0 font-mono text-[10px] font-bold tracking-wider px-2 py-1 rounded"
            style={{
              backgroundColor: `${completed ? '#10B981' : color}18`,
              color: completed ? '#10B981' : color,
              border: `1px solid ${completed ? '#10B981' : color}30`,
            }}
          >
            QS-{String(qNum).padStart(2, '0')}
          </div>

          {/* Status pill */}
          <div className={`font-mono text-[8px] tracking-[0.2em] px-2 py-0.5 rounded border ${
            completed
              ? 'text-status-ok border-status-ok/30 bg-status-ok/10'
              : unlocked
                ? 'text-accent-bright border-accent/30 bg-accent/10'
                : 'text-text-muted border-game-border'
          }`}>
            {completed ? 'COMPLETED' : unlocked ? 'AVAILABLE' : 'LOCKED'}
          </div>
        </div>

        <h3 className="font-display text-sm font-bold text-text-primary mb-0.5">{scenario.title}</h3>
        <p className="font-mono text-[9px] tracking-wider text-text-muted mb-2">{scenario.subtitle}</p>
        <p className="font-body text-xs text-text-secondary leading-relaxed mb-3 line-clamp-2">
          {scenario.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DifficultyDots n={qNum} />
            <span className="font-mono text-[8px] tracking-wider text-text-muted">{diffLabel}</span>
          </div>

          {unlocked && !completed && (
            <span className="flex items-center gap-1 font-mono text-[9px] tracking-wider text-accent-bright">
              <Play size={9} /> START INVESTIGATION
            </span>
          )}
          {!unlocked && (
            <span className="flex items-center gap-1 font-mono text-[9px] tracking-wider text-text-muted opacity-60">
              <Lock size={9} /> LOCKED
            </span>
          )}
          {completed && (
            <span className="font-mono text-[9px] tracking-wider text-status-ok">
              ✓ COMPLETE
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ── Disaster Card ─────────────────────────────────────────────

interface DisasterCardProps {
  scenario: DisasterScenario;
  index: number;
  unlocked: boolean;
  hovered: boolean;
  onHover: (id: string | null) => void;
  onLaunch: (s: DisasterScenario) => void;
}

function DisasterCard({
  scenario, index, unlocked, hovered, onHover, onLaunch,
}: DisasterCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 + index * 0.08 }}
      onMouseEnter={() => onHover(scenario.id)}
      onMouseLeave={() => onHover(null)}
      className={`
        relative rounded border overflow-hidden transition-all duration-150
        ${unlocked
          ? hovered
            ? 'border-status-critical/40 bg-game-panel/80 cursor-pointer'
            : 'border-status-critical/20 bg-game-panel/60 cursor-pointer'
          : 'border-game-border/20 bg-game-panel/20 opacity-40 cursor-not-allowed'
        }
      `}
      onClick={() => unlocked && onLaunch(scenario)}
    >
      {/* Left stripe */}
      <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-status-critical" />

      <div className="pl-4 pr-4 py-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2">
            <AlertTriangle size={12} className="text-status-critical" />
            <span className="font-mono text-[10px] tracking-[0.2em] text-status-critical">
              DISASTER SCENARIO
            </span>
          </div>
          <div className={`font-mono text-[8px] tracking-[0.2em] px-2 py-0.5 rounded border ${
            unlocked
              ? 'text-status-critical border-status-critical/30 bg-status-critical/10'
              : 'text-text-muted border-game-border'
          }`}>
            {unlocked ? 'AVAILABLE' : 'LOCKED'}
          </div>
        </div>

        <h3 className="font-display text-sm font-bold text-text-primary mb-0.5">{scenario.title}</h3>
        <p className="font-mono text-[9px] tracking-wider text-status-critical/60 mb-2 uppercase">
          {scenario.type.replace('_', ' ')}
        </p>
        <p className="font-body text-xs text-text-secondary leading-relaxed mb-3 line-clamp-2">
          {scenario.description}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DifficultyDots n={10} />
            <span className="font-mono text-[8px] tracking-wider text-status-critical/70">CRITICAL</span>
          </div>
          {unlocked ? (
            <span className="flex items-center gap-1 font-mono text-[9px] tracking-wider text-status-critical">
              <Play size={9} /> LAUNCH SCENARIO
            </span>
          ) : (
            <span className="flex items-center gap-1 font-mono text-[9px] tracking-wider text-text-muted opacity-60">
              <Lock size={9} /> LOCKED
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
