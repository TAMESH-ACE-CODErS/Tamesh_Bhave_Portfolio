import { CONTACT, SOCIALS } from '../../data/portfolioData';
import { SocialMark } from '../ui/MarkRegistry';

const SECTIONS = [
  { href: '#hero', label: 'Apex' },
  { href: '#work', label: 'Work' },
  { href: '#credentials', label: 'Credentials' },
  { href: '#mindset', label: 'Skills & Books' },
  { href: '#contact', label: 'Connect' },
];

export function Footer() {
  return (
    <footer className="border-t" style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}>
      <div className="mx-auto max-w-7xl px-6 pt-16 pb-28">
        <div className="flex flex-wrap items-start justify-between gap-10">
          <div className="min-w-0 max-w-xl">
            <p className="font-display text-3xl" style={{ color: 'var(--accent)' }}>
              “The best way to predict the future is to architect it.”
            </p>
            <p className="mt-6 text-xs uppercase tracking-[0.25em]" style={{ color: 'var(--muted)' }}>
              Designed & built by Tamesh Bhave
            </p>
            <p className="mt-2 font-telemetry text-[10px] uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
              Best-in-Class Craft • Relentless Execution • High-Velocity Delivery
            </p>
          </div>

          <nav aria-label="Footer sections" className="flex flex-wrap gap-2">
            {SECTIONS.map((section) => (
              <a
                key={section.href}
                href={section.href}
                className="border px-3 py-1.5 font-telemetry text-[10px] uppercase tracking-[0.18em] transition-colors hover:border-[var(--accent)]"
                style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}
              >
                {section.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-2" aria-label="Social platforms">
          {SOCIALS.map((social) => (
            <a
              key={social.id}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${social.name} — ${social.handle}`}
              title={`${social.name} · ${social.handle}`}
              className="inline-flex items-center gap-2 border px-3 py-2 text-xs transition-colors hover:border-[var(--accent)]"
              style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}
            >
              <SocialMark id={social.id} size={17} />
              <span className="hidden sm:inline">{social.name}</span>
            </a>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t pt-6 text-xs" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
          <a href={`mailto:${CONTACT.email}`} style={{ color: 'var(--muted)' }}>{CONTACT.email}</a>
          <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--muted)' }}>WhatsApp {CONTACT.whatsappDisplay}</a>
          <span className="font-telemetry text-[10px] uppercase tracking-[0.2em]">© 2026 Tamesh Bhave</span>
        </div>
      </div>
    </footer>
  );
}
