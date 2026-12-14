import { Component, Suspense, useEffect, useMemo, useRef, type ErrorInfo, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme, type Theme } from '../theme/ThemeContext';
import { cloneScene } from './cloneScene';
import { attachContextRecovery } from './contextRecovery';

/** Height the face study is normalised to, in world units. */
const FACE_HEIGHT = 2.45;

class FaceErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    /* graceful fallback engaged */
  }
  render(): ReactNode {
    if (this.state.failed) {
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="px-6 text-center text-xs uppercase tracking-[0.2em]" style={{ color: 'var(--muted)' }}>
            3D engine unavailable - fallback view engaged
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function fitCameraToHeight(camera: THREE.Camera, height: number, padding = 1.16): number {
  const perspective = camera as THREE.PerspectiveCamera;
  const vFov = (perspective.fov * Math.PI) / 180;
  const distance = (height / 2) / Math.tan(vFov / 2) * padding;
  perspective.position.set(0, 0, distance);
  perspective.lookAt(0, 0, 0);
  perspective.updateProjectionMatrix();
  return distance;
}

function FaceRig({ theme }: { theme: Theme }) {
  const texturedGltf = useGLTF('/models/face.glb');
  const textured = useMemo(() => cloneScene(texturedGltf.scene), [texturedGltf.scene]);
  const groupRef = useRef<THREE.Group>(null);
  const basePos = useRef(new THREE.Vector3());
  const scrollYRef = useRef(0);
  const scrollVelRef = useRef(0);
  const lastScrollRef = useRef(0);
  const rotYRef = useRef(0);
  const rotXRef = useRef(0);
  const rotZRef = useRef(0);

  const { camera } = useThree();
  const isLight = theme === 'light';

  const bbox = useMemo(() => {
    const box = new THREE.Box3();
    box.setFromObject(textured);
    return box;
  }, [textured]);

  useEffect(() => {
    // Tune base textured material (avoid flat/yellow blob) but keep original colors/textures.
    textured.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        const m = o as THREE.Mesh;
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat && 'roughness' in mat) {
          mat.roughness = Math.min(0.85, Math.max(0.25, mat.roughness ?? 0.6));
          mat.metalness = Math.min(0.2, mat.metalness ?? 0.05);
          mat.envMapIntensity = 0.6;
          mat.needsUpdate = true;
        }
      }
    });
  }, [textured]);

  useEffect(() => {
    if (bbox.isEmpty()) return;
    const boxSize = new THREE.Vector3();
    const center = new THREE.Vector3();
    bbox.getSize(boxSize);
    bbox.getCenter(center);
    const scale = FACE_HEIGHT / Math.max(boxSize.y, 1e-6);
    [groupRef.current].forEach((group) => {
      if (!group) return;
      group.scale.setScalar(scale);
      group.position.copy(center).multiplyScalar(-scale);
      group.rotation.set(0, 0, 0);
    });
    if (groupRef.current) basePos.current.copy(groupRef.current.position);
    fitCameraToHeight(camera, FACE_HEIGHT, 1.18);
  }, [bbox, camera]);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      scrollVelRef.current = y - lastScrollRef.current;
      lastScrollRef.current = y;
      scrollYRef.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;

    const targetRotY = scrollYRef.current * 0.0045 + scrollVelRef.current * 0.015;
    const targetRotX = Math.sin(scrollYRef.current * 0.0014) * 0.14 + scrollVelRef.current * 0.0008;
    const targetRotZ = Math.max(-0.18, Math.min(0.18, scrollVelRef.current * 0.0012));
    rotYRef.current += (targetRotY - rotYRef.current) * Math.min(1, delta * 6);
    rotXRef.current += (targetRotX - rotXRef.current) * Math.min(1, delta * 5);
    rotZRef.current += (targetRotZ - rotZRef.current) * Math.min(1, delta * 5);
    scrollVelRef.current *= 0.9;

    g.position.set(
      basePos.current.x + Math.sin(t * 0.5) * 0.01,
      basePos.current.y + Math.sin(t * 0.9) * 0.03,
      basePos.current.z,
    );
    g.rotation.y = rotYRef.current + Math.sin(t * 0.35) * 0.05;
    g.rotation.x = rotXRef.current;
    g.rotation.z = rotZRef.current;
  });

  return (
    <>
      <ambientLight intensity={isLight ? 1.15 : 0.75} />
      <directionalLight position={[3.5, 4.5, 5]} intensity={isLight ? 2.4 : 1.8} color="#ffffff" />
      <directionalLight position={[-4, 2, 3]} intensity={isLight ? 1.2 : 0.9} color={isLight ? '#bfeee8' : '#d8d2c8'} />
      <directionalLight position={[0, -2, -4]} intensity={isLight ? 0.7 : 0.55} color={isLight ? '#0f766e' : '#8fa6c4'} />
      <hemisphereLight args={[isLight ? '#ffffff' : '#d9d6cf', isLight ? '#9fd8d1' : '#1a1a1f', isLight ? 0.5 : 0.35]} />

      <group ref={groupRef}>
        <primitive object={textured} />
      </group>
    </>
  );
}

export function FaceCameraStage({
  active = true,
  controls = true,
  enableZoom = true,
  minDistance,
  maxDistance,
}: {
  active?: boolean;
  controls?: boolean;
  enableZoom?: boolean;
  minDistance?: number;
  maxDistance?: number;
}) {
  const { theme } = useTheme();
  return (
    <FaceErrorBoundary>
      <Canvas
        camera={{ position: [0, 0, 4.2], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
        dpr={[1, 1.25]}
        frameloop={active ? 'always' : 'demand'}
        onCreated={({ gl }) => attachContextRecovery(gl)}
        style={{ touchAction: controls ? 'none' : 'pan-y', background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <FaceRig theme={theme} />
          {controls && (
            <OrbitControls
              enablePan={false}
              enableZoom={enableZoom}
              enableDamping
              dampingFactor={0.08}
              minDistance={minDistance ?? 2.4}
              maxDistance={maxDistance ?? 7}
              minPolarAngle={Math.PI / 3.2}
              maxPolarAngle={Math.PI / 1.75}
            />
          )}
        </Suspense>
      </Canvas>
    </FaceErrorBoundary>
  );
}

