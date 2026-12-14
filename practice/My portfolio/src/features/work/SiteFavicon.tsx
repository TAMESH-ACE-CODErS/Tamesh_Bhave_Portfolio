import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** Hostname for a project URL, tolerating malformed input. */
export function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  }
}

/**
 * Favicon badge for a past-works site. Resolution chain (each `onError`
 * advances to the next stage, same pattern as SmartImage/Bookshelf):
 * Google S2 favicon service -> the site's own /favicon.ico -> a letter
 * tile, so a broken-image glyph never appears.
 *
 * Animation is variant-driven: the parent card sets `whileHover="hover"`
 * and this badge springs (tilt + scale pulse) on hover/focus-within,
 * returning smoothly on leave. The accent ring/glow uses the theme
 * tokens (--accent / --accent-soft), so it follows Dark and Light alike.
 */
export default function SiteFavicon({
  url,
  name,
  size = 28,
}: {
  url: string;
  name: string;
  size?: number;
}) {
  const reduce = useReducedMotion();
  const host = hostnameOf(url);
  const candidates = [
    `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`,
    `https://${host}/favicon.ico`,
  ];
  const [stage, setStage] = useState(0);
  const failed = stage >= candidates.length;
  const letter = (name.trim().charAt(0) || '?').toUpperCase();

  return (
    <motion.span
      aria-hidden="true"
      className="site-favicon-badge inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border transition-[box-shadow,border-color] duration-200 group-hover:border-[var(--accent)] group-hover:shadow-[0_0_0_3px_var(--accent-soft),0_0_14px_var(--accent-soft)]"
      style={{
        width: size,
        height: size,
        borderColor: 'var(--border)',
        background: 'var(--surface)',
      }}
      variants={{
        rest: { scale: 1, rotate: 0 },
        hover: reduce ? { scale: 1, rotate: 0 } : { scale: 1.18, rotate: -6 },
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 18, mass: 0.6 }}
    >
      {failed ? (
        <span
          className="font-display leading-none"
          style={{ color: 'var(--accent)', fontSize: Math.max(11, Math.round(size * 0.45)) }}
        >
          {letter}
        </span>
      ) : (
        <img
          key={candidates[stage]}
          src={candidates[stage]}
          alt=""
          width={16}
          height={16}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none"
          style={{ width: 16, height: 16 }}
          onError={() => setStage((s) => s + 1)}
        />
      )}
    </motion.span>
  );
}
