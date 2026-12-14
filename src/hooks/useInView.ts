import { useEffect, useRef, useState } from 'react';

/**
 * Tracks whether an element is inside the viewport. Used to pause WebGL
 * render loops when a canvas is offscreen (battery / 60fps guard).
 *
 * Returns a callback ref so the observer re-attaches whenever the element
 * mounts again (e.g. after the 3D inspector modal closes).
 */
export function useInView<T extends Element>(options?: IntersectionObserverInit) {
  const [node, setNode] = useState<T | null>(null);
  const [inView, setInView] = useState(typeof IntersectionObserver === 'undefined');
  const optionsRef = useRef(options);

  useEffect(() => {
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '120px', threshold: 0.01, ...optionsRef.current },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return { ref: setNode, inView };
}
