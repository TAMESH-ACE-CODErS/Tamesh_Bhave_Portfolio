export interface FallbackGitHubUser {
  login: string;
  name: string;
  publicRepos: number;
  followers: number;
  avatar: string;
}

export const GITHUB_FALLBACK = {
  user: {
    login: 'TAMESH-ACE-CODErS',
    name: 'Tamesh Bhave',
    publicRepos: 12,
    followers: 0,
    avatar: 'https://github.com/TAMESH-ACE-CODErS.png',
  },
  events: [
    { id: 1, type: 'PushEvent', repo: 'portfolio', created_at: '2026-11-28T10:12:00Z' },
    { id: 2, type: 'PushEvent', repo: 'aurel', created_at: '2026-11-21T18:40:00Z' },
  ],
  commits: [
    { sha: 'a1b2c3d', message: 'feat: ship portfolio updates', date: '2026-11-28', repo: 'portfolio' },
    { sha: 'b2c3d4e', message: 'feat: improve 3D hero interactions', date: '2026-11-21', repo: 'aurel' },
  ],
  repos: [
    { name: 'portfolio', description: 'DARK APEX — immersive 3D interactive portfolio', language: 'TypeScript', stars: 0 },
    { name: 'aurel', description: 'Ultra-premium cafe demo with 3D model', language: 'TypeScript', stars: 0 },
  ],
  heatmap: { total: 0, weeks: [] as Array<{ contributionDays: Array<{ date: string; count: number; level: number }> }> },
};
