import { useRef, useState, type PointerEvent as ReactPointerEvent, type MouseEvent as ReactMouseEvent } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useTheme } from '../../theme/ThemeContext';

interface MagneticCtaProps {
  onClick?: () => void;
  label?: string;
  hint?: string;
  compact?: boolean;
  className?: string;
}

const MAGNET_SPRING = { stiffness: 260, damping: 22, mass: 0.6 };
const MAX_PULL_X = 18;
const MAX_PULL_Y = 14;

interface Ripple { id: number; x: number; y: number; }

/**
 * Magnetic CTA:
 * - pointer-follow magnetic pull (spring-damped, GPU transform only)
 * - tactile press spring (scale 0.96) + tap ripple/pulse
 * - continuous luminous conic-gradient border flow
 * - spotlight surface with a breathing halo and a sweeping wave of light
 */
export default function MagneticCta({
  onClick,
  label = 'Inquire & Connect',
  hint = 'Start a conversation',
  compact = false,
  className = '',
}: MagneticCtaProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const ref = useRef<HTMLDivElement | null>(null);
  const pullX = useMotionValue(0);
  const pullY = useMotionValue(0);
  const x = useSpring(pullX, MAGNET_SPRING);
  const y = useSpring(pullY, MAGNET_SPRING);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  // Spotlight palette: molten champagne-gold on dark, royal-purple / emerald-gold on light.
  const palette = isDark
    ? {
        surface: 'linear-gradient(135deg, #F5D076 0%, #D4AF37 48%, #FDE68A 100%)',
        text: '#09090B',
        hint: 'rgba(9,9,11,0.68)',
        arrow: '#09090B',
        halo: 'radial-gradient(circle, #F5D076 0%, rgba(212,175,55,0.32) 46%, transparent 72%)',
        flow:
          'conic-gradient(from 0deg, transparent 0deg, #FDE68A 42deg, transparent 84deg, transparent 176deg, #B45309 222deg, transparent 268deg, transparent 360deg)',
        ripple: 'rgba(9,9,11,0.30)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.55)',
        glow: '0 18px 50px -20px rgba(212,175,55,0.55)',
      }
    : {
        surface: 'linear-gradient(135deg, #5B21B6 0%, #047857 55%, #B45309 100%)',
        text: '#FFFDF7',
        hint: 'rgba(255,253,247,0.80)',
        arrow: '#FFFDF7',
        halo: 'radial-gradient(circle, #8B5CF6 0%, rgba(52,211,153,0.30) 46%, transparent 72%)',
        flow:
          'conic-gradient(from 0deg, transparent 0deg, #A78BFA 42deg, transparent 84deg, transparent 176deg, #34D399 222deg, transparent 268deg, transparent 360deg)',
        ripple: 'rgba(255,255,255,0.42)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.50)',
        glow: '0 18px 50px -20px rgba(109,40,217,0.45)',
      };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    pullX.set(Math.max(-MAX_PULL_X, Math.min(MAX_PULL_X, dx * 0.22)));
    pullY.set(Math.max(-MAX_PULL_Y, Math.min(MAX_PULL_Y, dy * 0.22)));
  };

  const resetPull = () => {
    pullX.set(0);
    pullY.set(0);
  };

  const onClickInner = (e: ReactMouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((current) => [
      ...current,
      { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
    ]);
    window.setTimeout(() => {
      setRipples((current) => current.filter((r) => r.id !== id));
    }, 700);
    onClick?.();
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={resetPull}
      style={{ x, y }}
      className={`group relative inline-flex ${className}`}
    >
      {/* Breathing ambient halo */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-full blur-xl"
        style={{ background: palette.halo }}
        animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.94, 1.06, 0.94] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative overflow-hidden rounded-full p-[1.5px]">
        {/* Continuous flowing gradient border */}
        <motion.span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-[320%] w-[320%] -translate-x-1/2 -translate-y-1/2"
          style={{ background: palette.flow }}
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 5.5, ease: 'linear' }}
        />

        <motion.button
          type="button"
          onClick={onClickInner}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 520, damping: 17 }}
          className={`relative isolate overflow-hidden rounded-full text-left ${compact ? 'px-5 py-2.5 sm:px-6 sm:py-3' : 'px-7 py-3.5 sm:px-9 sm:py-4'}`}
          style={{
            background: palette.surface,
            color: palette.text,
            boxShadow: `${palette.inset}, ${palette.glow}`,
          }}
          aria-label={`${label} - ${hint}`}
        >
          {/* Continuous diagonal wave of light */}
          <span aria-hidden className="cta-light-wave pointer-events-none absolute inset-y-[-40%] left-0 w-[55%]" />

          {/* Ripple feedback */}
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              aria-hidden
              className="pointer-events-none absolute rounded-full"
              style={{
                left: r.x,
                top: r.y,
                width: 14,
                height: 14,
                marginLeft: -7,
                marginTop: -7,
                background: `radial-gradient(circle, ${palette.ripple}, transparent 70%)`,
              }}
              initial={{ scale: 0, opacity: 0.55 }}
              animate={{ scale: 14, opacity: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
            />
          ))}

          <span className={`relative flex items-center ${compact ? 'gap-3' : 'gap-4'}`}>
            <span className="flex flex-col gap-1">
              <span className={`font-display uppercase tracking-[0.16em] ${compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base sm:tracking-[0.18em]'}`}>
                {label}
              </span>
              <span className={`font-telemetry uppercase tracking-[0.24em] ${compact ? 'text-[7px] sm:text-[8px]' : 'text-[8px] sm:text-[9px] sm:tracking-[0.3em]'}`} style={{ color: palette.hint }}>
                {hint}
              </span>
            </span>
            <motion.span
              aria-hidden
              className={compact ? 'text-base' : 'text-lg'}
              style={{ color: palette.arrow }}
              animate={{ x: [0, 3, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              →
            </motion.span>
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
}
