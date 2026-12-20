import React, { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useNetStore } from '../store/useNetStore';
import { PCModel, ServerModel } from '../components/scene/DeviceModels';
import { CableLink } from '../components/scene/CableLink';
import { Packet3D } from '../components/scene/Packet3D';
import { PacketData } from '../types/network';

interface FlyingPkt {
  id: number;
  seq: number;
  isAck?: boolean;
  progress: number;
  dropped?: boolean;
  retransmit?: boolean;
  label: string;
}

const LEFT_X = -6.0;
const RIGHT_X = 6.0;

export const Module3Transport: React.FC = () => {
  const m3View = useNetStore((s) => s.m3View);
  const m3WindowAlgo = useNetStore((s) => s.m3WindowAlgo);
  const isPlaying = useNetStore((s) => s.isPlaying);
  const speed = useNetStore((s) => s.speed);
  const packetLossRate = useNetStore((s) => s.packetLossRate);
  const faultSignal = useNetStore((s) => s.faultSignal);
  const sendSignal = useNetStore((s) => s.sendSignal);
  const inspectPacket = useNetStore((s) => s.inspectPacket);
  const addLog = useNetStore((s) => s.addLog);
  const incStat = useNetStore((s) => s.incStat);
  const pushCwndPoint = useNetStore((s) => s.pushCwndPoint);
  const resetCwnd = useNetStore((s) => s.resetCwnd);
  const setLiveStatus = useNetStore((s) => s.setLiveStatus);

  const [tcpPhase, setTcpPhase] = useState<'syn' | 'syn-ack' | 'ack' | 'stream'>('syn');
  const [tcpSeq, setTcpSeq] = useState(1);
  const [udpSeq, setUdpSeq] = useState(1);
  const [cwnd, setCwnd] = useState(4);
  const [ssthresh, setSsthresh] = useState(8);
  const [tcpAlert, setTcpAlert] = useState<string | null>(null);
  const [tcpPackets, setTcpPackets] = useState<FlyingPkt[]>([{ id: 1, seq: 0, progress: 0, label: 'SYN' }]);
  const [udpPackets, setUdpPackets] = useState<FlyingPkt[]>([{ id: 100, seq: 1, progress: 0, label: 'UDP #1' }]);

  const timerRef = useRef(0);
  const udpTimerRef = useRef(0);
  const cwndRef = useRef(4);
  const ssthreshRef = useRef(8);
  const pktIdRef = useRef(200);
  const lastFaultRef = useRef(faultSignal);
  const lastSendRef = useRef(sendSignal);
  const pendingDropRef = useRef(false);

  useEffect(() => {
    cwndRef.current = cwnd;
    ssthreshRef.current = ssthresh;
  }, [cwnd, ssthresh]);

  useEffect(() => {
    if (faultSignal !== lastFaultRef.current) {
      lastFaultRef.current = faultSignal;
      pendingDropRef.current = true;
      setTcpAlert(`MẤT GÓI! (${m3WindowAlgo === 'gbn' ? 'Go-Back-N' : 'Selective Repeat'})`);
      addLog(3, 'L4', `Mô phỏng mất gói trên đường truyền — kích hoạt Timeout & ${m3WindowAlgo === 'gbn' ? 'Go-Back-N gửi lại toàn bộ cửa sổ' : 'Selective Repeat chỉ gửi lại gói mất'}.`, 'warning');
    }
  }, [faultSignal, m3WindowAlgo, addLog]);

  useEffect(() => {
    if (sendSignal !== lastSendRef.current) {
      lastSendRef.current = sendSignal;
      setTcpPhase('syn');
      setTcpSeq(1);
      setCwnd(1);
      setSsthresh(8);
      resetCwnd();
      setTcpAlert(null);
      setTcpPackets([{ id: ++pktIdRef.current, seq: 0, progress: 0, label: 'SYN' }]);
      addLog(3, 'L4', 'Bắt đầu lại phiên TCP (3-Way Handshake: SYN → SYN-ACK → ACK).', 'info');
    }
  }, [sendSignal, addLog, resetCwnd]);

  useFrame((_, rawDelta) => {
    if (!isPlaying) return;
    const dt = Math.min(rawDelta, 0.05) * speed;

    // TCP Lane Logic
    if (m3View !== 'udp') {
      timerRef.current += dt;
      setTcpPackets((prev) => {
        const next: FlyingPkt[] = [];
        let phaseAdvance: 'syn-ack' | 'ack' | 'stream' | null = null;
        let droppedSeq: number | null = null;

        for (const p of prev) {
          const prog = p.progress + dt * (p.isAck ? 0.65 : 0.45);
          // Drop mid-air if pendingDrop or loss rate
          if (!p.isAck && tcpPhase === 'stream' && !p.dropped && !p.retransmit && p.progress < 0.45 && prog >= 0.45) {
            const shouldDrop = pendingDropRef.current || Math.random() * 100 < packetLossRate;
            if (shouldDrop) {
              pendingDropRef.current = false;
              droppedSeq = p.seq;
              incStat('dropped');
              next.push({ ...p, progress: prog, dropped: true, label: `DROP #${p.seq}` });
              continue;
            }
          }

          if (prog >= 1) {
            if (!p.isAck && !p.dropped) {
              incStat('delivered');
              if (tcpPhase === 'syn') phaseAdvance = 'syn-ack';
              else if (tcpPhase === 'ack') phaseAdvance = 'stream';
              else if (tcpPhase === 'stream') {
                // Spawn ACK returning right -> left
                next.push({
                  id: ++pktIdRef.current,
                  seq: p.seq,
                  isAck: true,
                  progress: 0,
                  label: `ACK #${p.seq + 1}`,
                });
                // AIMD cwnd update
                const newSsth = ssthreshRef.current;
                const newCwnd =
                  cwndRef.current < newSsth
                    ? Math.min(16, cwndRef.current * 2)
                    : Math.min(16, cwndRef.current + 1);
                if (newCwnd !== cwndRef.current) {
                  setCwnd(newCwnd);
                  pushCwndPoint(newCwnd, newSsth, newCwnd <= newSsth ? 'Slow Start' : 'AIMD +1');
                }
              }
            } else if (p.isAck && tcpPhase === 'syn-ack') {
              phaseAdvance = 'ack';
            }
            continue;
          }
          next.push({ ...p, progress: prog });
        }

        if (droppedSeq !== null) {
          const half = Math.max(1, Math.floor(cwndRef.current / 2));
          setSsthresh(half);
          setCwnd(1);
          pushCwndPoint(1, half, `Loss #${droppedSeq}`);
          addLog(
            3,
            'L4',
            `TCP Timeout gói Seq=${droppedSeq}! Giảm ssthresh=${half}, cwnd=1. (${m3WindowAlgo === 'gbn' ? 'Go-Back-N' : 'Selective Repeat'} retransmit)`,
            'error'
          );
          setTcpAlert(`TIMEOUT #${droppedSeq} → ${m3WindowAlgo === 'gbn' ? `Gửi lại ${droppedSeq},${droppedSeq + 1}` : `Chỉ gửi lại #${droppedSeq}`}`);
          if (m3WindowAlgo === 'gbn') {
            next.push({ id: ++pktIdRef.current, seq: droppedSeq, progress: -0.25, retransmit: true, label: `RET #${droppedSeq}` });
            next.push({ id: ++pktIdRef.current, seq: droppedSeq + 1, progress: -0.55, retransmit: true, label: `RET #${droppedSeq + 1}` });
          } else {
            next.push({ id: ++pktIdRef.current, seq: droppedSeq, progress: -0.25, retransmit: true, label: `SR #${droppedSeq}` });
          }
        }

        if (phaseAdvance === 'syn-ack') {
          setTcpPhase('syn-ack');
          next.push({ id: ++pktIdRef.current, seq: 0, isAck: true, progress: 0, label: 'SYN-ACK' });
          addLog(3, 'L4', 'TCP Handshake (2/3): Server gửi SYN-ACK.', 'info');
        } else if (phaseAdvance === 'ack') {
          setTcpPhase('ack');
          next.push({ id: ++pktIdRef.current, seq: 0, progress: 0, label: 'ACK (Open)' });
          addLog(3, 'L4', 'TCP Handshake (3/3): Client gửi ACK — Kênh tin cậy đã sẵn sàng!', 'success');
        } else if (phaseAdvance === 'stream') {
          setTcpPhase('stream');
          setTcpAlert(null);
        }

        if (tcpPhase === 'stream' && timerRef.current >= 1.55) {
          timerRef.current = 0;
          setTcpSeq((s) => {
            incStat('sent');
            return s + 1;
          });
          next.push({
            id: ++pktIdRef.current,
            seq: tcpSeq,
            progress: 0,
            label: `SEQ #${tcpSeq}`,
          });
        }

        return next.slice(-10);
      });
    }

    // UDP Lane Logic (continuous fire-and-forget)
    if (m3View !== 'tcp') {
      udpTimerRef.current += dt;
      setUdpPackets((prev) => {
        const next: FlyingPkt[] = [];
        for (const p of prev) {
          const prog = p.progress + dt * 0.72;
          if (!p.dropped && p.progress < 0.5 && prog >= 0.5 && Math.random() * 100 < packetLossRate) {
            incStat('dropped');
            addLog(3, 'L4', `UDP Datagram #${p.seq} bị mất — KHÔNG gửi lại!`, 'warning');
            next.push({ ...p, progress: prog, dropped: true, label: `LOST #${p.seq}` });
            continue;
          }
          if (prog >= 1) {
            if (!p.dropped) incStat('delivered');
            continue;
          }
          next.push({ ...p, progress: prog });
        }
        if (udpTimerRef.current >= 0.85) {
          udpTimerRef.current = 0;
          const curSeq = udpSeq;
          setUdpSeq((s) => s + 1);
          incStat('sent');
          next.push({
            id: ++pktIdRef.current,
            seq: curSeq,
            progress: 0,
            label: `UDP #${curSeq}`,
          });
        }
        return next.slice(-10);
      });
    }
  });

  const makeTcpPacketData = (p: FlyingPkt): PacketData => ({
    id: `TCP-${p.id}`,
    label: `TCP ${p.label}`,
    summary: p.retransmit
      ? `Truyền lại bằng cơ chế ${m3WindowAlgo === 'gbn' ? 'Go-Back-N' : 'Selective Repeat'}`
      : p.isAck
      ? 'Gói biên nhận xác nhận dữ liệu đã đến đích'
      : 'Segment TCP đảm bảo tin cậy & đúng thứ tự',
    currentLayer: 'L4',
    activeLayers: p.isAck ? ['L4'] : ['L7', 'L4', 'L3'],
    status: p.dropped ? 'dropped' : p.retransmit ? 'retransmitted' : 'in-flight',
    l4: {
      protocol: 'TCP',
      srcPort: p.isAck ? 443 : 54321,
      dstPort: p.isAck ? 54321 : 443,
      seq: p.seq,
      ack: p.isAck ? p.seq + 1 : 1,
      flags: p.label.includes('SYN-ACK') ? 'SYN, ACK' : p.label.includes('SYN') ? 'SYN' : p.isAck ? 'ACK' : 'PSH, ACK',
      window: cwnd * 1460,
      checksum: '0x7B21',
    },
    l3: { srcIp: p.isAck ? '203.162.4.191' : '192.168.1.10', dstIp: p.isAck ? '192.168.1.10' : '203.162.4.191', ttl: 64, protocol: 'TCP (6)', totalLength: 1460 },
    l7: { protocol: 'HTTPS', payload: `Stream Chunk #${p.seq} (tin cậy)` },
  });

  const makeUdpPacketData = (p: FlyingPkt): PacketData => ({
    id: `UDP-${p.id}`,
    label: `UDP ${p.label}`,
    summary: 'Datagram UDP nhẹ (Header 8 byte): không bắt tay, không ACK, không gửi lại khi mất.',
    currentLayer: 'L4',
    activeLayers: ['L7', 'L4'],
    status: p.dropped ? 'dropped' : 'in-flight',
    l4: {
      protocol: 'UDP',
      srcPort: 50004,
      dstPort: 5004,
      length: 1200,
      checksum: '0x1C0E',
    },
    l7: { protocol: 'RTP/Video', payload: `Live Frame #${p.seq} (Real-time)` },
  });

  const tcpZ = m3View === 'compare' ? -2.2 : 0;
  const udpZ = m3View === 'compare' ? 2.2 : 0;

  useEffect(() => {
    setLiveStatus({
      badge: `TCP · ${tcpPhase === 'stream' ? `cwnd=${cwnd} · ss=${ssthresh}` : tcpPhase.toUpperCase()}`,
      text: `Chế độ ${m3WindowAlgo === 'gbn' ? 'Go-Back-N' : 'Selective Repeat'} so sánh với UDP (Header 8B, không bắt tay)`,
      accent: '#3B82F6',
      alert: tcpAlert ?? undefined,
    });
  }, [tcpPhase, cwnd, ssthresh, m3WindowAlgo, tcpAlert, setLiveStatus]);

  return (
    <group>
      {/* TCP Lane */}
      {m3View !== 'udp' && (
        <group position={[0, 0, tcpZ]}>
          <PCModel position={[LEFT_X, 0, 0]} label="TCP Sender" sublabel={`Port :54321 · cwnd=${cwnd}`} accentColor="#3b82f6" />
          <ServerModel position={[RIGHT_X, 0, 0]} label="TCP Receiver" sublabel={`Port :443 · ${m3WindowAlgo === 'gbn' ? 'Go-Back-N' : 'Selective Repeat'}`} accentColor="#3b82f6" alertText={tcpAlert ?? undefined} alertColor="#f43f5e" />
          <CableLink start={[LEFT_X + 0.65, 0.55, 0]} end={[RIGHT_X - 0.65, 0.55, 0]} medium="fiber" color="#3b82f6" active label={`TCP · ${tcpPhase === 'stream' ? 'Sliding Window' : '3-Way Handshake'}`} />

          {/* Glowing Sliding Window Frame */}
          {tcpPhase === 'stream' && (
            <mesh position={[-3.2, 1.35, 0]}>
              <boxGeometry args={[2.8, 1.25, 1.1]} />
              <meshBasicMaterial color="#3b82f6" wireframe transparent opacity={0.4} />
            </mesh>
          )}

          {tcpPackets.map((p) => {
            if (p.progress < 0) return null;
            const t = Math.max(0, Math.min(1, p.progress));
            const x = p.isAck
              ? RIGHT_X - 0.7 - t * (RIGHT_X - LEFT_X - 1.4)
              : LEFT_X + 0.7 + t * (RIGHT_X - LEFT_X - 1.4);
            const y = p.dropped ? 0.25 : p.isAck ? 2.15 : 1.25;
            return (
              <Packet3D
                key={p.id}
                position={[x, y, 0]}
                activeLayers={p.isAck ? ['L4'] : ['L7', 'L4', 'L3']}
                status={p.dropped ? 'dropped' : p.retransmit ? 'retransmitted' : 'in-flight'}
                label={p.label}
                scale={p.isAck ? 0.68 : 0.85}
                onClick={() => inspectPacket(makeTcpPacketData(p), true)}
              />
            );
          })}
        </group>
      )}

      {/* UDP Lane */}
      {m3View !== 'tcp' && (
        <group position={[0, 0, udpZ]}>
          <PCModel position={[LEFT_X, 0, 0]} label="UDP Sender" sublabel="Header 8B · Fire & Forget" accentColor="#f59e0b" />
          <ServerModel position={[RIGHT_X, 0, 0]} label="UDP Receiver" sublabel="Không ACK · Không gửi lại" accentColor="#f59e0b" />
          <CableLink start={[LEFT_X + 0.65, 0.55, 0]} end={[RIGHT_X - 0.65, 0.55, 0]} medium="copper" color="#f59e0b" dashed active label="UDP · Không hướng nối" />

          {udpPackets.map((p) => {
            const t = Math.max(0, Math.min(1, p.progress));
            const x = LEFT_X + 0.7 + t * (RIGHT_X - LEFT_X - 1.4);
            const y = p.dropped ? 0.2 : 1.2;
            return (
              <Packet3D
                key={p.id}
                position={[x, y, 0]}
                activeLayers={['L7', 'L4']}
                status={p.dropped ? 'dropped' : 'in-flight'}
                label={p.label}
                scale={0.72}
                onClick={() => inspectPacket(makeUdpPacketData(p), true)}
              />
            );
          })}
        </group>
      )}
    </group>
  );
};
