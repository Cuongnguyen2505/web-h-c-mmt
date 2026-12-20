import React from 'react';
import { Globe, Layers, Radio, Search, Zap } from 'lucide-react';
import { DOMAIN_PRESETS } from '../../data/curriculum';
import { ROUTER_NODES } from '../../data/routingGraph';
import { useNetStore } from '../../store/useNetStore';

export const ModuleControlsHUD: React.FC = () => {
  const activeModule = useNetStore((s) => s.activeModule);
  const m1Model = useNetStore((s) => s.m1Model);
  const setM1Model = useNetStore((s) => s.setM1Model);

  const m2Domain = useNetStore((s) => s.m2Domain);
  const m2Protocol = useNetStore((s) => s.m2Protocol);
  const setM2Domain = useNetStore((s) => s.setM2Domain);
  const setM2Protocol = useNetStore((s) => s.setM2Protocol);
  const triggerM2Query = useNetStore((s) => s.triggerM2Query);

  const m3View = useNetStore((s) => s.m3View);
  const m3WindowAlgo = useNetStore((s) => s.m3WindowAlgo);
  const setM3View = useNetStore((s) => s.setM3View);
  const setM3WindowAlgo = useNetStore((s) => s.setM3WindowAlgo);

  const m4SubMode = useNetStore((s) => s.m4SubMode);
  const m4Algo = useNetStore((s) => s.m4Algo);
  const m4Source = useNetStore((s) => s.m4Source);
  const m4Dest = useNetStore((s) => s.m4Dest);
  const m4TrafficLoad = useNetStore((s) => s.m4TrafficLoad);
  const mtuSize = useNetStore((s) => s.mtuSize);
  const setM4SubMode = useNetStore((s) => s.setM4SubMode);
  const setM4Algo = useNetStore((s) => s.setM4Algo);
  const setM4Source = useNetStore((s) => s.setM4Source);
  const setM4Dest = useNetStore((s) => s.setM4Dest);
  const setM4TrafficLoad = useNetStore((s) => s.setM4TrafficLoad);
  const setMtuSize = useNetStore((s) => s.setMtuSize);

  const m5Topology = useNetStore((s) => s.m5Topology);
  const m5Medium = useNetStore((s) => s.m5Medium);
  const bitFlipNoise = useNetStore((s) => s.bitFlipNoise);
  const setM5Topology = useNetStore((s) => s.setM5Topology);
  const setM5Medium = useNetStore((s) => s.setM5Medium);
  const setBitFlipNoise = useNetStore((s) => s.setBitFlipNoise);
  const triggerM5Collision = useNetStore((s) => s.triggerM5Collision);

  return (
    <div className="absolute top-3.5 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100%-28px)]">
      {/* MODULE 1 */}
      {activeModule === 1 && (
        <div className="studio-dock rounded-2xl p-1.5 flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 px-2 text-[11px] font-medium text-purple-300">
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Mô hình</span>
          </div>
          {(['osi', 'tcpip'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setM1Model(m)}
              className={`px-3 py-1.5 rounded-xl text-[11.5px] font-semibold transition-all whitespace-nowrap ${
                m1Model === m
                  ? 'bg-purple-500 text-white shadow-[0_0_14px_rgba(168,85,247,0.45)]'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.05]'
              }`}
            >
              {m === 'osi' ? 'OSI 7 Tầng' : 'TCP/IP 4 Tầng'}
            </button>
          ))}
        </div>
      )}

      {/* MODULE 2 */}
      {activeModule === 2 && (
        <div className="studio-dock rounded-2xl p-1.5 flex flex-wrap items-center justify-center gap-2">
          <div className="flex items-center gap-1.5 pl-1.5">
            <Globe className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <input
              type="text"
              value={m2Domain}
              onChange={(e) => setM2Domain(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && triggerM2Query()}
              placeholder="soict.hust.edu.vn"
              className="bg-slate-950/90 border border-white/[0.1] rounded-xl px-2.5 py-1 text-xs font-mono text-slate-100 w-40 outline-none focus:border-purple-400/70"
            />
          </div>
          <button
            onClick={triggerM2Query}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-white text-[11px] font-semibold shadow-[0_0_12px_rgba(168,85,247,0.35)] transition-colors"
          >
            <Search className="w-3 h-3" /> Phân giải
          </button>
          <div className="flex p-0.5 rounded-xl bg-slate-950/70 border border-white/[0.08]">
            {(['HTTP', 'HTTPS'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setM2Protocol(p)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-colors ${
                  m2Protocol === p ? 'bg-emerald-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="hidden xl:flex items-center gap-1 pl-1 border-l border-white/[0.08]">
            {Object.keys(DOMAIN_PRESETS)
              .slice(0, 3)
              .map((d) => (
                <button
                  key={d}
                  onClick={() => {
                    setM2Domain(d);
                    triggerM2Query();
                  }}
                  className="px-2 py-1 rounded-lg text-[10px] font-mono bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-purple-300 transition-colors"
                >
                  {d}
                </button>
              ))}
          </div>
        </div>
      )}

      {/* MODULE 3 */}
      {activeModule === 3 && (
        <div className="studio-dock rounded-2xl p-1.5 flex flex-wrap items-center justify-center gap-2">
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'compare', label: 'So sánh TCP & UDP' },
                { id: 'tcp', label: 'Chỉ TCP' },
                { id: 'udp', label: 'Chỉ UDP' },
              ] as const
            ).map((v) => (
              <button
                key={v.id}
                onClick={() => setM3View(v.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all whitespace-nowrap ${
                  m3View === v.id
                    ? 'bg-blue-500 text-white shadow-[0_0_14px_rgba(59,130,246,0.45)]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.05]'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
          {m3View !== 'udp' && (
            <div className="flex items-center gap-1 pl-2 border-l border-white/[0.1]">
              {(
                [
                  { id: 'sr', label: 'Selective Repeat' },
                  { id: 'gbn', label: 'Go-Back-N' },
                ] as const
              ).map((a) => (
                <button
                  key={a.id}
                  onClick={() => setM3WindowAlgo(a.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-mono transition-colors whitespace-nowrap ${
                    m3WindowAlgo === a.id
                      ? 'bg-sky-500/20 text-sky-200 border border-sky-400/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODULE 4 */}
      {activeModule === 4 && (
        <div className="studio-dock rounded-2xl p-1.5 flex flex-wrap items-center justify-center gap-2">
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'routing', label: 'Định tuyến' },
                { id: 'queuing', label: 'Hàng đợi Buffer' },
                { id: 'fragmentation', label: 'Phân mảnh IP' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                onClick={() => setM4SubMode(s.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-all whitespace-nowrap ${
                  m4SubMode === s.id
                    ? 'bg-emerald-500 text-slate-950 shadow-[0_0_14px_rgba(16,185,129,0.4)]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.05]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {m4SubMode === 'routing' && (
            <div className="flex flex-wrap items-center gap-1.5 pl-2 border-l border-white/[0.1] text-[10.5px] font-mono">
              {(['ospf', 'rip'] as const).map((a) => (
                <button
                  key={a}
                  onClick={() => setM4Algo(a)}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-colors ${
                    m4Algo === a
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/45'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {a === 'ospf' ? 'OSPF' : 'RIP'}
                </button>
              ))}
              <select
                value={m4Source}
                onChange={(e) => setM4Source(e.target.value)}
                className="bg-slate-950/90 border border-white/[0.1] rounded-lg px-2 py-1 text-slate-100 outline-none"
              >
                {ROUTER_NODES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id}
                  </option>
                ))}
              </select>
              <span className="text-slate-500">→</span>
              <select
                value={m4Dest}
                onChange={(e) => setM4Dest(e.target.value)}
                className="bg-slate-950/90 border border-white/[0.1] rounded-lg px-2 py-1 text-slate-100 outline-none"
              >
                {ROUTER_NODES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id}
                  </option>
                ))}
              </select>
            </div>
          )}

          {m4SubMode === 'queuing' && (
            <div className="flex items-center gap-2 pl-2 pr-1.5 border-l border-white/[0.1] text-[11px]">
              <span className="text-slate-400">Lưu lượng</span>
              <input
                type="range"
                min={1}
                max={10}
                value={m4TrafficLoad}
                onChange={(e) => setM4TrafficLoad(Number(e.target.value))}
                className="cyber-slider w-24"
              />
              <span className="font-mono text-emerald-300 font-bold tabular-nums w-8">{m4TrafficLoad}/10</span>
            </div>
          )}

          {m4SubMode === 'fragmentation' && (
            <div className="flex items-center gap-1.5 pl-2 border-l border-white/[0.1] text-[10.5px] font-mono">
              <span className="text-slate-400">WAN MTU</span>
              <div className="flex p-0.5 rounded-xl bg-slate-950/80 border border-white/[0.08]">
                {([1500, 576] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMtuSize(m)}
                    className={`px-2.5 py-0.5 rounded-lg font-bold transition-colors ${
                      mtuSize === m ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m}B
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODULE 5 */}
      {activeModule === 5 && (
        <div className="studio-dock rounded-2xl p-1.5 flex flex-wrap items-center justify-center gap-2">
          <div className="flex items-center gap-1">
            {(['bus', 'star', 'ring', 'mesh'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setM5Topology(t)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold uppercase transition-all ${
                  m5Topology === t
                    ? 'bg-amber-500 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.05]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 pl-2 border-l border-white/[0.1]">
            <Radio className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            {(
              [
                { id: 'copper', label: 'Đồng' },
                { id: 'fiber', label: 'Quang' },
                { id: 'wireless', label: 'Vô tuyến' },
              ] as const
            ).map((med) => (
              <button
                key={med.id}
                onClick={() => setM5Medium(med.id)}
                className={`px-2 py-1 rounded-lg text-[10.5px] font-medium transition-colors whitespace-nowrap ${
                  m5Medium === med.id
                    ? 'bg-sky-500/20 text-sky-200 border border-sky-400/45'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {med.label}
              </button>
            ))}
          </div>

          <button
            onClick={triggerM5Collision}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 text-[10.5px] font-semibold whitespace-nowrap transition-colors"
          >
            <Zap className="w-3 h-3" />
            {m5Topology === 'bus' ? '2 máy gửi cùng lúc' : 'Lật 1 bit CRC'}
          </button>

          <label className="flex items-center gap-1.5 text-[10.5px] text-slate-300 cursor-pointer pr-1.5 whitespace-nowrap">
            <input
              type="checkbox"
              checked={bitFlipNoise}
              onChange={(e) => setBitFlipNoise(e.target.checked)}
              className="accent-rose-500 rounded"
            />
            Nhiễu bit
          </label>
        </div>
      )}
    </div>
  );
};
