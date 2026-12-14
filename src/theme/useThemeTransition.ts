import { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine } from '../audio/AudioEngine';
import type { Theme } from '../theme/ThemeContext';

export interface ThemeTransition {
  id: number;
  to: Theme;
  from: Theme;
}

export function useThemeTransition() {
  const [transition, setTransition] = useState<ThemeTransition | null>(null);
  const isTransitioningRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const clearTransition = useCallback((id?: number) => {
    setTransition((current) => {
      if (!current) return current;
      if (id !== undefined && current.id !== id) return current;
      return null;
    });
    isTransitioningRef.current = false;
    clearTimer();
  }, []);

  const startTransition = useCallback((from: Theme, to: Theme) => {
    // Mutex: ignore rapid re-triggers while a transition/reel is active.
    if (isTransitioningRef.current) return false;
    isTransitioningRef.current = true;
    clearTimer();

    // Stop any previous reel/transition audio before starting a new one.
    audioEngine.stopReel();
    audioEngine.stopTransition();
    audioEngine.playThemeTransition(to);

    const next: ThemeTransition = { id: Date.now(), to, from };
    setTransition(next);

    // Failsafe unlock (matches ThemeReel durations: 7000 dark / 6500 light + buffer).
    const unlockMs = to === 'dark' ? 7600 : 7100;
    timerRef.current = window.setTimeout(() => {
      setTransition((current) => (current?.id === next.id ? null : current));
      isTransitioningRef.current = false;
      timerRef.current = null;
    }, unlockMs);
    return true;
  }, []);

  useEffect(() => () => clearTimer(), []);

  return { transition, startTransition, clearTransition, isTransitioningRef };
}
