import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FUTURE_BADGES, PROJECTS, TECH_GROUPS, type Project, type TechItem } from '../../data/portfolioData';
import type { ProjectRow, SkillRow } from '../../lib/types';
import TechStackDock from './TechStackDock';
import GitHubPanel from './GitHubPanel';
import ResumeViewer from './ResumeViewer';
import SiteFavicon, { hostnameOf } from './SiteFavicon';
import LivePreview, { type PreviewAlign } from './LivePreview';
import { SkillMark } from '../../components/ui/MarkRegistry';
import Modal from '../../components/ui/Modal';
import { useSheetTab } from '../../hooks/useSheetsDatabase';

const PREVIEW_OPEN_MS = 120;
const PREVIEW_CLOSE_MS = 250;

function canHoverPreview(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );
}

function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [placement, setPlacement] = useState<'above' | 'below'>('above');
  const anchorRef = useRef<HTMLAnchorElement | null>(null);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);

  const clearTimers = () => {
    if (openTimer.current !== null) window.clearTimeout(openTimer.current);
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  useEffect(() => clearTimers, []);

  const openPreview = () => {
    if (!canHoverPreview()) return;
    // Place the preview below when the card sits near the top of the
    // viewport, so the 220px-tall frame is never clipped off-screen.
    const rect = anchorRef.current?.getBoundingClientRect();
    if (rect) setPlacement(rect.top < 300 ? 'below' : 'above');
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
    if (previewOpen) return;
    openTimer.current = window.setTimeout(() => setPreviewOpen(true), PREVIEW_OPEN_MS);
  };

  const closePreview = () => {
    if (openTimer.current !== null) window.clearTimeout(openTimer.current);
    openTimer.current = null;
    closeTimer.current = window.setTimeout(() => setPreviewOpen(false), PREVIEW_CLOSE_MS);
  };

  const col = index % 3;
  const align: PreviewAlign = col === 0 ? 'left' : col === 2 ? 'right' : 'center';

  return (
    <motion.a
      ref={anchorRef}
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      initial="rest"
      animate="rest"
      whileHover="hover"
      className="group relative -mx-3 flex flex-col gap-3 rounded-sm border-t border-[color:var(--border)] px-3 py-6 transition-colors duration-300 hover:border-[color:var(--accent)] hover:bg-[var(--surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      style={{ zIndex: previewOpen ? 30 : undefined }}
      whileTap={{ scale: 0.98 }}
      onMouseEnter={openPreview}
      onMouseLeave={closePreview}
      onFocus={openPreview}
      onBlur={closePreview}
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-1">
          <SiteFavicon url={project.url} name={project.name} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-2xl leading-[1.08] transition-colors duration-300 group-hover:text-[var(--accent)]" style={{ color: 'var(--text)' }}>
            {project.name}
          </h3>
          <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
            {project.tagline}
          </p>
        </div>
      </div>
      <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
        {project.description}
      </p>
      {project.tags && project.tags.length > 0 && (
        <span className="flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.12em]"
              style={{ borderColor: 'var(--border)', color: 'var(--muted)', background: 'var(--surface)' }}
            >
              {tag}
            </span>
          ))}
        </span>
      )}
      <span className="mt-2 text-xs tracking-widest uppercase transition-transform duration-300 group-hover:translate-x-1" style={{ color: 'var(--accent)' }}>
        Visit live site ↗
      </span>
      <AnimatePresence>
        {previewOpen && <LivePreview key="preview" project={project} align={align} placement={placement} />}
      </AnimatePresence>
      <span className="sr-only">Live preview on hover: {hostnameOf(project.url)}</span>
    </motion.a>
  );
}

function sheetProjectToItem(row: ProjectRow): Project {
  return {
    id: row.id || hostnameOf(row.url),
    name: row.name,
    url: row.url,
    tagline: row.tagline || '',
    description: row.description || `${row.name} — synced live from the Past_Works sheet tab.`,
    accent: row.accent || 'var(--accent)',
    tags: row.tags && row.tags.length ? row.tags : undefined,
  };
}

type SkillInfo = TechItem & { group: string };

function guessIcon(name: string): string {
  const hit = TECH_GROUPS.flatMap((g) => g.items).find(
    (item) => item.label.toLowerCase() === name.toLowerCase(),
  );
  return hit?.icon ?? 'sheet-skill';
}

function sheetSkillToItem(row: SkillRow, group: string): SkillInfo {
  return {
    label: row.name,
    href: row.url || `https://www.google.com/search?q=${encodeURIComponent(`${row.name} official docs`)}`,
    icon: guessIcon(row.name),
    description: row.description || `${row.name} synced live from the skills sheet.`,
    usage: row.usage || `Production use case: ${row.name} applied in real builds, experiments, and delivery workflows.`,
    proof: row.proof || 'Synced from the Tamesh Portfolio sheet.',
    group,
  };
}

export default function WorkShowcase() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<SkillInfo | null>(null);
  const { rows: techSkillRows } = useSheetTab('Tech_Skills');
  const { rows: nonTechSkillRows } = useSheetTab('Non_Tech_Skills');
  const { rows: pastWorkRows } = useSheetTab('Past_Works');

  // Static PROJECTS render immediately (0ms); sheet Past_Works rows are
  // appended when present, deduped by hostname so nothing renders twice.
  const projects = useMemo(() => {
    if (!pastWorkRows?.length) return PROJECTS;
    const staticHosts = new Set(PROJECTS.map((p) => hostnameOf(p.url).toLowerCase()));
    const live = pastWorkRows
      .filter((row) => !staticHosts.has(hostnameOf(row.url).toLowerCase()))
      .map(sheetProjectToItem);
    return live.length ? [...PROJECTS, ...live] : PROJECTS;
  }, [pastWorkRows]);

  const skillGroups = useMemo(() => {
    const existing = new Set(TECH_GROUPS.flatMap((g) => g.items.map((item) => item.label.toLowerCase())));
    const techLive = techSkillRows
      .filter((row) => !existing.has(row.name.toLowerCase()))
      .map((row) => sheetSkillToItem(row, 'Tech Skills (Live)'));
    const nonTechLive = nonTechSkillRows
      .filter((row) => !existing.has(row.name.toLowerCase()))
      .map((row) => sheetSkillToItem(row, 'Non-Technical & Execution (Live)'));
    return [
      ...TECH_GROUPS,
      ...(techLive.length ? [{ group: 'Tech Skills (Live)', items: techLive }] : []),
      ...(nonTechLive.length ? [{ group: 'Non-Technical & Execution (Live)', items: nonTechLive }] : []),
    ];
  }, [techSkillRows, nonTechSkillRows]);

  const isNonTech = (group: string) => group.toLowerCase().includes('non-technical');

  const googleSkillUrl = (label: string) => {
    const q = label.trim().toLowerCase();
    const map: Record<string, string> = {
      'sales & cold calling': 'what is cold calling in sales and how to use it effectively',
      'market research': 'what is market research and how to do it step by step',
      'communication & public speaking': 'what is effective communication and public speaking and how to improve it',
      'leadership & team execution': 'what is leadership and team execution and how to apply it in projects',
      'problem solving': 'what is problem solving framework and how to apply it in real life',
      'aptitude': 'what is aptitude skill and how to improve logical and quantitative aptitude',
      'time & planning systems': 'what is time management and planning system and how to build one',
      'aeo / seo / geo & prompt engineering': 'what is SEO AEO GEO and prompt engineering and how to use them effectively',
      'mentorship': 'what is mentorship and how to mentor and guide juniors effectively',
      'guide': 'what is a guide and how to create clear step-by-step guides that people can follow',
    };
    const query = map[q] || `what is ${label} and how to apply it in professional work`;
    return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
  };

  return (
    <section id="work" className="max-w-7xl mx-auto px-6 py-28 scroll-mt-28">
      <div className="flex items-end justify-between gap-6 mb-14">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] mb-3" style={{ color: 'var(--accent)' }}>
            01 - Work & Solutions
          </p>
          <h2 className="font-display text-5xl">Shipped Work</h2>
        </div>
        <button
          type="button"
          onClick={() => setResumeOpen(true)}
          className="shrink-0 text-xs uppercase tracking-widest border px-4 py-2 hover:bg-[var(--accent)] hover:text-[var(--bg)] transition-colors"
          style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
        >
          View Resume
        </button>
      </div>

      <div className="mb-10">
        <p className="text-xs uppercase tracking-[0.25em] mb-4" style={{ color: 'var(--muted)' }}>Tech Dock</p>
        <TechStackDock />
      </div>

      <div className="grid md:grid-cols-3 gap-x-10 gap-y-2">
        {projects.map((p, i) => (
          <ProjectCard key={p.name + p.url} project={p} index={i} />
        ))}
      </div>

      <div className="mt-16">
        <p className="text-xs uppercase tracking-[0.25em] mb-4" style={{ color: 'var(--muted)' }}>Engineering & Applied AI Systems</p>
        <div className="grid md:grid-cols-2 gap-6">
          {skillGroups.map((g) => (
            <div key={g.group} className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <p className="text-xs uppercase tracking-[0.2em] mb-2" style={{ color: 'var(--accent)' }}>{g.group}</p>
              <p className="mb-3 text-[10px] tracking-[0.16em] uppercase" style={{ color: 'var(--muted)' }}>
                {isNonTech(g.group) ? 'Hover for preview • click to open a real explanation (what it is + how to apply it)' : 'Hover for preview • click for full details'}
              </p>
              <div className="flex flex-wrap gap-2">
                {g.items.map((item) => {
                  const active = hoveredSkill === item.label || selectedSkill?.label === item.label;
                  const nonTech = isNonTech(g.group);
                  return (
                    <div key={item.label} className="relative">
                      <button
                        type="button"
                        onMouseEnter={() => setHoveredSkill(item.label)}
                        onMouseLeave={() => setHoveredSkill((cur) => (cur === item.label ? null : cur))}
                        onFocus={() => setHoveredSkill(item.label)}
                        onBlur={() => setHoveredSkill((cur) => (cur === item.label ? null : cur))}
                        onClick={() => {
                          if (nonTech) {
                            // Honour an explicit proof/notes/inquire link when
                            // present (static '#contact' falls through to the
                            // explanation search, consistent with siblings).
                            const href = (item.href || '').trim();
                            const target = /^https?:\/\//i.test(href) ? href : googleSkillUrl(item.label);
                            window.open(target, '_blank', 'noopener,noreferrer');
                            return;
                          }
                          setSelectedSkill({ ...item, group: g.group });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2"
                        style={{ borderColor: active ? 'var(--accent)' : 'var(--border)', color: 'var(--text)', background: active ? 'var(--accent-soft)' : 'var(--surface)', boxShadow: active ? '0 8px 24px rgba(0,0,0,0.12)' : 'none' }}
                        aria-label={nonTech ? `${item.label} - open practical explanation` : `${item.label} skill details`}
                        aria-expanded={selectedSkill?.label === item.label}
                      >
                        <SkillMark id={item.icon} size={16} />
                        <span>{item.label}</span>
                      </button>

                      <AnimatePresence>
                        {hoveredSkill === item.label && selectedSkill?.label !== item.label && (
                          <motion.div
                            initial={{ opacity: 0, y: 6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.98 }}
                            transition={{ duration: 0.14 }}
                            className="pointer-events-none absolute left-0 top-[calc(100%+8px)] z-30 w-64 border p-3 shadow-xl"
                            style={{ background: 'var(--card)', borderColor: 'var(--accent)' }}
                          >
                            <p className="font-telemetry text-[8px] uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>{g.group}</p>
                            <p className="mt-1 text-xs font-semibold" style={{ color: 'var(--text)' }}>{item.label}</p>
                            <p className="mt-1 text-[11px] leading-relaxed" style={{ color: 'var(--muted)' }}>{item.description}</p>
                            <p className="mt-2 text-[9px] uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>{nonTech ? 'Click for a real explanation ↗' : 'Click for full details'}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {FUTURE_BADGES.map((b) => (
            <span key={b.label} className="text-[10px] uppercase tracking-[0.2em] border rounded-full px-3 py-1" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
              {b.label}
            </span>
          ))}
        </div>
      </div>

      <GitHubPanel />
      <ResumeViewer open={resumeOpen} onClose={() => setResumeOpen(false)} />

      <Modal open={!!selectedSkill} onClose={() => setSelectedSkill(null)}>
        {selectedSkill && (
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-md border p-2" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
                <SkillMark id={selectedSkill.icon} size={22} />
              </div>
              <div>
                <p className="font-telemetry text-[9px] uppercase tracking-[0.22em]" style={{ color: 'var(--accent)' }}>{selectedSkill.group}</p>
                <h3 className="mt-1 font-display text-2xl leading-tight" style={{ color: 'var(--text)' }}>{selectedSkill.label}</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{selectedSkill.description}</p>
              </div>
            </div>

            <div className="rounded-md border p-4" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
              <p className="font-telemetry text-[9px] uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>Production Use Case</p>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text)' }}>{selectedSkill.usage}</p>
            </div>

            <div className="rounded-md border p-4" style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}>
              <p className="font-telemetry text-[9px] uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>Proof / Applied In</p>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text)' }}>{selectedSkill.proof ?? 'Applied across projects, practice builds, and delivery workflows.'}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={selectedSkill.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border px-4 py-2 font-telemetry text-[10px] uppercase tracking-[0.18em] transition-colors hover:border-[var(--accent)]"
                style={{ borderColor: 'var(--accent)', color: 'var(--accent)', background: 'transparent' }}
              >
                Open official site ↗
              </a>
              <button
                type="button"
                onClick={() => setSelectedSkill(null)}
                className="inline-flex items-center gap-2 rounded-full border px-4 py-2 font-telemetry text-[10px] uppercase tracking-[0.18em] transition-colors hover:border-[var(--accent)]"
                style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}