export type Unit = 'reps' | 'sec' | 'kgreps' | 'run' | 'done';
export type RuleKey = 'static' | 'dynamic' | 'weighted' | 'endurance';

export interface Override {
  weeks?: number[];
  weekType?: number;
  sets?: number;
  setsLabel?: string;
  target?: string;
  rest?: string;
  restSec?: number;
  note?: string;
}

export interface Exercise {
  id: string;
  name: string;
  target?: string;
  sets?: number;
  setsLabel?: string;
  unit?: Unit;
  rest?: string;
  restSec?: number;
  note?: string;
  isNew?: boolean;
  rule?: RuleKey;
  fromWeek?: number;
  untilWeek?: number;
  noDeload?: boolean;
  overrides?: Override[];
}

export interface Block {
  title: string;
  kind?: 'warmup' | 'cooldown' | 'superset';
  note?: string;
  rest?: string;
  restSec?: number;
  items: Exercise[];
}

export interface Workout {
  name: string;
  duration?: string;
  phaseNotes?: Record<string, string>;
  blocks: Block[];
}

export interface Phase {
  id: string;
  name: string;
  from: string;
  to: string;
  calories?: string;
  caloriesNote?: string;
  protein?: string;
  fat?: string;
  weightGoal?: string;
  weeklyChangeMin?: number;
  weeklyChangeMax?: number;
}

export interface TestItem {
  id: string;
  name: string;
  unit: Unit;
  weekday: number;
}

export interface Program {
  version: number;
  meta: { name: string; start: string; end: string };
  cycle: { weekTypes: string[]; deloadFactor: number; deloadNote?: string };
  phases: Phase[];
  rules?: Partial<Record<RuleKey, string>>;
  schedule: Record<string, string[]>;
  restDayText?: string;
  workouts: Record<string, Workout>;
  tests?: { title: string; items: TestItem[] };
  finalDay?: { date: string; title: string; photo?: boolean };
}

/** Egy sorozat naplóbejegyzése */
export interface SetEntry {
  done: boolean;
  kg?: number;
  reps?: number;
  sec?: number;
  min?: number;
  km?: number;
}

export interface DayLog {
  date: string;
  sets: Record<string, SetEntry[]>;
  checks: Record<string, boolean>;
  notes: Record<string, string>;
  rpe: Record<string, number>;
  tests: Record<string, SetEntry>;
  photo?: boolean;
}

export interface BodyEntry {
  date: string;
  weight?: number;
  waist?: number;
  sleep?: number;
  energy?: number;
  soreness?: number;
  mood?: number;
}
