import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  Flame,
  GraduationCap,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

const SPRINT_PLAN = [
  { days: 'Dec 8 – Dec 10', focus: 'Prob & Stats (Units I–III) + DBMS (Units I–IV)', tag: 'Front-Load' },
  { days: 'Dec 11 – Dec 13', focus: 'C Programming (Units I–V) + Stats IV–V + SQL', tag: 'Core Sprint' },
  { days: 'Dec 14 – Dec 16', focus: '100% Digital Electronics (Unit 1 + Notes + PYQs)', tag: 'DE Clutch' },
  { days: 'Dec 17 (10:30 AM)', focus: 'EXAM 1: Digital Electronics → PM: C Units I–III', tag: 'Exam Day' },
  { days: 'Dec 18', focus: 'C Programming Full Revision + 10 Must-Do Programs', tag: 'Gap Day' },
  { days: 'Dec 19 (10:30 AM)', focus: 'EXAM 2: C Programming → PM: Stats Formulas', tag: 'Exam Day' },
  { days: 'Dec 20', focus: 'Prob & Stats Bayes, Correlation, Binomial/Poisson/Normal', tag: 'Gap Day' },
  { days: 'Dec 21 (10:30 AM)', focus: 'EXAM 3: Prob & Stats → PM: DBMS Units I–III', tag: 'Exam Day' },
  { days: 'Dec 22', focus: 'DBMS Normalization (1NF–3NF) + ER + SQL Joins', tag: 'Gap Day' },
  { days: 'Dec 23 (10:30 AM)', focus: 'EXAM 4: DBMS → SEMESTER CLEARED', tag: 'Finish Line' },
];

export const ExamsTab: React.FC = () => {
  const { state, toggleTopic, addTopicToExam, addStudyMinutes } = useStore();
  const [selectedExamId, setSelectedExamId] = useState(state.exams[0].id);
  const [targetUnitId, setTargetUnitId] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [onlyHighPrio, setOnlyHighPrio] = useState(false);

  // Focus Timer
  const [presetMin, setPresetMin] = useState(50);
  const [secondsLeft, setSecondsLeft] = useState(50 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          addStudyMinutes(presetMin);
          return presetMin * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running, presetMin, addStudyMinutes]);

  const activeExam = state.exams.find((e) => e.id === selectedExamId) ?? state.exams[0];

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;
    const unitId = targetUnitId || activeExam.units[activeExam.units.length - 1].id;
    addTopicToExam(activeExam.id, unitId, newTopic.trim(), true);
    setNewTopic('');
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="space-y-5 pb-24 lg:pb-8">
      {/* 4 Exam Countdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {state.exams.map((ex) => {
          const msLeft = new Date(ex.date).getTime() - Date.now();
          const days = Math.max(0, Math.floor(msLeft / (1000 * 60 * 60 * 24)));
          const total = ex.units.reduce((a, u) => a + u.topics.length, 0);
          const done = ex.units.reduce((a, u) => a + u.topics.filter((t) => t.done).length, 0);
          const pct = total ? Math.round((done / total) * 100) : 0;
          const isSelected = ex.id === selectedExamId;

          return (
            <motion.button
              key={ex.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setSelectedExamId(ex.id);
                setTargetUnitId('');
              }}
              className={`glass-card rounded-3xl p-4 text-left transition-all border ${
                isSelected ? 'border-white/30 bg-white/10' : 'border-white/8 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: `${ex.color}22`, color: ex.color }}
                >
                  {ex.code}
                </span>
                <span className="text-xs font-semibold tabular-nums text-zinc-400">
                  {days}d left
                </span>
              </div>
              <p className="text-sm font-bold line-clamp-1">{ex.name}</p>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                {new Date(ex.date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  weekday: 'short',
                })}{' '}
                • 10:30 AM
              </p>
              <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: ex.color }}
                  />
                </div>
                <span className="text-[11px] font-semibold tabular-nums text-zinc-300">
                  {pct}%
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Main Grid: Syllabus Checklist + Focus Timer & Sprint Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Interactive 80/20 Syllabus */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
                <GraduationCap className="w-5 h-5" style={{ color: activeExam.color }} />
                {activeExam.name}
              </h2>
              <p className="text-xs text-zinc-400">
                80/20 Pass-Guarantee Checklist • Report to venue by 9:30 AM
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setOnlyHighPrio(false)}
                className={`text-xs font-semibold px-3 py-1 rounded-full transition-colors ${
                  !onlyHighPrio
                    ? 'bg-white text-black'
                    : 'bg-white/8 text-zinc-300 hover:bg-white/15'
                }`}
              >
                All Topics
              </button>
              <button
                onClick={() => setOnlyHighPrio(true)}
                className={`text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 transition-colors ${
                  onlyHighPrio
                    ? 'bg-rose-500 text-white'
                    : 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                }`}
              >
                <Sparkles className="w-3 h-3" /> High Priority
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {activeExam.units.map((unit) => (
              <div key={unit.id} className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                  {unit.unitName}
                </p>
                <div className="space-y-2">
                  {unit.topics
                    .filter((t) => (onlyHighPrio ? t.highRoi : true))
                    .map((topic) => (
                      <button
                        key={topic.id}
                        onClick={() => toggleTopic(activeExam.id, unit.id, topic.id)}
                        className={`w-full glass-elevated rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/10 transition-colors border-l-4 ${
                          topic.done
                            ? 'border-l-emerald-500/60 opacity-60'
                            : topic.highRoi
                            ? 'border-l-rose-500'
                            : 'border-l-sky-500/60'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {topic.done ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                          ) : (
                            <Circle className="w-5 h-5 text-zinc-500 flex-shrink-0" />
                          )}
                          <span
                            className={`text-sm ${
                              topic.done ? 'line-through text-zinc-500' : 'text-zinc-100'
                            }`}
                          >
                            {topic.title}
                          </span>
                        </div>
                        {!topic.done && (
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full flex-shrink-0 ${
                              topic.highRoi
                                ? 'bg-rose-500/20 text-rose-300'
                                : 'bg-sky-500/15 text-sky-300'
                            }`}
                          >
                            {topic.highRoi ? 'High Prio' : 'Core'}
                          </span>
                        )}
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>

          {/* Add Topic (Great for DE Units 2-5) */}
          <form onSubmit={handleAddTopic} className="pt-4 border-t border-white/10 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Add Topic to {activeExam.code}
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={targetUnitId || activeExam.units[activeExam.units.length - 1].id}
                onChange={(e) => setTargetUnitId(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-400"
              >
                {activeExam.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.unitName}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="e.g. K-Map Simplification / Flip-Flops"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 text-white text-xs font-semibold flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </div>
          </form>
        </div>

        {/* Right: Deep Focus Timer + Dec 8-23 Sprint */}
        <div className="lg:col-span-5 space-y-5">
          {/* Focus Timer */}
          <div className="glass-card rounded-3xl p-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-400 mb-1">
              Deep Focus Timer
            </p>
            <p className="text-5xl font-bold tracking-tight tabular-nums my-4">
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </p>

            <div className="flex justify-center gap-2 mb-4">
              {[25, 50, 90].map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setRunning(false);
                    setPresetMin(m);
                    setSecondsLeft(m * 60);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                    presetMin === m
                      ? 'bg-blue-500 text-white'
                      : 'glass-elevated text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>

            <div className="flex justify-center gap-2.5">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setRunning((r) => !r)}
                className="px-6 py-2.5 rounded-2xl bg-white text-black font-semibold text-sm flex items-center gap-2"
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {running ? 'Pause' : 'Start Focus'}
              </motion.button>
              <button
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(presetMin * 60);
                }}
                className="p-2.5 rounded-2xl glass-elevated text-zinc-300 hover:text-white"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => addStudyMinutes(30)}
                className="px-3.5 py-2.5 rounded-2xl glass-elevated text-xs font-semibold text-blue-300 hover:bg-white/10"
              >
                +30m Log
              </button>
            </div>
          </div>

          {/* Dec 8-23 Sprint Roadmap */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="text-base font-bold flex items-center gap-2 mb-3">
              <Flame className="w-4 h-4 text-orange-400" /> Dec 8 – Dec 23 Sprint Plan
            </h3>
            <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
              {SPRINT_PLAN.map((item) => (
                <div
                  key={item.days}
                  className="glass-elevated rounded-2xl px-3.5 py-2.5 flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-white">{item.days}</p>
                    <p className="text-xs text-zinc-400 mt-0.5">{item.focus}</p>
                  </div>
                  <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-white/10 text-zinc-300 flex-shrink-0">
                    {item.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
