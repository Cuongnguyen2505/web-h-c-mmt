import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { LAYER_COLORS } from '../../data/curriculum';
import { LayerId, PacketStatus } from '../../types/network';

interface Packet3DProps {
  position: [number, number, number];
  activeLayers: LayerId[];
  status?: PacketStatus;
  label?: string;
  scale?: number;
  selected?: boolean;
  onClick?: () => void;
  showLabel?: boolean;
}

export const Packet3D: React.FC<Packet3DProps> = ({
  position,
  activeLayers,
  status = 'in-flight',
  label,
  scale = 1,
  selected = false,
  onClick,
  showLabel = true,
}) => {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const crcRingRef = useRef<THREE.Mesh>(null);
  const bitsRef = useRef<THREE.Group>(null);

  const hasL7 = activeLayers.includes('L7');
  const hasL4 = activeLayers.includes('L4');
  const hasL3 = activeLayers.includes('L3');
  const hasL2 = activeLayers.includes('L2');
  const isBitsMode = activeLayers.includes('L1') && activeLayers.length <= 2;

  const isFault = status === 'dropped' || status === 'corrupted';
  const mainScale = scale * (hovered ? 1.18 : selected ? 1.14 : 1);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * (isFault ? 4.2 : 0.85);
      if (status === 'corrupted') {
        groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 28) * 0.22;
      } else {
        groupRef.current.rotation.z = 0;
      }
    }
    if (crcRingRef.current) {
      crcRingRef.current.rotation.x += delta * 2.1;
    }
    if (bitsRef.current) {
      bitsRef.current.children.forEach((child, i) => {
        child.position.y = Math.sin(state.clock.elapsedTime * 9 + i * 1.1) * 0.14;
      });
    }
  });

  const faultColor = '#f43f5e';

  return (
    <group position={position}>
      {/* Enlarged invisible click target so moving packets are effortless to click */}
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.78 * scale, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <group ref={groupRef} scale={mainScale}>
        {/* Selected reticle */}
        {(selected || hovered) && (
          <mesh>
            <ringGeometry args={[0.72, 0.78, 32]} />
            <meshBasicMaterial color="#e0f2fe" side={THREE.DoubleSide} transparent opacity={0.9} />
          </mesh>
        )}

        {/* L1 bit-stream mode */}
        {isBitsMode ? (
          <group ref={bitsRef}>
            {[-0.48, -0.24, 0, 0.24, 0.48].map((x, idx) => (
              <mesh key={idx} position={[x, 0, 0]}>
                {idx % 2 === 0 ? (
                  <sphereGeometry args={[0.11, 14, 14]} />
                ) : (
                  <boxGeometry args={[0.18, 0.18, 0.18]} />
                )}
                <meshStandardMaterial
                  color={isFault ? faultColor : LAYER_COLORS.L1}
                  emissive={isFault ? faultColor : LAYER_COLORS.L1}
                  emissiveIntensity={1.9}
                />
              </mesh>
            ))}
          </group>
        ) : (
          <>
            {/* L7 Core Data */}
            {hasL7 && (
              <mesh>
                <octahedronGeometry args={[0.24, 0]} />
                <meshStandardMaterial
                  color={isFault ? faultColor : LAYER_COLORS.L7}
                  emissive={isFault ? faultColor : LAYER_COLORS.L7}
                  emissiveIntensity={1.6}
                  roughness={0.2}
                />
              </mesh>
            )}

            {/* L4 Transport Segment Shell [H4] */}
            {hasL4 && (
              <RoundedBox args={[0.48, 0.48, 0.48]} radius={0.05} smoothness={2}>
                <meshStandardMaterial
                  color={isFault ? faultColor : LAYER_COLORS.L4}
                  emissive={isFault ? faultColor : LAYER_COLORS.L4}
                  emissiveIntensity={0.65}
                  transparent
                  opacity={0.42}
                />
              </RoundedBox>
            )}

            {/* L3 Network Packet Shell [H3] */}
            {hasL3 && (
              <mesh>
                <boxGeometry args={[0.68, 0.68, 0.68]} />
                <meshStandardMaterial
                  color={isFault ? faultColor : LAYER_COLORS.L3}
                  emissive={isFault ? faultColor : LAYER_COLORS.L3}
                  emissiveIntensity={0.5}
                  transparent
                  opacity={0.32}
                />
              </mesh>
            )}

            {/* L2 Data Link Frame Housing + CRC Trailer Ring [H2+T] */}
            {hasL2 && (
              <>
                <mesh>
                  <boxGeometry args={[0.9, 0.56, 0.9]} />
                  <meshStandardMaterial
                    color={isFault ? faultColor : LAYER_COLORS.L2}
                    emissive={isFault ? faultColor : LAYER_COLORS.L2}
                    emissiveIntensity={0.6}
                    wireframe
                  />
                </mesh>
                <mesh ref={crcRingRef}>
                  <torusGeometry args={[0.56, 0.032, 8, 28]} />
                  <meshStandardMaterial
                    color={isFault ? faultColor : LAYER_COLORS.L2}
                    emissive={isFault ? faultColor : LAYER_COLORS.L2}
                    emissiveIntensity={1.5}
                  />
                </mesh>
              </>
            )}

            {/* Fallback glowing block if custom subset */}
            {!hasL7 && !hasL4 && !hasL3 && !hasL2 && (
              <mesh>
                <boxGeometry args={[0.44, 0.44, 0.44]} />
                <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.3} />
              </mesh>
            )}
          </>
        )}
      </group>

      {showLabel && label && (
        <Html position={[0, 0.85 * scale, 0]} center distanceFactor={13} zIndexRange={[15, 0]} style={{ pointerEvents: 'none' }}>
          <div
            className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold whitespace-nowrap border backdrop-blur-sm"
            style={{
              backgroundColor: isFault ? 'rgba(136, 19, 55, 0.9)' : 'rgba(7, 11, 20, 0.88)',
              borderColor: isFault ? faultColor : hovered || selected ? '#38bdf8' : 'rgba(148,163,184,0.35)',
              color: isFault ? '#fecdd3' : '#f8fafc',
            }}
          >
            {label}
          </div>
        </Html>
      )}
    </group>
  );
};
