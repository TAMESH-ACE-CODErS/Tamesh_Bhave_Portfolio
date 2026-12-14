import { useMemo, useState, type FormEvent } from 'react';
import { STORAGE_KEYS, readJSON, writeJSON } from '../../lib/storage';
import type { Quote } from '../../lib/types';
import { postToSheets, useSheetTab } from '../../hooks/useSheetsDatabase';
import { useTheme } from '../../theme/ThemeContext';

export default function QuotesWall() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const { rows } = useSheetTab('Quotes');
  const [localQuotes, setLocalQuotes] = useState<Quote[]>(() => readJSON<Quote[]>(STORAGE_KEYS.quotes, []));
  // Field order matches the sheet: Quote first (wide), Name second (compact).
  const [quoteText, setQuoteText] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const quotes = useMemo(() => {
    const sheet: Quote[] = (rows || []).filter((q) => q.quote && q.approved === true).map((q, i) => ({ id: q.id || `sq-${i}`, author: q.author || 'Anonymous', quote: q.quote, createdAt: q.createdAt || new Date().toISOString(), approved: true, source: 'sheet' }));
    return sheet.length > 0 ? sheet : localQuotes;
  }, [rows, localQuotes]);

  const addQuote = async (e: FormEvent) => {
    e.preventDefault();
    const quote = quoteText.trim();
    const author = authorName.trim() || 'Visitor';
    if (!quote) return;
    const entry: Quote = { id: `q-${Date.now()}`, author, quote, createdAt: new Date().toISOString(), approved: false, source: 'local' };
    const next = [entry, ...localQuotes];
    setLocalQuotes(next);
    writeJSON(STORAGE_KEYS.quotes, next);
    setStatus('sending');
    // Explicit keys: Quote always lands in the Quote column, Name in Author.
    const res = await postToSheets('submit_quote', { quote, author });
    setStatus(res.ok ? 'sent' : 'error');
    setQuoteText('');
    setAuthorName('');
  };

  return (
    <section id="wall" className="max-w-7xl mx-auto px-6 pb-32 scroll-mt-24">
      <div className="border-t py-8" style={{ borderColor: 'var(--border)' }}>
        <h2 className="font-display text-4xl mb-6">Quotes Wall</h2>
        <form onSubmit={addQuote} className="flex flex-col md:flex-row gap-3 mb-4">
          <input required placeholder="Write your quote..." value={quoteText} onChange={(e) => setQuoteText(e.target.value)} className="flex-1 rounded-xl border px-4 py-3 text-sm" style={{ background: 'var(--bg-elev)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          <input placeholder="Your name" value={authorName} onChange={(e) => setAuthorName(e.target.value)} className="rounded-xl border px-4 py-3 text-sm md:w-56" style={{ background: 'var(--bg-elev)', borderColor: 'var(--border)', color: 'var(--text)' }} />
          <button type="submit" className="px-5 py-3 rounded-full text-xs uppercase tracking-[0.2em]" style={{ background: 'var(--accent)', color: 'var(--bg)' }}>
            {status === 'sending' ? 'Posting…' : 'Post'}
          </button>
        </form>
        <p className="mb-6 font-telemetry text-[10px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>
          {status === 'sent' ? 'Submitted to Google Sheets (pending approval).' : status === 'error' ? 'Saved locally; Sheets sync unavailable.' : 'Posts are submitted to Google Sheets for moderation/approval.'}
        </p>
        <ul className="space-y-3">
          {quotes.length === 0 && <li className="text-sm" style={{ color: 'var(--muted)' }}>No quotes yet — be the first.</li>}
          {quotes.map((q) => (
            <li key={q.id} className="flex items-center justify-between gap-4 border-t py-4" style={{ borderColor: 'var(--border)' }}>
              <div>
                <p
                  className="font-body text-sm font-bold"
                  style={{ color: isDark ? '#F5D076' : '#0F766E', textShadow: isDark ? '0 0 14px rgba(212,175,55,0.30)' : 'none' }}
                >
                  &ldquo;{q.quote}&rdquo;
                </p>
                <p className="mt-1 font-body text-xs italic" style={{ color: isDark ? '#CBD5E1' : '#475569' }}>— {q.author}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
