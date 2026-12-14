import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

type ModelMode = 'photo' | 'face' | 'body';

const CYCLE: ModelMode[] = ['photo', 'face', 'body'];

interface HeroStageValue {
  mode: ModelMode;
  /** Tapping the fixed portrait is the ONLY way to cycle Photo -> Face -> Body. */
  toggleMode: () => void;
  setMode: (mode: ModelMode) => void;
}

const HeroStageContext = createContext<HeroStageValue>({
  mode: 'photo',
  toggleMode: () => undefined,
  setMode: () => undefined,
});

export function HeroStageProvider({ children }: { children: ReactNode }) {
  // The fixed first-frame portrait is the entry state; the 3D study only
  // takes over after the user deliberately toggles.
  const [mode, setMode] = useState<ModelMode>('photo');
  const toggleMode = useCallback(() => {
    setMode((current) => CYCLE[(CYCLE.indexOf(current) + 1) % CYCLE.length]);
  }, []);
  const value = useMemo(() => ({ mode, toggleMode, setMode }), [mode, toggleMode]);
  return <HeroStageContext.Provider value={value}>{children}</HeroStageContext.Provider>;
}

export function useHeroStage(): HeroStageValue {
  return useContext(HeroStageContext);
}
