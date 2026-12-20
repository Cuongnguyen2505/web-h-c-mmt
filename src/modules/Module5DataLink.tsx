import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useNetStore } from '../store/useNetStore';
import { PCModel, SwitchModel } from '../components/scene/DeviceModels';
import { CableLink } from '../components/scene/CableLink';
import { Packet3D } from '../components/scene/Packet3D';
import { PacketData } from '../types/network';

const BUS_PCS: [number, number, number][] = [
  [-5.6, 0, 2.2],
  [-1.9, 0, 2.2],
  [1.9, 0, 2.2],
  [5.6, 0, 2.2],
];

const RING_NODES: [number, number, number][] = [
  [-3.8, 0, -2.4],
  [3.8, 0, -2.4],
  [3.8, 0, 2.4],
  [-3.8, 0, 2.4],
];

const MESH_NODES: [number, number, number][] = [
  [-4.2, 0, -2.2],
  [4.2, 0, -2.2],
  [4.2, 0, 2.2],
  [-4.2, 0, 2.2],
];

export const Module5DataLink: React.FC = () => {
  const m5Topology = useNetStore((s) => s.m5Topology);
  const m5Medium = useNetStore((s) => s.m5Medium);
  const m5CollisionSignal = useNetStore((s) => s.m5CollisionSignal);
  const bitFlipNoise = useNetStore((s) => s.bitFlipNoise);
  const faultSignal = useNetStore((s) => s.faultSignal);
  const isPlaying = useNetStore((s) => s.isPlaying);
  const speed = useNetStore((s) => s.speed);
  const inspectPacket = useNetStore((s) => s.inspectPacket);
  const addLog = useNetStore((s) => s.addLog);
  const incStat = useNetStore((s) => s.incStat);
  const setLiveStatus = useNetStore((s) => s.setLiveStatus);

  const [colliding, setColliding] = useState<'idle' | 'approach' | 'jam' | 'backoff'>('idle');
  const [approachProg, setApproachProg] = useState(0);
  const [backoffA, setBackoffA] = useState(0);
  const [backoffB, setBackoffB] = useState(0);
  const [normalProg, setNormalProg] = useState(0);
  const [crcError, setCrcError] = useState(false);

  const sparkRef = useRef<THREE.Group>(null);
  const phaseTimerRef = useRef(0);
  const lastColRef = useRef(m5CollisionSignal);
  const lastFaultRef = useRef(faultSignal);

  useEffect(() => {
    if (m5CollisionSignal !== lastColRef.current) {
      lastColRef.current = m5CollisionSignal;
      if (m5Topology === 'bus') {
        setColliding('approach');
        phaseTimerRef.current = 0;
        addLog(5, 'L2', 'CSMA/CD: PC-1 và PC-4 phát đồng thời trên Bus → chuẩn bị xảy ra đụng độ!', 'warning');
      } else {
        setCrcError(true);
        incStat('corrupted');
        addLog(5, 'L2', 'Lật 1 bit nhiễu giữa đường truyền → CRC-32 Trailer phát hiện lỗi!', 'error');
      }
    }
  }, [m5CollisionSignal, m5Topology, addLog, incStat]);

  useEffect(() => {
    if (faultSignal !== lastFaultRef.current) {
      lastFaultRef.current = faultSignal;
      if (m5Topology === 'bus') {
        setColliding('approach');
        phaseTimerRef.current = 0;
        addLog(5, 'L2', 'Inject Fault: Kích hoạt Collision trên Bus Ethernet (CSMA/CD).', 'warning');
      } else {
        setCrcError(true);
        incStat('corrupted');
        incStat('dropped');
        addLog(5, 'L2', 'Inject Fault: Lật 1 bit dữ liệu → Receiver hủy Frame do sai CRC-32!', 'error');
      }
    }
  }, [faultSignal, m5Topology, addLog, incStat]);

  useFrame((state, rawDelta) => {
    if (!isPlaying) return;
    const dt = Math.min(rawDelta, 0.05) * speed;

    if (m5Topology === 'bus' && colliding !== 'idle') {
      phaseTimerRef.current += dt;
      if (colliding === 'approach') {
        setApproachProg(Math.min(1, phaseTimerRef.current / 1.2));
      }
      if (colliding === 'approach' && phaseTimerRef.current >= 1.2) {
        setColliding('jam');
        setApproachProg(0);
        phaseTimerRef.current = 0;
        incStat('dropped');
        addLog(5, 'L1', 'COLLISION! Phát tín hiệu JAM toàn đường trục → chuyển sang Random Backoff.', 'error');
      } else if (colliding === 'jam' && phaseTimerRef.current >= 1.4) {
        const b1 = Number((0.8 + Math.random() * 1.4).toFixed(1));
        const b2 = Number((2.2 + Math.random() * 1.6).toFixed(1));
        setBackoffA(b1);
        setBackoffB(b2);
        setColliding('backoff');
        phaseTimerRef.current = 0;
        addLog(5, 'L2', `CSMA/CD Backoff: PC-1 chờ ${b1}s, PC-4 chờ ${b2}s trước khi truyền lại.`, 'info');
      } else if (colliding === 'backoff') {
        setBackoffA((v) => Math.max(0, Number((v - dt).toFixed(1))));
        setBackoffB((v) => Math.max(0, Number((v - dt).toFixed(1))));
        if (phaseTimerRef.current >= 2.8) {
          setColliding('idle');
          phaseTimerRef.current = 0;
          addLog(5, 'L2', 'Đường truyền đã rỗi — truyền lại thành công!', 'success');
        }
      }
    } else {
      setNormalProg((prev) => {
        const next = prev + dt * 0.38;
        if (next >= 1) {
          if (bitFlipNoise || crcError) {
            incStat('corrupted');
            incStat('dropped');
          } else {
            incStat('delivered');
          }
          setCrcError(false);
          return 0;
        }
        return next;
      });
    }

    if (sparkRef.current && colliding === 'jam') {
      const s = 1 + Math.sin(state.clock.elapsedTime * 28) * 0.35;
      sparkRef.current.scale.set(s, s, s);
      sparkRef.current.rotation.y += dt * 6;
    }
  });

  const isCorrupt = (bitFlipNoise || crcError) && normalProg > 0.45;
  const mediumColor = m5Medium === 'fiber' ? '#38bdf8' : m5Medium === 'wireless' ? '#a855f7' : '#f59e0b';

  useEffect(() => {
    const medName =
      m5Medium === 'copper'
        ? 'Cáp đồng (Xung điện)'
        : m5Medium === 'fiber'
        ? 'Cáp quang (Ánh sáng)'
        : 'Vô tuyến (Sóng RF)';
    setLiveStatus({
      badge: `TOPO ${m5Topology.toUpperCase()}`,
      text:
        colliding === 'jam'
          ? 'Phát hiện Collision trên Bus → Phát tín hiệu JAM toàn đường trục!'
          : colliding === 'backoff'
          ? `CSMA/CD Backoff: PC-1 (${backoffA}s) · PC-4 (${backoffB}s)`
          : `Môi trường truyền: ${medName} · Kiểm tra khung CRC-32`,
      accent: '#F59E0B',
      alert: isCorrupt ? 'SAI CRC-32 — HỦY FRAME!' : undefined,
    });
  }, [m5Topology, m5Medium, colliding, backoffA, backoffB, isCorrupt, setLiveStatus]);

  const makeFrameData = (label: string, bad: boolean): PacketData => ({
    id: `M5-${label}`,
    label,
    summary: bad ? 'Lỗi 1 bit xảy ra giữa đường truyền! CRC tính toán không khớp Trailer.' : `Ethernet Frame hợp lệ đi trên ${m5Medium} (Topo ${m5Topology.toUpperCase()}).`,
    currentLayer: 'L2',
    activeLayers: ['L4', 'L3', 'L2'],
    status: bad ? 'corrupted' : 'in-flight',
    l2: {
      srcMac: 'AA:00:00:00:00:01',
      dstMac: 'AA:00:00:00:00:04',
      etherType: '0x0800 (IPv4)',
      crc: bad ? '0xBAD0BEEF' : '0x9E3C12AB',
      expectedCrc: bad ? '0x9E3C12AB' : undefined,
      crcValid: !bad,
    },
    l1: {
      medium: m5Medium === 'fiber' ? 'Cáp quang (Tia sáng)' : m5Medium === 'wireless' ? 'Vô tuyến (Sóng RF)' : 'Cáp đồng (Xung điện)',
      bits: bad ? '10110[1]00 01101101 (Bit lật!)' : '10110[0]00 01101101 (Hợp lệ)',
    },
  });

  const pktPos = useMemo<[number, number, number]>(() => {
    if (m5Topology === 'bus') {
      return [-5.6 + normalProg * 11.2, 0.85, 0];
    }
    if (m5Topology === 'star') {
      const t = normalProg;
      if (t < 0.5) {
        const k = t * 2;
        return [-4.5 + k * 4.5, 1.0, 2.0 - k * 2.0];
      }
      const k = (t - 0.5) * 2;
      return [k * 4.5, 1.0, -k * 2.0];
    }
    if (m5Topology === 'ring') {
      const seg = Math.floor(normalProg * 4) % 4;
      const k = (normalProg * 4) % 1;
      const a = RING_NODES[seg];
      const b = RING_NODES[(seg + 1) % 4];
      return [a[0] + (b[0] - a[0]) * k, 1.05, a[2] + (b[2] - a[2]) * k];
    }
    // mesh
    return [-4.2 + normalProg * 8.4, 1.05, -2.2 + normalProg * 4.4];
  }, [m5Topology, normalProg]);

  return (
    <group>
      {/* BUS TOPOLOGY */}
      {m5Topology === 'bus' && (
        <group>
          <CableLink
            start={[-6.5, 0.45, 0]}
            end={[6.5, 0.45, 0]}
            medium={m5Medium}
            color={colliding === 'jam' ? '#f43f5e' : mediumColor}
            active
            thickness={colliding === 'jam' ? 4 : 3}
            label={colliding === 'jam' ? 'JAM SIGNAL!' : 'Shared Backbone Bus (Collision Domain chung)'}
            labelColor={colliding === 'jam' ? '#f43f5e' : undefined}
          />
          {BUS_PCS.map((pos, idx) => (
            <React.Fragment key={idx}>
              <CableLink start={[pos[0], 0.45, 0]} end={[pos[0], 0.45, pos[2] - 0.5]} medium={m5Medium} color={mediumColor} active={colliding !== 'jam'} />
              <PCModel
                position={pos}
                label={`PC-${idx + 1}`}
                sublabel={`MAC: ..0${idx + 1}`}
                accentColor={colliding === 'backoff' && (idx === 0 || idx === 3) ? '#f59e0b' : '#38bdf8'}
                alertText={
                  colliding === 'backoff' && idx === 0
                    ? `Backoff: ${backoffA}s`
                    : colliding === 'backoff' && idx === 3
                    ? `Backoff: ${backoffB}s`
                    : undefined
                }
                alertColor="#f59e0b"
              />
            </React.Fragment>
          ))}

          {/* Collision Frames & Spark */}
          {colliding === 'approach' && (
            <>
              <Packet3D position={[-5.6 + approachProg * 5.2, 0.9, 0]} activeLayers={['L2']} label="Frame PC-1" scale={0.78} />
              <Packet3D position={[5.6 - approachProg * 5.2, 0.9, 0]} activeLayers={['L2']} label="Frame PC-4" scale={0.78} />
            </>
          )}
          {colliding === 'jam' && (
            <group ref={sparkRef} position={[0, 0.9, 0]}>
              <mesh>
                <octahedronGeometry args={[0.72, 0]} />
                <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={2.6} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[1.25, 0.06, 8, 32]} />
                <meshBasicMaterial color="#f43f5e" />
              </mesh>
              <Html position={[0, 1.35, 0]} center distanceFactor={13} style={{ pointerEvents: 'none' }}>
                <div className="px-2.5 py-1 rounded bg-rose-950/95 border border-rose-500 text-rose-200 font-mono text-[11px] font-bold whitespace-nowrap animate-bounce">
                  COLLISION! JAM SIGNAL →
                </div>
              </Html>
            </group>
          )}
        </group>
      )}

      {/* STAR TOPOLOGY */}
      {m5Topology === 'star' && (
        <group>
          <SwitchModel position={[0, 0, 0]} label="Central Switch" sublabel="Full-Duplex · Cô lập đụng độ" accentColor="#f59e0b" />
          {[
            [-4.5, 0, 2.0],
            [-4.5, 0, -2.0],
            [4.5, 0, -2.0],
            [4.5, 0, 2.0],
          ].map((pos, idx) => (
            <React.Fragment key={idx}>
              <CableLink start={[0, 0.5, 0]} end={[pos[0], 0.5, pos[2]]} medium={m5Medium} color={mediumColor} active />
              <PCModel position={pos as [number, number, number]} label={`PC-${idx + 1}`} sublabel={`Port Fa0/${idx + 1}`} accentColor="#38bdf8" />
            </React.Fragment>
          ))}
        </group>
      )}

      {/* RING TOPOLOGY */}
      {m5Topology === 'ring' && (
        <group>
          {RING_NODES.map((pos, idx) => {
            const next = RING_NODES[(idx + 1) % 4];
            return (
              <React.Fragment key={idx}>
                <CableLink start={[pos[0], 0.5, pos[2]]} end={[next[0], 0.5, next[2]]} medium={m5Medium} color={mediumColor} active />
                <PCModel position={pos} label={`Node-${idx + 1}`} sublabel="Token Ring" accentColor="#a855f7" />
              </React.Fragment>
            );
          })}
        </group>
      )}

      {/* MESH TOPOLOGY */}
      {m5Topology === 'mesh' && (
        <group>
          {MESH_NODES.map((a, i) =>
            MESH_NODES.slice(i + 1).map((b, j) => (
              <CableLink key={`${i}-${j}`} start={[a[0], 0.5, a[2]]} end={[b[0], 0.5, b[2]]} medium={m5Medium} color={mediumColor} active />
            ))
          )}
          {MESH_NODES.map((pos, idx) => (
            <PCModel key={idx} position={pos} label={`Node-${idx + 1}`} sublabel="Full Mesh (Dự phòng)" accentColor="#10b981" />
          ))}
        </group>
      )}

      {/* Normal moving Ethernet Frame with CRC Check */}
      {!(m5Topology === 'bus' && colliding !== 'idle') && (
        <Packet3D
          position={pktPos}
          activeLayers={['L4', 'L3', 'L2']}
          status={isCorrupt ? 'corrupted' : 'in-flight'}
          label={isCorrupt ? 'CRC SAI! (Bit Flip)' : 'Frame [CRC-32 ✓]'}
          onClick={() => inspectPacket(makeFrameData(isCorrupt ? 'Frame-Corrupt' : 'Frame-OK', isCorrupt), true)}
        />
      )}
    </group>
  );
};
