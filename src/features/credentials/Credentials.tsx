import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { motion } from 'framer-motion';
import Modal from '../../components/ui/Modal';
import ScriptText from '../../components/ui/ScriptText';
import { CERTIFICATES } from './certificates';

export default function Credentials() {
  const [selected, setSelected] = useState<string | null>(null);
  const selectedCert = useMemo(() => CERTIFICATES.find((c) => c.id === selected) ?? null, [selected]);

  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const halfRef = useRef(0);
  const draggingRef = useRef(false);
  const dragRef = useRef<{ x: number; startOffset: number; moved: number; id: number } | null>(null);
  const movedRef = useRef(0);
  const suppressClickRef = useRef(false);
  const lastInteractRef = useRef(0);

  const measure = () => {
    const track = trackRef.current;
    if (!track) return;
    const first = track.children[0] as HTMLElement | undefined;
    halfRef.current = first ? first.offsetWidth : 0;
  };

  const apply = () => {
    const track = trackRef.current;
    const half = halfRef.current;
    if (!track || half <= 0) return;
    let value = offsetRef.current % half;
    if (value < 0) value += half;
    offsetRef.current = value;
    track.style.transform = `translate3d(${-value}px, 0, 0)`;
  };

  useEffect(() => {
    measure();
    const onResize = () => measure();
    window.addEventListener('resize', onResize);
    let raf = 0;
    const tick = () => {
      const now = performance.now();
      if (!draggingRef.current && now - lastInteractRef.current > 1600) {
        offsetRef.current += 0.55;
        apply();
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    const ro = typeof ResizeObserver !== 'undefined' && trackRef.current ? new ResizeObserver(() => measure()) : null;
    if (ro && trackRef.current) ro.observe(trackRef.current);
    const t = window.setTimeout(measure, 400);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.clearTimeout(t);
      ro?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const onWheel = (e: WheelEvent) => {
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!horizontal) return;
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      offsetRef.current += delta * 1.15;
      lastInteractRef.current = performance.now();
      apply();
    };
    viewport.addEventListener('wheel', onWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    draggingRef.current = true;
    movedRef.current = 0;
    const drag = { x: e.clientX, startOffset: offsetRef.current, moved: 0, id: e.pointerId };
    dragRef.current = drag;
    lastInteractRef.current = performance.now();

    // Track on the window (not pointer capture on the viewport) so a clean
    // tap still delivers its click to the card button underneath.
    const move = (ev: PointerEvent) => {
      if (!draggingRef.current || ev.pointerId !== drag.id) return;
      const dx = ev.clientX - drag.x;
      drag.moved = Math.max(drag.moved, Math.abs(dx));
      movedRef.current = drag.moved;
      offsetRef.current = drag.startOffset - dx;
      lastInteractRef.current = performance.now();
      apply();
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== drag.id) return;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      draggingRef.current = false;
      dragRef.current = null;
      lastInteractRef.current = performance.now();
      if (drag.moved > 6) {
        suppressClickRef.current = true;
        window.setTimeout(() => { suppressClickRef.current = false; }, 0);
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const handleOpen = (id: string) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setSelected(id);
  };

  return (
    <section id="credentials" className="mx-auto max-w-7xl scroll-mt-28 px-6 py-28">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 font-telemetry text-xs uppercase tracking-[0.35em]" style={{ color: 'var(--accent)' }}>
            02 — Credentials & Client Proof
          </p>
          <h2 className="font-display text-5xl">The Ledger</h2>
        </div>
        {CERTIFICATES.length > 0 && (
          <p className="font-telemetry text-[10px] uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
            {String(CERTIFICATES.length).padStart(2, '0')} documents · auto-indexed
          </p>
        )}
      </div>

      {CERTIFICATES.length === 0 ? (
        <div className="border-t py-10 text-center" style={{ borderColor: 'var(--border)' }}>
          <p className="font-display text-3xl" style={{ color: 'var(--accent)' }}>Credentials vault awaiting archival</p>
          <p className="mt-3 text-sm" style={{ color: 'var(--muted)' }}>
            Drop certificate imagery into <code>src/assets/certificates/</code> to populate this loop.
          </p>
        </div>
      ) : (
        <>
          <div
            ref={viewportRef}
            className="cursor-grab overflow-hidden active:cursor-grabbing"
            style={{ touchAction: 'pan-y' }}
            onPointerDown={onPointerDown}
            aria-label="Certificate rail. Drag or swipe to move, tap a document to open it."
          >
            <div ref={trackRef} className="flex w-max will-change-transform">
              {[0, 1].map((copy) => (
                <div key={copy} className="flex gap-6 pr-6" aria-hidden={copy === 1 ? true : undefined}>
                  {CERTIFICATES.map((cert) => (
                    <motion.button
                      key={`${cert.id}-${copy}`}
                      type="button"
                      tabIndex={copy === 1 ? -1 : undefined}
                      onClick={() => handleOpen(cert.id)}
                      whileHover={{ y: -5, scale: 1.01 }}
                      className="group w-72 shrink-0 select-none border p-4 text-left transition-colors duration-300 hover:border-[var(--accent)]"
                      style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
                      aria-label={`${cert.title} — open certificate`}
                    >
                      <div className="relative h-40 overflow-hidden border" style={{ borderColor: 'var(--border)', background: 'var(--bg-elev)' }}>
                        <img src={cert.src} alt={cert.title} loading="lazy" draggable={false} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                        <span
                          className="absolute left-2 top-2 rounded-full border px-2 py-0.5 font-telemetry text-[8px] uppercase tracking-[0.16em]"
                          style={{ borderColor: 'var(--border)', background: 'var(--nav-bg)', color: 'var(--accent)' }}
                        >
                          {cert.category}
                        </span>
                      </div>
                      <p className="mt-4 line-clamp-2 font-display text-xl leading-tight" style={{ color: 'var(--text)' }}>{cert.title}</p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <ScriptText className="block font-script text-xl" style={{ color: 'var(--muted)' }}>{cert.scriptDate}</ScriptText>
                        <span className="font-telemetry text-[9px] uppercase tracking-[0.16em]" style={{ color: 'var(--accent)' }}>Open ↗</span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <p className="mt-4 text-center font-telemetry text-[9px] uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
            Drag / swipe to move · horizontal wheel to scroll · tap to open
          </p>
        </>
      )}

      <Modal open={!!selectedCert} onClose={() => setSelected(null)}>
        {selectedCert && (
          <div>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-telemetry text-[9px] uppercase tracking-[0.22em]" style={{ color: 'var(--accent)' }}>{selectedCert.category}</p>
                <h3 className="mt-1 font-display text-2xl">{selectedCert.title}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="text-xs uppercase tracking-[0.2em]">Close</button>
            </div>
            <img src={selectedCert.src} alt={selectedCert.title} className="max-h-[62vh] w-full border object-contain" style={{ borderColor: 'var(--border)', background: 'var(--bg-elev)' }} />
            <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
              {selectedCert.title} — {selectedCert.category}. Issued {selectedCert.scriptDate}.
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <ScriptText className="block font-script text-3xl" style={{ color: 'var(--accent)' }}>{selectedCert.scriptDate}</ScriptText>
              <a href={selectedCert.src} target="_blank" rel="noopener noreferrer" className="font-telemetry text-[10px] uppercase tracking-[0.18em] underline underline-offset-4" style={{ color: 'var(--text)' }}>
                Open full size ↗
              </a>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
