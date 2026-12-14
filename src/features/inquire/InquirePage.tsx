import { useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CONTACT } from '../../data/portfolioData';
import { SOCIALS } from '../../data/readmeSocials';
import ConnectionsFunnel from '../social/ConnectionsFunnel';
import { postToSheets } from '../../hooks/useSheetsDatabase';
import { readJSON, STORAGE_KEYS, writeJSON } from '../../lib/storage';

type Tab = 'inquire' | 'connections';
type Status = 'idle' | 'sending' | 'sent' | 'error';

const EMPTY_FORM = { name: '', phone: '', email: '', socialLinks: '', queries: '', approachType: '', customReason: '' };

const APPROACH_OPTIONS = [
  'Custom Software / AI / 3D Solution',
  'Freelancing / Website & Automation Build',
  'Business / Client Partnership',
  'Startup Venture / Collaboration (Co-building with Pratham)',
  'Full-Time Role / Engineering Job',
  'Internship Opportunity',
  'Other',
] as const;

function RequiredMark() {
  return <span className="text-red-500" aria-hidden>*</span>;
}

function FieldLabel({ children, required }: { children: ReactNode; required?: boolean }) {
  return (
    <span className="mb-2 flex items-center gap-1 font-telemetry text-[9px] uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
      {children} {required && <RequiredMark />}
    </span>
  );
}

export default function InquirePage({ onBack }: { onBack?: () => void }) {
  const [tab, setTab] = useState<Tab>('inquire');
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  const update = (key: keyof typeof EMPTY_FORM) => (e: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) {
      setError('Name and phone number are mandatory.');
      setStatus('error');
      return;
    }
    if (form.approachType === 'Other' && !form.customReason.trim()) {
      setError('Please specify why you are reaching out.');
      setStatus('error');
      return;
    }
    setStatus('sending');
    setError('');
    const inquiry = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      socialLinks: form.socialLinks.trim(),
      queries: form.queries.trim(),
      approachType: form.approachType,
      customReason: form.approachType === 'Other' ? form.customReason.trim() : '',
      createdAt: new Date().toISOString(),
    };
    const res = await postToSheets('inquire', inquiry);
    if (res.ok) {
      const stored = readJSON<Array<typeof inquiry>>(STORAGE_KEYS.inquiries, []);
      writeJSON(STORAGE_KEYS.inquiries, [inquiry, ...stored].slice(0, 50));
      setStatus('sent');
      setForm(EMPTY_FORM);
    } else {
      setStatus('error');
      setError(res.error || 'Could not reach the sheet. Please try again or email directly.');
    }
  };

  const tabButton = (id: Tab, label: string) => (
    <button
      key={id}
      type="button"
      role="tab"
      aria-selected={tab === id}
      aria-controls={`panel-${id}`}
      onClick={() => setTab(id)}
      className="relative rounded-full border px-4 py-2 font-telemetry text-[9px] uppercase tracking-[0.16em] transition-colors sm:text-[10px] sm:tracking-[0.18em]"
      style={{
        borderColor: tab === id ? 'var(--accent)' : 'var(--border)',
        color: tab === id ? 'var(--text)' : 'var(--muted)',
        background: tab === id ? 'var(--accent-soft)' : 'transparent',
      }}
    >
      {label}
    </button>
  );

  return (
    <section id="inquire" className="relative mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-full border px-4 py-2 font-telemetry text-[10px] uppercase tracking-[0.2em] transition-colors hover:border-[var(--accent)]"
          style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}
        >
          <span aria-hidden style={{ color: 'var(--accent)' }}>←</span>
          Back to Portfolio
        </button>
        <p className="font-telemetry text-[9px] uppercase tracking-[0.24em]" style={{ color: 'var(--muted)' }}>Public route • /inquire</p>
      </div>

      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 font-telemetry text-xs uppercase tracking-[0.35em]" style={{ color: 'var(--accent)' }}>06 - Inquire & Connect</p>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">Open a Channel.</h1>
        </div>
        <p className="max-w-sm text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
          Send a business query or reach Tamesh directly. Inquiries land in the <code>Tamesh Portfolio</code> sheet with an instant email alert.
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Inquire sections">
        {tabButton('inquire', 'Inquire')}
        {tabButton('connections', 'Connections & Networking')}
      </div>

      {tab === 'inquire' ? (
        <div id="panel-inquire" role="tabpanel" aria-labelledby="tab-inquire" className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <form onSubmit={submit} className="border-t pt-6" style={{ borderColor: 'var(--border)' }} noValidate>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <p className="font-telemetry text-[10px] uppercase tracking-[0.24em]" style={{ color: 'var(--accent)' }}>Inquiry Form</p>
              <p className="font-telemetry text-[9px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>
                <span className="text-red-500">*</span> Mandatory fields
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <FieldLabel required>Name</FieldLabel>
                <input required value={form.name} onChange={update('name')} autoComplete="name" className="w-full rounded-xl border px-4 py-3 text-sm" style={{ background: 'var(--bg-elev)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              </label>

              <label className="block">
                <FieldLabel required>Phone Number</FieldLabel>
                <input required type="tel" inputMode="tel" value={form.phone} onChange={update('phone')} autoComplete="tel" className="w-full rounded-xl border px-4 py-3 text-sm" style={{ background: 'var(--bg-elev)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              </label>

              <label className="block sm:col-span-2">
                <FieldLabel>Purpose / Approach</FieldLabel>
                <select value={form.approachType} onChange={update('approachType')} className="w-full rounded-xl border px-4 py-3 text-sm" style={{ background: 'var(--bg-elev)', borderColor: 'var(--border)', color: 'var(--text)' }}>
                  <option value="">Select purpose / approach</option>
                  {APPROACH_OPTIONS.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>

              <AnimatePresence initial={false}>
                {form.approachType === 'Other' && (
                  <motion.div
                    key="other-reason"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden sm:col-span-2"
                  >
                    <label className="block pt-1">
                      <FieldLabel required>Specify why you are reaching out</FieldLabel>
                      <textarea rows={3} value={form.customReason} onChange={update('customReason')} placeholder="A short reason helps route your inquiry" className="w-full rounded-xl border px-4 py-3 text-sm" style={{ background: 'var(--bg-elev)', borderColor: 'var(--border)', color: 'var(--text)' }} />
                    </label>
                  </motion.div>
                )}
              </AnimatePresence>

              <label className="block sm:col-span-2">
                <FieldLabel>Email</FieldLabel>
                <input type="email" value={form.email} onChange={update('email')} autoComplete="email" className="w-full rounded-xl border px-4 py-3 text-sm" style={{ background: 'var(--bg-elev)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              </label>

              <label className="block sm:col-span-2">
                <FieldLabel>Social Media / Links</FieldLabel>
                <input value={form.socialLinks} onChange={update('socialLinks')} placeholder="LinkedIn, X, Instagram, GitHub or website URL" className="w-full rounded-xl border px-4 py-3 text-sm" style={{ background: 'var(--bg-elev)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              </label>

              <label className="block sm:col-span-2">
                <FieldLabel>Queries / Business</FieldLabel>
                <textarea rows={5} value={form.queries} onChange={update('queries')} placeholder="Project scope, collaboration, or inquiry details" className="w-full rounded-xl border px-4 py-3 text-sm" style={{ background: 'var(--bg-elev)', borderColor: 'var(--border)', color: 'var(--text)' }} />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <motion.button
                type="submit"
                disabled={status === 'sending'}
                whileTap={{ scale: 0.96 }}
                className="rounded-full px-6 py-3 font-telemetry text-[10px] uppercase tracking-[0.2em]"
                style={{ background: 'var(--accent)', color: 'var(--bg)', opacity: status === 'sending' ? 0.6 : 1 }}
              >
                {status === 'sending' ? 'Transmitting…' : 'Send Inquiry'}
              </motion.button>
              {status === 'sent' && (
                <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-sm" style={{ color: 'var(--accent)' }}>
                  Inquiry received — logged to the sheet with an email alert.
                </motion.p>
              )}
              {status === 'error' && error && <p className="text-sm text-red-500">{error}</p>}
            </div>
          </form>

          <aside className="border-t pt-6" style={{ borderColor: 'var(--border)' }}>
            <p className="font-telemetry text-[10px] uppercase tracking-[0.24em]" style={{ color: 'var(--accent)' }}>Direct Lines</p>
            <div className="mt-4 space-y-3">
              <a href={`mailto:${CONTACT.email}`} className="block text-sm transition-colors hover:text-[var(--accent)]" style={{ color: 'var(--text)' }}>{CONTACT.email}</a>
              <a href={`mailto:${CONTACT.emailSecondary}`} className="block text-sm transition-colors hover:text-[var(--accent)]" style={{ color: 'var(--muted)' }}>{CONTACT.emailSecondary}</a>
              <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full px-5 py-3 font-telemetry text-[10px] uppercase tracking-[0.2em]" style={{ background: 'var(--accent)', color: 'var(--bg)' }}>
                WhatsApp {CONTACT.whatsappDisplay}
              </a>
            </div>
            <p className="mt-6 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              Prefer a direct channel? Email or WhatsApp works too. The form is best for project scope and business inquiries.
            </p>
          </aside>
        </div>
      ) : (
        <div id="panel-connections" role="tabpanel" aria-labelledby="tab-connections" className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
          <div>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-t pt-6" style={{ borderColor: 'var(--border)' }}>
              <p className="font-telemetry text-[10px] uppercase tracking-[0.24em]" style={{ color: 'var(--accent)' }}>Index of Platforms</p>
              <p className="font-telemetry text-[9px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>{SOCIALS.length} channels</p>
            </div>
            <ConnectionsFunnel />
          </div>

          <aside className="border-t pt-6" style={{ borderColor: 'var(--border)' }}>
            <p className="font-telemetry text-[10px] uppercase tracking-[0.24em]" style={{ color: 'var(--accent)' }}>Networking Direct</p>
            <div className="mt-4 space-y-3">
              <a href={`mailto:${CONTACT.email}`} className="block text-sm transition-colors hover:text-[var(--accent)]" style={{ color: 'var(--text)' }}>{CONTACT.email}</a>
              <a href={CONTACT.whatsappUrl} target="_blank" rel="noopener noreferrer" className="block text-sm transition-colors hover:text-[var(--accent)]" style={{ color: 'var(--muted)' }}>WhatsApp {CONTACT.whatsappDisplay}</a>
            </div>
            <p className="mt-6 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              For collaborations, client work, or a fast hello, pick any channel. Links open in a new tab.
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
