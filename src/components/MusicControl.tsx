import React from 'react';

interface MusicControlProps {
  isPlaying: boolean;
  isHidden: boolean;
  onToggle: () => void;
}

export function MusicControl({ isPlaying, isHidden, onToggle }: MusicControlProps) {
  return (
    <div className={`motion-controls${isHidden ? ' busy' : ''}`}>
      <button
        type="button"
        className={`music-toggle${isPlaying ? ' is-playing' : ''}`}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
        title={isPlaying ? 'Pause music' : 'Play music'}
        onClick={onToggle}
      >
        {isPlaying ? (
          <span className="music-bars" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
            <path
              d="M9 18V6l11-2v12"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="6.5" cy="18" r="2.5" stroke="currentColor" strokeWidth="1.9" />
            <circle cx="17.5" cy="16" r="2.5" stroke="currentColor" strokeWidth="1.9" />
          </svg>
        )}
      </button>
    </div>
  );
}
