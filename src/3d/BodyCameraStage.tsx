import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme, type Theme } from '../theme/ThemeContext';
import { cloneScene } from './cloneScene';
import { attachContextRecovery } from './contextRecovery';

type BodyAction = 'idle' | 'wave' | 'salute';

/** Height the full-body study is normalised to, in world units. */
const BODY_HEIGHT = 3.0;

function fitCameraToHeight(camera: THREE.Camera, height: number, padding = 1.24): number {
  const perspective = camera as THREE.PerspectiveCamera;
  const vFov = (perspective.fov * Math.PI) / 180;
  const distance = (height / 2) / Math.tan(vFov / 2) * padding;
  perspective.position.set(0, 0, distance);
  perspective.lookAt(0, 0, 0);
  perspective.updateProjectionMatrix();
  return distance;
}

function BodyRig({ action = 'idle', theme }: { action?: BodyAction; theme: Theme }) {
  const gltf = useGLTF('/models/body.glb');
  const scene = useMemo(() => cloneScene(gltf.scene), [gltf.scene]);
  const groupRef = useRef<THREE.Group>(null);
  const basePos = useRef(new THREE.Vector3());
  const rotY = useRef(0);
  const rotX = useRef(0);
  const rotZ = useRef(0);
  const scrollYRef = useRef(typeof window !== 'undefined' ? window.scrollY : 0);
  const scrollVelRef = useRef(0);
  const lastScrollRef = useRef(typeof window !== 'undefined' ? window.scrollY : 0);
  const { camera } = useThree();
  const isLight = theme === 'light';

  const bbox = useMemo(() => {
    const box = new THREE.Box3();
    box.setFromObject(scene);
    return box;
  }, [scene]);

  useEffect(() => {
    const g = groupRef.current;
    if (!g || bbox.isEmpty()) return;
    const size = new THREE.Vector3();
    bbox.getSize(size);
    const center = new THREE.Vector3();
    bbox.getCenter(center);
    // Normalise on the vertical axis so head receives same padding as feet.
    const scale = BODY_HEIGHT / Math.max(size.y, 1e-6);
    g.scale.setScalar(scale);
    g.position.copy(center).multiplyScalar(-scale);
    basePos.current.copy(g.position);
    fitCameraToHeight(camera, BODY_HEIGHT, 1.3);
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

    // Scroll progress + velocity drive rotation smoothly (no React re-renders).
    const targetRotY = scrollYRef.current * 0.0042 + scrollVelRef.current * 0.012;
    const targetRotX = Math.sin(scrollYRef.current * 0.0009) * 0.08 + scrollVelRef.current * 0.0005;
    const targetRotZ = Math.max(-0.12, Math.min(0.12, scrollVelRef.current * 0.0008));
    rotY.current += (targetRotY - rotY.current) * Math.min(1, delta * 6);
    rotX.current += (targetRotX - rotX.current) * Math.min(1, delta * 5);
    rotZ.current += (targetRotZ - rotZ.current) * Math.min(1, delta * 5);
    scrollVelRef.current *= 0.9;

    g.rotation.y = rotY.current;
    g.rotation.x = rotX.current;

    const t = state.clock.elapsedTime;
    const wave = action === 'wave' ? Math.sin(t * 5) * 0.08 : 0;
    const salute = action === 'salute' ? Math.min(1, t * 0.5) * 0.15 : 0;
    g.position.y = basePos.current.y + Math.sin(t * 1.1) * 0.03 + wave;
    g.rotation.z = rotZ.current + salute;
  });

  return (
    <>
      <ambientLight intensity={isLight ? 0.95 : 0.7} />
      <directionalLight position={[3, 4, 3]} intensity={isLight ? 2.0 : 1.25} />
      <directionalLight position={[-3, -2, -3]} intensity={isLight ? 1.2 : 0.75} color={isLight ? '#2dd4bf' : '#c8a15a'} />
      <directionalLight position={[0, 2, -4]} intensity={isLight ? 0.7 : 0.45} />
      <hemisphereLight args={[isLight ? '#ffffff' : '#d8d4cc', isLight ? '#a7ddd5' : '#1b1b22', isLight ? 0.45 : 0.3]} />
      <group ref={groupRef}>
        <primitive object={scene} />
      </group>
    </>
  );
}

export function BodyCameraStage({
  action = 'idle',
  controls = true,
  active = true,
  enableZoom = true,
  minDistance,
  maxDistance,
}: {
  action?: BodyAction;
  /** Disable orbit controls for the scroll-following companion. */
  controls?: boolean;
  /** Pause the render loop while the canvas is offscreen. */
  active?: boolean;
  enableZoom?: boolean;
  minDistance?: number;
  maxDistance?: number;
}) {
  const { theme } = useTheme();
  return (
    <Canvas
      camera={{ position: [0, 0, 4.7], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
      dpr={[1, 1.5]}
      frameloop={active ? 'always' : 'never'}
      onCreated={({ gl }) => attachContextRecovery(gl)}
      style={{ touchAction: controls ? 'none' : 'pan-y', background: 'transparent' }}
    >
      <Suspense fallback={null}>
        <BodyRig action={action} theme={theme} />
        {controls && (
          <OrbitControls
            enablePan={false}
            enableZoom={enableZoom}
            enableDamping
            dampingFactor={0.08}
            minDistance={minDistance ?? 2.6}
            maxDistance={maxDistance ?? 8}
            minPolarAngle={Math.PI / 3.2}
            maxPolarAngle={Math.PI / 1.7}
          />
        )}
      </Suspense>
    </Canvas>
  );
}
