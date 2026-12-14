import { useMemo, useState } from 'react';
import { useGitHub } from '../../hooks/useGitHub';
import { useTheme } from '../../theme/ThemeContext';

type Day = { date: string; count: number; level?: number };

function toLevel(count: number, max: number): number {
  if (count <= 0) return 0;
  if (max <= 1) return 4;
  const r = count / max;
  if (r <= 0.25) return 1;
  if (r <= 0.5) return 2;
  if (r <= 0.75) return 3;
  return 4;
}

function fmtDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function GitHubHeatmap({ login }: { login: string }) {
  const { theme } = useTheme();
  const { heatmap, source } = useGitHub();
  const [hover, setHover] = useState<Day | null>(null);
  const isDark = theme === 'dark';

  const days = useMemo(() => {
    const weeks = heatmap?.weeks ?? [];
    const flat: Day[] = [];
    for (const w of weeks) {
      for (const d of w.contributionDays ?? []) {
        flat.push({ date: d.date, count: d.count ?? 0, level: d.level });
      }
    }
    if (!flat.length && Array.isArray((heatmap as any)?.contributions)) {
      for (const d of (heatmap as any).contributions as Array<any>) {
        if (d?.date) flat.push({ date: d.date, count: Number(d.count || 0), level: d.level });
      }
    }
    return flat.slice(-371);
  }, [heatmap]);

  const weeks = useMemo(() => {
    const out: Day[][] = [];
    for (let i = 0; i < days.length; i += 7) out.push(days.slice(i, i + 7));
    while (out.length < 53) out.unshift([]);
    return out.slice(-53);
  }, [days]);

  const max = useMemo(() => days.reduce((m, d) => Math.max(m, d.count), 0), [days]);
  const total = heatmap?.total ?? days.reduce((a, d) => a + d.count, 0);

  const empty = isDark ? '#14181F' : '#CBD8D4';
  const emptyBorder = isDark ? '#1E242D' : '#B7C9C4';
  const palette = isDark
    ? ['#14181F', '#1f6f5b', '#2ea66f', '#d6b25e', '#7de3c5']
    : ['#D5E3DF', '#9FD8CC', '#2DD4BF', '#0F766E', '#064E3B'];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs uppercase tracking-[0.25em]" style={{ color: 'var(--muted)' }}>Contribution heatmap</h4>
        <p className="font-telemetry text-[9px] uppercase tracking-[0.18em]" style={{ color: 'var(--muted)' }}>
          {total > 0 ? `${total.toLocaleString()} contributions (last year)` : `Live contributions for ${login}`} · {source}
        </p>
      </div>

      <div className="relative overflow-x-auto rounded-sm border p-3" style={{ borderColor: isDark ? 'var(--border)' : '#B7C9C4', background: isDark ? 'rgba(10,12,16,0.72)' : '#D5E3DF' }}>
        {days.length > 0 ? (
          <div className="inline-flex gap-[3px]" onMouseLeave={() => setHover(null)}>
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {Array.from({ length: 7 }).map((_, di) => {
                  const d = week[di];
                  const level = d ? (typeof d.level === 'number' ? d.level : toLevel(d.count, max)) : 0;
                  const color = d ? (palette[level] ?? palette[1]) : empty;
                  return (
                    <button
                      key={di}
                      type="button"
                      className="h-[10px] w-[10px] rounded-[2px] border transition-transform hover:scale-125 focus:scale-125 focus:outline-none"
                      style={{ background: color, borderColor: d && d.count > 0 ? (isDark ? 'rgba(125,227,197,0.25)' : 'rgba(6,78,59,0.25)') : emptyBorder, boxShadow: d && d.count > 2 && isDark ? '0 0 8px rgba(125,227,197,0.18)' : 'none' }}
                      onMouseEnter={() => d && setHover(d)}
                      onFocus={() => d && setHover(d)}
                      aria-label={d ? `${d.count} contributions on ${fmtDate(d.date)}` : 'No contribution data'}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        ) : (
          <img
            src={`https://ghchart.rshah.org/${isDark ? '40c463' : '0f766e'}/${login}`}
            alt={`${login} GitHub contribution heatmap`}
            className="w-full max-w-3xl rounded-sm"
            style={{ filter: isDark ? 'invert(1) hue-rotate(180deg) brightness(0.9) contrast(1.05)' : 'saturate(0.85) contrast(1.08) brightness(0.95)', background: isDark ? '#0b0f14' : '#D5E3DF' }}
            loading="lazy"
          />
        )}

        {hover && (
          <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-md border px-2.5 py-1.5 text-[10px] shadow-lg" style={{ background: isDark ? '#0b0f14' : '#f4fbf9', borderColor: isDark ? '#2a3a36' : '#0f766e55', color: isDark ? '#eceae6' : '#0b2523' }}>
            <span style={{ color: isDark ? '#7de3c5' : '#0f766e', fontWeight: 700 }}>{hover.count}</span>{' '}
            contribution{hover.count === 1 ? '' : 's'} on {fmtDate(hover.date)}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 font-telemetry text-[8px] uppercase tracking-[0.16em]" style={{ color: 'var(--muted)' }}>
        <span>Less</span>
        {palette.map((c, i) => <span key={i} className="h-[9px] w-[9px] rounded-[2px] border" style={{ background: c, borderColor: emptyBorder }} />)}
        <span>More</span>
        <span className="ml-auto">{days.length > 0 ? 'Hover a day for exact count' : 'Live heatmap image (hover tooltip available when API data loads)'}</span>
      </div>
    </div>
  );
}
