import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

interface CommonDeviceProps {
  position: [number, number, number];
  label: string;
  sublabel?: string;
  accentColor?: string;
  selected?: boolean;
  onClick?: () => void;
  alertText?: string;
  alertColor?: string;
}

function DeviceLabel({
  label,
  sublabel,
  accentColor = '#38bdf8',
  y = 1.65,
  alertText,
  alertColor = '#f43f5e',
}: {
  label: string;
  sublabel?: string;
  accentColor?: string;
  y?: number;
  alertText?: string;
  alertColor?: string;
}) {
  return (
    <Html position={[0, y, 0]} center distanceFactor={16} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
      <div className="flex flex-col items-center gap-1 select-none whitespace-nowrap">
        {alertText && (
          <div
            className="px-2 py-0.5 rounded-md text-[9.5px] font-mono font-bold tracking-wide shadow-lg animate-pulse"
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.94)',
              border: `1px solid ${alertColor}`,
              color: alertColor,
              boxShadow: `0 0 14px ${alertColor}55`,
            }}
          >
            {alertText}
          </div>
        )}
        <div
          className="px-2.5 py-1 rounded-lg border text-center backdrop-blur-md"
          style={{
            backgroundColor: 'rgba(6, 10, 20, 0.84)',
            borderColor: `${accentColor}52`,
            boxShadow: `0 6px 20px rgba(0,0,0,0.45), 0 0 12px ${accentColor}1c`,
          }}
        >
          <div className="flex items-center justify-center gap-1.5 text-[10.5px] font-semibold text-slate-100 leading-tight">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: accentColor, boxShadow: `0 0 6px ${accentColor}` }}
            />
            <span>{label}</span>
          </div>
          {sublabel && (
            <div className="text-[9px] font-mono leading-tight mt-0.5 opacity-90" style={{ color: accentColor }}>
              {sublabel}
            </div>
          )}
        </div>
      </div>
    </Html>
  );
}

function HoverRing({ color, active, radius = 1.05 }: { color: string; active: boolean; radius?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.z += delta * (active ? 1.8 : 0.45);
    }
  });
  return (
    <group>
      {/* Subtle grounded floor glow disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[radius * 0.9, 32]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.14 : 0.05} />
      </mesh>
      <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[radius * 0.89, radius, 48]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.9 : 0.28} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export const PCModel: React.FC<CommonDeviceProps> = ({
  position,
  label,
  sublabel,
  accentColor = '#38bdf8',
  selected = false,
  onClick,
  alertText,
  alertColor,
}) => {
  const [hovered, setHovered] = useState(false);
  const screenRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (screenRef.current) {
      screenRef.current.emissiveIntensity = 0.65 + Math.sin(state.clock.elapsedTime * 2.5) * 0.15 + (hovered ? 0.3 : 0);
    }
  });

  return (
    <group
      position={position}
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
      scale={hovered || selected ? 1.06 : 1}
    >
      <HoverRing color={accentColor} active={hovered || selected} radius={0.98} />

      {/* Base platform */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.88, 0.16, 24]} />
        <meshStandardMaterial color="#111827" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Monitor stand */}
      <mesh position={[0, 0.35, -0.05]} castShadow>
        <boxGeometry args={[0.16, 0.42, 0.16]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Monitor frame */}
      <RoundedBox args={[1.15, 0.72, 0.1]} radius={0.04} smoothness={4} position={[0, 0.78, -0.05]} castShadow>
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.3} />
      </RoundedBox>

      {/* Monitor screen */}
      <mesh position={[0, 0.78, 0.01]}>
        <planeGeometry args={[1.0, 0.58]} />
        <meshStandardMaterial
          ref={screenRef}
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.7}
          roughness={0.1}
        />
      </mesh>

      {/* Screen UI bars */}
      <mesh position={[-0.18, 0.88, 0.02]}>
        <planeGeometry args={[0.45, 0.05]} />
        <meshBasicMaterial color="#e0f2fe" />
      </mesh>
      <mesh position={[0, 0.74, 0.02]}>
        <planeGeometry args={[0.78, 0.04]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.55} />
      </mesh>
      <mesh position={[-0.08, 0.64, 0.02]}>
        <planeGeometry args={[0.62, 0.04]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.55} />
      </mesh>

      {/* Compact PC tower beside monitor */}
      <RoundedBox args={[0.26, 0.62, 0.52]} radius={0.03} smoothness={3} position={[0.56, 0.47, 0.08]} castShadow>
        <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.28} />
      </RoundedBox>
      <mesh position={[0.56, 0.68, 0.35]}>
        <boxGeometry args={[0.14, 0.04, 0.02]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.6} />
      </mesh>

      {/* Keyboard */}
      <RoundedBox args={[0.74, 0.04, 0.24]} radius={0.015} smoothness={2} position={[-0.08, 0.19, 0.36]}>
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </RoundedBox>

      <DeviceLabel label={label} sublabel={sublabel} accentColor={accentColor} y={1.68} alertText={alertText} alertColor={alertColor} />
    </group>
  );
};

export const ServerModel: React.FC<CommonDeviceProps> = ({
  position,
  label,
  sublabel,
  accentColor = '#a855f7',
  selected = false,
  onClick,
  alertText,
  alertColor,
}) => {
  const [hovered, setHovered] = useState(false);
  const ledsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (ledsRef.current) {
      ledsRef.current.children.forEach((child, idx) => {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        const pulse = Math.sin(state.clock.elapsedTime * (4 + idx * 0.7) + idx * 1.4);
        mat.emissiveIntensity = pulse > 0.15 ? 2.1 : 0.45;
      });
    }
  });

  return (
    <group
      position={position}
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
      scale={hovered || selected ? 1.05 : 1}
    >
      <HoverRing color={accentColor} active={hovered || selected} radius={0.95} />

      {/* Main Rack Chassis */}
      <RoundedBox args={[1.0, 1.85, 0.88]} radius={0.05} smoothness={4} position={[0, 0.96, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#0f172a" metalness={0.78} roughness={0.28} />
      </RoundedBox>

      {/* Server Blades */}
      {[0.4, 0.75, 1.1, 1.45].map((y, idx) => (
        <group key={idx} position={[0, y, 0.45]}>
          <mesh>
            <boxGeometry args={[0.84, 0.24, 0.04]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh position={[-0.08, 0, 0.025]}>
            <boxGeometry args={[0.52, 0.04, 0.015]} />
            <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}

      {/* Blinking LED strips */}
      <group ref={ledsRef}>
        {[0.4, 0.75, 1.1, 1.45].map((y, idx) => (
          <mesh key={idx} position={[0.31, y, 0.48]}>
            <boxGeometry args={[0.08, 0.08, 0.02]} />
            <meshStandardMaterial color="#38bdf8" emissive={idx % 2 === 0 ? accentColor : '#10b981'} emissiveIntensity={1.5} />
          </mesh>
        ))}
      </group>

      {/* Top glow crown */}
      <mesh position={[0, 1.9, 0]}>
        <boxGeometry args={[0.92, 0.04, 0.8]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.3} />
      </mesh>

      <DeviceLabel label={label} sublabel={sublabel} accentColor={accentColor} y={2.45} alertText={alertText} alertColor={alertColor} />
    </group>
  );
};

export const SwitchModel: React.FC<CommonDeviceProps> = ({
  position,
  label,
  sublabel,
  accentColor = '#f59e0b',
  selected = false,
  onClick,
  alertText,
  alertColor,
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={position}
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
      scale={hovered || selected ? 1.07 : 1}
    >
      <HoverRing color={accentColor} active={hovered || selected} radius={0.95} />

      {/* Pedestal */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.45, 0.55, 0.32, 8]} />
        <meshStandardMaterial color="#111827" metalness={0.7} roughness={0.35} />
      </mesh>

      {/* Switch 1U Body */}
      <RoundedBox args={[1.4, 0.34, 0.82]} radius={0.04} smoothness={4} position={[0, 0.48, 0]} castShadow>
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
      </RoundedBox>

      {/* Top glowing border */}
      <mesh position={[0, 0.66, 0]}>
        <boxGeometry args={[1.28, 0.03, 0.7]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.85} />
      </mesh>

      {/* Opposing arrows emblem */}
      <mesh position={[0, 0.68, -0.1]}>
        <boxGeometry args={[0.58, 0.025, 0.06]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0, 0.68, 0.1]}>
        <boxGeometry args={[0.58, 0.025, 0.06]} />
        <meshBasicMaterial color="#0f172a" />
      </mesh>

      {/* 8 RJ45 Port LEDs */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[-0.49 + i * 0.14, 0.48, 0.42]}>
          <boxGeometry args={[0.08, 0.09, 0.02]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? accentColor : '#10b981'}
            emissive={i % 2 === 0 ? accentColor : '#10b981'}
            emissiveIntensity={1.6}
          />
        </mesh>
      ))}

      <DeviceLabel label={label} sublabel={sublabel} accentColor={accentColor} y={1.32} alertText={alertText} alertColor={alertColor} />
    </group>
  );
};

export const RouterModel: React.FC<CommonDeviceProps & { highlight?: boolean }> = ({
  position,
  label,
  sublabel,
  accentColor = '#10b981',
  selected = false,
  highlight = false,
  onClick,
  alertText,
  alertColor,
}) => {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * (highlight || hovered || selected ? 2.0 : 0.6);
    }
  });

  return (
    <group
      position={position}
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
      scale={hovered || selected ? 1.08 : highlight ? 1.04 : 1}
    >
      <HoverRing color={accentColor} active={hovered || selected || highlight} radius={0.96} />

      {/* Outer halo */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.56, 0]}>
        <torusGeometry args={[0.74, 0.025, 10, 48]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={highlight ? 2.0 : 0.9} />
      </mesh>

      {/* Cylindrical Router Chassis */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.68, 0.54, 24]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Top lit disc */}
      <mesh position={[0, 0.64, 0]}>
        <cylinderGeometry args={[0.56, 0.58, 0.04, 24]} />
        <meshStandardMaterial
          color="#1e293b"
          emissive={accentColor}
          emissiveIntensity={highlight || selected ? 0.9 : 0.38}
          metalness={0.6}
          roughness={0.25}
        />
      </mesh>

      {/* Crossed Routing Arrows on Top */}
      <mesh position={[0, 0.675, 0]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[0.72, 0.02, 0.08]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0, 0.675, 0]} rotation={[0, -Math.PI / 4, 0]}>
        <boxGeometry args={[0.72, 0.02, 0.08]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.6} />
      </mesh>

      {/* Dual compact antennas */}
      {[-0.36, 0.36].map((x, idx) => (
        <mesh key={idx} position={[x, 0.92, -0.34]}>
          <cylinderGeometry args={[0.025, 0.035, 0.55, 10]} />
          <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}

      <DeviceLabel label={label} sublabel={sublabel} accentColor={accentColor} y={1.58} alertText={alertText} alertColor={alertColor} />
    </group>
  );
};

export const DnsNodeModel: React.FC<CommonDeviceProps> = ({
  position,
  label,
  sublabel,
  accentColor = '#a855f7',
  selected = false,
  onClick,
  alertText,
  alertColor,
}) => {
  const [hovered, setHovered] = useState(false);
  const crystalRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (crystalRef.current) {
      crystalRef.current.rotation.y += delta * 1.1;
      crystalRef.current.position.y = 1.15 + Math.sin(state.clock.elapsedTime * 2.2) * 0.08;
    }
  });

  return (
    <group
      position={position}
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
      scale={hovered || selected ? 1.07 : 1}
    >
      <HoverRing color={accentColor} active={hovered || selected} radius={0.82} />

      {/* Pedestal */}
      <mesh position={[0, 0.32, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.56, 0.64, 6]} />
        <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.45, 0.45, 0.05, 6]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={1.2} />
      </mesh>

      {/* Floating holographic crystal */}
      <mesh ref={crystalRef} position={[0, 1.15, 0]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1.15}
          metalness={0.4}
          roughness={0.15}
          transparent
          opacity={0.9}
        />
      </mesh>

      <DeviceLabel label={label} sublabel={sublabel} accentColor={accentColor} y={2.02} alertText={alertText} alertColor={alertColor} />
    </group>
  );
};
