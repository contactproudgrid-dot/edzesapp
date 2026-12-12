import type { BodyEntry, DayLog, SetEntry, Unit } from '../types';
import { addDays, weekStart } from './calendar';

const fmt = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');

/** Egy sorozat rövid szövegként: "7", "30 kg × 5", "42 perc · 7,5 km" */
export function setText(e: SetEntry, unit: Unit | undefined): string {
  if (unit === 'kgreps') {
    if (e.kg !== undefined && e.reps !== undefined) return `${fmt(e.kg)}×${e.reps}`;
    if (e.reps !== undefined) return String(e.reps);
  }
  if (unit === 'sec' && e.sec !== undefined) return String(e.sec);
  if (unit === 'reps' && e.reps !== undefined) return String(e.reps);
  if (unit === 'run') {
    const p = [e.min !== undefined ? `${fmt(e.min)} p` : '', e.km !== undefined ? `${fmt(e.km)} km` : ''].filter(Boolean);
    if (p.length) return p.join(' · ');
  }
  return e.done ? '✓' : '';
}

export function hasValue(e: SetEntry) {
  return e.kg !== undefined || e.reps !== undefined || e.sec !== undefined || e.min !== undefined || e.km !== undefined;
}

/** A legutóbbi (a megadott nap előtti) eredmény egy gyakorlatnál */
export function lastResult(
  days: Record<string, DayLog>,
  exId: string,
  before: string,
): { date: string; sets: SetEntry[] } | null {
  const keys = Object.keys(days)
    .filter((k) => k < before)
    .sort()
    .reverse();
  for (const k of keys) {
    const s = days[k].sets?.[exId];
    if (s && s.some((x) => x.done || hasValue(x))) return { date: k, sets: s.filter((x) => x.done || hasValue(x)) };
  }
  return null;
}

export interface WeekAvg {
  week: string; // hétfő dátuma
  avg: number;
  count: number;
  waist?: number;
}

export function weeklyAverages(body: Record<string, BodyEntry>): WeekAvg[] {
  const map = new Map<string, { sum: number; n: number; waist?: number }>();
  for (const e of Object.values(body)) {
    const w = weekStart(e.date);
    const m = map.get(w) ?? { sum: 0, n: 0 };
    if (e.weight !== undefined) {
      m.sum += e.weight;
      m.n += 1;
    }
    if (e.waist !== undefined) m.waist = e.waist;
    map.set(w, m);
  }
  return [...map.entries()]
    .filter(([, m]) => m.n > 0 || m.waist !== undefined)
    .map(([week, m]) => ({ week, avg: m.n ? m.sum / m.n : NaN, count: m.n, waist: m.waist }))
    .sort((a, b) => a.week.localeCompare(b.week));
}

export function prevWeek(key: string) {
  return addDays(weekStart(key), -7);
}

export { fmt };
