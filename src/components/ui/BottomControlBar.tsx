import React from 'react';
import { AlertTriangle, Pause, Play, Send, StepForward } from 'lucide-react';
import { MODULES_META } from '../../data/curriculum';
import { useNetStore } from '../../store/useNetStore';

export const BottomControlBar: React.FC = () => {
  const activeModule = useNetStore((s) => s.activeModule);
  const activeMode = useNetStore((s) => s.activeMode);
  const isPlaying = useNetStore((s) => s.isPlaying);
  const speed = useNetStore((s) => s.speed);
  const inspectPaused = useNetStore((s) => s.inspectPaused);
  const liveStatus = useNetStore((s) => s.liveStatus);
  const togglePlaying = useNetStore((s) => s.togglePlaying);
  const setSpeed = useNetStore((s) => s.setSpeed);
  const triggerStep = useNetStore((s) => s.triggerStep);
  const triggerSend = useNetStore((s) => s.triggerSend);
  const triggerFault = useNetStore((s) => s.triggerFault);

  if (activeMode === 'labs') return null;
  const meta = MODULES_META[activeModule];

  return (
    <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 max-w-[calc(100%-24px)] pointer-events-none">
      {/* Live Stage Telemetry Banner (replaces bulky 3D floor HTML cards) */}
      {liveStatus && (
        <div className="pointer-events-auto studio-dock rounded-xl px-3.5 py-1.5 flex flex-col items-center gap-1 max-w-2xl text-center">
          {liveStatus.chips && liveStatus.chips.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-mono">
              {liveStatus.chips.map((c, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <span className="text-slate-600">→</span>}
                  <span
                    className="px-2 py-0.5 rounded-md border transition-colors"
                    style={{
                      borderColor: c.active ? `${c.color}88` : 'rgba(148,163,184,0.16)',
                      backgroundColor: c.active ? `${c.color}20` : 'transparent',
                      color: c.active ? '#f8fafc' : '#64748b',
                    }}
                  >
                    {c.label}
                  </span>
                </React.Fragment>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11.5px]">
            <span
              className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wide shrink-0"
              style={{
                backgroundColor: `${liveStatus.accent ?? meta.accentColor}22`,
                color: liveStatus.accent ?? meta.accentColor,
                border: `1px solid ${liveStatus.accent ?? meta.accentColor}44`,
              }}
            >
              {liveStatus.badge}
            </span>
            <span className="text-slate-200">{liveStatus.text}</span>
            {liveStatus.alert && (
              <span className="text-[10.5px] font-mono font-bold text-rose-400">· {liveStatus.alert}</span>
            )}
          </div>
        </div>
      )}

      {/* Floating Symmetrical Simulation Control Dock */}
      <div className="pointer-events-auto studio-dock rounded-2xl px-2.5 py-1.5 flex flex-wrap items-center justify-center gap-2">
        {/* Play / Pause */}
        <button
          onClick={togglePlaying}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all whitespace-nowrap ${
            isPlaying
              ? 'bg-sky-500/20 text-sky-200 border-sky-400/40 hover:bg-sky-500/30'
              : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45 hover:bg-emerald-500/30'
          }`}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isPlaying ? 'Tạm dừng' : inspectPaused ? 'Tiếp tục' : 'Chạy'}</span>
        </button>

        {/* Step-by-Step */}
        <button
          onClick={triggerStep}
          title="Chạy từng bước (Step-by-Step)"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-white/[0.04] hover:bg-white/[0.09] text-slate-200 border border-white/[0.08] transition-colors whitespace-nowrap"
        >
          <StepForward className="w-3.5 h-3.5 text-slate-300" />
          <span className="hidden sm:inline">Từng bước</span>
        </button>

        <div className="h-5 w-px bg-white/[0.08] hidden sm:block" />

        {/* Speed Control */}
        <div className="flex items-center gap-2 px-1.5">
          <span className="text-[10.5px] font-mono text-slate-400 hidden md:inline">Tốc độ</span>
          <input
            type="range"
            min={0.25}
            max={2}
            step={0.25}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="cyber-slider w-20 sm:w-24"
          />
          <span className="text-[11px] font-mono font-bold text-sky-300 tabular-nums w-9 text-right">
            {speed.toFixed(2)}x
          </span>
        </div>

        <div className="h-5 w-px bg-white/[0.08] hidden sm:block" />

        {/* Send Packet */}
        <button
          onClick={triggerSend}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-200 border border-indigo-400/35 transition-colors whitespace-nowrap"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Gửi mới</span>
        </button>

        {/* Inject Fault */}
        <button
          onClick={triggerFault}
          title={`Kích hoạt sự cố: ${meta.faultLabel}`}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border border-rose-500/45 shadow-[0_0_16px_rgba(244,63,94,0.22)] transition-all whitespace-nowrap"
        >
          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          <span>Sự cố</span>
          <span className="hidden xl:inline text-[10px] font-mono text-rose-300/80">· {meta.faultLabel}</span>
        </button>
      </div>
    </div>
  );
};
