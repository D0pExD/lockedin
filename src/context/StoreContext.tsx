import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  AppState,
  GymSession,
  MealEntry,
  ReminderItem,
  WeightEntry,
} from '../types';
import { formatShortDate, getTodayStr, INITIAL_STATE } from '../data/initialData';
import { isCloudConfigured, supabase } from '../lib/supabase';

const STORAGE_KEY = 'lockedin_fy_bca_prod_v1';
const SYNC_ID_KEY = 'lockedin_sync_id_v1';

export type SyncStatus = 'synced' | 'syncing' | 'local' | 'error';

interface ToastState {
  title: string;
  message: string;
  canUndo?: boolean;
}

interface StoreContextValue {
  state: AppState;
  syncStatus: SyncStatus;
  syncId: string;
  setSyncId: (id: string) => void;
  activeToast: ToastState | null;
  dismissToast: () => void;
  undoLastAction: () => void;
  toggleScheduleBlock: (id: string) => void;
  addMeal: (meal: Omit<MealEntry, 'id' | 'date' | 'time'>) => void;
  updateMeal: (id: string, updated: Partial<Omit<MealEntry, 'id' | 'date' | 'time'>>) => void;
  removeMeal: (id: string) => void;
  addWater: (ml: number) => void;
  toggleSupplement: (id: string) => void;
  logWeight: (weightKg: number, note?: string) => void;
  addGymSession: (session: Omit<GymSession, 'id' | 'date'>) => void;
  toggleTopic: (examId: string, unitId: string, topicId: string) => void;
  addTopicToExam: (examId: string, unitId: string, title: string, highRoi: boolean) => void;
  addNoteLink: (examId: string, title: string, url: string) => void;
  removeNoteLink: (examId: string, noteId: string) => void;
  addDoubt: (examId: string, question: string) => void;
  toggleDoubt: (examId: string, doubtId: string) => void;
  removeDoubt: (examId: string, doubtId: string) => void;
  addStudyMinutes: (mins: number) => void;
  toggleReminder: (id: string) => void;
  addReminder: (rem: Omit<ReminderItem, 'id'>) => void;
  deleteReminder: (id: string) => void;
  triggerTestNotification: () => void;
  exportCalendarICS: () => void;
  exportBackupJSON: () => void;
  importBackupJSON: (jsonStr: string) => boolean;
  resetAllData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function rollOverIfNewDay(saved: AppState): AppState {
  const today = getTodayStr();
  if (saved.lastActiveDate === today) return saved;

  const newHistoryEntry = {
    date: formatShortDate(today),
    calories: 0,
    protein: 0,
    studyHours: 0,
    waterMl: 0,
    sleepHours: 0,
    gymDone: false,
  };

  return {
    ...saved,
    lastActiveDate: today,
    waterMlToday: 0,
    studyMinutesToday: 0,
    schedule: saved.schedule.map((b) => ({ ...b, completed: false })),
    supplements: saved.supplements.map((s) => ({ ...s, taken: false })),
    dailyHistory: [...saved.dailyHistory.slice(-13), newHistoryEntry],
  };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return rollOverIfNewDay(JSON.parse(saved) as AppState);
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_STATE;
  });

  const [syncId, setSyncIdState] = useState<string>(() => {
    return localStorage.getItem(SYNC_ID_KEY) || 'fy-bca-main';
  });
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    isCloudConfigured ? 'syncing' : 'local'
  );
  const [activeToast, setActiveToast] = useState<ToastState | null>(null);
  const skipNextPushRef = useRef(false);
  const hasLoadedCloudRef = useRef(false);
  const undoSnapshotRef = useRef<AppState | null>(null);

  const setSyncId = (id: string) => {
    const clean = id.trim() || 'fy-bca-main';
    localStorage.setItem(SYNC_ID_KEY, clean);
    hasLoadedCloudRef.current = false;
    setSyncIdState(clean);
  };

  // Persist locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Initial Cloud Pull + Realtime Subscription
  useEffect(() => {
    const client = supabase;
    if (!client) {
      setSyncStatus('local');
      return;
    }

    let cancelled = false;

    const pull = async () => {
      setSyncStatus('syncing');
      const { data, error } = await client
        .from('lockedin_sync')
        .select('data')
        .eq('id', syncId)
        .maybeSingle();

      if (cancelled) return;
      if (error) {
        setSyncStatus('error');
        return;
      }

      if (data?.data) {
        skipNextPushRef.current = true;
        setState(rollOverIfNewDay(data.data as AppState));
      } else {
        // Seed cloud with current state if row doesn't exist yet
        await client
          .from('lockedin_sync')
          .upsert({ id: syncId, data: state, updated_at: new Date().toISOString() });
      }
      hasLoadedCloudRef.current = true;
      setSyncStatus('synced');
    };

    pull();

    const channel = client
      .channel(`lockedin-${syncId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'lockedin_sync', filter: `id=eq.${syncId}` },
        (payload) => {
          const remote = (payload.new as { data?: AppState } | null)?.data;
          if (remote) {
            skipNextPushRef.current = true;
            setState(rollOverIfNewDay(remote));
            setSyncStatus('synced');
          }
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      client.removeChannel(channel);
    };
  }, [syncId]);

  // Debounced Cloud Push on local state changes
  useEffect(() => {
    if (!supabase || !hasLoadedCloudRef.current) return;
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false;
      return;
    }

    setSyncStatus('syncing');
    const timer = setTimeout(async () => {
      const { error } = await supabase!
        .from('lockedin_sync')
        .upsert({ id: syncId, data: state, updated_at: new Date().toISOString() });
      setSyncStatus(error ? 'error' : 'synced');
    }, 400);

    return () => clearTimeout(timer);
  }, [state, syncId]);

  // Check reminders every 15 seconds while app is open
  useEffect(() => {
    const firedSet = new Set<string>();
    const interval = setInterval(() => {
      const today = getTodayStr();
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      state.reminders.forEach((r) => {
        const key = `${today}-${r.id}-${hhmm}`;
        if (r.enabled && r.time === hhmm && !firedSet.has(key)) {
          firedSet.add(key);
          setActiveToast({ title: r.title, message: r.message });
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(r.title, { body: r.message });
          }
        }
      });
    }, 15000);
    return () => clearInterval(interval);
  }, [state.reminders]);

  const showToast = (title: string, message: string, canUndo = false) => {
    setActiveToast({ title, message, canUndo });
    setTimeout(() => {
      setActiveToast((prev) => (prev?.title === title ? null : prev));
    }, 5000);
  };

  const saveUndoSnapshot = (current: AppState) => {
    undoSnapshotRef.current = current;
  };

  const undoLastAction = () => {
    if (!undoSnapshotRef.current) return;
    const prevSnap = undoSnapshotRef.current;
    undoSnapshotRef.current = null;
    setState(prevSnap);
    setActiveToast(null);
  };

  const toggleScheduleBlock = (id: string) => {
    setState((prev) => {
      saveUndoSnapshot(prev);
      return {
        ...prev,
        schedule: prev.schedule.map((b) => (b.id === id ? { ...b, completed: !b.completed } : b)),
      };
    });
    showToast('Schedule Updated', 'Block status toggled', true);
  };

  const addMeal = (meal: Omit<MealEntry, 'id' | 'date' | 'time'>) => {
    const today = getTodayStr();
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const entry: MealEntry = {
      ...meal,
      id: `m-${Date.now()}`,
      date: today,
      time,
    };
    setState((prev) => {
      saveUndoSnapshot(prev);
      const updatedMeals = [entry, ...prev.meals];
      const todayMeals = updatedMeals.filter((m) => m.date === today);
      const totalCal = todayMeals.reduce((acc, m) => acc + m.calories, 0);
      const totalProt = todayMeals.reduce((acc, m) => acc + m.protein, 0);
      const updatedHistory = prev.dailyHistory.map((d, idx) =>
        idx === prev.dailyHistory.length - 1 ? { ...d, calories: totalCal, protein: totalProt } : d
      );
      return { ...prev, meals: updatedMeals, dailyHistory: updatedHistory };
    });
    showToast('Meal Logged', `${meal.name} (+${meal.protein}g protein)`, true);
  };

  const updateMeal = (id: string, updated: Partial<Omit<MealEntry, 'id' | 'date' | 'time'>>) => {
    const today = getTodayStr();
    setState((prev) => {
      saveUndoSnapshot(prev);
      const updatedMeals = prev.meals.map((m) => (m.id === id ? { ...m, ...updated } : m));
      const todayMeals = updatedMeals.filter((m) => m.date === today);
      const totalCal = todayMeals.reduce((acc, m) => acc + m.calories, 0);
      const totalProt = todayMeals.reduce((acc, m) => acc + m.protein, 0);
      const updatedHistory = prev.dailyHistory.map((d, idx) =>
        idx === prev.dailyHistory.length - 1 ? { ...d, calories: totalCal, protein: totalProt } : d
      );
      return { ...prev, meals: updatedMeals, dailyHistory: updatedHistory };
    });
    showToast('Meal Updated', 'Macros recalculated', true);
  };

  const removeMeal = (id: string) => {
    const today = getTodayStr();
    setState((prev) => {
      saveUndoSnapshot(prev);
      const updatedMeals = prev.meals.filter((m) => m.id !== id);
      const todayMeals = updatedMeals.filter((m) => m.date === today);
      const totalCal = todayMeals.reduce((acc, m) => acc + m.calories, 0);
      const totalProt = todayMeals.reduce((acc, m) => acc + m.protein, 0);
      const updatedHistory = prev.dailyHistory.map((d, idx) =>
        idx === prev.dailyHistory.length - 1 ? { ...d, calories: totalCal, protein: totalProt } : d
      );
      return { ...prev, meals: updatedMeals, dailyHistory: updatedHistory };
    });
    showToast('Meal Removed', 'Tap Undo to restore', true);
  };

  const addWater = (ml: number) => {
    setState((prev) => {
      saveUndoSnapshot(prev);
      const next = Math.max(0, prev.waterMlToday + ml);
      const updatedHistory = prev.dailyHistory.map((d, idx) =>
        idx === prev.dailyHistory.length - 1 ? { ...d, waterMl: next } : d
      );
      return { ...prev, waterMlToday: next, dailyHistory: updatedHistory };
    });
    if (ml > 0) showToast('Hydration Updated', `+${ml} ml logged`, true);
  };

  const toggleSupplement = (id: string) => {
    setState((prev) => ({
      ...prev,
      supplements: prev.supplements.map((s) => (s.id === id ? { ...s, taken: !s.taken } : s)),
    }));
  };

  const logWeight = (weightKg: number, note?: string) => {
    const today = getTodayStr();
    const entry: WeightEntry = { date: today, weightKg, note };
    setState((prev) => {
      const filtered = prev.weightLogs.filter((w) => w.date !== today);
      return {
        ...prev,
        weightLogs: [...filtered, entry].sort((a, b) => a.date.localeCompare(b.date)),
      };
    });
    showToast('Weight Logged', `${weightKg.toFixed(1)} kg recorded for today`);
  };

  const addGymSession = (session: Omit<GymSession, 'id' | 'date'>) => {
    const today = getTodayStr();
    const entry: GymSession = { ...session, id: `g-${Date.now()}`, date: today };
    setState((prev) => {
      const updatedHistory = prev.dailyHistory.map((d, idx) =>
        idx === prev.dailyHistory.length - 1 ? { ...d, gymDone: true } : d
      );
      return {
        ...prev,
        gymSessions: [entry, ...prev.gymSessions],
        dailyHistory: updatedHistory,
      };
    });
    showToast('Workout Logged', `${session.split} (${session.durationMin}m)`);
  };

  const toggleTopic = (examId: string, unitId: string, topicId: string) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((ex) =>
        ex.id !== examId
          ? ex
          : {
            ...ex,
            units: ex.units.map((u) =>
              u.id !== unitId
                ? u
                : {
                  ...u,
                  topics: u.topics.map((t) => (t.id === topicId ? { ...t, done: !t.done } : t)),
                }
            ),
          }
      ),
    }));
  };

  const addTopicToExam = (examId: string, unitId: string, title: string, highRoi: boolean) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((ex) =>
        ex.id !== examId
          ? ex
          : {
            ...ex,
            units: ex.units.map((u) =>
              u.id !== unitId
                ? u
                : {
                  ...u,
                  topics: [
                    ...u.topics,
                    { id: `t-${Date.now()}`, title, highRoi, done: false },
                  ],
                }
            ),
          }
      ),
    }));
    showToast('Topic Added', title);
  };

  const addNoteLink = (examId: string, title: string, url: string) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((ex) =>
        ex.id !== examId
          ? ex
          : { ...ex, notes: [...(ex.notes ?? []), { id: `n-${Date.now()}`, title, url }] }
      ),
    }));
    showToast('Note Link Saved', title);
  };

  const removeNoteLink = (examId: string, noteId: string) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((ex) =>
        ex.id !== examId ? ex : { ...ex, notes: (ex.notes ?? []).filter((n) => n.id !== noteId) }
      ),
    }));
  };

  const addDoubt = (examId: string, question: string) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((ex) =>
        ex.id !== examId
          ? ex
          : {
              ...ex,
              doubts: [...(ex.doubts ?? []), { id: `d-${Date.now()}`, question, resolved: false }],
            }
      ),
    }));
    showToast('Doubt Logged', question);
  };

  const toggleDoubt = (examId: string, doubtId: string) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((ex) =>
        ex.id !== examId
          ? ex
          : {
              ...ex,
              doubts: (ex.doubts ?? []).map((d) =>
                d.id === doubtId ? { ...d, resolved: !d.resolved } : d
              ),
            }
      ),
    }));
  };

  const removeDoubt = (examId: string, doubtId: string) => {
    setState((prev) => ({
      ...prev,
      exams: prev.exams.map((ex) =>
        ex.id !== examId
          ? ex
          : { ...ex, doubts: (ex.doubts ?? []).filter((d) => d.id !== doubtId) }
      ),
    }));
  };

  const addStudyMinutes = (mins: number) => {
    setState((prev) => {
      const nextMins = Math.max(0, prev.studyMinutesToday + mins);
      const updatedHistory = prev.dailyHistory.map((d, idx) =>
        idx === prev.dailyHistory.length - 1
          ? { ...d, studyHours: Number((nextMins / 60).toFixed(1)) }
          : d
      );
      return { ...prev, studyMinutesToday: nextMins, dailyHistory: updatedHistory };
    });
    showToast('Study Logged', `+${mins} min added to today’s sprint`);
  };

  const toggleReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    }));
  };

  const addReminder = (rem: Omit<ReminderItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      reminders: [...prev.reminders, { ...rem, id: `r-${Date.now()}` }],
    }));
    showToast('Reminder Set', `${rem.time} — ${rem.title}`);
  };

  const deleteReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  };

  const triggerTestNotification = () => {
    if ('Notification' in window) {
      if (Notification.permission === 'default') {
        Notification.requestPermission().then((perm) => {
          if (perm === 'granted') {
            new Notification('LOCKED IN Alerts Active', {
              body: 'In-app & desktop notifications enabled. For iPhone lock-screen alerts, use Export to Apple Calendar (.ics).',
            });
          }
        });
      } else if (Notification.permission === 'granted') {
        new Notification('LOCKED IN Test Alert', {
          body: 'Stay locked in! Hostel In-Time: 11:30 PM.',
        });
      }
    }
    showToast('Alerts Checked', 'For iPhone lock-screen alarms, tap "Sync to iPhone Calendar".');
  };

  const exportCalendarICS = () => {
    const lines: string[] = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//LOCKED IN//FY BCA//EN',
      'CALSCALE:GREGORIAN',
      'X-WR-CALNAME:LOCKED IN — FY BCA & Cut',
    ];

    const todayCompact = getTodayStr().replace(/-/g, '');

    // Add daily recurring reminders through Dec 23
    state.reminders
      .filter((r) => r.enabled)
      .forEach((r) => {
        const [hh, mm] = r.time.split(':');
        const start = `${todayCompact}T${hh}${mm}00`;
        const endDate = new Date(`2026-12-08T${hh}:${mm}:00`);
        endDate.setMinutes(endDate.getMinutes() + 15);
        const endHH = String(endDate.getHours()).padStart(2, '0');
        const endMM = String(endDate.getMinutes()).padStart(2, '0');
        const end = `${todayCompact}T${endHH}${endMM}00`;

        lines.push(
          'BEGIN:VEVENT',
          `UID:lockedin-rem-${r.id}@lockedin.app`,
          `DTSTART;TZID=Asia/Kolkata:${start}`,
          `DTEND;TZID=Asia/Kolkata:${end}`,
          `RRULE:FREQ=DAILY;UNTIL=20261224T000000Z`,
          `SUMMARY:${r.title}`,
          `DESCRIPTION:${r.message}`,
          'BEGIN:VALARM',
          'TRIGGER:-PT0M',
          'ACTION:DISPLAY',
          `DESCRIPTION:${r.title}`,
          'END:VALARM',
          'END:VEVENT'
        );
      });

    // Add all 4 MIT-WPU exams with 60-min report-time alarm (9:30 AM)
    state.exams.forEach((ex) => {
      const d = new Date(ex.date);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const start = `${y}${m}${day}T103000`;
      const end = `${y}${m}${day}T120000`;

      lines.push(
        'BEGIN:VEVENT',
        `UID:lockedin-exam-${ex.id}@lockedin.app`,
        `DTSTART;TZID=Asia/Kolkata:${start}`,
        `DTEND;TZID=Asia/Kolkata:${end}`,
        `SUMMARY:EXAM: ${ex.name} (${ex.code})`,
        'LOCATION:MIT-WPU Pune (Report by 9:30 AM)',
        'DESCRIPTION:Report to Examination Venue 1 hour before (9:30 AM).',
        'BEGIN:VALARM',
        'TRIGGER:-PT60M',
        'ACTION:DISPLAY',
        `DESCRIPTION:Report to Exam Venue (9:30 AM): ${ex.name}`,
        'END:VALARM',
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lockedin-iphone-reminders.ics';
    a.click();
    URL.revokeObjectURL(url);
    showToast('iPhone Calendar Exported', 'Open the .ics file on iPhone to add native lock-screen alarms!');
  };

  const exportBackupJSON = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lockedin-backup-${getTodayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup Downloaded', 'JSON backup saved.');
  };

  const importBackupJSON = (jsonStr: string) => {
    try {
      const parsed = JSON.parse(jsonStr) as AppState;
      if (!parsed.exams || !parsed.schedule) return false;
      setState(rollOverIfNewDay(parsed));
      showToast('Backup Restored', 'Your data has been imported.');
      return true;
    } catch {
      return false;
    }
  };

  const resetAllData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
    showToast('Reset Complete', 'Clean production baseline restored.');
  };

  return (
    <StoreContext.Provider
      value={{
        state,
        syncStatus,
        syncId,
        setSyncId,
        activeToast,
        dismissToast: () => setActiveToast(null),
        undoLastAction,
        toggleScheduleBlock,
        addMeal,
        updateMeal,
        removeMeal,
        addWater,
        toggleSupplement,
        logWeight,
        addGymSession,
        toggleTopic,
        addTopicToExam,
        addNoteLink,
        removeNoteLink,
        addDoubt,
        toggleDoubt,
        removeDoubt,
        addStudyMinutes,
        toggleReminder,
        addReminder,
        deleteReminder,
        triggerTestNotification,
        exportCalendarICS,
        exportBackupJSON,
        importBackupJSON,
        resetAllData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
