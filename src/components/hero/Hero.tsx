import { useState } from 'react';
import { motion } from 'framer-motion';
import NameMorpher from './NameMorpher';
import MeaningBadge from './MeaningBadge';
import PhotoStage from './PhotoStage';
import PortraitTelemetry from './PortraitTelemetry';
import HeroModelStage from './HeroModelStage';
import MagneticCta from '../ui/MagneticCta';
import ResumeViewer from '../../features/work/ResumeViewer';
import { IDENTITY, IDENTITY_NAME } from '../../data/portfolioData';

const SUMMARY = [
  'Full-Stack & Applied AI Engineer',
  'Immersive 3D product builder',
  'B.Tech CSE, VIT-AP · Age 21',
  'IIT-B E-Summit Top 8 · 150+ DSA',
];

export default function Hero({ onInquire }: { onInquire?: () => void }) {
  const [resumeOpen, setResumeOpen] = useState(false);

  return (
    <section id="hero" className="relative overflow-x-clip pt-24 pb-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        {/* Clean 2-column editorial layout: Portrait + Identity. 3D is a floating scroll rig (no empty box). */}
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:gap-16">
          {/* 01 — Fixed first-frame portrait (compact editorial framing) */}
          <motion.div
            className="order-1 mx-auto w-full min-w-0 max-w-[320px] sm:max-w-[350px] lg:mx-0 lg:max-w-[370px]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <p className="mb-3 flex items-baseline justify-between gap-3 font-telemetry text-[9px] uppercase tracking-[0.3em]" style={{ color: 'var(--muted)' }}>
              <span>01 — Portrait</span>
              <span style={{ color: 'var(--accent)' }}>Tap to cycle 3D Face / Body</span>
            </p>
            <PhotoStage compact />
            <PortraitTelemetry />
          </motion.div>

          {/* 02 — Name, Samadhnya and identity metrics */}
          <motion.div
            className="order-2 min-w-0 pt-4 lg:pt-8 xl:pt-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease: 'easeOut' }}
          >
            <p className="mb-4 font-telemetry text-[10px] uppercase tracking-[0.42em]" style={{ color: 'var(--accent)' }}>
              Dark Apex — Portfolio No. 00
            </p>
            <NameMorpher />

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <MeaningBadge />
              <span className="font-telemetry text-[10px] uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
                {IDENTITY.age} · {IDENTITY.degree} · {IDENTITY.college}
              </span>
            </div>

            <p className="mt-6 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: 'var(--muted)' }}>
              {IDENTITY.focus} — Best-in-Class Craft · Relentless Execution · High-Velocity Delivery.
              <span className="mt-1 block" style={{ fontFamily: '"Noto Sans Devanagari", sans-serif', color: 'var(--accent)' }}>
                {IDENTITY_NAME.petDevanagari}
              </span>
            </p>

            <p className="mt-4 flex max-w-xl items-start gap-2 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
              <span aria-hidden className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: 'var(--accent)', boxShadow: '0 0 8px var(--accent)' }} />
              Co-building an AI / automation startup venture with co-founder Pratham.
            </p>

            <ul className="mt-8 grid grid-cols-1 gap-x-8 gap-y-2 pt-6 sm:grid-cols-2" aria-label="Summary" style={{ borderTop: '1px solid var(--border)' }}>
              {SUMMARY.map((line, i) => (
                <li key={line} className="group flex items-baseline gap-2 text-xs sm:text-[13px]" style={{ color: 'var(--text)' }}>
                  <span className="font-telemetry text-[9px] transition-transform duration-300 group-hover:translate-x-0.5" style={{ color: 'var(--accent)' }}>0{i + 1}</span>
                  <span className="transition-colors duration-300 group-hover:text-[var(--accent)]">{line}</span>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-4">
              <a href="#work" className="border-b pb-1 font-telemetry text-[10px] uppercase tracking-[0.2em] transition-colors hover:text-[var(--accent)]" style={{ borderColor: 'var(--accent)', color: 'var(--text)' }}>
                Explore work ↗
              </a>
              <button
                type="button"
                onClick={() => setResumeOpen(true)}
                className="border-b pb-1 font-telemetry text-[10px] uppercase tracking-[0.2em] transition-colors hover:text-[var(--accent)]"
                style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
              >
                View resume
              </button>
              <MagneticCta compact label="Inquire / Approach" hint="Open the desk" onClick={onInquire} />
              <span className="ml-auto hidden font-telemetry text-[9px] uppercase tracking-[0.22em] xl:inline" style={{ color: 'var(--muted)' }}>
                3D model appears on portrait tap · follows scroll
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Floating 3D stage (only when active). No empty hero box. */}
      <HeroModelStage />

      <ResumeViewer open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </section>
  );
}
