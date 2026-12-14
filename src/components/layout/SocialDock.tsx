import { SOCIALS } from '../../data/readmeSocials';
import { SocialMark } from '../ui/MarkRegistry';

/**
 * Bottom-centre social dock: every platform, one recurring shine wave.
 * Fixed to the viewport so it travels with the reader; the wave sweeps the
 * whole bar on a loop and each mark lifts on hover/focus.
 */
export default function SocialDock() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-[56] flex justify-center px-3 sm:bottom-4">
      <nav
        className="social-dock pointer-events-auto relative flex max-w-[min(96vw,920px)] flex-wrap items-center justify-center gap-1 overflow-hidden border px-3 py-2"
        aria-label="Social and coding platforms"
      >
        <span aria-hidden className="social-dock-shine" />
        {SOCIALS.map((social) => (
          <a
            key={social.id}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${social.name} — ${social.handle}`}
            title={`${social.name} · ${social.handle}`}
            className="relative z-10 grid h-6 w-6 shrink-0 place-items-center border border-transparent transition-all duration-200 hover:-translate-y-1 hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] hover:scale-110 focus-visible:border-[var(--accent)] focus-visible:bg-[var(--accent-soft)] focus-visible:outline-none sm:h-8 sm:w-8"
          >
            <SocialMark id={social.id} size={15} />
          </a>
        ))}
      </nav>
    </div>
  );
}
