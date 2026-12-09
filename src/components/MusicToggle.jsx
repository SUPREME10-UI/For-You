import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import './MusicToggle.css';

export function MusicToggle({ isPlaying, isMuted, onTogglePlay, onToggleMute }) {
  return (
    <aside className="music-bar" aria-label="Romantic background music controls">
      <button
        type="button"
        className={`music-btn ${isPlaying ? 'music-btn--active' : ''}`}
        onClick={onTogglePlay}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? 'Pause romantic music' : 'Play romantic music'}
      >
        <span className="music-icon-wrap" aria-hidden="true">
          {isPlaying ? <Pause size={15} /> : <Play size={15} />}
        </span>
        <span className="music-label">
          <Music size={14} aria-hidden="true" />
          <span>{isPlaying ? 'Playing' : 'Play Music'}</span>
        </span>
      </button>

      <span className="music-divider" aria-hidden="true" />

      <button
        type="button"
        className={`mute-btn ${isMuted ? 'mute-btn--muted' : ''}`}
        onClick={onToggleMute}
        aria-pressed={isMuted}
        aria-label={isMuted ? 'Unmute music' : 'Mute music'}
        title={isMuted ? 'Unmute music' : 'Mute music'}
      >
        {isMuted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
      </button>
    </aside>
  );
}
