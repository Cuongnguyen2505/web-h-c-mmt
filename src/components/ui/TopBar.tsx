import React from 'react';
import { motion } from 'framer-motion';
import { Box, FlaskConical, PanelRightClose, PanelRightOpen, RotateCcw, Sliders } from 'lucide-react';
import { useNetStore } from '../../store/useNetStore';
import { AppMode } from '../../types/network';

const MODE_OPTIONS: { id: AppMode; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  { id: 'simulate', label: 'Mô phỏng 3D', shortLabel: '3D', icon: <Box className="w-3.5 h-3.5" /> },
  { id: 'playground', label: 'Playground Tự do', shortLabel: 'Playground', icon: <Sliders className="w-3.5 h-3.5" /> },
  { id: 'labs', label: 'Bài tập Thực hành', shortLabel: 'Labs', icon: <FlaskConical className="w-3.5 h-3.5" /> },
];

export const TopBar: React.FC = () => {
  const activeMode = useNetStore((s) => s.activeMode);
  const setActiveMode = useNetStore((s) => s.setActiveMode);
  const triggerCameraReset = useNetStore((s) => s.triggerCameraReset);
  const inspectorOpen = useNetStore((s) => s.inspectorOpen);
  const setInspectorOpen = useNetStore((s) => s.setInspectorOpen);
  const selectedPacket = useNetStore((s) => s.selectedPacket);

  return (
    <header className="h-14 shrink-0 px-3.5 lg:px-5 bg-[#060A15]/90 backdrop-blur-xl border-b border-white/[0.07] grid grid-cols-[1fr_auto_1fr] items-center gap-3 z-30">
      {/* Left: Brand Lockup */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500/25 via-sky-500/25 to-emerald-400/25 border border-white/15 flex items-center justify-center shadow-[0_0_24px_rgba(56,189,248,0.22)] shrink-0">
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
            <path
              d="M12 2.5L20 7.2V16.8L12 21.5L4 16.8V7.2L12 2.5Z"
              stroke="url(#nvGrad)"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M12 2.5V12M12 12L20 7.2M12 12L4 7.2M12 12V21.5" stroke="url(#nvGrad)" strokeWidth="1.35" strokeOpacity="0.85" />
            <circle cx="12" cy="12" r="2.2" fill="#38BDF8" />
            <defs>
              <linearGradient id="nvGrad" x1="4" y1="2.5" x2="20" y2="21.5" gradientUnits="userSpaceOnUse">
                <stop stopColor="#A855F7" />
                <stop offset="0.5" stopColor="#38BDF8" />
                <stop offset="1" stopColor="#10B981" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="leading-none truncate">
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-bold tracking-tight text-slate-50">
              NetVerse <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">3D</span>
            </span>
            <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md text-[9px] font-mono font-semibold uppercase tracking-wider bg-sky-500/12 text-sky-300 border border-sky-400/25">
              Studio
            </span>
          </div>
          <p className="text-[10.5px] text-slate-400 mt-1 hidden md:block truncate">
            Phòng thí nghiệm Mạng Máy Tính tương tác
          </p>
        </div>
      </div>

      {/* Center: Symmetrical Animated Mode Switcher */}
      <div className="flex items-center p-1 rounded-xl bg-slate-900/80 border border-white/[0.08] shadow-inner">
        {MODE_OPTIONS.map((opt) => {
          const isActive = activeMode === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => setActiveMode(opt.id)}
              className={`relative flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="navModePill"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                  className="absolute inset-0 rounded-lg bg-gradient-to-b from-sky-500/25 to-blue-600/20 border border-sky-400/40 shadow-[0_0_16px_rgba(56,189,248,0.18)]"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5">
                {opt.icon}
                <span className="hidden sm:inline">{opt.label}</span>
                <span className="sm:hidden">{opt.shortLabel}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Right: Clean Camera & Inspector Utilities */}
      <div className="flex items-center justify-end gap-2">
        {activeMode !== 'labs' && (
          <>
            <button
              onClick={triggerCameraReset}
              title="Đặt lại góc nhìn Camera 3D"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-slate-300 hover:text-sky-300 text-xs font-medium transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Đặt lại góc nhìn</span>
            </button>

            <button
              onClick={() => setInspectorOpen(!inspectorOpen)}
              title={inspectorOpen ? 'Thu gọn bảng phân tích' : 'Mở bảng phân tích'}
              className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                inspectorOpen
                  ? 'bg-sky-500/15 border-sky-400/35 text-sky-200'
                  : 'bg-white/[0.04] border-white/[0.08] text-slate-300 hover:text-white'
              }`}
            >
              {inspectorOpen ? (
                <PanelRightClose className="w-3.5 h-3.5" />
              ) : (
                <PanelRightOpen className="w-3.5 h-3.5" />
              )}
              <span className="hidden xl:inline">Inspector</span>
              {!inspectorOpen && selectedPacket && (
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
              )}
            </button>
          </>
        )}
      </div>
    </header>
  );
};
