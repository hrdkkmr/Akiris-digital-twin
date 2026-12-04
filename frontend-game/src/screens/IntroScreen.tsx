import { OpeningCinematic } from '../components/intro/OpeningCinematic';
import { useGameStore } from '../game/state/gameStore';

export function IntroScreen() {
  const navigateTo = useGameStore((s) => s.navigateTo);

  return (
    <OpeningCinematic onComplete={() => navigateTo('menu')} />
  );
}
