import { useMemo, useState } from 'react';
import { clearSheetsCache, getSheetsConfig, postToSheets, removeCachedQuote, setSheetsConfig, useSheetsDatabase } from '../../hooks/useSheetsDatabase';
import type { Quote } from '../../lib/types';
import { readJSON, STORAGE_KEYS, writeJSON } from '../../lib/storage';

const ADMIN_PIN = '200516';

const GREEK_MAP: Record<string, string> = {
  A: 'Α', B: 'Β', C: 'Ξ', D: 'Δ', E: 'Ε', G: 'Γ', H: 'Η', I: 'Ι', K: 'Κ', L: 'Λ',
  M: 'Μ', N: 'Ν', O: 'Ο', P: 'Π', R: 'Ρ', S: 'Σ', T: 'Τ', U: 'Υ', X: 'Χ', Y: 'Ψ', Z: 'Ζ',
};
const toGreek = (phrase: string): string => phrase.toUpperCase().split('').map((ch) => GREEK_MAP[ch] ?? ch).join('');
const GREEK_HINT = toGreek('YOUR BANK PIN');

interface AdminPanelProps { onExit: () => void; }

const inputStyle = { background: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--text)' } as const;

export default function AdminPanel({ onExit }: AdminPanelProps) {
  const { data, source, lastSyncAt, refresh } = useSheetsDatabase();
  const [pin, setPin] = useState('');
  const [masked, setMasked] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const cfg = getSheetsConfig();
  const [apiUrl, setApiUrl] = useState(cfg.apiUrl);
  const [token, setToken] = useState(cfg.token);
  const [status, setStatus] = useState<string>('');
  const [quotes, setQuotes] = useState<Quote[]>(() => readJSON<Quote[]>(STORAGE_KEYS.quotes, []));
  // Optimistically hidden sheet rows while delete_quote is in flight.
  const [dismissedSheetQuotes, setDismissedSheetQuotes] = useState<string[]>([]);

  const [newQuote, setNewQuote] = useState({ author: '', quote: '' });
  const [book, setBook] = useState({ title: '', author: '', category: 'self-development', status: 'Completed', takeaway: '', significance: '', coverUrl: '', readerUrl: '' });
  const [interest, setInterest] = useState({ title: '', category: 'Hobby', description: '', url: '' });

  const onPinChange = (e: { target: { value: string } }) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPin(digits);
    setMasked('•'.repeat(digits.length));
    if (digits.length === 6) setUnlocked(digits === ADMIN_PIN);
  };

  const saveConfig = () => {
    setSheetsConfig({ apiUrl, token });
    setStatus('Saved Apps Script URL + token locally. Live sync will use them.');
    void refresh(true);
  };

  const approveQuote = async (q: { id?: string; author: string; quote: string }) => {
    const res = await postToSheets('approve_quote', { id: q.id, author: q.author, quote: q.quote, approved: true });
    setStatus(res.ok ? 'Quote approved and pushed to the Quotes tab.' : `Approve failed: ${res.error}`);
  };

  const addQuote = async () => {
    if (!newQuote.quote.trim()) return;
    const res = await postToSheets('upsert_quote', {
      id: `q-${Date.now()}`,
      author: newQuote.author.trim() || 'Anonymous',
      quote: newQuote.quote.trim(),
      approved: true,
      createdAt: new Date().toISOString(),
    });
    if (res.ok) setNewQuote({ author: '', quote: '' });
    setStatus(res.ok ? 'Quote added to the Quotes tab.' : `Quote add failed: ${res.error}`);
  };

  const pushLocalQuote = async (q: Quote) => {
    const res = await postToSheets('upsert_quote', { ...q, approved: q.approved ?? true });
    if (res.ok) {
      const next = quotes.map((x) => x.id === q.id ? { ...x, approved: true } : x);
      setQuotes(next); writeJSON(STORAGE_KEYS.quotes, next);
    }
    setStatus(res.ok ? 'Quote synced to the Quotes tab.' : `Sync failed: ${res.error}`);
  };

  /** Local cache quote: remove from React state + localStorage, no network. */
  const deleteLocalQuote = (q: Quote) => {
    const next = quotes.filter((x) => x.id !== q.id);
    setQuotes(next);
    writeJSON(STORAGE_KEYS.quotes, next);
    setStatus('Local quote deleted from cache.');
  };

  /** Sheet quote: optimistic UI/cache removal, then POST delete_quote to the V3 backend. */
  const deleteSheetQuote = async (q: { id?: string; author: string; quote: string }) => {
    const key = q.id || q.quote;
    setDismissedSheetQuotes((prev) => (prev.includes(key) ? prev : [...prev, key]));
    removeCachedQuote({ id: q.id, quote: q.quote });
    const res = await postToSheets('delete_quote', { id: q.id, quote: q.quote });
    setStatus(res.ok ? 'Quote deleted from the Quotes tab.' : `Delete failed: ${res.error}`);
  };

  /** One-tap purge of stale local entries, then re-hydrate from the V3 endpoint. */
  const clearLocalCache = () => {
    clearSheetsCache();
    setQuotes([]);
    writeJSON(STORAGE_KEYS.quotes, []);
    setDismissedSheetQuotes([]);
    setStatus('Local cache cleared. Re-hydrating from the Apps Script endpoint…');
    void refresh(true);
  };

  const addBook = async () => {
    if (!book.title.trim()) return;
    const res = await postToSheets('upsert_book', { ...book });
    setStatus(res.ok ? 'Book pushed to the Books tab.' : `Book push failed: ${res.error}`);
    if (res.ok) setBook({ title: '', author: '', category: 'self-development', status: 'Completed', takeaway: '', significance: '', coverUrl: '', readerUrl: '' });
  };

  const addInterest = async () => {
    if (!interest.title.trim()) return;
    const res = await postToSheets('upsert_interest', { ...interest });
    setStatus(res.ok ? 'Interest pushed to Hobbies_Interests.' : `Interest push failed: ${res.error}`);
    if (res.ok) setInterest({ title: '', category: 'Hobby', description: '', url: '' });
  };

  const pendingSheetQuotes = useMemo(
    () => (data.Quotes || []).filter((q) => q.quote && q.approved !== true && !dismissedSheetQuotes.includes(q.id || q.quote)),
    [data.Quotes, dismissedSheetQuotes],
  );

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] mb-2" style={{ color: 'var(--accent)' }}>Secret Admin</p>
          <h1 className="font-display text-4xl">Tamesh Portfolio Console</h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>Single-sheet sync for Inquire, Quotes, Books, Hobbies_Interests, Tech_Skills and Non_Tech_Skills.</p>
        </div>
        <button onClick={onExit} className="px-4 py-2 rounded-full text-xs border" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>Exit</button>
      </div>

      <div className="rounded-2xl border p-6" style={{ borderColor: 'var(--border)', background: 'var(--bg-elev)' }}>
        <label className="block text-xs uppercase tracking-[0.2em] mb-2" style={{ color: 'var(--muted)' }}>Enter 6-digit PIN</label>
        <div className="flex items-center gap-3">
          <input value={pin} onChange={onPinChange} inputMode="numeric" maxLength={6} className="w-48 rounded-xl border px-4 py-3 text-sm tracking-[0.4em]" style={inputStyle} placeholder="••••••" />
          <span className="text-xs" style={{ color: 'var(--muted)' }}>{masked || 'PIN masked'}</span>
          <button onClick={() => setHintOpen((v) => !v)} className="text-xs underline" style={{ color: 'var(--accent)' }}>Forgot PIN?</button>
        </div>
        {hintOpen && <p className="mt-3 text-sm" style={{ color: 'var(--muted)' }}>Hint (Greek script): <span style={{ color: 'var(--text)' }}>{GREEK_HINT}</span></p>}

        {unlocked ? (
          <div className="mt-8 space-y-8">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>Apps Script Web App URL (VITE_SHEETS_API_URL)</span>
                <input value={apiUrl} onChange={(e) => setApiUrl(e.target.value)} className="w-full rounded-xl border px-4 py-3 text-sm" style={inputStyle} placeholder="https://script.google.com/macros/s/.../exec" />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>Write token (VITE_SHEETS_WRITE_TOKEN)</span>
                <input value={token} onChange={(e) => setToken(e.target.value)} className="w-full rounded-xl border px-4 py-3 text-sm" style={inputStyle} placeholder="admin write token" />
              </label>
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={saveConfig} className="px-5 py-3 rounded-full text-xs uppercase tracking-[0.2em]" style={{ background: 'var(--accent)', color: 'var(--bg)' }}>Save / Connect</button>
              <button onClick={() => { void refresh(true); setStatus('Refreshing sheets...'); }} className="px-5 py-3 rounded-full text-xs uppercase tracking-[0.2em] border" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>Refresh now</button>
              <button onClick={clearLocalCache} className="px-5 py-3 rounded-full text-xs uppercase tracking-[0.2em] border" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>Clear local cache</button>
              <span className="self-center font-telemetry text-[10px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>{source} {lastSyncAt ? `· ${new Date(lastSyncAt).toLocaleTimeString()}` : ''}</span>
            </div>
            {status && <p className="text-sm" style={{ color: 'var(--accent)' }}>{status}</p>}

            <div className="border-t pt-6" style={{ borderColor: 'var(--border)' }}>
              <h2 className="font-display text-2xl mb-3">Quote Moderation (Quotes)</h2>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row">
                <input placeholder="Quote" value={newQuote.quote} onChange={(e) => setNewQuote({ ...newQuote, quote: e.target.value })} className="flex-1 rounded-xl border px-4 py-3 text-sm" style={inputStyle} />
                <input placeholder="Author" value={newQuote.author} onChange={(e) => setNewQuote({ ...newQuote, author: e.target.value })} className="rounded-xl border px-4 py-3 text-sm sm:w-56" style={inputStyle} />
                <button onClick={addQuote} className="rounded-full px-5 py-3 text-xs uppercase tracking-[0.2em]" style={{ background: 'var(--accent)', color: 'var(--bg)' }}>Add quote</button>
              </div>
              <ul className="space-y-3">
                {pendingSheetQuotes.map((q, i) => (
                  <li key={q.id || i} className="flex flex-wrap items-center justify-between gap-3 border-t py-3" style={{ borderColor: 'var(--border)' }}>
                    <span className="min-w-0 text-sm" style={{ color: 'var(--text)' }}>“{q.quote}” — {q.author}</span>
                    <span className="flex shrink-0 gap-2">
                      <button onClick={() => approveQuote({ id: q.id || `q-${i}`, author: q.author, quote: q.quote })} className="px-4 py-2 rounded-full text-xs uppercase tracking-[0.2em]" style={{ background: 'var(--accent)', color: 'var(--bg)' }}>Approve</button>
                      <button onClick={() => { void deleteSheetQuote({ id: q.id || `q-${i}`, author: q.author, quote: q.quote }); }} className="px-4 py-2 rounded-full text-xs uppercase tracking-[0.2em] border" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>Delete</button>
                    </span>
                  </li>
                ))}
                {quotes.map((q) => (
                  <li key={q.id} className="flex flex-wrap items-center justify-between gap-3 border-t py-3" style={{ borderColor: 'var(--border)' }}>
                    <span className="min-w-0 text-sm" style={{ color: 'var(--text)' }}>“{q.quote}” — {q.author} <span style={{ color: 'var(--muted)' }}>(local)</span></span>
                    <span className="flex shrink-0 gap-2">
                      <button onClick={() => pushLocalQuote(q)} className="shrink-0 px-4 py-2 rounded-full text-xs uppercase tracking-[0.2em]" style={{ background: 'var(--accent)', color: 'var(--bg)' }}>Sync</button>
                      <button onClick={() => deleteLocalQuote(q)} className="px-4 py-2 rounded-full text-xs uppercase tracking-[0.2em] border" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>Delete</button>
                    </span>
                  </li>
                ))}
                {pendingSheetQuotes.length === 0 && quotes.length === 0 && <li className="text-sm" style={{ color: 'var(--muted)' }}>No pending quotes.</li>}
              </ul>
            </div>

            <div className="border-t pt-6" style={{ borderColor: 'var(--border)' }}>
              <h2 className="font-display text-2xl mb-3">Inquiries (Inquire)</h2>
              {data.Inquire.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--muted)' }}>No inquiries in the sheet yet.</p>
              ) : (
                <ul className="space-y-2">
                  {data.Inquire.slice(0, 8).map((row, i) => (
                    <li key={row.id || i} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t py-2.5 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>
                      <span className="font-display text-lg">{row.name || 'Unknown'}</span>
                      {row.phone && <a href={`tel:${row.phone}`} style={{ color: 'var(--accent)' }}>{row.phone}</a>}
                      {row.email && <a href={`mailto:${row.email}`} style={{ color: 'var(--muted)' }}>{row.email}</a>}
                      {row.status && <span className="text-xs uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>{row.status}</span>}
                      {row.approachType && <span className="text-xs uppercase tracking-[0.14em]" style={{ color: 'var(--accent)' }}>{row.approachType}</span>}
                      {row.otherReason && <span className="w-full text-xs" style={{ color: 'var(--muted)' }}>Other: {row.otherReason}</span>}
                      {row.queries && <span className="w-full text-xs" style={{ color: 'var(--muted)' }}>{row.queries}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="border-t pt-6" style={{ borderColor: 'var(--border)' }}>
                <h2 className="font-display text-2xl mb-3">Add Book (Books)</h2>
                <div className="grid gap-3">
                  <input placeholder="Title" value={book.title} onChange={(e) => setBook({ ...book, title: e.target.value })} className="rounded-xl border px-4 py-3 text-sm" style={inputStyle} />
                  <input placeholder="Author" value={book.author} onChange={(e) => setBook({ ...book, author: e.target.value })} className="rounded-xl border px-4 py-3 text-sm" style={inputStyle} />
                  <input placeholder="Ledger no. (1.x / 2.x)" value={book.category} onChange={(e) => setBook({ ...book, category: e.target.value })} className="rounded-xl border px-4 py-3 text-sm" style={inputStyle} />
                  <input placeholder="Reader_Content_Or_PDF_URL" value={book.readerUrl} onChange={(e) => setBook({ ...book, readerUrl: e.target.value })} className="rounded-xl border px-4 py-3 text-sm" style={inputStyle} />
                  <input placeholder="Cover URL (optional)" value={book.coverUrl} onChange={(e) => setBook({ ...book, coverUrl: e.target.value })} className="rounded-xl border px-4 py-3 text-sm" style={inputStyle} />
                  <textarea placeholder="Takeaway / significance" value={book.takeaway} onChange={(e) => setBook({ ...book, takeaway: e.target.value })} className="rounded-xl border px-4 py-3 text-sm" style={inputStyle} />
                  <button onClick={addBook} className="justify-self-start px-5 py-3 rounded-full text-xs uppercase tracking-[0.2em]" style={{ background: 'var(--accent)', color: 'var(--bg)' }}>Push book</button>
                </div>
              </div>

              <div className="border-t pt-6" style={{ borderColor: 'var(--border)' }}>
                <h2 className="font-display text-2xl mb-3">Add Interest (Hobbies_Interests)</h2>
                <div className="grid gap-3">
                  <input placeholder="Title" value={interest.title} onChange={(e) => setInterest({ ...interest, title: e.target.value })} className="rounded-xl border px-4 py-3 text-sm" style={inputStyle} />
                  <input placeholder="Category" value={interest.category} onChange={(e) => setInterest({ ...interest, category: e.target.value })} className="rounded-xl border px-4 py-3 text-sm" style={inputStyle} />
                  <input placeholder="URL" value={interest.url} onChange={(e) => setInterest({ ...interest, url: e.target.value })} className="rounded-xl border px-4 py-3 text-sm" style={inputStyle} />
                  <textarea placeholder="Description" value={interest.description} onChange={(e) => setInterest({ ...interest, description: e.target.value })} className="rounded-xl border px-4 py-3 text-sm" style={inputStyle} />
                  <button onClick={addInterest} className="justify-self-start px-5 py-3 rounded-full text-xs uppercase tracking-[0.2em]" style={{ background: 'var(--accent)', color: 'var(--bg)' }}>Push interest</button>
                </div>
              </div>
            </div>

            <div className="border-t pt-6" style={{ borderColor: 'var(--border)' }}>
              <h2 className="font-display text-2xl mb-3">Live Tab Counts</h2>
              <div className="flex flex-wrap gap-3 font-telemetry text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>
                <span className="border px-3 py-2" style={{ borderColor: 'var(--border)' }}>Inquire: {data.Inquire.length}</span>
                <span className="border px-3 py-2" style={{ borderColor: 'var(--border)' }}>Quotes: {data.Quotes.length}</span>
                <span className="border px-3 py-2" style={{ borderColor: 'var(--border)' }}>Books: {data.Books.length}</span>
                <span className="border px-3 py-2" style={{ borderColor: 'var(--border)' }}>Hobbies: {data.Hobbies_Interests.length}</span>
                <span className="border px-3 py-2" style={{ borderColor: 'var(--border)' }}>Tech: {data.Tech_Skills.length}</span>
                <span className="border px-3 py-2" style={{ borderColor: 'var(--border)' }}>Non-tech: {data.Non_Tech_Skills.length}</span>
              </div>
              <p className="mt-3 font-telemetry text-[9px] uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>
                Expected Apps Script actions (V3): inquire · submit_quote · approve_quote · delete_quote · append_row · delete_row · get_inquiries
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm" style={{ color: 'var(--muted)' }}>Enter PIN to unlock sync controls.</p>
        )}
      </div>
    </section>
  );
}
