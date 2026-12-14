import { useEffect, useState } from 'react';
import { useTheme } from '../../theme/ThemeContext';

const STREAM = [
  'Full-Stack & Applied AI Systems',
  'Real-Time OpenCV & MediaPipe Pipelines',
  'Interactive 3D Web Architecture',
  'High-Velocity Product Execution',
  'Co-Building AI Automation',
];

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const pad = (n: number) => String(n).padStart(2, '0');

function formatTime(d: Date): string {
  const h24 = d.getHours();
  const h12 = h24 % 12 || 12;
  return `${pad(h12)}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${h24 >= 12 ? 'PM' : 'AM'}`;
}

function formatDate(d: Date): string {
  return `${WEEKDAYS[d.getDay()]} • ${pad(d.getDate())} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/**
 * Isolated 1-second clock. Only this module re-renders on each tick, so the
 * hero, portrait and 3D scene never re-render from the clock.
 */
function LiveClock() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const label = isDark ? '#D4AF37' : '#0F766E';
  const timeColor = isDark ? '#F5D076' : '#B45309';
  const dateColor = isDark ? '#F3E8CF' : '#0B2523';
  const dot = isDark ? '#F5D076' : '#0F766E';
  const divider = isDark ? 'rgba(212,175,55,0.35)' : 'rgba(15,118,110,0.30)';

  return (
    <div className="grid grid-cols-2 items-stretch font-telemetry uppercase">
      {/* Left cell: local time */}
      <div className="flex min-w-0 flex-col gap-1 px-3 py-2.5">
        <span className="flex items-center gap-1.5 text-[7px] tracking-[0.22em] sm:text-[8px]" style={{ color: label }}>
          <span aria-hidden className="h-1 w-1 shrink-0 animate-pulse rounded-full" style={{ background: dot, boxShadow: `0 0 8px ${dot}` }} />
          Local Time • IST
        </span>
        <time
          dateTime={now.toISOString()}
          className="truncate text-[13px] font-semibold tabular-nums tracking-[0.06em] sm:text-sm"
          style={{ color: timeColor, textShadow: isDark ? '0 0 14px rgba(245,208,118,0.35)' : '0 0 12px rgba(180,83,9,0.18)' }}
        >
          {formatTime(now)}
        </time>
      </div>

      {/* Right cell: date */}
      <div className="flex min-w-0 flex-col gap-1 border-l px-3 py-2.5" style={{ borderColor: divider }}>
        <span className="text-[7px] tracking-[0.22em] sm:text-[8px]" style={{ color: label }}>Date • Calendar</span>
        <span className="truncate text-[11px] font-semibold tabular-nums tracking-[0.08em] sm:text-xs" style={{ color: dateColor }}>
          {formatDate(now)}
        </span>
      </div>
    </div>
  );
}

/**
 * Two-tier telemetry module under the hero portrait:
 * 1) live 12-hour clock + date in a gold-framed two-cell grid,
 * 2) left-to-right laser work/passion stream under a laser horizon.
 */
export default function PortraitTelemetry() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const frameBorder = isDark ? 'rgba(212,175,55,0.35)' : 'rgba(15,118,110,0.30)';
  const frameBg = isDark
    ? 'linear-gradient(90deg, rgba(212,175,55,0.08), #0B0B0E 50%, rgba(212,175,55,0.08))'
    : 'linear-gradient(90deg, rgba(15,118,110,0.08), #F4FBF9 50%, rgba(212,175,55,0.12))';
  const horizon = isDark
    ? 'linear-gradient(90deg, transparent, rgba(212,175,55,0.75), rgba(245,208,118,0.95), rgba(212,175,55,0.75), transparent)'
    : 'linear-gradient(90deg, transparent, rgba(15,118,110,0.55), rgba(212,175,55,0.85), rgba(15,118,110,0.55), transparent)';

  return (
    <div className="relative mt-3 w-full border" style={{ borderColor: frameBorder, background: frameBg }}>
      {/* Gold top hairline accent */}
      <span aria-hidden className="block h-px w-full" style={{ background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.85), transparent)' }} />

      <LiveClock />

      {/* Laser horizon divider */}
      <span
        aria-hidden
        className="block h-px w-full"
        style={{ background: horizon, boxShadow: isDark ? '0 0 10px rgba(212,175,55,0.55)' : '0 0 10px rgba(15,118,110,0.25)' }}
      />

      <div className="relative overflow-hidden" aria-label="Work, passion and craft stream">
        <div
          style={{
            maskImage: 'linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent)',
            WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent)',
          }}
        >
          <div className="laser-stream flex w-max items-center py-2">
            {[0, 1].map((set) => (
              <div key={set} className="flex items-center gap-6 pr-6" aria-hidden={set > 0}>
                {STREAM.map((item) => (
                  <span key={`${set}-${item}`} className="flex items-center gap-6 whitespace-nowrap font-telemetry text-[8px] uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
                    {item}
                    <span aria-hidden style={{ color: 'var(--accent)' }}>◆</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
