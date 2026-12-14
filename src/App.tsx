import { useEffect, useState } from 'react';
import { ThemeProvider, useTheme } from './theme/ThemeContext';
import { IntroReel } from './components/reels/IntroReel';
import { ThemeReel } from './components/reels/ThemeReel';
import TopNav from './components/layout/TopNav';
import QuoteTicker from './components/layout/QuoteTicker';
import Sanctuary from './components/sanctuary/Sanctuary';
import AdminPanel from './features/admin/AdminPanel';
import { Footer } from './components/layout/Footer';
import SocialDock from './components/layout/SocialDock';
import Hero from './components/hero/Hero';
import WorkShowcase from './features/work/WorkShowcase';
import Credentials from './features/credentials/Credentials';
import Bookshelf from './features/bookshelf/Bookshelf';
import SocialMatrix from './features/social/SocialMatrix';
import ContactDesk from './features/social/ContactDesk';
import QuotesWall from './features/social/QuotesWall';
import InquirePage from './features/inquire/InquirePage';
import { HeroStageProvider } from './components/hero/HeroStageContext';
import { JsonLd } from './seo/JsonLd';
import { audioEngine } from './audio/AudioEngine';
import type { AppRoute } from './lib/types';

type Route = AppRoute;

function readRoute(): Route {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/sanctuary') return 'sanctuary';
  if (path === '/admin') return 'admin';
  if (path === '/inquire') return 'inquire';
  return 'home';
}

function navigate(path: Route) {
  const target = path === 'home' ? '/' : `/${path}`;
  if (window.location.pathname !== target) window.history.pushState({}, '', target);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

function scrollToHash(hash: string, attempt = 0) {
  const id = hash.replace(/^#/, '');
  if (!id) return;
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (attempt < 24) window.requestAnimationFrame(() => scrollToHash(hash, attempt + 1));
}

export default function App() {
  return (
    <ThemeProvider>
      <Shell />
    </ThemeProvider>
  );
}

function Shell() {
  const { theme } = useTheme();
  const [introDone, setIntroDone] = useState(false);
  const [homeReady, setHomeReady] = useState(false);
  const [route, setRoute] = useState<Route>(() => (typeof window !== 'undefined' ? readRoute() : 'home'));

  useEffect(() => {
    const onPop = () => setRoute(readRoute());
    window.addEventListener('popstate', onPop);
    if (window.location.pathname === '/sanctuary.html') window.history.replaceState({}, '', '/sanctuary');
    if (window.location.pathname === '/admin.html') window.history.replaceState({}, '', '/admin');
    onPop();
    const hash = window.location.hash;
    if (hash) setTimeout(() => scrollToHash(hash), 0);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (route !== 'home') return;
    const hash = window.location.hash;
    if (hash) {
      window.requestAnimationFrame(() => scrollToHash(hash));
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [route]);

  const onNavigate = (next: Route, hash?: string) => {
    if (hash) {
      const target = `/#${hash.replace(/^#/, '')}`;
      window.history.pushState({}, '', target);
      setRoute('home');
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.requestAnimationFrame(() => scrollToHash(hash));
      return;
    }
    navigate(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    // Intro audio is triggered by the IntroReel on mount; skip is handled inside the reel (hard stop).
  }, [introDone, theme]);

  // Defer heavy home mounts (3D/canvas alpha-key/GitHub fetch) until intro exits so the reel owns the frame budget.
  useEffect(() => {
    if (!introDone) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    let idleId: number | null = null;
    let t: number | null = null;
    const mount = () => setHomeReady(true);
    if (typeof w.requestIdleCallback === 'function') {
      idleId = w.requestIdleCallback(mount, { timeout: 120 });
    } else {
      t = window.setTimeout(mount, 0);
    }
    return () => {
      if (idleId !== null && typeof w.cancelIdleCallback === 'function') w.cancelIdleCallback(idleId);
      if (t !== null) window.clearTimeout(t);
    };
  }, [introDone]);

  return (
    <>
      <JsonLd />
      <IntroReel theme={theme} open={!introDone} onDone={() => { audioEngine.stopReel(); setIntroDone(true); }} />
      <ThemeReel />

      <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text)' }}>
        <TopNav route={route} onNavigate={onNavigate} />

        {route === 'home' ? (
          homeReady ? (
            <HeroStageProvider>
              <main className="pt-24">
                <QuoteTicker />
                <Hero onInquire={() => onNavigate('inquire')} />
                <WorkShowcase />
                <Credentials />
                <Bookshelf />
                <SocialMatrix />
                <ContactDesk onInquire={() => onNavigate('inquire')} />
                <QuotesWall />
              </main>
            </HeroStageProvider>
          ) : (
            <main className="pt-24" aria-busy="true" aria-label="Loading portfolio">
              <div style={{ minHeight: '140vh', background: 'var(--bg)' }} />
            </main>
          )
        ) : route === 'sanctuary' ? (
          <main className="pt-20">
            <Sanctuary onBack={() => onNavigate('home', 'contact')} />
          </main>
        ) : route === 'inquire' ? (
          <main className="pt-20">
            <InquirePage onBack={() => onNavigate('home', 'contact')} />
          </main>
        ) : (
          <main className="pt-20">
            <AdminPanel onExit={() => onNavigate('home','contact')} />
          </main>
        )}

        <Footer />
        <SocialDock />
      </div>
    </>
  );
}
