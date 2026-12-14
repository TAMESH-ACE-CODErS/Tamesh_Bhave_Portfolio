import { useEffect, useState } from 'react';
import { GITHUB_FALLBACK, type FallbackGitHubUser } from '../lib/fallbacks';

interface GitHubEvent {
  id: number | string;
  type: string;
  repo: string;
  created_at: string;
}

interface GitHubCommit {
  sha: string;
  message: string;
  date: string;
  repo: string;
}

interface GitHubRepo {
  name: string;
  description: string;
  language: string;
  stars: number;
  url: string;
}

interface GitHubHeatmapDay { date: string; count: number; level?: number }
interface GitHubHeatmapWeek { contributionDays: GitHubHeatmapDay[] }
export interface GitHubHeatmap {
  total: number;
  weeks: GitHubHeatmapWeek[];
}

interface GitHubState {
  loading: boolean;
  user: FallbackGitHubUser | null;
  events: GitHubEvent[];
  commits: GitHubCommit[];
  repos: GitHubRepo[];
  heatmap: GitHubHeatmap | null;
  source: 'live' | 'cache' | 'fallback';
}

const CACHE_KEY = 'tamesh_github_live_v2';
const CACHE_TTL = 1000 * 60 * 30; // 30 min

const FALLBACK_STATE: GitHubState = {
  loading: false,
  user: GITHUB_FALLBACK.user,
  events: GITHUB_FALLBACK.events,
  commits: GITHUB_FALLBACK.commits,
  repos: GITHUB_FALLBACK.repos.map((r) => ({ ...r, url: `https://github.com/TAMESH-ACE-CODErS/${r.name}` })),
  heatmap: GITHUB_FALLBACK.heatmap ?? null,
  source: 'fallback',
};

function readCache(): GitHubState | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; data: Omit<GitHubState, 'loading'> };
    if (!parsed?.at || !parsed?.data) return null;
    if (Date.now() - parsed.at > CACHE_TTL) return { ...parsed.data, loading: false, source: 'cache' };
    return { ...parsed.data, loading: false, source: 'cache' };
  } catch {
    return null;
  }
}

function writeCache(data: Omit<GitHubState, 'loading'>) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data })); } catch { /* ignore */ }
}

function normalizeHeatmap(heatmapRes: any): GitHubHeatmap | null {
  if (!heatmapRes) return null;
  // jogruber format: { total: {lastYear: n, ...}, contributions: [ {date,count,level} ... ] }
  if (Array.isArray(heatmapRes.contributions)) {
    const days: GitHubHeatmapDay[] = heatmapRes.contributions
      .filter((d: any) => d?.date)
      .map((d: any) => ({ date: String(d.date), count: Number(d.count || 0), level: typeof d.level === 'number' ? d.level : undefined }));
    const weeks: GitHubHeatmapWeek[] = [];
    for (let i = 0; i < days.length; i += 7) weeks.push({ contributionDays: days.slice(i, i + 7) });
    let total = 0;
    if (heatmapRes.total && typeof heatmapRes.total === 'object') {
      const vals = Object.values(heatmapRes.total as Record<string, number>).map((v) => Number(v) || 0);
      total = vals.length ? (heatmapRes.total.lastYear ?? vals[vals.length - 1]) : 0;
    } else {
      total = days.reduce((a, d) => a + d.count, 0);
    }
    return { total: Number(total) || 0, weeks };
  }
  // Graph-like shape: { weeks: [{ contributionDays:[{date,count}]}], total }
  if (Array.isArray(heatmapRes.weeks)) {
    const weeks: GitHubHeatmapWeek[] = heatmapRes.weeks.map((w: any) => ({
      contributionDays: Array.isArray(w?.contributionDays)
        ? w.contributionDays.map((d: any) => ({ date: String(d.date), count: Number(d.contributionCount ?? d.count ?? 0) }))
        : [],
    }));
    const total = Number(heatmapRes.total) || weeks.flatMap((w) => w.contributionDays).reduce((a, d) => a + d.count, 0);
    return { total, weeks };
  }
  return null;
}

export function useGitHub(): GitHubState {
  const [state, setState] = useState<GitHubState>(() => {
    const cached = typeof window !== 'undefined' ? readCache() : null;
    return cached ?? { loading: true, user: null, events: [], commits: [], repos: [], heatmap: null, source: 'fallback' };
  });

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);

    const run = async () => {
      try {
        const [userRes, eventsRes, reposRes, heatmapRes] = await Promise.all([
          fetch('https://api.github.com/users/TAMESH-ACE-CODErS', { signal: controller.signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch('https://api.github.com/users/TAMESH-ACE-CODErS/events/public?per_page=20', { signal: controller.signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch('https://api.github.com/users/TAMESH-ACE-CODErS/repos?sort=updated&per_page=6', { signal: controller.signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch('https://github-contributions-api.jogruber.de/v4/TAMESH-ACE-CODErS?y=last', { signal: controller.signal }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        ]);

        if (!userRes) {
          const cached = readCache();
          setState(cached ?? FALLBACK_STATE);
          return;
        }

        const events: GitHubEvent[] = Array.isArray(eventsRes)
          ? eventsRes.slice(0, 8).map((e: any) => ({ id: e.id, type: e.type, repo: e.repo?.name?.replace('TAMESH-ACE-CODErS/', '') ?? e.repo?.name ?? 'repo', created_at: e.created_at }))
          : FALLBACK_STATE.events;

        const commits: GitHubCommit[] = Array.isArray(eventsRes)
          ? eventsRes
              .filter((e: any) => e.type === 'PushEvent' && Array.isArray(e.payload?.commits))
              .flatMap((e: any) => e.payload.commits.map((c: any) => ({
                sha: String(c.sha || '').slice(0, 7),
                message: String(c.message || 'commit').split('\n')[0].slice(0, 72),
                date: String(e.created_at || '').slice(0, 10),
                repo: String(e.repo?.name || '').replace('TAMESH-ACE-CODErS/', ''),
              })))
              .filter((c: GitHubCommit) => c.sha)
              .slice(0, 6)
          : FALLBACK_STATE.commits;

        const repos: GitHubRepo[] = Array.isArray(reposRes)
          ? reposRes.slice(0, 6).map((r: any) => ({
              name: r.name,
              description: r.description || 'Public repository',
              language: r.language || 'Code',
              stars: r.stargazers_count ?? 0,
              url: r.html_url || `https://github.com/TAMESH-ACE-CODErS/${r.name}`,
            }))
          : FALLBACK_STATE.repos;

        const heatmap = normalizeHeatmap(heatmapRes) ?? FALLBACK_STATE.heatmap ?? null;

        const next: GitHubState = {
          loading: false,
          user: {
            login: userRes.login,
            name: userRes.name || 'Tamesh Bhave',
            publicRepos: userRes.public_repos ?? 0,
            followers: userRes.followers ?? 0,
            avatar: userRes.avatar_url || 'https://github.com/TAMESH-ACE-CODErS.png',
          },
          events: events.length ? events : FALLBACK_STATE.events,
          commits: commits.length ? commits : FALLBACK_STATE.commits,
          repos: repos.length ? repos : FALLBACK_STATE.repos,
          heatmap,
          source: 'live',
        };
        setState(next);
        const { loading: _loading, ...cacheData } = next;
        writeCache(cacheData);
      } catch {
        const cached = readCache();
        setState(cached ?? FALLBACK_STATE);
      } finally {
        window.clearTimeout(timer);
      }
    };

    void run();
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, []);

  return state;
}
