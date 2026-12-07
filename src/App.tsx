import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Bell,
  CalendarClock,
  Cloud,
  CloudOff,
  Download,
  Dumbbell,
  GraduationCap,
  LayoutDashboard,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import { StoreProvider, SyncStatus, useStore } from './context/StoreContext';
import { OverviewTab } from './components/OverviewTab';
import { ScheduleTab } from './components/ScheduleTab';
import { FitnessTab } from './components/FitnessTab';
import { ExamsTab } from './components/ExamsTab';
import { TabId } from './types';

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'schedule', label: 'Schedule', icon: CalendarClock },
  { id: 'fitness', label: 'Fitness & Diet', icon: Dumbbell },
  { id: 'exams', label: 'FY BCA Exams', icon: GraduationCap },
];

const SYNC_BADGE: Record<SyncStatus, { label: string; color: string; bg: string }> = {
  synced: { label: 'Cloud Synced', color: 'text-emerald-400', bg: 'bg-emerald-500/15' },
  syncing: { label: 'Syncing...', color: 'text-blue-400', bg: 'bg-blue-500/15' },
  local: { label: 'Local Only', color: 'text-zinc-400', bg: 'bg-white/8' },
  error: { label: 'Sync Error', color: 'text-rose-400', bg: 'bg-rose-500/15' },
};

const BrandLogo: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
    <rect width="512" height="512" rx="112" fill="#0B0B0D" stroke="rgba(255,255,255,0.18)" strokeWidth="8" />
    <path
      d="M178 214 V168 C178 124 212 92 256 92 C300 92 334 124 334 168 V214"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="34"
      strokeLinecap="round"
    />
    <rect x="128" y="210" width="256" height="206" rx="48" fill="#FFFFFF" />
    <text
      x="256"
      y="354"
      textAnchor="middle"
      fill="#000000"
      fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', Arial, sans-serif"
      fontWeight="900"
      fontSize="146"
      letterSpacing="-6"
    >
      in
    </text>
  </svg>
);

const AppShell: React.FC = () => {
  const [tab, setTab] = useState<TabId>('overview');
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const {
    syncStatus,
    syncId,
    setSyncId,
    activeToast,
    dismissToast,
    undoLastAction,
    triggerTestNotification,
    exportBackupJSON,
    resetAllData,
  } = useStore();
  const [draftSyncId, setDraftSyncId] = useState(syncId);
  const badge = SYNC_BADGE[syncStatus];

  return (
    <div className="min-h-screen bg-black text-white relative overflow-x-hidden">
      {/* Subtle Apple ambient gradients */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-blue-600/12 blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-[460px] h-[460px] rounded-full bg-purple-600/10 blur-[140px]" />
        <div className="absolute -bottom-40 left-1/3 w-[460px] h-[460px] rounded-full bg-emerald-600/10 blur-[140px]" />
      </div>

      {/* Dynamic Island Style Toast */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="fixed top-[max(1rem,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md glass-elevated rounded-full px-4 py-2.5 flex items-center justify-between gap-2.5 shadow-2xl border border-white/15"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">{activeToast.title}</p>
                <p className="text-[11px] text-zinc-300 truncate">{activeToast.message}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {activeToast.canUndo && (
                <button
                  onClick={undoLastAction}
                  className="px-2.5 py-1 rounded-full bg-white text-black text-[11px] font-bold hover:bg-zinc-200 transition-colors"
                >
                  Undo
                </button>
              )}
              <button onClick={dismissToast} className="text-zinc-400 hover:text-white p-0.5">
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 w-full max-w-[1920px] mx-auto flex flex-col lg:flex-row min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:sticky lg:top-0 lg:h-screen p-5 border-r border-white/8">
          <div className="flex items-center gap-2.5 px-2 mb-8">
            <BrandLogo className="w-8 h-8 rounded-xl shadow-md flex-shrink-0" />
            <span className="text-lg font-extrabold tracking-tight text-white">Locked in</span>
            <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider ml-auto">
              FY BCA
            </span>
          </div>

          <nav className="space-y-1.5 flex-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                    active ? 'text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="desktop-nav-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-white/10 border border-white/10"
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10" />
                  <span className="relative z-10">{t.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="space-y-2 pt-4 border-t border-white/8">
            <button
              onClick={() => {
                setDraftSyncId(syncId);
                setSyncModalOpen(true);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-semibold ${badge.bg} ${badge.color} transition-colors`}
            >
              <span className="flex items-center gap-2">
                {syncStatus === 'local' ? (
                  <CloudOff className="w-4 h-4" />
                ) : syncStatus === 'syncing' ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Cloud className="w-4 h-4" />
                )}
                {badge.label}
              </span>
              <span className="text-[10px] opacity-75">Key</span>
            </button>
            <button
              onClick={triggerTestNotification}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-amber-300 hover:bg-amber-500/10 transition-colors"
            >
              <Bell className="w-4 h-4" /> Enable Live Alerts
            </button>
            <button
              onClick={exportBackupJSON}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-300 hover:bg-white/5 transition-colors"
            >
              <Download className="w-4 h-4" /> Export JSON Backup
            </button>
            <button
              onClick={resetAllData}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <RotateCcw className="w-4 h-4" /> Reset Baseline
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:p-6 lg:p-8 min-w-0">
          {/* Mobile Header */}
          <header className="flex items-center justify-between mb-5 lg:mb-6">
            <div>
              <div className="flex items-center gap-2 mb-0.5 lg:hidden">
                <BrandLogo className="w-5 h-5 rounded-md flex-shrink-0" />
                <span className="text-sm font-extrabold tracking-tight text-white">Locked in</span>
                <span className="text-[11px] text-zinc-400">
                  • {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>
              </div>
              <p className="hidden lg:block text-[11px] uppercase tracking-widest text-zinc-400 font-semibold">
                {new Date().toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'short',
                })}{' '}
                • Pune
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {TABS.find((t) => t.id === tab)?.label}
              </h1>
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              <button
                onClick={() => {
                  setDraftSyncId(syncId);
                  setSyncModalOpen(true);
                }}
                className={`px-2.5 py-2 rounded-2xl text-[11px] font-semibold flex items-center gap-1.5 ${badge.bg} ${badge.color}`}
              >
                {syncStatus === 'local' ? <CloudOff className="w-3.5 h-3.5" /> : <Cloud className="w-3.5 h-3.5" />}
                {badge.label}
              </button>
              <button
                onClick={triggerTestNotification}
                className="p-2.5 rounded-2xl glass-elevated text-amber-300"
                aria-label="Enable alerts"
              >
                <Bell className="w-4 h-4" />
              </button>
            </div>
          </header>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {tab === 'overview' && <OverviewTab onNavigate={setTab} />}
              {tab === 'schedule' && <ScheduleTab />}
              {tab === 'fitness' && <FitnessTab />}
              {tab === 'exams' && <ExamsTab />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Cloud Sync Modal */}
      <AnimatePresence>
        {syncModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="glass-card rounded-3xl p-6 w-full max-w-md space-y-4 border border-white/15"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-blue-400" /> Multi-Device Cloud Sync
                </h3>
                <button
                  onClick={() => setSyncModalOpen(false)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Status: <span className={`font-semibold ${badge.color}`}>{badge.label}</span>.
                Use the same Sync Key on your Mac and iPhone so meals, weight, gym, and syllabus progress sync live via Supabase.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSyncId(draftSyncId);
                  setSyncModalOpen(false);
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  value={draftSyncId}
                  onChange={(e) => setDraftSyncId(e.target.value)}
                  placeholder="e.g. fy-bca-main"
                  className="w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-blue-400"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-blue-500 hover:bg-blue-400 text-white font-semibold text-sm transition-colors"
                >
                  Save Sync Key
                </button>
              </form>
              {syncStatus === 'local' && (
                <div className="rounded-2xl bg-white/5 p-3 text-[11px] text-zinc-400 space-y-1">
                  <p className="font-semibold text-zinc-200">To enable Cloud Sync (Free):</p>
                  <p>1. Create a free project on supabase.com & run <code className="text-blue-300">supabase-schema.sql</code>.</p>
                  <p>2. Add <code className="text-blue-300">VITE_SUPABASE_URL</code> & <code className="text-blue-300">VITE_SUPABASE_ANON_KEY</code> to <code className="text-blue-300">.env</code> (and Vercel/Netlify env vars).</p>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Floating Bottom Tab Bar (iOS Style) */}
      <nav className="lg:hidden fixed bottom-3 left-3 right-3 z-40 glass-nav border rounded-3xl px-2 py-1.5 flex items-center justify-around shadow-2xl">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-3 rounded-2xl transition-colors ${
                active ? 'text-white' : 'text-zinc-400'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="mobile-nav-pill"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-2xl bg-white/12"
                />
              )}
              <Icon className="w-5 h-5 relative z-10" />
              <span className="text-[10px] font-semibold mt-0.5 relative z-10">
                {t.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}

export default App;
