import { Heart, RotateCcw } from 'lucide-react';
import { PROPOSAL_CONFIG } from '../config/proposalConfig';
import './FinalMessageScreen.css';

export function FinalMessageScreen({ onRestart }) {
  return (
    <section className="love-card final-card" aria-labelledby="final-heading">
      <div className="seal-badge" aria-hidden="true">
        <Heart size={24} fill="currentColor" />
      </div>

      <p className="final-kicker">A note to keep</p>

      <h1 id="final-heading" className="display-heading final-heading">
        To the Beginning of Us
      </h1>

      <article className="final-letter-body" aria-label="Personal love letter">
        <p className="final-letter-lead">
          Thank you for saying yes and making my heart a little happier today. ❤️
        </p>
        <p>
          I don’t know everything the future holds, but I know there’s something
          beautiful about the thought of sharing it with you.
        </p>
        <p>
          I look forward to the little moments, the laughter, the late-night
          conversations, the memories we’ll create, and even the challenges we’ll
          overcome together.
        </p>
        <p>
          I hope this is the beginning of something truly special — a journey
          filled with love, understanding, happiness, and countless reasons to
          smile.
        </p>
        <p className="final-letter-highlight">
          And if I could choose all over again, I’d still choose you. 🥹
        </p>
        <p className="final-letter-closing">
          Here’s to us, and to the beautiful story we’re about to write
          together.
        </p>
      </article>

      <div className="final-divider" aria-hidden="true">
        <span />
        <Heart size={14} fill="currentColor" />
        <span />
      </div>

      <div className="final-signature">
        <p className="final-signature-lead">With love,</p>
        <p className="final-signature-name">{PROPOSAL_CONFIG.senderName}</p>
      </div>

      <button
        type="button"
        className="final-replay-link"
        onClick={onRestart}
      >
        <RotateCcw size={14} aria-hidden="true" />
        <span>Replay from the beginning</span>
      </button>
    </section>
  );
}
