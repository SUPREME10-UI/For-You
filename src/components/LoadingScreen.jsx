import { Heart } from 'lucide-react';
import './LoadingScreen.css';

export function LoadingScreen() {
  return (
    <div className="loading-screen" role="status" aria-live="polite">
      <div className="loading-seal" aria-hidden="true">
        <Heart size={28} fill="currentColor" />
      </div>
      <p className="loading-text">Preparing something special…</p>
    </div>
  );
}
