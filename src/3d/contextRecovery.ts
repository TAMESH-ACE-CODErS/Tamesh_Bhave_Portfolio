import type { WebGLRenderer } from 'three';

/**
 * Keep a WebGL context recoverable: prevent the default loss behaviour so
 * three.js can restore the context, and no-op the restore event (three
 * rebuilds its resources itself).
 */
export function attachContextRecovery(gl: WebGLRenderer): void {
  const canvas = gl.domElement;
  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
    },
    false,
  );
  canvas.addEventListener('webglcontextrestored', () => undefined, false);
}
