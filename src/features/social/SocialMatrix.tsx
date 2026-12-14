import ConnectionsFunnel from './ConnectionsFunnel';

export default function SocialMatrix() {
  return (
    <section id="social" className="mx-auto max-w-7xl scroll-mt-28 px-6 py-28">
      <p className="mb-3 font-telemetry text-xs uppercase tracking-[0.35em]" style={{ color: 'var(--accent)' }}>
        04 — Index of Platforms
      </p>
      <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-5xl">Connections</h2>
        <p className="max-w-sm text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
          A priority funnel: core engineering and executive profiles first, then writing and algorithmic proof, then the archives.
        </p>
      </div>
      <ConnectionsFunnel />
    </section>
  );
}
