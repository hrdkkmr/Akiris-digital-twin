import { ChevronLeft, Trash2 } from 'lucide-react';
import { useGameStore } from '../game/state/gameStore';
import { clearSession, setDebugUnlockAll, loadProgress } from '../game/utils/persistence';
import { Button } from '../components/ui/Button';
import { useState } from 'react';

export function SettingsScreen() {
  const navigateTo = useGameStore((s) => s.navigateTo);
  const [debugUnlocked, setDebugUnlocked] = useState(() => loadProgress().debugUnlockAll);
  const [cleared, setCleared] = useState(false);

  function handleClearSave() {
    clearSession();
    setCleared(true);
    setTimeout(() => setCleared(false), 2000);
  }

  function handleToggleDebug() {
    const next = !debugUnlocked;
    setDebugUnlockAll(next);
    setDebugUnlocked(next);
  }

  return (
    <div className="min-h-screen bg-game-bg text-text-primary p-6">
      {/* Scanline overlay */}
      <div className="fixed inset-0 bg-scanline opacity-10 pointer-events-none z-0" />
      <div className="max-w-lg mx-auto relative z-10">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigateTo('menu')}
            className="p-2 rounded-lg border border-game-border hover:border-accent/50 hover:bg-game-hover text-text-muted hover:text-accent-bright transition-all"
          >
            <ChevronLeft size={16} />
          </button>
          <h1 className="text-2xl font-display font-black tracking-wider text-text-primary">SETTINGS</h1>
        </div>

        <div className="space-y-4">
          {/* Game data */}
          <Section title="GAME DATA">
            <SettingRow
              label="Clear Saved Session"
              description="Removes the current save. Progress milestones are kept."
            >
              <Button size="sm" variant="danger" icon={<Trash2 size={12} />} onClick={handleClearSave}>
                {cleared ? 'Cleared!' : 'Clear'}
              </Button>
            </SettingRow>
          </Section>

          {/* Debug (dev-only or via toggle) */}
          <Section title="DEVELOPER">
            <SettingRow
              label="Unlock All Missions"
              description="Bypass sequential mission locking for testing."
            >
              <button
                onClick={handleToggleDebug}
                className={`relative w-10 h-6 rounded-full transition-colors ${debugUnlocked ? 'bg-accent' : 'bg-game-elevated border border-game-border'}`}
                style={debugUnlocked ? {} : {}}
              >
                <div className={`absolute top-1 size-4 rounded-full bg-white transition-all ${debugUnlocked ? 'left-5' : 'left-1'}`} />
              </button>
            </SettingRow>
          </Section>

          {/* About */}
          <Section title="ABOUT">
            <div className="text-xs font-mono text-text-muted space-y-1.5 px-2 py-2">
              <div className="flex justify-between">
                <span>Game Version</span><span className="text-text-secondary">1.0.0 Phase 1</span>
              </div>
              <div className="flex justify-between">
                <span>Simulation</span><span className="text-text-secondary">42 stations · Deterministic</span>
              </div>
              <div className="flex justify-between">
                <span>Factory</span><span className="text-text-secondary">Aurora Motors — Line A</span>
              </div>
              <div className="flex justify-between">
                <span>Based on</span><span className="text-text-secondary">Akiris Digital Twin</span>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-game-panel border border-game-border rounded-xl overflow-hidden">
      <div className="px-4 py-2.5 border-b border-game-border">
        <span className="text-[9px] font-mono tracking-[0.2em] text-text-muted uppercase">{title}</span>
      </div>
      <div className="p-3 space-y-1">{children}</div>
    </div>
  );
}

function SettingRow({ label, description, children }: {
  label: string; description: string; children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-1 py-2">
      <div>
        <div className="text-sm text-text-primary font-medium">{label}</div>
        <div className="text-[10px] font-mono text-text-muted mt-0.5">{description}</div>
      </div>
      {children}
    </div>
  );
}
