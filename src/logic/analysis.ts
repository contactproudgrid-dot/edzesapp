import type { DayLog, Program, SetEntry, Unit } from '../types';
import { addDays, weekStart } from './calendar';
import { hasValue } from './stats';

export interface Session {
  date: string;
  sets: SetEntry[];
  best: number; // a nap legjobb értéke (mp, ismétlés, kg vagy km)
  bestReps?: number; // kg-os gyakorlatnál az ismétlés a legnehezebb sorozatban
  total: number; // összesen: mp, ismétlés, kg×ism (volumen), perc
}

export interface ExerciseTrend {
  id: string;
  name: string;
  unit: Unit | undefined;
  sessions: Session[];
  first: Session;
  last: Session;
  record: Session;
  change: number; // last.best − first.best
  changePct: number | null;
}

/** Egy naplózott nap értékelése a mértékegység szerint */
export function scoreSession(date: string, raw: SetEntry[], unit: Unit | undefined): Session | null {
  const sets = raw.filter((s) => s && (s.done || hasValue(s)));
  if (sets.length === 0) return null;
  let best = 0;
  let bestReps: number | undefined;
  let total = 0;
  for (const s of sets) {
    switch (unit) {
      case 'sec':
        best = Math.max(best, s.sec ?? 0);
        total += s.sec ?? 0;
        break;
      case 'reps':
        best = Math.max(best, s.reps ?? 0);
        total += s.reps ?? 0;
        break;
      case 'kgreps': {
        const kg = s.kg ?? 0;
        if (kg > best || (kg === best && (s.reps ?? 0) > (bestReps ?? 0))) {
          best = kg;
          bestReps = s.reps;
        }
        total += kg * (s.reps ?? 0);
        break;
      }
      case 'run':
        best = Math.max(best, s.km ?? 0);
        total += s.min ?? 0;
        break;
      default:
        best += s.done ? 1 : 0;
        total += s.done ? 1 : 0;
    }
  }
  // kg nélkül beírt ismétlések: az ismétlés legyen a mérce
  if (unit === 'kgreps' && best === 0) {
    best = Math.max(0, ...sets.map((s) => s.reps ?? 0));
    bestReps = undefined;
  }
  return { date, sets, best, bestReps, total };
}

export function exerciseTrends(program: Program, days: Record<string, DayLog>): ExerciseTrend[] {
  const meta = new Map<string, { name: string; unit: Unit | undefined }>();
  for (const w of Object.values(program.workouts))
    for (const b of w.blocks) {
      if (b.kind === 'warmup' || b.kind === 'cooldown') continue;
      for (const e of b.items) if (!meta.has(e.id)) meta.set(e.id, { name: e.name, unit: e.unit });
    }

  const dates = Object.keys(days).sort();
  const out: ExerciseTrend[] = [];
  for (const [id, m] of meta) {
    const sessions = dates
      .map((d) => (days[d].sets?.[id] ? scoreSession(d, days[d].sets[id], m.unit) : null))
      .filter((s): s is Session => s !== null);
    if (!sessions.length) continue;
    const first = sessions[0];
    const last = sessions.at(-1)!;
    const record = sessions.reduce((a, b) => (b.best > a.best || (b.best === a.best && (b.bestReps ?? 0) > (a.bestReps ?? 0)) ? b : a));
    out.push({
      id,
      ...m,
      sessions,
      first,
      last,
      record,
      change: last.best - first.best,
      changePct: first.best > 0 ? ((last.best - first.best) / first.best) * 100 : null,
    });
  }
  return out;
}

export interface WeekSummary {
  doneSets: number;
  trainingDays: number;
  avgRpe: number | null;
}

export function weekSummary(days: Record<string, DayLog>, anyDate: string): WeekSummary {
  const mon = weekStart(anyDate);
  let doneSets = 0;
  let trainingDays = 0;
  const rpes: number[] = [];
  for (let i = 0; i < 7; i++) {
    const d = days[addDays(mon, i)];
    if (!d) continue;
    const n = Object.values(d.sets ?? {}).reduce((a, arr) => a + arr.filter((s) => s?.done).length, 0);
    doneSets += n;
    if (n > 0) trainingDays++;
    rpes.push(...Object.values(d.rpe ?? {}));
  }
  return { doneSets, trainingDays, avgRpe: rpes.length ? rpes.reduce((a, b) => a + b, 0) / rpes.length : null };
}
