import { useEffect, useState } from 'react';
import { CelebrationScreen } from './components/CelebrationScreen';
import { ConfettiHearts } from './components/ConfettiHearts';
import { FinalMessageScreen } from './components/FinalMessageScreen';
import { FloatingHearts } from './components/FloatingHearts';
import { LoadingScreen } from './components/LoadingScreen';
import { MusicToggle } from './components/MusicToggle';
import { QuestionScreen } from './components/QuestionScreen';
import { WelcomeScreen } from './components/WelcomeScreen';
import { romanticAudio } from './utils/romanticAudio';
import './App.css';

const SCREENS = ['welcome', 'question', 'celebration', 'final'];

function App() {
  const [isReady, setIsReady] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });
  const [screen, setScreen] = useState('welcome');
  const [burstKey, setBurstKey] = useState(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (isReady) return undefined;
    const timer = window.setTimeout(() => {
      setIsReady(true);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [isReady]);

  useEffect(() => {
    return () => {
      romanticAudio.destroy();
    };
  }, []);

  const handleTogglePlay = async () => {
    if (isMusicPlaying) {
      romanticAudio.pause();
      setIsMusicPlaying(false);
      return;
    }

    if (isMuted) {
      setIsMuted(false);
      romanticAudio.setMuted(false);
    }

    const started = await romanticAudio.start();
    if (started) {
      setIsMusicPlaying(true);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    romanticAudio.setMuted(nextMuted);
  };

  const handleAccept = () => {
    setScreen('celebration');
    setBurstKey((prev) => prev + 1);
  };

  const handleReplayConfetti = () => {
    setBurstKey((prev) => prev + 1);
  };

  const handleRestart = () => {
    setScreen('welcome');
  };

  if (!isReady) {
    return <LoadingScreen />;
  }

  const isCelebrating = screen === 'celebration' || screen === 'final';
  const activeStepIndex = SCREENS.indexOf(screen);

  return (
    <div className={`app-shell ${isCelebrating ? 'app-shell--celebrating' : ''}`}>
      <div className="ambient-orb ambient-orb--one" aria-hidden="true" />
      <div className="ambient-orb ambient-orb--two" aria-hidden="true" />

      <FloatingHearts intensity={isCelebrating ? 'celebrate' : 'soft'} />
      <ConfettiHearts burstKey={burstKey} />

      <MusicToggle
        isPlaying={isMusicPlaying}
        isMuted={isMuted}
        onTogglePlay={handleTogglePlay}
        onToggleMute={handleToggleMute}
      />

      <main className="stage-container">
        <div key={screen} className="screen-transition">
          {screen === 'welcome' && (
            <WelcomeScreen
              onOpenHeart={() => setScreen('question')}
              isMusicPlaying={isMusicPlaying}
            />
          )}

          {screen === 'question' && <QuestionScreen onAccept={handleAccept} />}

          {screen === 'celebration' && (
            <CelebrationScreen
              onContinue={() => setScreen('final')}
              onReplayConfetti={handleReplayConfetti}
            />
          )}

          {screen === 'final' && <FinalMessageScreen onRestart={handleRestart} />}
        </div>

        <nav className="step-dots" aria-label="Proposal progress">
          {SCREENS.map((stepName, index) => (
            <span
              key={stepName}
              className={`step-dot ${index === activeStepIndex ? 'step-dot--active' : ''}`}
              aria-current={index === activeStepIndex ? 'step' : undefined}
            />
          ))}
        </nav>
      </main>
    </div>
  );
}

export default App;
