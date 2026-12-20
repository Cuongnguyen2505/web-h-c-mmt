import React from 'react';
import { useNetStore } from './store/useNetStore';
import { TopBar } from './components/ui/TopBar';
import { LeftSidebar } from './components/ui/LeftSidebar';
import { BottomControlBar } from './components/ui/BottomControlBar';
import { RightInspector } from './components/ui/RightInspector';
import { ModuleControlsHUD } from './components/ui/ModuleControlsHUD';
import { PlaygroundOverlay } from './components/ui/PlaygroundOverlay';
import { MiniCongestionChart } from './components/ui/MiniCongestionChart';
import { LabsWorkspace } from './components/ui/LabsWorkspace';
import { SceneCanvas } from './components/scene/SceneCanvas';
import { MODULES_META } from './data/curriculum';
import { ModuleId } from './types/network';

const MODULE_IDS: ModuleId[] = [1, 2, 3, 4, 5];

export function App() {
  const activeMode = useNetStore((s) => s.activeMode);
  const activeModule = useNetStore((s) => s.activeModule);
  const setActiveModule = useNetStore((s) => s.setActiveModule);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#050811] text-slate-100">
      <TopBar />

      {activeMode === 'labs' ? (
        <LabsWorkspace />
      ) : (
        <main className="flex-1 flex flex-col lg:flex-row min-h-0 p-2.5 gap-2.5 overflow-hidden relative">
          {/* Compact Horizontal Module Bar on Small Screens (< lg) */}
          <div className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-0.5 shrink-0">
            {MODULE_IDS.map((id) => {
              const meta = MODULES_META[id];
              const active = activeModule === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveModule(id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all ${
                    active
                      ? 'bg-white/[0.1] text-white border-white/20'
                      : 'bg-white/[0.03] text-slate-400 border-white/[0.06]'
                  }`}
                >
                  {id}. {meta.shortTitle}
                </button>
              );
            })}
          </div>

          {/* Left Collapsible Curriculum & Playground Sidebar (Desktop) */}
          <div className="hidden lg:flex shrink-0 h-full">
            <LeftSidebar />
          </div>

          {/* Center Main 3D Stage (Framed Spatial Canvas) */}
          <section className="flex-1 relative min-w-0 min-h-[340px] rounded-2xl overflow-hidden border border-white/[0.08] shadow-2xl bg-[#050811]">
            <SceneCanvas mode="module" />
            <ModuleControlsHUD />
            <PlaygroundOverlay />
            <MiniCongestionChart />
            <BottomControlBar />
          </section>

          {/* Right Collapsible X-Ray & Theory Inspector */}
          <RightInspector />
        </main>
      )}
    </div>
  );
}

export default App;
