// ============================================================
// AKIRIS: INDUSTRIAL CONTROL — Tutorial System
// Event-driven tutorial with spotlight regions and animated cards.
// Steps that require an action have waitForAction: true and do NOT
// show a Next button — the game components call advanceTutorial()
// when the expected action fires.
// ============================================================

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Factory,
  Layout,
  AlertTriangle,
  Camera,
  Activity,
  Search,
  Wrench,
  CheckCircle2,
  BookOpen,
  ChevronRight,
  X,
  ClipboardList,
} from 'lucide-react';
import { useGameStore } from '../../game/state/gameStore';

// ── Types ─────────────────────────────────────────────────────

interface TutorialStep {
  id: number;
  title: string;
  body: string;
  icon: React.ReactNode;

  // If present, darken everything and highlight this region
  spotlightRegion: 'left-panel' | 'center' | 'right-panel' | 'hud' | 'full' | null;

  // Position of the tutorial card
  cardPosition: 'bottom-center' | 'bottom-left' | 'bottom-right' | 'top-center' | 'center';

  // If true: "Waiting for action..." instead of Next button
  waitForAction: boolean;

  // Action hint shown when waiting
  actionHint?: string;
}

// ── Curriculum ───────────────────────────────────────────────

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 0,
    title: 'AURORA MOTORS — LINE A',
    body: 'Welcome, Chief Operations Engineer. This is the AKIRIS Industrial Control system. You monitor and manage 42 production stations. The factory runs continuously — keep it running.',
    icon: <Factory size={18} className="text-accent-bright" />,
    spotlightRegion: null,
    cardPosition: 'center',
    waitForAction: false,
  },
  {
    id: 1,
    title: 'FACTORY OVERVIEW',
    body: 'This is your Factory Overview. Each tile represents one production station. Green = operational. Amber = warning. Red = critical. The incident monitor on the left shows active alerts.',
    icon: <Layout size={18} className="text-accent-bright" />,
    spotlightRegion: 'center',
    cardPosition: 'bottom-right',
    waitForAction: false,
  },
  {
    id: 2,
    title: 'AN INCIDENT IS ACTIVE',
    body: 'An incident has been detected. Click the flashing station to begin your investigation. Use the CCTV feed to observe what is happening.',
    icon: <AlertTriangle size={18} className="text-status-warning" />,
    spotlightRegion: 'left-panel',
    cardPosition: 'bottom-right',
    waitForAction: true,
    actionHint: 'Click on a station in the left incident list or on the factory floor',
  },
  {
    id: 3,
    title: 'STATION CCTV FEED',
    body: 'You are now watching the station camera. Observe the machinery. Look for visual anomalies. Click SENSOR DATA to inspect the sensor readings.',
    icon: <Camera size={18} className="text-accent-bright" />,
    spotlightRegion: 'center',
    cardPosition: 'bottom-right',
    waitForAction: true,
    actionHint: 'Click the SENSOR DATA tab above the main view',
  },
  {
    id: 4,
    title: 'SENSOR READINGS',
    body: 'These are the station sensor readings. Notice any values outside the normal range? Red = alarm. Amber = elevated. This data tells you what is wrong.',
    icon: <Activity size={18} className="text-status-ok" />,
    spotlightRegion: 'center',
    cardPosition: 'bottom-right',
    waitForAction: false,
  },
  {
    id: 5,
    title: 'BEGIN INVESTIGATION',
    body: 'Open the Investigation panel on the right. Click on each evidence item to inspect it. You must collect all critical evidence before submitting a diagnosis.',
    icon: <Search size={18} className="text-accent-bright" />,
    spotlightRegion: 'right-panel',
    cardPosition: 'bottom-left',
    waitForAction: true,
    actionHint: 'Click the INVESTIGATE tab on the right panel',
  },
  {
    id: 6,
    title: 'SUBMIT YOUR DIAGNOSIS',
    body: 'You have gathered evidence. Now submit your diagnosis. Review each option carefully — the wrong diagnosis wastes time and money.',
    icon: <ClipboardList size={18} className="text-accent-bright" />,
    spotlightRegion: 'right-panel',
    cardPosition: 'bottom-left',
    waitForAction: true,
    actionHint: 'Collect all evidence items, then click DIAGNOSE',
  },
  {
    id: 7,
    title: 'EXECUTE INTERVENTION',
    body: 'Your diagnosis was correct. Now select the maintenance intervention. Consider: cost, duration, and whether a mechanic is required.',
    icon: <Wrench size={18} className="text-status-warning" />,
    spotlightRegion: 'right-panel',
    cardPosition: 'bottom-left',
    waitForAction: true,
    actionHint: 'Select an intervention and click EXECUTE',
  },
  {
    id: 8,
    title: 'VERIFY RECOVERY',
    body: 'The maintenance is complete. Check the CCTV feed — the station should resume normal operation. Check the sensor readings to verify recovery.',
    icon: <CheckCircle2 size={18} className="text-status-ok" />,
    spotlightRegion: 'center',
    cardPosition: 'bottom-right',
    waitForAction: false,
  },
  {
    id: 9,
    title: 'FACTORY MANAGEMENT',
    body: 'Well done. Use the Financial tab to track revenue and costs. The Journal contains technical manuals for every station type. Keep the factory running — meet your production targets.',
    icon: <BookOpen size={18} className="text-accent-bright" />,
    spotlightRegion: null,
    cardPosition: 'center',
    waitForAction: false,
  },
];

const TOTAL_STEPS = TUTORIAL_STEPS.length;

// ── Spotlight region geometry ─────────────────────────────────
// Fixed-position zones that mirror the ControlRoom layout.

const REGION_STYLES: Record<string, React.CSSProperties> = {
  'left-panel':  { top: '60px', left: 0, width: '220px', bottom: 0 },
  'center':      { top: '60px', left: '220px', right: '300px', bottom: 0 },
  'right-panel': { top: '60px', right: 0, width: '300px', bottom: 0 },
  'hud':         { top: 0, left: 0, right: 0, height: '60px' },
  'full':        { inset: 0 },
};

// ── Card position classes ─────────────────────────────────────

const CARD_POSITION_CLASSES: Record<TutorialStep['cardPosition'], string> = {
  'bottom-center': 'bottom-20 left-1/2 -translate-x-1/2',
  'bottom-left':   'bottom-20 left-4',
  'bottom-right':  'bottom-20 right-4',
  'top-center':    'top-20 left-1/2 -translate-x-1/2',
  'center':        'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
};

// ── Spotlight overlay ─────────────────────────────────────────

function SpotlightRegion({ region }: { region: string }) {
  const style = REGION_STYLES[region];
  if (!style) return null;

  return (
    <div
      className="absolute pointer-events-none"
      style={{ ...style, position: 'fixed', zIndex: 51 }}
    >
      {/* Animated glowing border ring */}
      <motion.div
        className="absolute inset-1 rounded-xl border-2 border-accent/60"
        animate={{ opacity: [0.5, 1, 0.5], boxShadow: ['0 0 0px rgba(59,130,246,0)', '0 0 16px rgba(59,130,246,0.4)', '0 0 0px rgba(59,130,246,0)'] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Corner accent marks */}
      <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-accent-bright/80 rounded-tl" />
      <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-accent-bright/80 rounded-tr" />
      <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-accent-bright/80 rounded-bl" />
      <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-accent-bright/80 rounded-br" />
    </div>
  );
}

// ── Main component ────────────────────────────────────────────

export function TutorialSystem() {
  const { tutorialStep, advanceTutorial, setTutorialStep } = useGameStore((s) => ({
    tutorialStep: s.tutorialStep,
    advanceTutorial: s.advanceTutorial,
    setTutorialStep: s.setTutorialStep,
  }));

  // Not in tutorial mode
  if (tutorialStep === null) return null;

  const step = TUTORIAL_STEPS[tutorialStep];
  // Tutorial completed beyond last step
  if (!step) return null;

  const isLast = tutorialStep >= TOTAL_STEPS - 1;
  const posClass = CARD_POSITION_CLASSES[step.cardPosition];
  const progressPct = ((tutorialStep + 1) / TOTAL_STEPS) * 100;

  const handleNext = () => {
    if (isLast) {
      setTutorialStep(null);
    } else {
      advanceTutorial();
    }
  };

  const handleSkip = () => {
    setTutorialStep(null);
  };

  return (
    <AnimatePresence mode="wait">
      <div
        key={`tutorial-system-${tutorialStep}`}
        className="fixed inset-0 pointer-events-none z-50"
      >
        {/* ── Dark overlay (pointer-events-none so game remains interactive) ── */}
        {step.spotlightRegion ? (
          <motion.div
            key={`overlay-${tutorialStep}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-black/50 pointer-events-none"
          />
        ) : (
          <motion.div
            key={`overlay-plain-${tutorialStep}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 bg-black/30 pointer-events-none"
          />
        )}

        {/* ── Spotlight region ring ───────────────────────── */}
        {step.spotlightRegion && (
          <SpotlightRegion region={step.spotlightRegion} />
        )}

        {/* ── Tutorial card ───────────────────────────────── */}
        <motion.div
          key={`card-${tutorialStep}`}
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.96 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className={`absolute w-full max-w-sm pointer-events-auto ${posClass}`}
        >
          <div className="mx-4 bg-game-panel border border-game-border rounded-2xl shadow-2xl overflow-hidden"
               style={{ boxShadow: '0 0 40px rgba(0,0,0,0.6), 0 0 1px rgba(59,130,246,0.3)' }}>

            {/* ── Progress bar ──────────────────────────────── */}
            <div className="h-0.5 bg-game-bg">
              <motion.div
                className="h-0.5 bg-gradient-to-r from-accent to-accent-bright"
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>

            <div className="p-5">
              {/* ── Header row ───────────────────────────────── */}
              <div className="flex items-start gap-3 mb-3">
                <div className="p-2 rounded-lg bg-game-elevated border border-game-border flex-shrink-0">
                  {step.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[9px] font-mono tracking-widest text-text-muted mb-0.5 uppercase">
                    Step {tutorialStep + 1} of {TOTAL_STEPS}
                  </div>
                  <h3 className="text-sm font-display font-bold text-text-primary leading-snug tracking-wide">
                    {step.title}
                  </h3>
                </div>
                {/* Skip button */}
                <button
                  onClick={handleSkip}
                  title="Skip tutorial"
                  className="flex-shrink-0 p-1.5 rounded-lg text-text-muted hover:text-text-secondary hover:bg-game-elevated transition-colors"
                >
                  <X size={12} />
                </button>
              </div>

              {/* ── Body text ────────────────────────────────── */}
              <p className="text-xs text-text-secondary font-body leading-relaxed mb-4">
                {step.body}
              </p>

              {/* ── Action prompt or Next button ─────────────── */}
              {step.waitForAction ? (
                <div className="space-y-2">
                  {/* Waiting indicator */}
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-game-elevated border border-accent/20">
                    <motion.span
                      className="inline-block w-1.5 h-1.5 rounded-full bg-accent-bright flex-shrink-0"
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <span className="text-[10px] font-mono text-accent-bright tracking-wide">
                      Waiting for action...
                    </span>
                  </div>
                  {/* Action hint */}
                  {step.actionHint && (
                    <p className="text-[10px] font-mono text-text-muted px-1 leading-snug">
                      {step.actionHint}
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  {/* Skip link on left for non-last steps */}
                  {!isLast && (
                    <button
                      onClick={handleSkip}
                      className="text-[10px] font-mono text-text-muted hover:text-text-secondary transition-colors"
                    >
                      Skip tutorial
                    </button>
                  )}
                  <div className={!isLast ? '' : 'ml-auto'}>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleNext}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent hover:bg-accent-bright text-white text-xs font-body font-semibold transition-colors shadow-sm"
                    >
                      {isLast ? 'Start Managing' : 'Next'}
                      {!isLast && <ChevronRight size={12} />}
                    </motion.button>
                  </div>
                </div>
              )}
            </div>

            {/* ── Step dots ────────────────────────────────────── */}
            <div className="flex items-center justify-center gap-1 pb-3 px-5">
              {TUTORIAL_STEPS.map((s) => (
                <div
                  key={s.id}
                  className={`rounded-full transition-all duration-300 ${
                    s.id === tutorialStep
                      ? 'w-4 h-1.5 bg-accent-bright'
                      : s.id < tutorialStep
                        ? 'w-1.5 h-1.5 bg-accent/50'
                        : 'w-1.5 h-1.5 bg-game-border'
                  }`}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
