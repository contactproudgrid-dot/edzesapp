import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import defaultProgramJson from '../../program.json';
import type { BodyEntry, DayLog, Program } from '../types';
import { askPersistence, clearAll, getAll, put } from './db';

export const defaultProgram = defaultProgramJson as unknown as Program;

export function emptyDay(date: string): DayLog {
  return { date, sets: {}, checks: {}, notes: {}, rpe: {}, tests: {} };
}

/** Ellenőrzi, hogy a betöltött program.json használható-e. Hibánál magyar üzenetet dob. */
export function validateProgram(p: unknown): Program {
  const x = p as Program;
  const fail = (m: string) => {
    throw new Error(m);
  };
  if (!x || typeof x !== 'object') fail('Ez nem egy program.json.');
  const re = /^\d{4}-\d{2}-\d{2}$/;
  if (!re.test(x.meta?.start ?? '') || !re.test(x.meta?.end ?? '')) fail('Hiányzik a kezdő vagy záró dátum (meta.start, meta.end).');
  if (!Array.isArray(x.cycle?.weekTypes) || x.cycle.weekTypes.length === 0) fail('Hiányzik a hét-típusok listája (cycle.weekTypes).');
  if (typeof x.cycle.deloadFactor !== 'number') x.cycle.deloadFactor = 0.65;
  if (!Array.isArray(x.phases)) fail('Hiányoznak a szakaszok (phases).');
  if (!x.schedule || !x.workouts) fail('Hiányzik a heti beosztás vagy az edzések (schedule, workouts).');
  for (const [day, ids] of Object.entries(x.schedule))
    for (const id of ids) if (!x.workouts[id]) fail(`A(z) ${day}. napra beírt „${id}” edzés nem létezik.`);
  for (const [id, w] of Object.entries(x.workouts)) {
    if (!Array.isArray(w.blocks)) fail(`A(z) „${id}” edzésnek nincsenek blokkjai.`);
    for (const b of w.blocks) for (const e of b.items ?? []) if (!e.id || !e.name) fail(`Egy gyakorlatnak hiányzik az id-je vagy a neve („${id}” edzés).`);
  }
  return x;
}

interface Store {
  ready: boolean;
  program: Program;
  days: Record<string, DayLog>;
  body: Record<string, BodyEntry>;
  updateDay: (date: string, fn: (d: DayLog) => void) => void;
  updateBody: (date: string, patch: Partial<BodyEntry>) => void;
  setProgram: (p: Program | null) => Promise<void>;
  exportData: () => string;
  importData: (json: string) => Promise<void>;
  wipe: () => Promise<void>;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [program, setProgramState] = useState<Program>(defaultProgram);
  const [days, setDays] = useState<Record<string, DayLog>>({});
  const [body, setBody] = useState<Record<string, BodyEntry>>({});

  useEffect(() => {
    askPersistence();
    (async () => {
      try {
        const [d, b, m] = await Promise.all([getAll<DayLog>('days'), getAll<BodyEntry>('body'), getAll<unknown>('meta')]);
        setDays(d);
        setBody(b);
        if (m.program) setProgramState(m.program as Program);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const updateDay = useCallback((date: string, fn: (d: DayLog) => void) => {
    setDays((prev) => {
      const next = structuredClone(prev[date] ?? emptyDay(date));
      fn(next);
      put('days', date, next);
      return { ...prev, [date]: next };
    });
  }, []);

  const updateBody = useCallback((date: string, patch: Partial<BodyEntry>) => {
    setBody((prev) => {
      const next: BodyEntry = { ...(prev[date] ?? { date }), ...patch, date };
      for (const k of Object.keys(next) as (keyof BodyEntry)[]) if (next[k] === undefined) delete next[k];
      put('body', date, next);
      return { ...prev, [date]: next };
    });
  }, []);

  const setProgram = useCallback(async (p: Program | null) => {
    await put('meta', 'program', p ?? undefined);
    setProgramState(p ?? defaultProgram);
  }, []);

  const exportData = useCallback(
    () =>
      JSON.stringify(
        { app: 'edzesapp', exportedAt: new Date().toISOString(), program, days, body },
        null,
        1,
      ),
    [program, days, body],
  );

  const importData = useCallback(async (json: string) => {
    const data = JSON.parse(json);
    if (data?.app !== 'edzesapp') throw new Error('Ez nem az edzésapp mentése.');
    const prog = data.program ? validateProgram(data.program) : null;
    await clearAll();
    for (const [k, v] of Object.entries(data.days ?? {})) await put('days', k, v);
    for (const [k, v] of Object.entries(data.body ?? {})) await put('body', k, v);
    if (prog) await put('meta', 'program', prog);
    setDays(data.days ?? {});
    setBody(data.body ?? {});
    setProgramState(prog ?? defaultProgram);
  }, []);

  const wipe = useCallback(async () => {
    await clearAll();
    setDays({});
    setBody({});
    setProgramState(defaultProgram);
  }, []);

  const value = useMemo(
    () => ({ ready, program, days, body, updateDay, updateBody, setProgram, exportData, importData, wipe }),
    [ready, program, days, body, updateDay, updateBody, setProgram, exportData, importData, wipe],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider hiányzik');
  return s;
}
