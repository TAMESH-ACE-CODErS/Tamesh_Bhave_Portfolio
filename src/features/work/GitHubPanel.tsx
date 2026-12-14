import { useGitHub } from '../../hooks/useGitHub';
import GitHubHeatmap from '../../components/github/GitHubHeatmap';

export default function GitHubPanel() {
  const { loading, user, commits, repos, source } = useGitHub();

  if (loading && !user) {
    return <div className="border-t py-8 text-sm" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>Loading GitHub telemetry…</div>;
  }
  if (!user) return null;

  const label = source === 'live' ? 'Live GitHub telemetry' : source === 'cache' ? 'Cached GitHub telemetry (auto-refreshes)' : 'Fallback GitHub telemetry';

  return (
    <div className="space-y-6 border-t py-8" style={{ borderColor: 'var(--border)' }}>
      <div className="flex flex-wrap items-center gap-4">
        <img src={user.avatar} alt={user.login} className="h-16 w-16 rounded-full border" style={{ borderColor: 'var(--border)' }} />
        <div>
          <p className="font-display text-3xl" style={{ color: 'var(--accent)' }}>{user.login}</p>
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            {label} · {user.publicRepos} public repos · {user.followers} followers
          </p>
        </div>
        <a href={`https://github.com/${user.login}`} target="_blank" rel="noopener noreferrer" className="ml-auto rounded-full border px-3 py-1.5 font-telemetry text-[9px] uppercase tracking-[0.18em] transition-colors hover:border-[var(--accent)]" style={{ borderColor: 'var(--border)', color: 'var(--text)' }}>
          Open GitHub ↗
        </a>
      </div>

      <GitHubHeatmap login={user.login} />

      {commits.length > 0 && (
        <div>
          <h4 className="mb-3 text-xs uppercase tracking-[0.25em]" style={{ color: 'var(--muted)' }}>Recent commits</h4>
          <ul className="space-y-2">
            {commits.slice(0, 6).map((c) => (
              <li key={`${c.repo}-${c.sha}-${c.date}`} className="flex flex-wrap items-baseline justify-between gap-3 text-xs" style={{ color: 'var(--text)' }}>
                <span className="font-mono" style={{ color: 'var(--accent)' }}>{c.sha}</span>
                <span className="min-w-0 flex-1">{c.message}</span>
                <span style={{ color: 'var(--muted)' }}>{c.repo} · {c.date}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {repos.length > 0 && (
        <div>
          <h4 className="mb-3 text-xs uppercase tracking-[0.25em]" style={{ color: 'var(--muted)' }}>Recent public repos</h4>
          <div className="flex flex-wrap gap-2">
            {repos.map((r) => (
              <a key={r.name} href={r.url} target="_blank" rel="noopener noreferrer" className="rounded-full border px-3 py-1.5 text-xs transition-colors hover:border-[var(--accent)]" style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}>
                {r.name} <span style={{ color: 'var(--muted)' }}>· {r.language} · ★ {r.stars}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
