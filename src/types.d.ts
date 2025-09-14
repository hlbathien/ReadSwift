// Global ambient types for Chrome extension & project-wide helpers
/// <reference types="chrome" />

declare module '*.css';

export interface PauseMultipliers { sentence: number; comma: number; longWord: number; }
export interface TTSSettings { enabled: boolean; voiceURI?: string; rate: number; pitch: number; }
export interface Settings {
  wpm: number;
  theme: 'light'|'dark'|'sepia'|'custom';
  colors: { bg: string; fg: string; pivot: string };
  fontFamily: string;
  fontSizePx: number;
  pauseMultipliers: PauseMultipliers;
  rewindStep: number;
  forwardStep: number;
  tts: TTSSettings;
  lastMode: 'selection'|'page'|'paste'|'pdf'|'epub';
}