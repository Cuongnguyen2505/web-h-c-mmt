import { create } from 'zustand';
import {
  AppMode,
  CwndPoint,
  DeviceInfo,
  LayerId,
  LogEntry,
  ModuleId,
  NetStats,
  PacketData,
} from '../types/network';

function nowTimeStr(): string {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export interface NetStore {
  // Navigation & playback
  activeMode: AppMode;
  activeModule: ModuleId;
  isPlaying: boolean;
  inspectPaused: boolean;
  speed: number;
  stepSignal: number;
  sendSignal: number;
  faultSignal: number;
  cameraResetSignal: number;

  // UI chrome
  sidebarCollapsed: boolean;
  liveStatus: {
    badge: string;
    text: string;
    accent?: string;
    alert?: string;
    chips?: { label: string; active: boolean; color: string }[];
  } | null;

  // Inspector
  inspectorOpen: boolean;
  inspectorTab: 'xray' | 'theory' | 'logs';
  selectedPacket: PacketData | null;
  selectedDevice: DeviceInfo | null;
  logs: LogEntry[];

  // Playground params & stats
  packetLossRate: number;
  sendRate: number;
  mtuSize: 1500 | 576;
  bitFlipNoise: boolean;
  stats: NetStats;

  // Module 1
  m1Model: 'osi' | 'tcpip';

  // Module 2
  m2Domain: string;
  m2Protocol: 'HTTP' | 'HTTPS';
  m2TriggerSignal: number;

  // Module 3
  m3View: 'compare' | 'tcp' | 'udp';
  m3WindowAlgo: 'gbn' | 'sr';
  m3CwndHistory: CwndPoint[];

  // Module 4
  m4SubMode: 'routing' | 'queuing' | 'fragmentation';
  m4Algo: 'ospf' | 'rip';
  m4Source: string;
  m4Dest: string;
  m4TrafficLoad: number;

  // Module 5
  m5Topology: 'bus' | 'star' | 'ring' | 'mesh';
  m5Medium: 'copper' | 'fiber' | 'wireless';
  m5CollisionSignal: number;

  // Lab 3
  lab3ScenarioIndex: number;
  lab3Fixed: Record<number, boolean>;

  // Actions
  setActiveMode: (mode: AppMode) => void;
  setActiveModule: (module: ModuleId) => void;
  setIsPlaying: (playing: boolean) => void;
  togglePlaying: () => void;
  resumeFromInspect: () => void;
  setSpeed: (speed: number) => void;
  triggerStep: () => void;
  triggerSend: () => void;
  triggerFault: () => void;
  triggerCameraReset: () => void;

  setSidebarCollapsed: (collapsed: boolean) => void;
  setLiveStatus: (
    status: {
      badge: string;
      text: string;
      accent?: string;
      alert?: string;
      chips?: { label: string; active: boolean; color: string }[];
    } | null
  ) => void;

  setInspectorOpen: (open: boolean) => void;
  setInspectorTab: (tab: 'xray' | 'theory' | 'logs') => void;
  inspectPacket: (packet: PacketData, pause?: boolean) => void;
  selectDevice: (device: DeviceInfo | null) => void;
  addLog: (module: ModuleId, layer: LayerId | 'SYS', message: string, level?: LogEntry['level']) => void;
  clearLogs: () => void;

  setPacketLossRate: (val: number) => void;
  setSendRate: (val: number) => void;
  setMtuSize: (val: 1500 | 576) => void;
  setBitFlipNoise: (val: boolean) => void;
  incStat: (key: keyof NetStats, amount?: number) => void;
  resetStats: () => void;

  setM1Model: (model: 'osi' | 'tcpip') => void;
  setM2Domain: (domain: string) => void;
  setM2Protocol: (proto: 'HTTP' | 'HTTPS') => void;
  triggerM2Query: () => void;

  setM3View: (view: 'compare' | 'tcp' | 'udp') => void;
  setM3WindowAlgo: (algo: 'gbn' | 'sr') => void;
  pushCwndPoint: (cwnd: number, ssthresh: number, event?: string) => void;
  resetCwnd: () => void;

  setM4SubMode: (sub: 'routing' | 'queuing' | 'fragmentation') => void;
  setM4Algo: (algo: 'ospf' | 'rip') => void;
  setM4Source: (id: string) => void;
  setM4Dest: (id: string) => void;
  setM4TrafficLoad: (load: number) => void;

  setM5Topology: (topo: 'bus' | 'star' | 'ring' | 'mesh') => void;
  setM5Medium: (medium: 'copper' | 'fiber' | 'wireless') => void;
  triggerM5Collision: () => void;

  setLab3ScenarioIndex: (idx: number) => void;
  markLab3Fixed: (idx: number, fixed?: boolean) => void;
}

const INITIAL_LOGS: LogEntry[] = [
  {
    id: 'init-1',
    time: nowTimeStr(),
    module: 1,
    layer: 'SYS',
    message: 'Hệ thống NetVerse 3D đã sẵn sàng. Click vào thiết bị hoặc gói tin 3D để kiểm tra chi tiết (X-Ray).',
    level: 'success',
  },
];

const INITIAL_CWND: CwndPoint[] = [
  { step: 1, cwnd: 1, ssthresh: 8, event: 'Slow Start' },
  { step: 2, cwnd: 2, ssthresh: 8 },
  { step: 3, cwnd: 4, ssthresh: 8 },
];

export const useNetStore = create<NetStore>((set) => ({
  activeMode: 'simulate',
  activeModule: 1,
  isPlaying: true,
  inspectPaused: false,
  speed: 1,
  stepSignal: 0,
  sendSignal: 0,
  faultSignal: 0,
  cameraResetSignal: 0,

  sidebarCollapsed: false,
  liveStatus: null,

  inspectorOpen: true,
  inspectorTab: 'theory',
  selectedPacket: null,
  selectedDevice: null,
  logs: INITIAL_LOGS,

  packetLossRate: 0,
  sendRate: 5,
  mtuSize: 576,
  bitFlipNoise: false,
  stats: { sent: 0, delivered: 0, dropped: 0, corrupted: 0 },

  m1Model: 'osi',

  m2Domain: 'soict.hust.edu.vn',
  m2Protocol: 'HTTPS',
  m2TriggerSignal: 0,

  m3View: 'compare',
  m3WindowAlgo: 'sr',
  m3CwndHistory: INITIAL_CWND,

  m4SubMode: 'routing',
  m4Algo: 'ospf',
  m4Source: 'R1',
  m4Dest: 'R6',
  m4TrafficLoad: 4,

  m5Topology: 'bus',
  m5Medium: 'copper',
  m5CollisionSignal: 0,

  lab3ScenarioIndex: 0,
  lab3Fixed: {},

  setActiveMode: (activeMode) =>
    set((s) => ({
      activeMode,
      inspectPaused: false,
      sidebarCollapsed: activeMode === 'playground' ? false : s.sidebarCollapsed,
    })),
  setActiveModule: (activeModule) =>
    set((s) => ({
      activeModule,
      inspectPaused: false,
      isPlaying: true,
      selectedPacket: null,
      selectedDevice: null,
      liveStatus: null,
      inspectorTab: s.inspectorTab === 'logs' ? 'logs' : 'theory',
    })),
  setIsPlaying: (isPlaying) => set({ isPlaying, inspectPaused: false }),
  togglePlaying: () => set((s) => ({ isPlaying: !s.isPlaying, inspectPaused: false })),
  resumeFromInspect: () => set({ isPlaying: true, inspectPaused: false }),
  setSpeed: (speed) => set({ speed: Math.max(0.25, Math.min(2, speed)) }),
  triggerStep: () => set((s) => ({ stepSignal: s.stepSignal + 1, isPlaying: false, inspectPaused: false })),
  triggerSend: () => set((s) => ({ sendSignal: s.sendSignal + 1, isPlaying: true, inspectPaused: false })),
  triggerFault: () => set((s) => ({ faultSignal: s.faultSignal + 1 })),
  triggerCameraReset: () => set((s) => ({ cameraResetSignal: s.cameraResetSignal + 1 })),

  setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
  setLiveStatus: (liveStatus) => set({ liveStatus }),

  setInspectorOpen: (inspectorOpen) => set({ inspectorOpen }),
  setInspectorTab: (inspectorTab) => set({ inspectorTab, inspectorOpen: true }),
  inspectPacket: (packet, pause = true) =>
    set((s) => ({
      selectedPacket: packet,
      sidebarCollapsed: false,
  liveStatus: null,

  inspectorOpen: true,
      inspectorTab: 'xray',
      isPlaying: pause ? false : s.isPlaying,
      inspectPaused: pause ? true : s.inspectPaused,
    })),
  selectDevice: (device) =>
    set({
      selectedDevice: device,
      sidebarCollapsed: false,
  liveStatus: null,

  inspectorOpen: true,
      inspectorTab: 'theory',
    }),
  addLog: (module, layer, message, level = 'info') =>
    set((s) => ({
      logs: [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          time: nowTimeStr(),
          module,
          layer,
          message,
          level,
        },
        ...s.logs.slice(0, 59),
      ],
    })),
  clearLogs: () => set({ logs: [] }),

  setPacketLossRate: (packetLossRate) => set({ packetLossRate }),
  setSendRate: (sendRate) => set({ sendRate }),
  setMtuSize: (mtuSize) => set({ mtuSize }),
  setBitFlipNoise: (bitFlipNoise) => set({ bitFlipNoise }),
  incStat: (key, amount = 1) =>
    set((s) => ({
      stats: { ...s.stats, [key]: s.stats[key] + amount },
    })),
  resetStats: () => set({ stats: { sent: 0, delivered: 0, dropped: 0, corrupted: 0 } }),

  setM1Model: (m1Model) => set({ m1Model }),
  setM2Domain: (m2Domain) => set({ m2Domain }),
  setM2Protocol: (m2Protocol) => set({ m2Protocol }),
  triggerM2Query: () => set((s) => ({ m2TriggerSignal: s.m2TriggerSignal + 1, isPlaying: true, inspectPaused: false })),

  setM3View: (m3View) => set({ m3View }),
  setM3WindowAlgo: (m3WindowAlgo) => set({ m3WindowAlgo }),
  pushCwndPoint: (cwnd, ssthresh, event) =>
    set((s) => {
      const last = s.m3CwndHistory[s.m3CwndHistory.length - 1];
      const nextStep = last ? last.step + 1 : 1;
      return {
        m3CwndHistory: [...s.m3CwndHistory.slice(-17), { step: nextStep, cwnd, ssthresh, event }],
      };
    }),
  resetCwnd: () => set({ m3CwndHistory: INITIAL_CWND }),

  setM4SubMode: (m4SubMode) => set({ m4SubMode, selectedDevice: null, inspectPaused: false, isPlaying: true }),
  setM4Algo: (m4Algo) => set({ m4Algo }),
  setM4Source: (m4Source) => set({ m4Source }),
  setM4Dest: (m4Dest) => set({ m4Dest }),
  setM4TrafficLoad: (m4TrafficLoad) => set({ m4TrafficLoad }),

  setM5Topology: (m5Topology) => set({ m5Topology, selectedDevice: null, inspectPaused: false }),
  setM5Medium: (m5Medium) => set({ m5Medium }),
  triggerM5Collision: () => set((s) => ({ m5CollisionSignal: s.m5CollisionSignal + 1, isPlaying: true, inspectPaused: false })),

  setLab3ScenarioIndex: (lab3ScenarioIndex) => set({ lab3ScenarioIndex }),
  markLab3Fixed: (idx, fixed = true) =>
    set((s) => ({ lab3Fixed: { ...s.lab3Fixed, [idx]: fixed } })),
}));
