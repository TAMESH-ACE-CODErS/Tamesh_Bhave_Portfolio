import type { ReactNode } from 'react';
import {
  siClaude,
  siCodechef,
  siCss3,
  siDevdotto,
  siDjango,
  siDocker,
  siFastapi,
  siFlask,
  siFramer,
  siGeeksforgeeks,
  siGithub,
  siGithubactions,
  siGnubash,
  siHashnode,
  siHackerrank,
  siHtml5,
  siInstagram,
  siJavascript,
  siLeetcode,
  siLinkedin,
  siLinux,
  siMongodb,
  siNumpy,
  siOpencv,
  siPandas,
  siPeerlist,
  siPostgresql,
  siPostman,
  siProducthunt,
  siPython,
  siReact,
  siScikitlearn,
  siStackoverflow,
  siSubstack,
  siTailwindcss,
  siThreedotjs,
  siTypescript,
  siVercel,
  siVite,
  siYoutube,
  type SimpleIcon,
} from 'simple-icons';

/**
 * Single SVG mark registry: platform marks (SocialMark), technology marks
 * (TechMark, CUSTOM_TECH) and the composite skill mark (SkillMark).
 */

function isVeryDark(hex: string, threshold = 0.28): boolean {
  const value = hex.replace('#', '');
  if (value.length !== 6) return false;
  const r = Number.parseInt(value.slice(0, 2), 16);
  const g = Number.parseInt(value.slice(2, 4), 16);
  const b = Number.parseInt(value.slice(4, 6), 16);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < threshold;
}

const SOCIAL_ICONS: Record<string, SimpleIcon> = {
  github: siGithub,
  linkedin: siLinkedin,
  peerlist: siPeerlist,
  producthunt: siProducthunt,
  youtube: siYoutube,
  substack: siSubstack,
  devto: siDevdotto,
  hashnode: siHashnode,
  stackoverflow: siStackoverflow,
  instagram: siInstagram,
  leetcode: siLeetcode,
  hackerrank: siHackerrank,
  codechef: siCodechef,
  geeksforgeeks: siGeeksforgeeks,
};

export function SocialMark({ id, size = 18 }: { id: string; size?: number }) {
  const icon = SOCIAL_ICONS[id];
  if (!icon) return null;
  const color = isVeryDark(icon.hex) ? 'var(--text)' : `#${icon.hex}`;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" style={{ color, flexShrink: 0 }}>
      <path fill="currentColor" d={icon.path} />
    </svg>
  );
}

const SIMPLE_TECH: Record<string, SimpleIcon> = {
  python: siPython,
  opencv: siOpencv,
  numpy: siNumpy,
  pandas: siPandas,
  sklearn: siScikitlearn,
  fastapi: siFastapi,
  django: siDjango,
  flask: siFlask,
  react: siReact,
  html5: siHtml5,
  css3: siCss3,
  javascript: siJavascript,
  typescript: siTypescript,
  mongodb: siMongodb,
  postgresql: siPostgresql,
  tailwind: siTailwindcss,
  github: siGithub,
  git: siGithub,
  githubactions: siGithubactions,
  vercel: siVercel,
  claude: siClaude,
  vite: siVite,
  docker: siDocker,
  threejs: siThreedotjs,
  framermotion: siFramer,
  postman: siPostman,
  linux: siLinux,
  bash: siGnubash,
};

const CUSTOM: Record<string, ReactNode> = {
  vscode: (
    <g>
      <path fill="#007ACC" d="M23.15 2.587 18.21.21a1.494 1.494 0 0 0-1.705.29l-9.46 8.63-4.12-3.128a.999.999 0 0 0-1.276.057L.327 7.261A1 1 0 0 0 .326 8.74L3.899 12 .326 15.26a1 1 0 0 0 .001 1.479L1.65 17.94a.999.999 0 0 0 1.276.057l4.12-3.128 9.46 8.63a1.492 1.492 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.06V3.939a1.5 1.5 0 0 0-.85-1.352Zm-5.146 14.861L10.826 12l7.178-5.448Z" />
      <path fill="#1F9CF0" d="M18.004 12 10.826 6.552v10.896Z" />
    </g>
  ),
  opencode: (
    <g>
      <rect x="2" y="2" width="20" height="20" rx="6" fill="#0B0B12" />
      <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.5" fill="none" stroke="#5EEAD4" strokeOpacity="0.55" />
      <path d="M7.4 8.4 4.7 12l2.7 3.6M16.6 8.4l2.7 3.6-2.7 3.6M13.4 7.8l-2.8 8.4" stroke="#5EEAD4" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  ),
  mcp: (
    <g>
      <path d="M12 1.8 21 6.9v10.2L12 22.2 3 17.1V6.9Z" fill="#8B5CF6" />
      <path d="M12 4.4 18.6 8.2v7.6L12 19.6 5.4 15.8V8.2Z" fill="none" stroke="#EDE9FE" strokeOpacity="0.55" strokeWidth="1.1" />
      <circle cx="12" cy="7.6" r="1.45" fill="#fff" />
      <circle cx="8.1" cy="14.7" r="1.45" fill="#fff" />
      <circle cx="15.9" cy="14.7" r="1.45" fill="#fff" />
      <path d="M12 9.1v3.4m-2.7-1 2.7 1 2.7-1" stroke="#fff" strokeWidth="1.1" fill="none" strokeLinecap="round" />
    </g>
  ),
  agentskills: (
    <g>
      <path d="M12 2 14.4 8.2 21 9.3l-4.6 4.5 1.1 6.5L12 17.2 6.5 20.3l1.1-6.5L3 9.3l6.6-1.1Z" fill="#F59E0B" />
      <circle cx="12" cy="12" r="2.4" fill="#0B0B12" />
    </g>
  ),
  playwright: (
    <g>
      {/* Dual theater masks - Playwright brand mark */}
      <path d="M8.6 3.4c1.5-.5 3.1-.4 4.7.1l-.7 8.1c-1.3.6-2.7.8-4.1.6L8.6 3.4Z" fill="#2EAD33" />
      <path d="M15.3 3.5c1.6-.5 3.2-.4 4.7.2l.1 8.4c-1.4.5-2.8.6-4.2.3l-.6-8.9Z" fill="#D8F5D8" />
      <circle cx="10.6" cy="6.6" r="1" fill="#0B1512" />
      <circle cx="17.4" cy="6.7" r="1" fill="#14532D" />
      <path d="M9.8 9.6c.7.5 1.5.7 2.3.6M16.4 9.7c.7.4 1.5.5 2.3.4" stroke="#0B1512" strokeOpacity="0.75" strokeWidth="1.1" fill="none" strokeLinecap="round" />
      <path d="M7.6 13.2c2.9 1.4 5.9 1.6 8.9.5l-.4 4.4c-2.7 1.1-5.5 1.1-8.1-.1l-.4-4.8Z" fill="#1D2D1F" />
      <path d="M9.4 15.9c1.7.7 3.4.7 5.1-.1" stroke="#2EAD33" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </g>
  ),
  ponytail: (
    <g>
      {/* Ponytail emblem: hair-knot + sleek swept strand, gold on deep teal */}
      <circle cx="12" cy="12" r="10.5" fill="#0F2B29" />
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="#C8A15A" strokeOpacity="0.5" strokeWidth="0.8" />
      <path d="M9.2 5.2c-1.9 3.2-2.4 6.8-1.3 10.6.5 1.7 1.4 3.1 2.8 4.1" fill="none" stroke="#0F766E" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M10.4 4.6c-1.2 3.4-1.2 7.1.1 10.7.6 1.6 1.5 3 2.8 4" fill="none" stroke="#2DD4BF" strokeWidth="2" strokeLinecap="round" />
      <path d="M9.8 4.9c2.2-1.2 4.8-1 6.7.7 1.9 1.7 2.6 4.3 1.8 6.7-.5 1.5-1.5 2.7-2.9 3.4" fill="none" stroke="#C8A15A" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="10.2" cy="5.2" r="2.1" fill="#C8A15A" />
      <circle cx="10.2" cy="5.2" r="1" fill="#0F2B29" />
      <path d="M12.3 6.4c1.8.3 3.2 1.4 3.9 3" fill="none" stroke="#EAD9A8" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  ),
  webaudio: (
    <g>
      <circle cx="12" cy="12" r="10" fill="#0B2230" />
      <path d="M5 12h2l1.5-4 3 8 2-6 1.5 2H19" stroke="#22D3EE" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="19" cy="12" r="1" fill="#22D3EE" />
    </g>
  ),
  taste: (
    <g>
      <circle cx="12" cy="12" r="10" fill="#1A1410" />
      <path d="M12 6 13.4 9.4 17 10.2 14.2 12.9 15 16.6 12 14.5 9 16.6 9.8 12.9 7 10.2 10.6 9.4 12 6Z" fill="#E6C37A" />
      <circle cx="12" cy="11.5" r="5.8" stroke="#E6C37A" strokeOpacity="0.35" fill="none" />
    </g>
  ),
};

/** Custom vector marks that take precedence over simple-icons fallbacks. */

export function TechMark({ id, size = 26 }: { id: string; size?: number }) {
  const custom = CUSTOM[id];
  if (custom) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} role="img" aria-label={id} focusable="false" style={{ flexShrink: 0 }}>
        {custom}
      </svg>
    );
  }
  const icon = SIMPLE_TECH[id];

  if (icon) {
    const color = isVeryDark(icon.hex, 0.3) ? '#eceae6' : `#${icon.hex}`;
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} role="img" aria-label={icon.title} style={{ color }}>
        <path fill="currentColor" d={icon.path} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" width={size} height={size} role="img" aria-label={id} focusable="false">
      {CUSTOM[id] ?? CUSTOM.opencode}
    </svg>
  );
}

const EXTRA_TECH: Record<string, { path: string; color: string; title: string }> = {
  leetcode: { path: siLeetcode.path, color: `#${siLeetcode.hex}`, title: 'LeetCode' },
};

const GLYPHS: Record<string, ReactNode> = {
  sales: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19h16M7 16V9m5 7V5m5 11v-7"/><path d="m6 10 3-3 4 4 5-6"/></g>,
  research: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="10" cy="10" r="5.5"/><path d="m14.2 14.2 4.3 4.3M7.5 10h5M10 7.5v5"/></g>,
  speaking: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v10a3 3 0 1 0 3-3"/><path d="M8 21h8M12 17v4"/></g>,
  leadership: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 13.8 7l4.2.4-3.2 2.8 1 4.1L12 12l-3.8 2.3 1-4.1L6 7.4 10.2 7z"/><path d="M6 20c0-2.2 2.7-4 6-4s6 1.8 6 4"/></g>,
  problem: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.8.6 1.2 1.2 1.3 2.1h4.4c.1-.9.5-1.5 1.3-2.1A6 6 0 0 0 12 3Z"/></g>,
  aptitude: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4h7l3 3v13H7z"/><path d="M14 4v3h3M9.5 13.5 11 15l3.5-4"/></g>,
  planning: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="7.5"/><path d="M12 7v5l3 2"/></g>,
  seo: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="7.5"/><path d="M3 12h18M12 4.5c2.5 2 4 4.5 4 7.5s-1.5 5.5-4 7.5c-2.5-2-4-4.5-4-7.5s1.5-5.5 4-7.5Z"/></g>,
  // Lucide "users" path data — Mentorship
  mentorship: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></g>,
  // Lucide "compass" path data — Guide
  guide: <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12Z"/></g>,
};

const NON_TECH_COLORS: Record<string, string> = {
  sales: '#d97706',
  research: '#3b82f6',
  speaking: '#ec4899',
  leadership: '#c8a15a',
  problem: '#10b981',
  aptitude: '#8b5cf6',
  planning: '#06b6d4',
  seo: '#f97316',
  mentorship: '#a78bfa',
  guide: '#2dd4bf',
};

const TECH_IDS = new Set(['python','ponytail','opencv','numpy','pandas','sklearn','fastapi','django','flask','react','html5','css3','javascript','typescript','mongodb','postgresql','tailwind','git','github','githubactions','vscode','vercel','claude','opencode','mcp','agentskills','docker','linux','bash','postman','playwright','threejs','framermotion','webaudio']);

export function SkillMark({ id, size = 18 }: { id: string; size?: number }) {
  if (id === 'javascript-typescript') {
    return (
      <span className="inline-flex shrink-0 items-center -space-x-1" aria-label="JavaScript and TypeScript" role="img">
        <TechMark id="javascript" size={size} />
        <TechMark id="typescript" size={size} />
      </span>
    );
  }
  if (id in CUSTOM || TECH_IDS.has(id)) return <TechMark id={id} size={size} />;
  const extra = EXTRA_TECH[id];
  if (extra) {
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} aria-label={extra.title} role="img" style={{ color: extra.color, flexShrink: 0 }}>
        <path fill="currentColor" d={extra.path} />
      </svg>
    );
  }
  const glyph = GLYPHS[id];
  const color = NON_TECH_COLORS[id] ?? 'var(--accent)';
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false" style={{ color, flexShrink: 0 }}>
      {glyph ?? <g fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="5" y="5" width="14" height="14" rx="2" transform="rotate(45 12 12)"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></g>}
    </svg>
  );
}
