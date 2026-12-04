// TutorialOverlay.tsx — Spotlight-based tutorial with event-driven step advancement
// Steps that require an action have `waitForAction: true` and do NOT show a Next button.
// The game code (StationInspector, etc.) calls advanceTutorial() when the action fires.

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, BookOpen, Wrench, DollarSign, Factory, Users, Eye, X } from 'lucide-react';
import { useGameStore } from '../../game/state/gameStore';
import { Button } from '../ui/Button';

interface TutorialStep {
  title: string;
  body: string;
  icon: React.ReactNode;
  highlight?: string;
  // If set, the tutorial card is repositioned to allow seeing the target area
  position?: 'bottom-center' | 'top-center' | 'bottom-left' | 'bottom-right';
  // If true, no Next button is shown — step advances when the game action fires
  waitForAction?: boolean;
  // Data-tutorial-id attribute value to spotlight (or null for no spotlight)
  spotlightTarget?: string | null;
}

const STEPS: TutorialStep[] = [
  {
    title: 'Welcome to the Factory',
    body: 'You are the new Operations Manager. 42 stations, 3 zones. Keep the line running and meet production targets.',
    icon: <Factory size={20} className="text-accent-bright" />,
    position: 'bottom-center',
    spotlightTarget: null,
  },
  {
    title: 'Inspect an Anomaly',
    body: 'Station S07 is showing a warning. Click on it in the factory floor to open the inspection panel.',
    icon: <Eye size={20} className="text-status-warning" />,
    highlight: 'Look for the amber indicator on the grid — station S07.',
    position: 'bottom-left',
    waitForAction: true,
    spotlightTarget: 'factory-floor',
  },
  {
    title: 'Acknowledge the Incident',
    body: 'The Station Inspector shows an active alert. Click "Acknowledge" to record that you are aware of the problem.',
    icon: <Wrench size={20} className="text-accent-bright" />,
    position: 'bottom-left',
    waitForAction: true,
    spotlightTarget: 'station-inspector',
  },
  {
    title: 'Assign a Technician',
    body: 'Select a Technician to begin repairs. This will launch the repair minigame — do your best!',
    icon: <Users size={20} className="text-accent-bright" />,
    position: 'bottom-left',
    waitForAction: true,
    spotlightTarget: 'station-inspector',
  },
  {
    title: 'Monitor Your Finances',
    body: 'Watch your balance in the top bar. Every hour costs money in salaries and overheads. Each completed vehicle earns revenue.',
    icon: <DollarSign size={20} className="text-money-positive" />,
    position: 'bottom-center',
    spotlightTarget: 'game-hud',
  },
  {
    title: 'Meet Your Shift Target',
    body: 'You need 180 vehicles by end of shift. Watch the production counter. Speed up time with ×2 or ×4 controls in the HUD.',
    icon: <Factory size={20} className="text-status-ok" />,
    position: 'bottom-center',
    spotlightTarget: 'game-hud',
  },
  {
    title: "You're Ready",
    body: "That's the core loop: Observe → Diagnose → Act → Survive. Explore the sidebar tabs for Finances, Upgrades, and the Engineering Journal. Good luck, Manager.",
    icon: <BookOpen size={20} className="text-accent-bright" />,
    position: 'bottom-center',
    spotlightTarget: null,
  },
];

// Position classes for the tutorial card
const POSITION_CLASSES: Record<NonNullable<TutorialStep['position']>, string> = {
  'bottom-center': 'bottom-20 left-1/2 -translate-x-1/2',
  'top-center':    'top-20 left-1/2 -translate-x-1/2',
  'bottom-left':   'bottom-20 left-4',
  'bottom-right':  'bottom-20 right-4',
};

export function TutorialOverlay() {
  const { tutorialStep, advanceTutorial, setTutorialStep } = useGameStore();

  if (tutorialStep === null) return null;

  const step = STEPS[tutorialStep];
  if (!step) return null;

  const isLast = tutorialStep >= STEPS.length - 1;
  const posClass = POSITION_CLASSES[step.position ?? 'bottom-center'];

  return (
    <AnimatePresence>
      <div
        key={`tutorial-backdrop-${tutorialStep}`}
        className="fixed inset-0 pointer-events-none z-50"
      >
        {/* ── Spotlight backdrop ─────────────────────────── */}
        {/* When a spotlight target exists, dim everything but allow interaction */}
        {step.spotlightTarget ? (
          // Semi-transparent dim with a hole via box-shadow trick on the target element.
          // This layer dims the screen; CSS on the target element elevates it above.
          <motion.div
            key={`dim-${tutorialStep}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 pointer-events-auto"
            onClick={() => {}} // catch stray clicks but don't advance
          />
        ) : (
          // No spotlight — lighter dim only on the first/last steps
          <motion.div
            key={`dim-plain-${tutorialStep}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/30 pointer-events-auto"
            onClick={() => {}}
          />
        )}

        {/* ── Spotlight cutout hint ──────────────────────── */}
        {step.spotlightTarget && (
          <SpotlightHint target={step.spotlightTarget} />
        )}

        {/* ── Tutorial card ──────────────────────────────── */}
        <motion.div
          key={`card-${tutorialStep}`}
          initial={{ opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.97 }}
          transition={{ duration: 0.22 }}
          className={`absolute w-full max-w-sm pointer-events-auto ${posClass}`}
        >
          <div className="mx-4 bg-game-panel border border-game-border rounded-2xl shadow-panel overflow-hidden">
            {/* Progress strip */}
            <div className="h-0.5 bg-game-bg">
              <div
                className="h-0.5 bg-accent transition-[width] duration-500"
                style={{ width: `${((tutorialStep + 1) / STEPS.length) * 100}%` }}
              />
            </div>

            <div className="p-5">
              <div className="flex items-start gap-3 mb-3">
                <div className="p-2 rounded-lg bg-game-elevated border border-game-border flex-shrink-0">
                  {step.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-mono tracking-widest text-text-muted mb-1">
                    STEP {tutorialStep + 1} OF {STEPS.length}
                  </div>
                  <h3 className="text-sm font-display font-bold text-text-primary leading-snug">{step.title}</h3>
                </div>
                {/* Skip button */}
                <button
                  onClick={() => setTutorialStep(null)}
                  className="flex-shrink-0 p-1 rounded text-text-muted hover:text-text-secondary transition-colors"
                  title="Skip tutorial"
                >
                  <X size={14} />
                </button>
              </div>

              <p className="text-xs text-text-secondary leading-relaxed mb-3">{step.body}</p>

              {step.highlight && (
                <div className="mb-3 px-3 py-2 rounded-lg bg-status-warning/10 border border-status-warning/30">
                  <p className="text-[10px] font-mono text-status-warning">{step.highlight}</p>
                </div>
              )}

              {/* Action prompt vs Next button */}
              {step.waitForAction ? (
                <div className="flex items-center gap-2 justify-end">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-game-elevated border border-accent/30 text-accent-bright text-xs font-mono">
                    <span className="animate-pulse">●</span>
                    <span>Waiting for your action…</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-end">
                  <Button
                    size="sm"
                    variant="primary"
                    icon={isLast ? undefined : <ChevronRight size={12} />}
                    onClick={() => isLast ? setTutorialStep(null) : advanceTutorial()}
                  >
                    {isLast ? 'Start Managing' : 'Next'}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

// ── Spotlight hint arrow ──────────────────────────────────────
// Shows a pulsing ring in the area corresponding to the target.
// Uses fixed viewport positions since we can't DOM-query from here.

const SPOTLIGHT_POSITIONS: Record<string, { top?: string; left?: string; right?: string; bottom?: string; width: string; height: string }> = {
  'factory-floor':     { top: '10%', left: '0',    width: '65%', height: '80%' },
  'station-inspector': { top: '10%', right: '0',   width: '35%', height: '80%' },
  'game-hud':          { top: '0',   left: '0',    width: '100%', height: '56px' },
};

function SpotlightHint({ target }: { target: string }) {
  const pos = SPOTLIGHT_POSITIONS[target];
  if (!pos) return null;

  return (
    <div
      className="absolute pointer-events-none"
      style={{ ...pos, zIndex: 51 }}
    >
      {/* Glowing border to show the spotlight area */}
      <motion.div
        className="absolute inset-2 rounded-xl border-2 border-accent/50"
        animate={{ opacity: [0.4, 0.9, 0.4], scale: [1, 1.005, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}
