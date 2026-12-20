import React from 'react';
import { useNetStore } from '../../store/useNetStore';

export const MiniCongestionChart: React.FC = () => {
  const activeModule = useNetStore((s) => s.activeModule);
  const m3View = useNetStore((s) => s.m3View);
  const history = useNetStore((s) => s.m3CwndHistory);

  if (activeModule !== 3 || m3View === 'udp') return null;

  const w = 212;
  const h = 82;
  const pad = 12;
  const maxY = Math.max(16, ...history.map((p) => Math.max(p.cwnd, p.ssthresh)));
  const count = Math.max(1, history.length - 1);

  const toX = (i: number) => pad + (i / count) * (w - pad * 2);
  const toY = (v: number) => h - pad - (v / maxY) * (h - pad * 2);

  const cwndPath = history.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(p.cwnd)}`).join(' ');
  const areaPath =
    history.length > 0
      ? `${cwndPath} L ${toX(history.length - 1)} ${h - pad} L ${toX(0)} ${h - pad} Z`
      : '';
  const ssthPath = history.map((p, i) => `${i === 0 ? 'M' : 'L'} ${toX(i)} ${toY(p.ssthresh)}`).join(' ');
  const last = history[history.length - 1];

  return (
    <div className="absolute bottom-24 right-3.5 z-20 studio-dock rounded-2xl p-3 w-[238px] hidden md:block">
      <div className="flex items-center justify-between text-[10px] font-mono mb-1.5">
        <span className="text-blue-300 font-bold tracking-tight">TCP Congestion (cwnd)</span>
        <span className="text-slate-300 tabular-nums">
          {last?.cwnd ?? 1} <span className="text-slate-600">/</span>{' '}
          <span className="text-amber-400">ss:{last?.ssthresh ?? 8}</span>
        </span>
      </div>
      <svg width={w} height={h} className="overflow-visible">
        <defs>
          <linearGradient id="cwndFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
          </linearGradient>
        </defs>
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="rgba(148,163,184,0.22)" strokeWidth={1} />
        <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="rgba(148,163,184,0.22)" strokeWidth={1} />
        {areaPath && <path d={areaPath} fill="url(#cwndFill)" />}
        <path d={ssthPath} fill="none" stroke="#f59e0b" strokeWidth={1.25} strokeDasharray="3 3" />
        <path d={cwndPath} fill="none" stroke="#60a5fa" strokeWidth={2} strokeLinejoin="round" />
        {history.map((p, i) => (
          <circle
            key={p.step}
            cx={toX(i)}
            cy={toY(p.cwnd)}
            r={p.event?.includes('Loss') ? 3.3 : 2}
            fill={p.event?.includes('Loss') ? '#f43f5e' : '#93c5fd'}
          />
        ))}
      </svg>
      <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mt-1">
        <span className="text-blue-400">● Slow Start / AIMD</span>
        <span className="text-amber-400">--- ssthresh</span>
      </div>
    </div>
  );
};
