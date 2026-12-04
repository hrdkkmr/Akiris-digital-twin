import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Target, ChevronLeft, Menu,
  AlertTriangle, CheckCircle2,
  DollarSign, TrendingUp, BookOpen, BookOpenCheck,
} from 'lucide-react';
import { useGameLoop } from '../game/hooks/useGameLoop';
import { useGameStore } from '../game/state/gameStore';
import { useFactoryStore } from '../game/state/factoryStore';
import { useMissionStore } from '../game/state/missionStore';
import { useEconomyStore } from '../game/state/economyStore';
import { GameHUD } from '../components/game/hud/GameHUD';
import { FactoryFloor } from '../components/game/factory/FactoryFloor';
import { StationInspector } from '../components/game/panels/StationInspector';
import { PersonnelPanel } from '../components/game/panels/PersonnelPanel';
import { MissionPanel } from '../components/game/panels/MissionPanel';
import { FinancialPanel } from '../components/game/panels/FinancialPanel';
import { UpgradePanel } from '../components/game/panels/UpgradePanel';
import { JournalPanel } from '../components/game/panels/JournalPanel';
import { MinigameHost } from '../components/game/minigames/MinigameHost';
import { StationCamera } from '../components/game/cctv/StationCamera';
import { TutorialOverlay } from '../components/game/TutorialOverlay';
import { MISSION_1 } from '../game/missions/mission1';
import { saveSession } from '../game/utils/persistence';
import { generateId } from '../game/utils/formatters';

type PanelTab = 'mission' | 'personnel' | 'alerts' | 'finance' | 'upgrades' | 'journal';

export function GameScreen() {
  const { activeMissionId, navigateTo, setTutorialStep, journalOpen, openJournal, closeJournal } = useGameStore(
    (s) => ({
      activeMissionId: s.activeMissionId,
      navigateTo: s.navigateTo,
      setTutorialStep: s.setTutorialStep,
      journalOpen: s.journalOpen,
      openJournal: s.openJournal,
      closeJournal: s.closeJournal,
    }),
  );
  const { selectedStationId } = useFactoryStore();
  const { economy } = useEconomyStore();

  const [activeTab, setActiveTab] = useState<PanelTab>('mission');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Start tutorial on first load
  useEffect(() => {
    setTutorialStep(0);
  }, [setTutorialStep]);

  // Run game loop (seed=42 for Mission 1)
  useGameLoop(MISSION_1.seed);

  // Auto-save every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const state = useFactoryStore.getState();
      const econ = useEconomyStore.getState();
      const { gameTime } = useGameStore.getState();
      saveSession({
        id: generateId(),
        version: 1,
        missionId: activeMissionId ?? 'mission1',
        clock: {
          gameMinutes: gameTime,
          day: Math.floor(gameTime / (24 * 60)) + 1,
          hour: Math.floor(gameTime / 60) % 24,
          minute: Math.floor(gameTime % 60),
          shift: 'day',
          speed: useGameStore.getState().speed,
          paused: useGameStore.getState().paused,
        },
        economy: econ.economy,
        production: state.production,
        stations: state.stations,
        technicians: (useGameStore as unknown as { getState: () => { technicians: never[] } }).getState().technicians ?? [],
        incidents: state.incidents,
        mission: useMissionStore.getState().mission ?? {
          id: 'mission1', status: 'in_progress', objectives: [],
          scriptedEvents: [], startedAt: Date.now(), completedAt: null,
          score: 0, rank: null, unlockMessage: null,
        },
        upgrades: [],
        journalUnlocks: [],
        savedAt: Date.now(),
        totalPlayTimeMs: 0,
      });
    }, 60_000);
    return () => clearInterval(interval);
  }, [activeMissionId]);

  // Check bankruptcy
  useEffect(() => {
    if (economy.balance <= 0) {
      navigateTo('game_over');
    }
  }, [economy.balance, navigateTo]);

  const unacknowledgedCount = useFactoryStore.getState().incidents.filter(
    (i) => !i.acknowledged && !i.resolved,
  ).length;

  const TAB_BUTTONS: Array<{ id: PanelTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'mission',   label: 'Mission',   icon: <Target size={14} />,        badge: undefined },
    { id: 'personnel', label: 'Personnel', icon: <Users size={14} />,          badge: undefined },
    { id: 'alerts',    label: 'Alerts',    icon: <AlertTriangle size={14} />,  badge: unacknowledgedCount || undefined },
    { id: 'finance',   label: 'Finance',   icon: <DollarSign size={14} />,     badge: undefined },
    { id: 'upgrades',  label: 'Upgrades',  icon: <TrendingUp size={14} />,     badge: undefined },
    { id: 'journal',   label: 'Journal',   icon: <BookOpen size={14} />,       badge: undefined },
  ];

  return (
    <div className="fixed inset-0 bg-game-bg flex flex-col overflow-hidden">
      {/* ── HUD ────────────────────────────────────────── */}
      <GameHUD />

      {/* ── Main area ──────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* ── Factory floor ──────────────────────────────── */}
        <div className="flex-1 overflow-auto p-4 bg-game-bg relative">
          {/* Background grid */}
          <div className="absolute inset-0 bg-grid-dark bg-grid-dark opacity-30 pointer-events-none" />

          <div className="relative">
            <FactoryFloor />
          </div>
        </div>

        {/* ── Right sidebar ──────────────────────────────── */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex-shrink-0 flex flex-col border-l border-game-border bg-game-surface overflow-hidden"
            >
              {/* Tab bar */}
              <div className="flex border-b border-game-border">
                {TAB_BUTTONS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      relative flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-mono font-semibold
                      transition-colors tracking-wide
                      ${activeTab === tab.id
                        ? 'text-accent-bright border-b-2 border-accent bg-game-panel'
                        : 'text-text-muted hover:text-text-secondary'
                      }
                    `}
                  >
                    {tab.icon}
                    <span className="hidden sm:inline">{tab.label}</span>
                    {tab.badge !== undefined && tab.badge > 0 && (
                      <span className="absolute top-1.5 right-2 size-4 rounded-full bg-status-warning text-[9px] font-bold text-game-bg flex items-center justify-center">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Tab content */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {activeTab === 'mission'   && <MissionPanel />}
                {activeTab === 'personnel' && <PersonnelPanel />}
                {activeTab === 'alerts'    && <AlertsTab />}
                {activeTab === 'finance'   && <FinancialPanel />}
                {activeTab === 'upgrades'  && <UpgradePanel />}
                {activeTab === 'journal'   && <JournalPanel />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Station Inspector (over right sidebar) ───────── */}
        <AnimatePresence>
          {selectedStationId && (
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: 300 }}
              exit={{ width: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-shrink-0 overflow-hidden border-l border-game-border"
            >
              <StationInspector />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Sidebar toggle ──────────────────────────────── */}
      <button
        onClick={() => setSidebarOpen((v) => !v)}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-30 p-1.5 bg-game-panel border border-game-border rounded-l-lg text-text-muted hover:text-text-primary transition-colors shadow-panel"
        style={{ right: sidebarOpen ? (selectedStationId ? 616 : 316) : 0 }}
      >
        {sidebarOpen ? <ChevronLeft size={12} /> : <Menu size={12} />}
      </button>

      {/* ── Journal floating button ─────────────────────── */}
      <button
        onClick={() => (journalOpen ? closeJournal() : openJournal())}
        title="Open Journal"
        className={`fixed top-16 right-4 z-30 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono font-semibold transition-colors shadow-panel
          ${journalOpen
            ? 'bg-accent/20 border-accent/60 text-accent-bright'
            : 'bg-game-panel border-game-border text-text-muted hover:text-text-primary hover:border-accent/40'
          }`}
        style={{ right: sidebarOpen ? (useFactoryStore.getState().selectedStationId ? 628 : 328) : 12 }}
      >
        <BookOpenCheck size={12} />
        <span className="hidden sm:inline">Journal</span>
      </button>

      {/* ── Journal overlay ──────────────────────────────── */}
      <AnimatePresence>
        {journalOpen && (
          <motion.div
            key="journal-overlay"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.2 }}
            className="fixed top-12 bottom-0 z-40 w-96 right-0 border-l border-game-border bg-game-surface shadow-2xl overflow-hidden flex flex-col"
            style={{ right: sidebarOpen ? (useFactoryStore.getState().selectedStationId ? 616 : 316) : 0 }}
          >
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-game-border bg-game-panel shrink-0">
              <span className="text-xs font-display font-bold text-accent-bright tracking-widest uppercase">Journal</span>
              <button
                onClick={closeJournal}
                className="text-text-muted hover:text-text-primary transition-colors text-xs font-bold font-mono"
                aria-label="Close journal"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <JournalPanel />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Tutorial overlay ────────────────────────────── */}
      <TutorialOverlay />

      {/* ── Minigame host (self-contained overlay) ───────── */}
      <MinigameHost />

      {/* ── Station camera (self-contained overlay) ──────── */}
      <StationCamera />

      {/* ── Bankruptcy warning banner ───────────────────── */}
      <AnimatePresence>
        {economy.bankruptcyWarning && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-3 px-5 py-3 rounded-xl border border-status-warning/60 bg-status-warning/15 shadow-panel"
          >
            <AlertTriangle size={16} className="text-status-warning" />
            <span className="text-sm font-display font-bold text-status-warning tracking-wide">
              {economy.bankruptcyCritical ? 'CRITICAL: NEAR BANKRUPTCY' : 'WARNING: LOW BALANCE'}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Alerts tab ────────────────────────────────────────────────

function AlertsTab() {
  const { incidents, acknowledgeIncident } = useFactoryStore();
  const { gameTime } = useGameStore();

  const active = incidents.filter((i) => !i.resolved);

  if (active.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <CheckCircle2 size={32} className="text-status-ok/40 mb-3" />
        <p className="text-xs font-mono text-text-muted">No active incidents</p>
        <p className="text-[10px] font-mono text-text-muted/60 mt-1">Factory operating normally</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {active.map((incident) => (
        <motion.div
          key={incident.id}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          className={`rounded-xl border p-3 ${
            incident.severity === 'critical'
              ? 'border-status-critical/40 bg-status-critical/10'
              : 'border-status-warning/40 bg-status-warning/10'
          }`}
        >
          <div className="flex items-start justify-between mb-1.5">
            <span className={`text-xs font-display font-bold ${
              incident.severity === 'critical' ? 'text-status-critical' : 'text-status-warning'
            }`}>
              {incident.title}
            </span>
            <span className="text-[9px] font-mono text-text-muted">{incident.stationId}</span>
          </div>
          <p className="text-[10px] text-text-secondary leading-relaxed mb-2">{incident.description}</p>
          {!incident.acknowledged && (
            <button
              onClick={() => acknowledgeIncident(incident.id, gameTime)}
              className="text-[10px] font-mono font-bold text-accent-bright hover:text-white transition-colors"
            >
              ACKNOWLEDGE →
            </button>
          )}
          {incident.acknowledged && (
            <span className="text-[10px] font-mono text-status-ok">✓ Acknowledged</span>
          )}
        </motion.div>
      ))}
    </div>
  );
}
