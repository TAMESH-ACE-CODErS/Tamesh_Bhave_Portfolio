import { useEffect, useState } from 'react';
import { SHEETS_API_URL, SHEETS_WRITE_TOKEN } from '../data/portfolioData';
import type {
  BookRow,
  InquireRow,
  ProjectRow,
  QuoteRow,
  SanctuaryLogRow,
  SheetTab,
  SkillRow,
} from '../lib/types';

type Row = Record<string, unknown>;

/** Hydrated shape of the unified `Tamesh Portfolio` sheet. */
type SheetData = {
  Inquire: InquireRow[];
  Quotes: QuoteRow[];
  Books: BookRow[];
  Hobbies_Interests: SanctuaryLogRow[];
  Tech_Skills: SkillRow[];
  Non_Tech_Skills: SkillRow[];
  Past_Works: ProjectRow[];
};

const TABS: SheetTab[] = ['Inquire', 'Quotes', 'Books', 'Hobbies_Interests', 'Tech_Skills', 'Non_Tech_Skills', 'Past_Works'];
const CACHE_KEY = 'tamesh_sheets_db_v2';
const LEGACY_CACHE_KEYS = ['tamesh_sheets_db_v1'];
const SESSION_KEY = 'tamesh_sheets_session_ts';
const CACHE_TTL = 5 * 60 * 1000;
const POLL_MS = 60 * 1000;
const API_URL_KEY = 'tamesh_sheets_api_url';
const TOKEN_KEY = 'tamesh_sheets_write_token';

const EMPTY: SheetData = {
  Inquire: [],
  Quotes: [],
  Books: [],
  Hobbies_Interests: [],
  Tech_Skills: [],
  Non_Tech_Skills: [],
  Past_Works: [],
};

let memory: { at: number; data: SheetData; source: 'cache' | 'sheets' | 'fallback' } | null = null;
const listeners = new Set<() => void>();
let poller: number | null = null;
let inflight: Promise<void> | null = null;

function readLocalConfig() {
  if (typeof window === 'undefined') return { apiUrl: SHEETS_API_URL, token: SHEETS_WRITE_TOKEN };
  const apiUrl = (localStorage.getItem(API_URL_KEY) || SHEETS_API_URL || '').trim();
  const token = (localStorage.getItem(TOKEN_KEY) || SHEETS_WRITE_TOKEN || '').trim();
  return { apiUrl, token };
}

export function getSheetsConfig() { return readLocalConfig(); }
export function setSheetsConfig(next: { apiUrl?: string; token?: string }) {
  if (typeof window === 'undefined') return;
  if (typeof next.apiUrl === 'string') localStorage.setItem(API_URL_KEY, next.apiUrl.trim());
  if (typeof next.token === 'string') localStorage.setItem(TOKEN_KEY, next.token.trim());
}

function notify() { listeners.forEach((l) => l()); }

function readCache(): { at: number; data: SheetData } | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; data: SheetData };
    if (!parsed?.at || !parsed?.data) return null;
    // Older caches predate the Past_Works tab — fill it so readers never see undefined.
    parsed.data.Past_Works = parsed.data.Past_Works || [];
    return parsed;
  } catch { return null; }
}

function writeCache(data: SheetData) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
    LEGACY_CACHE_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch { /* storage unavailable */ }
}

function readSessionTs(): number {
  try { return Number(sessionStorage.getItem(SESSION_KEY) || 0) || 0; } catch { return 0; }
}

function writeSessionTs() {
  try { sessionStorage.setItem(SESSION_KEY, String(Date.now())); } catch { /* storage unavailable */ }
}

function normKey(key: string) {
  return key.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

function normalizeRow(row: Row): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) out[normKey(k)] = v;
  return out;
}

function asBool(v: unknown) {
  if (typeof v === 'boolean') return v;
  const s = String(v ?? '').trim().toLowerCase();
  return s === 'true' || s === 'yes' || s === '1' || s === 'approved';
}

function asText(v: unknown) { return String(v ?? '').trim(); }

/**
 * Single preflight-free GET to the deployed Apps Script Web App.
 * No custom headers on GET (that would trigger a CORS preflight), and the
 * redirect is followed because Apps Script answers with a 302 to
 * script.googleusercontent.com.
 */
async function fetchApiAll(apiUrl: string): Promise<Record<string, unknown> | null> {
  const clean = apiUrl.trim().replace(/\/+$/, '');
  if (!clean) return null;
  try {
    const url = `${clean}${clean.includes('?') ? '&' : '?'}tab=all`;
    const res = await fetch(url, { method: 'GET', redirect: 'follow', cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json() as Record<string, unknown>;
    // Accept either {ok,data:{...}} or a direct tab map.
    const data = (json?.data && typeof json.data === 'object') ? json.data : json;
    if (!data || typeof data !== 'object') return null;
    return data as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Guard for sheets whose generic `Quote` / `Author` columns were filled swapped. */
function looksLikeSingleWordName(value: string): boolean {
  const t = value.trim();
  return t.length > 0 && t.length <= 20 && /^[A-Za-z][A-Za-z.'-]*$/.test(t);
}

function wordCount(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function mapQuotes(rows: Row[]): QuoteRow[] {
  return rows.map((r, i) => {
    const n = normalizeRow(r);
    // normalizeRow lowercases every header, so lookup is case-insensitive:
    // Quote_Text -> quote_text, Author_Or_Visitor -> author_or_visitor.
    const explicitQuote = n.quote_text;
    const explicitAuthor = n.author_or_visitor;
    let quote = asText(explicitQuote ?? n.quote ?? n.text ?? n.message ?? n.content);
    let author = asText(explicitAuthor ?? n.author ?? n.visitor ?? n.name ?? n.by) || 'Anonymous';

    // Only second-guess generic headers. If the sheet names the columns
    // explicitly, trust them. Swapped rows look like quote="Pratham",
    // author="WORLD IS FLAT" -> single-word name vs multi-word quote.
    const hasExplicitHeaders = explicitQuote !== undefined || explicitAuthor !== undefined;
    if (!hasExplicitHeaders && looksLikeSingleWordName(quote) && wordCount(author) >= 3 && !looksLikeSingleWordName(author)) {
      [quote, author] = [author, quote];
    }

    return {
      id: asText(n.id || n.quote_id || `q-${i}`),
      author,
      quote,
      // Only an explicit TRUE/yes/1 counts as approved.
      approved: asBool(n.approved ?? n.status),
      featured: asBool(n.featured),
      createdAt: asText(n.created_at || n.date || n.timestamp) || undefined,
    };
  }).filter((q) => q.quote.length > 0);
}

function mapBooks(rows: Row[]): BookRow[] {
  return rows.map((r, i) => {
    const n = normalizeRow(r);
    return {
      id: asText(n.id || `b-${i}`),
      title: asText(n.title || n.book || n.name),
      author: asText(n.author || n.writer || 'Unknown'),
      category: asText(n.category || n.type || n.shelf),
      status: asText(n.status || n.reading_status),
      takeaway: asText(n.takeaway || n.lesson || n.notes),
      significance: asText(n.significance || n.why || n.impact),
      coverUrl: asText(n.cover_url || n.cover || n.image || n.image_url),
      readerUrl: asText(n.reader_content_or_pdf_url || n.reader_url || n.pdf_url || n.url || n.link),
      order: asText(n.order || n.no || n.number || n.index || n.seq || n.s_no),
    };
  }).filter((b) => b.title.length > 0);
}

function mapInterests(rows: Row[]): SanctuaryLogRow[] {
  return rows.map((r, i) => {
    const n = normalizeRow(r);
    return {
      id: asText(n.id || `s-${i}`),
      title: asText(n.title || n.name || n.item || n.interest || n.hobby),
      category: asText(n.category || n.type || n.section),
      description: asText(n.description || n.note || n.notes || n.details),
      url: asText(n.url || n.link || n.href),
      date: asText(n.date || n.created_at),
      image: asText(n.image || n.image_url || n.cover_url),
    };
  }).filter((x) => x.title.length > 0);
}

function mapSkills(rows: Row[]): SkillRow[] {
  return rows.map((r, i) => {
    const n = normalizeRow(r);
    return {
      id: asText(n.id || `sk-${i}`),
      name: asText(n.name || n.skill || n.title || n.tech || n.skill_name),
      level: asText(n.level || n.proficiency || n.rating),
      category: asText(n.category || n.group || n.type),
      description: asText(n.description || n.details || n.desc),
      usage: asText(n.usage || n.use_case || n.production_use_case),
      proof: asText(n.proof || n.applied_in || n.evidence),
      url: asText(n.url || n.link || n.official_url || n.href),
    };
  }).filter((s) => s.name.length > 0);
}

function mapProjects(rows: Row[]): ProjectRow[] {
  return rows.map((r, i) => {
    const n = normalizeRow(r);
    const rawTags = asText(n.tags || n.tech || n.stack);
    return {
      id: asText(n.id || `p-${i}`),
      name: asText(n.name || n.title || n.project),
      url: asText(n.url || n.link || n.href || n.website_url),
      tagline: asText(n.tagline || n.subtitle || n.category),
      description: asText(n.description || n.details || n.desc),
      accent: asText(n.accent || n.color),
      tags: rawTags ? rawTags.split(/[,;|]/).map((t) => t.trim()).filter(Boolean) : [],
    };
  }).filter((p) => p.name.length > 0 && p.url.length > 0);
}

function mapInquire(rows: Row[]): InquireRow[] {
  return rows.map((r, i) => {
    const n = normalizeRow(r);
    return {
      id: asText(n.id || `inq-${i}`),
      name: asText(n.name || n.full_name),
      phone: asText(n.phone || n.phone_number || n.mobile || n.contact),
      email: asText(n.email || n.email_address),
      socialLinks: asText(n.social_links || n.social_media || n.social_media_links || n.social || n.links),
      queries: asText(n.queries || n.queries_business || n.business || n.message || n.query || n.details),
      approachType: asText(n.approach_type || n.approachtype || n.purpose || n.approach),
      otherReason: asText(n.other_reason || n.otherreason || n.custom_reason || n.customreason),
      createdAt: asText(n.created_at || n.timestamp || n.date || n.time),
      status: asText(n.status),
    };
  }).filter((x) => x.name || x.phone || x.queries);
}

function coerceData(input: Partial<Record<SheetTab, Row[]>>): SheetData {
  return {
    Inquire: mapInquire(input.Inquire || []),
    Quotes: mapQuotes(input.Quotes || []),
    Books: mapBooks(input.Books || []),
    Hobbies_Interests: mapInterests(input.Hobbies_Interests || []),
    Tech_Skills: mapSkills(input.Tech_Skills || []),
    Non_Tech_Skills: mapSkills(input.Non_Tech_Skills || []),
    // Absent on the deployed Sheet until a Past_Works tab is added + Apps
    // Script redeployed — mapProjects([]) keeps the static PROJECTS rendering.
    Past_Works: mapProjects(input.Past_Works || []),
  };
}

async function fetchAll(): Promise<SheetData> {
  const { apiUrl } = readLocalConfig();
  const clean = apiUrl.trim();
  if (!clean) throw new Error('No Apps Script endpoint configured');
  const api = await fetchApiAll(clean);
  if (!api) throw new Error('Apps Script sync unavailable');

  const byNorm = new Map<string, unknown>();
  const byCompact = new Map<string, unknown>();
  const compact = (key: string) => normKey(key).replace(/_/g, '');
  for (const [key, value] of Object.entries(api)) {
    byNorm.set(normKey(key), value);
    byCompact.set(compact(key), value);
  }

  const base: Partial<Record<SheetTab, Row[]>> = {};
  let recognized = 0;
  for (const tab of TABS) {
    // Tolerate Tech_Skills / TechSkills / tech skills header spellings.
    const value = byNorm.get(normKey(tab)) ?? byCompact.get(compact(tab));
    if (Array.isArray(value)) {
      base[tab] = value as Row[];
      recognized += 1;
    }
  }
  // Keep the previous cache rather than blanking the site on an unexpected payload.
  if (recognized === 0) throw new Error('Apps Script response missing expected tabs');
  return coerceData(base);
}

/**
 * Stale-while-revalidate refresh.
 * - Never more than one network request at a time (module singleton).
 * - Respects the localStorage cache + sessionStorage timestamp TTL.
 */
async function refreshSheets(force = false): Promise<void> {
  if (inflight) return inflight;
  if (!force) {
    const lastKnown = Math.max(memory?.at ?? 0, readSessionTs());
    const fresh = Date.now() - lastKnown < CACHE_TTL;
    if (memory && memory.source !== 'fallback' && fresh) return;
  }
  inflight = (async () => {
    try {
      const data = await fetchAll();
      memory = { at: Date.now(), data, source: 'sheets' };
      writeCache(data);
      writeSessionTs();
    } catch {
      if (!memory) {
        const cached = readCache();
        memory = { at: cached?.at || Date.now(), data: cached?.data || EMPTY, source: cached ? 'cache' : 'fallback' };
      }
    } finally {
      inflight = null;
      notify();
    }
  })();
  return inflight;
}

/** Synchronously seed memory from localStorage so the first paint is 0ms. */
function ensureMemory(): void {
  if (memory) return;
  const cached = readCache();
  memory = cached
    ? { at: cached.at, data: cached.data, source: 'cache' }
    : { at: 0, data: EMPTY, source: 'fallback' };
}

function ensureBoot() {
  ensureMemory();
  if (typeof window !== 'undefined' && poller === null) {
    void refreshSheets(false);
    poller = window.setInterval(() => { void refreshSheets(false); }, POLL_MS);
  }
}

export function useSheetsDatabase() {
  // Runs during render: cached rows are available immediately (no skeleton flash).
  ensureMemory();
  const [, tick] = useState(0);
  useEffect(() => {
    ensureBoot();
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return {
    data: memory?.data || EMPTY,
    source: memory?.source || 'fallback',
    lastSyncAt: memory?.at || 0,
    refresh: refreshSheets,
  };
}

export async function postToSheets(action: string, payload: Record<string, unknown>): Promise<{ ok: boolean; error?: string }> {
  const { apiUrl, token } = readLocalConfig();
  const clean = apiUrl.trim();
  if (!clean) return { ok: false, error: 'Missing Apps Script Web App URL (VITE_SHEETS_API_URL).' };
  const body = JSON.stringify({ action, token, ...payload });
  try {
    const res = await fetch(clean, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
    if (res.ok) {
      // Best-effort parse: Apps Script answers {ok:true} / {ok:false,error}.
      try {
        const j = await res.json() as { ok?: boolean; error?: string };
        if (j && j.ok === false) return { ok: false, error: String(j.error || 'Request rejected') };
      } catch { /* opaque response body */ }
      void refreshSheets(true);
      return { ok: true };
    }
  } catch {
    // Opaque redirect/CORS answer: fall through to a no-cors retry.
  }
  try {
    await fetch(clean, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body });
    void refreshSheets(true);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Network error' };
  }
}

export function useSheetTab<T extends SheetTab>(tab: T) {
  const db = useSheetsDatabase();
  return { ...db, rows: db.data[tab] as SheetData[T] };
}

/**
 * Optimistically drop a quote from the cached sheet snapshot (UI + localStorage)
 * so a deleted/queued-delete row never flashes back from cache.
 */
export function removeCachedQuote(match: { id?: string; quote?: string }): void {
  if (typeof window === 'undefined') return;
  const id = (match.id || '').trim();
  const quote = (match.quote || '').trim();
  const drop = (q: QuoteRow) => (id !== '' && q.id === id) || (quote !== '' && q.quote.trim() === quote);

  if (memory) {
    memory = { ...memory, data: { ...memory.data, Quotes: memory.data.Quotes.filter((q) => !drop(q)) } };
  }

  const cached = readCache();
  if (cached) {
    try {
      const data = { ...cached.data, Quotes: (cached.data.Quotes || []).filter((q) => !drop(q)) };
      // Preserve the original timestamp so the TTL still drives the next fetch.
      localStorage.setItem(CACHE_KEY, JSON.stringify({ at: cached.at, data }));
    } catch { /* storage unavailable */ }
  }
  notify();
}

/** Purge cached sheet data + session timestamp so the next refresh re-hydrates from the endpoint. */
export function clearSheetsCache(): void {
  if (typeof window === 'undefined') return;
  try {
    [CACHE_KEY, ...LEGACY_CACHE_KEYS].forEach((key) => localStorage.removeItem(key));
    sessionStorage.removeItem(SESSION_KEY);
  } catch { /* storage unavailable */ }
  memory = null;
  notify();
}
