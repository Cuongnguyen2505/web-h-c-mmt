import React from 'react';
import { RotateCcw, Sliders, Zap } from 'lucide-react';
import { useNetStore } from '../../store/useNetStore';

export const PlaygroundOverlay: React.FC = () => {
  const activeMode = useNetStore((s) => s.activeMode);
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

  if (activeMode !== 'playground') return null;

  return (
    <div className="lg:hidden absolute top-16 left-3 z-20 w-[290px] studio-dock rounded-2xl p-3.5 shadow-2xl space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
          <Sliders className="w-3.5 h-3.5" />
          <span>Bảng điều khiển Playground</span>
        </div>
        <button onClick={resetStats} title="Đặt lại thống kê" className="text-[10px] text-slate-400 hover:text-slate-100 flex items-center gap-1">
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Packet Loss Slider */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px]">
          <span className="text-slate-300">Tỷ lệ mất gói</span>
          <span className="font-mono font-bold text-rose-400">{packetLossRate}%</span>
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
          <span className="text-slate-300">Băng thông / Tốc độ gửi</span>
          <span className="font-mono font-bold text-emerald-400">{sendRate}/10</span>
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

      {/* MTU Selector */}
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-300">MTU Liên kết WAN</span>
        <div className="flex rounded-md overflow-hidden border border-slate-700">
          {([1500, 576] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMtuSize(m)}
              className={`px-2.5 py-1 font-mono text-[10px] font-bold transition-colors ${
                mtuSize === m ? 'bg-emerald-500 text-slate-950' : 'bg-slate-900 text-slate-400 hover:text-slate-100'
              }`}
            >
              {m}B
            </button>
          ))}
        </div>
      </div>

      {/* Bit Flip Toggle */}
      <label className="flex items-center justify-between text-[11px] cursor-pointer">
        <span className="text-slate-300 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-400" /> Gây nhiễu đường truyền (Bit Flip)
        </span>
        <input
          type="checkbox"
          checked={bitFlipNoise}
          onChange={(e) => setBitFlipNoise(e.target.checked)}
          className="accent-rose-500 w-4 h-4 rounded cursor-pointer"
        />
      </label>

      {/* Live Stats */}
      <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-slate-800 text-center font-mono">
        <div className="bg-slate-950/60 rounded py-1">
          <div className="text-[9px] text-slate-500">Gửi</div>
          <div className="text-xs font-bold text-slate-200">{stats.sent}</div>
        </div>
        <div className="bg-slate-950/60 rounded py-1">
          <div className="text-[9px] text-emerald-500">Đích</div>
          <div className="text-xs font-bold text-emerald-400">{stats.delivered}</div>
        </div>
        <div className="bg-slate-950/60 rounded py-1">
          <div className="text-[9px] text-rose-500">Rớt</div>
          <div className="text-xs font-bold text-rose-400">{stats.dropped}</div>
        </div>
        <div className="bg-slate-950/60 rounded py-1">
          <div className="text-[9px] text-amber-500">Lỗi</div>
          <div className="text-xs font-bold text-amber-400">{stats.corrupted}</div>
        </div>
      </div>
    </div>
  );
};
