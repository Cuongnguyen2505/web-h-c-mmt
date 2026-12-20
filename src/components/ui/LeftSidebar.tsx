import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Globe,
  Layers,
  Network,
  Radio,
  RotateCcw,
  Sliders,
  Sparkles,
  Waypoints,
  Zap,
} from 'lucide-react';
import { LAYER_COLORS, MODULES_META } from '../../data/curriculum';
import { useNetStore } from '../../store/useNetStore';
import { ModuleId } from '../../types/network';

const MODULE_IDS: ModuleId[] = [1, 2, 3, 4, 5];

const MODULE_ICONS: Record<ModuleId, React.ReactNode> = {
  1: <Layers className="w-4 h-4" />,
  2: <Globe className="w-4 h-4" />,
  3: <Waypoints className="w-4 h-4" />,
  4: <Network className="w-4 h-4" />,
  5: <Radio className="w-4 h-4" />,
};

export const LeftSidebar: React.FC = () => {
  const activeMode = useNetStore((s) => s.activeMode);
  const activeModule = useNetStore((s) => s.activeModule);
  const setActiveModule = useNetStore((s) => s.setActiveModule);
  const collapsed = useNetStore((s) => s.sidebarCollapsed);
  const setCollapsed = useNetStore((s) => s.setSidebarCollapsed);

  const packetLossRate = useNetStore((s) => s.packetLossRate);
  const sendRate = useNetStore((s) => s.sendRate);
  const mtuSize = useNetStore((s) => s.mtuSize);
  const bitFlipNoise = useNetStore((s) => s.bitFlipNoise);
  const stats = useNetStore((s) => s.stats);
  const setPacketLossRate = useNetStore((s) => s.setPacketLossRate);
  const setSendRate = useNetStore((s) => s.setSendRate);
  const setMtuSize = useNetStore((s) => s.setMtuSize);
  const setBitFlipNoise = useNetStore((s) => s.setBitFlipNoise);
  const resetStats = useNetStore((s) => s.resetStats);

  return (
    <aside
      className={`studio-panel rounded-2xl shrink-0 flex flex-col overflow-hidden transition-all duration-200 z-20 ${
        collapsed ? 'w-[64px]' : 'w-[220px] xl:w-[238px]'
      }`}
    >
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-white/[0.06] flex items-center justify-between shrink-0">
        {!collapsed && (
          <span className="text-[10.5px] font-mono font-semibold uppercase tracking-widest text-slate-400">
            5 Chương Mô Phỏng
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Mở rộng danh sách chương' : 'Thu gọn danh sách chương'}
          className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.06] transition-colors ${
            collapsed ? 'mx-auto' : ''
          }`}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* 5 Curriculum Module Cards */}
      <div className="p-2 space-y-1.5 overflow-y-auto flex-1">
        {MODULE_IDS.map((id) => {
          const meta = MODULES_META[id];
          const isActive = activeModule === id;
          return (
            <button
              key={id}
              onClick={() => setActiveModule(id)}
              title={`${meta.shortTitle} — ${meta.navSubtitle}`}
              className={`group relative w-full text-left rounded-xl transition-all duration-150 border ${
                collapsed ? 'p-2 flex items-center justify-center' : 'px-2.5 py-2.5 flex items-center gap-2.5'
              } ${
                isActive
                  ? 'bg-white/[0.07] border-white/[0.14] shadow-lg'
                  : 'bg-transparent border-transparent hover:bg-white/[0.035] hover:border-white/[0.06]'
              }`}
            >
              {/* Active Left Accent Pill */}
              {isActive && (
                <span
                  className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full"
                  style={{
                    backgroundColor: meta.accentColor,
                    boxShadow: `0 0 12px ${meta.accentColor}`,
                  }}
                />
              )}

              {/* Icon Emblem */}
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                style={{
                  backgroundColor: isActive ? `${meta.accentColor}26` : 'rgba(148, 163, 184, 0.08)',
                  color: isActive ? meta.accentColor : '#94a3b8',
                  border: `1px solid ${isActive ? `${meta.accentColor}55` : 'rgba(255,255,255,0.06)'}`,
                }}
              >
                {MODULE_ICONS[id]}
              </div>

              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-[12px] font-semibold truncate ${
                        isActive ? 'text-slate-50' : 'text-slate-300 group-hover:text-slate-100'
                      }`}
                    >
                      {meta.shortTitle}
                    </span>
                    <span
                      className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shrink-0"
                      style={{
                        backgroundColor: `${meta.accentColor}1c`,
                        color: meta.accentColor,
                      }}
                    >
                      {meta.primaryLayer}
                    </span>
                  </div>
                  <div className="text-[10.5px] text-slate-400 truncate mt-0.5">
                    {meta.navSubtitle}
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Docked Section: Playground Controls OR Layer Color Key */}
      {!collapsed && (
        <div className="p-3 border-t border-white/[0.07] bg-slate-950/35 shrink-0">
          {activeMode === 'playground' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-300">
                  <Sliders className="w-3.5 h-3.5" /> Tham số Playground
                </span>
                <button
                  onClick={resetStats}
                  title="Đặt lại thống kê"
                  className="text-[10px] text-slate-400 hover:text-slate-100 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>

              {/* Packet Loss */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Tỷ lệ mất gói</span>
                  <span className="font-mono font-bold text-rose-400 tabular-nums">{packetLossRate}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={50}
                  step={5}
                  value={packetLossRate}
                  onChange={(e) => setPacketLossRate(Number(e.target.value))}
                  className="cyber-slider w-full"
                />
              </div>

              {/* Bandwidth / Send Rate */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Lưu lượng / Băng thông</span>
                  <span className="font-mono font-bold text-emerald-400 tabular-nums">{sendRate}/10</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={sendRate}
                  onChange={(e) => setSendRate(Number(e.target.value))}
                  className="cyber-slider w-full"
                />
              </div>

              {/* MTU */}
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400">MTU WAN</span>
                <div className="flex p-0.5 rounded-lg bg-slate-900 border border-white/[0.08]">
                  {([1500, 576] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMtuSize(m)}
                      className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-bold transition-colors ${
                        mtuSize === m ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {m}B
                    </button>
                  ))}
                </div>
              </div>

              {/* Bit Flip */}
              <label className="flex items-center justify-between text-[11px] cursor-pointer">
                <span className="text-slate-300 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" /> Nhiễu lật bit
                </span>
                <input
                  type="checkbox"
                  checked={bitFlipNoise}
                  onChange={(e) => setBitFlipNoise(e.target.checked)}
                  className="accent-rose-500 w-4 h-4 rounded cursor-pointer"
                />
              </label>

              {/* 2x2 Live Telemetry KPI */}
              <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-white/[0.06] font-mono tabular-nums">
                <div className="rounded-lg bg-white/[0.03] border border-white/[0.05] px-2 py-1.5 flex items-center justify-between">
                  <span className="text-[9.5px] text-slate-400">Gửi</span>
                  <span className="text-xs font-bold text-slate-100">{stats.sent}</span>
                </div>
                <div className="rounded-lg bg-emerald-500/[0.06] border border-emerald-500/20 px-2 py-1.5 flex items-center justify-between">
                  <span className="text-[9.5px] text-emerald-400">Đích</span>
                  <span className="text-xs font-bold text-emerald-300">{stats.delivered}</span>
                </div>
                <div className="rounded-lg bg-rose-500/[0.06] border border-rose-500/20 px-2 py-1.5 flex items-center justify-between">
                  <span className="text-[9.5px] text-rose-400">Rớt</span>
                  <span className="text-xs font-bold text-rose-300">{stats.dropped}</span>
                </div>
                <div className="rounded-lg bg-amber-500/[0.06] border border-amber-500/20 px-2 py-1.5 flex items-center justify-between">
                  <span className="text-[9.5px] text-amber-400">Lỗi</span>
                  <span className="text-xs font-bold text-amber-300">{stats.corrupted}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="text-[10px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                Mã màu tầng mạng
              </div>
              <div className="grid grid-cols-1 gap-1.5 text-[11px]">
                {[
                  { id: 'L7', label: 'Ứng dụng (Data)', color: LAYER_COLORS.L7 },
                  { id: 'L4', label: 'Giao vận (Segment)', color: LAYER_COLORS.L4 },
                  { id: 'L3', label: 'Mạng (Packet · IP)', color: LAYER_COLORS.L3 },
                  { id: 'L2', label: 'Liên kết (Frame · MAC)', color: LAYER_COLORS.L2 },
                  { id: 'L1', label: 'Vật lý (Bits 0/1)', color: LAYER_COLORS.L1 },
                ].map((layer) => (
                  <div key={layer.id} className="flex items-center gap-2 text-slate-300">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: layer.color, boxShadow: `0 0 8px ${layer.color}` }}
                    />
                    <span className="font-mono text-[10px] font-bold w-5" style={{ color: layer.color }}>
                      {layer.id}
                    </span>
                    <span className="text-[10.5px] text-slate-400 truncate">{layer.label}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-white/[0.06] flex items-center gap-1.5 text-[10.5px] text-sky-300/90">
                <Sparkles className="w-3.5 h-3.5 shrink-0 text-sky-400" />
                <span>Click trực tiếp gói tin 3D để mở X-Ray!</span>
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
