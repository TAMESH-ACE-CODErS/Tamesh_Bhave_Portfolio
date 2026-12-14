import type { Book } from '../../data/portfolioData';

/**
 * Optional real book covers.
 *
 * Drop a cover into either location, named with the book slug:
 *
 *   src/images/books/deep-work.jpg          (bundled + hashed by Vite)
 *   public/images/books/deep-work.jpg       (served as-is)
 *
 * Extensions are tried in order. Files that do not exist are skipped by the
 * image element, and the typographic cover composition is used instead.
 */
const globbed = import.meta.glob('/src/images/books/*.{jpg,jpeg,png,webp,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const PUBLIC_BOOK_DIR = '/images/books';
const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'avif'];

function bundledCovers(slug: string): string[] {
  const prefix = `${slug}.`.toLowerCase();
  return Object.entries(globbed)
    .filter(([path]) => {
      const file = path.split('/').pop()?.toLowerCase() ?? '';
      return file.startsWith(prefix);
    })
    .map(([, src]) => src);
}

export function coverCandidates(book: Pick<Book, 'slug' | 'image'>): string[] {
  const slug = book.slug.trim().toLowerCase();
  const explicit = book.image ? [book.image] : [];
  const publicCovers = EXTENSIONS.map((ext) => `${PUBLIC_BOOK_DIR}/${slug}.${ext}`);
  return Array.from(new Set([...explicit, ...bundledCovers(slug), ...publicCovers]));
}
