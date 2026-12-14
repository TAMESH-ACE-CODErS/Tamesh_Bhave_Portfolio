import { CONTACT } from '../../data/portfolioData';
import MagneticCta from '../../components/ui/MagneticCta';

/**
 * Compact home-page contact surface.
 * The bulky inline form now lives on the dedicated /inquire page; here we
 * keep only a magnetic, flow-animated CTA plus direct lines.
 */
export default function ContactDesk({ onInquire }: { onInquire?: () => void }) {
  return (
    <section id="contact" className="mx-auto max-w-7xl scroll-mt-28 px-6 py-20 sm:py-24">
      <div className="border-t pt-10" style={{ borderColor: 'var(--border)' }}>
        <p className="mb-3 font-telemetry text-xs uppercase tracking-[0.35em]" style={{ color: 'var(--accent)' }}>
          04 - Inquire & Connect
        </p>

        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-4xl leading-[0.95] sm:text-5xl">Let&rsquo;s Architect Something.</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              One conversation can turn an idea into a shipped system. Open the inquiry desk for project scope,
              collaboration, or a fast hello.
            </p>
          </div>
          <MagneticCta onClick={() => onInquire?.()} />
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t pt-6 font-telemetry text-[9px] uppercase tracking-[0.18em] sm:text-[10px]" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
          <a href={`mailto:${CONTACT.email}`} className="transition-colors hover:text-[var(--accent)]" style={{ color: 'var(--muted)' }}>{CONTACT.email}</a>
          <span aria-hidden>·</span>
          <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-[var(--accent)]" style={{ color: 'var(--muted)' }}>WhatsApp {CONTACT.whatsappDisplay}</a>
          <span aria-hidden>·</span>
          <span>Response within 24h</span>
        </div>
      </div>
    </section>
  );
}
