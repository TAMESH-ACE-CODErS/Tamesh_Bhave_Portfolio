import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { STORAGE_KEYS } from '../lib/storage';
import { audioEngine } from '../audio/AudioEngine';
import { useThemeTransition, type ThemeTransition } from './useThemeTransition';

export type Theme = 'dark' | 'light';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  transition: ThemeTransition | null;
  clearTransition: (id?: number) => void;
  isTransitioning: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const BOOT_THEME: Theme = 'dark';

function readInitialTheme(): Theme {
  return BOOT_THEME;
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const { transition, startTransition, clearTransition } = useThemeTransition();
  const isTransitioning = transition !== null;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      /* storage unavailable */
    }
  }, [theme]);

  useEffect(() => {
    const unlock = () => {
      audioEngine.ensure();
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    // Hard lock: ignore toggles while a transition/reel is active.
    if (transition) return;
    const from = theme;
    const next: Theme = from === 'dark' ? 'light' : 'dark';
    const started = startTransition(from, next);
    if (!started) return;
    setTheme(next);
  }, [startTransition, theme, transition]);

  const value = useMemo(
    () => ({ theme, toggleTheme, transition, clearTransition, isTransitioning }),
    [theme, toggleTheme, transition, clearTransition, isTransitioning],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within <ThemeProvider>');
  return ctx;
}
