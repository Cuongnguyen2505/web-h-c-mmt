import React from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  BookOpen,
  Cpu,
  Layers,
  Play,
  ScanSearch,
  ScrollText,
  Trash2,
} from 'lucide-react';
import { LAYER_COLORS, MODULES_META } from '../../data/curriculum';
import { useNetStore } from '../../store/useNetStore';
import { LayerId } from '../../types/network';

const STACK_LAYERS: { id: LayerId; short: string }[] = [
  { id: 'L2', short: 'L2 Frame' },
  { id: 'L3', short: 'L3 IP' },
  { id: 'L4', short: 'L4 Port' },
  { id: 'L7', short: 'L7 Data' },
];

export const RightInspector: React.FC = () => {
  const inspectorOpen = useNetStore((s) => s.inspectorOpen);
  const inspectorTab = useNetStore((s) => s.inspectorTab);
  const setInspectorTab = useNetStore((s) => s.setInspectorTab);
  const activeModule = useNetStore((s) => s.activeModule);
  const selectedPacket = useNetStore((s) => s.selectedPacket);
  const selectedDevice = useNetStore((s) => s.selectedDevice);
  const logs = useNetStore((s) => s.logs);
  const clearLogs = useNetStore((s) => s.clearLogs);
  const inspectPaused = useNetStore((s) => s.inspectPaused);
  const resumeFromInspect = useNetStore((s) => s.resumeFromInspect);

  if (!inspectorOpen) return null;

  const meta = MODULES_META[activeModule];

  return (
    <motion.aside
      initial={{ x: 16, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="studio-panel rounded-2xl w-full lg:w-[312px] xl:w-[346px] shrink-0 h-[42vh] lg:h-full flex flex-col overflow-hidden z-20"
    >
      {/* Segmented Tabs Header */}
      <div className="p-2 border-b border-white/[0.06] shrink-0">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-950/70 border border-white/[0.06]">
          {[
            { id: 'xray' as const, label: 'X-Ray', icon: <ScanSearch className="w-3.5 h-3.5" /> },
            { id: 'theory' as const, label: 'Lý thuyết', icon: <BookOpen className="w-3.5 h-3.5" /> },
            { id: 'logs' as const, label: `Log (${logs.length})`, icon: <ScrollText className="w-3.5 h-3.5" /> },
          ].map((tab) => {
            const active = inspectorTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setInspectorTab(tab.id)}
                className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                  active
                    ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Inspect Auto-Pause Banner */}
      {inspectPaused && (
        <div className="px-3.5 py-2 bg-sky-500/10 border-b border-sky-400/25 flex items-center justify-between gap-2 shrink-0">
          <span className="text-[11px] text-sky-200 font-medium">Đang tạm dừng để soi X-Ray gói tin</span>
          <button
            onClick={resumeFromInspect}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-400 text-slate-950 font-bold text-[10.5px] hover:bg-sky-300 transition-colors shrink-0"
          >
            <Play className="w-3 h-3" /> Tiếp tục
          </button>
        </div>
      )}

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {/* X-RAY TAB */}
        {inspectorTab === 'xray' && (
          <>
            {!selectedPacket ? (
              <div className="rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.015] p-6 text-center space-y-2.5 my-2">
                <div className="w-11 h-11 rounded-2xl bg-sky-500/10 border border-sky-400/25 flex items-center justify-center mx-auto text-sky-400">
                  <Layers className="w-5 h-5" />
                </div>
                <div className="text-[13px] font-semibold text-slate-200">Chưa chọn gói tin 3D</div>
                <p className="text-[11.5px] text-slate-400 leading-relaxed">
                  Click trực tiếp vào bất kỳ gói tin 3D nào đang bay trong cảnh mô phỏng để giải phẫu từng lớp Header, Payload & CRC.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Packet Overview Card */}
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.08] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-slate-100 truncate">
                      {selectedPacket.label}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[9.5px] font-mono font-bold uppercase shrink-0 ${
                        selectedPacket.status === 'dropped' || selectedPacket.status === 'corrupted'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          : selectedPacket.status === 'fragmented'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      {selectedPacket.status}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-400 leading-relaxed">{selectedPacket.summary}</p>

                  {/* Visual Nested Encapsulation Bar */}
                  <div className="grid grid-cols-4 gap-1 pt-1">
                    {STACK_LAYERS.map((st) => {
                      const active = selectedPacket.activeLayers.includes(st.id);
                      const col = LAYER_COLORS[st.id];
                      return (
                        <div
                          key={st.id}
                          className="rounded-lg py-1 text-center font-mono text-[9.5px] font-bold border transition-opacity"
                          style={{
                            borderColor: active ? `${col}77` : 'rgba(255,255,255,0.06)',
                            backgroundColor: active ? `${col}1d` : 'rgba(255,255,255,0.02)',
                            color: active ? col : '#475569',
                          }}
                        >
                          {st.short}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* L7 Payload */}
                {selectedPacket.l7 && (
                  <LayerCard layer="L7" title={`L7 · PAYLOAD (${selectedPacket.l7.protocol})`} badge="DATA">
                    <pre className="text-[11px] font-mono text-purple-100 whitespace-pre-wrap break-all bg-slate-950/75 p-2.5 rounded-lg border border-white/[0.05]">
                      {selectedPacket.l7.payload}
                    </pre>
                  </LayerCard>
                )}

                {/* L4 Header */}
                {selectedPacket.l4 && (
                  <LayerCard
                    layer="L4"
                    title={`L4 · ${selectedPacket.l4.protocol} HEADER`}
                    badge={selectedPacket.l4.protocol === 'UDP' ? '8 BYTES' : '20+ BYTES'}
                  >
                    <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono tabular-nums">
                      <Field label="Src Port" value={String(selectedPacket.l4.srcPort)} />
                      <Field label="Dst Port" value={String(selectedPacket.l4.dstPort)} />
                      {selectedPacket.l4.seq !== undefined && <Field label="Seq" value={String(selectedPacket.l4.seq)} />}
                      {selectedPacket.l4.ack !== undefined && <Field label="ACK" value={String(selectedPacket.l4.ack)} />}
                      {selectedPacket.l4.flags && <Field label="Flags" value={selectedPacket.l4.flags} />}
                      {selectedPacket.l4.window !== undefined && <Field label="Window" value={`${selectedPacket.l4.window}B`} />}
                      {selectedPacket.l4.length !== undefined && <Field label="Length" value={`${selectedPacket.l4.length}B`} />}
                      <Field label="Checksum" value={selectedPacket.l4.checksum} />
                    </div>
                  </LayerCard>
                )}

                {/* L3 Header */}
                {selectedPacket.l3 && (
                  <LayerCard layer="L3" title="L3 · IPv4 HEADER" badge="PACKET">
                    <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono tabular-nums">
                      <Field label="Src IP" value={selectedPacket.l3.srcIp} />
                      <Field label="Dst IP" value={selectedPacket.l3.dstIp} />
                      <Field label="TTL" value={String(selectedPacket.l3.ttl)} />
                      <Field label="Total Len" value={`${selectedPacket.l3.totalLength}B`} />
                      <Field label="Protocol" value={selectedPacket.l3.protocol} />
                      {selectedPacket.l3.fragmentOffset !== undefined && (
                        <Field label="Frag Offset" value={`${selectedPacket.l3.fragmentOffset} (×8B)`} />
                      )}
                      {selectedPacket.l3.flags && <Field label="Flags" value={selectedPacket.l3.flags} />}
                      {selectedPacket.l3.identification && <Field label="ID" value={selectedPacket.l3.identification} />}
                    </div>
                  </LayerCard>
                )}

                {/* L2 Header / Trailer */}
                {selectedPacket.l2 && (
                  <LayerCard layer="L2" title="L2 · ETHERNET & TRAILER" badge="FRAME">
                    <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono tabular-nums">
                      <Field label="Src MAC" value={selectedPacket.l2.srcMac} />
                      <Field label="Dst MAC" value={selectedPacket.l2.dstMac} />
                      <Field label="EtherType" value={selectedPacket.l2.etherType} />
                      <Field
                        label="CRC-32"
                        value={`${selectedPacket.l2.crc} ${selectedPacket.l2.crcValid ? '✓' : '✗ SAI'}`}
                        danger={!selectedPacket.l2.crcValid}
                      />
                    </div>
                    {selectedPacket.l2.expectedCrc && (
                      <div className="text-[10.5px] font-mono text-rose-200 bg-rose-950/70 border border-rose-500/40 rounded-lg px-2.5 py-1.5 mt-1.5">
                        CRC kỳ vọng {selectedPacket.l2.expectedCrc} ≠ {selectedPacket.l2.crc} → Hủy Frame!
                      </div>
                    )}
                  </LayerCard>
                )}

                {/* L1 Physical Bits */}
                {selectedPacket.l1 && (
                  <LayerCard layer="L1" title={`L1 · TÍN HIỆU (${selectedPacket.l1.medium})`} badge="BITS">
                    <div className="text-[11px] font-mono text-rose-200 bg-slate-950/75 p-2.5 rounded-lg border border-white/[0.05] break-all">
                      {selectedPacket.l1.bits}
                    </div>
                  </LayerCard>
                )}
              </div>
            )}
          </>
        )}

        {/* THEORY & SELECTED DEVICE TAB */}
        {inspectorTab === 'theory' && (
          <div className="space-y-3">
            {selectedDevice && (
              <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/[0.06] p-3.5 space-y-2.5">
                <div className="flex items-center gap-2 text-emerald-300 font-semibold text-xs">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                    <Cpu className="w-3.5 h-3.5" />
                  </div>
                  <span>{selectedDevice.name}</span>
                </div>
                {(selectedDevice.ip || selectedDevice.mac || selectedDevice.port) && (
                  <div className="grid grid-cols-2 gap-1.5 text-[10.5px] font-mono">
                    {selectedDevice.ip && <Field label="IP" value={selectedDevice.ip} />}
                    {selectedDevice.mac && <Field label="MAC" value={selectedDevice.mac} />}
                    {selectedDevice.port && <Field label="Port" value={selectedDevice.port} />}
                  </div>
                )}
                <p className="text-[11.5px] text-slate-300 leading-relaxed">{selectedDevice.description}</p>
                {selectedDevice.socketInfo && (
                  <div className="text-[10.5px] font-mono text-sky-300 bg-slate-950/75 rounded-lg px-2.5 py-1.5 border border-sky-400/25">
                    Socket: {selectedDevice.socketInfo}
                  </div>
                )}

                {/* Router Forwarding Table */}
                {selectedDevice.forwardingTable && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                      Forwarding Table
                    </div>
                    <div className="overflow-x-auto rounded-lg border border-white/[0.08] bg-slate-950/60">
                      <table className="w-full text-[10px] font-mono tabular-nums">
                        <thead className="bg-white/[0.04] text-slate-400">
                          <tr>
                            <th className="px-2 py-1.5 text-left">Dest</th>
                            <th className="px-2 py-1.5 text-left">Next Hop</th>
                            <th className="px-2 py-1.5 text-left">Out</th>
                            <th className="px-2 py-1.5 text-right">Cost</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedDevice.forwardingTable.map((row, idx) => (
                            <tr
                              key={idx}
                              className={`border-t border-white/[0.05] ${
                                row.isHighlighted ? 'bg-emerald-500/15 text-emerald-200 font-bold' : 'text-slate-300'
                              }`}
                            >
                              <td className="px-2 py-1.5">{row.destNetwork}</td>
                              <td className="px-2 py-1.5">{row.nextHop.split(' ')[0]}</td>
                              <td className="px-2 py-1.5">{row.outInterface}</td>
                              <td className="px-2 py-1.5 text-right">{row.metric}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Switch MAC Table */}
                {selectedDevice.macTable && (
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                      Bảng MAC Switch
                    </div>
                    <div className="rounded-lg border border-white/[0.08] bg-slate-950/60 overflow-hidden">
                      <table className="w-full text-[10px] font-mono">
                        <thead className="bg-white/[0.04] text-slate-400">
                          <tr>
                            <th className="px-2 py-1.5 text-left">MAC</th>
                            <th className="px-2 py-1.5 text-left">Port</th>
                            <th className="px-2 py-1.5 text-left">VLAN</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedDevice.macTable.map((m, i) => (
                            <tr key={i} className="border-t border-white/[0.05] text-slate-300">
                              <td className="px-2 py-1.5">{m.mac}</td>
                              <td className="px-2 py-1.5 text-amber-300">{m.port}</td>
                              <td className="px-2 py-1.5">{m.vlan}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Contextual Module Theory Card */}
            <div className="rounded-xl bg-white/[0.025] border border-white/[0.08] p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full mt-1 shrink-0"
                  style={{ backgroundColor: meta.accentColor, boxShadow: `0 0 10px ${meta.accentColor}` }}
                />
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                    Chương {meta.id} · {meta.primaryLayer}
                  </div>
                  <h3 className="text-[13px] font-bold text-slate-100 leading-snug mt-0.5">{meta.title}</h3>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">{meta.summary}</p>
              <div className="space-y-2 pt-1 border-t border-white/[0.06]">
                {meta.keyPoints.map((kp, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-[11.5px] text-slate-300 leading-relaxed">
                    <span
                      className="w-5 h-5 rounded-md font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                      style={{
                        backgroundColor: `${meta.accentColor}1c`,
                        color: meta.accentColor,
                      }}
                    >
                      {idx + 1}
                    </span>
                    <span>{kp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* LOGS TAB */}
        {inspectorTab === 'logs' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10.5px] font-mono text-slate-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" /> Dòng sự kiện mạng
              </span>
              <button
                onClick={clearLogs}
                className="text-[10.5px] text-slate-400 hover:text-rose-300 flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3 h-3" /> Xóa
              </button>
            </div>
            <div className="space-y-1.5">
              {logs.map((entry) => {
                const layerColor = entry.layer === 'SYS' ? '#38bdf8' : LAYER_COLORS[entry.layer];
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl px-3 py-2 text-[11.5px] border bg-white/[0.02]"
                    style={{
                      borderColor:
                        entry.level === 'error'
                          ? 'rgba(244,63,94,0.35)'
                          : entry.level === 'warning'
                          ? 'rgba(245,158,11,0.35)'
                          : entry.level === 'success'
                          ? 'rgba(16,185,129,0.32)'
                          : 'rgba(255,255,255,0.06)',
                    }}
                  >
                    <div className="flex items-center justify-between font-mono text-[9.5px] text-slate-500 mb-1">
                      <span className="flex items-center gap-1.5">
                        <span
                          className="px-1.5 py-0.5 rounded font-bold"
                          style={{ backgroundColor: `${layerColor}20`, color: layerColor }}
                        >
                          {entry.layer}
                        </span>
                        <span>M{entry.module}</span>
                      </span>
                      <span className="tabular-nums">{entry.time}</span>
                    </div>
                    <div
                      className={`leading-relaxed ${
                        entry.level === 'error'
                          ? 'text-rose-300'
                          : entry.level === 'warning'
                          ? 'text-amber-200'
                          : entry.level === 'success'
                          ? 'text-emerald-300'
                          : 'text-slate-300'
                      }`}
                    >
                      {entry.message}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </motion.aside>
  );
};

function LayerCard({
  layer,
  title,
  badge,
  children,
}: {
  layer: LayerId;
  title: string;
  badge: string;
  children: React.ReactNode;
}) {
  const color = LAYER_COLORS[layer];
  return (
    <div
      className="rounded-xl border p-3 space-y-2 relative overflow-hidden"
      style={{
        borderColor: `${color}45`,
        backgroundColor: `${color}0d`,
      }}
    >
      <div className="flex items-center justify-between text-[10px] font-mono font-bold" style={{ color }}>
        <span>{title}</span>
        <span className="px-1.5 py-0.5 rounded bg-slate-950/60">{badge}</span>
      </div>
      {children}
    </div>
  );
}

function Field({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return (
    <div className="bg-slate-950/75 rounded-lg px-2.5 py-1.5 border border-white/[0.06]">
      <div className="text-[9px] text-slate-500 uppercase tracking-wide">{label}</div>
      <div className={`truncate mt-0.5 ${danger ? 'text-rose-400 font-bold' : 'text-slate-100'}`}>{value}</div>
    </div>
  );
}
