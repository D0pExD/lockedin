import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ExternalLink,
  Flame,
  GraduationCap,
  HelpCircle,
  Link2,
  Maximize2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
  Youtube,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DETAILED_GUIDES } from '../data/studyNotes';

const SPRINT_PLAN = [
  { days: 'Dec 13 (Today)', focus: 'Digital Electronics Units 1–3 (Number Systems, Gates, Boolean)', tag: 'DE Start' },
  { days: 'Dec 14 / 15 (Non-Mumbai)', focus: 'DE Units 4–5 + Prob & Stats Units I–II (Mean/SD + Correlation)', tag: 'DE + PS' },
  { days: 'Dec 14 / 15 (Mumbai Day)', focus: 'Travel Day — Skim DE formulas & diagrams only', tag: 'Mumbai' },
  { days: 'Dec 16', focus: '70% DE Full Revision + PYQs • 30% Prob & Stats (Bayes Theorem)', tag: 'DE Clutch' },
  { days: 'Dec 17 (10:30 AM)', focus: 'EXAM 1: Digital Electronics → PM: C (Arrays, Strings, Pointers)', tag: 'Exam 1' },
  { days: 'Dec 18', focus: 'C Programming Full Day (10 Must-Do Programs + File Handling)', tag: 'C Gap' },
  { days: 'Dec 19 (10:30 AM)', focus: 'EXAM 2: C Programming → PM: Prob & Stats Units I–III', tag: 'Exam 2' },
  { days: 'Dec 20', focus: 'Prob & Stats Units IV–V (Binomial, Poisson, Normal + Numericals)', tag: 'PS Gap' },
  { days: 'Dec 21 (10:30 AM)', focus: 'EXAM 3: Prob & Stats → PM: DBMS (File vs DBMS + ER Diagrams)', tag: 'Exam 3' },
  { days: 'Dec 22', focus: 'DBMS Normalization (1NF–3NF) + Keys + SQL Joins & Group By', tag: 'DBMS Gap' },
  { days: 'Dec 23 (10:30 AM)', focus: 'EXAM 4: DBMS → SEMESTER CLEARED', tag: 'Finish Line' },
];

const CHEAT_SHEETS: Record<string, string[]> = {
  de: [
    'Number Systems: Binary ↔ Decimal ↔ Octal ↔ Hex (group 3 bits for Octal, 4 bits for Hex)',
    'Boolean Laws: De Morgan’s (A+B)’ = A’·B’ and (A·B)’ = A’+B’',
    'Gates: NAND & NOR are Universal Gates; XOR = A’B + AB’',
  ],
  cprog: [
    'Call by Reference: pass &a, &b to swap(int *x, int *y)',
    'Strings: strlen(s), strcpy(d,s), strcmp(a,b)==0, strcat(d,s)',
    'File Modes: "r" (read), "w" (write/overwrite), "a" (append) + fopen/fclose',
  ],
  stats: [
    'Pearson r = Cov(X,Y) / (σx · σy) | Rank ρ = 1 - (6Σd²) / (n(n²-1))',
    'Bayes’ Theorem: P(Ai|B) = [P(Ai)·P(B|Ai)] / Σ[P(Aj)·P(B|Aj)]',
    'Binomial: P(X=r) = nCr p^r q^(n-r) | Poisson: (e^-λ · λ^r) / r!',
  ],
  dbms: [
    '1NF: Atomic values | 2NF: No partial dependency | 3NF: No transitive dependency',
    'SQL Order: SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY',
    'Joins: INNER (matching), LEFT (all left + matching), RIGHT (all right + matching)',
  ],
};

export const ExamsTab: React.FC = () => {
  const {
    state,
    toggleTopic,
    addTopicToExam,
    addNoteLink,
    removeNoteLink,
    addDoubt,
    toggleDoubt,
    removeDoubt,
    addStudyMinutes,
  } = useStore();
  const [selectedExamId, setSelectedExamId] = useState(state.exams[0].id);
  const [targetUnitId, setTargetUnitId] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [onlyHighPrio, setOnlyHighPrio] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteUrl, setNoteUrl] = useState('');
  const [doubtText, setDoubtText] = useState('');
  const [readerUnitIdx, setReaderUnitIdx] = useState<number | null>(null);
  const [revealedAns, setRevealedAns] = useState<Record<string, boolean>>({});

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

          {/* Sprint Roadmap */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="text-base font-bold flex items-center gap-2 mb-3">
              <Flame className="w-4 h-4 text-orange-400" /> Dec 13 – Dec 23 Sprint Plan
            </h3>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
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

          {/* Detailed Study Material & 10 Questions (Opens Center Reader Modal) */}
          <div className="glass-card rounded-3xl p-6 space-y-3">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400" /> {activeExam.code} Study Reader & 10 Qs/Unit
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Tap any unit to open full-screen distraction-free Study Reader
              </p>
            </div>
            <div className="space-y-2">
              {(DETAILED_GUIDES[activeExam.id] ?? []).map((guide, idx) => (
                <button
                  key={guide.unit}
                  onClick={() => setReaderUnitIdx(idx)}
                  className="w-full glass-elevated rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-white/10 transition-colors border border-white/8 group"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-300 truncate">{guide.unit}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {guide.explanation.length} concepts • 1 worked example • {guide.questions.length} Qs
                    </p>
                  </div>
                  <Maximize2 className="w-4 h-4 text-zinc-400 group-hover:text-white flex-shrink-0 transition-colors" />
                </button>
              ))}
            </div>
          </div>

          {/* Notes & Links Vault */}
          <div className="glass-card rounded-3xl p-6 space-y-3">
            <h3 className="text-base font-bold flex items-center gap-2">
              <Link2 className="w-4 h-4 text-blue-400" /> {activeExam.code} Notes & Links
            </h3>
            <div className="space-y-2">
              {(activeExam.notes ?? []).length === 0 && (
                <p className="text-xs text-zinc-500">No links saved yet. Add Drive/PDF/YouTube links below.</p>
              )}
              {(activeExam.notes ?? []).map((n) => (
                <div key={n.id} className="glass-elevated rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                  <a
                    href={n.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-blue-300 hover:underline flex items-center gap-1.5 truncate"
                  >
                    <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" /> {n.title}
                  </a>
                  <button
                    onClick={() => removeNoteLink(activeExam.id, n.id)}
                    className="text-zinc-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!noteTitle.trim() || !noteUrl.trim()) return;
                addNoteLink(activeExam.id, noteTitle.trim(), noteUrl.trim());
                setNoteTitle('');
                setNoteUrl('');
              }}
              className="space-y-2 pt-2 border-t border-white/10"
            >
              <input
                type="text"
                placeholder="Note title (e.g. Ma'am Unit 2-5 PDF)"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-400"
              />
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://drive.google.com/..."
                  value={noteUrl}
                  onChange={(e) => setNoteUrl(e.target.value)}
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-400"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-blue-500 text-white text-xs font-semibold"
                >
                  Save
                </button>
              </div>
            </form>
          </div>

          {/* Doubts Tracker */}
          <div className="glass-card rounded-3xl p-6 space-y-3">
            <h3 className="text-base font-bold flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-amber-400" /> {activeExam.code} Doubts
            </h3>
            <div className="space-y-2">
              {(activeExam.doubts ?? []).length === 0 && (
                <p className="text-xs text-zinc-500">Log any doubt while studying so you don’t forget it.</p>
              )}
              {(activeExam.doubts ?? []).map((d) => (
                <div key={d.id} className="glass-elevated rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                  <button
                    onClick={() => toggleDoubt(activeExam.id, d.id)}
                    className="flex items-center gap-2 text-left min-w-0 flex-1"
                  >
                    {d.resolved ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    )}
                    <span className={`text-xs truncate ${d.resolved ? 'line-through text-zinc-500' : 'text-zinc-100'}`}>
                      {d.question}
                    </span>
                  </button>
                  <button
                    onClick={() => removeDoubt(activeExam.id, d.id)}
                    className="text-zinc-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!doubtText.trim()) return;
                addDoubt(activeExam.id, doubtText.trim());
                setDoubtText('');
              }}
              className="flex gap-2 pt-2 border-t border-white/10"
            >
              <input
                type="text"
                placeholder="Add a doubt (e.g. Bayes denominator?)"
                value={doubtText}
                onChange={(e) => setDoubtText(e.target.value)}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-amber-500 text-black text-xs font-semibold"
              >
                Add
              </button>
            </form>
          </div>
        </div>
      </div>
      {/* Center-of-Screen Study Reader Modal */}
      <AnimatePresence>
        {readerUnitIdx !== null && DETAILED_GUIDES[activeExam.id]?.[readerUnitIdx] && (() => {
          const guides = DETAILED_GUIDES[activeExam.id];
          const guide = guides[readerUnitIdx];
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
              onClick={() => setReaderUnitIdx(null)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 12 }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                onClick={(e) => e.stopPropagation()}
                className="glass-card rounded-3xl w-full max-w-4xl max-h-[88vh] flex flex-col border border-white/15 shadow-2xl overflow-hidden"
              >
                {/* Modal Header */}
                <div className="px-5 sm:px-7 py-4 border-b border-white/10 flex items-center justify-between gap-3 bg-black/40">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                      {activeExam.code} • {activeExam.name}
                    </p>
                    <h3 className="text-base sm:text-lg font-bold text-white truncate">
                      {guide.unit}
                    </h3>
                  </div>
                  <button
                    onClick={() => setReaderUnitIdx(null)}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-zinc-200 transition-colors flex-shrink-0"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Scrollable Body */}
                <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-6">
                  {/* YouTube Lectures & Contextual Search */}
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={guide.ytHindiUrl ?? `https://www.youtube.com/results?search_query=${encodeURIComponent(guide.ytHindiQuery)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold flex items-center gap-1.5 border border-rose-500/25 transition-colors"
                    >
                      <Youtube className="w-4 h-4 flex-shrink-0" />
                      <span>Hindi: {guide.ytHindiQuery.replace(' Hindi', '')}</span>
                    </a>
                    <a
                      href={guide.ytEnglishUrl ?? `https://www.youtube.com/results?search_query=${encodeURIComponent(guide.ytEnglishQuery)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 text-blue-300 text-xs font-semibold flex items-center gap-1.5 border border-blue-500/25 transition-colors"
                    >
                      <Youtube className="w-4 h-4 flex-shrink-0" />
                      <span>English: {guide.ytEnglishQuery.replace(' English', '')}</span>
                    </a>
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(guide.ytContextQuery)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl glass-elevated hover:bg-white/10 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 border border-white/10 transition-colors"
                    >
                      <Search className="w-3.5 h-3.5" /> Search YT (FY BCA Easy)
                    </a>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                      Concept & Formulas
                    </p>
                    {guide.explanation.map((p) => (
                      <p key={p} className="text-sm sm:text-[15px] text-zinc-100 leading-relaxed">
                        • {p}
                      </p>
                    ))}
                  </div>

                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                      Worked Example
                    </p>
                    <p className="text-sm text-zinc-100 leading-relaxed">{guide.example}</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        10 Practice Questions
                      </p>
                      <button
                        onClick={() => {
                          const next: Record<string, boolean> = { ...revealedAns };
                          guide.questions.forEach((_, qIdx) => {
                            next[`${activeExam.id}-${readerUnitIdx}-${qIdx}`] = true;
                          });
                          setRevealedAns(next);
                        }}
                        className="text-xs font-semibold text-blue-400 hover:text-blue-300"
                      >
                        Reveal All Answers
                      </button>
                    </div>

                    {guide.questions.map((item, qIdx) => {
                      const key = `${activeExam.id}-${readerUnitIdx}-${qIdx}`;
                      const shown = !!revealedAns[key];
                      const typeColor =
                        item.type === 'Long'
                          ? 'bg-rose-500/20 text-rose-300'
                          : item.type === 'Numerical'
                          ? 'bg-amber-500/20 text-amber-300'
                          : item.type === 'MCQ'
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-sky-500/20 text-sky-300';
                      return (
                        <div key={key} className="glass-elevated rounded-2xl p-4 space-y-2 border border-white/8">
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-sm text-white leading-relaxed">
                              <span className="font-bold text-zinc-400 mr-1.5">Q{qIdx + 1}.</span>
                              {item.q}
                            </p>
                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full flex-shrink-0 ${typeColor}`}>
                              {item.type}
                            </span>
                          </div>
                          <button
                            onClick={() =>
                              setRevealedAns((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                            className="text-xs font-semibold text-blue-400 hover:text-blue-300"
                          >
                            {shown ? 'Hide Answer' : 'Show Detailed Answer'}
                          </button>
                          {shown && (
                            <p className="text-sm text-emerald-200 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3.5 py-2.5 leading-relaxed">
                              {item.ans}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Modal Footer Navigation */}
                <div className="px-5 sm:px-7 py-3.5 border-t border-white/10 flex items-center justify-between bg-black/40">
                  <button
                    disabled={readerUnitIdx === 0}
                    onClick={() => setReaderUnitIdx((i) => (i !== null && i > 0 ? i - 1 : i))}
                    className="px-3.5 py-2 rounded-xl glass-elevated text-xs font-semibold flex items-center gap-1 disabled:opacity-35"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev Unit
                  </button>
                  <span className="text-xs text-zinc-400 tabular-nums">
                    Unit {readerUnitIdx + 1} of {guides.length}
                  </span>
                  <button
                    disabled={readerUnitIdx >= guides.length - 1}
                    onClick={() => setReaderUnitIdx((i) => (i !== null && i < guides.length - 1 ? i + 1 : i))}
                    className="px-3.5 py-2 rounded-xl glass-elevated text-xs font-semibold flex items-center gap-1 disabled:opacity-35"
                  >
                    Next Unit <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
};
