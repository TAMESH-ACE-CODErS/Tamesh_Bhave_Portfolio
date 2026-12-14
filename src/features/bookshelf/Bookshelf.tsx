import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { BOOKS, type Book, type BookCategory } from '../../data/portfolioData';
import { coverCandidates } from './bookCovers';
import { parseBooksLedger, ledgerToBooks } from './bookLedger';
import Modal from '../../components/ui/Modal';
import { useSheetTab } from '../../hooks/useSheetsDatabase';
import { cleanText } from '../../lib/cleanText';

const README_MODULES = {
  ...import.meta.glob('/readme/**/*.{txt,md}', { eager: true, query: '?raw', import: 'default' }),
  ...import.meta.glob('/readme folder/**/*.{txt,md}', { eager: true, query: '?raw', import: 'default' }),
  ...import.meta.glob('/src/assets/**/*.{txt,md}', { eager: true, query: '?raw', import: 'default' }),
} as Record<string, string>;

function scoreReadmePath(path: string): number {
  const p = path.toLowerCase();
  if (p.includes('/readme folder/')) return 0;
  if (p.includes('/readme/')) return 1;
  if (p.includes('/src/assets/')) return 2;
  return 3;
}

function pickReadmeText(match: RegExp): string {
  const entries = Object.entries(README_MODULES).filter(([path]) => match.test(path.toLowerCase()));
  entries.sort(([a], [b]) => scoreReadmePath(a) - scoreReadmePath(b));
  const value = entries[0]?.[1];
  return typeof value === 'string' ? value : '';
}

/** The ledger file is "books i have read.txt" - match any books/reading file. */
function getBooksLedgerText(): string {
  return pickReadmeText(/books?.*(read|list|ledger|reading).*\.(txt|md)$/i);
}

function slugify(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'book';
}

function BookCover({ book, alt }: { book: Book; alt: string }) {
  const candidates = useMemo(() => coverCandidates(book), [book]);
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const src = candidates[index];
  useEffect(() => { setIndex(0); setFailed(false); }, [book.slug, book.image]);

  if (!src || failed) {
    return (
      <div className="relative flex aspect-[3/4.35] w-full items-center justify-center overflow-hidden p-4" style={{ background: book.gradient }}>
        <div className="absolute inset-0 opacity-45 mix-blend-soft-light" style={{ backgroundImage: 'radial-gradient(circle at 20% 15%, rgba(255,255,255,0.35), transparent 38%), linear-gradient(120deg, transparent 20%, rgba(255,255,255,0.12) 50%, transparent 80%)' }} />
        <div className="absolute inset-[10px] border" style={{ borderColor: 'rgba(255,255,255,0.16)' }} />
        <div className="relative z-10 px-3 text-center">
          <p className="font-display text-xl leading-tight tracking-wide" style={{ color: '#f3eee6' }}>{book.cover}</p>
          <p className="mt-3 font-telemetry text-[9px] uppercase tracking-[0.24em]" style={{ color: 'rgba(243,238,230,0.72)' }}>{book.author}</p>
        </div>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-4" style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.42), transparent)' }} />
      </div>
    );
  }

  return (
    <div className="relative aspect-[3/4.35] w-full overflow-hidden" style={{ background: '#0a0a0c' }}>
      <img src={src} alt={alt} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]" onError={() => { if (index < candidates.length - 1) setIndex((v) => v + 1); else setFailed(true); }} />
      <div className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.10) 0%, transparent 28%, transparent 62%, rgba(0,0,0,0.34) 100%)' }} />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-4" style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.35), transparent)' }} />
    </div>
  );
}

function BookCard({ book, index, onOpen }: { book: Book; index: number; onOpen: (book: Book) => void }) {
  return (
    <button
      type="button"
      className="group w-[185px] shrink-0 text-left sm:w-[220px] md:w-[260px]"
      onClick={() => onOpen(book)}
    >
      <div className="relative border p-3 transition-[transform,box-shadow,border-color] duration-500 group-hover:-translate-y-1" style={{ borderColor: 'var(--border)', background: 'linear-gradient(180deg, color-mix(in srgb, var(--bg-elev) 88%, transparent), var(--bg))', boxShadow: '0 20px 48px -34px rgba(0,0,0,0.65)' }}>
        <div className="pointer-events-none absolute -top-2 left-7 h-4 w-14 border-x border-t" style={{ borderColor: 'var(--border)', background: 'var(--bg)' }} aria-hidden />
        <div className="relative mb-4 overflow-hidden" style={{ perspective: '900px' }}>
          <div className="origin-left transition-transform duration-500 ease-out group-hover:[transform:rotateY(-16deg)_rotateX(2deg)_translateZ(0)]" style={{ transformStyle: 'preserve-3d', boxShadow: '0 18px 35px -20px rgba(0,0,0,0.85)' }}>
            <BookCover book={book} alt={`${book.title} by ${book.author} cover`} />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-[10%]" style={{ background: 'linear-gradient(90deg, rgba(255,255,255,0.28), rgba(0,0,0,0.18) 45%, transparent)', mixBlendMode: 'soft-light' }} />
          </div>
          <div className="pointer-events-none absolute right-3 top-3 border px-2 py-1 font-telemetry text-[8px] uppercase tracking-[0.18em]" style={{ borderColor: 'color-mix(in srgb, var(--accent) 40%, var(--border))', background: 'rgba(10,10,10,0.58)', color: 'var(--accent)' }}>
            {book.seq ?? (index < 9 ? `0${index + 1}` : index + 1)}
          </div>
        </div>

        <p className="font-telemetry text-[9px] uppercase tracking-[0.22em]" style={{ color: 'var(--accent)' }}>
          {book.category === 'comic-story' ? 'Comic / Storytelling' : 'Self-Development'}
        </p>
        <h3 className="mt-2 line-clamp-2 font-display text-[1.5rem] leading-[0.95] tracking-tight sm:text-[1.7rem]" style={{ color: 'var(--text)' }}>{book.title}</h3>
        <p className="mt-2 truncate font-telemetry text-[10px] uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>{book.author}</p>
        <p className="mt-4 line-clamp-3 text-[12px] leading-relaxed" style={{ color: 'var(--muted)' }}>{book.takeaway}</p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
          <span className="font-telemetry text-[9px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>{book.status}</span>
          <span className="font-telemetry text-[9px] uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>{book.readerUrl ? 'Read / Open' : 'View details'}</span>
        </div>
      </div>
    </button>
  );
}

const MARQUEE_MS = 38000; // brisk drift

/**
 * Seamless RAF marquee. GPU transform only (no React re-renders per frame).
 * Drag / wheel / hover pause, then resumes automatically.
 */
function BookMarquee({ books, direction, onOpen, label }: { books: Book[]; direction: 1 | -1; onOpen: (book: Book) => void; label: string }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(0);
  const draggingRef = useRef(false);
  const hoverRef = useRef(false);
  const movedRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTRef = useRef<number | null>(null);

  const loop = useMemo(() => (books.length ? books : []), [books]);

  const setX = (v: number) => {
    const el = trackRef.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const width = first?.offsetWidth ?? 0;
    if (width > 0) {
      while (v <= -width) v += width;
      while (v > 0) v -= width;
    }
    posRef.current = v;
    el.style.transform = `translate3d(${v}px,0,0)`;
  };

  useEffect(() => {
    let raf = 0;
    const step = (t: number) => {
      const last = lastTRef.current ?? t;
      const dt = Math.min(48, t - last);
      lastTRef.current = t;
      const el = trackRef.current;
      if (el && !draggingRef.current && !hoverRef.current) {
        const first = el.firstElementChild as HTMLElement | null;
        const width = first?.offsetWidth ?? 0;
        const speed = width > 0 ? width / MARQUEE_MS : 0.03;
        setX(posRef.current - direction * speed * dt);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [direction, loop.length]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    movedRef.current = 0;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    movedRef.current += Math.abs(dx);
    setX(posRef.current + dx);
  };
  const onPointerUp = () => { draggingRef.current = false; };

  const onWheel: React.WheelEventHandler<HTMLDivElement> = (e) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (delta === 0) return;
    setX(posRef.current - delta);
  };

  const open = (book: Book) => {
    if (movedRef.current > 8) { movedRef.current = 0; return; }
    onOpen(book);
  };

  return (
    <div
      className="relative overflow-hidden"
      aria-label={label}
      onMouseEnter={() => { hoverRef.current = true; }}
      onMouseLeave={() => { hoverRef.current = false; draggingRef.current = false; }}
      onWheel={onWheel}
    >
      <div
        ref={trackRef}
        className="flex w-max"
        style={{ willChange: 'transform', touchAction: 'pan-y' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {[0, 1, 2].map((set) => (
          <div key={set} className="flex gap-5 pr-5 sm:gap-7 sm:pr-7" aria-hidden={set > 0}>
            {loop.map((book, i) => (
              <BookCard key={`${book.slug}-${set}-${i}`} book={book} index={i} onOpen={open} />
            ))}
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10" style={{ background: 'linear-gradient(90deg, var(--bg), transparent)' }} />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10" style={{ background: 'linear-gradient(270deg, var(--bg), transparent)' }} />
    </div>
  );
}

export default function Bookshelf() {
  const [active, setActive] = useState<Book | null>(null);
  const [filter, setFilter] = useState<'all' | BookCategory>('all');
  const { rows: sheetRows } = useSheetTab('Books');

  const localBooks = useMemo(() => {
    const text = getBooksLedgerText();
    const ledgerBooks = ledgerToBooks(parseBooksLedger(text));
    if (ledgerBooks.length) return ledgerBooks;
    return BOOKS;
  }, []);

  const books = useMemo(() => {
    const fromSheet: Book[] = (sheetRows || []).map((r, i) => {
      const title = cleanText(r.title) || `Untitled ${i + 1}`;
      const seq = String(r.order ?? '').trim();
      const seqCategory: BookCategory | null = /^1\./.test(seq)
        ? 'self-development'
        : /^2\./.test(seq)
          ? 'comic-story'
          : null;
      const category: BookCategory = seqCategory ?? (/comic|manga|story/i.test(String(r.category || '')) ? 'comic-story' : 'self-development');
      const status: Book['status'] = /progress/i.test(String(r.status || '')) ? 'In Progress' : 'Completed';
      const accent = i % 2 === 0 ? '#d6b36a' : '#7dd3c7';
      return {
        seq: seq || undefined,
        title,
        author: cleanText(r.author) || 'Unknown',
        slug: slugify(title),
        cover: title.slice(0, 4).toUpperCase(),
        gradient: `linear-gradient(160deg, #121217 0%, ${accent}33 45%, #0a0a0c 100%)`,
        takeaway: cleanText(r.takeaway) || 'Logged in the reading ledger.',
        status,
        accent,
        image: r.coverUrl || undefined,
        category,
        taught: cleanText(r.takeaway) || undefined,
        significance: cleanText(r.significance) || undefined,
        readerUrl: r.readerUrl || undefined,
      };
    }).filter((b) => b.title).sort((a, b) => {
      // Keep the 1.xx (learning) ledger ahead of 2.xx (stories) when both carry a sequence.
      const na = Number.parseFloat(a.seq || '');
      const nb = Number.parseFloat(b.seq || '');
      if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
      return 0;
    });
    // Merge: sheet first (live), then local entries not present in sheet (by title)
    const seen = new Set(fromSheet.map((b) => b.title.toLowerCase().trim()));
    const merged = [...fromSheet, ...localBooks.filter((b) => !seen.has(b.title.toLowerCase().trim()))];
    return merged.length ? merged : BOOKS;
  }, [sheetRows, localBooks]);

  const visibleBooks = useMemo(() => (filter === 'all' ? books : books.filter((b) => b.category === filter)), [books, filter]);

  const selfDev = useMemo(() => books.filter((b) => b.category === 'self-development'), [books]);
  const comics = useMemo(() => books.filter((b) => b.category === 'comic-story'), [books]);
  const dual = filter === 'all' && selfDev.length > 0 && comics.length > 0;

  return (
    <section id="books" className="mx-auto max-w-7xl scroll-mt-28 overflow-x-clip px-4 py-20 sm:px-6 sm:py-28">
      <p className="mb-3 font-telemetry text-xs uppercase tracking-[0.35em]" style={{ color: 'var(--accent)' }}>05 — Reading Ledger</p>
      <div className="mb-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end sm:gap-8">
        <h2 className="font-display text-4xl leading-tight sm:text-5xl md:text-6xl">The Bookshelf.</h2>
        <p className="max-w-sm text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
          Auto-synced from the local reading ledger and Google Sheets. Tap a book to read details or open the reader.
        </p>
      </div>

      <div className="no-scrollbar mb-8 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:gap-3">
        {(['all', 'self-development', 'comic-story'] as const).map((k) => (
          <button key={k} type="button" onClick={() => setFilter(k)} className="shrink-0 rounded-full border px-3 py-1.5 font-telemetry text-[9px] uppercase tracking-[0.18em] transition-colors sm:px-4 sm:py-2 sm:text-[10px]" style={{ borderColor: filter === k ? 'var(--accent)' : 'var(--border)', color: filter === k ? 'var(--text)' : 'var(--muted)', background: filter === k ? 'var(--bg-elev)' : 'transparent' }}>
            {k === 'all' ? 'All' : k === 'self-development' ? 'Self-Development' : 'Comics & Storytelling'}
          </button>
        ))}
        <span className="ml-auto hidden shrink-0 font-telemetry text-[10px] uppercase tracking-[0.2em] sm:inline" style={{ color: 'var(--muted)' }}>{visibleBooks.length} books · drifting</span>
      </div>

      <div className="space-y-6">
        {dual ? (
          <>
            <BookMarquee books={selfDev} direction={1} onOpen={setActive} label="Self-development books carousel" />
            <BookMarquee books={comics} direction={-1} onOpen={setActive} label="Comics and storytelling books carousel" />
          </>
        ) : (
          <BookMarquee books={visibleBooks.length ? visibleBooks : books} direction={1} onOpen={setActive} label="Books carousel" />
        )}
      </div>

      <Modal open={!!active} onClose={() => setActive(null)} title={active?.title ?? 'Book'} wide>
        {active && (
          <div className="grid gap-8 md:grid-cols-[280px_minmax(0,1fr)] md:items-start">
            <div className="mx-auto w-full max-w-[300px] border p-3 md:mx-0" style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}>
              <div className="overflow-hidden" style={{ boxShadow: '0 20px 40px -24px rgba(0,0,0,0.85)' }}>
                <BookCover book={active} alt={`${active.title} by ${active.author} cover`} />
              </div>
            </div>
            <div>
              <p className="font-telemetry text-[10px] uppercase tracking-[0.28em]" style={{ color: 'var(--accent)' }}>
                {active.category === 'comic-story' ? 'Comic / Manga / Storytelling' : 'Self-Development'}
              </p>
              <h3 className="mt-3 font-display text-3xl leading-[0.95] sm:text-4xl md:text-5xl" style={{ color: 'var(--text)' }}>{active.title}</h3>
              <p className="mt-3 font-telemetry text-[11px] uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>{active.author} · {active.status}</p>
              <div className="mt-8 space-y-6">
                <div>
                  <p className="mb-2 font-telemetry text-[9px] uppercase tracking-[0.22em]" style={{ color: 'var(--accent)' }}>What it taught</p>
                  <p className="text-base leading-relaxed" style={{ color: 'var(--text)' }}>{active.taught || active.takeaway}</p>
                </div>
                <div>
                  <p className="mb-2 font-telemetry text-[9px] uppercase tracking-[0.22em]" style={{ color: 'var(--accent)' }}>Why it mattered</p>
                  <p className="text-base leading-relaxed" style={{ color: 'var(--muted)' }}>{active.significance || 'A reference point that shaped taste, systems, and execution.'}</p>
                </div>
                {active.readerUrl ? (
                  <div className="border-t pt-5" style={{ borderColor: 'var(--border)' }}>
                    <a href={active.readerUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border px-5 py-3 font-telemetry text-[10px] uppercase tracking-[0.2em]" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                      Open Reader / PDF
                    </a>
                    <div className="mt-4 overflow-hidden border" style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}>
                      <iframe title={`${active.title} reader`} src={active.readerUrl} className="h-[50vh] w-full" loading="lazy" />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
