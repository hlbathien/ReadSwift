import React from 'react';
interface Props { playing: boolean; onPlay(): void; onPause(): void; onRewind(): void; onForward(): void; wpm: number; onWpm(n:number): void; progress: number; }
export const Controls: React.FC<Props> = ({ playing, onPlay, onPause, onRewind, onForward, wpm, onWpm, progress }) => {
  return <div className="controls-bar" role="group" aria-label="Playback controls">
    <button onClick={playing?onPause:onPlay} aria-label={playing? 'Pause':'Play'}>{playing?'Pause':'Play'}</button>
  <button onClick={onRewind} aria-label="Rewind 10 words">⟲10</button>
  <button onClick={onForward} aria-label="Forward 10 words">10⟳</button>
  <label>WPM <input type="number" aria-label="Words per minute" min={100} max={1200} value={wpm} onChange={e=>onWpm(parseInt(e.target.value)||0)} /></label>
    <progress className="progress-container" value={progress} max={1}></progress>
  </div>;
};
