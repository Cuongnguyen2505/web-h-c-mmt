import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { extractTld, resolveDomainIp } from '../data/curriculum';
import { useNetStore } from '../store/useNetStore';
import { DnsNodeModel, PCModel, ServerModel } from '../components/scene/DeviceModels';
import { CableLink } from '../components/scene/CableLink';
import { Packet3D } from '../components/scene/Packet3D';
import { LayerId, PacketData } from '../types/network';

interface DnsStep {
  id: number;
  title: string;
  desc: string;
  from: [number, number, number];
  to: [number, number, number];
  layer: LayerId;
  activeLayers: LayerId[];
  label: string;
  protocol: string;
  payload: string;
  dstPort: number;
  highlightIdentity: number; // 0: Domain, 1: IP, 2: Port, 3: Socket
}

const CLIENT_POS: [number, number, number] = [-6.2, 0, 2.2];
const LOCAL_DNS_POS: [number, number, number] = [-2.0, 0, 1.0];
const ROOT_DNS_POS: [number, number, number] = [-2.0, 0, -3.2];
const TLD_DNS_POS: [number, number, number] = [2.2, 0, -3.2];
const AUTH_DNS_POS: [number, number, number] = [6.0, 0, -2.2];
const WEB_SERVER_POS: [number, number, number] = [5.8, 0, 2.4];

export const Module2Application: React.FC = () => {
  const m2Domain = useNetStore((s) => s.m2Domain);
  const m2Protocol = useNetStore((s) => s.m2Protocol);
  const m2TriggerSignal = useNetStore((s) => s.m2TriggerSignal);
  const isPlaying = useNetStore((s) => s.isPlaying);
  const speed = useNetStore((s) => s.speed);
  const stepSignal = useNetStore((s) => s.stepSignal);
  const sendSignal = useNetStore((s) => s.sendSignal);
  const faultSignal = useNetStore((s) => s.faultSignal);
  const inspectPacket = useNetStore((s) => s.inspectPacket);
  const selectDevice = useNetStore((s) => s.selectDevice);
  const addLog = useNetStore((s) => s.addLog);
  const incStat = useNetStore((s) => s.incStat);
  const selectedDevice = useNetStore((s) => s.selectedDevice);
  const setLiveStatus = useNetStore((s) => s.setLiveStatus);

  const cleanDomain = m2Domain.trim() || 'soict.hust.edu.vn';
  const resolvedIp = useMemo(() => resolveDomainIp(cleanDomain), [cleanDomain]);
  const tld = useMemo(() => extractTld(cleanDomain), [cleanDomain]);
  const webPort = m2Protocol === 'HTTPS' ? 443 : 80;

  const steps = useMemo<DnsStep[]>(
    () => [
      {
        id: 0,
        title: '1. Truy vấn đệ quy → Local DNS',
        desc: `Trình duyệt hỏi Local DNS: "${cleanDomain} có IP là gì?"`,
        from: [CLIENT_POS[0], 1.1, CLIENT_POS[2]],
        to: [LOCAL_DNS_POS[0], 1.1, LOCAL_DNS_POS[2]],
        layer: 'L7',
        activeLayers: ['L7', 'L4', 'L3'],
        label: `DNS Query: ${cleanDomain}`,
        protocol: 'DNS (UDP)',
        payload: `QUERY A ${cleanDomain}\nRecursion Desired: 1`,
        dstPort: 53,
        highlightIdentity: 0,
      },
      {
        id: 1,
        title: '2. Hỏi Root DNS (.)',
        desc: `Root DNS không biết IP đầy đủ, trả về địa chỉ máy chủ TLD (${tld})`,
        from: [LOCAL_DNS_POS[0], 1.2, LOCAL_DNS_POS[2]],
        to: [ROOT_DNS_POS[0], 1.2, ROOT_DNS_POS[2]],
        layer: 'L7',
        activeLayers: ['L7', 'L4'],
        label: `→ Root (.)`,
        protocol: 'DNS (UDP)',
        payload: `QUERY ${cleanDomain}\n→ REFERRAL: TLD ${tld} NS`,
        dstPort: 53,
        highlightIdentity: 0,
      },
      {
        id: 2,
        title: `3. Hỏi TLD DNS (${tld})`,
        desc: `TLD DNS chuyển tiếp đến Authoritative DNS quản lý miền`,
        from: [ROOT_DNS_POS[0], 1.2, ROOT_DNS_POS[2]],
        to: [TLD_DNS_POS[0], 1.2, TLD_DNS_POS[2]],
        layer: 'L7',
        activeLayers: ['L7', 'L4'],
        label: `→ TLD (${tld})`,
        protocol: 'DNS (UDP)',
        payload: `REFERRAL: Authoritative NS for ${cleanDomain}`,
        dstPort: 53,
        highlightIdentity: 0,
      },
      {
        id: 3,
        title: '4. Hỏi Authoritative DNS',
        desc: `Authoritative DNS trả bản ghi A: ${cleanDomain} → ${resolvedIp}`,
        from: [TLD_DNS_POS[0], 1.2, TLD_DNS_POS[2]],
        to: [AUTH_DNS_POS[0], 1.2, AUTH_DNS_POS[2]],
        layer: 'L7',
        activeLayers: ['L7', 'L4', 'L3'],
        label: `A Record: ${resolvedIp}`,
        protocol: 'DNS (UDP)',
        payload: `ANSWER:\n${cleanDomain}. 300 IN A ${resolvedIp}`,
        dstPort: 53,
        highlightIdentity: 1,
      },
      {
        id: 4,
        title: '5. Trả IP về Client & Cache',
        desc: `Local DNS lưu cache TTL=300s và trả IP ${resolvedIp} cho trình duyệt`,
        from: [AUTH_DNS_POS[0], 1.15, AUTH_DNS_POS[2]],
        to: [CLIENT_POS[0], 1.15, CLIENT_POS[2]],
        layer: 'L3',
        activeLayers: ['L7', 'L4', 'L3'],
        label: `IP: ${resolvedIp}`,
        protocol: 'DNS Reply',
        payload: `ANSWER: ${cleanDomain} → ${resolvedIp}\nTTL: 300s`,
        dstPort: 53,
        highlightIdentity: 1,
      },
      {
        id: 5,
        title: `6. Thiết lập Socket (Port :${webPort})`,
        desc: `Mở kết nối TCP Socket: 192.168.1.10:54321 ↔ ${resolvedIp}:${webPort}`,
        from: [CLIENT_POS[0], 1.2, CLIENT_POS[2]],
        to: [WEB_SERVER_POS[0], 1.2, WEB_SERVER_POS[2]],
        layer: 'L4',
        activeLayers: ['L4', 'L3'],
        label: `Socket :54321→:${webPort}`,
        protocol: 'TCP Socket',
        payload: `CONNECT ${resolvedIp}:${webPort}\n(${m2Protocol === 'HTTPS' ? 'TLS 1.3 Handshake' : 'Plain HTTP'})`,
        dstPort: webPort,
        highlightIdentity: 2,
      },
      {
        id: 6,
        title: `7. ${m2Protocol} GET Request`,
        desc: `Gửi yêu cầu lấy trang web qua Socket đang mở`,
        from: [CLIENT_POS[0], 1.25, CLIENT_POS[2]],
        to: [WEB_SERVER_POS[0], 1.25, WEB_SERVER_POS[2]],
        layer: 'L7',
        activeLayers: ['L7', 'L4', 'L3', 'L2'],
        label: `${m2Protocol} GET /`,
        protocol: m2Protocol,
        payload: `GET / HTTP/1.1\nHost: ${cleanDomain}\nAccept: text/html`,
        dstPort: webPort,
        highlightIdentity: 3,
      },
      {
        id: 7,
        title: `8. ${m2Protocol} 200 OK Response`,
        desc: `Web Server phản hồi HTML về đúng Socket :54321 trên trình duyệt`,
        from: [WEB_SERVER_POS[0], 1.25, WEB_SERVER_POS[2]],
        to: [CLIENT_POS[0], 1.25, CLIENT_POS[2]],
        layer: 'L7',
        activeLayers: ['L7', 'L4', 'L3', 'L2'],
        label: `200 OK (HTML)`,
        protocol: m2Protocol,
        payload: `HTTP/1.1 200 OK\nContent-Type: text/html\n<h1>Welcome to ${cleanDomain}</h1>`,
        dstPort: 54321,
        highlightIdentity: 3,
      },
    ],
    [cleanDomain, resolvedIp, tld, webPort, m2Protocol]
  );

  const [stepIdx, setStepIdx] = useState(0);
  const [pos, setPos] = useState<[number, number, number]>(steps[0].from);
  const [dnsFault, setDnsFault] = useState(false);
  const progressRef = useRef(0);
  const lastStepRef = useRef(stepSignal);
  const lastTriggerRef = useRef(m2TriggerSignal);
  const lastSendRef = useRef(sendSignal);
  const lastFaultRef = useRef(faultSignal);

  useEffect(() => {
    setStepIdx(0);
    progressRef.current = 0;
    setPos(steps[0].from);
  }, [steps]);

  useEffect(() => {
    if (m2TriggerSignal !== lastTriggerRef.current || sendSignal !== lastSendRef.current) {
      lastTriggerRef.current = m2TriggerSignal;
      lastSendRef.current = sendSignal;
      setStepIdx(0);
      progressRef.current = 0;
      setDnsFault(false);
      incStat('sent');
      addLog(2, 'L7', `Bắt đầu phân giải DNS cho tên miền "${cleanDomain}" (${m2Protocol}).`, 'info');
    }
  }, [m2TriggerSignal, sendSignal, cleanDomain, m2Protocol, addLog, incStat]);

  useEffect(() => {
    if (stepSignal !== lastStepRef.current) {
      lastStepRef.current = stepSignal;
      setStepIdx((prev) => {
        const next = (prev + 1) % steps.length;
        addLog(2, steps[next].layer, `${steps[next].title}: ${steps[next].desc}`, 'info');
        setPos(steps[next].from);
        progressRef.current = 0;
        return next;
      });
    }
  }, [stepSignal, steps, addLog]);

  useEffect(() => {
    if (faultSignal !== lastFaultRef.current) {
      lastFaultRef.current = faultSignal;
      setDnsFault(true);
      incStat('dropped');
      addLog(2, 'L7', 'DNS TIMEOUT! Local DNS không nhận được phản hồi từ máy chủ Authoritative — thử truy vấn lại.', 'error');
    }
  }, [faultSignal, addLog, incStat]);

  useFrame((_, rawDelta) => {
    if (!isPlaying) return;
    const delta = Math.min(rawDelta, 0.05) * speed;
    const curr = steps[stepIdx];
    progressRef.current += delta * 0.58;

    const t = Math.min(1, progressRef.current);
    const arc = Math.sin(t * Math.PI) * 0.9;
    const x = curr.from[0] + (curr.to[0] - curr.from[0]) * t;
    const y = curr.from[1] + (curr.to[1] - curr.from[1]) * t + arc;
    const z = curr.from[2] + (curr.to[2] - curr.from[2]) * t;
    setPos([x, y, z]);

    if (progressRef.current >= 1) {
      progressRef.current = 0;
      const next = (stepIdx + 1) % steps.length;
      if (next === 0) {
        setDnsFault(false);
        incStat('delivered');
        addLog(2, 'L7', `Hoàn tất tải trang ${m2Protocol}://${cleanDomain} (${resolvedIp}:${webPort}).`, 'success');
      }
      setStepIdx(next);
    }
  });

  const currStep = steps[stepIdx];
  const socketActive = stepIdx >= 5;

  useEffect(() => {
    setLiveStatus({
      badge: currStep.title,
      text: currStep.desc,
      accent: '#A855F7',
      alert: dnsFault ? 'DNS TIMEOUT!' : undefined,
      chips: [
        { label: `Domain: ${cleanDomain}`, active: currStep.highlightIdentity >= 0, color: '#a855f7' },
        { label: `IP: ${resolvedIp}`, active: currStep.highlightIdentity >= 1, color: '#10b981' },
        { label: `Port :${webPort}`, active: currStep.highlightIdentity >= 2, color: '#3b82f6' },
        { label: `Socket ✓`, active: currStep.highlightIdentity >= 3, color: '#38bdf8' },
      ],
    });
  }, [currStep, cleanDomain, resolvedIp, webPort, dnsFault, setLiveStatus]);

  const handleInspectPacket = () => {
    const pkt: PacketData = {
      id: `M2-${currStep.id}`,
      label: currStep.label,
      summary: currStep.desc,
      currentLayer: currStep.layer,
      activeLayers: currStep.activeLayers,
      status: dnsFault && stepIdx <= 3 ? 'dropped' : 'in-flight',
      l7: { protocol: currStep.protocol, payload: currStep.payload },
      l4: {
        protocol: currStep.protocol.includes('DNS') ? 'UDP' : 'TCP',
        srcPort: currStep.dstPort === 54321 ? webPort : 54321,
        dstPort: currStep.dstPort,
        checksum: '0x4F2A',
        length: currStep.protocol.includes('DNS') ? 48 : undefined,
        seq: currStep.protocol.includes('DNS') ? undefined : 2048,
        ack: currStep.protocol.includes('DNS') ? undefined : 1,
        flags: currStep.protocol.includes('DNS') ? undefined : 'PSH, ACK',
      },
      l3: {
        srcIp: '192.168.1.10',
        dstIp: currStep.protocol.includes('DNS') ? '8.8.8.8' : resolvedIp,
        ttl: 64,
        protocol: currStep.protocol.includes('DNS') ? 'UDP (17)' : 'TCP (6)',
        totalLength: currStep.protocol.includes('DNS') ? 76 : 480,
      },
    };
    inspectPacket(pkt, true);
  };

  return (
    <group>
      {/* Client PC */}
      <PCModel
        position={CLIENT_POS}
        label="Client Browser"
        sublabel="192.168.1.10 : 54321"
        accentColor="#38bdf8"
        selected={selectedDevice?.id === 'm2-client'}
        onClick={() =>
          selectDevice({
            id: 'm2-client',
            name: 'Client Browser (Trình duyệt)',
            type: 'pc',
            ip: '192.168.1.10',
            port: 'Ephemeral :54321',
            socketInfo: `192.168.1.10:54321 ↔ ${resolvedIp}:${webPort}`,
            description: 'Gửi truy vấn DNS để dịch tên miền thành IP, sau đó mở Socket kết nối tới Web Server.',
          })
        }
      />

      {/* DNS Hierarchy */}
      <DnsNodeModel
        position={LOCAL_DNS_POS}
        label="Local DNS (Resolver)"
        sublabel="8.8.8.8 · Cache"
        accentColor="#38bdf8"
        selected={selectedDevice?.id === 'm2-local'}
        onClick={() =>
          selectDevice({
            id: 'm2-local',
            name: 'Local DNS Resolver',
            type: 'dns',
            ip: '8.8.8.8',
            port: 'UDP :53',
            description: 'Nhận truy vấn đệ quy từ Client, thực hiện truy vấn lặp tới Root → TLD → Authoritative và lưu cache.',
          })
        }
      />
      <DnsNodeModel
        position={ROOT_DNS_POS}
        label="Root DNS (.)"
        sublabel="198.41.0.4"
        accentColor="#a855f7"
        onClick={() =>
          selectDevice({
            id: 'm2-root',
            name: 'Root DNS Server (.)',
            type: 'dns',
            ip: '198.41.0.4',
            port: 'UDP :53',
            description: `Đỉnh cây phân cấp DNS. Chuyển hướng Local DNS xuống máy chủ TLD (${tld}).`,
          })
        }
      />
      <DnsNodeModel
        position={TLD_DNS_POS}
        label={`TLD DNS (${tld})`}
        sublabel="Quản lý đuôi miền"
        accentColor="#f59e0b"
        onClick={() =>
          selectDevice({
            id: 'm2-tld',
            name: `TLD DNS (${tld})`,
            type: 'dns',
            port: 'UDP :53',
            description: `Lưu thông tin máy chủ Authoritative DNS quản lý tên miền thuộc nhóm ${tld}.`,
          })
        }
      />
      <DnsNodeModel
        position={AUTH_DNS_POS}
        label="Authoritative DNS"
        sublabel={`A: ${resolvedIp}`}
        accentColor="#10b981"
        alertText={dnsFault ? 'TIMEOUT!' : undefined}
        onClick={() =>
          selectDevice({
            id: 'm2-auth',
            name: 'Authoritative DNS Server',
            type: 'dns',
            ip: resolvedIp,
            port: 'UDP :53',
            description: `Nắm giữ bản ghi A chính thức: ${cleanDomain} → ${resolvedIp}.`,
          })
        }
      />

      {/* Web Server */}
      <ServerModel
        position={WEB_SERVER_POS}
        label="Web Server"
        sublabel={`${resolvedIp} : ${webPort}`}
        accentColor={m2Protocol === 'HTTPS' ? '#10b981' : '#a855f7'}
        selected={selectedDevice?.id === 'm2-web'}
        onClick={() =>
          selectDevice({
            id: 'm2-web',
            name: `Web Server (${m2Protocol})`,
            type: 'server',
            ip: resolvedIp,
            port: `TCP :${webPort}`,
            socketInfo: `Listening ${resolvedIp}:${webPort}`,
            description: `Lắng nghe kết nối TCP trên cổng ${webPort} (${m2Protocol}) và phục vụ nội dung cho ${cleanDomain}.`,
          })
        }
      />

      {/* Glowing Socket Port Ring around Web Server & Client */}
      {socketActive && (
        <>
          <mesh position={[CLIENT_POS[0], 0.9, CLIENT_POS[2]]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.15, 0.04, 10, 40]} />
            <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={1.8} />
          </mesh>
          <mesh position={[WEB_SERVER_POS[0], 1.1, WEB_SERVER_POS[2]]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.15, 0.04, 10, 40]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.8} />
          </mesh>
        </>
      )}

      {/* DNS Hierarchy Links */}
      <CableLink start={[CLIENT_POS[0] + 0.5, 0.5, CLIENT_POS[2] - 0.1]} end={[LOCAL_DNS_POS[0] - 0.4, 0.5, LOCAL_DNS_POS[2] + 0.1]} medium="fiber" active={stepIdx === 0 || stepIdx === 4} color="#38bdf8" />
      <CableLink start={[LOCAL_DNS_POS[0], 0.55, LOCAL_DNS_POS[2] - 0.4]} end={[ROOT_DNS_POS[0], 0.55, ROOT_DNS_POS[2] + 0.4]} medium="fiber" active={stepIdx === 1} color="#a855f7" />
      <CableLink start={[ROOT_DNS_POS[0] + 0.4, 0.55, ROOT_DNS_POS[2]]} end={[TLD_DNS_POS[0] - 0.4, 0.55, TLD_DNS_POS[2]]} medium="fiber" active={stepIdx === 2} color="#f59e0b" />
      <CableLink start={[TLD_DNS_POS[0] + 0.4, 0.55, TLD_DNS_POS[2]]} end={[AUTH_DNS_POS[0] - 0.4, 0.55, AUTH_DNS_POS[2]]} medium="fiber" active={stepIdx === 3} color="#10b981" />

      {/* Direct Socket HTTP Tunnel */}
      <CableLink
        start={[CLIENT_POS[0] + 0.7, 0.7, CLIENT_POS[2]]}
        end={[WEB_SERVER_POS[0] - 0.7, 0.7, WEB_SERVER_POS[2]]}
        medium="fiber"
        active={socketActive}
        color={socketActive ? (m2Protocol === 'HTTPS' ? '#10b981' : '#a855f7') : '#334155'}
        dashed={!socketActive}
        label={socketActive ? `Socket Tunnel · ${m2Protocol} (:${webPort})` : 'Chưa mở Socket'}
        pulseCount={3}
        pulseSpeed={0.85}
      />

      {/* Active moving packet */}
      <Packet3D
        position={pos}
        activeLayers={currStep.activeLayers}
        status={dnsFault && stepIdx <= 3 ? 'dropped' : 'in-flight'}
        label={currStep.label}
        onClick={handleInspectPacket}
      />
    </group>
  );
};
