import React, { Component, ReactNode, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { useNetStore } from '../../store/useNetStore';
import { MODULES_META } from '../../data/curriculum';
import { Module1Encapsulation } from '../../modules/Module1Encapsulation';
import { Module2Application } from '../../modules/Module2Application';
import { Module3Transport } from '../../modules/Module3Transport';
import { Module4Network } from '../../modules/Module4Network';
import { Module5DataLink } from '../../modules/Module5DataLink';
import { Lab3TroubleshooterScene } from '../../modules/Lab3TroubleshooterScene';

class WebGLErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; message: string }> {
  state = { hasError: false, message: '' };
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-[#050811] text-slate-300 p-6">
          <div className="studio-panel rounded-2xl p-6 max-w-md text-center border border-rose-500/40">
            <h3 className="text-rose-400 font-semibold text-base mb-2">Không thể khởi tạo WebGL 3D</h3>
            <p className="text-xs text-slate-400 font-mono">{this.state.message}</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const AmbientParticles: React.FC<{ color: string }> = ({ color }) => {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const count = 160;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 32;
      arr[i * 3 + 1] = Math.random() * 11 + 0.8;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 26;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.012;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.055} color={color} transparent opacity={0.32} />
    </points>
  );
};

const CameraController: React.FC<{ isLab3?: boolean }> = ({ isLab3 }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const activeModule = useNetStore((s) => s.activeModule);
  const cameraResetSignal = useNetStore((s) => s.cameraResetSignal);

  const targetPos = useRef(new THREE.Vector3(0, 6.4, 21.4));
  const targetLook = useRef(new THREE.Vector3(0, 1.9, 0));
  const animating = useRef(false);

  useEffect(() => {
    if (isLab3) {
      targetPos.current.set(0, 5.4, 13.4);
      targetLook.current.set(0, 0.7, 0);
    } else {
      const meta = MODULES_META[activeModule];
      targetPos.current.set(...meta.cameraPosition);
      targetLook.current.set(...meta.cameraTarget);
    }
    animating.current = true;
  }, [activeModule, cameraResetSignal, isLab3]);

  useFrame((_, delta) => {
    if (!animating.current || !controlsRef.current) return;
    const t = Math.min(1, delta * 4.5);
    camera.position.lerp(targetPos.current, t);
    controlsRef.current.target.lerp(targetLook.current, t);
    controlsRef.current.update();
    if (camera.position.distanceTo(targetPos.current) < 0.05) {
      animating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.065}
      minDistance={5.5}
      maxDistance={28}
      maxPolarAngle={Math.PI / 2 - 0.05}
      onStart={() => {
        animating.current = false;
      }}
    />
  );
};

interface SceneCanvasProps {
  mode?: 'module' | 'lab3';
}

export const SceneCanvas: React.FC<SceneCanvasProps> = ({ mode = 'module' }) => {
  const activeModule = useNetStore((s) => s.activeModule);
  const accent = mode === 'lab3' ? '#38bdf8' : MODULES_META[activeModule].accentColor;

  return (
    <WebGLErrorBoundary>
      <div className="w-full h-full relative bg-[#050811]">
        {/* Subtle Atmospheric Top Radial Aura */}
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-all duration-700"
          style={{
            background: `radial-gradient(60% 38% at 50% 0%, ${accent}16 0%, transparent 100%)`,
          }}
        />

        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 6.4, 21.4], fov: 42 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#050811']} />
          <fog attach="fog" args={['#050811', 20, 44]} />

          {/* Procedural Studio Lighting Environment (Zero External Assets) */}
          <Environment resolution={256} frames={1}>
            <Lightformer form="rect" intensity={2.1} position={[0, 11, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[22, 22, 1]} color="#38bdf8" />
            <Lightformer form="ring" intensity={1.35} position={[-11, 7, 9]} scale={9} color="#a855f7" />
            <Lightformer form="rect" intensity={1.25} position={[12, 6, -7]} rotation={[0, -Math.PI / 2, 0]} scale={[15, 9, 1]} color="#10b981" />
          </Environment>

          {/* Balanced Three-Point Studio Lights */}
          <ambientLight intensity={0.44} color="#cbd5e1" />
          <directionalLight position={[9, 15, 11]} intensity={1.2} castShadow color="#e0f2fe" />
          <pointLight position={[-9, 7, 7]} intensity={0.7} color="#a855f7" />
          <pointLight position={[9, 6, -7]} intensity={0.6} color="#10b981" />

          {/* Refined Cyber-Lab Blueprint Stage */}
          <gridHelper args={[38, 38, '#142640', '#0a1426']} position={[0, -0.02, 0]} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
            <planeGeometry args={[56, 56]} />
            <meshStandardMaterial color="#050811" roughness={0.92} metalness={0.25} />
          </mesh>

          {/* Subtle Concentric Radar Stage Rings */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
            <ringGeometry args={[8.8, 8.86, 96]} />
            <meshBasicMaterial color={accent} transparent opacity={0.22} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
            <ringGeometry args={[12.4, 12.44, 96]} />
            <meshBasicMaterial color="#1e3a5f" transparent opacity={0.25} side={THREE.DoubleSide} />
          </mesh>

          <AmbientParticles color={accent} />
          <CameraController isLab3={mode === 'lab3'} />

          {mode === 'lab3' ? (
            <Lab3TroubleshooterScene />
          ) : (
            <>
              {activeModule === 1 && <Module1Encapsulation />}
              {activeModule === 2 && <Module2Application />}
              {activeModule === 3 && <Module3Transport />}
              {activeModule === 4 && <Module4Network />}
              {activeModule === 5 && <Module5DataLink />}
            </>
          )}
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
