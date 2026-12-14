import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IDENTITY_NAME, NAME_MEANING } from '../../data/portfolioData';
import ScriptText from '../ui/ScriptText';

export default function MeaningBadge() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Meaning of the name"
        className="h-9 w-9 rounded-full border flex items-center justify-center font-display text-lg"
        style={{ background: 'var(--card)', borderColor: 'var(--border)', color: 'var(--accent)' }}
      >
        ?
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute left-1/2 bottom-full mb-4 -translate-x-1/2 w-[26rem] max-w-[90vw] z-50 border p-6"
            style={{ background: 'var(--card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow)' }}
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[10px] uppercase tracking-widest mb-2" style={{ color: 'var(--muted)' }}>Heritage / Etymology</p>
            <h3 className="font-display text-2xl" style={{ color: 'var(--accent)' }}>{IDENTITY_NAME.latin}</h3>
            <p className="mt-1 text-sm" style={{ color: 'var(--text)', fontFamily: '"Noto Sans Devanagari", sans-serif' }}>{IDENTITY_NAME.devanagari}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>{NAME_MEANING.surname} · {IDENTITY_NAME.petLatin}</p>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--accent)' }}>{NAME_MEANING.primary} (formerly {NAME_MEANING.former} — {NAME_MEANING.formerDevanagari})</p>
                <p className="mt-1 text-sm font-semibold" style={{ color: 'var(--text)' }}>“{NAME_MEANING.meaning}”</p>
                <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>Root <strong>{NAME_MEANING.rootWord}</strong> ({NAME_MEANING.rootMeaning}) + Suffix <strong>{NAME_MEANING.suffix}</strong> ({NAME_MEANING.suffixMeaning})</p>
              </div>
              <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
                <p className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--accent)' }}>{NAME_MEANING.surname}</p>
                <p className="mt-1 text-sm" style={{ color: 'var(--text)' }}>{NAME_MEANING.surnameMeaning}</p>
              </div>
              <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
                <p className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--accent)' }}>{IDENTITY_NAME.petLatin}</p>
                <p className="mt-1 text-sm" style={{ color: 'var(--text)', fontFamily: '"Noto Sans Devanagari", sans-serif' }}>{IDENTITY_NAME.petDevanagari}</p>
                <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>{NAME_MEANING.petBaseMeaning}. {NAME_MEANING.petLiteralMeaning}.</p>
              </div>
            </div>

            <ScriptText className="mt-4 block font-script text-3xl" style={{ color: 'var(--accent)' }}>Lord of Darkness — The Moon</ScriptText>
            <button type="button" onClick={() => setOpen(false)} className="mt-4 w-full px-4 py-2 rounded-full text-xs uppercase tracking-[0.2em] border" style={{ borderColor: 'var(--accent)', color: 'var(--text)' }}>Close</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
