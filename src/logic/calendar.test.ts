import { describe, expect, it } from 'vitest';
import programJson from '../../program.json';
import type { Program } from '../types';
import { dayInfo, dayPlan } from './calendar';

const program = programJson as unknown as Program;

function find(date: string, workoutId: string, exId: string) {
  const plan = dayPlan(program, date);
  const w = plan.workouts.find((x) => x.id === workoutId);
  return w?.blocks.flatMap((b) => b.items).find((e) => e.id === exId);
}

describe('dátum és ciklus', () => {
  it('2026. dec. 14., hétfő: 1. hét, Alap / technika, Tömegelés, planche nap', () => {
    const p = dayPlan(program, '2026-12-14');
    expect(p.info.week).toBe(1);
    expect(p.info.weekTypeName).toBe('Alap / technika');
    expect(p.info.phase?.phase.name).toBe('Tömegelés');
    expect(p.info.phase?.week).toBe(1);
    expect(p.info.phase?.weeks).toBe(8);
    expect(p.workouts.map((w) => w.id)).toEqual(['planche']);
  });

  it('dec. 16., szerda: Nordic 2 × 3–4', () => {
    const n = find('2026-12-16', 'leg-strength', 'nordic');
    expect(n?.sets).toBe(2);
    expect(n?.target).toBe('3–4');
  });

  it('dec. 19., szombat: HSPU-edzés és hosszú futás', () => {
    expect(dayPlan(program, '2026-12-19').workouts.map((w) => w.id)).toEqual(['hspu', 'long-run']);
  });

  it('2027. jan. 7., csütörtök: 4. hét, Könnyített, kevesebb sorozat, teszt blokk', () => {
    const p = dayPlan(program, '2027-01-07');
    expect(p.info.week).toBe(4);
    expect(p.info.weekType).toBe(4);
    expect(p.info.weekTypeName).toBe('Könnyített + teszt');
    const wp = find('2027-01-07', 'weighted', 'weighted-pullup');
    expect(wp?.sets).toBe(3); // 4 × 0,65 = 2,6 → 3
    expect(wp?.deloaded).toBe(true);
    expect(p.tests.map((t) => t.id)).toEqual(['test-weighted-pullup', 'test-weighted-dip']);
  });

  it('a könnyített héten legalább 1 sorozat marad, a bemelegítés nem változik', () => {
    const p = dayPlan(program, '2027-01-04');
    const items = p.workouts[0].blocks.flatMap((b) => b.items);
    expect(items.find((e) => e.id === 'one-leg-planche')?.sets).toBe(1); // 2 × 0,65 = 1,3 → 1
    expect(items.find((e) => e.id === 'wu-wrist-mobility')?.deloaded).toBeUndefined();
    expect(p.tests.map((t) => t.id)).toEqual(['test-planche']);
  });

  it('a Nordic a 4. héten már 3 × 4–6 alapból, könnyítve 2 sorozat', () => {
    const n = find('2027-01-06', 'leg-strength', 'nordic');
    expect(n?.target).toBe('4–6');
    expect(n?.sets).toBe(2);
  });

  it('sprint: 1–2. hét 20 m, 3. héttől 30 m, repülőrajtos 4. héttől', () => {
    expect(find('2026-12-18', 'leg-plyo', 'sprint')?.target).toBe('20 m');
    expect(find('2026-12-18', 'leg-plyo', 'flying-sprint')).toBeUndefined();
    expect(find('2027-01-01', 'leg-plyo', 'sprint')?.target).toBe('30 m');
    expect(find('2027-01-08', 'leg-plyo', 'flying-sprint')).toBeDefined();
  });

  it('2027. febr. 8., hétfő: 9. hét, Alap / technika, Szálkásítás', () => {
    const p = dayPlan(program, '2027-02-08');
    expect(p.info.week).toBe(9);
    expect(p.info.weekTypeName).toBe('Alap / technika');
    expect(p.info.phase?.phase.name).toBe('Szálkásítás');
    expect(p.info.phase?.week).toBe(1);
    expect(p.info.phase?.weeks).toBe(13);
  });

  it('2027. febr. 7. még Tömegelés, a szakasz utolsó napja', () => {
    const i = dayInfo(program, '2027-02-07');
    expect(i.phase?.phase.name).toBe('Tömegelés');
    expect(i.phase?.daysLeft).toBe(0);
  });

  it('2027. máj. 9., vasárnap: 21. hét, utolsó nap, végső teszt', () => {
    const p = dayPlan(program, '2027-05-09');
    expect(p.info.week).toBe(21);
    expect(p.info.totalWeeks).toBe(21);
    expect(p.info.isFinalDay).toBe(true);
    expect(p.info.phase?.daysLeft).toBe(0);
    expect(p.tests).toHaveLength(4);
    expect(p.isRestDay).toBe(false);
  });

  it('a vasárnap pihenőnap', () => {
    expect(dayPlan(program, '2026-12-20').isRestDay).toBe(true);
  });

  it('a program előtt visszaszámlál, utána lezárult', () => {
    const before = dayInfo(program, '2026-12-12');
    expect(before.status).toBe('before');
    expect(before.daysUntilStart).toBe(2);
    expect(dayInfo(program, '2027-05-10').status).toBe('after');
  });

  it('könnyített hetek: 4., 8., 12., 16., 20.', () => {
    const deload: number[] = [];
    for (let w = 1; w <= 21; w++) {
      const d = new Date(Date.UTC(2026, 11, 14 + (w - 1) * 7)).toISOString().slice(0, 10);
      if (dayInfo(program, d).weekType === 4) deload.push(w);
    }
    expect(deload).toEqual([4, 8, 12, 16, 20]);
  });
});
