import { motion } from 'framer-motion';
import { ChevronLeft, Lock, Play, Star, Clock, DollarSign } from 'lucide-react';
import { useGameStore } from '../game/state/gameStore';
import { useEconomyStore } from '../game/state/economyStore';
import { useFactoryStore } from '../game/state/factoryStore';
import { usePersonnelStore } from '../game/state/personnelStore';
import { useMissionStore } from '../game/state/missionStore';
import { MISSION_1 } from '../game/missions/mission1';
import { isMissionUnlocked, loadProgress } from '../game/utils/persistence';
import { formatMoney } from '../game/utils/formatters';
import type { MissionId } from '../game/types';

const MISSIONS: Array<{
  id: MissionId;
  title: string;
  subtitle: string;
  description: string;
  difficulty: string;
  duration: string;
  startCapital: number;
  zones: string[];
  color: string;
}> = [
  {
    id: 'mission1',
    title: 'The Silent Conveyor',
    subtitle: 'DAY 01',
    description: 'No alarms. Production dropping. Something is wrong. Find it.',
    difficulty: 'Tutorial',
    duration: '8-hour shift',
    startCapital: 500_000,
    zones: ['Body Shop'],
    color: '#3B82F6',
  },
  {
    id: 'mission2',
    title: 'The Defective Batch',
    subtitle: 'DAY 03',
    description: 'Quality collapse. Robots are working. The parts aren\'t.',
    difficulty: 'Normal',
    duration: '8-hour shift',
    startCapital: 350_000,
    zones: ['Body Shop', 'Paint Zone'],
    color: '#8B5CF6',
  },
  {
    id: 'mission3',
    title: 'The Hidden Bottleneck',
    subtitle: 'DAY 07',
    description: 'All green. Output bleeding. The factory is lying to you.',
    difficulty: 'Normal',
    duration: '8-hour shift',
    startCapital: 250_000,
    zones: ['All Zones'],
    color: '#F59E0B',
  },
  {
    id: 'mission4',
    title: 'Cascading Failure',
    subtitle: 'DAY 12',
    description: 'One fault. Then three. Then seven. Triage. Prioritize. Survive.',
    difficulty: 'Hard',
    duration: '8-hour shift',
    startCapital: 200_000,
    zones: ['All Zones'],
    color: '#EF4444',
  },
  {
    id: 'mission5',
    title: 'Factory Blackout',
    subtitle: 'DAY 21',
    description: 'Sensors offline. AI blind. One technician. Everything broken.',
    difficulty: 'Crisis',
    duration: '8-hour shift',
    startCapital: 150_000,
    zones: ['All Zones'],
    color: '#DC2626',
  },
];

export function MissionSelectScreen() {
  const { navigateTo, setActiveMission } = useGameStore();
  const { initEconomy } = useEconomyStore();
  const { initFactory } = useFactoryStore();
  const { initTechnicians } = usePersonnelStore();
  const { initMission } = useMissionStore();

  const progress = loadProgress();

  function startMission(id: MissionId) {
    if (!isMissionUnlocked(id)) return;
    const cfg = MISSION_1; // Phase 1: only M1
    initEconomy(cfg.startingCapital);
    initFactory(cfg.seed);
    initTechnicians(cfg.startingTechs);
    initMission({ id: cfg.id, objectives: cfg.objectives, scriptedEvents: cfg.scriptedEvents });
    setActiveMission(cfg.id);
    navigateTo('game');
  }

  return (
    <div className="min-h-screen bg-game-bg text-text-primary p-6">
      {/* Scanline overlay */}
      <div className="fixed inset-0 bg-scanline opacity-10 pointer-events-none z-0" />

      {/* Header */}
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigateTo('menu')}
            className="p-2 rounded-lg border border-game-border hover:border-accent/50 hover:bg-game-hover text-text-muted hover:text-accent-bright transition-all"
          >
            <ChevronLeft size={16} />
          </button>
          <div>
            <h1 className="text-2xl font-display font-black tracking-wider text-text-primary">MISSION SELECT</h1>
            <p className="text-sm font-mono text-text-muted">
              {progress.completedMissions.length} / {MISSIONS.length} completed
            </p>
          </div>
        </div>

        <div className="grid gap-4">
          {MISSIONS.map((m, i) => {
            const unlocked = isMissionUnlocked(m.id);
            const completed = progress.completedMissions.includes(m.id);
            const score = progress.missionScores[m.id];

            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`
                  relative rounded-2xl border overflow-hidden transition-all
                  ${unlocked
                    ? 'border-game-border hover:border-accent/60 cursor-pointer hover:bg-game-hover/40'
                    : 'border-game-border/40 opacity-50 cursor-not-allowed'
                  }
                  bg-game-panel
                `}
                onClick={() => unlocked && m.id === 'mission1' && startMission(m.id)}
              >
                {/* Color accent bar */}
                <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: m.color }} />

                <div className="pl-5 pr-5 py-5 flex items-start gap-5">
                  {/* Mission number */}
                  <div
                    className="flex-shrink-0 size-12 rounded-xl flex items-center justify-center font-display font-black text-xl"
                    style={{ backgroundColor: `${m.color}20`, color: m.color }}
                  >
                    {unlocked ? String(i + 1).padStart(2, '0') : <Lock size={18} />}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-[10px] font-mono text-text-muted tracking-wider mb-1">
                          {m.subtitle}
                        </div>
                        <h2 className="text-base font-display font-bold text-text-primary">{m.title}</h2>
                        <p className="text-xs text-text-secondary mt-1 leading-relaxed">{m.description}</p>
                      </div>

                      {/* Score */}
                      {completed && score && (
                        <div className="flex-shrink-0 text-right">
                          <div className="text-2xl font-display font-black" style={{ color: m.color }}>
                            {score.rank}
                          </div>
                          <div className="text-xs font-mono text-text-muted">{score.score.toLocaleString()}</div>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mt-3">
                      <InfoChip icon={<Star size={10} />} label={m.difficulty} />
                      <InfoChip icon={<Clock size={10} />} label={m.duration} />
                      <InfoChip icon={<DollarSign size={10} />} label={formatMoney(m.startCapital, true)} />
                      {m.id === 'mission1' && unlocked && (
                        <span className="ml-auto flex items-center gap-1.5 px-3 py-1 rounded-lg bg-accent/15 border border-accent/50 text-accent-bright text-xs font-mono font-bold shadow-glow-accent">
                          <Play size={10} />
                          PLAY
                        </span>
                      )}
                      {m.id !== 'mission1' && unlocked && (
                        <span className="ml-auto text-xs font-mono text-text-muted italic">Coming in Phase 2</span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function InfoChip({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-[10px] font-mono text-text-muted">
      <span className="text-text-muted/60">{icon}</span>
      {label}
    </div>
  );
}
