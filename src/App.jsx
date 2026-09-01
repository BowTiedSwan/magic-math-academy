import { useEffect } from 'react';
import { activeUser, useMMA } from './engine.js';
import { navigate, useHashRoute } from './routes.js';
import { unlockAudio } from './sounds.js';
import AccountsScreen from './screens/AccountsScreen.jsx';
import IntroScreen from './screens/IntroScreen.jsx';
import LessonScreen from './screens/lessons/LessonScreen.jsx';
import MapScreen from './screens/MapScreen.jsx';
import ParentScreen from './screens/ParentScreen.jsx';
import BossTower from './screens/games/BossTower.jsx';
import CaveGame from './screens/games/CaveGame.jsx';
import FlightGame from './screens/games/FlightGame.jsx';
import PotionGame from './screens/games/PotionGame.jsx';
import VocabScreen from './screens/vocab/VocabScreen.jsx';

function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <span className="star star-a"></span>
      <span className="star star-b"></span>
      <span className="star star-c"></span>
      <span className="star star-d"></span>
      <span className="star star-e"></span>
      <span className="star star-f"></span>
    </div>
  );
}

function routeContent(route) {
  if (route === 'intro') return <IntroScreen />;
  if (route === 'accounts') return <AccountsScreen />;
  if (route === 'map') return <MapScreen />;
  if (route === 'parent') return <ParentScreen />;
  if (route === 'vocab') return <VocabScreen />;
  if (route === 'game/potion') return <PotionGame />;
  if (route === 'game/flight') return <FlightGame />;
  if (route === 'game/cave') return <CaveGame />;
  if (route === 'game/boss') return <BossTower />;
  if (/^level\/L[0-7]$/.test(route)) {
    return <LessonScreen levelId={route.slice('level/'.length)} />;
  }
  return <MapScreen />;
}

export default function App() {
  const MMA = useMMA();
  const route = useHashRoute();
  const user = activeUser();

  useEffect(() => {
    function handlePointerDown() {
      unlockAudio();
    }

    window.addEventListener('pointerdown', handlePointerDown, { once: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  useEffect(() => {
    if (MMA.state && MMA.state.trackSession) {
      MMA.state.trackSession();
    }
  }, [MMA]);

  useEffect(() => {
    if (!user && route !== 'accounts') {
      navigate('accounts');
    }
  }, [route, user]);

  return (
    <>
      <Sky />
      <main className="app-shell" aria-live="polite">
        {!user && route !== 'accounts' ? <AccountsScreen /> : routeContent(route)}
      </main>
    </>
  );
}
