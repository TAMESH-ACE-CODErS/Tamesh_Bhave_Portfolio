// Hero portrait manifest - deterministic pipeline for src/images.
// Loads portraits from /src/images and /public/images/portraits via Vite.
// NOTE: avoid block comments containing glob stars to prevent esbuild comment termination.

const modules = {
  ...import.meta.glob('/src/images/*.{png,jpg,jpeg,webp,avif}', { eager: true, query: '?url', import: 'default' }),
  ...import.meta.glob('/public/images/portraits/*.{png,jpg,jpeg,webp,avif}', { eager: true, query: '?url', import: 'default' }),
} as Record<string, string>;

function fileName(path: string): string {
  return (path.split('/').pop() ?? path).toLowerCase().replace(/\s+/g, ' ').trim();
}

function toUrl(path: string, url: string): string {
  const name = path.split('/').pop();
  if (path.startsWith('/public/images/portraits/') && name) return `/images/portraits/${name}`;
  return url;
}

const entries = Object.entries(modules)
  .map(([path, url]) => ({ path, url: toUrl(path, url), name: fileName(path) }))
  .filter((e) => typeof e.url === 'string' && e.url.length > 0);

function pick(...needles: string[]): string {
  for (const needle of needles) {
    const n = needle.toLowerCase();
    const found = entries.find((e) => e.name === n) ?? entries.find((e) => e.name.includes(n));
    if (found) return found.url;
  }
  return '';
}

function pickMany(...needles: string[]): string[] {
  const out: string[] = [];
  for (const needle of needles) {
    const n = needle.toLowerCase();
    const found = entries.filter((e) => e.name === n || e.name.includes(n));
    for (const f of found) if (!out.includes(f.url)) out.push(f.url);
  }
  return out;
}

// Deterministic hero assets (new pipeline). Gemini image is optional/support only.
const HERO_BACKGROUND = pick('use this as background.jpg', 'use this as background');
const HERO_BEFORE = pick('before flip.jpg', 'before flip');
const HERO_AFTER = pick('after flip.png', 'after flip');
const HERO_GEMINI = pick('gemini_generated_image_lz1joulz1joulz1j.png (1).png', 'gemini_generated_image');

export const HERO_PORTRAIT = {
  background: HERO_BACKGROUND,
  before: HERO_BEFORE,
  after: HERO_AFTER,
  gemini: HERO_GEMINI,
  // optional extras (not used in primary flip pair)
  extras: pickMany('gemini_generated_image').filter((u) => u && u !== HERO_AFTER && u !== HERO_BEFORE),
};
