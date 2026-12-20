import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Binary,
  CheckCircle2,
  GripVertical,
  Layers,
  RotateCcw,
  Sparkles,
  Stethoscope,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  analyzeIpv4,
  IpClass,
  LAB1_CHALLENGES,
  LAB2_QUESTIONS,
  LAB3_SCENARIOS,
} from '../../data/labsData';
import { useNetStore } from '../../store/useNetStore';
import { SceneCanvas } from '../scene/SceneCanvas';

type LabTab = 'lab1' | 'lab2' | 'lab3';

export const LabsWorkspace: React.FC = () => {
  const [tab, setTab] = useState<LabTab>('lab1');

  // Lab 1 State
  const [l1Idx, setL1Idx] = useState(0);
  const [l1Order, setL1Order] = useState<string[]>([]);
  const [l1Checked, setL1Checked] = useState<boolean | null>(null);
  const [l1Solved, setL1Solved] = useState<Record<string, boolean>>({});
  const [dragItemId, setDragItemId] = useState<string | null>(null);

  // Lab 2 State
  const [l2Idx, setL2Idx] = useState(0);
  const [calcIp, setCalcIp] = useState('192.168.10.45');
  const [l2Class, setL2Class] = useState<IpClass | ''>('');
  const [l2Net, setL2Net] = useState('');
  const [l2Host, setL2Host] = useState('');
  const [l2Checked, setL2Checked] = useState<boolean | null>(null);
  const [l2Solved, setL2Solved] = useState<Record<string, boolean>>({});

  // Lab 3 State (synced with 3D scene)
  const l3Idx = useNetStore((s) => s.lab3ScenarioIndex);
  const setL3Idx = useNetStore((s) => s.setLab3ScenarioIndex);
  const lab3Fixed = useNetStore((s) => s.lab3Fixed);
  const markLab3Fixed = useNetStore((s) => s.markLab3Fixed);
  const [l3SelectedOpt, setL3SelectedOpt] = useState<string | null>(null);

  const l1Done = Object.values(l1Solved).filter(Boolean).length;
  const l2Done = Object.values(l2Solved).filter(Boolean).length;
  const l3Done = Object.values(lab3Fixed).filter(Boolean).length;
  const totalTasks = LAB1_CHALLENGES.length + LAB2_QUESTIONS.length + LAB3_SCENARIOS.length;
  const totalDone = l1Done + l2Done + l3Done;
  const progressPct = Math.round((totalDone / totalTasks) * 100);

  // Lab 1 helpers
  const ch1 = LAB1_CHALLENGES[l1Idx];
  const remainingL1 = ch1.availableItems.filter((item) => !l1Order.includes(item.id));

  const switchL1 = (idx: number) => {
    setL1Idx(idx);
    setL1Order([]);
    setL1Checked(null);
  };

  const addL1Item = (id: string) => {
    if (!l1Order.includes(id)) {
      setL1Order([...l1Order, id]);
      setL1Checked(null);
    }
  };

  const removeL1Item = (id: string) => {
    setL1Order(l1Order.filter((x) => x !== id));
    setL1Checked(null);
  };

  const moveL1 = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= l1Order.length) return;
    const copy = [...l1Order];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    setL1Order(copy);
    setL1Checked(null);
  };

  const checkL1 = () => {
    const ok =
      l1Order.length === ch1.correctOrder.length &&
      l1Order.every((id, i) => id === ch1.correctOrder[i]);
    setL1Checked(ok);
    if (ok) setL1Solved((s) => ({ ...s, [ch1.id]: true }));
  };

  // Lab 2 helpers
  const q2 = LAB2_QUESTIONS[l2Idx];
  const analysis = useMemo(() => analyzeIpv4(calcIp), [calcIp]);

  const switchL2 = (idx: number) => {
    setL2Idx(idx);
    setCalcIp(LAB2_QUESTIONS[idx].ip);
    setL2Class('');
    setL2Net('');
    setL2Host('');
    setL2Checked(null);
  };

  const checkL2 = () => {
    const ok =
      l2Class === q2.correctClass &&
      l2Net === q2.correctNetworkId &&
      l2Host === q2.correctMaxHosts;
    setL2Checked(ok);
    if (ok) setL2Solved((s) => ({ ...s, [q2.id]: true }));
  };

  // Lab 3 helpers
  const sc3 = LAB3_SCENARIOS[l3Idx];
  const sc3Fixed = Boolean(lab3Fixed[l3Idx]);
  const sc3OptObj = sc3.options.find((o) => o.id === l3SelectedOpt);

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#050811] cyber-grid-bg p-2.5 gap-2.5">
      {/* Top Framed Lab Bar & Score Header */}
      <div className="studio-panel rounded-2xl shrink-0 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            {
              id: 'lab1' as const,
              title: 'Lab 1 · Lắp ráp gói tin',
              count: `${l1Done}/${LAB1_CHALLENGES.length}`,
              color: '#A855F7',
              icon: <Layers className="w-3.5 h-3.5" />,
            },
            {
              id: 'lab2' as const,
              title: 'Lab 2 · Chia lớp IPv4',
              count: `${l2Done}/${LAB2_QUESTIONS.length}`,
              color: '#10B981',
              icon: <Binary className="w-3.5 h-3.5" />,
            },
            {
              id: 'lab3' as const,
              title: 'Lab 3 · Bác sĩ mạng 3D',
              count: `${l3Done}/${LAB3_SCENARIOS.length}`,
              color: '#38BDF8',
              icon: <Stethoscope className="w-3.5 h-3.5" />,
            },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  active
                    ? 'bg-white/[0.08] text-white border-white/[0.18] shadow-md'
                    : 'bg-transparent text-slate-400 border-transparent hover:bg-white/[0.04] hover:text-slate-200'
                }`}
              >
                <span style={{ color: active ? t.color : undefined }}>{t.icon}</span>
                <span>{t.title}</span>
                <span
                  className="px-1.5 py-0.5 rounded-md font-mono text-[10px] tabular-nums"
                  style={{
                    backgroundColor: active ? `${t.color}22` : 'rgba(255,255,255,0.05)',
                    color: active ? t.color : '#94a3b8',
                  }}
                >
                  {t.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Progress Meter */}
        <div className="flex items-center gap-3 min-w-[230px]">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
            <Trophy className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-[10.5px] font-mono text-slate-400 mb-1 tabular-nums">
              <span>Tiến độ hoàn thành</span>
              <span className="text-emerald-400 font-bold">
                {totalDone}/{totalTasks} ({progressPct}%)
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 via-sky-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* LAB 1: ENCAPSULATION BUILDER */}
      {tab === 'lab1' && (
        <div className="flex-1 overflow-y-auto px-1">
          <div className="max-w-5xl mx-auto space-y-3.5 py-1">
            {/* Challenge Selector Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {LAB1_CHALLENGES.map((c, idx) => (
                <button
                  key={c.id}
                  onClick={() => switchL1(idx)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                    l1Idx === idx
                      ? 'bg-purple-500/20 border-purple-400/60 text-purple-100 shadow-[0_0_16px_rgba(168,85,247,0.2)]'
                      : 'studio-panel text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {l1Solved[c.id] && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>Thử thách {idx + 1}</span>
                </button>
              ))}
            </div>

            <div className="studio-panel rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/[0.07]">
                <div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-purple-500/15 text-purple-300 border border-purple-400/30 mb-1.5">
                    {ch1.direction === 'receive' ? 'DECAPSULATION ↑' : 'ENCAPSULATION ↓'}
                  </span>
                  <h2 className="text-base font-bold text-slate-50">{ch1.title}</h2>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{ch1.prompt}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Source Bank */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400">
                    <span>Kho thành phần PDU / Header</span>
                    <span>Click hoặc kéo →</span>
                  </div>
                  <div className="space-y-2 min-h-[260px] p-3.5 rounded-2xl bg-slate-950/60 border border-dashed border-white/[0.12]">
                    {remainingL1.length === 0 && (
                      <div className="h-full flex flex-col items-center justify-center py-14 text-center space-y-1">
                        <Sparkles className="w-5 h-5 text-emerald-400" />
                        <div className="text-xs font-medium text-slate-300">Đã xếp đủ tất cả thành phần!</div>
                        <div className="text-[11px] text-slate-500">Nhấn "Chấm điểm" để kiểm tra kết quả.</div>
                      </div>
                    )}
                    {remainingL1.map((item) => (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={() => setDragItemId(item.id)}
                        onClick={() => addL1Item(item.id)}
                        className="cursor-pointer group flex items-center gap-3 p-3 rounded-xl border bg-white/[0.03] hover:bg-white/[0.07] transition-all"
                        style={{ borderColor: `${item.color}55` }}
                      >
                        <GripVertical className="w-4 h-4 text-slate-500 group-hover:text-slate-300 shrink-0" />
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}` }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-100">{item.label}</div>
                          {item.sub && <div className="text-[10.5px] font-mono text-slate-400 mt-0.5">{item.sub}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Target Assembly Stack */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-sky-400">
                    <span>Ngăn xếp lắp ráp của bạn</span>
                    <span>1 → {ch1.correctOrder.length}</span>
                  </div>
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragItemId) {
                        addL1Item(dragItemId);
                        setDragItemId(null);
                      }
                    }}
                    className="space-y-2 min-h-[260px] p-3.5 rounded-2xl bg-sky-500/[0.03] border border-sky-400/30"
                  >
                    {l1Order.length === 0 && (
                      <div className="text-xs text-slate-500 text-center py-16">
                        Kéo thả hoặc nhấn vào từng thành phần bên trái để lắp ráp theo đúng thứ tự
                      </div>
                    )}
                    {l1Order.map((id, i) => {
                      const item = ch1.availableItems.find((x) => x.id === id)!;
                      const isRightSlot = l1Checked !== null && ch1.correctOrder[i] === id;
                      return (
                        <div
                          key={id}
                          className="flex items-center justify-between gap-2 p-3 rounded-xl border bg-slate-950/85 transition-colors"
                          style={{
                            borderColor:
                              l1Checked === null
                                ? `${item.color}88`
                                : isRightSlot
                                ? '#10b981'
                                : '#f43f5e',
                          }}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="w-6 h-6 rounded-lg text-[11px] font-mono font-bold flex items-center justify-center shrink-0"
                              style={{ backgroundColor: `${item.color}22`, color: item.color }}
                            >
                              {i + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-100 truncate">{item.label}</div>
                              <div className="text-[10px] font-mono" style={{ color: item.color }}>
                                {item.sub}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button onClick={() => moveL1(i, -1)} className="p-1.5 rounded-lg hover:bg-white/[0.07] text-slate-400 hover:text-white">
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => moveL1(i, 1)} className="p-1.5 rounded-lg hover:bg-white/[0.07] text-slate-400 hover:text-white">
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => removeL1Item(id)} className="px-2 py-1 rounded-lg text-[10.5px] font-medium text-rose-400 hover:bg-rose-500/20">
                              Gỡ
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => {
                    setL1Order([]);
                    setL1Checked(null);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Xếp lại
                </button>
                <button
                  onClick={checkL1}
                  disabled={l1Order.length !== ch1.correctOrder.length}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-sky-400 to-blue-500 hover:from-sky-300 hover:to-blue-400 disabled:opacity-35 disabled:cursor-not-allowed text-slate-950 shadow-lg shadow-sky-500/20 transition-all"
                >
                  Chấm điểm
                </button>
              </div>

              {l1Checked !== null && (
                <div
                  className={`rounded-2xl p-4 border flex items-start gap-3 text-xs ${
                    l1Checked
                      ? 'bg-emerald-500/10 border-emerald-400/40 text-emerald-100'
                      : 'bg-rose-500/10 border-rose-400/40 text-rose-100'
                  }`}
                >
                  {l1Checked ? (
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-400" />
                  ) : (
                    <XCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-400" />
                  )}
                  <div>
                    <div className="font-bold text-[13px] mb-1">
                      {l1Checked ? 'Chính xác tuyệt đối!' : 'Thứ tự chưa chính xác — kiểm tra các ô viền đỏ và sắp xếp lại nhé.'}
                    </div>
                    <p className="text-slate-300 leading-relaxed">{ch1.explanation}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* LAB 2: BALANCED 2-COLUMN IPv4 ADDRESSING & 32-BIT BINARY STUDIO */}
      {tab === 'lab2' && (
        <div className="flex-1 overflow-y-auto px-1">
          <div className="max-w-6xl mx-auto space-y-3.5 py-1">
            {/* Question Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {LAB2_QUESTIONS.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => switchL2(idx)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono border flex items-center gap-1.5 transition-all ${
                    l2Idx === idx
                      ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                      : 'studio-panel text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {l2Solved[q.id] && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>{q.ip}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
              {/* Left 7 cols: Interactive 32-bit Binary Analyzer */}
              <div className="lg:col-span-7 studio-panel rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/[0.07]">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                      <Binary className="w-4 h-4" /> Máy phân tích nhị phân IPv4 (32-bit)
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Nhập bất kỳ địa chỉ IPv4 nào để đối chiếu từng bit & nhận diện lớp mạng A–E
                    </p>
                  </div>
                  <input
                    type="text"
                    value={calcIp}
                    onChange={(e) => setCalcIp(e.target.value)}
                    className="bg-slate-950/90 border border-white/[0.12] rounded-xl px-3 py-1.5 text-xs font-mono text-emerald-300 outline-none focus:border-emerald-400 w-40 tabular-nums"
                    placeholder="192.168.10.45"
                  />
                </div>

                {analysis ? (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      {analysis.binaryOctets.map((bin, idx) => {
                        const isNet =
                          (analysis.ipClass === 'A' && idx < 1) ||
                          (analysis.ipClass === 'B' && idx < 2) ||
                          (analysis.ipClass === 'C' && idx < 3);
                        const isSpecial = analysis.ipClass === 'D' || analysis.ipClass === 'E';
                        const accent = isSpecial ? '#A855F7' : isNet ? '#10B981' : '#3B82F6';
                        return (
                          <div
                            key={idx}
                            className="rounded-xl p-3 border font-mono"
                            style={{
                              borderColor: `${accent}44`,
                              backgroundColor: `${accent}0d`,
                            }}
                          >
                            <div className="flex items-center justify-between text-[10px] mb-2">
                              <span className="text-slate-400">Octet {idx + 1}</span>
                              <span className="font-bold text-slate-100 tabular-nums">{analysis.octets[idx]}</span>
                            </div>
                            <div className="grid grid-cols-8 gap-0.5">
                              {bin.split('').map((bit, bIdx) => {
                                const highlightPrefix =
                                  idx === 0 &&
                                  ((analysis.ipClass === 'A' && bIdx < 1) ||
                                    (analysis.ipClass === 'B' && bIdx < 2) ||
                                    (analysis.ipClass === 'C' && bIdx < 3) ||
                                    ((analysis.ipClass === 'D' || analysis.ipClass === 'E') && bIdx < 4));
                                return (
                                  <span
                                    key={bIdx}
                                    className={`py-1 rounded text-center text-[10.5px] font-bold ${
                                      highlightPrefix
                                        ? 'bg-amber-400 text-slate-950'
                                        : bit === '1'
                                        ? 'bg-white/[0.1] text-slate-100'
                                        : 'bg-slate-950/70 text-slate-500'
                                    }`}
                                  >
                                    {bit}
                                  </span>
                                );
                              })}
                            </div>
                            <div className="text-[9.5px] mt-2 font-semibold" style={{ color: accent }}>
                              {isSpecial ? `Class ${analysis.ipClass}` : isNet ? 'Network ID' : 'Host ID'}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Reference Strip */}
                    <div className="rounded-xl bg-slate-950/70 border border-white/[0.06] p-3 flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono">
                      <span className="text-amber-300">■ Bit tiền tố nhận diện lớp</span>
                      <span className="text-emerald-400">■ Network ({analysis.networkBits} bit)</span>
                      <span className="text-blue-400">■ Host ({analysis.hostBits} bit)</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-rose-400 font-mono py-8 text-center">
                    Địa chỉ IPv4 không hợp lệ (ví dụ: 172.16.42.19)
                  </div>
                )}
              </div>

              {/* Right 5 cols: Active Challenge Card */}
              <div className="lg:col-span-5 studio-panel rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.07]">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      Câu hỏi {l2Idx + 1}/{LAB2_QUESTIONS.length}
                    </div>
                    <div className="text-2xl font-mono font-bold text-emerald-300 tabular-nums mt-0.5">
                      {q2.ip}
                    </div>
                  </div>
                  <button
                    onClick={() => setCalcIp(q2.ip)}
                    className="px-2.5 py-1.5 rounded-xl text-[10.5px] font-mono bg-white/[0.05] hover:bg-white/[0.1] text-emerald-300 border border-white/[0.08] transition-colors"
                  >
                    ← Soi nhị phân
                  </button>
                </div>

                {/* 1. Class */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-200">1. Xác định Lớp mạng (Class)</div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {(['A', 'B', 'C', 'D', 'E'] as const).map((cls) => (
                      <button
                        key={cls}
                        onClick={() => {
                          setL2Class(cls);
                          setL2Checked(null);
                        }}
                        className={`py-2 rounded-xl font-mono font-bold text-xs border transition-all ${
                          l2Class === cls
                            ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                            : 'bg-slate-950/70 text-slate-300 border-white/[0.08] hover:border-white/25'
                        }`}
                      >
                        {cls}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Network ID */}
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-200">2. Phần Network ID mặc định</div>
                  <select
                    value={l2Net}
                    onChange={(e) => {
                      setL2Net(e.target.value);
                      setL2Checked(null);
                    }}
                    className="w-full bg-slate-950/90 border border-white/[0.1] rounded-xl px-3 py-2.5 text-xs font-mono text-slate-100 outline-none focus:border-emerald-400"
                  >
                    <option value="">-- Chọn Network ID --</option>
                    {q2.networkOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 3. Max Hosts */}
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-200">3. Số host tối đa (2^n − 2)</div>
                  <select
                    value={l2Host}
                    onChange={(e) => {
                      setL2Host(e.target.value);
                      setL2Checked(null);
                    }}
                    className="w-full bg-slate-950/90 border border-white/[0.1] rounded-xl px-3 py-2.5 text-xs font-mono text-slate-100 outline-none focus:border-emerald-400"
                  >
                    <option value="">-- Chọn số host --</option>
                    {q2.hostOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={checkL2}
                  disabled={!l2Class || !l2Net || !l2Host}
                  className="w-full py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 disabled:opacity-35 text-slate-950 shadow-lg shadow-emerald-500/20 transition-all"
                >
                  Kiểm tra đáp án
                </button>

                {l2Checked !== null && (
                  <div
                    className={`rounded-xl p-3.5 border text-xs flex items-start gap-2.5 ${
                      l2Checked
                        ? 'bg-emerald-500/10 border-emerald-400/40 text-emerald-100'
                        : 'bg-rose-500/10 border-rose-400/40 text-rose-100'
                    }`}
                  >
                    {l2Checked ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                    )}
                    <div>
                      <div className="font-bold">
                        {l2Checked
                          ? `Chính xác! ${q2.ip} thuộc Lớp ${q2.correctClass}.`
                          : 'Chưa chính xác! Hãy quan sát các ô bit màu vàng ở Octet 1 bên trái.'}
                      </div>
                      {l2Checked && <div className="text-slate-300 mt-1">{analyzeIpv4(q2.ip)?.note}</div>}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAB 3: FRAMED 3D NETWORK TROUBLESHOOTER */}
      {tab === 'lab3' && (
        <div className="flex-1 flex flex-col lg:flex-row gap-2.5 min-h-0 overflow-hidden">
          {/* Framed Live 3D Fault Canvas */}
          <div className="flex-1 relative rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl min-h-[280px]">
            <SceneCanvas mode="lab3" />

            {/* Top-Center Floating Scenario Switcher */}
            <div className="absolute top-3.5 left-1/2 -translate-x-1/2 z-20 studio-dock rounded-2xl p-1.5 flex flex-wrap items-center justify-center gap-1 max-w-[calc(100%-24px)]">
              {LAB3_SCENARIOS.map((sc, idx) => (
                <button
                  key={sc.id}
                  onClick={() => {
                    setL3Idx(idx);
                    setL3SelectedOpt(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                    l3Idx === idx
                      ? 'bg-sky-500/25 text-sky-100 border border-sky-400/45'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {lab3Fixed[idx] ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  )}
                  <span>Ca bệnh {idx + 1}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right Framed Diagnostic Card */}
          <div className="studio-panel rounded-2xl w-full lg:w-[410px] shrink-0 p-5 overflow-y-auto space-y-4">
            <div className="space-y-2 pb-3.5 border-b border-white/[0.07]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-md bg-rose-500/15 text-rose-300 border border-rose-500/35">
                  {sc3.severity}
                </span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                    sc3Fixed
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/35'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-400/35'
                  }`}
                >
                  {sc3Fixed ? 'ĐÃ KHẮC PHỤC ✓' : 'ĐANG SỰ CỐ'}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-50 leading-snug">{sc3.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{sc3.symptom}</p>
              <div className="text-[11px] text-sky-200 bg-sky-500/[0.08] border border-sky-400/25 rounded-xl p-2.5 leading-relaxed">
                <strong className="text-sky-300">Gợi ý quan sát 3D:</strong> {sc3.observationHint}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[10.5px] font-mono uppercase tracking-wider text-slate-400">
                Chọn phương án cấu hình sửa lỗi
              </div>
              {sc3.options.map((opt, idx) => {
                const picked = l3SelectedOpt === opt.id;
                const letter = ['A', 'B', 'C', 'D'][idx];
                return (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setL3SelectedOpt(opt.id);
                      if (opt.isCorrect) markLab3Fixed(l3Idx, true);
                    }}
                    className={`w-full text-left p-3 rounded-xl border text-xs flex items-start gap-2.5 transition-all ${
                      picked
                        ? opt.isCorrect
                          ? 'bg-emerald-500/15 border-emerald-400 text-emerald-100'
                          : 'bg-rose-500/15 border-rose-400 text-rose-100'
                        : 'bg-white/[0.025] border-white/[0.08] text-slate-300 hover:bg-white/[0.05] hover:border-sky-400/45'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-md bg-slate-900 border border-white/10 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 text-slate-300">
                      {letter}
                    </span>
                    <span className="leading-relaxed">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {sc3OptObj && (
              <div
                className={`rounded-xl p-3.5 border text-xs space-y-1 ${
                  sc3OptObj.isCorrect
                    ? 'bg-emerald-500/10 border-emerald-400/40 text-emerald-100'
                    : 'bg-rose-500/10 border-rose-400/40 text-rose-100'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  {sc3OptObj.isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <XCircle className="w-4 h-4 text-rose-400" />}
                  {sc3OptObj.isCorrect ? 'Chẩn đoán chính xác!' : 'Chưa đúng nguyên nhân gốc'}
                </div>
                <p className="text-slate-200 leading-relaxed">{sc3OptObj.feedback}</p>
              </div>
            )}

            {sc3Fixed && (
              <div className="rounded-xl p-3 bg-emerald-500/10 border border-emerald-400/35 flex items-center justify-between gap-2 text-[11px] text-emerald-200">
                <span>{sc3.fixSummary}</span>
                <button
                  onClick={() => {
                    markLab3Fixed(l3Idx, false);
                    setL3SelectedOpt(null);
                  }}
                  className="shrink-0 text-[10.5px] font-semibold underline text-slate-300 hover:text-white"
                >
                  Tái tạo lỗi
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
