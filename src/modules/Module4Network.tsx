import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  buildForwardingTable,
  computeShortestPath,
  ROUTER_EDGES,
  ROUTER_NODES,
} from '../data/routingGraph';
import { useNetStore } from '../store/useNetStore';
import { PCModel, RouterModel, ServerModel } from '../components/scene/DeviceModels';
import { CableLink } from '../components/scene/CableLink';
import { Packet3D } from '../components/scene/Packet3D';
import { BufferQueue3D } from '../components/scene/BufferQueue3D';
import { PacketData } from '../types/network';

export const Module4Network: React.FC = () => {
  const m4SubMode = useNetStore((s) => s.m4SubMode);
  const m4Algo = useNetStore((s) => s.m4Algo);
  const m4Source = useNetStore((s) => s.m4Source);
  const m4Dest = useNetStore((s) => s.m4Dest);
  const m4TrafficLoad = useNetStore((s) => s.m4TrafficLoad);
  const mtuSize = useNetStore((s) => s.mtuSize);
  const sendRate = useNetStore((s) => s.sendRate);
  const isPlaying = useNetStore((s) => s.isPlaying);
  const speed = useNetStore((s) => s.speed);
  const faultSignal = useNetStore((s) => s.faultSignal);
  const inspectPacket = useNetStore((s) => s.inspectPacket);
  const selectDevice = useNetStore((s) => s.selectDevice);
  const selectedDevice = useNetStore((s) => s.selectedDevice);
  const addLog = useNetStore((s) => s.addLog);
  const incStat = useNetStore((s) => s.incStat);
  const setLiveStatus = useNetStore((s) => s.setLiveStatus);

  // ROUTING SUBMODE
  const shortest = useMemo(
    () => computeShortestPath(m4Source, m4Dest, m4Algo),
    [m4Source, m4Dest, m4Algo]
  );

  const [routeSegIdx, setRouteSegIdx] = useState(0);
  const routeProgRef = useRef(0);
  const [routePos, setRoutePos] = useState<[number, number, number]>([-6, 1.1, 0.2]);

  // QUEUING SUBMODE
  const [queueFill, setQueueFill] = useState(2);
  const [isQueueDropping, setIsQueueDropping] = useState(false);
  const [queuePktX, setQueuePktX] = useState(-5.6);
  const queueTimerRef = useRef(0);
  const lastFaultRef = useRef(faultSignal);
  const burstRef = useRef(0);

  // FRAGMENTATION SUBMODE
  const fragProgRef = useRef(0);
  const [fragPhase, setFragPhase] = useState(0); // 0..1 across full path

  useEffect(() => {
    setRouteSegIdx(0);
    routeProgRef.current = 0;
  }, [m4Source, m4Dest, m4Algo]);

  useEffect(() => {
    if (faultSignal !== lastFaultRef.current) {
      lastFaultRef.current = faultSignal;
      if (m4SubMode === 'queuing') {
        burstRef.current = 3.5;
        addLog(4, 'L3', 'Bùng nổ lưu lượng (Burst Traffic)! Hàng đợi Buffer tại Router R2 tràn bộ đệm → Tail-Drop.', 'error');
      } else if (m4SubMode === 'fragmentation') {
        addLog(4, 'L3', 'Gói 1500B chạm liên kết WAN MTU=576B → Router R2 phân mảnh thành 3 Fragment (Offset 0, 69, 138).', 'warning');
      } else {
        addLog(4, 'L3', `Đường dự phòng kích hoạt kiểm tra chi phí liên kết (${m4Algo.toUpperCase()}).`, 'warning');
      }
    }
  }, [faultSignal, m4SubMode, m4Algo, addLog]);

  useFrame((_, rawDelta) => {
    if (!isPlaying) return;
    const dt = Math.min(rawDelta, 0.05) * speed;

    if (m4SubMode === 'routing') {
      if (shortest.path.length < 2) return;
      routeProgRef.current += dt * 0.85;
      if (routeProgRef.current >= 1) {
        routeProgRef.current = 0;
        setRouteSegIdx((prev) => {
          const next = (prev + 1) % (shortest.path.length - 1);
          if (next === 0) {
            incStat('delivered');
            incStat('sent');
          }
          return next;
        });
      }
      const fromId = shortest.path[routeSegIdx] ?? shortest.path[0];
      const toId = shortest.path[routeSegIdx + 1] ?? shortest.path[shortest.path.length - 1];
      const fromN = ROUTER_NODES.find((r) => r.id === fromId)!;
      const toN = ROUTER_NODES.find((r) => r.id === toId)!;
      const t = routeProgRef.current;
      setRoutePos([
        fromN.position[0] + (toN.position[0] - fromN.position[0]) * t,
        1.15 + Math.sin(t * Math.PI) * 0.35,
        fromN.position[2] + (toN.position[2] - fromN.position[2]) * t,
      ]);
    }

    if (m4SubMode === 'queuing') {
      if (burstRef.current > 0) burstRef.current = Math.max(0, burstRef.current - dt);
      const effectiveLoad = Math.min(10, Math.max(m4TrafficLoad, sendRate) + (burstRef.current > 0 ? 5 : 0));
      queueTimerRef.current += dt;
      setQueuePktX((prev) => (prev > 5.4 ? -5.6 : prev + dt * (2.6 + effectiveLoad * 0.35)));
      if (queueTimerRef.current >= 0.45) {
        queueTimerRef.current = 0;
        const targetFill = Math.min(6, Math.max(1, Math.round((effectiveLoad / 9.5) * 6)));
        setQueueFill(targetFill);
        const dropping = effectiveLoad >= 7.2 || burstRef.current > 0;
        setIsQueueDropping(dropping);
        if (dropping) incStat('dropped');
        else incStat('delivered');
      }
    }

    if (m4SubMode === 'fragmentation') {
      fragProgRef.current += dt * 0.24;
      if (fragProgRef.current >= 1) {
        fragProgRef.current = 0;
        incStat('delivered');
        incStat('sent');
      }
      setFragPhase(fragProgRef.current);
    }
  });

  const isEdgeInPath = (a: string, b: string) =>
    shortest.edges.some(([u, v]) => (u === a && v === b) || (u === b && v === a));

  useEffect(() => {
    if (m4SubMode === 'queuing') {
      setLiveStatus({
        badge: `QUEUE R2 · ${queueFill}/6`,
        text: isQueueDropping
          ? 'Cổng vào 1 Gbps vượt tốc độ ra WAN 10 Mbps → Tràn bộ đệm!'
          : 'Hàng đợi Egress Buffer hoạt động ổn định, không rớt gói.',
        accent: isQueueDropping ? '#F43F5E' : '#10B981',
        alert: isQueueDropping ? 'TAIL-DROP!' : undefined,
      });
    } else if (m4SubMode === 'fragmentation') {
      const needFrag = mtuSize <= 576;
      setLiveStatus({
        badge: `WAN MTU ${mtuSize}B`,
        text: needFrag
          ? 'Gói 1500B tách thành 3 mảnh: [576B Off=0 MF=1] · [576B Off=69 MF=1] · [396B Off=138 MF=0]'
          : 'MTU 1500B đủ rộng → Gói tin đi nguyên vẹn, không cần phân mảnh.',
        accent: needFrag ? '#F59E0B' : '#10B981',
      });
    } else {
      setLiveStatus({
        badge: m4Algo === 'ospf' ? 'OSPF (Dijkstra Cost)' : 'RIP (Min Hops)',
        text: `${shortest.path.join(' → ')} · ${
          m4Algo === 'ospf' ? `Tổng Cost = ${shortest.totalCost}` : `Hops = ${shortest.hops}`
        } (${shortest.hops} chặng) · Click Router bất kỳ để xem Forwarding Table`,
        accent: '#10B981',
      });
    }
  }, [m4SubMode, m4Algo, shortest, queueFill, isQueueDropping, mtuSize, setLiveStatus]);

  if (m4SubMode === 'queuing') {
    return (
      <group>
        <PCModel position={[-6.0, 0, 0]} label="Host Nguồn" sublabel={`Load: ${Math.max(m4TrafficLoad, sendRate)}/10`} accentColor="#38bdf8" />
        <RouterModel
          position={[-1.4, 0, 0]}
          label="Router R2"
          sublabel="Bottleneck WAN"
          accentColor={isQueueDropping ? '#f43f5e' : '#10b981'}
          alertText={isQueueDropping ? 'BUFFER FULL · DROP!' : undefined}
        />
        <BufferQueue3D position={[1.4, 0.25, 0]} fillCount={queueFill} capacity={6} isDropping={isQueueDropping} label="Queue R2" />
        <ServerModel position={[5.8, 0, 0]} label="Server Đích" sublabel="WAN 10 Mbps" accentColor="#a855f7" />

        <CableLink start={[-5.3, 0.5, 0]} end={[-2.05, 0.5, 0]} medium="fiber" active color="#38bdf8" label="LAN 1 Gbps" pulseCount={4} pulseSpeed={1.2} />
        <CableLink start={[2.8, 0.5, 0]} end={[5.2, 0.5, 0]} medium="copper" active color={isQueueDropping ? '#f43f5e' : '#f59e0b'} label="WAN 10 Mbps" pulseCount={2} pulseSpeed={0.35} />

        <Packet3D
          position={[queuePktX, 1.35, 0]}
          activeLayers={['L7', 'L4', 'L3', 'L2']}
          status={isQueueDropping && queuePktX > 0.2 && queuePktX < 2.2 ? 'dropped' : 'in-flight'}
          label={isQueueDropping && queuePktX > 0.2 && queuePktX < 2.2 ? 'TAIL DROP!' : 'IP Pkt'}
          scale={0.85}
          onClick={() =>
            inspectPacket({
              id: 'M4-Q-1',
              label: 'IP Packet (Router Queue)',
              summary: isQueueDropping ? 'Hàng đợi đầy 6/6 → gói đến sau bị hủy (Tail-Drop)!' : 'Đang xếp hàng tại bộ đệm Egress Buffer cổng ra WAN.',
              currentLayer: 'L3',
              activeLayers: ['L7', 'L4', 'L3', 'L2'],
              status: isQueueDropping ? 'dropped' : 'in-flight',
              l3: { srcIp: '10.0.1.15', dstIp: '10.0.6.80', ttl: 63, protocol: 'TCP (6)', totalLength: 1500 },
              l4: { protocol: 'TCP', srcPort: 49152, dstPort: 443, seq: 9012, flags: 'ACK', checksum: '0x6C01' },
            })
          }
        />
      </group>
    );
  }

  if (m4SubMode === 'fragmentation') {
    const needFrag = mtuSize <= 576;
    const isBeforeR2 = fragPhase < 0.36;
    const isInWan = fragPhase >= 0.36 && fragPhase < 0.78;
    const xSingle = isBeforeR2 ? -6.0 + (fragPhase / 0.36) * 4.2 : 3.2 + ((fragPhase - 0.78) / 0.22) * 2.8;
    const wanT = (fragPhase - 0.36) / 0.42;

    const frags = [
      { id: 'F1', size: 576, offset: 0, mf: 1, z: -0.75, delay: 0.06 },
      { id: 'F2', size: 576, offset: 69, mf: 1, z: 0, delay: 0.0 },
      { id: 'F3', size: 396, offset: 138, mf: 0, z: 0.75, delay: -0.06 },
    ];

    const inspectFrag = (f: { id: string; size: number; offset: number; mf: number }) =>
      inspectPacket({
        id: `M4-FRAG-${f.id}`,
        label: `Fragment ${f.id} (${f.size}B)`,
        summary: `Mảnh IPv4 tách từ gói gốc 1500B để vừa MTU=${mtuSize}B. Offset tính theo đơn vị 8 byte.`,
        currentLayer: 'L3',
        activeLayers: ['L3', 'L2'],
        status: 'fragmented',
        l3: {
          srcIp: '10.0.1.10',
          dstIp: '10.0.6.20',
          ttl: 63,
          protocol: 'TCP (6)',
          totalLength: f.size,
          identification: '0x4A2B',
          flags: `DF=0, MF=${f.mf}`,
          fragmentOffset: f.offset,
        },
        l2: { srcMac: 'R2:00:WAN', dstMac: 'SV:00:DST', etherType: '0x0800', crc: '0xA91F2C01', crcValid: true },
      });

    return (
      <group>
        <PCModel position={[-6.0, 0, 0]} label="Host A" sublabel="Gói gốc: 1500B" accentColor="#38bdf8" />
        <RouterModel position={[-1.8, 0, 0]} label="Router R2" sublabel={needFrag ? 'Tách thành 3 mảnh' : 'Không cần phân mảnh'} accentColor="#10b981" />
        <ServerModel position={[3.2, 0, 0]} label="Router R3" sublabel="Hợp nhất (Reassembly)" accentColor="#10b981" />
        <ServerModel position={[6.0, 0, 0]} label="Host Đích" sublabel="1500B Hoàn chỉnh" accentColor="#a855f7" />

        <CableLink start={[-5.3, 0.5, 0]} end={[-2.45, 0.5, 0]} medium="fiber" active label="LAN · MTU 1500B" color="#38bdf8" />
        <CableLink
          start={[-1.15, 0.5, 0]}
          end={[2.55, 0.5, 0]}
          medium="copper"
          active
          label={`WAN · MTU ${mtuSize}B`}
          color={needFrag ? '#f59e0b' : '#10b981'}
        />
        <CableLink start={[3.85, 0.5, 0]} end={[5.3, 0.5, 0]} medium="fiber" active label="LAN · MTU 1500B" color="#a855f7" />

        {!needFrag || !isInWan ? (
          <Packet3D
            position={[Math.max(-5.8, Math.min(5.8, xSingle)), 1.4, 0]}
            activeLayers={['L7', 'L4', 'L3', 'L2']}
            label={!isBeforeR2 && needFrag ? '1500B (Đã hợp nhất ✓)' : 'IP 1500B (ID=0x4A2B)'}
            scale={1.05}
            onClick={() => inspectFrag({ id: 'FULL', size: 1500, offset: 0, mf: 0 })}
          />
        ) : (
          frags.map((f) => {
            const localT = Math.max(0, Math.min(1, wanT + f.delay));
            const x = -1.6 + localT * 4.6;
            return (
              <Packet3D
                key={f.id}
                position={[x, 1.35, f.z]}
                activeLayers={['L3', 'L2']}
                status="fragmented"
                label={`${f.id}: ${f.size}B · Off=${f.offset} · MF=${f.mf}`}
                scale={0.62}
                onClick={() => inspectFrag(f)}
              />
            );
          })
        )}
      </group>
    );
  }

  // DEFAULT: ROUTING SUBMODE (6-Router weighted graph)
  return (
    <group>
      {/* Weighted links */}
      {ROUTER_EDGES.map((edge, idx) => {
        const a = ROUTER_NODES.find((r) => r.id === edge.from)!;
        const b = ROUTER_NODES.find((r) => r.id === edge.to)!;
        const inPath = isEdgeInPath(edge.from, edge.to);
        return (
          <CableLink
            key={idx}
            start={[a.position[0], 0.45, a.position[2]]}
            end={[b.position[0], 0.45, b.position[2]]}
            medium={inPath ? 'fiber' : 'copper'}
            color={inPath ? '#10b981' : '#475569'}
            active={inPath}
            thickness={inPath ? 3.5 : 1.8}
            label={`Cost ${edge.cost}`}
            labelColor={inPath ? '#34d399' : '#94a3b8'}
            pulseCount={inPath ? 2 : 0}
          />
        );
      })}

      {/* 6 Routers */}
      {ROUTER_NODES.map((node) => {
        const isOnPath = shortest.path.includes(node.id);
        const isSrc = node.id === m4Source;
        const isDst = node.id === m4Dest;
        return (
          <RouterModel
            key={node.id}
            position={node.position}
            label={node.label}
            sublabel={`${node.subnet}${isSrc ? ' · SRC' : isDst ? ' · DST' : ''}`}
            accentColor={isSrc ? '#38bdf8' : isDst ? '#a855f7' : isOnPath ? '#10b981' : '#64748b'}
            highlight={isOnPath}
            selected={selectedDevice?.id === node.id}
            onClick={() =>
              selectDevice({
                id: node.id,
                name: `Router ${node.label}`,
                type: 'router',
                ip: node.ip,
                mac: node.mac,
                description: `Đang chạy thuật toán ${m4Algo === 'ospf' ? 'OSPF (Link-State / Dijkstra — tối ưu tổng chi phí)' : 'RIP (Distance-Vector — tối ưu số bước nhảy)'}.`,
                forwardingTable: buildForwardingTable(node.id, m4Algo, m4Dest),
              })
            }
          />
        );
      })}

      {/* Animated routed packet */}
      <Packet3D
        position={routePos}
        activeLayers={['L7', 'L4', 'L3', 'L2']}
        label={`${m4Algo.toUpperCase()} Packet`}
        scale={0.85}
        onClick={() =>
          inspectPacket({
            id: `M4-RT-${m4Algo}`,
            label: `${m4Algo.toUpperCase()} Routed Packet`,
            summary: `Đường ngắn nhất (${m4Source}→${m4Dest}): ${shortest.path.join(' → ')}`,
            currentLayer: 'L3',
            activeLayers: ['L7', 'L4', 'L3', 'L2'],
            status: 'in-flight',
            l3: {
              srcIp: ROUTER_NODES.find((r) => r.id === m4Source)?.ip ?? '10.0.1.1',
              dstIp: ROUTER_NODES.find((r) => r.id === m4Dest)?.ip ?? '10.0.6.1',
              ttl: Math.max(1, 64 - routeSegIdx),
              protocol: m4Algo === 'ospf' ? 'OSPF/IP' : 'RIP/IP',
              totalLength: 1280,
            },
          })
        }
      />
    </group>
  );
};
