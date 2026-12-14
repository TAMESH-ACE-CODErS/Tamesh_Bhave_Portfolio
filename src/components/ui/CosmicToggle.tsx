import { motion, type TargetAndTransition } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

type Phase = 'idle' | 'supernova' | 'blackhole' | 'expansion';

// Strict total: 1500ms (500 + 500 + 500)
const PHASE_MS: Record<Exclude<Phase, 'idle'>, number> = {
  supernova: 500,
  blackhole: 500,
  expansion: 500,
};

interface CosmicToggleProps {
  onToggle: () => void;
  theme: 'dark' | 'light';
  size?: number;
  disabled?: boolean;
}

/**
 * Cosmic theme trigger: Universe -> Supernova -> Black Hole -> Expansion.
 * Strict 1.5s total. Anti-spam lock prevents overlapping triggers.
 * Visual: animated eclipse/solar-flare corona ring + rotating onyx-silver diamond core.
 */
export default function CosmicToggle({ onToggle, theme, size = 30, disabled = false }: CosmicToggleProps) {
  const [phase, setPhase] = useState<Phase>('idle');
  const timers = useRef<number[]>([]);
  const busyRef = useRef(false);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  const trigger = () => {
    if (disabled || busyRef.current || phase !== 'idle') return;
    busyRef.current = true;
    setPhase('supernova');
    timers.current.push(window.setTimeout(() => setPhase('blackhole'), PHASE_MS.supernova));
    timers.current.push(
      window.setTimeout(() => {
        setPhase('expansion');
      }, PHASE_MS.supernova + PHASE_MS.blackhole),
    );
    timers.current.push(
      window.setTimeout(() => {
        setPhase('idle');
        busyRef.current = false;
        onToggle();
      }, PHASE_MS.supernova + PHASE_MS.blackhole + PHASE_MS.expansion),
    );
  };

  const isDark = theme === 'dark';
  const isBusy = disabled || phase !== 'idle';

  const coreAnimate: TargetAndTransition =
    phase === 'idle'
      ? { scale: 1, opacity: 1, rotate: 0, filter: 'brightness(1)' }
      : phase === 'supernova'
        ? { scale: [1, 1.35, 0.08], opacity: [1, 1, 0.9], rotate: [0, 25, -40], filter: ['brightness(1)', 'brightness(2.4)', 'brightness(1.2)'] }
        : phase === 'blackhole'
          ? { scale: [0.08, 0.02], opacity: [0.9, 0.75], rotate: [-40, -90], filter: ['brightness(1.2)', 'brightness(0.5)'] }
          : { scale: [0.02, 1.25, 1], opacity: [0.75, 1, 1], rotate: [-90, 20, 0], filter: ['brightness(0.6)', 'brightness(1.9)', 'brightness(1)'] };

  const transition =
    phase === 'idle'
      ? { duration: 0.35, ease: 'easeOut' as const }
      : { duration: PHASE_MS[phase as Exclude<Phase, 'idle'>] / 1000, ease: 'easeInOut' as const };

  const palette = isDark
    ? { coreA: '#f2efe8', coreB: '#9f9b92', ring: '#c8a15a', halo: 'rgba(200,161,90,0.45)', corona: 'rgba(200,161,90,0.28)', bgA: '#17171d', bgB: '#070709' }
    : { coreA: '#7ff3e4', coreB: '#0f766e', ring: '#2dd4bf', halo: 'rgba(45,212,191,0.45)', corona: 'rgba(45,212,191,0.28)', bgA: '#ecfffc', bgB: '#c8f3ec' };

  return (
    <button
      type="button"
      onClick={trigger}
      disabled={isBusy}
      aria-label={isDark ? 'Cosmic theme shift - switch to aqua light mode' : 'Cosmic theme shift - switch to dark apex mode'}
      aria-busy={isBusy}
      title={isDark ? 'Cosmic shift → Light' : 'Cosmic shift → Dark'}
      className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 disabled:cursor-wait"
      style={{
        background: `radial-gradient(circle at 35% 30%, ${palette.bgA}, ${palette.bgB})`,
        borderColor: isBusy ? palette.ring : 'var(--border)',
        boxShadow: isBusy ? `0 0 0 1px ${palette.ring}, 0 0 28px ${palette.halo}` : `0 0 0 1px rgba(255,255,255,0.02), 0 8px 24px rgba(0,0,0,0.18)`,
      }}
    >
      {/* outer corona ring */}
      <motion.span
        aria-hidden
        className="absolute inset-[-5px] rounded-full"
        animate={phase === 'idle'
          ? { rotate: 360, opacity: [0.35, 0.7, 0.35], scale: [1, 1.05, 1] }
          : { rotate: 720, opacity: [0.4, 1, 0.2], scale: [1, 1.45, 0.2] }}
        transition={phase === 'idle'
          ? { rotate: { duration: 10, repeat: Infinity, ease: 'linear' }, opacity: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }, scale: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } }
          : { duration: 0.8, ease: 'easeInOut' }}
        style={{
          border: `1px solid ${palette.ring}`,
          boxShadow: `0 0 18px ${palette.corona}, inset 0 0 18px ${palette.corona}`,
          background: `conic-gradient(from 0deg, transparent 0%, ${palette.ring} 10%, transparent 22%, transparent 50%, ${palette.ring} 60%, transparent 72%, transparent 100%)`,
          WebkitMask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))',
          mask: 'radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px))',
        }}
      />

      {/* flare rays */}
      <motion.span
        aria-hidden
        className="absolute inset-[2px] rounded-full"
        animate={phase === 'idle' ? { rotate: -360, opacity: isDark ? 0.35 : 0.45 } : { rotate: -540, opacity: [0.2, 0.9, 0.1] }}
        transition={phase === 'idle' ? { duration: 16, repeat: Infinity, ease: 'linear' } : { duration: 0.9, ease: 'easeInOut' }}
        style={{
          background: `conic-gradient(from 20deg, transparent 0 8%, ${palette.ring} 10%, transparent 12% 24%, ${palette.ring} 26%, transparent 28% 42%, ${palette.ring} 44%, transparent 46% 58%, ${palette.ring} 60%, transparent 62% 76%, ${palette.ring} 78%, transparent 80% 92%, ${palette.ring} 94%, transparent 96% 100%)`,
          WebkitMask: 'radial-gradient(farthest-side, transparent 52%, #000 58%, #000 72%, transparent 78%)',
          mask: 'radial-gradient(farthest-side, transparent 52%, #000 58%, #000 72%, transparent 78%)',
          opacity: 0.45,
        }}
      />

      {/* orbit particle */}
      <motion.span
        aria-hidden
        className="absolute h-1.5 w-1.5 rounded-full"
        animate={phase === 'idle' ? { rotate: 360 } : { rotate: 720, scale: [1, 0.3, 1] }}
        transition={phase === 'idle' ? { duration: 3.2, repeat: Infinity, ease: 'linear' } : { duration: 0.8, ease: 'easeInOut' }}
        style={{ transformOrigin: '0 14px', top: 'calc(50% - 14px)', left: 'calc(50% - 3px)', background: isDark ? '#f2efe8' : '#0f766e', boxShadow: `0 0 10px ${palette.halo}` }}
      />

      {/* diamond core */}
      <motion.span
        aria-hidden
        className="absolute"
        animate={phase === 'idle' ? { rotate: 45, scale: [1, 1.06, 1] } : { rotate: [45, 135, 225], scale: [1, 0.3, 1.1, 1] }}
        transition={phase === 'idle' ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' } : { duration: 1.2, ease: 'easeInOut' }}
        style={{ width: 12, height: 12, borderRadius: 2, background: `linear-gradient(145deg, ${palette.coreA}, ${palette.coreB})`, boxShadow: `0 0 18px ${palette.halo}, inset 0 0 0 1px rgba(255,255,255,0.35)` }}
      />

      {/* morphing core disc */}
      <motion.span
        key={phase + theme}
        animate={coreAnimate}
        transition={transition}
        style={{
          display: 'block',
          width: size * 0.72,
          height: size * 0.72,
          borderRadius: isDark ? '50%' : '38%',
          background: isDark
            ? `radial-gradient(circle at 35% 35%, #f4f1e8 0%, #b8b3a8 35%, #2a2a32 70%, #0a0a0d 100%)`
            : `radial-gradient(circle at 35% 35%, #dffff9 0%, #5eead4 28%, #14b8a6 62%, #0f766e 100%)`,
          boxShadow: `0 0 20px ${palette.halo}, inset 0 1px 2px rgba(255,255,255,0.45)`,
          border: `1px solid ${isDark ? 'rgba(201,198,189,0.45)' : 'rgba(15,118,110,0.35)'}`,
        }}
      />
    </button>
  );
}
