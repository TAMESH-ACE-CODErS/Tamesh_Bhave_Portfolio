import { useEffect, useState, type CSSProperties } from 'react';

interface SmartImageProps {
  candidates: string[];
  alt: string;
  className?: string;
  style?: CSSProperties;
  draggable?: boolean;
  loading?: 'eager' | 'lazy';
  fallback?: React.ReactNode;
}

/**
 * Renders the first image that actually loads. Missing files are skipped, so
 * the stage keeps working while portrait folders are being reorganised.
 */
export default function SmartImage({
  candidates,
  alt,
  className,
  style,
  draggable = false,
  loading = 'eager',
  fallback = null,
}: SmartImageProps) {
  const signature = candidates.join('|');
  const [index, setIndex] = useState(0);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  useEffect(() => {
    setIndex(0);
  }, [signature]);

  const src = candidates[index];
  const loaded = src === loadedSrc;

  if (!src) return <>{fallback}</>;

  return (
    <img
      key={src}
      src={src}
      alt={alt}
      className={className}
      // Keep the broken-image glyph and alt text invisible while a missing
      // canonical file is being swapped for its legacy fallback.
      style={{ ...style, visibility: loaded ? style?.visibility : 'hidden' }}
      draggable={draggable}
      loading={loading}
      onLoad={() => setLoadedSrc(src)}
      onError={() => {
        setLoadedSrc(null);
        setIndex((i) => (i + 1 < candidates.length ? i + 1 : candidates.length));
      }}
    />
  );
}
