import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import { MODULES_META, OSI_LAYERS, TCPIP_LAYERS } from '../data/curriculum';
import { useNetStore } from '../store/useNetStore';
import { LayerId, PacketData, PacketStatus } from '../types/network';
import { PCModel, RouterModel, ServerModel, SwitchModel } from '../components/scene/DeviceModels';
import { Packet3D } from '../components/scene/Packet3D';
import { CableLink } from '../components/scene/CableLink';

interface StageDef {
  id: number;
  name: string;
  desc: string;
  layer: LayerId;
  activeLayers: LayerId[];
  pos: [number, number, number];
  towerSide?: 'sender' | 'receiver';
  towerHighlight?: LayerId;
  ttl: number;
  srcMac: string;
  dstMac: string;
  pduLabel: string;
}

const SENDER_X = -6.6;
const SENDER_TOWER_X = -4.1;
const SWITCH_X = -1.45;
const ROUTER_X = 1.45;
const RECEIVER_TOWER_X = 4.1;
const RECEIVER_X = 6.6;

function buildStages(model: 'osi' | 'tcpip'): StageDef[] {
  const topY = model === 'osi' ? 5.1 : 4.4;
  const stepY = model === 'osi' ? 0.56 : 0.78;
  const yAt = (idxFromTop: number) => topY - idxFromTop * stepY;

  if (model === 'osi') {
    return [
      { id: 0, name: 'L7 · Dữ liệu gốc', desc: 'PC-A tạo HTTP GET /index.html', layer: 'L7', activeLayers: ['L7'], pos: [SENDER_TOWER_X, yAt(0), 0.3], towerSide: 'sender', towerHighlight: 'L7', ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: 'Data [HTTP]' },
      { id: 1, name: 'L6 · Trình diễn', desc: 'Mã hóa TLS / nén GZIP dữ liệu', layer: 'L6', activeLayers: ['L7'], pos: [SENDER_TOWER_X, yAt(1), 0.3], towerSide: 'sender', towerHighlight: 'L6', ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: 'Data [TLS]' },
      { id: 2, name: 'L5 · Phiên', desc: 'Thiết lập phiên giao tiếp Socket', layer: 'L5', activeLayers: ['L7'], pos: [SENDER_TOWER_X, yAt(2), 0.3], towerSide: 'sender', towerHighlight: 'L5', ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: 'Data [Session]' },
      { id: 3, name: 'L4 · Đóng gói H4', desc: 'Gắn TCP Header (Port 54321→80) → Segment', layer: 'L4', activeLayers: ['L7', 'L4'], pos: [SENDER_TOWER_X, yAt(3), 0.3], towerSide: 'sender', towerHighlight: 'L4', ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: 'Segment [H4]' },
      { id: 4, name: 'L3 · Đóng gói H3', desc: 'Gắn IP Header (TTL=64) → Packet', layer: 'L3', activeLayers: ['L7', 'L4', 'L3'], pos: [SENDER_TOWER_X, yAt(4), 0.3], towerSide: 'sender', towerHighlight: 'L3', ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: 'Packet [H3+H4]' },
      { id: 5, name: 'L2 · Đóng gói H2+T', desc: 'Gắn MAC + Trailer CRC-32 → Frame', layer: 'L2', activeLayers: ['L7', 'L4', 'L3', 'L2'], pos: [SENDER_TOWER_X, yAt(5), 0.3], towerSide: 'sender', towerHighlight: 'L2', ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: 'Frame [H2+T]' },
      { id: 6, name: 'L1 · Truyền Bits', desc: 'Chuyển Frame thành xung 0/1 ra cáp LAN', layer: 'L1', activeLayers: ['L1'], pos: [-3.1, 0.85, 0.2], towerSide: 'sender', towerHighlight: 'L1', ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: '01101011...' },
      { id: 7, name: 'Switch · Đọc L2', desc: 'Switch chỉ bóc L2 kiểm tra Dst MAC rồi chuyển tiếp!', layer: 'L2', activeLayers: ['L7', 'L4', 'L3', 'L2'], pos: [SWITCH_X, 1.85, 0.2], ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: 'L2 Check [MAC]' },
      { id: 8, name: 'Router · Bóc L3', desc: 'Router gỡ L2 cũ, giảm TTL (64→63), đóng L2 mới!', layer: 'L3', activeLayers: ['L7', 'L4', 'L3', 'L2'], pos: [ROUTER_X, 1.95, 0.2], ttl: 63, srcMac: '11:22:R2', dstMac: 'CC:DD:SV', pduLabel: 'L3 Route [TTL=63]' },
      { id: 9, name: 'L1 · Nhận Bits', desc: 'Server thu tín hiệu quang/điện và ghép Frame', layer: 'L1', activeLayers: ['L1'], pos: [3.1, 0.85, 0.2], towerSide: 'receiver', towerHighlight: 'L1', ttl: 63, srcMac: '11:22:R2', dstMac: 'CC:DD:SV', pduLabel: '01101011...' },
      { id: 10, name: 'L2 · Gỡ H2+T', desc: 'Kiểm tra Dst MAC & CRC-32 hợp lệ', layer: 'L2', activeLayers: ['L7', 'L4', 'L3', 'L2'], pos: [RECEIVER_TOWER_X, yAt(5), 0.3], towerSide: 'receiver', towerHighlight: 'L2', ttl: 63, srcMac: '11:22:R2', dstMac: 'CC:DD:SV', pduLabel: 'Check CRC OK' },
      { id: 11, name: 'L3 · Gỡ H3', desc: 'Kiểm tra Dst IP đúng Server nhận', layer: 'L3', activeLayers: ['L7', 'L4', 'L3'], pos: [RECEIVER_TOWER_X, yAt(4), 0.3], towerSide: 'receiver', towerHighlight: 'L3', ttl: 63, srcMac: '11:22:R2', dstMac: 'CC:DD:SV', pduLabel: 'Packet → L4' },
      { id: 12, name: 'L4 · Gỡ H4', desc: 'Đọc Dst Port :80, giao lên Socket Web', layer: 'L4', activeLayers: ['L7', 'L4'], pos: [RECEIVER_TOWER_X, yAt(3), 0.3], towerSide: 'receiver', towerHighlight: 'L4', ttl: 63, srcMac: '11:22:R2', dstMac: 'CC:DD:SV', pduLabel: 'Segment → L7' },
      { id: 13, name: 'L7 · Hoàn tất', desc: 'Server nhận nguyên vẹn HTTP GET /index.html!', layer: 'L7', activeLayers: ['L7'], pos: [RECEIVER_TOWER_X, yAt(0), 0.3], towerSide: 'receiver', towerHighlight: 'L7', ttl: 63, srcMac: '11:22:R2', dstMac: 'CC:DD:SV', pduLabel: 'HTTP GET ✓' },
    ];
  }

  // TCP/IP 4-layer model
  return [
    { id: 0, name: 'Application (L5–7)', desc: 'Tạo HTTP GET + mã hóa TLS trong tầng Application', layer: 'L7', activeLayers: ['L7'], pos: [SENDER_TOWER_X, yAt(0), 0.3], towerSide: 'sender', towerHighlight: 'L7', ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: 'Data [HTTP]' },
    { id: 1, name: 'Transport · H4', desc: 'Gắn TCP Header (Port 54321→80) → Segment', layer: 'L4', activeLayers: ['L7', 'L4'], pos: [SENDER_TOWER_X, yAt(1), 0.3], towerSide: 'sender', towerHighlight: 'L4', ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: 'Segment [H4]' },
    { id: 2, name: 'Internet · H3', desc: 'Gắn IP Header (TTL=64) → Packet', layer: 'L3', activeLayers: ['L7', 'L4', 'L3'], pos: [SENDER_TOWER_X, yAt(2), 0.3], towerSide: 'sender', towerHighlight: 'L3', ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: 'Packet [H3+H4]' },
    { id: 3, name: 'Network Access', desc: 'Gắn MAC + CRC → Frame & chuyển sang Bits', layer: 'L2', activeLayers: ['L7', 'L4', 'L3', 'L2'], pos: [SENDER_TOWER_X, yAt(3), 0.3], towerSide: 'sender', towerHighlight: 'L2', ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: 'Frame [H2+T]' },
    { id: 4, name: 'Bits trên cáp', desc: 'Chuỗi tín hiệu điện 0/1 đi tới Switch', layer: 'L1', activeLayers: ['L1'], pos: [-3.1, 0.85, 0.2], ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: '10110010...' },
    { id: 5, name: 'Switch · L2 Check', desc: 'Switch đọc MAC, không đụng tới IP/TCP/HTTP', layer: 'L2', activeLayers: ['L7', 'L4', 'L3', 'L2'], pos: [SWITCH_X, 1.85, 0.2], ttl: 64, srcMac: 'AA:BB:01', dstMac: '11:22:R1', pduLabel: 'L2 Forward' },
    { id: 6, name: 'Router · L3 Route', desc: 'Router giảm TTL (64→63), đổi Frame L2 mới', layer: 'L3', activeLayers: ['L7', 'L4', 'L3', 'L2'], pos: [ROUTER_X, 1.95, 0.2], ttl: 63, srcMac: '11:22:R2', dstMac: 'CC:DD:SV', pduLabel: 'L3 Route' },
    { id: 7, name: 'Network Access RX', desc: 'Kiểm tra CRC & gỡ Frame L2', layer: 'L2', activeLayers: ['L7', 'L4', 'L3', 'L2'], pos: [RECEIVER_TOWER_X, yAt(3), 0.3], towerSide: 'receiver', towerHighlight: 'L2', ttl: 63, srcMac: '11:22:R2', dstMac: 'CC:DD:SV', pduLabel: 'CRC OK' },
    { id: 8, name: 'Internet RX', desc: 'Kiểm tra IP đích & gỡ Header IP', layer: 'L3', activeLayers: ['L7', 'L4', 'L3'], pos: [RECEIVER_TOWER_X, yAt(2), 0.3], towerSide: 'receiver', towerHighlight: 'L3', ttl: 63, srcMac: '11:22:R2', dstMac: 'CC:DD:SV', pduLabel: 'Packet → L4' },
    { id: 9, name: 'Transport RX', desc: 'Đọc Port :80 & gỡ TCP Header', layer: 'L4', activeLayers: ['L7', 'L4'], pos: [RECEIVER_TOWER_X, yAt(1), 0.3], towerSide: 'receiver', towerHighlight: 'L4', ttl: 63, srcMac: '11:22:R2', dstMac: 'CC:DD:SV', pduLabel: 'Segment → App' },
    { id: 10, name: 'Application RX', desc: 'Hoàn tất Decapsulation tại Web Server!', layer: 'L7', activeLayers: ['L7'], pos: [RECEIVER_TOWER_X, yAt(0), 0.3], towerSide: 'receiver', towerHighlight: 'L7', ttl: 63, srcMac: '11:22:R2', dstMac: 'CC:DD:SV', pduLabel: 'HTTP GET ✓' },
  ];
}

const LayerTower: React.FC<{
  x: number;
  side: 'sender' | 'receiver';
  model: 'osi' | 'tcpip';
  activeLayer?: LayerId;
}> = ({ x, side, model, activeLayer }) => {
  const layers = model === 'osi' ? OSI_LAYERS : TCPIP_LAYERS;
  const topY = model === 'osi' ? 5.1 : 4.4;
  const stepY = model === 'osi' ? 0.56 : 0.78;
  const slabH = model === 'osi' ? 0.42 : 0.6;

  return (
    <group position={[x, 0, -0.5]}>
      {/* Vertical backbone rail */}
      <mesh position={[0, 3.05, -0.35]}>
        <boxGeometry args={[0.07, 4.4, 0.07]} />
        <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.25} />
      </mesh>
      <Html position={[0, topY + 0.58, 0]} center distanceFactor={16} zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <div className="px-2.5 py-0.5 rounded-lg bg-[#060A15]/90 border border-white/15 text-[9.5px] font-mono font-bold text-slate-200 whitespace-nowrap">
          {side === 'sender' ? 'BÊN GỬI · Encap ↓' : 'BÊN NHẬN · Decap ↑'}
        </div>
      </Html>

      {layers.map((layer, idx) => {
        const y = topY - idx * stepY;
        const isLit = activeLayer === layer.id;
        return (
          <group key={layer.id} position={[0, y, 0]}>
            <RoundedBox args={[1.85, slabH, 0.62]} radius={0.05} smoothness={3}>
              <meshStandardMaterial
                color={layer.color}
                emissive={layer.color}
                emissiveIntensity={isLit ? 1.55 : 0.25}
                transparent
                opacity={isLit ? 0.92 : 0.34}
                metalness={0.3}
                roughness={0.25}
              />
            </RoundedBox>
            <Html position={[0, 0, 0.36]} center distanceFactor={16} zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
              <div
                className="px-1.5 py-0.5 rounded text-[8.5px] font-mono whitespace-nowrap transition-all"
                style={{
                  backgroundColor: isLit ? 'rgba(5, 8, 17, 0.94)' : 'rgba(5, 8, 17, 0.55)',
                  border: `1px solid ${isLit ? layer.color : 'rgba(255,255,255,0.08)'}`,
                  color: isLit ? '#f8fafc' : '#cbd5e1',
                  fontWeight: isLit ? 700 : 500,
                }}
              >
                {layer.id} · {layer.nameEn}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
};

export const Module1Encapsulation: React.FC = () => {
  const m1Model = useNetStore((s) => s.m1Model);
  const isPlaying = useNetStore((s) => s.isPlaying);
  const speed = useNetStore((s) => s.speed);
  const stepSignal = useNetStore((s) => s.stepSignal);
  const sendSignal = useNetStore((s) => s.sendSignal);
  const faultSignal = useNetStore((s) => s.faultSignal);
  const bitFlipNoise = useNetStore((s) => s.bitFlipNoise);
  const inspectPacket = useNetStore((s) => s.inspectPacket);
  const selectDevice = useNetStore((s) => s.selectDevice);
  const addLog = useNetStore((s) => s.addLog);
  const incStat = useNetStore((s) => s.incStat);
  const selectedPacket = useNetStore((s) => s.selectedPacket);
  const selectedDevice = useNetStore((s) => s.selectedDevice);
  const setLiveStatus = useNetStore((s) => s.setLiveStatus);

  const stages = useMemo(() => buildStages(m1Model), [m1Model]);
  const [stageIdx, setStageIdx] = useState(0);
  const [packetStatus, setPacketStatus] = useState<PacketStatus>('in-flight');
  const [faultArmed, setFaultArmed] = useState(false);
  const [faultBanner, setFaultBanner] = useState<string | null>(null);
  const progressRef = useRef(0);
  const pktCounterRef = useRef(1);
  const lastStepRef = useRef(stepSignal);
  const lastSendRef = useRef(sendSignal);
  const lastFaultRef = useRef(faultSignal);
  const posRef = useRef<[number, number, number]>(stages[0].pos);
  const packetWrapperRef = useRef<{ x: number; y: number; z: number }>({
    x: stages[0].pos[0],
    y: stages[0].pos[1],
    z: stages[0].pos[2],
  });
  const [renderPos, setRenderPos] = useState<[number, number, number]>(stages[0].pos);

  useEffect(() => {
    setStageIdx(0);
    progressRef.current = 0;
    setPacketStatus('in-flight');
    setFaultArmed(false);
    setFaultBanner(null);
    posRef.current = stages[0].pos;
    setRenderPos(stages[0].pos);
  }, [m1Model, stages]);

  useEffect(() => {
    if (stepSignal !== lastStepRef.current) {
      lastStepRef.current = stepSignal;
      setStageIdx((prev) => {
        const next = (prev + 1) % stages.length;
        const st = stages[next];
        addLog(1, st.layer, `Bước ${next + 1}/${stages.length}: ${st.name} — ${st.desc}`, 'info');
        setRenderPos(st.pos);
        progressRef.current = 0;
        return next;
      });
    }
  }, [stepSignal, stages, addLog]);

  useEffect(() => {
    if (sendSignal !== lastSendRef.current) {
      lastSendRef.current = sendSignal;
      pktCounterRef.current += 1;
      setStageIdx(0);
      progressRef.current = 0;
      setPacketStatus('in-flight');
      setFaultBanner(null);
      setFaultArmed(false);
      incStat('sent');
      addLog(1, 'L7', `Tạo gói tin mới #${pktCounterRef.current} (HTTP GET /index.html)`, 'info');
    }
  }, [sendSignal, addLog, incStat]);

  useEffect(() => {
    if (faultSignal !== lastFaultRef.current) {
      lastFaultRef.current = faultSignal;
      setFaultArmed(true);
      setFaultBanner('SỰ CỐ: Sẽ kích hoạt lỗi CRC / TTL=0');
      addLog(1, 'L2', 'Đã kích hoạt lỗi mô phỏng: Gói tin sẽ bị phát hiện sai CRC tại Switch hoặc TTL=0 tại Router.', 'warning');
    }
  }, [faultSignal, addLog]);

  const buildPacketData = (stage: StageDef, statusOverride?: PacketStatus): PacketData => {
    const status = statusOverride ?? packetStatus;
    const isBadCrc = status === 'corrupted';
    return {
      id: `M1-PKT-${pktCounterRef.current}`,
      label: `${stage.name} (#${pktCounterRef.current})`,
      summary: stage.desc,
      currentLayer: stage.layer,
      activeLayers: stage.activeLayers,
      status,
      l7: stage.activeLayers.includes('L7')
        ? { protocol: 'HTTP/1.1', payload: 'GET /index.html HTTP/1.1\nHost: soict.hust.edu.vn\nUser-Agent: NetVerse3D', details: 'Dữ liệu ứng dụng gốc' }
        : undefined,
      l4: stage.activeLayers.includes('L4')
        ? { protocol: 'TCP', srcPort: 54321, dstPort: 80, seq: 1001, ack: 1, flags: 'PSH, ACK', window: 65535, checksum: '0x9A4F' }
        : undefined,
      l3: stage.activeLayers.includes('L3')
        ? { srcIp: '192.168.1.10', dstIp: '203.162.4.191', ttl: stage.ttl, protocol: 'TCP (6)', totalLength: 520, flags: 'DF=1', fragmentOffset: 0 }
        : undefined,
      l2: stage.activeLayers.includes('L2')
        ? {
            srcMac: stage.srcMac,
            dstMac: stage.dstMac,
            etherType: '0x0800 (IPv4)',
            crc: isBadCrc ? '0xDEAD1337' : '0x7C4E91A2',
            expectedCrc: isBadCrc ? '0x7C4E91A2' : undefined,
            crcValid: !isBadCrc,
          }
        : undefined,
      l1: stage.layer === 'L1'
        ? { medium: 'Cáp đồng / Cáp quang (IEEE 802.3)', bits: '01001000 01010100 01010100 01010000...' }
        : undefined,
    };
  };

  useFrame((_, rawDelta) => {
    if (!isPlaying) return;
    const delta = Math.min(rawDelta, 0.05) * speed;
    const curr = stages[stageIdx];
    const nextIdx = (stageIdx + 1) % stages.length;
    const next = stages[nextIdx];

    // Advance phase smoothly
    progressRef.current += delta * 0.75;

    if (progressRef.current < 1) {
      const t = progressRef.current;
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const x = curr.pos[0] + (next.pos[0] - curr.pos[0]) * ease;
      const y = curr.pos[1] + (next.pos[1] - curr.pos[1]) * ease + (curr.layer === 'L1' ? Math.sin(t * Math.PI) * 0.35 : 0);
      const z = curr.pos[2] + (next.pos[2] - curr.pos[2]) * ease;
      packetWrapperRef.current = { x, y, z };
      setRenderPos([x, y, z]);
      return;
    }

    progressRef.current = 0;

    // Check fault at Switch / Router
    const isSwitchStage = next.name.includes('Switch');
    if ((faultArmed || bitFlipNoise) && isSwitchStage) {
      setPacketStatus('corrupted');
      setFaultBanner('CRC SAI! Switch hủy Frame');
      incStat('corrupted');
      incStat('dropped');
      addLog(1, 'L2', 'LỖI CRC-32 tại Switch! Frame bị hỏng bit và bị hủy.', 'error');
      setFaultArmed(false);
      setStageIdx(0);
      return;
    }

    if (nextIdx === 0) {
      incStat('delivered');
      incStat('sent');
      pktCounterRef.current += 1;
      setPacketStatus('in-flight');
      setFaultBanner(null);
      addLog(1, 'L7', `Server đã bóc tách xong gói #${pktCounterRef.current - 1}! Bắt đầu chu kỳ gói mới.`, 'success');
    } else if (next.name.includes('Router')) {
      addLog(1, 'L3', `Router bóc L2, giảm TTL (64→63), tra bảng IP & đóng Frame L2 mới.`, 'info');
    } else if (next.name.includes('Switch')) {
      addLog(1, 'L2', `Switch đọc Dst MAC (${next.dstMac}) — KHÔNG đọc IP/TCP.`, 'info');
    }

    setStageIdx(nextIdx);
    setRenderPos(next.pos);
  });

  const currentStage = stages[stageIdx];

  useEffect(() => {
    setLiveStatus({
      badge: `Bước ${stageIdx + 1}/${stages.length} · ${currentStage.name}`,
      text: currentStage.desc,
      accent: MODULES_META[1].accentColor,
      alert: faultBanner ?? undefined,
    });
  }, [stageIdx, stages.length, currentStage.name, currentStage.desc, faultBanner, setLiveStatus]);

  return (
    <group>
      {/* End Nodes */}
      <PCModel
        position={[SENDER_X, 0, 0.7]}
        label="PC-A (Client)"
        sublabel="192.168.1.10 · AA:BB:01"
        accentColor="#38bdf8"
        selected={selectedDevice?.id === 'm1-pc'}
        onClick={() =>
          selectDevice({
            id: 'm1-pc',
            name: 'PC-A (Máy gửi)',
            type: 'pc',
            ip: '192.168.1.10',
            mac: 'AA:BB:01',
            port: 'eth0 (:54321)',
            description: 'Khởi tạo thông điệp HTTP GET và thực hiện quá trình đóng gói Encapsulation từ L7 xuống L1.',
          })
        }
      />
      <ServerModel
        position={[RECEIVER_X, 0, 0.7]}
        label="Web Server"
        sublabel="203.162.4.191 · CC:DD:SV"
        accentColor="#a855f7"
        selected={selectedDevice?.id === 'm1-server'}
        onClick={() =>
          selectDevice({
            id: 'm1-server',
            name: 'Web Server (Máy nhận)',
            type: 'server',
            ip: '203.162.4.191',
            mac: 'CC:DD:SV',
            port: 'TCP :80 / :443',
            description: 'Tiếp nhận chuỗi bit từ đường truyền và bóc tách ngược Decapsulation từ L1 lên L7.',
          })
        }
      />

      {/* Intermediate Nodes */}
      <SwitchModel
        position={[SWITCH_X, 0, 0]}
        label="Switch (L2)"
        sublabel="Chỉ đọc MAC"
        accentColor="#f59e0b"
        selected={selectedDevice?.id === 'm1-sw'}
        alertText={faultBanner && currentStage.name.includes('Switch') ? faultBanner : undefined}
        onClick={() =>
          selectDevice({
            id: 'm1-sw',
            name: 'Switch L2 (LAN)',
            type: 'switch',
            mac: 'SW:00:00:00:00:01',
            description: 'Thiết bị tầng Liên kết dữ liệu. Chỉ bóc Header L2 để xem MAC đích và chuyển tiếp khung Frame.',
            macTable: [
              { mac: 'AA:BB:01', port: 'Fa0/1', vlan: 'VLAN 1' },
              { mac: '11:22:R1', port: 'Fa0/24', vlan: 'VLAN 1' },
            ],
          })
        }
      />
      <RouterModel
        position={[ROUTER_X, 0, 0]}
        label="Router (L3)"
        sublabel="Đọc IP · TTL -1"
        accentColor="#10b981"
        selected={selectedDevice?.id === 'm1-rt'}
        onClick={() =>
          selectDevice({
            id: 'm1-rt',
            name: 'Router L3 (Gateway)',
            type: 'router',
            ip: '192.168.1.1 / 203.162.4.1',
            mac: '11:22:R1 / 11:22:R2',
            description: 'Gỡ bỏ Frame L2 cũ, giảm TTL (64→63), tra Forwarding Table bằng IP đích rồi đóng Frame L2 mới.',
            forwardingTable: [
              { destNetwork: '192.168.1.0', mask: '255.255.255.0', nextHop: 'Direct', outInterface: 'Gi0/0', metric: 0 },
              { destNetwork: '203.162.4.0', mask: '255.255.255.0', nextHop: 'Direct WAN', outInterface: 'Gi0/1', metric: 1, isHighlighted: true },
            ],
          })
        }
      />

      {/* 3D Layered Architecture Towers */}
      <LayerTower
        x={SENDER_TOWER_X}
        side="sender"
        model={m1Model}
        activeLayer={currentStage.towerSide === 'sender' ? currentStage.towerHighlight : undefined}
      />
      <LayerTower
        x={RECEIVER_TOWER_X}
        side="receiver"
        model={m1Model}
        activeLayer={currentStage.towerSide === 'receiver' ? currentStage.towerHighlight : undefined}
      />

      {/* Physical Links */}
      <CableLink start={[SENDER_X + 0.65, 0.45, 0.65]} end={[SWITCH_X - 0.7, 0.45, 0]} medium="copper" active label="LAN · Copper" />
      <CableLink start={[SWITCH_X + 0.7, 0.45, 0]} end={[ROUTER_X - 0.65, 0.45, 0]} medium="copper" active label="Trunk · L2 Frame" />
      <CableLink start={[ROUTER_X + 0.65, 0.45, 0]} end={[RECEIVER_X - 0.65, 0.45, 0.65]} medium="fiber" active label="WAN · Fiber" />

      {/* Live Animated Packet */}
      <Packet3D
        position={renderPos}
        activeLayers={currentStage.activeLayers}
        status={packetStatus}
        label={currentStage.pduLabel}
        selected={selectedPacket?.id === `M1-PKT-${pktCounterRef.current}`}
        onClick={() => inspectPacket(buildPacketData(currentStage), true)}
        scale={1.06}
      />
    </group>
  );
};
