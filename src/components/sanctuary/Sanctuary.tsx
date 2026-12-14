import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ACHIEVEMENTS } from '../../data/portfolioData';
import { useSheetTab } from '../../hooks/useSheetsDatabase';

const README_MODULES = {
  ...import.meta.glob('/readme folder/**/*.{txt,md}', { eager: true, query: '?raw', import: 'default' }),
  ...import.meta.glob('/readme/**/*.{txt,md}', { eager: true, query: '?raw', import: 'default' }),
  ...import.meta.glob('/src/assets/**/*.{txt,md}', { eager: true, query: '?raw', import: 'default' }),
} as Record<string, string>;

function pickReadmeText(match: RegExp): string {
  const entry = Object.entries(README_MODULES).find(([path]) => match.test(path.toLowerCase()));
  return typeof entry?.[1] === 'string' ? entry[1] : '';
}

const PROMPT_RAW = pickReadmeText(/prompt|hobb|interest|persona|about/);

function extractList(raw: string, label: RegExp): string[] {
  const lines = raw.split(/\r?\n/);
  const start = lines.findIndex((l) => label.test(l));
  if (start < 0) return [];
  const collected: string[] = [];
  for (let i = start; i < Math.min(lines.length, start + 8); i += 1) {
    const line = lines[i].replace(/^[^:]*:\s*/, '').trim();
    if (!line) continue;
    line.split(/,|•/).forEach((part) => {
      const v = part.trim().replace(/\.$/, '');
      if (v && v.length < 48 && !/^(my|the|and|it|currently)\b/i.test(v)) collected.push(v);
    });
  }
  return Array.from(new Set(collected)).slice(0, 24);
}

function cleanLabel(value: string): string {
  return value
    .replace(/\s+/g, ' ')
    .replace(/[–—]+/g, '-')
    .replace(/\b(it|and|best in the work|make ai agent to get my work done)\b/gi, '')
    .replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9+.)]+$/g, '')
    .trim();
}

type ItemMeta = { label: string; description: string; usage: string; href: string; glyph: string };

const DEFAULT_INTEREST_META: ItemMeta[] = [
  { label: 'Capability Building', glyph: '⬡', description: 'Continuously expanding what can be built, shipped, and solved.', usage: 'Execution standard: Actively stack technical and execution skills to raise real-world output.', href: 'https://github.com/TAMESH-ACE-CODErS' },
  { label: 'Dark Architecture', glyph: '◼', description: 'A love for dark, premium, high-contrast visual systems.', usage: 'Production use case: This aesthetic informs bold "Dark Apex" interfaces with depth and intent.', href: 'https://www.awwwards.com/websites/dark/' },
  { label: 'Possibility Mapping', glyph: '⟡', description: 'Exploring future paths and turning ambiguity into options.', usage: 'Execution standard: Turn ambiguity into product/career roadmaps with clear options.', href: 'https://www.notion.so/' },
  { label: 'LeetCode', glyph: '⌘', description: 'Data structures and algorithms practice platform.', usage: 'Execution standard: Solve DSA problems to sharpen logic, speed, and interview readiness.', href: 'https://leetcode.com/u/Tamesh-1/' },
  { label: 'Product Builds', glyph: '⚙', description: 'Building real, usable products end-to-end.', usage: 'Engineering application: Ship end-to-end demos and client products (Aurel, PulseGym, Sacred Circle).', href: 'https://aurel-pink.vercel.app/' },
  { label: 'Client Delivery', glyph: '↗', description: 'Turning requirements into shipped outcomes for real people.', usage: 'Execution standard: Convert requirements into shipped outcomes with clear communication.', href: '#contact' },
  { label: 'Execution Discipline', glyph: '◷', description: 'Consistency and follow-through from idea to shipped result.', usage: 'Execution standard: Finish and deploy projects, not just start them.', href: 'https://github.com/TAMESH-ACE-CODErS' },
  { label: 'Business Strategy', glyph: '△', description: 'Thinking beyond code: positioning, value, and outcomes.', usage: 'Execution standard: Shape offers, product decisions, and practical growth moves.', href: 'https://www.ycombinator.com/library' },
  { label: 'Cooking', glyph: '♨', description: 'A practical creative outlet and life skill.', usage: 'Personal operating system: Cooking supports recovery, experimentation, and routine balance.', href: 'https://www.youtube.com/results?search_query=simple+healthy+cooking' },
  { label: 'Gym', glyph: '🏋', description: 'Strength training and physical discipline.', usage: 'Personal operating system: Strength training builds consistency, energy, and resilience.', href: 'https://musclewiki.com/' },
  { label: 'Fitness', glyph: '❤', description: 'Long-term health, stamina, and performance.', usage: 'Personal operating system: Fitness supports sustained focus and high-output engineering.', href: 'https://www.nike.com/ntc' },
  { label: 'Dieting', glyph: '🥗', description: 'Nutrition awareness for performance and recovery.', usage: 'Personal operating system: Nutrition choices support training and steady daily energy.', href: 'https://www.eatthismuch.com/' },
  { label: 'Planning', glyph: '☰', description: 'Structuring time and priorities with intent.', usage: 'Execution standard: Plan work blocks to balance learning, building, fitness, and delivery.', href: 'https://calendar.google.com/' },
  { label: 'Reading', glyph: '📖', description: 'Learning through books and deep ideas.', usage: 'Execution standard: Read self-development and craft books to improve mindset and execution.', href: '#mindset' },
  { label: 'Journaling', glyph: '✎', description: 'Writing to clarify thoughts and track growth.', usage: 'Execution standard: Journal to reflect, capture lessons, and stay mentally organized.', href: 'https://www.notion.so/' },
  { label: 'Tracking', glyph: '◔', description: 'Measuring habits and progress over time.', usage: 'Execution standard: Track routines and goals to make improvement visible and consistent.', href: 'https://docs.google.com/spreadsheets/' },
  { label: 'Podcast', glyph: '🎧', description: 'Learning from conversations and real experiences.', usage: 'Execution standard: Use podcasts for ideas on productivity, business, and engineering.', href: 'https://open.spotify.com/genre/podcasts-web' },
  { label: 'Productivity Mindset', glyph: '⚡', description: 'A focus on systems that create meaningful output.', usage: 'Execution standard: Apply productivity systems to ship faster without losing quality.', href: 'https://todoist.com/productivity-methods' },
  { label: 'Sketching', glyph: '✏', description: 'Visual thinking through drawing and rough ideation.', usage: 'Creative discipline: Sketch to explore UI/layout ideas and creative concepts quickly.', href: 'https://drawabox.com/' },
  { label: 'Drawing', glyph: '✍', description: 'Art practice for observation and expression.', usage: 'Creative discipline: Drawing strengthens creativity and visual taste for product design.', href: 'https://www.proko.com/' },
  { label: 'Optimisation', glyph: '⎈', description: 'Making systems faster, cleaner, and more effective.', usage: 'Execution standard: Optimize workflows, UI performance, and personal routines.', href: 'https://web.dev/performance/' },
  { label: 'Efficiency', glyph: '»', description: 'Getting high-quality results with less waste.', usage: 'Execution standard: Find efficient ways to build, learn, and deliver.', href: 'https://zapier.com/blog/productivity-tips/' },
  { label: 'Studying', glyph: '⌬', description: 'Structured learning and skill deepening.', usage: 'Execution standard: Study CS fundamentals, AI/CV, and modern web tools consistently.', href: 'https://www.geeksforgeeks.org/' },
  { label: 'Psychology', glyph: 'Ψ', description: 'Understanding behavior, motivation, and thinking.', usage: 'Execution standard: Apply psychology to communication, UX, habits, and self-mastery.', href: 'https://www.coursera.org/browse/social-sciences/psychology' },
];

const DEFAULT_TECH_META: ItemMeta[] = [
  { label: 'OpenCV', glyph: '👁', description: 'Computer vision library for image/video processing.', usage: 'Production use case: Vision experiments and real-time visual pipelines.', href: 'https://opencv.org/' },
  { label: 'NumPy', glyph: '∑', description: 'Numerical computing for arrays and fast math.', usage: 'Production use case: Data transforms and CV/ML preprocessing.', href: 'https://numpy.org/' },
  { label: 'Python', glyph: 'Py', description: 'Versatile language for AI, automation, and backends.', usage: 'Production use case: AI/CV work, scripts, and backend prototypes.', href: 'https://www.python.org/' },
  { label: 'HTML', glyph: '</>', description: 'Semantic structure for the web.', usage: 'Engineering application: Semantic, accessible, clean interface foundations.', href: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
  { label: 'CSS', glyph: '#', description: 'Styling, layout, and motion for the web.', usage: 'Engineering application: Premium responsive UI systems with modern CSS.', href: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
  { label: 'JavaScript', glyph: 'JS', description: 'The language of interactive web experiences.', usage: 'Engineering application: Dynamic UI behavior and product logic.', href: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript' },
  { label: 'MERN', glyph: '⬢', description: 'MongoDB, Express, React, Node.js full-stack ecosystem.', usage: 'Engineering application: Full-stack product experiences using MERN patterns.', href: 'https://www.mongodb.com/mern-stack' },
  { label: 'Django', glyph: 'dj', description: 'Batteries-included Python web framework.', usage: 'Production use case: Structured, secure backend applications.', href: 'https://www.djangoproject.com/' },
  { label: 'FastAPI', glyph: '⚡', description: 'High-performance Python API framework.', usage: 'Production use case: Fast backend endpoints for AI/product features.', href: 'https://fastapi.tiangolo.com/' },
  { label: 'Flask', glyph: '⌬', description: 'Lightweight Python microframework.', usage: 'Production use case: Quick services and prototypes.', href: 'https://flask.palletsprojects.com/' },
  { label: 'Scikit-Learn', glyph: '📈', description: 'Classical machine learning toolkit.', usage: 'Production use case: ML experiments and model evaluation.', href: 'https://scikit-learn.org/' },
  { label: 'Pandas', glyph: '🐼', description: 'Data analysis and tabular workflows.', usage: 'Production use case: Clean and explore datasets for ML/analysis.', href: 'https://pandas.pydata.org/' },
  { label: 'Claude CLI', glyph: '>_', description: 'AI coding assistant CLI workflow.', usage: 'Production use case: Accelerate coding and structured problem-solving with human-in-control architecture.', href: 'https://claude.ai/' },
  { label: 'OpenCode CLI', glyph: '>_', description: 'Agentic coding CLI for development workflows.', usage: 'Production use case: Agentic coding sessions for complex UI/3D delivery.', href: 'https://opencode.ai/' },
  { label: 'Ponytail (Pythonic tooling)', glyph: '🧰', description: 'Modern Pythonic data/dev tooling approach for clean Python systems.', usage: 'Engineering application: Pythonic tooling patterns for cleaner, more productive Python systems.', href: 'https://docs.python.org/3/' },
  { label: 'Postman / REST APIs', glyph: '📮', description: 'API testing and REST workflow tooling.', usage: 'Production use case: Debug and validate endpoints and integrations.', href: 'https://www.postman.com/' },
  { label: 'Linux / Bash', glyph: '$_', description: 'Command-line and shell workflow fundamentals.', usage: 'Production use case: Developer productivity, automation, and environment control.', href: 'https://www.gnu.org/software/bash/' },
  { label: 'Git / GitHub Actions', glyph: '⎇', description: 'Version control and CI automation workflows.', usage: 'Production use case: Versioned shipping and CI-minded delivery automation.', href: 'https://github.com/features/actions' },
  { label: 'Playwright', glyph: '🎭', description: 'End-to-end browser automation and testing.', usage: 'Production use case: Validate real UI flows and prevent regressions.', href: 'https://playwright.dev/' },
  { label: 'Three.js / R3F', glyph: '◧', description: 'Web 3D rendering and React Three Fiber ecosystems.', usage: 'Engineering application: Interactive 3D hero/model experiences.', href: 'https://threejs.org/' },
  { label: 'Framer Motion', glyph: '◇', description: 'Production-grade animation library for React.', usage: 'Engineering application: Premium micro-interactions and cinematic UI motion.', href: 'https://www.framer.com/motion/' },
  { label: 'Web Audio API', glyph: '♪', description: 'Native browser audio synthesis and control.', usage: 'Engineering application: Immersive reel sound design (bass/chimes) with gesture-safe playback.', href: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API' },
  { label: 'Docker', glyph: '🐳', description: 'Containerization for consistent dev/deploy environments.', usage: 'Engineering application: Reproducible, deployment-ready build environments.', href: 'https://www.docker.com/' },
  { label: 'Vercel', glyph: '▲', description: 'Frontend/cloud deployment platform.', usage: 'Production use case: Fast, reliable deployment for live demos and client sites.', href: 'https://vercel.com/' },
  { label: 'Taste / Product Design', glyph: '✦', description: 'High-craft UI/UX taste: typography, spacing, motion, and aesthetic judgment.', usage: 'Execution standard: Apply product taste to make experiences premium, clear, and intentional.', href: 'https://lawsofux.com/' },
];

const DEFAULT_INTERESTS = DEFAULT_INTEREST_META.map((i) => i.label);
const DEFAULT_TECH = DEFAULT_TECH_META.map((i) => i.label);

function metaFor(label: string, kind: 'interest' | 'tech'): ItemMeta {
  const base = (kind === 'interest' ? DEFAULT_INTEREST_META : DEFAULT_TECH_META).find((m) => m.label.toLowerCase() === label.toLowerCase());
  if (base) return base;
  return {
    label,
    glyph: kind === 'tech' ? '◆' : '•',
    description: kind === 'tech' ? `${label} is part of a modern build toolkit.` : `${label} is part of a personal growth and execution system.`,
    usage: kind === 'tech' ? `Production use case: ${label} is applied in practical builds, experiments, and delivery workflows.` : `Execution standard: ${label} is practiced to stay sharp, creative, and consistent.`,
    href: kind === 'tech' ? `https://www.google.com/search?q=${encodeURIComponent(label + ' official docs')}` : `https://www.google.com/search?q=${encodeURIComponent(label)}`,
  };
}

const DEFAULT_SECTIONS = [
  { id: 'art', label: 'Art & Sketches', hint: 'Studio sketches, gestures, visual notes from the build.' },
  { id: 'journal', label: 'Journals & Diary', hint: 'Field notes from engineering, training and craft.' },
  { id: 'diet', label: 'Diet & Nutrition', hint: 'Fuel logs for performance and recovery discipline.' },
  { id: 'timetable', label: 'Daily Timetable & Logs', hint: 'Day structure, deep-work blocks, delivery cadence.' },
  { id: 'languages', label: 'Languages Known / Learning', hint: 'Full-fluency and script-literacy language profile.' },
] as const;

type Language = { name: string; tier: 'full' | 'read'; note: string; href: string };
const LANGUAGES: Language[] = [
  { name: 'English', tier: 'full', note: 'Speak • Read • Write', href: 'https://en.wikipedia.org/wiki/English_language' },
  { name: 'Hindi', tier: 'full', note: 'Speak • Read • Write', href: 'https://en.wikipedia.org/wiki/Hindi' },
  { name: 'Marathi', tier: 'full', note: 'Speak • Read • Write', href: 'https://en.wikipedia.org/wiki/Marathi_language' },
  { name: 'Sanskrit', tier: 'read', note: 'Read only (script literacy)', href: 'https://en.wikipedia.org/wiki/Sanskrit' },
  { name: 'Telugu', tier: 'read', note: 'Read only (script literacy)', href: 'https://en.wikipedia.org/wiki/Telugu_language' },
  { name: 'Greek', tier: 'read', note: 'Read only (script literacy)', href: 'https://en.wikipedia.org/wiki/Greek_language' },
  { name: 'Arabic', tier: 'read', note: 'Read only (script literacy)', href: 'https://en.wikipedia.org/wiki/Arabic' },
];

function ItemCard({ meta, kind }: { meta: ItemMeta; kind: 'interest' | 'tech' }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => window.open(meta.href, '_blank', 'noopener,noreferrer')}
        className="group inline-flex items-center gap-2 border px-3 py-2 text-left font-telemetry text-[9px] uppercase tracking-[0.16em] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] focus-visible:outline-none"
        style={{ borderColor: open ? 'var(--accent)' : 'var(--border)', color: 'var(--text)', background: open ? 'var(--accent-soft)' : 'var(--surface)' }}
        aria-label={`${meta.label} details and open link`}
      >
        <span aria-hidden className="inline-flex h-5 min-w-5 items-center justify-center rounded-[2px] px-1 text-[10px] leading-none" style={{ color: 'var(--accent)', background: 'var(--accent-soft)', border: '1px solid var(--border)' }}>{meta.glyph}</span>
        <span>{meta.label}</span>
        <span aria-hidden className="text-[10px] transition-transform duration-200 group-hover:translate-x-0.5" style={{ color: 'var(--muted)' }}>↗</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute left-0 top-[calc(100%+10px)] z-30 w-[min(290px,80vw)] border p-3"
            style={{ background: 'var(--card)', borderColor: 'var(--accent)', boxShadow: '0 18px 50px rgba(0,0,0,0.22)' }}
          >
            <p className="font-telemetry text-[8px] uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>{kind === 'tech' ? 'Tech & Tool' : 'Interest & Hobby'}</p>
            <p className="mt-1 font-display text-lg leading-tight" style={{ color: 'var(--text)' }}>{meta.label}</p>
            <p className="mt-2 text-[11px] leading-relaxed" style={{ color: 'var(--muted)' }}>{meta.description}</p>
            <p className="mt-2 text-[11px] leading-relaxed" style={{ color: 'var(--text)' }}><span style={{ color: 'var(--accent)' }}>Production use case:</span> {meta.usage.replace(/^((Production use case|Engineering application|Execution standard|Personal operating system|Creative discipline):\s*)/i, '')}</p>
            <p className="mt-2 font-telemetry text-[8px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>Click / tap to open web ↗</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Sanctuary({ onBack }: { onBack?: () => void }) {
  const { rows: sheetInterests } = useSheetTab('Hobbies_Interests');
  const interests = extractList(PROMPT_RAW, /interests|hobbies/i).map(cleanLabel).filter(Boolean);
  const techSkills = extractList(PROMPT_RAW, /tech skills/i).map(cleanLabel).filter(Boolean);

  const interestList = Array.from(new Set([
    ...(interests.length > 0 ? interests : DEFAULT_INTERESTS).map(cleanLabel).filter(Boolean),
    ...sheetInterests.map((row) => cleanLabel(row.title)).filter(Boolean),
  ]));
  const techList = Array.from(new Set([...(techSkills.length > 0 ? techSkills : DEFAULT_TECH), 'Ponytail (Pythonic tooling)', 'Playwright', 'Three.js / R3F', 'Framer Motion', 'Web Audio API', 'Docker', 'Postman / REST APIs', 'Linux / Bash', 'Vite', 'Git / GitHub Actions', 'Taste / Product Design'].map(cleanLabel))).filter(Boolean);

  const interestMeta = useMemo(() => interestList.map((l) => metaFor(l, 'interest')), [interestList.join('|')]);
  const techMeta = useMemo(() => techList.map((l) => metaFor(l, 'tech')), [techList.join('|')]);

  const sections = DEFAULT_SECTIONS.map((s) => {
    if (s.id === 'art') return { ...s, hint: `${s.hint} Interests: ${interestList.slice(0, 6).join(', ')}.` };
    if (s.id === 'diet') return { ...s, hint: `${s.hint} (${interestList.filter((x) => /gym|fitness|diet|cook/i.test(x)).join(', ') || 'gym, fitness, diet, cooking'}).` };
    return s;
  });

  return (
    <section id="sanctuary" className="relative mx-auto max-w-7xl scroll-mt-28 px-6 pb-28 pt-24 sm:pt-28">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-full border px-4 py-2 font-telemetry text-[10px] uppercase tracking-[0.2em] transition-colors hover:border-[var(--accent)]" style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}>
          <span aria-hidden style={{ color: 'var(--accent)' }}>←</span>
          Back to Portfolio
        </button>
        <p className="font-telemetry text-[9px] uppercase tracking-[0.24em]" style={{ color: 'var(--muted)' }}>Private route • /sanctuary</p>
      </div>

      <div className="mb-14 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 font-telemetry text-xs uppercase tracking-[0.35em]" style={{ color: 'var(--accent)' }}>05 - Personal Sanctuary</p>
          <h2 className="font-display text-5xl">The Private Space</h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
          A private ledger of the human behind the build - art, writing, training, logs and languages. Sourced from <code>readme folder/</code> and live Google Sheets.
        </p>
      </div>

      <div className="grid gap-x-10 gap-y-0 md:grid-cols-2">
        {sections.map((section, i) => (
          <motion.div key={section.id} className="border-t pt-6" style={{ borderColor: 'var(--border)' }} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.45, delay: Math.min(i * 0.05, 0.3) }}>
            <p className="font-telemetry text-[10px] uppercase tracking-[0.3em]" style={{ color: 'var(--accent)' }}>0{i + 1} - {section.label}</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{section.hint}</p>
          </motion.div>
        ))}
      </div>

      {sheetInterests.length > 0 && (
        <div className="mt-10 border-t pt-8" style={{ borderColor: 'var(--border)' }}>
          <p className="font-telemetry text-[10px] uppercase tracking-[0.3em] mb-4" style={{ color: 'var(--accent)' }}>Live Hobbies & Interests (Google Sheets)</p>
          <div className="grid gap-3 md:grid-cols-2">
            {sheetInterests.slice(0, 8).map((log, i) => (
              <a key={log.id || i} href={log.url || '#'} target={log.url ? '_blank' : undefined} rel={log.url ? 'noopener noreferrer' : undefined} className="border p-4 transition-colors hover:border-[var(--accent)]" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
                <p className="font-telemetry text-[8px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>{log.category || 'Log'}{log.date ? ` • ${log.date}` : ''}</p>
                <p className="mt-2 font-display text-xl" style={{ color: 'var(--text)' }}>{log.title}</p>
                {log.description && <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{log.description}</p>}
              </a>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10 border-t pt-8" style={{ borderColor: 'var(--border)' }}>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <p className="font-telemetry text-[10px] uppercase tracking-[0.3em]" style={{ color: 'var(--accent)' }}>Interests & Hobbies (interactive)</p>
          <p className="font-telemetry text-[9px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>Hover for context • Click to open web</p>
        </div>
        <div className="flex flex-wrap gap-2">{interestMeta.map((item) => (<ItemCard key={item.label} meta={item} kind="interest" />))}</div>
      </div>

      <div className="mt-10 border-t pt-8" style={{ borderColor: 'var(--border)' }}>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <p className="font-telemetry text-[10px] uppercase tracking-[0.3em]" style={{ color: 'var(--accent)' }}>Tech & Tools (interactive)</p>
          <p className="font-telemetry text-[9px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>Hover for context • Click to open official web</p>
        </div>
        <div className="flex flex-wrap gap-2">{techMeta.map((item) => (<ItemCard key={item.label} meta={item} kind="tech" />))}</div>
      </div>

      <div className="mt-16 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="border-t pt-8">
          <p className="font-telemetry text-[10px] uppercase tracking-[0.3em]" style={{ color: 'var(--accent)' }}>Achievements</p>
          <ul className="mt-4 space-y-3">
            {ACHIEVEMENTS.map((a) => (
              <li key={a} className="flex items-baseline gap-3 text-sm" style={{ color: 'var(--text)' }}>
                <span aria-hidden style={{ color: 'var(--accent)' }}>-</span>
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-t pt-8">
          <p className="font-telemetry text-[10px] uppercase tracking-[0.3em]" style={{ color: 'var(--accent)' }}>Languages</p>

          <div className="mt-4 space-y-4">
            <div>
              <p className="mb-2 font-telemetry text-[8px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>Speak • Read • Write (Full Fluency)</p>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.filter((l) => l.tier === 'full').map((lang) => (
                  <a key={lang.name} href={lang.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border px-3 py-1.5 font-telemetry text-[9px] uppercase tracking-[0.18em] transition-colors hover:border-[var(--accent)]" style={{ borderColor: 'var(--accent)', color: 'var(--text)', background: 'var(--accent-soft)' }}>
                    <span aria-hidden className="inline-flex h-4 min-w-4 items-center justify-center rounded-[2px] px-1 text-[10px] leading-none" style={{ color: 'var(--accent)', background: 'var(--surface)', border: '1px solid var(--border)' }}>●</span>
                    {lang.name}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 font-telemetry text-[8px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>Read Only (Script Literacy)</p>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.filter((l) => l.tier === 'read').map((lang) => (
                  <a key={lang.name} href={lang.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border px-3 py-1.5 font-telemetry text-[9px] uppercase tracking-[0.18em] transition-colors hover:border-[var(--accent)]" style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}>
                    <span aria-hidden className="inline-flex h-4 min-w-4 items-center justify-center rounded-[2px] px-1 text-[10px] leading-none" style={{ color: 'var(--muted)', background: 'var(--bg)', border: '1px solid var(--border)' }}>○</span>
                    {lang.name}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            <span style={{ color: 'var(--text)' }}>Full fluency:</span> English, Hindi, Marathi (speak, read, write).
            <span style={{ color: 'var(--text)' }}> Script literacy:</span> Sanskrit, Telugu, Greek, Arabic (read only).
          </p>
        </div>
      </div>
    </section>
  );
}
