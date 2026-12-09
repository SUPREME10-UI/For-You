import { Heart, Sparkles } from 'lucide-react';
import './CelebrationScreen.css';

export function CelebrationScreen({ onContinue, onReplayConfetti }) {
  return (
    <section className="love-card celebration-card" aria-labelledby="celebration-heading">
      <div className="celebration-bloom" aria-hidden="true">
        <span className="celebration-ring celebration-ring--outer" />
        <span className="celebration-ring celebration-ring--inner" />
        <div className="celebration-heart-core">
          <Heart size={34} fill="currentColor" />
        </div>
      </div>

      <h1 id="celebration-heading" className="display-heading celebration-title">
        YAYYYYY! 🥹❤️
      </h1>

      <div className="celebration-lines">
        <p className="celebration-line-primary">
          You just made me the happiest person.
        </p>
        <p className="celebration-line-secondary">
          Officially my favorite person.
        </p>
      </div>

      <div className="celebration-actions">
        <button
          type="button"
          className="btn-primary celebration-cta"
          onClick={onContinue}
        >
          <span>Read My Note 💌</span>
        </button>

        <button
          type="button"
          className="btn-secondary celebration-replay"
          onClick={onReplayConfetti}
        >
          <Sparkles size={16} aria-hidden="true" />
          <span>More Confetti</span>
        </button>
      </div>
    </section>
  );
}
