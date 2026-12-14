import { useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { audioEngine } from '../../audio/AudioEngine';
import type { Theme } from '../../theme/ThemeContext';

interface IntroReelProps {
  theme: Theme;
  open: boolean;
  onDone: () => void;
}

const REEL_MS = 2800;
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

const ROLES = [
  'FULL-STACK & APPLIED AI ARCHITECT',
  '3D SYSTEMS • RELENTLESS EXECUTION',
  'BUILDING A BETTER WORLD',
] as const;

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function IntroReel({ theme, open, onDone }: IntroReelProps) {
  const finished = useRef(false);
  const skippedRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const stars = useMemo(() => {
    const rand = mulberry32(20260601);
    return Array.from({ length: 42 }, (_, i) => {
      const angle = rand() * Math.PI * 2;
      const radius = 18 + rand() * 42; // vw/vh-ish via %
      const size = 1 + rand() * 2.2;
      const delay = rand() * 0.6;
      const dur = 1.6 + rand() * 1.2;
      const x = 50 + Math.cos(angle) * radius;
      const y = 50 + Math.sin(angle) * radius;
      return { id: i, x, y, size, delay, dur, alpha: 0.35 + rand() * 0.65 };
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    audioEngine.playReel(theme === 'light' ? 'light' : 'dark');
    return () => {
      if (!skippedRef.current) audioEngine.stopReel();
    };
  }, [open, theme]);

  useEffect(() => {
    if (!open) return;
    const finish = () => {
      if (finished.current) return;
      finished.current = true;
      onDoneRef.current();
    };
    const skip = (event?: Event) => {
      if (event instanceof KeyboardEvent && (event.metaKey || event.ctrlKey || event.altKey)) return;
      if (event instanceof KeyboardEvent) event.preventDefault();
      if (skippedRef.current) { finish(); return; }
      skippedRef.current = true;
      audioEngine.stopAllAudio();
      finish();
    };
    const timer = window.setTimeout(finish, REEL_MS);
    window.addEventListener('pointerdown', skip, { once: true, capture: true });
    window.addEventListener('keydown', skip as EventListener, { once: true, capture: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', skip, { capture: true });
      window.removeEventListener('keydown', skip as EventListener, { capture: true });
    };
  }, [open]);

  const isDark = theme !== 'light';
  const bg = isDark ? '#040406' : '#f6f4ef';
  const fg = isDark ? '#eceae6' : '#111117';
  const gold = isDark ? '#c8a15a' : '#0d5c63';
  const silver = isDark ? '#d7dbe2' : '#8a8f98';
  const sub = isDark ? 'rgba(236,234,230,0.72)' : 'rgba(17,17,23,0.68)';
  const dim = isDark ? 'rgba(236,234,230,0.42)' : 'rgba(17,17,23,0.42)';

  const css = `
    @keyframes ir-star{0%{opacity:0;transform:translate3d(0,0,0) scale(1)}15%{opacity:var(--a)}100%{opacity:0;transform:translate3d(var(--tx),var(--ty),0) scale(.2)}}
    @keyframes ir-ringCW{from{transform:translate3d(-50%,-50%,0) rotate(0deg)}to{transform:translate3d(-50%,-50%,0) rotate(360deg)}}
    @keyframes ir-ringCCW{from{transform:translate3d(-50%,-50%,0) rotate(0deg)}to{transform:translate3d(-50%,-50%,0) rotate(-360deg)}}
    @keyframes ir-core{0%{opacity:0;transform:translate3d(-50%,-50%,0) scale(.25)}18%{opacity:1;transform:translate3d(-50%,-50%,0) scale(1.04)}28%{opacity:1;transform:translate3d(-50%,-50%,0) scale(1)}100%{opacity:1;transform:translate3d(-50%,-50%,0) scale(1)}}
    @keyframes ir-diamond{0%{opacity:0;transform:translate3d(-50%,-50%,0) rotate(45deg) scale(.2)}22%{opacity:0;transform:translate3d(-50%,-50%,0) rotate(45deg) scale(.2)}40%{opacity:1;transform:translate3d(-50%,-50%,0) rotate(45deg) scale(1.03)}52%,100%{opacity:1;transform:translate3d(-50%,-50%,0) rotate(45deg) scale(1)}}
    @keyframes ir-diamondIn{0%{opacity:0;transform:translate3d(-50%,-50%,0) rotate(45deg) scale(.4)}22%{opacity:0;transform:translate3d(-50%,-50%,0) rotate(45deg) scale(.4)}42%{opacity:1;transform:translate3d(-50%,-50%,0) rotate(45deg) scale(1)}100%{opacity:1;transform:translate3d(-50%,-50%,0) rotate(45deg) scale(1)}}
    @keyframes ir-sheen{0%{transform:translate3d(-140%,-140%,0) rotate(45deg);opacity:0}35%{opacity:0}45%{opacity:.55}65%{opacity:0}100%{transform:translate3d(140%,140%,0) rotate(45deg);opacity:0}}
    @keyframes ir-name{0%,8%{opacity:0;transform:translate3d(0,18px,0) scale(.985)}20%{opacity:1;transform:translate3d(0,0,0) scale(1)}100%{opacity:1;transform:translate3d(0,0,0) scale(1)}}
    @keyframes ir-role{0%,28%{opacity:0;transform:translate3d(0,14px,0)}40%{opacity:1;transform:translate3d(0,0,0)}100%{opacity:1;transform:translate3d(0,0,0)}}
    @keyframes ir-sub{0%,42%{opacity:0;transform:translate3d(0,10px,0)}56%{opacity:1;transform:translate3d(0,0,0)}100%{opacity:1;transform:translate3d(0,0,0)}}
    @keyframes ir-dot{0%,100%{opacity:.65;transform:rotate(45deg) scale(1)}50%{opacity:1;transform:rotate(45deg) scale(1.35)}}
    @keyframes ir-flare{0%,30%{opacity:0;transform:translate3d(-50%,-50%,0) scaleX(.2)}45%{opacity:.9;transform:translate3d(-50%,-50%,0) scaleX(1)}100%{opacity:.55;transform:translate3d(-50%,-50%,0) scaleX(1)}}
  `;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="intro-reel"
          className="fixed inset-0 z-[80] overflow-hidden"
          style={{ backgroundColor: bg, color: fg, isolation: 'isolate' }}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.01 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-label="Intro reel. Tap or press any key to skip."
        >
          <style>{css}</style>

          {/* Layer 1: Deep cosmos starfield (GPU transform/opacity only) */}
          <div className="pointer-events-none absolute inset-0" aria-hidden style={{ background: isDark ? 'radial-gradient(ellipse at 50% 50%, rgba(30,20,10,0.18) 0%, rgba(4,4,6,0) 45%), radial-gradient(ellipse at 50% 45%, rgba(200,161,90,0.10) 0%, transparent 35%)' : 'radial-gradient(ellipse at 50% 50%, rgba(13,92,99,0.08) 0%, rgba(246,244,239,0) 45%)' }} />
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            {stars.map((s) => {
              const tx = (50 - s.x) * 0.55;
              const ty = (50 - s.y) * 0.55;
              return (
                <span key={s.id} style={{ position: 'absolute', left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, marginLeft: -s.size / 2, marginTop: -s.size / 2, borderRadius: 999, background: isDark ? `rgba(236,234,230,${s.alpha})` : `rgba(17,17,23,${s.alpha * 0.55})`, ['--tx' as string]: `${tx}vw`, ['--ty' as string]: `${ty}vh`, ['--a' as string]: s.alpha, animation: `ir-star ${s.dur}s ${EASE} ${s.delay}s infinite`, willChange: 'transform, opacity' }} />
              );
            })}
          </div>

          {/* Layer 2: Black hole / accretion (GPU transform/opacity only) */}
          <div className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden style={{ width: 0, height: 0 }}>
            {/* photon flare */}
            <div style={{ position: 'absolute', left: 0, top: 0, width: 'min(72vw, 720px)', height: 2, transform: 'translate3d(-50%,-50%,0)', background: isDark ? 'linear-gradient(90deg, transparent, rgba(200,161,90,0.0), rgba(255,235,190,0.85), rgba(200,161,90,0.0), transparent)' : 'linear-gradient(90deg, transparent, rgba(13,92,99,0.0), rgba(13,92,99,0.45), rgba(13,92,99,0.0), transparent)', opacity: 0.7, animation: `ir-flare ${REEL_MS}ms ${EASE} 0ms both`, willChange: 'transform, opacity' }} />
            <div style={{ position: 'absolute', left: 0, top: 0, width: 'min(48vw, 460px)', height: 1, transform: 'translate3d(-50%,-50%,0) rotate(18deg)', background: isDark ? 'linear-gradient(90deg, transparent, rgba(215,219,226,0.55), transparent)' : 'linear-gradient(90deg, transparent, rgba(13,92,99,0.30), transparent)', animation: `ir-flare ${REEL_MS}ms ${EASE} 0ms both`, willChange: 'transform, opacity' }} />

            {/* accretion rings */}
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 'min(78vw, 760px)', height: 'min(28vw, 270px)', borderRadius: '50%', border: `1px solid ${isDark ? 'rgba(200,161,90,0.28)' : 'rgba(13,92,99,0.24)'}`, transform: 'translate3d(-50%,-50%,0) rotateX(72deg)', animation: 'ir-ringCW 9s linear infinite', willChange: 'transform' }} />
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 'min(62vw, 600px)', height: 'min(22vw, 210px)', borderRadius: '50%', border: `1px solid ${isDark ? 'rgba(215,219,226,0.22)' : 'rgba(13,92,99,0.18)'}`, transform: 'translate3d(-50%,-50%,0) rotateX(72deg)', animation: 'ir-ringCCW 7s linear infinite', willChange: 'transform' }} />
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 'min(46vw, 440px)', height: 'min(16vw, 160px)', borderRadius: '50%', border: `1px solid ${isDark ? 'rgba(200,161,90,0.40)' : 'rgba(13,92,99,0.30)'}`, transform: 'translate3d(-50%,-50%,0) rotateX(72deg)', animation: 'ir-ringCW 5.5s linear infinite', willChange: 'transform' }} />
            {/* vertical orbit rings */}
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 'min(40vw, 390px)', height: 'min(40vw, 390px)', borderRadius: '50%', border: `1px solid ${isDark ? 'rgba(236,234,230,0.10)' : 'rgba(17,17,23,0.10)'}`, animation: 'ir-ringCCW 16s linear infinite', willChange: 'transform' }} />
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 'min(30vw, 290px)', height: 'min(30vw, 290px)', borderRadius: '50%', border: `1px solid ${isDark ? 'rgba(200,161,90,0.18)' : 'rgba(13,92,99,0.16)'}`, animation: 'ir-ringCW 12s linear infinite', willChange: 'transform' }} />

            {/* event horizon */}
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 'min(24vw, 240px)', height: 'min(24vw, 240px)', borderRadius: '50%', background: isDark ? 'radial-gradient(circle at 50% 50%, #000 0%, #000 58%, rgba(200,161,90,0.22) 62%, rgba(200,161,90,0.06) 68%, transparent 72%)' : 'radial-gradient(circle at 50% 50%, #0f1418 0%, #0f1418 58%, rgba(13,92,99,0.20) 62%, rgba(13,92,99,0.06) 68%, transparent 72%)', animation: `ir-core ${REEL_MS}ms ${EASE} 0ms both`, willChange: 'transform, opacity' }} />

            {/* Layer 3: Onyx-Silver Diamond emerging from singularity (no stray letter) */}
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 'min(16vw, 156px)', height: 'min(16vw, 156px)', background: isDark ? 'linear-gradient(145deg, #1b1d22 0%, #090a0d 55%, #14161b 100%)' : 'linear-gradient(145deg, #f7f7f5 0%, #dfe5e8 55%, #f2f4f5 100%)', border: `1.5px solid ${isDark ? 'rgba(215,219,226,0.82)' : 'rgba(60,70,78,0.55)'}`, boxShadow: isDark ? '0 0 0 1px rgba(200,161,90,0.22), inset 0 0 0 1px rgba(255,255,255,0.06)' : '0 0 0 1px rgba(13,92,99,0.12), inset 0 0 0 1px rgba(255,255,255,0.7)', animation: `ir-diamond ${REEL_MS}ms ${EASE} 0ms both`, willChange: 'transform, opacity', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: '14%', border: `1px solid ${isDark ? 'rgba(200,161,90,0.42)' : 'rgba(13,92,99,0.35)'}` }} />
              <div style={{ position: 'absolute', inset: '30%', border: `1px solid ${isDark ? 'rgba(215,219,226,0.26)' : 'rgba(17,17,23,0.16)'}` }} />
              <div style={{ position: 'absolute', left: '50%', top: '12%', bottom: '12%', width: 1, transform: 'translateX(-50%)', background: `linear-gradient(180deg, transparent, ${isDark ? 'rgba(215,219,226,0.75)' : 'rgba(13,92,99,0.45)'}, transparent)` }} />
              <div style={{ position: 'absolute', top: '50%', left: '12%', right: '12%', height: 1, transform: 'translateY(-50%)', background: `linear-gradient(90deg, transparent, ${isDark ? 'rgba(215,219,226,0.75)' : 'rgba(13,92,99,0.45)'}, transparent)` }} />
              <div style={{ position: 'absolute', left: '50%', top: '50%', width: 10, height: 10, marginLeft: -5, marginTop: -5, background: gold, animation: 'ir-dot 1.2s ease-in-out infinite', willChange: 'transform, opacity' }} />
              <div style={{ position: 'absolute', top: '-30%', left: '-30%', width: '60%', height: '160%', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)', animation: `ir-sheen ${REEL_MS}ms ${EASE} 0ms both`, willChange: 'transform, opacity' }} />
            </div>
            {/* outer diamond halo */}
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: 'min(22vw, 214px)', height: 'min(22vw, 214px)', border: `1px solid ${isDark ? 'rgba(200,161,90,0.30)' : 'rgba(13,92,99,0.22)'}`, animation: `ir-diamondIn ${REEL_MS}ms ${EASE} 0ms both`, willChange: 'transform, opacity' }} />
          </div>

          {/* Layer 4: Identity + role lock */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[10vh] z-10 flex flex-col items-center px-6 text-center">
            <p className="font-telemetry text-[10px] uppercase tracking-[0.45em] sm:text-[11px]" style={{ color: gold, animation: `ir-sub ${REEL_MS}ms ${EASE} 0ms both`, willChange: 'transform, opacity' }}>
              DARK APEX // SINGULARITY
            </p>
            <h1 className="mt-4 font-display text-5xl leading-[0.88] tracking-[0.04em] sm:text-7xl md:text-8xl" style={{ color: fg, animation: `ir-name ${REEL_MS}ms ${EASE} 0ms both`, willChange: 'transform, opacity' }}>
              TAMESH <span style={{ color: isDark ? silver : '#3f4a52' }}>BHAVE</span>
            </h1>
            <div className="mt-4 flex items-center gap-3 font-telemetry text-[10px] uppercase tracking-[0.32em] sm:text-[11px]" style={{ color: dim, animation: `ir-role ${REEL_MS}ms ${EASE} 0ms both`, willChange: 'transform, opacity' }}>
              <span style={{ color: isDark ? 'rgba(236,234,230,0.62)' : 'rgba(17,17,23,0.58)' }}>ALIAS</span>
              <span style={{ width: 18, height: 1, background: gold, opacity: 0.7 }} />
              <span style={{ color: gold }}>SAMADHNYA</span>
            </div>

            <div className="mt-6 inline-flex max-w-4xl items-center justify-center border px-4 py-3 sm:px-6" style={{ borderColor: isDark ? 'rgba(200,161,90,0.52)' : 'rgba(13,92,99,0.42)', background: isDark ? 'linear-gradient(180deg, rgba(200,161,90,0.14), rgba(10,10,12,0.72))' : 'linear-gradient(180deg, rgba(13,92,99,0.10), rgba(255,255,255,0.78))', animation: `ir-role ${REEL_MS}ms ${EASE} 0ms both`, willChange: 'transform, opacity' }}>
              <p className="font-telemetry text-[10px] font-semibold uppercase tracking-[0.24em] leading-relaxed sm:text-xs md:text-[13px]" style={{ color: isDark ? '#f3e7c8' : '#0b4f56' }}>
                <span style={{ color: gold }}>FULL-STACK &amp; APPLIED AI ARCHITECT</span>
                <span style={{ opacity: 0.45, margin: '0 0.65em' }}>•</span>
                <span>3D SYSTEMS</span>
                <span style={{ opacity: 0.45, margin: '0 0.65em' }}>•</span>
                <span style={{ color: isDark ? '#eceae6' : '#111117' }}>RELENTLESS EXECUTION</span>
              </p>
            </div>

            <p className="mt-4 font-telemetry text-[9px] uppercase tracking-[0.28em]" style={{ color: sub, animation: `ir-sub ${REEL_MS}ms ${EASE} 0ms both`, willChange: 'transform, opacity' }}>
              {ROLES[2]} · TAP / KEY TO SKIP
            </p>
          </div>

          {/* corner telemetry (static) */}
          <div className="pointer-events-none absolute left-6 top-6 font-telemetry text-[10px] uppercase tracking-[0.35em]" style={{ color: gold }}>
            <span style={{ opacity: 0.9 }}>●</span> DARK APEX
          </div>
          <div className="pointer-events-none absolute right-6 top-6 font-telemetry text-[10px] uppercase tracking-[0.28em]" style={{ color: dim }}>
            VIT-AP · AGE 21
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
