import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';

export type LinkMedium = 'copper' | 'fiber' | 'wireless';

interface CableLinkProps {
  start: [number, number, number];
  end: [number, number, number];
  medium?: LinkMedium;
  color?: string;
  active?: boolean;
  label?: string;
  labelColor?: string;
  dashed?: boolean;
  thickness?: number;
  pulseCount?: number;
  pulseSpeed?: number;
}

export const CableLink: React.FC<CableLinkProps> = ({
  start,
  end,
  medium = 'fiber',
  color,
  active = false,
  label,
  labelColor,
  dashed = false,
  thickness = 2,
  pulseCount = 2,
  pulseSpeed = 0.55,
}) => {
  const sVec = useMemo(() => new THREE.Vector3(...start), [start[0], start[1], start[2]]);
  const eVec = useMemo(() => new THREE.Vector3(...end), [end[0], end[1], end[2]]);
  const mid = useMemo(() => sVec.clone().add(eVec).multiplyScalar(0.5), [sVec, eVec]);
  const dir = useMemo(() => eVec.clone().sub(sVec).normalize(), [sVec, eVec]);
  const len = useMemo(() => sVec.distanceTo(eVec), [sVec, eVec]);

  const resolvedColor =
    color ??
    (medium === 'copper' ? '#f59e0b' : medium === 'fiber' ? '#38bdf8' : '#a855f7');

  const pulsesRef = useRef<THREE.Group>(null);
  const waveRef = useRef<THREE.Group>(null);

  const quat = useMemo(() => {
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    return q;
  }, [dir]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (pulsesRef.current && medium !== 'wireless') {
      pulsesRef.current.children.forEach((child, i) => {
        const phase = ((t * pulseSpeed + i / Math.max(1, pulseCount)) % 1 + 1) % 1;
        child.position.lerpVectors(sVec, eVec, phase);
      });
    }
    if (waveRef.current && medium === 'wireless') {
      waveRef.current.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        const phase = ((t * 0.7 + i / 3) % 1 + 1) % 1;
        mesh.position.lerpVectors(sVec, eVec, phase);
        const sc = 0.35 + phase * 0.9;
        mesh.scale.set(sc, sc, 1);
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - phase) * (active ? 0.85 : 0.45);
      });
    }
  });

  return (
    <group>
      {/* Core link line */}
      <Line
        points={[start, end]}
        color={resolvedColor}
        lineWidth={active ? thickness + 2 : thickness}
        dashed={dashed || medium === 'wireless'}
        dashSize={medium === 'wireless' ? 0.28 : 0.22}
        gapSize={medium === 'wireless' ? 0.24 : 0.14}
        transparent
        opacity={active ? 0.95 : medium === 'wireless' ? 0.42 : 0.55}
      />

      {/* Copper / Fiber physical sheath cylinder */}
      {medium !== 'wireless' && len > 0.1 && (
        <mesh
          position={mid}
          quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)}
        >
          <cylinderGeometry args={[active ? 0.048 : 0.03, active ? 0.048 : 0.03, len, 8]} />
          <meshStandardMaterial
            color={resolvedColor}
            emissive={resolvedColor}
            emissiveIntensity={active ? 0.9 : 0.25}
            transparent
            opacity={medium === 'fiber' ? 0.5 : 0.78}
            metalness={medium === 'copper' ? 0.8 : 0.2}
            roughness={medium === 'copper' ? 0.25 : 0.1}
          />
        </mesh>
      )}

      {/* Animated electric / laser pulses */}
      {active && medium !== 'wireless' && pulseCount > 0 && (
        <group ref={pulsesRef}>
          {Array.from({ length: pulseCount }).map((_, idx) => (
            <mesh key={idx}>
              <sphereGeometry args={[medium === 'fiber' ? 0.075 : 0.09, 10, 10]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive={resolvedColor}
                emissiveIntensity={2.4}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Wireless concentric RF wave rings */}
      {medium === 'wireless' && (
        <group ref={waveRef}>
          {[0, 1, 2].map((idx) => (
            <mesh key={idx} quaternion={quat}>
              <torusGeometry args={[0.38, 0.022, 8, 28]} />
              <meshBasicMaterial color={resolvedColor} transparent opacity={0.6} />
            </mesh>
          ))}
        </group>
      )}

      {/* Floating Midpoint Label */}
      {label && (
        <Html position={[mid.x, mid.y + 0.34, mid.z]} center distanceFactor={15} zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
          <div
            className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold whitespace-nowrap border"
            style={{
              backgroundColor: 'rgba(7, 11, 20, 0.9)',
              borderColor: `${labelColor ?? resolvedColor}88`,
              color: labelColor ?? resolvedColor,
            }}
          >
            {label}
          </div>
        </Html>
      )}
    </group>
  );
};
