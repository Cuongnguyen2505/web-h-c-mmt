import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

interface BufferQueue3DProps {
  position: [number, number, number];
  fillCount: number;
  capacity?: number;
  isDropping?: boolean;
  label?: string;
}

export const BufferQueue3D: React.FC<BufferQueue3DProps> = ({
  position,
  fillCount,
  capacity = 6,
  isDropping = false,
  label = 'Egress Buffer',
}) => {
  const dropGroupRef = useRef<THREE.Group>(null);
  const clamped = Math.max(0, Math.min(capacity, fillCount));
  const ratio = clamped / capacity;
  const statusColor = ratio >= 0.84 ? '#f43f5e' : ratio >= 0.5 ? '#f59e0b' : '#10b981';

  useFrame((state) => {
    if (dropGroupRef.current) {
      const t = state.clock.elapsedTime;
      dropGroupRef.current.children.forEach((child, idx) => {
        if (isDropping) {
          const p = (t * 2.2 + idx * 0.33) % 1;
          child.visible = true;
          child.position.set(p * 0.9, 1.5 + Math.sin(p * Math.PI) * 0.65 - p * 1.4, (idx - 1) * 0.35);
          child.rotation.set(t * 5, t * 4, idx);
          const s = Math.max(0.05, 1 - p * 0.8);
          child.scale.set(s, s, s);
        } else {
          child.visible = false;
        }
      });
    }
  });

  const pipeLen = 2.6;
  const slotStep = pipeLen / capacity;

  return (
    <group position={position}>
      {/* Translucent Buffer Pipe */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.42, 0.42, pipeLen + 0.16, 20, 1, true]} />
        <meshStandardMaterial
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={0.25}
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* End rings */}
      {[-pipeLen / 2 - 0.08, pipeLen / 2 + 0.08].map((x, idx) => (
        <mesh key={idx} rotation={[0, Math.PI / 2, 0]} position={[x, 0.55, 0]}>
          <torusGeometry args={[0.42, 0.035, 10, 28]} />
          <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={1.2} />
        </mesh>
      ))}

      {/* Queued packet blocks */}
      {Array.from({ length: capacity }).map((_, i) => {
        const filled = i < clamped;
        const x = pipeLen / 2 - slotStep * 0.5 - i * slotStep;
        return (
          <mesh key={i} position={[x, 0.55, 0]}>
            <boxGeometry args={[slotStep * 0.72, 0.44, 0.44]} />
            {filled ? (
              <meshStandardMaterial
                color={i >= capacity - 1 ? '#f43f5e' : i >= capacity - 3 ? '#f59e0b' : '#10b981'}
                emissive={i >= capacity - 1 ? '#f43f5e' : i >= capacity - 3 ? '#f59e0b' : '#10b981'}
                emissiveIntensity={0.9}
              />
            ) : (
              <meshBasicMaterial color="#334155" wireframe transparent opacity={0.3} />
            )}
          </mesh>
        );
      })}

      {/* Overflow shattering packet shards */}
      <group ref={dropGroupRef}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} visible={false}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={2.2} />
          </mesh>
        ))}
      </group>

      {/* Fill Counter Badge */}
      <Html position={[0, 1.45, 0]} center distanceFactor={14} zIndexRange={[12, 0]} style={{ pointerEvents: 'none' }}>
        <div
          className="px-2 py-1 rounded-md border font-mono text-[10px] font-bold whitespace-nowrap backdrop-blur-md"
          style={{
            backgroundColor: isDropping ? 'rgba(136, 19, 55, 0.9)' : 'rgba(7, 11, 20, 0.88)',
            borderColor: statusColor,
            color: statusColor,
          }}
        >
          {label}: {clamped}/{capacity} {isDropping ? '· DROP!' : ''}
        </div>
      </Html>
    </group>
  );
};
