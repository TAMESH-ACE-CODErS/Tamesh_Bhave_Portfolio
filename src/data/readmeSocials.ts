import type { Social } from '../data/portfolioData';
import { SOCIALS as DEFAULT_SOCIALS } from '../data/portfolioData';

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

const SOCIAL_RAW = pickReadmeText(/social|reach|contact|link/);

const CATEGORY_MAP: Record<string, Social['category']> = {
  github: 'Developer',
  leetcode: 'Learning',
  hackerrank: 'Learning',
  codechef: 'Learning',
  geeksforgeeks: 'Learning',
  stackoverflow: 'Developer',
  devto: 'Developer',
  hashnode: 'Developer',
  peerlist: 'Social',
  substack: 'Social',
  producthunt: 'Social',
  linkedin: 'Social',
  youtube: 'Social',
  instagram: 'Social',
};

const LABEL_MAP: Record<string, string> = {
  linkedin: 'LinkedIn',
  yt: 'YouTube',
  youtube: 'YouTube',
  peerlist: 'Peerlist',
  substack: 'Substack',
  'dev.to': 'Dev.to',
  devto: 'Dev.to',
  hashnode: 'Hashnode',
  stackoverflow: 'Stack Overflow',
  producthunt: 'Product Hunt',
  github: 'GitHub',
  instagram: 'Instagram',
  leetcode: 'LeetCode',
  hackerrank: 'HackerRank',
  codechef: 'CodeChef',
  geeks4geeks: 'GeeksforGeeks',
};

const ID_MAP: Record<string, string> = {
  yt: 'youtube',
  'dev.to': 'devto',
  geeks4geeks: 'geeksforgeeks',
};

function hostHandle(url: string): string {
  try {
    const u = new URL(url);
    const parts = u.pathname.split('/').filter(Boolean);
    const tail = parts[parts.length - 1] ?? u.hostname.replace(/^www\./, '');
    return tail.startsWith('@') ? tail : `@${tail}`;
  } catch {
    return url;
  }
}

function normalizeId(raw: string): string {
  const key = raw.trim().toLowerCase().replace(/[^a-z0-9.]+/g, '');
  return ID_MAP[key] ?? key.replace(/\./g, '');
}

function parseSocials(raw: string): Social[] {
  if (!raw.trim()) return DEFAULT_SOCIALS;
  const lines = raw.split(/\r?\n/);
  const seen = new Set<string>();
  const out: Social[] = [];

  for (const line of lines) {
    const m = line.match(/^\s*([^:]+?)\s*:\s*(https?:\/\/\S+)\s*$/i);
    if (!m) continue;
    const labelRaw = m[1].trim();
    const url = m[2].trim();
    const id = normalizeId(labelRaw);
    if (!id || seen.has(id)) continue;
    // Skip non-social project links that sneak into social.txt (keep socials/platforms)
    if (/website|portfolio|demo|client|contribution|cafe/i.test(labelRaw)) continue;
    seen.add(id);
    const name = LABEL_MAP[id] ?? LABEL_MAP[labelRaw.toLowerCase().trim()] ?? labelRaw.replace(/\b\w/g, (c) => c.toUpperCase());
    out.push({
      id,
      name,
      handle: hostHandle(url),
      url,
      category: CATEGORY_MAP[id] ?? 'Social',
      preview: `${name} profile — ${hostHandle(url)}`,
    });
  }

  return out.length > 0 ? out : DEFAULT_SOCIALS;
}

export const SOCIALS: Social[] = parseSocials(SOCIAL_RAW);


