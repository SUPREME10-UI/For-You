import { Heart, Sparkles } from 'lucide-react';
import './WelcomeScreen.css';

export function WelcomeScreen({ onOpenHeart, isMusicPlaying }) {
  return (
    <section className="love-card welcome-card" aria-labelledby="welcome-heading">
      <div className="seal-badge seal-badge--pulse" aria-hidden="true">
        <Heart size={26} fill="currentColor" />
      </div>

      <p className="welcome-eyebrow">
        <Sparkles size={14} aria-hidden="true" />
        <span>Just for you</span>
      </p>

      <h1 id="welcome-heading" className="display-heading welcome-heading">
        Hey beautiful… ❤️
      </h1>

      <p className="lead-copy welcome-subtitle">
        I have something special to ask you.
      </p>

      <div className="welcome-actions">
        <button
          type="button"
          className="btn-primary welcome-cta"
          onClick={onOpenHeart}
        >
          <span>Open My Heart 💌</span>
        </button>
      </div>

      {!isMusicPlaying && (
        <p className="welcome-music-hint">
          Tap <strong>Play Music</strong> above for a soft melody
        </p>
      )}
    </section>
  );
}
