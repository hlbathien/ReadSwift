import { useCallback, useRef } from 'react';
import { schedulePlayer, PlayerController } from '../rsvp/scheduler';
import type { Token } from '../rsvp/tokenize';

export interface UseRsvpOpts {
  getIndex: () => number;
  setIndex: (i: number) => void;
  getTokens: () => Token[];
  getWPM: () => number;
  getMultipliers: () => { sentence: number; comma: number; longWord: number };
}

export function useRsvpPlayer(opts: UseRsvpOpts) {
  const controllerRef = useRef<PlayerController | null>(null);
  const ensure = useCallback(() => {
    if (!controllerRef.current) {
      controllerRef.current = schedulePlayer({
        getIndex: opts.getIndex,
        setIndex: opts.setIndex,
        getTokens: opts.getTokens,
        getWPM: opts.getWPM,
        getMultipliers: opts.getMultipliers,
        isLongWord: (t) => t.len >= 8
      });
    } else {
      controllerRef.current.updateConfig({ getWPM: opts.getWPM, getMultipliers: opts.getMultipliers });
    }
    return controllerRef.current;
  }, [opts]);
  return ensure;
}