import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '../../theme/ThemeContext';
import { IDENTITY_NAME } from '../../data/portfolioData';
import { audioEngine } from '../../audio/AudioEngine';

const FONTS = [
  '"Italiana", "Times New Roman", serif',
  '"Space Grotesk", Calibri, sans-serif',
  '"Great Vibes", "Dancing Script", cursive',
  '"Dancing Script", "Great Vibes", cursive',
] as const;

const DARK_LINES = [
  'Full-Stack & Applied AI Architect · 3D Systems',
  'Relentless Execution · High-Velocity Delivery',
  'Dark Apex Mode Engaged',
];

const LIGHT_LINES = [
  'Full-Stack & Applied AI Architect · 3D Systems',
  'Clarity · Precision · Premium Craft',
  'Aqua Conqueror Mode Engaged',
];

const QUOTES = [
  '“Build systems that feel inevitable.”',
  '“Discipline is the architecture of freedom.”',
  '“Clarity is a competitive advantage.”',
  '“Ship with precision. Learn with hunger.”',
  '“Quiet focus. Relentless execution.”',
  '“Craft is the proof.”',
  '“Make it simple. Make it powerful.”',
  '“Vision means nothing without delivery.”',
  '“Strong foundations. Bold outcomes.”',
  '“Design the signal. Remove the noise.”',
];

function pickQuote(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return QUOTES[h % QUOTES.length];
}

/**
 * Theme-transition reels.
 * 3.0s total, instantly skippable (tap/click/keydown).
 * 100% opaque backdrop, dramatic eclipse sweep, fresh quote every transition.
 */
export function ThemeReel() {
  const { transition, clearTransition } = useTheme();
  const [fontIdx, setFontIdx] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => setFontIdx((i) => (i + 1) % FONTS.length), 450);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (!transition) return;
    const ms = 3000;
    const finish = () => {
      audioEngine.stopTransition();
      clearTransition(transition.id);
    };
    const finishFromKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      event.preventDefault();
      finish();
    };
    const timer = window.setTimeout(finish, ms);
    window.addEventListener('pointerdown', finish, { once: true, capture: true });
    window.addEventListener('keydown', finishFromKey, { once: true, capture: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', finish, { capture: true });
      window.removeEventListener('keydown', finishFromKey, { capture: true });
    };
  }, [transition, clearTransition]);

  const isDarkTarget = transition?.to === 'dark';
  const quote = useMemo(() => pickQuote(String(transition?.id ?? Date.now())), [transition?.id]);
  const lines = isDarkTarget ? DARK_LINES : LIGHT_LINES;
  const accent = isDarkTarget ? '#c8a15a' : '#0f766e';
  const accent2 = isDarkTarget ? '#c9c6bd' : '#2dd4bf';
  const text = isDarkTarget ? '#eceae6' : '#0b2523';
  const solidBg = isDarkTarget ? '#050507' : '#E6FAF5';

  return (
    <AnimatePresence>
      {transition && (
        <motion.div
          key={transition.id}
          className="fixed inset-0 z-[76] isolate overflow-hidden"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          style={{ background: solidBg }}
          aria-hidden
        >
          {/* 100% opaque base */}
          <div className="absolute inset-0" style={{ background: solidBg }} />

          {/* Dramatic entering sweep / eclipse */}
          <motion.div
            className="absolute inset-0"
            initial={{ clipPath: isDarkTarget ? 'circle(0% at 50% 50%)' : 'circle(0% at 50% 50%)', opacity: 1 }}
            animate={{ clipPath: 'circle(140% at 50% 50%)', opacity: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            style={{ background: isDarkTarget ? '#050507' : '#CCFBF1' }}
          />
          <motion.div
            className="absolute left-1/2 top-1/2 rounded-full"
            initial={{ width: 20, height: 20, x: '-50%', y: '-50%', opacity: 0.95, scale: 0.4 }}
            animate={{ width: '140vmax', height: '140vmax', opacity: [0.95, 0.25, 0], scale: 1 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            style={{ background: isDarkTarget ? 'radial-gradient(circle, rgba(200,161,90,0.25) 0%, rgba(5,5,7,0.0) 55%)' : 'radial-gradient(circle, rgba(45,212,191,0.35) 0%, rgba(230,250,245,0.0) 55%)' }}
          />

          {/* depth waves / atmosphere */}
          <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              className="absolute -left-[10%] top-[10%] h-[45vh] w-[45vh] rounded-full blur-3xl"
              animate={{ x: [0, 80, -20], y: [0, -30, 20], scale: [1, 1.15, 1] }}
              transition={{ duration: 3, ease: 'easeInOut' }}
              style={{ background: isDarkTarget ? 'radial-gradient(circle, rgba(200,161,90,0.18), transparent 68%)' : 'radial-gradient(circle, rgba(45,212,191,0.26), transparent 68%)' }}
            />
            <motion.div
              className="absolute -right-[8%] bottom-[8%] h-[50vh] w-[50vh] rounded-full blur-3xl"
              animate={{ x: [0, -70, 10], y: [0, 20, -30], scale: [1, 1.2, 1] }}
              transition={{ duration: 3, ease: 'easeInOut' }}
              style={{ background: isDarkTarget ? 'radial-gradient(circle, rgba(120,90,40,0.16), transparent 70%)' : 'radial-gradient(circle, rgba(13,148,136,0.20), transparent 70%)' }}
            />
          </motion.div>

          {/* shockwave rings */}
          <div className="absolute inset-0 flex items-center justify-center">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={`ring-${i}`}
                className="absolute rounded-full border"
                initial={{ width: 40, height: 40, opacity: 0 }}
                animate={{ width: [40, 220 + i * 180, 520 + i * 180], height: [40, 220 + i * 180, 520 + i * 180], opacity: [0, 0.55, 0] }}
                transition={{ duration: 1.8, delay: i * 0.18, ease: 'easeOut' }}
                style={{ borderColor: i % 2 === 0 ? accent : accent2 }}
              />
            ))}

            {/* rotating diamond-square core */}
            <motion.div
              className="absolute"
              initial={{ scale: 0.35, rotate: isDarkTarget ? -30 : 30, opacity: 0 }}
              animate={{ scale: [0.35, 1.06, 1], rotate: [isDarkTarget ? -30 : 30, 45, 45], opacity: [0, 1, 1] }}
              exit={{ scale: 1.35, rotate: 90, opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              style={{ width: 'min(44vw, 280px)', aspectRatio: '1 / 1' }}
            >
              <div className="absolute inset-0" style={{ border: `1px solid ${accent2}`, background: isDarkTarget ? 'linear-gradient(145deg, #16161d 0%, #060608 55%, #111118 100%)' : 'linear-gradient(145deg, #ffffff 0%, #dff5f0 100%)', boxShadow: `0 0 0 1px ${accent}33, 0 26px 90px ${accent}22` }} />
              <motion.div className="absolute inset-[14px]" animate={{ rotate: [0, -90] }} transition={{ duration: 3, ease: 'linear' }} style={{ border: `1px solid ${accent}55` }} />
              <motion.div className="absolute inset-[34px]" animate={{ rotate: [45, 135] }} transition={{ duration: 2.6, ease: 'linear' }} style={{ border: `1px solid ${accent2}55` }} />
              <span className="absolute left-1/2 top-[14px] h-[calc(100%-28px)] w-px -translate-x-1/2" style={{ background: `linear-gradient(180deg, transparent, ${accent}55, transparent)` }} />
              <span className="absolute top-1/2 left-[14px] h-px w-[calc(100%-28px)] -translate-y-1/2" style={{ background: `linear-gradient(90deg, transparent, ${accent}55, transparent)` }} />
              <motion.div className="absolute inset-0 grid place-items-center" animate={{ scale: [1, 1.06, 1], opacity: [0.65, 1, 0.85] }} transition={{ duration: 1.4, repeat: Infinity }}>
                <div className="h-8 w-8 rotate-45 border" style={{ borderColor: `${accent}aa`, background: `${accent}14`, boxShadow: `0 0 20px ${accent}33` }} />
              </motion.div>
            </motion.div>

            <motion.div className="absolute" animate={{ rotate: 360 }} transition={{ duration: 7, repeat: Infinity, ease: 'linear' }} style={{ width: 'min(66vw, 430px)', aspectRatio: '1 / 1' }}>
              <div className="absolute inset-0 rounded-full border" style={{ borderColor: `${accent}33` }} />
              {[0, 90, 180, 270].map((deg) => (
                <span key={deg} className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full" style={{ transform: `rotate(${deg}deg) translateY(-2px)`, transformOrigin: '0 215px', background: accent }} />
              ))}
            </motion.div>
          </div>

          {/* entering label + fresh quote */}
          <div className="absolute inset-x-0 top-10 z-10 flex flex-col items-center gap-3 px-6 text-center sm:top-14">
            <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="font-telemetry text-[10px] uppercase tracking-[0.42em] sm:text-xs" style={{ color: accent }}>
              {isDarkTarget ? 'Entering Into Dark' : 'Entering Into Aqua'}
            </motion.p>
            <motion.p
              key={quote}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="max-w-3xl font-display text-2xl leading-tight sm:text-4xl"
              style={{ color: text, textShadow: isDarkTarget ? `0 0 28px ${accent}33` : `0 0 24px ${accent}22` }}
            >
              {quote}
            </motion.p>
          </div>

          {/* orbital telemetry badges */}
          {[
            { text: 'FULL-STACK', x: '12%', y: '18%' },
            { text: 'APPLIED AI', x: '74%', y: '22%' },
            { text: '3D SYSTEMS', x: '14%', y: '72%' },
            { text: 'RELENTLESS EXECUTION', x: '66%', y: '74%' },
          ].map((b, i) => (
            <motion.div key={b.text} className="absolute rounded-full border px-3 py-1 font-telemetry text-[8px] uppercase tracking-[0.2em]" initial={{ opacity: 0, y: 12 }} animate={{ opacity: [0, 1, 1, 0.85], y: [12, 0, -4, 0], x: [0, i % 2 === 0 ? 10 : -10, 0] }} transition={{ duration: 2.6, delay: 0.1 + i * 0.08, ease: 'easeOut' }} style={{ left: b.x, top: b.y, borderColor: `${accent}66`, color: text, background: isDarkTarget ? '#0a0a0c' : '#ffffff' }}>
              {b.text}
            </motion.div>
          ))}

          {/* Reel copy */}
          <div className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 px-6 text-center sm:bottom-10">
            <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="font-telemetry text-[9px] uppercase tracking-[0.44em]" style={{ color: accent }}>
              {isDarkTarget ? 'Light → Dark' : 'Dark → Light'}
            </motion.p>

            <motion.p
              className="font-display text-4xl leading-none sm:text-5xl"
              animate={{ textShadow: isDarkTarget ? [`0 0 0 ${accent}00`, `0 0 30px ${accent}55`, `0 0 10px ${accent}33`] : [`0 0 0 ${accent}00`, `0 0 26px ${accent}44`, `0 0 10px ${accent}22`] }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              style={{ color: text, fontFamily: FONTS[fontIdx] }}
            >
              {isDarkTarget ? 'DARK APEX' : 'AQUA CONQUEROR'}
            </motion.p>

            <motion.div className="mt-2 inline-block rounded-sm border px-4 py-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }} style={{ borderColor: `${accent}66`, background: isDarkTarget ? '#0a0a0c' : '#ffffff', boxShadow: `0 0 28px ${accent}22` }}>
              <p className="font-telemetry text-[11px] font-semibold uppercase tracking-[0.24em] sm:text-xs" style={{ color: text }}>
                {isDarkTarget ? 'Deep sub-bass · Eclipse lock · 3.0s' : 'Chime cascade · Aqua prism · 3.0s'}
              </p>
            </motion.div>

            <div className="mt-2 space-y-1">
              {lines.map((line, i) => (
                <motion.p key={line} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.1, duration: 0.35 }} className="font-telemetry text-[10px] uppercase tracking-[0.2em] sm:text-xs" style={{ color: isDarkTarget ? 'rgba(236,234,230,0.92)' : 'rgba(11,37,35,0.88)' }}>
                  {line}
                </motion.p>
              ))}
            </div>

            <motion.p className="mt-2 font-display text-xl leading-none sm:text-2xl" animate={{ y: [0, -3, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} style={{ color: accent, fontFamily: FONTS[(fontIdx + 1) % FONTS.length] }}>
              {IDENTITY_NAME.latin} · <span style={{ fontFamily: '"Noto Sans Devanagari", sans-serif' }}>{IDENTITY_NAME.petDevanagari}</span>
            </motion.p>

            <p className="mt-3 font-telemetry text-[9px] uppercase tracking-[0.24em]" style={{ color: isDarkTarget ? 'rgba(201,198,189,0.72)' : 'rgba(11,37,35,0.62)' }}>
              Tap / press any key to skip
            </p>
          </div>

          {!isDarkTarget && (
            <motion.div className="absolute inset-x-0 bottom-0 h-[2px]" style={{ background: 'linear-gradient(90deg, transparent, #0f766e, #2dd4bf, #0f766e, transparent)' }} initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: 'easeOut' }} />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

