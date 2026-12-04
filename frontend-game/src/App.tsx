import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from './game/state/gameStore';
import { IntroScreen } from './screens/IntroScreen';
import { MenuScreen } from './screens/MenuScreen';
import { ControlRoom } from './screens/ControlRoom';
import { MissionSelectScreen } from './screens/MissionSelectScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { GameOverScreen } from './screens/GameOverScreen';
import { MissionCompleteScreen } from './screens/MissionCompleteScreen';
import { FactoryOverviewScreen } from './screens/FactoryOverviewScreen';
import { ScenarioSelectScreen } from './screens/ScenarioSelectScreen';
import { SupervisorRoom } from './screens/SupervisorRoom';

// Screen transition props — shared so AnimatePresence mode="wait" always has
// a motion element per screen to track for exit completion.
const T = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.18 } } as const;

export default function App() {
  const screen = useGameStore((s) => s.screen);

  return (
    <div className="font-body bg-game-bg min-h-screen text-text-primary">
      <AnimatePresence mode="sync">
        {screen === 'intro'            && <motion.div key="intro"     {...T}><IntroScreen /></motion.div>}
        {screen === 'menu'             && <motion.div key="menu"      {...T}><MenuScreen /></motion.div>}
        {screen === 'mission_select'   && <motion.div key="missions"  {...T}><MissionSelectScreen /></motion.div>}
        {screen === 'scenario_select'  && <motion.div key="scenarios" {...T}><ScenarioSelectScreen /></motion.div>}
        {screen === 'settings'         && <motion.div key="settings"  {...T}><SettingsScreen /></motion.div>}
        {screen === 'game'             && <motion.div key="game"      {...T}><ControlRoom /></motion.div>}
        {screen === 'game_over'        && <motion.div key="gameover"  {...T}><GameOverScreen /></motion.div>}
        {screen === 'mission_complete' && <motion.div key="complete"  {...T}><MissionCompleteScreen /></motion.div>}
        {screen === 'factory_overview' && <motion.div key="overview"    {...T}><FactoryOverviewScreen /></motion.div>}
        {screen === 'supervisor'       && <motion.div key="supervisor"  {...T}><SupervisorRoom /></motion.div>}
      </AnimatePresence>
    </div>
  );
}
