export type TabId = 'overview' | 'schedule' | 'fitness' | 'exams';

export interface ScheduleBlock {
  id: string;
  startTime: string; // "07:45"
  endTime: string;   // "08:15"
  title: string;
  subtitle: string;
  category: 'study' | 'meal' | 'gym' | 'routine' | 'sleep';
  completed: boolean;
}

export interface MealEntry {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  time: string;
  date: string; // YYYY-MM-DD
}

export interface MealPreset {
  id: string;
  name: string;
  tag: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface WeightEntry {
  date: string; // YYYY-MM-DD
  weightKg: number;
  note?: string;
}

export interface DailyMetric {
  date: string; // YYYY-MM-DD
  calories: number;
  protein: number;
  studyHours: number;
  waterMl: number;
  sleepHours: number;
  gymDone: boolean;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weightKg: number;
}

export interface GymSession {
  id: string;
  date: string;
  split: string;
  durationMin: number;
  inclineWalkMin: number;
  exercises: WorkoutExercise[];
}

export interface SyllabusTopic {
  id: string;
  title: string;
  highRoi: boolean;
  done: boolean;
}

export interface SyllabusUnit {
  id: string;
  unitName: string;
  topics: SyllabusTopic[];
}

export interface StudyNoteLink {
  id: string;
  title: string;
  url: string;
}

export interface DoubtItem {
  id: string;
  question: string;
  resolved: boolean;
}

export interface ExamSubject {
  id: string;
  code: string;
  name: string;
  date: string; // ISO e.g. "2026-12-17T10:30:00+05:30"
  color: string;
  units: SyllabusUnit[];
  notes?: StudyNoteLink[];
  doubts?: DoubtItem[];
}

export interface ReminderItem {
  id: string;
  time: string; // "HH:MM"
  title: string;
  message: string;
  enabled: boolean;
  category: 'study' | 'fitness' | 'hostel' | 'supplement';
}

export interface SupplementItem {
  id: string;
  name: string;
  dose: string;
  timing: string;
  taken: boolean;
}

export interface AppState {
  lastActiveDate: string;
  targets: {
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    waterMl: number;
    studyHours: number;
    targetWeightDec23: number;
    targetWeightChina: number;
  };
  schedule: ScheduleBlock[];
  meals: MealEntry[];
  waterMlToday: number;
  supplements: SupplementItem[];
  weightLogs: WeightEntry[];
  dailyHistory: DailyMetric[];
  gymSessions: GymSession[];
  exams: ExamSubject[];
  reminders: ReminderItem[];
  studyMinutesToday: number;
}
