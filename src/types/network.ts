export type LayerId = 'L7' | 'L6' | 'L5' | 'L4' | 'L3' | 'L2' | 'L1';

export type AppMode = 'simulate' | 'playground' | 'labs';

export type ModuleId = 1 | 2 | 3 | 4 | 5;

export type PacketStatus =
  | 'in-flight'
  | 'delivered'
  | 'dropped'
  | 'corrupted'
  | 'retransmitted'
  | 'fragmented';

export interface PacketL2 {
  srcMac: string;
  dstMac: string;
  etherType: string;
  crc: string;
  crcValid: boolean;
  expectedCrc?: string;
}

export interface PacketL3 {
  srcIp: string;
  dstIp: string;
  ttl: number;
  protocol: string;
  totalLength: number;
  identification?: string;
  flags?: string;
  fragmentOffset?: number;
}

export interface PacketL4 {
  protocol: 'TCP' | 'UDP';
  srcPort: number;
  dstPort: number;
  seq?: number;
  ack?: number;
  flags?: string;
  window?: number;
  length?: number;
  checksum: string;
}

export interface PacketL7 {
  protocol: string;
  payload: string;
  details?: string;
}

export interface PacketL1 {
  medium: string;
  bits: string;
}

export interface PacketData {
  id: string;
  label: string;
  summary: string;
  currentLayer: LayerId;
  activeLayers: LayerId[];
  status: PacketStatus;
  l2?: PacketL2;
  l3?: PacketL3;
  l4?: PacketL4;
  l7?: PacketL7;
  l1?: PacketL1;
}

export interface ForwardingEntry {
  destNetwork: string;
  mask: string;
  nextHop: string;
  outInterface: string;
  metric: number;
  isHighlighted?: boolean;
}

export interface MacTableEntry {
  mac: string;
  port: string;
  vlan?: string;
}

export interface DeviceInfo {
  id: string;
  name: string;
  type: 'pc' | 'server' | 'switch' | 'router' | 'dns';
  ip?: string;
  mac?: string;
  port?: string;
  description: string;
  forwardingTable?: ForwardingEntry[];
  macTable?: MacTableEntry[];
  socketInfo?: string;
}

export interface LogEntry {
  id: string;
  time: string;
  module: ModuleId;
  layer: LayerId | 'SYS';
  message: string;
  level: 'info' | 'success' | 'warning' | 'error';
}

export interface CwndPoint {
  step: number;
  cwnd: number;
  ssthresh: number;
  event?: string;
}

export interface NetStats {
  sent: number;
  delivered: number;
  dropped: number;
  corrupted: number;
}

export interface LayerMeta {
  id: LayerId;
  num: number;
  nameEn: string;
  nameVi: string;
  pdu: string;
  color: string;
  protocols: string;
  role: string;
}

export interface ModuleMeta {
  id: ModuleId;
  shortTitle: string;
  navSubtitle: string;
  title: string;
  accentColor: string;
  primaryLayer: LayerId;
  summary: string;
  keyPoints: string[];
  faultLabel: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}
