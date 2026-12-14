import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../theme/ThemeContext';
import { useScrollSpy } from '../../hooks/useScrollSpy';
import CosmicToggle from '../ui/CosmicToggle';
import type { AppRoute } from '../../lib/types';

const LINKS = [
  { id: 'hero', href: '#hero', label: 'Apex', code: '00' },
  { id: 'work', href: '#work', label: 'Work', code: '01' },
  { id: 'credentials', href: '#credentials', label: 'Credentials', code: '02' },
  { id: 'mindset', href: '#mindset', label: 'Skills & Books', code: '03' },
  { id: 'contact', href: '#contact', label: 'Connect & Sheet', code: '04' },
] as const;

const SECTION_IDS = LINKS.map((link) => link.id);

const ROUTES = [
  { id: 'inquire', label: 'Inquire' },
  { id: 'sanctuary', label: 'Sanctuary' },
] as const;

const ROUTE_STATUS: Record<Exclude<AppRoute, 'home'>, string> = {
  inquire: 'INQUIRE · CONNECT',
  sanctuary: 'SANCTUARY · PRIVATE',
  admin: 'ADMIN · CONSOLE',
};

function RouteButton({ id, label, route, onClick, className }: { id: AppRoute; label: string; route: AppRoute; onClick: () => void; className: string }) {
  const active = route === id;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border font-telemetry uppercase transition-colors hover:border-[var(--accent)] ${className}`}
      style={{
        borderColor: active ? 'var(--accent)' : 'var(--border)',
        color: active ? 'var(--text)' : 'var(--muted)',
        background: active ? 'var(--accent-soft)' : 'transparent',
      }}
    >
      {label}
    </button>
  );
}

export default function TopNav({ onNavigate, route = 'home' }: { onNavigate?: (route: AppRoute, hash?: string) => void; route?: AppRoute } = {}) {
  const { theme, toggleTheme, isTransitioning } = useTheme();
  const { active, progress } = useScrollSpy(SECTION_IDS);
  const activeLink = LINKS.find((link) => link.id === active) ?? LINKS[0];
  const percent = Math.round(progress * 100);
  const [mobileOpen, setMobileOpen] = useState(false);

  const goToSection = (hash: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate?.('home', hash);
  };

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-[70] border-b"
      style={{ background: 'var(--nav-bg)', borderColor: 'var(--border)' }}
      initial={{ y: -56, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, delay: 0.1, ease: 'easeOut' }}
    >
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <a href="#hero" onClick={goToSection('#hero')} className="flex shrink-0 items-center gap-2.5" aria-label="DARK APEX - back to top">
          <svg viewBox="0 0 64 64" className="h-6 w-6" aria-hidden="true">
            <defs>
              <linearGradient id="nav-onyx" x1="0" y1="0" x2="0.85" y2="1">
                <stop offset="0%" stopColor="#1a1a24" />
                <stop offset="52%" stopColor="#08080d" />
                <stop offset="100%" stopColor="#14141c" />
              </linearGradient>
              <linearGradient id="nav-silver" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f4f2ec" />
                <stop offset="45%" stopColor="#c9c6bd" />
                <stop offset="100%" stopColor="#8f8c84" />
              </linearGradient>
            </defs>
            <g transform="rotate(45 32 32)">
              <rect x="15.2" y="15.2" width="33.6" height="33.6" rx="1.2" fill="url(#nav-onyx)" stroke="url(#nav-silver)" strokeWidth="2.4" />
              <rect x="20.4" y="20.4" width="23.2" height="23.2" rx="0.6" fill="none" stroke="#c9c6bd" strokeOpacity="0.32" strokeWidth="0.9" />
              <path d="M32 24.5 39.5 39.5 h-15Z" fill="#050507" stroke="#c9c6bd" strokeOpacity="0.55" strokeWidth="0.9" strokeLinejoin="round" />
            </g>
          </svg>
          <span className="font-display text-[10px] tracking-[0.24em] sm:text-[11px] sm:tracking-[0.3em]" style={{ color: 'var(--text)' }}>
            DARK APEX
          </span>
        </a>

        <nav className="hidden flex-1 items-center justify-center gap-1 md:flex" aria-label="Primary">
          {LINKS.map((link) => {
            const isActive = route === 'home' && activeLink.id === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={goToSection(link.href)}
                aria-current={isActive ? 'true' : undefined}
                className="relative rounded-full px-2.5 py-1.5 font-telemetry text-[9px] uppercase tracking-[0.16em] transition-colors lg:px-3 lg:text-[10px] lg:tracking-[0.18em]"
                style={{ color: isActive ? 'var(--text)' : 'var(--muted)' }}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 -z-10 rounded-full border"
                    style={{ background: 'var(--accent-soft)', borderColor: 'var(--accent)' }}
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  />
                )}
                <span className="mr-1.5 opacity-60">{link.code}</span>
                {link.label}
              </a>
            );
          })}
          {ROUTES.map((r) => (
            <RouteButton
              key={r.id}
              id={r.id}
              label={r.label}
              route={route}
              onClick={() => onNavigate?.(r.id)}
              className="shrink-0 px-2.5 py-1.5 text-[9px] tracking-[0.16em] lg:px-3 lg:text-[10px] lg:tracking-[0.18em]"
            />
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden items-center gap-2 sm:flex" aria-live="polite">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: 'var(--accent)', boxShadow: '0 0 10px var(--accent)' }}
            />
            <span className="font-telemetry text-[8px] uppercase tracking-[0.18em] lg:text-[9px] lg:tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
              {route === 'home' ? `${activeLink.code} - ${activeLink.label} · ${percent}%` : ROUTE_STATUS[route]}
            </span>
          </div>
          <CosmicToggle onToggle={toggleTheme} theme={theme} disabled={isTransitioning} />
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="grid h-8 w-8 place-items-center rounded-full border md:hidden"
            style={{ borderColor: mobileOpen ? 'var(--accent)' : 'var(--border)', color: 'var(--text)', background: mobileOpen ? 'var(--accent-soft)' : 'transparent' }}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {mobileOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav id="mobile-nav" className="border-t px-4 py-3 md:hidden" style={{ borderColor: 'var(--border)', background: 'var(--nav-bg)' }} aria-label="Primary mobile">
          <div className="grid grid-cols-2 gap-2">
            {LINKS.map((link) => {
              const isActive = route === 'home' && activeLink.id === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={goToSection(link.href)}
                  aria-current={isActive ? 'true' : undefined}
                  className="flex items-center gap-2 rounded-full border px-3 py-2 font-telemetry text-[9px] uppercase tracking-[0.14em] sm:text-[10px] sm:tracking-[0.16em]"
                  style={{
                    color: isActive ? 'var(--text)' : 'var(--muted)',
                    background: isActive ? 'var(--accent-soft)' : 'transparent',
                    borderColor: isActive ? 'var(--accent)' : 'var(--border)',
                  }}
                >
                  <span className="opacity-60">{link.code}</span>
                  {link.label}
                </a>
              );
            })}
            {ROUTES.map((r) => (
              <RouteButton
                key={r.id}
                id={r.id}
                label={r.label}
                route={route}
                onClick={() => { setMobileOpen(false); onNavigate?.(r.id); }}
                className="px-3 py-2 text-[9px] tracking-[0.14em] sm:text-[10px] sm:tracking-[0.16em]"
              />
            ))}
          </div>
        </nav>
      )}

      <div className="relative h-[2px] w-full" style={{ background: 'var(--border)' }} aria-hidden>
        <motion.div
          className="absolute inset-y-0 left-0"
          style={{ background: 'linear-gradient(90deg, var(--accent), var(--silver))', boxShadow: '0 0 12px var(--accent)' }}
          animate={{ width: `${route === 'home' ? Math.max(progress * 100, 1.5) : 100}%` }}
          transition={{ duration: 0.15, ease: 'linear' }}
        />
      </div>
    </motion.header>
  );
}

