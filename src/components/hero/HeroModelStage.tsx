import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaceCameraStage } from '../../3d/FaceCameraStage';
import { BodyCameraStage } from '../../3d/BodyCameraStage';
import { useHeroStage } from './HeroStageContext';
import { useTheme } from '../../theme/ThemeContext';
import { useInView } from '../../hooks/useInView';

/**
 * Floating 3D stage only (no in-hero placeholder box).
 * When Face/Body is active, the model stays pinned to the viewport and
 * rolls with scroll. Includes ENLARGE 3D fullscreen inspector.
 */
export default function HeroModelStage() {
  const { mode, setMode } = useHeroStage();
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const { ref: stageRef, inView } = useInView<HTMLDivElement>();
  const isDark = theme === 'dark';
  const isModel = mode === 'face' || mode === 'body';

  return (
    <>
      {/* No exit animation: the floating canvas must unmount immediately so
          the inspector never creates a second WebGL context. */}
      {isModel && !open && (
        <motion.div
          key={mode}
          ref={stageRef}
          className="pointer-events-auto fixed bottom-20 right-3 z-[60] h-[min(64vw,320px)] w-[min(56vw,260px)] sm:bottom-6 sm:right-6 sm:h-[min(46vw,430px)] sm:w-[min(38vw,340px)]"
          initial={{ opacity: 0, y: 24, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          aria-live="polite"
          aria-label={`3D model stage: ${mode}`}
        >
          <div className="pointer-events-none absolute inset-0" style={{ background: isDark ? 'radial-gradient(circle at 50% 62%, rgba(200,161,90,0.10), transparent 68%)' : 'radial-gradient(circle at 50% 62%, rgba(15,118,110,0.10), transparent 68%)' }} />
          <div className="absolute inset-0">
            {mode === 'face' && <FaceCameraStage active={inView} controls={true} enableZoom={true} />}
            {mode === 'body' && <BodyCameraStage active={inView} controls={true} enableZoom={true} />}
          </div>

          <div className="pointer-events-none absolute left-2 top-2 max-w-[calc(100%-88px)] truncate rounded-full border px-2 py-1 font-telemetry text-[8px] uppercase tracking-[0.18em]" style={{ borderColor: 'var(--border)', color: 'var(--muted)', background: 'var(--nav-bg)' }}>
            {mode === 'face' ? '3D Face · Scroll-Roll' : '3D Body · Scroll-Roll'}
          </div>

          <div className="absolute right-2 top-2 flex gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="min-h-[34px] shrink-0 rounded-full border px-2.5 py-1 font-telemetry text-[8px] uppercase tracking-[0.16em] transition-all hover:-translate-y-0.5"
              style={{ borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--nav-bg)' }}
              aria-label="Enlarge 3D model"
              title="Enlarge 3D model"
            >
              Enlarge 3D
            </button>
          </div>
        </motion.div>
      )}

      {open && isModel && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ background: 'rgba(0,0,0,0.74)' }}
          onClick={() => setOpen(false)}
        >
          <motion.div
            className="relative h-[min(86vh,900px)] w-[min(96vw,1200px)] overflow-hidden border"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
              style={{ borderColor: 'var(--border)', background: isDark ? 'radial-gradient(circle at 50% 35%, rgba(24,24,28,0.96), rgba(5,5,7,0.98))' : 'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.98), rgba(240,248,246,0.98))' }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="3D model inspector"
            >
              <div className="pointer-events-none absolute inset-0" style={{ background: isDark ? 'radial-gradient(circle at 50% 55%, rgba(200,161,90,0.08), transparent 60%)' : 'radial-gradient(circle at 50% 55%, rgba(15,118,110,0.08), transparent 60%)' }} />

              <div className="absolute inset-x-3 top-3 z-10 flex flex-col gap-2 sm:inset-x-4 sm:top-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="min-w-0 truncate rounded-full border px-3 py-1 font-telemetry text-[8px] uppercase tracking-[0.16em] sm:text-[9px] sm:tracking-[0.18em]" style={{ borderColor: 'var(--border)', color: 'var(--muted)', background: 'var(--nav-bg)' }}>
                    <span className="sm:hidden">3D · 360° · Zoom</span>
                    <span className="hidden sm:inline">3D Inspector · 360° Orbit · Zoom</span>
                  </span>
                  <button type="button" onClick={() => setOpen(false)} className="min-h-[38px] shrink-0 rounded-full border px-3.5 font-telemetry text-[9px] uppercase tracking-[0.16em]" style={{ borderColor: 'var(--border)', color: 'var(--text)', background: 'var(--surface)' }}>
                    Close
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => setMode('face')} className="min-h-[38px] shrink-0 rounded-full border px-3.5 font-telemetry text-[9px] uppercase tracking-[0.16em]" style={{ borderColor: mode === 'face' ? 'var(--accent)' : 'var(--border)', color: mode === 'face' ? 'var(--bg)' : 'var(--text)', background: mode === 'face' ? 'var(--accent)' : 'var(--surface)' }}>Face</button>
                  <button type="button" onClick={() => setMode('body')} className="min-h-[38px] shrink-0 rounded-full border px-3.5 font-telemetry text-[9px] uppercase tracking-[0.16em]" style={{ borderColor: mode === 'body' ? 'var(--accent)' : 'var(--border)', color: mode === 'body' ? 'var(--bg)' : 'var(--text)', background: mode === 'body' ? 'var(--accent)' : 'var(--surface)' }}>Body</button>
                </div>
              </div>

              <div className="absolute inset-0 pt-28 sm:pt-20">
                {mode === 'face' && <FaceCameraStage active={open} controls={true} enableZoom={true} minDistance={1.8} maxDistance={8} />}
                {mode === 'body' && <BodyCameraStage active={open} controls={true} enableZoom={true} minDistance={2.2} maxDistance={9} />}
              </div>

              <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
                <p className="font-telemetry text-[9px] uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
                  {mode === 'face' ? 'Face model · drag to orbit · scroll/pinch to zoom' : 'Body model · drag to orbit · scroll/pinch to zoom'}
                </p>
                <p className="font-telemetry text-[9px] uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>Tamesh Bhave · Samadhnya</p>
              </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
