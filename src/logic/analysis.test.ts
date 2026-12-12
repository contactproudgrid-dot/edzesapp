import { describe, expect, it } from 'vitest';
import programJson from '../../program.json';
import type { DayLog, Program } from '../types';
import { exerciseTrends, scoreSession, weekSummary } from './analysis';

const program = programJson as unknown as Program;
const day = (date: string, sets: DayLog['sets'], rpe: Record<string, number> = {}): DayLog => ({
  date, sets, checks: {}, notes: {}, rpe, tests: {},
});

describe('elemzés', () => {
  it('tartásidő: a legjobb sorozat számít', () => {
    expect(scoreSession('2026-12-14', [{ done: true, sec: 6 }, { done: true, sec: 7 }], 'sec')?.best).toBe(7);
  });

  it('súlyos gyakorlat: legnehezebb sorozat és volumen', () => {
    const s = scoreSession('2026-12-17', [{ done: true, kg: 32.5, reps: 5 }, { done: true, kg: 32.5, reps: 4 }], 'kgreps');
    expect(s?.best).toBe(32.5);
    expect(s?.bestReps).toBe(5);
    expect(s?.total).toBe(292.5);
  });

  it('fejlődés: első és utolsó alkalom, rekord', () => {
    const days = {
      '2026-12-14': day('2026-12-14', { 'band-full-planche': [{ done: true, sec: 5 }, { done: true, sec: 6 }] }),
      '2026-12-21': day('2026-12-21', { 'band-full-planche': [{ done: true, sec: 8 }] }),
      '2026-12-28': day('2026-12-28', { 'band-full-planche': [{ done: true, sec: 7 }] }),
    };
    const t = exerciseTrends(program, days).find((x) => x.id === 'band-full-planche')!;
    expect(t.sessions).toHaveLength(3);
    expect(t.first.best).toBe(6);
    expect(t.last.best).toBe(7);
    expect(t.record.best).toBe(8);
    expect(t.change).toBe(1);
  });

  it('kipipált, de érték nélküli sorozat is számít alkalomnak', () => {
    const days = { '2026-12-14': day('2026-12-14', { 'one-leg-planche': [{ done: true }] }) };
    expect(exerciseTrends(program, days).find((x) => x.id === 'one-leg-planche')?.sessions).toHaveLength(1);
  });

  it('heti összesítés', () => {
    const days = {
      '2026-12-14': day('2026-12-14', { a: [{ done: true }, { done: true }, { done: false }] }, { planche: 8 }),
      '2026-12-16': day('2026-12-16', { b: [{ done: true }] }, { 'leg-strength': 6 }),
    };
    expect(weekSummary(days, '2026-12-18')).toEqual({ doneSets: 3, trainingDays: 2, avgRpe: 7 });
  });
});
