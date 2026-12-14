import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { Project } from '../../data/portfolioData';
import SiteFavicon, { hostnameOf } from './SiteFavicon';

export type PreviewAlign = 'left' | 'center' | 'right';

const VIRTUAL_W = 1280;
const VIRTUAL_H = 800;
const LOAD_TIMEOUT_MS = 3500;

/**
 * Lazy-mounted live UI preview for a past-works card.
 *
 * Rendered ONLY while its card is hovered/focused (the parent gates this
 * with AnimatePresence), so no hidden iframes exist on initial load and
 * 60fps / first paint stay untouched. A full 1280x800 desktop viewport is
 * scaled down into a crisp 16:10 frame via a measured ResizeObserver.
 *
 * Fallback layers (bottom -> top): accent tile -> hosted screenshot
 * (WordPress mShots) -> sandboxed iframe. Sites that block embedding
 * (`embedBlocked`, e.g. X-Frame-Options / Vercel Deployment Protection)
 * or where the iframe never loads degrade to the graceful tile/screenshot
 * card instead of a blank frame. The whole popover is pointer-events-none,
 * so it never traps the cursor or scroll.
 */
export default function LivePreview({
  project,
  align = 'center',
  placement = 'above',
}: {
  project: Project;
  align?: PreviewAlign;
  /** 'below' when the card is near the viewport top (avoids clipping). */
  placement?: 'above' | 'below';
}) {
  const reduce = useReducedMotion();
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [frameW, setFrameW] = useState(352);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [shotLoaded, setShotLoaded] = useState(false);
  const [shotFailed, setShotFailed] = useState(false);

  const host = hostnameOf(project.url);
  const embedBlocked = !!project.embedBlocked;
  const scale = frameW / VIRTUAL_W;
  const alignClass =
    align === 'left'
      ? 'left-0'
      : align === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => setFrameW(el.clientWidth || 352);
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);

  useEffect(() => {
    if (embedBlocked || iframeLoaded) return;
    const t = window.setTimeout(() => setTimedOut(true), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(t);
  }, [embedBlocked, iframeLoaded]);

  const showIframe = !embedBlocked && !timedOut;
  const shotSrc = `https://s.wordpress.com/mshots/v1/${encodeURIComponent(project.url)}?w=640`;
  const accentWash = project.accent.startsWith('#') ? `${project.accent}26` : 'transparent';

  return (
    <div
      aria-hidden="true"
      className={`site-preview-frame pointer-events-none absolute z-40 ${placement === 'below' ? 'top-full mt-3' : 'bottom-full mb-3'} ${alignClass}`}
    >
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.97 }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
        transition={{ duration: reduce ? 0.01 : 0.18, ease: 'easeOut' }}
        className="w-[352px] max-w-[calc(100vw-2rem)]"
      >
        <div
          ref={frameRef}
          className="relative aspect-[16/10] w-full overflow-hidden rounded-md border shadow-xl"
          style={{ background: 'var(--card)', borderColor: 'var(--accent)', boxShadow: 'var(--shadow)' }}
        >
          {/* Layer 1 — always-available fallback tile */}
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center"
            style={{ background: `linear-gradient(150deg, var(--surface) 0%, var(--card) 60%, ${accentWash} 100%)` }}
          >
            <SiteFavicon url={project.url} name={project.name} size={36} />
            <p className="font-display text-base leading-tight" style={{ color: 'var(--text)' }}>
              {project.name}
            </p>
            <p className="text-[11px] leading-snug" style={{ color: 'var(--muted)' }}>
              {project.tagline}
            </p>
          </div>

          {/* Layer 2 — hosted screenshot under the iframe / while it loads */}
          {!embedBlocked && !shotFailed && (
            <img
              src={shotSrc}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              onLoad={() => setShotLoaded(true)}
              onError={() => setShotFailed(true)}
              className="absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-200"
              style={{ opacity: shotLoaded && !iframeLoaded ? 1 : 0 }}
            />
          )}

          {/* Loading shimmer until screenshot or iframe lands */}
          {!iframeLoaded && !shotLoaded && !timedOut && (
            <div className="absolute inset-0 animate-pulse" style={{ background: 'var(--surface)' }} />
          )}

          {/* Layer 3 — scaled live viewport (mounted only on hover/focus) */}
          {showIframe && (
            <div
              className="absolute left-0 top-0 origin-top-left"
              style={{
                width: VIRTUAL_W,
                height: VIRTUAL_H,
                transform: `scale(${scale})`,
              }}
            >
              <iframe
                title={`${project.name} live preview`}
                src={project.url}
                width={VIRTUAL_W}
                height={VIRTUAL_H}
                loading="eager"
                sandbox="allow-scripts allow-same-origin"
                referrerPolicy="no-referrer"
                onLoad={() => setIframeLoaded(true)}
                className="pointer-events-none border-0 bg-white transition-opacity duration-200"
                style={{ opacity: iframeLoaded ? 1 : 0 }}
              />
            </div>
          )}

          {/* Browser-chrome bar */}
          <div
            className="absolute inset-x-0 top-0 flex h-7 items-center gap-1.5 border-b px-3"
            style={{ background: 'var(--bg-elev)', borderColor: 'var(--border)' }}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: project.accent }} />
            <span className="h-2 w-2 rounded-full" style={{ background: 'var(--border)' }} />
            <span className="h-2 w-2 rounded-full" style={{ background: 'var(--border)' }} />
            <span className="ml-2 truncate text-[10px] tracking-wide" style={{ color: 'var(--muted)' }}>
              {host}
            </span>
          </div>

          {/* Blocked / timed-out notice */}
          {(embedBlocked || timedOut) && !iframeLoaded && (
            <span
              className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3 py-2 text-[10px] uppercase tracking-[0.14em]"
              style={{ background: 'var(--nav-bg)', color: 'var(--accent)' }}
            >
              <span>{embedBlocked ? 'Preview unavailable' : 'Preview blocked · showing saved view'}</span>
              <span>Visit live site ↗</span>
            </span>
          )}
        </div>
      </motion.div>
    </div>
  );
}
