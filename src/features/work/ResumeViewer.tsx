import { useState } from 'react';
import Modal from '../../components/ui/Modal';
import { RESUME_IMAGE_PUBLIC_PATH, RESUME_PUBLIC_PATH } from '../../data/portfolioData';

type ResumeTab = 'pdf' | 'image';

export default function ResumeViewer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<ResumeTab>('pdf');
  const [pdfError, setPdfError] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <Modal open={open} onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="font-display text-2xl">Resume — Tamesh Bhave</h3>
          <p className="mt-1 font-telemetry text-[9px] uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
            Live view · PDF download keeps embedded links
          </p>
        </div>
        <button type="button" onClick={onClose} className="text-xs uppercase tracking-[0.2em]">Close</button>
      </div>

      <div className="mb-4 flex gap-1 rounded-full border p-1" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }} role="tablist" aria-label="Resume format">
        {(['pdf', 'image'] as const).map((value) => {
          const active = tab === value;
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(value)}
              className="flex-1 rounded-full px-3 py-1.5 font-telemetry text-[10px] uppercase tracking-[0.18em]"
              style={{ background: active ? 'var(--accent-soft)' : 'transparent', color: active ? 'var(--text)' : 'var(--muted)', border: active ? '1px solid var(--accent)' : '1px solid transparent' }}
            >
              {value === 'pdf' ? 'PDF document' : 'Image view'}
            </button>
          );
        })}
      </div>

      {tab === 'pdf' ? (
        pdfError ? (
          <div className="border p-6 text-center" style={{ borderColor: 'var(--border)' }}>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>The inline PDF viewer is blocked in this browser. Use Download PDF or Open in new tab below.</p>
          </div>
        ) : (
          <iframe
            src={`${RESUME_PUBLIC_PATH}#view=FitH`}
            title="Tamesh Bhave resume PDF — live view with embedded links"
            className="w-full h-[68vh] rounded-xl border"
            style={{ background: '#fff', borderColor: 'var(--border)' }}
            onError={() => setPdfError(true)}
          />
        )
      ) : imgError ? (
        <div className="border p-6 text-center" style={{ borderColor: 'var(--border)' }}>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>Resume image is not deployed yet at <code>{RESUME_IMAGE_PUBLIC_PATH}</code>.</p>
        </div>
      ) : (
        <div className="max-h-[68vh] overflow-y-auto rounded-xl border" style={{ borderColor: 'var(--border)', background: '#fff' }}>
          <img
            src={RESUME_IMAGE_PUBLIC_PATH}
            alt="Tamesh Bhave resume"
            className="w-full"
            onError={() => setImgError(true)}
          />
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href={RESUME_PUBLIC_PATH}
          download="Tamesh-Bhave-Resume.pdf"
          type="application/pdf"
          className="inline-block rounded-full px-5 py-3 text-xs uppercase tracking-[0.2em] transition-transform hover:-translate-y-0.5 hover:opacity-90"
          style={{ background: 'var(--accent)', border: '1px solid var(--accent)', color: 'var(--bg)' }}
        >
          Download PDF
        </a>
        <a
          href={RESUME_PUBLIC_PATH}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block rounded-full border px-5 py-3 text-xs uppercase tracking-[0.2em] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
        >
          Open in new tab ↗
        </a>
        <a
          href={RESUME_IMAGE_PUBLIC_PATH}
          download="Tamesh-Bhave-Resume.jpg"
          className="inline-block rounded-full border px-5 py-3 text-xs uppercase tracking-[0.2em] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
        >
          Download image
        </a>
      </div>
    </Modal>
  );
}
