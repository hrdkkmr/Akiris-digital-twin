// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Control Room Screen
// Main gameplay screen. Industrial control room layout.
// Replaces GameScreen.tsx
// ============================================================

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle, BookOpenCheck, Monitor, Video,
  Activity, Search, DollarSign, TrendingUp, Layers,
  Tv2, ChevronRight, Building2,
} from 'lucide-react';
import { useGameLoop } from '../game/hooks/useGameLoop';
import { useGameStore } from '../game/state/gameStore';
import { useFactoryStore } from '../game/state/factoryStore';
import { useEconomyStore } from '../game/state/economyStore';
import { useMissionStore } from '../game/state/missionStore';
import { useDiagnosticStore } from '../game/state/diagnosticStore';
import { useDisasterStore } from '../game/state/disasterStore';
import { GameHUD } from '../components/game/hud/GameHUD';
import { FactoryFloor } from '../components/game/factory/FactoryFloor';
import { StationInspector } from '../components/game/panels/StationInspector';
import { FinancialPanel } from '../components/game/panels/FinancialPanel';
import { UpgradePanel } from '../components/game/panels/UpgradePanel';
import { JournalPanel } from '../components/game/panels/JournalPanel';
import { MinigameHost } from '../components/game/minigames/MinigameHost';
// New components — created by other agents, imported here
import { CCTVFeed } from '../components/cctv/CCTVFeed';
import { SensorDashboard } from '../components/sensors/SensorDashboard';
import { InvestigationPanel } from '../components/diagnostic/InvestigationPanel';
import { DiagnosticDecision } from '../components/diagnostic/DiagnosticDecision';
import { InterventionPanel } from '../components/diagnostic/InterventionPanel';
import { EvidenceBoard } from '../components/diagnostic/EvidenceBoard';
import { TutorialSystem } from '../components/tutorial/TutorialSystem';
import { MISSION_1 } from '../game/missions/mission1';
import { saveSession } from '../game/utils/persistence';
import { generateId } from '../game/utils/formatters';

type PanelTab = 'station' | 'investigate' | 'financial' | 'upgrades';

// ── Severity colours ──────────────────────────────────────────
function severityColor(sev: string) {
  if (sev === 'critical') return 'bg-status-critical text-white';
  if (sev === 'major')    return 'bg-status-warning text-game-bg';
  return 'bg-text-muted text-game-bg';
}

function severityBorder(sev: string) {
  if (sev === 'critical') return 'border-status-critical/40 bg-status-critical/10';
  if (sev === 'major')    return 'border-status-warning/40 bg-status-warning/10';
  return 'border-game-border bg-game-panel/50';
}

// ── Time-since helper ─────────────────────────────────────────
function minutesAgo(detectedAt: number, gameTime: number) {
  const diff = Math.max(0, gameTime - detectedAt);
  if (diff < 60) return `${Math.floor(diff)}m ago`;
  return `${Math.floor(diff / 60)}h ${Math.floor(diff % 60)}m ago`;
}

// ── View tab definitions ──────────────────────────────────────
const VIEW_TABS: Array<{
  id: 'factory' | 'cctv' | 'sensors';
  label: string;
  icon: React.ReactNode;
}> = [
  { id: 'factory',  label: 'FACTORY OVERVIEW', icon: <Layers size={12} /> },
  { id: 'cctv',     label: 'CCTV FEED',         icon: <Tv2 size={12} /> },
  { id: 'sensors',  label: 'SENSOR DATA',        icon: <Activity size={12} /> },
];

// ── Right panel tab definitions ───────────────────────────────
const RIGHT_TABS: Array<{ id: PanelTab; label: string; icon: React.ReactNode }> = [
  { id: 'station',    label: 'STATION',    icon: <Monitor size={12} /> },
  { id: 'investigate',label: 'INVESTIGATE',icon: <Search size={12} /> },
  { id: 'financial',  label: 'FINANCIAL',  icon: <DollarSign size={12} /> },
  { id: 'upgrades',   label: 'UPGRADES',   icon: <TrendingUp size={12} /> },
];

// ═════════════════════════════════════════════════════════════
// ControlRoom
// ═════════════════════════════════════════════════════════════

export function ControlRoom() {
  const {
    activeMissionId,
    navigateTo,
    setTutorialStep,
    journalOpen,
    openJournal,
    closeJournal,
    activeView,
    setActiveView,
    openCamera,
    gameTime,
  } = useGameStore((s) => ({
    activeMissionId:  s.activeMissionId,
    navigateTo:       s.navigateTo,
    setTutorialStep:  s.setTutorialStep,
    journalOpen:      s.journalOpen,
    openJournal:      s.openJournal,
    closeJournal:     s.closeJournal,
    activeView:       s.activeView,
    setActiveView:    s.setActiveView,
    openCamera:       s.openCamera,
    gameTime:         s.gameTime,
  }));

  const { selectedStationId, incidents, selectStation } = useFactoryStore((s) => ({
    selectedStationId: s.selectedStationId,
    incidents:         s.incidents,
    selectStation:     s.selectStation,
  }));

  const { economy } = useEconomyStore();

  const { session, diagnosisPanelOpen, interventionPanelOpen } = useDiagnosticStore((s) => ({
    session:               s.session,
    diagnosisPanelOpen:    s.diagnosisPanelOpen,
    interventionPanelOpen: s.interventionPanelOpen,
  }));

  const { disasterState, activeDisaster } = useDisasterStore((s) => ({
    disasterState:   s.disasterState,
    activeDisaster:  s.activeDisaster,
  }));

  const [rightTab, setRightTab] = useState<PanelTab>('station');

  // Start tutorial on first load
  useEffect(() => {
    setTutorialStep(0);
  }, [setTutorialStep]);

  // ── Game loop ───────────────────────────────────────────────
  useGameLoop(MISSION_1.seed);

  // ── Auto-save every 60 seconds ──────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      const state  = useFactoryStore.getState();
      const econ   = useEconomyStore.getState();
      const { gameTime: gt } = useGameStore.getState();
      saveSession({
        id:        generateId(),
        version:   1,
        missionId: activeMissionId ?? 'mission1',
        clock: {
          gameMinutes: gt,
          day:         Math.floor(gt / (24 * 60)) + 1,
          hour:        Math.floor(gt / 60) % 24,
          minute:      Math.floor(gt % 60),
          shift:       'day',
          speed:       useGameStore.getState().speed,
          paused:      useGameStore.getState().paused,
        },
        economy:    econ.economy,
        production: state.production,
        stations:   state.stations,
        technicians: (useGameStore as unknown as { getState: () => { technicians: never[] } }).getState().technicians ?? [],
        incidents:  state.incidents,
        mission:    useMissionStore.getState().mission ?? {
          id: 'mission1', status: 'in_progress', objectives: [],
          scriptedEvents: [], startedAt: Date.now(), completedAt: null,
          score: 0, rank: null, unlockMessage: null,
        },
        upgrades:        [],
        journalUnlocks:  [],
        savedAt:         Date.now(),
        totalPlayTimeMs: 0,
      });
    }, 60_000);
    return () => clearInterval(interval);
  }, [activeMissionId]);

  // ── Bankruptcy check ────────────────────────────────────────
  useEffect(() => {
    if (economy.balance <= 0) {
      navigateTo('game_over');
    }
  }, [economy.balance, navigateTo]);

  // ── Active (unresolved) incidents ───────────────────────────
  const activeIncidents = incidents.filter((i) => !i.resolved);
  const unacknowledgedCount = activeIncidents.filter((i) => !i.acknowledged).length;

  // ── Incident click handler ──────────────────────────────────
  function handleIncidentClick(stationId: string) {
    const sid = stationId as Parameters<typeof selectStation>[0];
    selectStation(sid);
    setActiveView('cctv');
    openCamera(sid as Parameters<typeof openCamera>[0]);
  }

  // ── Investigation active ────────────────────────────────────
  const investigationActive = session !== null && session.state !== 'RESOLVED' && session.state !== 'FAILED';

  return (
    <div className="fixed inset-0 bg-game-bg flex flex-col overflow-hidden">

      {/* ── HUD (60px) ──────────────────────────────────────── */}
      <GameHUD />

      {/* ── Disaster warning banner ──────────────────────────── */}
      <AnimatePresence>
        {disasterState === 'warning' && activeDisaster && (
          <motion.div
            key="disaster-banner"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="relative z-20 flex items-center justify-center gap-3 px-6 py-2
              bg-amber-500/20 border-b border-amber-500/50 text-amber-300
              font-mono text-xs font-bold tracking-widest"
          >
            {/* Animated pulse bar */}
            <span className="inline-block size-2 rounded-full bg-amber-400 animate-pulse" />
            <span>&#9888; SYSTEM ALERT — {activeDisaster.title} — WARNING</span>
            <span className="inline-block size-2 rounded-full bg-amber-400 animate-pulse" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main 3-column layout ─────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden min-h-0">

        {/* ════════════════════════════════════════════
            LEFT PANEL — 220px — Incident Monitor
        ════════════════════════════════════════════ */}
        <div className="w-[220px] flex-shrink-0 flex flex-col border-r border-game-border bg-game-surface overflow-hidden">

          {/* Header */}
          <div className="px-3 py-2 border-b border-game-border bg-game-panel flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold text-accent-bright tracking-widest uppercase">
              Incident Monitor
            </span>
            {unacknowledgedCount > 0 && (
              <span className="size-5 rounded-full bg-status-warning text-[9px] font-bold text-game-bg flex items-center justify-center">
                {unacknowledgedCount}
              </span>
            )}
          </div>

          {/* View nav buttons */}
          <div className="flex gap-1 p-2 border-b border-game-border">
            <button
              onClick={() => setActiveView('factory')}
              className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-[10px] font-mono font-semibold transition-colors
                ${activeView === 'factory'
                  ? 'bg-accent/20 border border-accent/50 text-accent-bright'
                  : 'bg-game-panel border border-game-border text-text-muted hover:text-text-primary'
                }`}
            >
              <Layers size={10} /> OVERVIEW
            </button>
            <button
              onClick={() => setActiveView('cctv')}
              className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded text-[10px] font-mono font-semibold transition-colors
                ${activeView === 'cctv'
                  ? 'bg-accent/20 border border-accent/50 text-accent-bright'
                  : 'bg-game-panel border border-game-border text-text-muted hover:text-text-primary'
                }`}
            >
              <Video size={10} /> CCTV
            </button>
          </div>

          {/* Incident list */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5 min-h-0">
            {activeIncidents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center px-3">
                <Activity size={20} className="text-status-ok/40 mb-2" />
                <p className="text-[10px] font-mono text-text-muted leading-relaxed">
                  No active incidents
                </p>
                <p className="text-[9px] font-mono text-text-muted/50 mt-0.5">
                  All stations nominal
                </p>
              </div>
            ) : (
              activeIncidents.map((incident) => (
                <motion.button
                  key={incident.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  onClick={() => handleIncidentClick(incident.stationId)}
                  className={`w-full text-left rounded-lg border p-2 transition-colors hover:brightness-110 ${severityBorder(incident.severity)}`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className={`rounded px-1 py-0.5 text-[9px] font-mono font-bold ${severityColor(incident.severity)}`}>
                      {incident.stationId}
                    </span>
                    {!incident.acknowledged && (
                      <span className="size-1.5 rounded-full bg-status-warning animate-pulse flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-[10px] font-mono text-text-primary leading-tight truncate mb-0.5">
                    {incident.title}
                  </p>
                  <p className="text-[9px] font-mono text-text-muted">
                    {minutesAgo(incident.detectedAt, gameTime)}
                  </p>
                </motion.button>
              ))
            )}
          </div>

          {/* Alert summary footer */}
          <div className="px-3 py-2 border-t border-game-border bg-game-panel flex items-center justify-between">
            <span className="text-[9px] font-mono text-text-muted uppercase tracking-wider">Alert Summary</span>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold text-status-critical">{activeIncidents.filter(i => i.severity === 'critical').length} CRIT</span>
              <span className="text-[10px] font-mono font-bold text-status-warning">{activeIncidents.filter(i => i.severity === 'major').length} MAJ</span>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════
            CENTRAL DISPLAY AREA — flex-1
        ════════════════════════════════════════════ */}
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">

          {/* View tab bar */}
          <div className="flex border-b border-game-border bg-game-panel flex-shrink-0">
            {VIEW_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveView(tab.id);
                  if (tab.id === 'cctv') {
                    const sid = selectedStationId ?? useFactoryStore.getState().stations[0]?.id;
                    if (sid) openCamera(sid as Parameters<typeof openCamera>[0]);
                  }
                }}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-[10px] font-mono font-semibold
                  transition-colors tracking-wider border-b-2
                  ${(activeView === tab.id || (tab.id !== 'factory' && tab.id !== 'cctv' && tab.id !== 'sensors' && activeView === 'investigation'))
                    ? 'text-accent-bright border-accent bg-game-bg/40'
                    : 'text-text-muted border-transparent hover:text-text-secondary'
                  }
                  ${activeView === tab.id ? 'text-accent-bright border-accent bg-game-bg/40' : ''}`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
            {/* Supervisor Room quick access */}
            <div className="ml-auto flex items-center pr-2">
              <button
                onClick={() => navigateTo('supervisor')}
                className="flex items-center gap-1.5 px-3 py-1.5 my-1 rounded border border-accent/40 bg-accent/10 text-accent-bright text-[10px] font-mono font-semibold tracking-wider hover:bg-accent/20 transition-colors"
              >
                <Building2 size={10} />
                SUPERVISOR ROOM
              </button>
            </div>
          </div>

          {/* Central content area */}
          <div className="flex-1 overflow-auto relative bg-game-bg min-h-0">
            {/* Background grid pattern */}
            <div className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)',
                backgroundSize: '32px 32px',
              }}
            />

            <div className="relative h-full">
              <AnimatePresence mode="wait">
                {activeView === 'factory' && (
                  <motion.div
                    key="factory"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="p-4 h-full"
                  >
                    <FactoryFloor />
                  </motion.div>
                )}

                {activeView === 'cctv' && (
                  <motion.div
                    key="cctv"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="h-full"
                  >
                    <CCTVFeed />
                  </motion.div>
                )}

                {activeView === 'sensors' && (
                  <motion.div
                    key="sensors"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="h-full"
                  >
                    {selectedStationId && <SensorDashboard stationId={selectedStationId} />}
                  </motion.div>
                )}

                {activeView === 'investigation' && (
                  <motion.div
                    key="investigation"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="h-full p-4 space-y-4 overflow-auto"
                  >
                    <EvidenceBoard />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════
            RIGHT PANEL — 300px
        ════════════════════════════════════════════ */}
        <motion.div
          initial={{ width: 300, opacity: 1 }}
          className="w-[300px] flex-shrink-0 flex flex-col border-l border-game-border bg-game-surface overflow-hidden"
        >
          {/* Right panel tab bar */}
          <div className="flex border-b border-game-border bg-game-panel flex-shrink-0">
            {RIGHT_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setRightTab(tab.id)}
                className={`relative flex-1 flex flex-col items-center justify-center gap-0.5 py-2 text-[9px] font-mono font-semibold
                  transition-colors tracking-wider border-b-2
                  ${rightTab === tab.id
                    ? 'text-accent-bright border-accent bg-game-bg/40'
                    : 'text-text-muted border-transparent hover:text-text-secondary'
                  }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Right panel content */}
          <div className="flex-1 overflow-y-auto min-h-0">
            <AnimatePresence mode="wait">
              {rightTab === 'station' && (
                <motion.div
                  key="tab-station"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.12 }}
                  className="h-full"
                >
                  <StationInspector />
                </motion.div>
              )}

              {rightTab === 'investigate' && (
                <motion.div
                  key="tab-investigate"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.12 }}
                  className="p-3 space-y-3"
                >
                  {investigationActive ? (
                    <>
                      <InvestigationPanel />
                      {diagnosisPanelOpen && <DiagnosticDecision />}
                      {interventionPanelOpen && <InterventionPanel />}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                      <Search size={28} className="text-text-muted/30 mb-3" />
                      <p className="text-xs font-mono font-semibold text-text-muted mb-1">
                        No Active Investigation
                      </p>
                      <p className="text-[10px] font-mono text-text-muted/60 leading-relaxed">
                        Select a station with an incident to begin
                      </p>
                      {activeIncidents.length > 0 && (
                        <button
                          onClick={() => {
                            const first = activeIncidents[0];
                            selectStation(first.stationId as Parameters<typeof selectStation>[0]);
                            setActiveView('cctv');
                            setRightTab('station');
                          }}
                          className="mt-3 flex items-center gap-1 text-[10px] font-mono font-bold text-accent-bright hover:text-white transition-colors"
                        >
                          Go to incident <ChevronRight size={10} />
                        </button>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {rightTab === 'financial' && (
                <motion.div
                  key="tab-financial"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.12 }}
                >
                  <FinancialPanel />
                </motion.div>
              )}

              {rightTab === 'upgrades' && (
                <motion.div
                  key="tab-upgrades"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.12 }}
                >
                  <UpgradePanel />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* ── Floating journal button ───────────────────────────── */}
      <button
        onClick={() => (journalOpen ? closeJournal() : openJournal())}
        title="Open Journal"
        className={`fixed bottom-6 right-6 z-30 flex items-center gap-1.5 px-3 py-2 rounded-xl border
          text-xs font-mono font-semibold transition-all shadow-panel
          ${journalOpen
            ? 'bg-accent/20 border-accent/60 text-accent-bright'
            : 'bg-game-panel border-game-border text-text-muted hover:text-text-primary hover:border-accent/40'
          }`}
      >
        <BookOpenCheck size={13} />
        <span>Journal</span>
      </button>

      {/* ── Journal overlay (slide-in from right) ────────────── */}
      <AnimatePresence>
        {journalOpen && (
          <motion.div
            key="journal-overlay"
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 60 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-0 z-40 flex items-stretch justify-end"
          >
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
              onClick={closeJournal}
            />
            {/* Panel */}
            <div className="relative z-10 w-[480px] flex flex-col border-l border-game-border bg-game-surface shadow-2xl">
              <div className="flex items-center justify-between px-5 py-3 border-b border-game-border bg-game-panel flex-shrink-0">
                <span className="text-xs font-display font-bold text-accent-bright tracking-widest uppercase">
                  Operations Journal
                </span>
                <button
                  onClick={closeJournal}
                  className="size-6 flex items-center justify-center rounded text-text-muted hover:text-text-primary hover:bg-game-bg/60 transition-colors text-sm font-bold"
                  aria-label="Close journal"
                >
                  ✕
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <JournalPanel />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Bankruptcy warning banner ─────────────────────────── */}
      <AnimatePresence>
        {economy.bankruptcyWarning && (
          <motion.div
            key="bankruptcy-banner"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-5 py-3 rounded-xl border border-status-warning/60 bg-status-warning/15 shadow-panel"
          >
            <AlertTriangle size={16} className="text-status-warning" />
            <span className="text-sm font-display font-bold text-status-warning tracking-wide">
              {economy.bankruptcyCritical ? 'CRITICAL: NEAR BANKRUPTCY' : 'WARNING: LOW BALANCE'}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Minigame host (fixed overlay, z-50) ──────────────── */}
      <MinigameHost />

      {/* ── Tutorial system (fixed overlay, z-60) ────────────── */}
      <TutorialSystem />
    </div>
  );
}
