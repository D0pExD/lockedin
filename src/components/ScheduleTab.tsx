import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  BellRing,
  CalendarPlus,
  CheckCircle2,
  Circle,
  Clock,
  Plus,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ReminderItem, ScheduleBlock } from '../types';

const CATEGORY_STYLE: Record<ScheduleBlock['category'], { label: string; color: string }> = {
  study: { label: 'Study', color: '#0A84FF' },
  meal: { label: 'Meal', color: '#30D158' },
  gym: { label: 'Gym + Dinner', color: '#FF9F0A' },
  routine: { label: 'Routine', color: '#BF5AF2' },
  sleep: { label: 'Sleep', color: '#5E5CE6' },
};

export const ScheduleTab: React.FC = () => {
  const {
    state,
    toggleScheduleBlock,
    toggleReminder,
    addReminder,
    deleteReminder,
    triggerTestNotification,
    exportCalendarICS,
  } = useStore();

  const [newTime, setNewTime] = useState('16:00');
  const [newTitle, setNewTitle] = useState('');
  const [newMsg, setNewMsg] = useState('');
  const [newCat, setNewCat] = useState<ReminderItem['category']>('study');

  const now = new Date();
  const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const completedCount = state.schedule.filter((b) => b.completed).length;

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addReminder({
      time: newTime,
      title: newTitle.trim(),
      message: newMsg.trim() || 'Stay locked in.',
      enabled: true,
      category: newCat,
    });
    setNewTitle('');
    setNewMsg('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pb-24 lg:pb-8">
      {/* Left: Full Day Timeline */}
      <div className="lg:col-span-7 glass-card rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Daily Lock-In Timeline</h2>
            <p className="text-xs text-zinc-400">
              All 9h study finished by 7:00 PM • Gym & Dinner 7–11 PM • Hostel 11:30 PM
            </p>
          </div>
          <span className="text-xs font-semibold tabular-nums px-3 py-1 rounded-full bg-blue-500/15 text-blue-300">
            {completedCount} / {state.schedule.length} Done
          </span>
        </div>

        <div className="space-y-2.5">
          {state.schedule.map((block) => {
            const cat = CATEGORY_STYLE[block.category];
            const isNow =
              block.startTime <= currentHHMM &&
              (block.endTime > currentHHMM || block.endTime === '00:00');

            return (
              <motion.button
                key={block.id}
                whileTap={{ scale: 0.99 }}
                onClick={() => toggleScheduleBlock(block.id)}
                className={`w-full flex items-start gap-3.5 p-4 rounded-2xl text-left transition-all border ${
                  block.completed
                    ? 'bg-white/[0.02] border-white/5 opacity-60'
                    : isNow
                    ? 'bg-blue-500/10 border-blue-500/40 shadow-[0_0_24px_rgba(10,132,255,0.12)]'
                    : 'glass-elevated border-white/8 hover:bg-white/10'
                }`}
              >
                <div className="mt-0.5 flex-shrink-0">
                  {block.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Circle className="w-5 h-5 text-zinc-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-xs font-mono tabular-nums text-zinc-300 font-semibold">
                      {block.startTime} – {block.endTime}
                    </span>
                    <span
                      className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                    >
                      {cat.label}
                    </span>
                    {isNow && !block.completed && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500 text-white animate-pulse">
                        NOW
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-sm font-semibold ${
                      block.completed ? 'line-through text-zinc-500' : 'text-white'
                    }`}
                  >
                    {block.title}
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">{block.subtitle}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Right: Reminders & Hostel Alerts */}
      <div className="lg:col-span-5 space-y-5">
        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
                <Bell className="w-5 h-5 text-amber-400" /> Smart Reminders
              </h2>
              <p className="text-xs text-zinc-400">
                Browser & in-app alerts for blocks, caffeine & hostel gate
              </p>
            </div>
            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={exportCalendarICS}
                className="px-3 py-1.5 rounded-xl bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <CalendarPlus className="w-3.5 h-3.5" /> iPhone Cal (.ics)
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={triggerTestNotification}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <BellRing className="w-3.5 h-3.5" /> Arm
              </motion.button>
            </div>
          </div>

          <div className="space-y-2.5 mb-5">
            {state.reminders.map((rem) => (
              <div
                key={rem.id}
                className="glass-elevated rounded-2xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-amber-300 tabular-nums flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {rem.time}
                    </span>
                    <span className="text-sm font-semibold truncate">{rem.title}</span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">{rem.message}</p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => toggleReminder(rem.id)}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                      rem.enabled ? 'bg-emerald-500' : 'bg-zinc-700'
                    }`}
                  >
                    <motion.div
                      layout
                      className={`w-5 h-5 rounded-full bg-white shadow ${
                        rem.enabled ? 'ml-auto' : ''
                      }`}
                    />
                  </button>
                  <button
                    onClick={() => deleteReminder(rem.id)}
                    className="p-1.5 text-zinc-500 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add Custom Reminder */}
          <form onSubmit={handleAddReminder} className="pt-4 border-t border-white/10 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Add Custom Reminder
            </p>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-blue-400"
              />
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as ReminderItem['category'])}
                className="col-span-2 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-400"
              >
                <option value="study">Study</option>
                <option value="fitness">Fitness / Diet</option>
                <option value="supplement">Supplement</option>
                <option value="hostel">Hostel / Sleep</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Reminder title (e.g. Drink 500ml water)"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Note (optional)"
                value={newMsg}
                onChange={(e) => setNewMsg(e.target.value)}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-400"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
