import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  Droplets,
  Dumbbell,
  Flame,
  Pencil,
  Pill,
  Plus,
  Scale,
  Trash2,
  Utensils,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getTodayStr, MEAL_PRESETS } from '../data/initialData';

export const FitnessTab: React.FC = () => {
  const {
    state,
    addMeal,
    updateMeal,
    removeMeal,
    addWater,
    toggleSupplement,
    logWeight,
    addGymSession,
  } = useStore();

  const [mealName, setMealName] = useState('');
  const [mealCal, setMealCal] = useState('');
  const [mealProt, setMealProt] = useState('');
  const [mealCarbs, setMealCarbs] = useState('');
  const [mealFats, setMealFats] = useState('');

  const [editingMealId, setEditingMealId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCal, setEditCal] = useState('');
  const [editProt, setEditProt] = useState('');

  const [weightInput, setWeightInput] = useState('');
  const [gymSplit, setGymSplit] = useState('Push (Chest / Shoulders / Triceps)');
  const [gymDuration, setGymDuration] = useState('70');
  const [inclineWalk, setInclineWalk] = useState('15');
  const [exName, setExName] = useState('');
  const [exWeight, setExWeight] = useState('');
  const [exSets, setExSets] = useState('4');
  const [exReps, setExReps] = useState('8-10');

  const todayStr = getTodayStr();
  const todayMeals = useMemo(
    () => state.meals.filter((m) => m.date === todayStr),
    [state.meals, todayStr]
  );

  const totals = useMemo(() => {
    return todayMeals.reduce(
      (acc, m) => ({
        calories: acc.calories + m.calories,
        protein: acc.protein + m.protein,
        carbs: acc.carbs + m.carbs,
        fats: acc.fats + m.fats,
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    );
  }, [todayMeals]);

  const handleCustomMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealName.trim() || !mealCal) return;
    addMeal({
      name: mealName.trim(),
      calories: Number(mealCal) || 0,
      protein: Number(mealProt) || 0,
      carbs: Number(mealCarbs) || 0,
      fats: Number(mealFats) || 0,
    });
    setMealName('');
    setMealCal('');
    setMealProt('');
    setMealCarbs('');
    setMealFats('');
  };

  const handleWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(weightInput);
    if (!isNaN(val) && val > 40 && val < 200) {
      logWeight(val);
      setWeightInput('');
    }
  };

  const handleGym = (e: React.FormEvent) => {
    e.preventDefault();
    addGymSession({
      split: gymSplit,
      durationMin: Number(gymDuration) || 60,
      inclineWalkMin: Number(inclineWalk) || 0,
      exercises: exName.trim()
        ? [
            {
              id: `ex-${Date.now()}`,
              name: exName.trim(),
              sets: Number(exSets) || 3,
              reps: exReps || '10',
              weightKg: Number(exWeight) || 0,
            },
          ]
        : [],
    });
    setExName('');
    setExWeight('');
  };

  const latestWeight = state.weightLogs[state.weightLogs.length - 1]?.weightKg ?? 100;

  return (
    <div className="space-y-5 pb-24 lg:pb-8">
      {/* Macro Progress Header */}
      <div className="glass-card rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Nutrition & Cut Tracker</h2>
            <p className="text-xs text-zinc-400">
              Eat-out optimized (No seafood/mutton) • Target 2,100 kcal • 180g Protein
            </p>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 font-semibold tabular-nums">
            Remaining: {Math.max(0, state.targets.calories - totals.calories)} kcal
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Calories', val: totals.calories, max: state.targets.calories, unit: 'kcal', color: '#FF375F' },
            { label: 'Protein', val: totals.protein, max: state.targets.protein, unit: 'g', color: '#30D158' },
            { label: 'Carbs', val: totals.carbs, max: state.targets.carbs, unit: 'g', color: '#0A84FF' },
            { label: 'Fats', val: totals.fats, max: state.targets.fats, unit: 'g', color: '#FF9F0A' },
          ].map((m) => {
            const pct = Math.min(100, Math.round((m.val / m.max) * 100));
            return (
              <div key={m.label} className="glass-elevated rounded-2xl p-4">
                <div className="flex justify-between text-xs text-zinc-400 mb-1">
                  <span>{m.label}</span>
                  <span className="tabular-nums font-semibold" style={{ color: m.color }}>
                    {pct}%
                  </span>
                </div>
                <p className="text-lg font-bold tabular-nums">
                  {m.val}{' '}
                  <span className="text-xs font-normal text-zinc-500">
                    / {m.max} {m.unit}
                  </span>
                </p>
                <div className="h-1.5 rounded-full bg-white/10 mt-2.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: m.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Meals Presets + Custom Logger + Today's Meals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold tracking-tight flex items-center gap-2 mb-3">
              <Utensils className="w-4 h-4 text-emerald-400" /> 1-Tap Eat-Out Presets
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MEAL_PRESETS.map((p) => (
                <motion.button
                  key={p.id}
                  whileTap={{ scale: 0.97 }}
                  onClick={() =>
                    addMeal({
                      name: p.name,
                      calories: p.calories,
                      protein: p.protein,
                      carbs: p.carbs,
                      fats: p.fats,
                    })
                  }
                  className="glass-elevated rounded-2xl p-3.5 text-left hover:bg-white/10 transition-colors flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                      {p.tag}
                    </p>
                    <p className="text-sm font-semibold truncate mt-0.5">{p.name}</p>
                    <p className="text-xs text-zinc-400 tabular-nums mt-0.5">
                      {p.calories} kcal • {p.protein}g P
                    </p>
                  </div>
                  <Plus className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                </motion.button>
              ))}
            </div>
          </div>

          <form onSubmit={handleCustomMeal} className="pt-4 border-t border-white/10 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Log Custom Meal
            </p>
            <input
              type="text"
              placeholder="Meal name (e.g. Calib Chicken Bowl)"
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-emerald-400"
            />
            <div className="grid grid-cols-4 gap-2">
              <input
                type="number"
                placeholder="kcal"
                value={mealCal}
                onChange={(e) => setMealCal(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 text-xs tabular-nums focus:outline-none focus:border-emerald-400"
              />
              <input
                type="number"
                placeholder="Protein g"
                value={mealProt}
                onChange={(e) => setMealProt(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 text-xs tabular-nums focus:outline-none focus:border-emerald-400"
              />
              <input
                type="number"
                placeholder="Carbs g"
                value={mealCarbs}
                onChange={(e) => setMealCarbs(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 text-xs tabular-nums focus:outline-none focus:border-emerald-400"
              />
              <input
                type="number"
                placeholder="Fats g"
                value={mealFats}
                onChange={(e) => setMealFats(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 text-xs tabular-nums focus:outline-none focus:border-emerald-400"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-xs transition-colors"
            >
              Add Meal to Today
            </button>
          </form>

          {/* Today's Logged Meals */}
          <div className="pt-4 border-t border-white/10">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5">
              Logged Today ({todayMeals.length})
            </p>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {todayMeals.map((m) =>
                editingMealId === m.id ? (
                  <div
                    key={m.id}
                    className="glass-elevated rounded-2xl p-3 space-y-2 border border-emerald-500/30"
                  >
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-emerald-400"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={editCal}
                        onChange={(e) => setEditCal(e.target.value)}
                        placeholder="kcal"
                        className="w-20 bg-black/40 border border-white/10 rounded-xl px-2 py-1 text-xs tabular-nums"
                      />
                      <input
                        type="number"
                        value={editProt}
                        onChange={(e) => setEditProt(e.target.value)}
                        placeholder="P (g)"
                        className="w-20 bg-black/40 border border-white/10 rounded-xl px-2 py-1 text-xs tabular-nums"
                      />
                      <button
                        onClick={() => {
                          updateMeal(m.id, {
                            name: editName.trim() || m.name,
                            calories: Number(editCal) || 0,
                            protein: Number(editProt) || 0,
                          });
                          setEditingMealId(null);
                        }}
                        className="px-3 py-1 rounded-xl bg-emerald-500 text-black text-xs font-semibold ml-auto"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingMealId(null)}
                        className="px-2.5 py-1 rounded-xl bg-white/10 text-xs text-zinc-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    key={m.id}
                    className="glass-elevated rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{m.name}</p>
                      <p className="text-xs text-zinc-400 tabular-nums">
                        {m.time} • {m.calories} kcal • {m.protein}g P • {m.carbs}g C • {m.fats}g F
                      </p>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => {
                          setEditingMealId(m.id);
                          setEditName(m.name);
                          setEditCal(String(m.calories));
                          setEditProt(String(m.protein));
                        }}
                        className="p-1.5 text-zinc-400 hover:text-emerald-400 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeMeal(m.id)}
                        className="p-1.5 text-zinc-500 hover:text-rose-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        {/* Right: Hydration, Supplements, Weight & Gym */}
        <div className="lg:col-span-5 space-y-5">
          {/* Hydration */}
          <div className="glass-card rounded-3xl p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Droplets className="w-4 h-4 text-cyan-400" /> Hydration (Creatine 4.5L)
              </h3>
              <span className="text-sm font-bold tabular-nums text-cyan-300">
                {(state.waterMlToday / 1000).toFixed(2)}L / 4.5L
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-white/10 overflow-hidden mb-3">
              <div
                className="h-full bg-cyan-400 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min(100, (state.waterMlToday / state.targets.waterMl) * 100)}%`,
                }}
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[250, 500, 1000].map((ml) => (
                <motion.button
                  key={ml}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => addWater(ml)}
                  className="glass-elevated rounded-xl py-2 text-xs font-semibold text-cyan-300 hover:bg-white/10"
                >
                  +{ml} ml
                </motion.button>
              ))}
            </div>
          </div>

          {/* Supplements */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="text-base font-bold flex items-center gap-2 mb-3">
              <Pill className="w-4 h-4 text-purple-400" /> Daily Supplement Stack
            </h3>
            <div className="space-y-2">
              {state.supplements.map((s) => (
                <button
                  key={s.id}
                  onClick={() => toggleSupplement(s.id)}
                  className="w-full glass-elevated rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-white/10 transition-colors"
                >
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        s.taken ? 'line-through text-zinc-500' : 'text-white'
                      }`}
                    >
                      {s.name} <span className="text-xs text-zinc-400">({s.dose})</span>
                    </p>
                    <p className="text-[11px] text-zinc-400">{s.timing}</p>
                  </div>
                  {s.taken ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-zinc-500 flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Weight & Gym Logger */}
          <div className="glass-card rounded-3xl p-6 space-y-4">
            <form onSubmit={handleWeight} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-amber-400" />
                <span className="text-sm font-bold">Weight ({latestWeight.toFixed(1)} kg)</span>
              </div>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  step="0.1"
                  placeholder="99.6"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="w-20 bg-black/40 border border-white/10 rounded-xl px-2.5 py-1.5 text-xs tabular-nums focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-amber-500 text-black text-xs font-semibold"
                >
                  Log
                </button>
              </div>
            </form>

            <form onSubmit={handleGym} className="pt-4 border-t border-white/10 space-y-2.5">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-orange-400" /> Log Gym Session (7–11 PM)
              </h3>
              <select
                value={gymSplit}
                onChange={(e) => setGymSplit(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-orange-400"
              >
                <option>Push (Chest / Shoulders / Triceps)</option>
                <option>Pull (Back / Biceps / Rear Delts)</option>
                <option>Legs & Core</option>
                <option>Upper Body</option>
                <option>Arms + Shoulders</option>
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Lift mins (70)"
                  value={gymDuration}
                  onChange={(e) => setGymDuration(e.target.value)}
                  className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs tabular-nums"
                />
                <input
                  type="number"
                  placeholder="Incline walk mins (15)"
                  value={inclineWalk}
                  onChange={(e) => setInclineWalk(e.target.value)}
                  className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs tabular-nums"
                />
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <input
                  type="text"
                  placeholder="Top lift (e.g. Bench)"
                  value={exName}
                  onChange={(e) => setExName(e.target.value)}
                  className="col-span-2 bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 text-xs"
                />
                <input
                  type="number"
                  placeholder="kg"
                  value={exWeight}
                  onChange={(e) => setExWeight(e.target.value)}
                  className="bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 text-xs tabular-nums"
                />
                <input
                  type="text"
                  placeholder="4x8"
                  value={`${exSets}x${exReps}`}
                  onChange={(e) => {
                    const [s, r] = e.target.value.split('x');
                    setExSets(s || '4');
                    setExReps(r || '8');
                  }}
                  className="bg-black/40 border border-white/10 rounded-xl px-2.5 py-2 text-xs tabular-nums"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Flame className="w-4 h-4" /> Log Workout
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
