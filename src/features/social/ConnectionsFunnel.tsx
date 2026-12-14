import { useState, type ReactNode } from 'react';
import { CONTACT, RESUME_IMAGE_PUBLIC_PATH, type Social } from '../../data/portfolioData';
import { SOCIALS } from '../../data/readmeSocials';
import { SocialMark } from '../../components/ui/MarkRegistry';
import ArrowUpRight from '../../components/ui/ArrowUpRight';
import ResumeViewer from '../work/ResumeViewer';

type Size = 'lg' | 'md' | 'sm';

interface BrickSpec {
  id: string;
  span: number;
}

interface Funnel {
  n: string;
  label: string;
  size: Size;
  rows: BrickSpec[][];
}

/**
 * Staggered 12-column brick rows. Spans sum to 12 per row and alternate
 * between rows so vertical seams never align (real masonry stagger).
 * Platform ids not listed here are appended as a final row so nothing disappears.
 */
const FUNNELS: Funnel[] = [
  {
    n: '01',
    label: 'Core Executive & Engineering',
    size: 'lg',
    rows: [
      [{ id: 'github', span: 3 }, { id: 'linkedin', span: 4 }, { id: 'peerlist', span: 5 }],
      [{ id: 'youtube', span: 4 }, { id: 'email', span: 5 }, { id: 'resume', span: 3 }],
    ],
  },
  {
    n: '02',
    label: 'Technical Writing, Launches & Algorithmic Proof',
    size: 'md',
    rows: [
      [{ id: 'producthunt', span: 5 }, { id: 'hashnode', span: 3 }, { id: 'substack', span: 4 }],
      [{ id: 'leetcode', span: 6 }, { id: 'devto', span: 6 }],
    ],
  },
  {
    n: '03',
    label: 'Competitive Archives & Social Presence',
    size: 'sm',
    rows: [
      [{ id: 'stackoverflow', span: 4 }, { id: 'hackerrank', span: 5 }, { id: 'codechef', span: 3 }],
      [{ id: 'geeksforgeeks', span: 7 }, { id: 'instagram', span: 5 }],
    ],
  },
];

/** Static class strings so Tailwind emits every span used above. */
const SPAN_CLASS: Record<number, string> = {
  3: 'sm:col-span-3',
  4: 'sm:col-span-4',
  5: 'sm:col-span-5',
  6: 'sm:col-span-6',
  7: 'sm:col-span-7',
};

const SIZE_STYLES: Record<Size, { cell: string; icon: number; badge: string; title: string; handle: string }> = {
  lg: { cell: 'min-h-[108px] gap-2 px-3 py-5', icon: 20, badge: 'h-11 w-11', title: 'text-sm sm:text-base', handle: 'text-[9px] sm:text-[10px]' },
  md: { cell: 'min-h-[92px] gap-1.5 px-3 py-4', icon: 16, badge: 'h-9 w-9', title: 'text-xs sm:text-sm', handle: 'text-[8px] sm:text-[9px]' },
  sm: { cell: 'min-h-[84px] gap-1.5 px-2.5 py-3.5', icon: 14, badge: 'h-8 w-8', title: 'text-[11px] sm:text-xs', handle: 'text-[8px]' },
};

const EMAIL_BRICK = { name: 'Email', handle: CONTACT.email };
const RESUME_BRICK = { name: 'Resume', handle: 'View Resume' };

function findSocials() {
  const byId = new Map(SOCIALS.map((s) => [s.id, s]));
  return byId;
}

function BrickBadge({ kind, social, size }: { kind: 'email' | 'resume' | 'social'; social?: Social; size: Size }) {
  const s = SIZE_STYLES[size];
  return (
    <span
      className={`grid ${s.badge} shrink-0 place-items-center rounded-full border transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110`}
      style={{ borderColor: 'var(--border)', background: 'var(--badge-bg)', color: 'var(--accent)' }}
    >
      {kind === 'social' && social && <SocialMark id={social.id} size={s.icon} />}
      {kind === 'email' && <span className="font-display text-base leading-none">@</span>}
      {kind === 'resume' && <span className="font-telemetry text-[8px] font-bold uppercase tracking-[0.08em]">PDF</span>}
    </span>
  );
}

function BrickShell({
  span,
  size,
  children,
  className = '',
}: {
  span: number;
  size: Size;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`brick-sweep group relative col-span-1 flex min-w-0 flex-col items-center justify-center border-0 text-center transition-colors hover:bg-[var(--surface)] ${SIZE_STYLES[size].cell} ${SPAN_CLASS[span] ?? ''} ${className}`}
      style={{ background: 'var(--bg)' }}
    >
      {children}
    </div>
  );
}

function SocialBrick({ social, span, size }: { social: Social; span: number; size: Size }) {
  const s = SIZE_STYLES[size];
  return (
    <BrickShell span={span} size={size}>
      <a
        href={social.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${social.name} — ${social.handle}`}
        className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 px-3 py-4 focus-visible:outline-none"
      >
        <BrickBadge kind="social" social={social} size={size} />
        <span className={`font-display font-semibold italic leading-tight ${s.title}`} style={{ color: 'var(--text)' }}>
          {social.name}
        </span>
        <span className={`max-w-full break-all font-telemetry tracking-[0.08em] ${s.handle}`} style={{ color: 'var(--muted)' }}>
          {social.handle}
        </span>
        <span className="absolute right-2 top-2 opacity-60 transition-transform group-hover:translate-x-0.5" style={{ color: 'var(--accent)' }} aria-hidden>
          <ArrowUpRight size={11} />
        </span>
      </a>
    </BrickShell>
  );
}

function EmailBrick({ span, size }: { span: number; size: Size }) {
  const s = SIZE_STYLES[size];
  return (
    <BrickShell span={span} size={size}>
      <a
        href={`mailto:${CONTACT.email}`}
        aria-label={`Email ${CONTACT.email}`}
        className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 px-3 py-4"
      >
        <BrickBadge kind="email" size={size} />
        <span className={`font-display font-semibold italic leading-tight ${s.title}`} style={{ color: 'var(--text)' }}>
          {EMAIL_BRICK.name}
        </span>
        <span className={`max-w-full break-all font-telemetry tracking-[0.08em] ${s.handle}`} style={{ color: 'var(--muted)' }}>
          {EMAIL_BRICK.handle}
        </span>
        <span className="absolute right-2 top-2 opacity-60" style={{ color: 'var(--accent)' }} aria-hidden>
          <ArrowUpRight size={11} />
        </span>
      </a>
    </BrickShell>
  );
}

function ResumePreview() {
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-50 w-64 -translate-x-1/2 translate-y-1 rounded-xl border p-3 opacity-0 shadow-2xl transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100"
      style={{ background: 'var(--bg-elev)', borderColor: 'rgba(212,175,55,0.45)' }}
    >
      <div className="overflow-hidden rounded-lg border" style={{ borderColor: 'var(--border)', background: '#fff' }}>
        <img
          src={RESUME_IMAGE_PUBLIC_PATH}
          alt="Tamesh Bhave resume preview"
          className="h-28 w-full object-cover object-top"
          onError={(e) => { e.currentTarget.style.display = 'none'; }}
        />
      </div>
      <ul className="mt-2.5 space-y-1 text-[9px] leading-snug" style={{ color: 'var(--muted)' }}>
        <li>• B.Tech CSE @ VIT-AP</li>
        <li>• Full-Stack &amp; Applied AI</li>
        <li>• OpenCV / FastAPI</li>
        <li>• SimpleWorks Internship</li>
      </ul>
      <p className="mt-2 font-telemetry text-[8px] uppercase tracking-[0.16em]" style={{ color: 'var(--accent)' }}>
        Click to open full PDF ↗
      </p>
    </div>
  );
}

function ResumeBrick({ span, size, onOpen }: { span: number; size: Size; onOpen: () => void }) {
  const s = SIZE_STYLES[size];
  return (
    <BrickShell span={span} size={size}>
      <ResumePreview />
      <button
        type="button"
        onClick={onOpen}
        aria-label="View Tamesh Bhave's resume"
        className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 px-3 py-4"
      >
        <BrickBadge kind="resume" size={size} />
        <span className={`font-display font-semibold italic leading-tight ${s.title}`} style={{ color: 'var(--text)' }}>
          {RESUME_BRICK.name}
        </span>
        <span className={`max-w-full font-telemetry tracking-[0.08em] ${s.handle}`} style={{ color: 'var(--muted)' }}>
          {RESUME_BRICK.handle}
        </span>
        <span className="absolute right-2 top-2 opacity-60" style={{ color: 'var(--accent)' }} aria-hidden>
          <ArrowUpRight size={11} />
        </span>
      </button>
    </BrickShell>
  );
}

function TierHeader({ n, label, size }: Pick<Funnel, 'n' | 'label' | 'size'>) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span
        className="font-telemetry text-[10px] uppercase tracking-[0.3em]"
        style={{ color: size === 'lg' ? '#D4AF37' : 'var(--accent)' }}
      >
        Funnel {n}
      </span>
      <span className="font-telemetry text-[9px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>
        {label}
      </span>
    </div>
  );
}

/**
 * Architectural brick-wall Connections funnel shared by the home section
 * and /inquire: staggered masonry rows, hairline dividers, hatched rails,
 * and a hover-preview Resume brick that opens the full PDF viewer.
 */
export default function ConnectionsFunnel() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const byId = findSocials();
  const claimed = new Set(FUNNELS.flatMap((f) => f.rows.flat().map((b) => b.id)));
  const leftovers = SOCIALS.filter((s) => !claimed.has(s.id));

  return (
    <div className="space-y-8">
      {FUNNELS.map((funnel, funnelIndex) => {
        const rows = funnel.rows.map((row) => [...row]);
        if (funnelIndex === FUNNELS.length - 1 && leftovers.length > 0) {
          rows.push(leftovers.map((s, i) => ({ id: s.id, span: i === leftovers.length - 1 ? 12 - 5 * (leftovers.length - 1) : 5 })));
        }
        return (
          <div key={funnel.n}>
            <TierHeader n={funnel.n} label={funnel.label} size={funnel.size} />
            <div className="flex items-stretch">
              <div aria-hidden className="brick-rail hidden w-2.5 shrink-0 sm:block" />
              <div className="grid min-w-0 flex-1 grid-cols-2 gap-px sm:grid-cols-12" style={{ background: 'var(--border)' }}>
                {rows.flat().map((brick) => {
                  if (brick.id === 'resume') {
                    return <ResumeBrick key="resume" span={brick.span} size={funnel.size} onOpen={() => setResumeOpen(true)} />;
                  }
                  if (brick.id === 'email') {
                    return <EmailBrick key="email" span={brick.span} size={funnel.size} />;
                  }
                  const social = byId.get(brick.id);
                  if (!social) return null;
                  return <SocialBrick key={`${funnel.n}-${social.id}`} social={social} span={brick.span} size={funnel.size} />;
                })}
              </div>
              <div aria-hidden className="brick-rail hidden w-2.5 shrink-0 sm:block" />
            </div>
          </div>
        );
      })}
      <ResumeViewer open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
