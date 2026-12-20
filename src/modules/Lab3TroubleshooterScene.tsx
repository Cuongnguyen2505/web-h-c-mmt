import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useNetStore } from '../store/useNetStore';
import { LAB3_SCENARIOS } from '../data/labsData';
import { PCModel, RouterModel, ServerModel, SwitchModel } from '../components/scene/DeviceModels';
import { CableLink } from '../components/scene/CableLink';
import { Packet3D } from '../components/scene/Packet3D';
import { BufferQueue3D } from '../components/scene/BufferQueue3D';

export const Lab3TroubleshooterScene: React.FC = () => {
  const idx = useNetStore((s) => s.lab3ScenarioIndex);
  const lab3Fixed = useNetStore((s) => s.lab3Fixed);
  const scenario = LAB3_SCENARIOS[idx] ?? LAB3_SCENARIOS[0];
  const isFixed = Boolean(lab3Fixed[idx]);

  const [prog, setProg] = useState(0);
  const timerRef = useRef(0);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    timerRef.current += dt;
    setProg((p) => (p + dt * (isFixed ? 0.52 : 0.42)) % 1);
  });

  if (scenario.faultType === 'buffer-drop') {
    return (
      <group>
        <PCModel position={[-5.4, 0, 0]} label="PC-A" sublabel="Lưu lượng cao" accentColor="#38bdf8" />
        <RouterModel position={[-1.4, 0, 0]} label="Router R2" sublabel={isFixed ? 'Traffic Shaping ON' : 'Quá tải!'} accentColor={isFixed ? '#10b981' : '#f43f5e'} alertText={isFixed ? 'FIXED ✓' : 'BUFFER FULL 6/6'} alertColor={isFixed ? '#10b981' : '#f43f5e'} />
        <BufferQueue3D position={[1.4, 0.25, 0]} fillCount={isFixed ? 2 : 6} capacity={6} isDropping={!isFixed} label="R2 Buffer" />
        <ServerModel position={[5.4, 0, 0]} label="Server" sublabel={isFixed ? 'WAN 100 Mbps' : 'WAN 10 Mbps'} accentColor="#a855f7" />
        <CableLink start={[-4.7, 0.5, 0]} end={[-2.05, 0.5, 0]} medium="fiber" active color="#38bdf8" />
        <CableLink start={[2.8, 0.5, 0]} end={[4.8, 0.5, 0]} medium={isFixed ? 'fiber' : 'copper'} active color={isFixed ? '#10b981' : '#f43f5e'} />
        <Packet3D position={[-5 + prog * 10, 1.35, 0]} activeLayers={['L3', 'L2']} status={!isFixed && prog > 0.5 ? 'dropped' : 'in-flight'} label={!isFixed && prog > 0.5 ? 'DROPPED!' : 'OK'} scale={0.82} />
      </group>
    );
  }

  if (scenario.faultType === 'bus-collision') {
    return (
      <group>
        {isFixed ? (
          <>
            <SwitchModel position={[0, 0, 0]} label="Switch L2 (Full-Duplex)" sublabel="Cô lập miền đụng độ" accentColor="#10b981" alertText="FIXED ✓" alertColor="#10b981" />
            <PCModel position={[-4.5, 0, 1.5]} label="PC-1" accentColor="#38bdf8" />
            <PCModel position={[4.5, 0, 1.5]} label="PC-3" accentColor="#38bdf8" />
            <CableLink start={[-4.5, 0.5, 1.5]} end={[0, 0.5, 0]} medium="fiber" active color="#10b981" />
            <CableLink start={[0, 0.5, 0]} end={[4.5, 0.5, 1.5]} medium="fiber" active color="#10b981" />
            <Packet3D position={[-4.5 + prog * 4.5, 1.1, 1.5 - prog * 1.5]} activeLayers={['L2']} label="Frame OK" scale={0.75} />
          </>
        ) : (
          <>
            <CableLink start={[-5.4, 0.5, 0]} end={[5.4, 0.5, 0]} medium="copper" active color="#f43f5e" thickness={3.5} label="COLLISION DOMAIN CHUNG!" />
            <PCModel position={[-4.4, 0, 1.8]} label="PC-1" accentColor="#f43f5e" />
            <PCModel position={[4.4, 0, 1.8]} label="PC-3" accentColor="#f43f5e" />
            <CableLink start={[-4.4, 0.5, 1.8]} end={[-4.4, 0.5, 0]} medium="copper" active color="#f43f5e" />
            <CableLink start={[4.4, 0.5, 1.8]} end={[4.4, 0.5, 0]} medium="copper" active color="#f43f5e" />
            <mesh position={[0, 0.8, 0]} scale={0.9 + Math.sin(timerRef.current * 24) * 0.28}>
              <octahedronGeometry args={[0.68, 0]} />
              <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={2.5} />
            </mesh>
            <Html position={[0, 1.9, 0]} center style={{ pointerEvents: 'none' }}>
              <div className="px-2 py-0.5 rounded bg-rose-950/95 border border-rose-500 text-rose-200 font-mono text-[10px] font-bold">COLLISION! JAM</div>
            </Html>
          </>
        )}
      </group>
    );
  }

  if (scenario.faultType === 'tcp-video-lag') {
    const stalled = !isFixed && prog > 0.4 && prog < 0.72;
    const x = stalled ? -0.4 : -5.0 + prog * 10.0;
    return (
      <group>
        <ServerModel position={[-5.4, 0, 0]} label="Live Video Server" sublabel={isFixed ? 'UDP/RTP (28ms)' : 'TCP (480ms Lag)'} accentColor={isFixed ? '#10b981' : '#f43f5e'} />
        <PCModel position={[5.4, 0, 0]} label="Viewer" sublabel={isFixed ? 'Phát mượt 60 FPS' : 'Đứng hình chờ ACK'} accentColor={isFixed ? '#10b981' : '#f59e0b'} alertText={isFixed ? 'SMOOTH ✓' : 'FREEZE / HOL BLOCK'} alertColor={isFixed ? '#10b981' : '#f43f5e'} />
        <CableLink start={[-4.7, 0.5, 0]} end={[4.7, 0.5, 0]} medium={isFixed ? 'fiber' : 'copper'} active color={isFixed ? '#10b981' : '#f59e0b'} label={isFixed ? 'UDP Real-time Stream' : 'TCP Retransmit Stall'} />
        <Packet3D position={[x, 1.25, 0]} activeLayers={['L7', 'L4']} status={stalled ? 'dropped' : 'in-flight'} label={isFixed ? 'UDP Video ✓' : stalled ? 'WAIT ACK...' : 'TCP Chunk'} scale={0.85} />
      </group>
    );
  }

  // mtu-block
  return (
    <group>
      <PCModel position={[-5.4, 0, 0]} label="Host A" sublabel="Gói 1400B" accentColor="#38bdf8" />
      <RouterModel position={[0, 0, 0]} label="Router R2" sublabel={isFixed ? 'DF=0 (Phân mảnh)' : 'DF=1 (Chặn!)'} accentColor={isFixed ? '#10b981' : '#f43f5e'} alertText={isFixed ? 'FRAGMENTED ✓' : 'ICMP: FRAG NEEDED'} alertColor={isFixed ? '#10b981' : '#f43f5e'} />
      <ServerModel position={[5.4, 0, 0]} label="Host B" sublabel="Sau WAN MTU 576B" accentColor="#a855f7" />
      <CableLink start={[-4.7, 0.5, 0]} end={[-0.65, 0.5, 0]} medium="fiber" active label="LAN 1500B" color="#38bdf8" />
      <CableLink start={[0.65, 0.5, 0]} end={[4.7, 0.5, 0]} medium="copper" active label="WAN MTU 576B" color={isFixed ? '#10b981' : '#f43f5e'} />
      {isFixed && prog > 0.5 ? (
        <>
          <Packet3D position={[(prog - 0.5) * 9.5, 1.25, -0.5]} activeLayers={['L3']} status="fragmented" label="F1 576B" scale={0.55} />
          <Packet3D position={[(prog - 0.5) * 9.5, 1.25, 0]} activeLayers={['L3']} status="fragmented" label="F2 576B" scale={0.55} />
          <Packet3D position={[(prog - 0.5) * 9.5, 1.25, 0.5]} activeLayers={['L3']} status="fragmented" label="F3 288B" scale={0.55} />
        </>
      ) : (
        <Packet3D
          position={[isFixed ? -5.0 + prog * 10 : Math.min(-0.9, -5.0 + prog * 8), 1.3, 0]}
          activeLayers={['L3', 'L2']}
          status={!isFixed && prog > 0.5 ? 'dropped' : 'in-flight'}
          label={!isFixed && prog > 0.5 ? 'BLOCKED (1400 > 576)' : '1400B Packet'}
          scale={0.95}
        />
      )}
    </group>
  );
};
