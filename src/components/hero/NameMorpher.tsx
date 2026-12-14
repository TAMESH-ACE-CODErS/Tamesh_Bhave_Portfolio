import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IDENTITY_NAME } from '../../data/portfolioData';

interface NameCycleEntry {
  id: string;
  text: string;
  /** Pet name (Samadhnya) rendered in the same script as the main name. */
  pet: string;
  devanagari?: boolean;
  greek?: boolean;
}

const CYCLE: NameCycleEntry[] = [
  { id: 'english-1', text: IDENTITY_NAME.latin, pet: IDENTITY_NAME.petLatinShort },
  { id: 'devanagari-1', text: IDENTITY_NAME.devanagari, pet: IDENTITY_NAME.petDevanagariShort, devanagari: true },
  { id: 'greek-1', text: IDENTITY_NAME.greek, pet: IDENTITY_NAME.petGreek, greek: true },
  { id: 'english-2', text: IDENTITY_NAME.latin, pet: IDENTITY_NAME.petLatinAlt },
  { id: 'marathi-1', text: IDENTITY_NAME.marathi, pet: IDENTITY_NAME.petDevanagariAlt, devanagari: true },
  { id: 'english-3', text: IDENTITY_NAME.latin, pet: IDENTITY_NAME.petLatinShort },
];

const DEVANAGARI_STACK = '"Noto Sans Devanagari", "Mukta", sans-serif';
const GREEK_STACK = '"Times New Roman", "Noto Serif", serif';

export default function NameMorpher() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timeout = 0;
    const step = () => {
      if (cancelled) return;
      setIndex((i) => (i + 1) % CYCLE.length);
      timeout = window.setTimeout(step, 2200);
    };
    timeout = window.setTimeout(step, 2600);
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, []);

  const entry = CYCLE[index];
  const scriptStyle = entry.devanagari ? { fontFamily: DEVANAGARI_STACK } : entry.greek ? { fontFamily: GREEK_STACK } : undefined;

  return (
    <div>
      <div className="relative min-h-[clamp(2.6rem,5vw,5rem)]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <h1
              className="font-display font-bold leading-[0.95] tracking-tight text-[clamp(2.5rem,4.8vw,4.8rem)]"
              style={scriptStyle}
            >
              {entry.text}
            </h1>
            <p className="mt-3 flex flex-wrap items-baseline gap-x-2 font-telemetry text-xs font-semibold uppercase tracking-[0.24em]" style={{ color: 'var(--text)' }}>
              <span style={{ color: 'var(--accent)', ...scriptStyle }}>{entry.pet}</span>
              <span aria-hidden style={{ color: 'var(--silver-dim)' }}>•</span>
              <span style={{ color: 'var(--ink)' }}>Samadhnya</span>
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
