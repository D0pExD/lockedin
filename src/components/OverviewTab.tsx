import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BookOpen,
  CheckCircle2,
  Droplets,
  Flame,
  GraduationCap,
  Plane,
  Plus,
  Scale,
  Timer,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AppleRings } from './AppleRings';
import { getTodayStr } from '../data/initialData';
import { TabId } from '../types';

interface OverviewTabProps {
  onNavigate: (tab: TabId) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({ onNavigate }) => {
  const { state, addWater, addMeal, addStudyMinutes, logWeight, toggleScheduleBlock } = useStore();
  const [quickWeight, setQuickWeight] = useState('');

  const todayStr = getTodayStr();
  const todayMeals = useMemo(
    () => state.meals.filter((m) => m.date === todayStr),
    [state.meals, todayStr]
  );

  const caloriesToday = todayMeals.reduce((acc, m) => acc + m.calories, 0);
  const proteinToday = todayMeals.reduce((acc, m) => acc + m.protein, 0);
  const studyHoursToday = Number((state.studyMinutesToday / 60).toFixed(1));
  const latestWeight = state.weightLogs[state.weightLogs.length - 1]?.weightKg ?? 100;

  // Next Exam Countdown
  const now = new Date();
  const nextExam = useMemo(() => {
    return state.exams
      .map((ex) => ({ ...ex, msLeft: new Date(ex.date).getTime() - now.getTime() }))
      .filter((ex) => ex.msLeft > 0)
      .sort((a, b) => a.msLeft - b.msLeft)[0];
  }, [state.exams]);

  const daysToNextExam = nextExam ? Math.floor(nextExam.msLeft / (1000 * 60 * 60 * 24)) : 0;
  const hoursToNextExam = nextExam
    ? Math.floor((nextExam.msLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    : 0;

  // Weight Trajectory Data (Actual + Projected to Dec 23 & April China Trip)
  const weightChartData = useMemo(() => {
    const actuals = state.weightLogs.map((w) => ({
      label: w.date.slice(5),
      actual: w.weightKg,
      projected: w.weightKg,
    }));
    return [
      ...actuals,
      { label: 'Dec 17', actual: null, projected: 98.8 },
      { label: 'Dec 23', actual: null, projected: 98.0 },
      { label: 'Jan 15', actual: null, projected: 94.8 },
      { label: 'Feb 15', actual: null, projected: 91.0 },
      { label: 'Mar 15', actual: null, projected: 87.5 },
      { label: 'Apr (China)', actual: null, projected: 84.5 },
    ];
  }, [state.weightLogs]);

  // Exam Readiness
  const examStats = useMemo(() => {
    return state.exams.map((ex) => {
      const total = ex.units.reduce((a, u) => a + u.topics.length, 0);
      const done = ex.units.reduce((a, u) => a + u.topics.filter((t) => t.done).length, 0);
      const pct = total ? Math.round((done / total) * 100) : 0;
      return { ...ex, total, done, pct };
    });
  }, [state.exams]);

  const handleQuickWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(quickWeight);
    if (!isNaN(val) && val > 40 && val < 200) {
      logWeight(val);
      setQuickWeight('');
    }
  };

  return (
    <div className="space-y-5 pb-24 lg:pb-8">
      {/* Top Hero Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          whileHover={{ y: -2 }}
          onClick={() => onNavigate('exams')}
          className="glass-card rounded-3xl p-5 cursor-pointer relative overflow-hidden group"
        >
          <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-orange-500/15 blur-2xl group-hover:bg-orange-500/25 transition-colors" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4" /> Next Exam
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-300 font-medium">
              {nextExam?.code ?? 'DONE'}
            </span>
          </div>
          <p className="text-2xl font-bold tracking-tight tabular-nums">
            {nextExam ? `${daysToNextExam}d ${hoursToNextExam}h` : 'All Cleared!'}
          </p>
          <p className="text-sm text-zinc-400 mt-1 truncate">
            {nextExam ? `${nextExam.name} • Report 9:30 AM` : 'Semester 1 Complete'}
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          onClick={() => onNavigate('fitness')}
          className="glass-card rounded-3xl p-5 cursor-pointer relative overflow-hidden group"
        >
          <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-emerald-500/15 blur-2xl group-hover:bg-emerald-500/25 transition-colors" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Plane className="w-4 h-4" /> Cut → China (Apr)
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-medium tabular-nums">
              -{(100.8 - latestWeight).toFixed(1)} kg
            </span>
          </div>
          <p className="text-2xl font-bold tracking-tight tabular-nums">
            {latestWeight.toFixed(1)} kg{' '}
            <span className="text-sm font-normal text-zinc-400">→ 84.5 kg</span>
          </p>
          <p className="text-sm text-zinc-400 mt-1">
            Target: 2,100 kcal • 180g Protein • ~0.9 kg/wk
          </p>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          onClick={() => onNavigate('schedule')}
          className="glass-card rounded-3xl p-5 cursor-pointer relative overflow-hidden group"
        >
          <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-blue-500/15 blur-2xl group-hover:bg-blue-500/25 transition-colors" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
              <Timer className="w-4 h-4" /> Study & Hostel Lock
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 font-medium">
              In-Time 11:30 PM
            </span>
          </div>
          <p className="text-2xl font-bold tracking-tight tabular-nums">
            {studyHoursToday}h{' '}
            <span className="text-sm font-normal text-zinc-400">/ 9.0h today</span>
          </p>
          <p className="text-sm text-zinc-400 mt-1">
            Study done by 7:00 PM → Gym + Dinner 7–11 PM
          </p>
        </motion.div>
      </div>

      {/* Rings + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Daily Activity Rings</h2>
              <p className="text-xs text-zinc-400">Calories, Protein & Deep Study Target</p>
            </div>
            <span className="text-xs text-zinc-400 tabular-nums">
              Water: {(state.waterMlToday / 1000).toFixed(1)}L / 4.5L
            </span>
          </div>
          <AppleRings
            rings={[
              {
                label: 'Calories',
                value: caloriesToday,
                target: state.targets.calories,
                unit: 'kcal',
                color: '#FF375F',
                trackColor: 'rgba(255, 55, 95, 0.16)',
              },
              {
                label: 'Protein',
                value: proteinToday,
                target: state.targets.protein,
                unit: 'g',
                color: '#30D158',
                trackColor: 'rgba(48, 209, 88, 0.16)',
              },
              {
                label: 'Study Sprint',
                value: studyHoursToday,
                target: state.targets.studyHours,
                unit: 'hrs',
                color: '#0A84FF',
                trackColor: 'rgba(10, 132, 255, 0.16)',
              },
            ]}
          />
        </div>

        {/* Quick Log Panel */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">1-Tap Quick Log</h2>
            <p className="text-xs text-zinc-400">Log instantly without leaving dashboard</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => addWater(500)}
              className="glass-elevated rounded-2xl p-3.5 text-left hover:bg-white/10 transition-colors"
            >
              <Droplets className="w-5 h-5 text-cyan-400 mb-1.5" />
              <p className="text-sm font-semibold">+500 ml Water</p>
              <p className="text-xs text-zinc-400 tabular-nums">
                {state.waterMlToday} / 4500 ml
              </p>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() =>
                addMeal({
                  name: 'SuperYou Yeast Protein (1 Scoop)',
                  calories: 120,
                  protein: 24,
                  carbs: 3,
                  fats: 1,
                })
              }
              className="glass-elevated rounded-2xl p-3.5 text-left hover:bg-white/10 transition-colors"
            >
              <Flame className="w-5 h-5 text-emerald-400 mb-1.5" />
              <p className="text-sm font-semibold">+SuperYou Scoop</p>
              <p className="text-xs text-zinc-400">+24g Protein • 120 kcal</p>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => addStudyMinutes(60)}
              className="glass-elevated rounded-2xl p-3.5 text-left hover:bg-white/10 transition-colors"
            >
              <BookOpen className="w-5 h-5 text-blue-400 mb-1.5" />
              <p className="text-sm font-semibold">+1h Study Block</p>
              <p className="text-xs text-zinc-400 tabular-nums">
                Total: {studyHoursToday}h today
              </p>
            </motion.button>

            <form
              onSubmit={handleQuickWeight}
              className="glass-elevated rounded-2xl p-3 flex flex-col justify-between"
            >
              <div className="flex items-center gap-1.5 text-xs text-zinc-300 font-medium">
                <Scale className="w-4 h-4 text-purple-400" /> Log Weight
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                <input
                  type="number"
                  step="0.1"
                  placeholder={latestWeight.toFixed(1)}
                  value={quickWeight}
                  onChange={(e) => setQuickWeight(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-2.5 py-1.5 text-sm tabular-nums focus:outline-none focus:border-purple-400"
                />
                <button
                  type="submit"
                  className="p-1.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-white transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Chart 1: Weight Trajectory to China */}
        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold tracking-tight">
                Weight Trajectory → China Trip
              </h3>
              <p className="text-xs text-zinc-400">
                100.8 kg → 98 kg (Dec 23) → 84.5 kg (April)
              </p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/15 text-purple-300 font-medium">
              -0.9 kg/wk
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={weightChartData}>
                <defs>
                  <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#BF5AF2" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#BF5AF2" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="label" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis domain={[82, 102]} stroke="#71717a" fontSize={11} tickLine={false} width={35} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1c1c1e',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '14px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="projected"
                  name="Target Trajectory (kg)"
                  stroke="#BF5AF2"
                  strokeDasharray="5 5"
                  fill="url(#projGrad)"
                />
                <Line
                  type="monotone"
                  dataKey="actual"
                  name="Actual Weight (kg)"
                  stroke="#30D158"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#30D158' }}
                  connectNulls
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: 7-Day Calories & Protein */}
        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold tracking-tight">
                7-Day Calories & Protein
              </h3>
              <p className="text-xs text-zinc-400">Target: 2,100 kcal • 180g Protein</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 font-medium">
              Cut Mode
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={state.dailyHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis stroke="#71717a" fontSize={11} tickLine={false} width={38} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1c1c1e',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '14px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="calories" name="Calories (kcal)" fill="#FF375F" radius={[6, 6, 0, 0]} />
                <Bar dataKey="protein" name="Protein (g)" fill="#30D158" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Study Hours Trend */}
        <div className="glass-card rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold tracking-tight">
                Study Hours Sprint (9h Target)
              </h3>
              <p className="text-xs text-zinc-400">Blocks 1–4 before 7:00 PM</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 font-medium">
              Dec 8–23
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={state.dailyHistory}>
                <defs>
                  <linearGradient id="studyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0A84FF" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#0A84FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="#71717a" fontSize={11} tickLine={false} />
                <YAxis domain={[0, 10]} stroke="#71717a" fontSize={11} tickLine={false} width={30} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1c1c1e',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '14px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="studyHours"
                  name="Study Hours"
                  stroke="#0A84FF"
                  strokeWidth={2.5}
                  fill="url(#studyGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Exam Readiness & Today's Next Blocks */}
        <div className="glass-card rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold tracking-tight">
                  80/20 Exam Readiness
                </h3>
                <p className="text-xs text-zinc-400">Pass-guarantee topic completion</p>
              </div>
              <button
                onClick={() => onNavigate('exams')}
                className="text-xs text-blue-400 hover:text-blue-300 font-medium"
              >
                Open Syllabus →
              </button>
            </div>

            <div className="space-y-3.5">
              {examStats.map((ex) => (
                <div key={ex.id}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-zinc-200 truncate pr-2">
                      {ex.name} <span className="text-zinc-500">({ex.code})</span>
                    </span>
                    <span className="tabular-nums font-semibold" style={{ color: ex.color }}>
                      {ex.done}/{ex.total} ({ex.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${ex.pct}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: ex.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-white/8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Today’s Next Unchecked
              </span>
              <button
                onClick={() => onNavigate('schedule')}
                className="text-xs text-blue-400 hover:text-blue-300"
              >
                Full Day →
              </button>
            </div>
            <div className="space-y-2">
              {state.schedule
                .filter((b) => !b.completed)
                .slice(0, 2)
                .map((block) => (
                  <button
                    key={block.id}
                    onClick={() => toggleScheduleBlock(block.id)}
                    className="w-full flex items-center justify-between gap-3 glass-elevated rounded-2xl px-3.5 py-2.5 text-left hover:bg-white/10 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{block.title}</p>
                      <p className="text-[11px] text-zinc-400 tabular-nums">
                        {block.startTime} – {block.endTime}
                      </p>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-zinc-500 flex-shrink-0" />
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
