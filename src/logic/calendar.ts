import type { Block, Exercise, Phase, Program, TestItem, Workout } from '../types';

const DAY = 86_400_000;

/** "2026-12-14" → nap-sorszám (UTC, így az óraátállítás nem zavar) */
export function dayNumber(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY);
}

export function keyFromDayNumber(n: number): string {
  const d = new Date(n * DAY);
  return d.toISOString().slice(0, 10);
}

/** A telefon helyi ideje szerinti mai dátum */
export function todayKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(key: string, n: number): string {
  return keyFromDayNumber(dayNumber(key) + n);
}

/** 1 = hétfő … 7 = vasárnap */
export function weekday(key: string): number {
  const wd = new Date(dayNumber(key) * DAY).getUTCDay();
  return wd === 0 ? 7 : wd;
}

export const WEEKDAYS = ['', 'Hétfő', 'Kedd', 'Szerda', 'Csütörtök', 'Péntek', 'Szombat', 'Vasárnap'];
const MONTHS = ['jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.', 'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.'];

export function formatDate(key: string, withYear = false): string {
  const [y, m, d] = key.split('-').map(Number);
  return `${WEEKDAYS[weekday(key)]}, ${withYear ? y + '. ' : ''}${MONTHS[m - 1]} ${d}.`;
}

export function formatShort(key: string): string {
  const [, m, d] = key.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}.`;
}

export interface PhaseInfo {
  phase: Phase;
  week: number;
  weeks: number;
  daysLeft: number;
}

export interface DayInfo {
  date: string;
  status: 'before' | 'during' | 'after';
  daysUntilStart: number;
  week: number; // a program hete (1…), a program előtt/után 0
  totalWeeks: number;
  weekType: number; // 1–4
  weekTypeName: string;
  weekday: number;
  phase?: PhaseInfo;
  isFinalDay: boolean;
  programProgress: number; // 0–1
}

export function dayInfo(program: Program, date: string): DayInfo {
  const start = dayNumber(program.meta.start);
  const end = dayNumber(program.meta.end);
  const n = dayNumber(date);
  const idx = n - start;
  const totalWeeks = Math.ceil((end - start + 1) / 7);
  const status = n < start ? 'before' : n > end ? 'after' : 'during';
  const week = status === 'during' ? Math.floor(idx / 7) + 1 : 0;
  const types = program.cycle.weekTypes;
  const weekType = week > 0 ? ((week - 1) % types.length) + 1 : 0;

  let phase: PhaseInfo | undefined;
  for (const p of program.phases) {
    const ps = dayNumber(p.from);
    const pe = dayNumber(p.to);
    if (n >= ps && n <= pe) {
      phase = {
        phase: p,
        week: Math.floor((n - ps) / 7) + 1,
        weeks: Math.ceil((pe - ps + 1) / 7),
        daysLeft: pe - n,
      };
    }
  }

  return {
    date,
    status,
    daysUntilStart: Math.max(0, start - n),
    week,
    totalWeeks,
    weekType,
    weekTypeName: weekType ? types[weekType - 1] : '',
    weekday: weekday(date),
    phase,
    isFinalDay: !!program.finalDay && program.finalDay.date === date,
    programProgress: Math.min(1, Math.max(0, (n - start) / (end - start))),
  };
}

export interface ResolvedExercise extends Exercise {
  deloaded?: boolean;
}

/** Egy gyakorlat aznapi értékei: felülírások + automatikus könnyítés */
export function resolveExercise(
  ex: Exercise,
  block: Block,
  week: number,
  weekType: number,
  deloadWeekType: number,
  factor: number,
): ResolvedExercise | null {
  if (ex.fromWeek && week < ex.fromWeek) return null;
  if (ex.untilWeek && week > ex.untilWeek) return null;
  const out: ResolvedExercise = { ...ex };
  delete out.overrides;
  const byType = (ex.overrides ?? []).filter((o) => o.weekType === weekType);
  const byWeek = (ex.overrides ?? []).filter((o) => o.weeks?.includes(week));
  for (const o of [...byType, ...byWeek]) {
    const { weeks: _w, weekType: _t, ...vals } = o;
    Object.assign(out, vals);
    if (o.sets !== undefined && o.setsLabel === undefined) delete out.setsLabel;
  }
  const isPlain = block.kind !== 'warmup' && block.kind !== 'cooldown';
  if (
    weekType === deloadWeekType &&
    byType.length === 0 &&
    isPlain &&
    !ex.noDeload &&
    typeof out.sets === 'number'
  ) {
    out.sets = Math.max(1, Math.round(out.sets * factor));
    delete out.setsLabel;
    out.deloaded = true;
  }
  return out;
}

export interface ResolvedBlock extends Omit<Block, 'items'> {
  items: ResolvedExercise[];
}
export interface ResolvedWorkout extends Omit<Workout, 'blocks'> {
  id: string;
  blocks: ResolvedBlock[];
  phaseNote?: string;
}

export interface DayPlan {
  info: DayInfo;
  workouts: ResolvedWorkout[];
  tests: TestItem[];
  isRestDay: boolean;
}

export function dayPlan(program: Program, date: string): DayPlan {
  const info = dayInfo(program, date);
  const deloadType = program.cycle.weekTypes.length;
  // A program előtt/után is mutatjuk az alap (1. hét) értékeket előnézetnek
  const week = info.week || 1;
  const weekType = info.weekType || 1;
  const ids = info.isFinalDay ? [] : program.schedule[String(info.weekday)] ?? [];
  const workouts: ResolvedWorkout[] = ids
    .filter((id) => program.workouts[id])
    .map((id) => {
      const w = program.workouts[id];
      return {
        ...w,
        id,
        phaseNote: info.phase ? w.phaseNotes?.[info.phase.phase.id] : undefined,
        blocks: w.blocks
          .map((b) => ({
            ...b,
            items: b.items
              .map((ex) => resolveExercise(ex, b, week, weekType, deloadType, program.cycle.deloadFactor))
              .filter((x): x is ResolvedExercise => x !== null),
          }))
          .filter((b) => b.items.length > 0),
      };
    });

  let tests: TestItem[] = [];
  if (program.tests && info.status === 'during') {
    if (info.isFinalDay) tests = program.tests.items;
    else if (info.weekType === deloadType)
      tests = program.tests.items.filter((t) => t.weekday === info.weekday);
  }

  return { info, workouts, tests, isRestDay: workouts.length === 0 && tests.length === 0 };
}

export function weekStart(key: string): string {
  return addDays(key, 1 - weekday(key));
}
