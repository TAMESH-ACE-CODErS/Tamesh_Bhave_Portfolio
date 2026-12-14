import type { Book, BookCategory } from '../../data/portfolioData';

interface LedgerBook {
  /** Ledger sequence such as "1.4" or "2.1". */
  seq: string;
  category: BookCategory;
  title: string;
  author: string;
  taught: string;
  significance: string;
}

const LINE_RE = /^([12])\.(\d+)\s*>\s*(.*)$/;

const TAUGHT: Record<string, string> = {
  'Deep Work': 'Focused blocks beat fragmented effort for deep engineering.',
  'Atomic Habits': 'Small repeatable systems compound into identity-level change.',
  'The Design of Everyday Things': 'Clarity of affordance is the core of good product design.',
  'Meditations': 'Practiced stoicism for resilience under delivery pressure.',
  'The Alchemist': 'Personal legend work - listening before building.',
};

const SIGNIFICANCE: Record<string, string> = {
  'Deep Work': 'Protected deep work became the engine behind the delivery bar.',
  'Atomic Habits': 'Identity-level habits shifted how Tamesh trains craft.',
  'The Design of Everyday Things': 'Affordance thinking raised craft bar for client builds.',
  'Meditations': 'Stoic practice held focus together during high-velocity delivery.',
  'The Alchemist': 'Personal legend framing kept the work meaningful.',
};

const DEFAULT_TAUGHT = 'A disciplined read that sharpened a real engineering or craft habit.';
const DEFAULT_SIG = 'Personal significance tracked through the reading ledger.';

function splitTitleAuthor(body: string): { title: string; author: string } {
  let text = body.replace(/^[-*]\s*/, '').trim();

  // "Title - Author" (last spaced dash wins so subtitles stay in the title).
  const dash = text.lastIndexOf(' - ');
  if (dash > 0) {
    return { title: text.slice(0, dash).trim(), author: text.slice(dash + 3).trim() };
  }

  // "Title by Author" / "Title By Author".
  const by = text.toLowerCase().lastIndexOf(' by ');
  if (by > 0) {
    return { title: text.slice(0, by).trim(), author: text.slice(by + 4).trim() };
  }

  // "Title : Author" (only when the colon has spaces around it).
  const colon = text.lastIndexOf(' : ');
  if (colon > 0) {
    return { title: text.slice(0, colon).trim(), author: text.slice(colon + 3).trim() };
  }

  // Clean trailing separators left by empty entries like "Nancy Drew series -".
  text = text.replace(/[\s\-–:]+$/, '').trim();
  return { title: text, author: '' };
}

export function parseBooksLedger(text: string): LedgerBook[] {
  const entries: LedgerBook[] = [];
  const seen = new Set<string>();
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = (lines[i] ?? '').trim();
    const m = line.match(LINE_RE);
    if (!m) continue;
    const seq = `${m[1]}.${m[2]}`;
    const category: BookCategory = m[1] === '1' ? 'self-development' : 'comic-story';
    const body = (m[3] ?? '').trim();
    if (!body) continue;

    let { title, author } = splitTitleAuthor(body);
    author = author.replace(/^book by\s+/i, '').trim();

    // Author may be on the following line: "Book by Tom Venuto".
    if (!author) {
      const next = (lines[i + 1] ?? '').trim();
      if (next && !LINE_RE.test(next) && /^book by\s+/i.test(next)) {
        author = next.replace(/^book by\s+/i, '').trim();
        i += 1;
      }
    }

    if (!title) continue;
    const key = title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    if (!author) author = category === 'comic-story' ? 'Series / Magazine' : 'Unknown';

    entries.push({
      seq,
      category,
      title,
      author,
      taught: TAUGHT[title] ?? DEFAULT_TAUGHT,
      significance: SIGNIFICANCE[title] ?? DEFAULT_SIG,
    });
  }
  return entries;
}

export function ledgerToBooks(entries: LedgerBook[]): Book[] {
  return entries.map((entry) => {
    const slug = entry.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const accent = entry.category === 'comic-story' ? '#0d9488' : '#0f766e';
    return {
      seq: entry.seq,
      id: `ledger-${slug}`,
      title: entry.title,
      author: entry.author,
      slug,
      cover: (entry.title.trim()[0] ?? 'B').toUpperCase(),
      gradient:
        entry.category === 'comic-story'
          ? 'linear-gradient(160deg,#0f766e 0%,#2dd4bf 55%,#0b2523 100%)'
          : 'linear-gradient(160deg,#0b2523 0%,#115e59 55%,#0f766e 100%)',
      takeaway: entry.taught,
      status: 'Completed' as const,
      accent,
      category: entry.category,
      taught: entry.taught,
      significance: entry.significance,
    };
  });
}
