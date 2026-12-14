import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { Object3D } from 'three';

/**
 * Clones a GLTF scene, preserving skinned-mesh bindings. The same cached GLTF
 * can be rendered in multiple canvases (hero stage, viewport, companion,
 * inspection modal) without reparenting the cached object.
 */
export function cloneScene(scene: Object3D): Object3D {
  return clone(scene);
}
