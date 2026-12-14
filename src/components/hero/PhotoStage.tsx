import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { useTheme } from '../../theme/ThemeContext';
import { useHeroStage } from './HeroStageContext';
import { HERO_PORTRAIT } from '../../data/heroAssets';
import SmartImage from './SmartImage';
import { IDENTITY_NAME } from '../../data/portfolioData';

const POINTS = [
  'Full-Stack & Applied AI Engineer',
  'Immersive 3D product builder',
  'B.Tech CSE, VIT-AP · 21',
  'IIT-B E-Summit Top 8 · 150+ DSA',
];

const STAGE_LABEL = {
  photo: 'Photo',
  face: '3D Face',
  body: '3D Body',
} as const;

const alphaCache = new Map<string, string>();

function useAlphaKey(src: string | undefined, threshold = 242) {
  const [out, setOut] = useState<string | undefined>(() => (src && alphaCache.has(src) ? alphaCache.get(src) : undefined));
  const [ready, setReady] = useState<boolean>(() => Boolean(src && alphaCache.has(src)));
  useEffect(() => {
    if (!src) { setOut(undefined); setReady(false); return; }
    const cached = alphaCache.get(src);
    if (cached) { setOut(cached); setReady(true); return; }
    let cancelled = false;
    setReady(false);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) { if (!cancelled) { setOut(src); setReady(true); } return; }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) { if (!cancelled) { setOut(src); setReady(true); } return; }
        ctx.drawImage(img, 0, 0);
        const image = ctx.getImageData(0, 0, w, h);
        const d = image.data;
        const soft = 18;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const maxc = Math.max(r, g, b);
          const minc = Math.min(r, g, b);
          if (r >= threshold && g >= threshold && b >= threshold && (maxc - minc) <= 28) {
            const whiteness = (r + g + b) / 3;
            if (whiteness >= threshold + soft) {
              d[i + 3] = 0;
            } else {
              const t = (whiteness - threshold) / soft;
              d[i + 3] = Math.min(d[i + 3], Math.round((1 - t) * 255));
            }
          }
        }
        ctx.putImageData(image, 0, 0);
        const url = canvas.toDataURL('image/png');
        alphaCache.set(src, url);
        if (!cancelled) { setOut(url); setReady(true); }
      } catch {
        if (!cancelled) { setOut(src); setReady(true); }
      }
    };
    img.onerror = () => { if (!cancelled) { setOut(src); setReady(true); } };
    img.src = src;
    return () => { cancelled = true; };
  }, [src, threshold]);
  return { src: out ?? src, ready };
}

function CutoutPortrait({ src, alt, hovered }: { src?: string; alt: string; hovered: boolean }) {
  const keyed = useAlphaKey(src, 242);
  return (
    <img
      src={keyed.src || undefined}
      alt={alt}
      draggable={false}
      className="absolute inset-0 h-full w-full object-contain object-bottom transition-[transform,opacity] duration-[900ms] ease-out"
      style={{
        opacity: keyed.ready ? 1 : 0,
        filter: 'drop-shadow(0 18px 40px rgba(0,0,0,0.62)) saturate(0.96) contrast(1.02)',
        transform: hovered ? 'scale(1.02)' : 'scale(1)',
      }}
    />
  );
}

export default function PhotoStage({ className = '', compact = false }: { className?: string; compact?: boolean }) {
  const { theme } = useTheme();
  const { toggleMode, mode } = useHeroStage();
  const origin = useRef<{ x: number; y: number } | null>(null);
  const [hovered, setHovered] = useState(false);
  const isDark = theme === 'dark';

  const bg = HERO_PORTRAIT.background;
  const front = HERO_PORTRAIT.before;
  const back = HERO_PORTRAIT.after;

  const nextAction =
    mode === 'photo' ? 'show the 3D face' : mode === 'face' ? 'show the 3D body' : 'return to the photo';

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    origin.current = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = origin.current;
    origin.current = null;
    if (!start) return;
    if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12) return;
    toggleMode();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleMode();
    }
  };

  return (
    <div
      className={`group relative ${className}`}
      onPointerEnter={(e) => { if (e.pointerType !== 'touch') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={`Hero portrait of Tamesh Bhave. Hover to flip. Tap to ${nextAction}. Currently showing ${STAGE_LABEL[mode]}.`}
        className={`relative ${compact ? 'aspect-[4/4.4]' : 'aspect-[4/5]'} w-full cursor-pointer overflow-hidden outline-none transition-shadow duration-500 focus-visible:ring-2`}
        style={{ background: 'transparent', boxShadow: isDark ? '0 26px 70px -34px rgba(0,0,0,0.9)' : '0 26px 60px -38px rgba(17,17,23,0.35)' }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { origin.current = null; }}
        onKeyDown={onKeyDown}
      >
        {/* Full-bleed original background behind cutout (renders immediately, no white flash). */}
        {bg ? (
          <SmartImage
            candidates={[bg]}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover"
            style={{ opacity: isDark ? 0.42 : 0.38, filter: isDark ? 'saturate(0.72) brightness(0.62) contrast(1.02)' : 'saturate(0.72) brightness(0.96)', transform: 'scale(1.04)' }}
            fallback={null}
          />
        ) : null}

        {/* Feathered radial vignette so the background blends naturally behind the cutout. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: isDark
            ? 'radial-gradient(ellipse at 50% 48%, rgba(5,5,7,0.00) 0%, rgba(5,5,7,0.10) 34%, rgba(5,5,7,0.46) 68%, rgba(5,5,7,0.82) 100%)'
            : 'radial-gradient(ellipse at 50% 48%, rgba(230,250,245,0.00) 0%, rgba(204,251,241,0.06) 34%, rgba(13,148,136,0.10) 68%, rgba(11,37,35,0.20) 100%)' }}
        />

        {/* Coin-flip portrait (front = BEFORE FLIP, back = AFTER FLIP). Cutout stays hidden until alpha-key is ready. */}
        <div className="absolute inset-0" style={{ perspective: '1400px' }}>
          <div
            className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transformStyle: 'preserve-3d', transform: hovered ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
          >
            <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}>
              {front ? <CutoutPortrait src={front} alt="Tamesh Bhave portrait" hovered={hovered} /> : (
                <SmartImage candidates={[bg].filter(Boolean) as string[]} alt="Tamesh Bhave portrait" className="absolute inset-0 h-full w-full object-contain object-bottom" fallback={<div className="absolute inset-0 flex items-center justify-center"><span className="font-editorial text-[9rem] leading-none" style={{ color: 'var(--silver-dim)' }}>TB</span></div>} />
              )}
            </div>
            <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
              {back ? <CutoutPortrait src={back} alt="Tamesh Bhave AI portrait" hovered={false} /> : (
                <SmartImage candidates={[front, bg].filter(Boolean) as string[]} alt="Tamesh Bhave portrait" className="absolute inset-0 h-full w-full object-contain object-bottom" fallback={<div className="absolute inset-0 flex items-center justify-center"><span className="font-editorial text-[9rem] leading-none" style={{ color: 'var(--silver-dim)' }}>TB</span></div>} />
              )}
            </div>
          </div>
        </div>

        <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-[linear-gradient(100deg,transparent,rgba(255,255,255,0.20),transparent)] opacity-0 transition-all duration-700 ease-out group-hover:left-[120%] group-hover:opacity-100" />
        </span>

        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: isDark ? 'linear-gradient(180deg, rgba(5,5,7,0.02) 0%, transparent 28%, transparent 54%, rgba(5,5,7,0.78) 100%)' : 'linear-gradient(180deg, rgba(230,250,245,0.01) 0%, transparent 28%, transparent 54%, rgba(230,250,245,0.68) 100%)' }} />
        <div aria-hidden className="pointer-events-none absolute inset-4 border transition-all duration-500 group-hover:inset-3" style={{ borderColor: 'var(--silver-dim)', opacity: 0.45 }} />
        <div aria-hidden className="pointer-events-none absolute inset-0 border-0 transition-all duration-500 group-hover:border" style={{ borderColor: 'var(--accent)' }} />

        <div className="absolute left-4 top-4 z-20 flex gap-1">
          {(['photo', 'face', 'body'] as const).map((stage) => {
            const active = mode === stage;
            return (
              <span key={stage} className="rounded-full border px-2 py-0.5 font-telemetry text-[8px] uppercase tracking-[0.18em] transition-colors" style={{ borderColor: active ? 'var(--accent)' : 'var(--silver-dim)', background: active ? 'var(--accent)' : 'var(--nav-bg)', color: active ? 'var(--bg)' : 'var(--muted)' }}>
                {stage}
              </span>
            );
          })}
        </div>

        {/* Hover-only point-wise info card. Tap never pins it: visibility is
            driven solely by pointer hover on fine pointers. */}
        <div
          aria-hidden={!hovered}
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 p-6 pt-16 transition-all duration-300 ${hovered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}
          style={{ background: isDark ? 'linear-gradient(180deg, transparent, rgba(5,5,7,0.92) 42%)' : 'linear-gradient(180deg, transparent, rgba(230,250,245,0.94) 42%)' }}
        >
          <p className="font-display text-2xl leading-none" style={{ color: isDark ? '#eceae6' : '#0b2523' }}>Tamesh Bhave</p>
          <p className="mt-1 font-telemetry text-[10px] uppercase tracking-[0.28em]" style={{ color: 'var(--accent)' }}>
            Samadhnya · <span style={{ fontFamily: '"Noto Sans Devanagari", sans-serif' }}>{IDENTITY_NAME.petDevanagariShort}</span>
          </p>
          <ul className="mt-3 space-y-1">
            {POINTS.map((point) => (
              <li key={point} className="flex items-baseline gap-2 text-xs" style={{ color: isDark ? '#d6d3cd' : '#134e4a' }}>
                <span aria-hidden style={{ color: 'var(--accent)' }}>-</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 font-telemetry text-[9px] uppercase tracking-[0.22em]" style={{ color: 'var(--muted)' }}>Hover · reveal · Tap image / {nextAction}</p>
        </div>
      </div>

      <div className="mt-4 lg:hidden">
        <p className="font-display text-xl leading-none" style={{ color: 'var(--text)' }}>Tamesh Bhave</p>
        <p className="mt-1 font-telemetry text-[10px] uppercase tracking-[0.28em]" style={{ color: 'var(--accent)' }}>Samadhnya</p>
        <ul className="mt-2 space-y-1">
          {POINTS.map((point) => (
            <li key={point} className="flex items-baseline gap-2 text-xs" style={{ color: 'var(--muted)' }}>
              <span aria-hidden style={{ color: 'var(--accent)' }}>-</span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}