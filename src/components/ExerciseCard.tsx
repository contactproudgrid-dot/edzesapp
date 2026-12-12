import { useState } from 'react';
import type { ResolvedExercise } from '../logic/calendar';
import { lastResult, setText } from '../logic/stats';
import { useStore } from '../data/store';
import type { RuleKey, SetEntry, Unit } from '../types';
import { useTimer } from './RestTimer';
import { NumField } from './NumField';

export function prescription(ex: { sets?: number; setsLabel?: string; target?: string; unit?: Unit }) {
  const t = ex.target ? ex.target + (ex.unit === 'sec' ? ' mp' : '') : '';
  if (ex.sets === undefined) return t;
  return `${ex.setsLabel ?? ex.sets} × ${t}`.trim();
}

export const RULE_NAMES: Record<RuleKey, string> = {
  static: 'Statikus',
  dynamic: 'Dinamikus',
  weighted: 'Súlyos / ÚJ',
  endurance: 'Állóképesség',
};

/** Egy sorozat beviteli mezői a mértékegység szerint */
export function SetInputs({
  unit,
  entry,
  hint,
  onChange,
}: {
  unit: Unit | undefined;
  entry: SetEntry;
  hint?: SetEntry;
  onChange: (p: Partial<SetEntry>) => void;
}) {
  switch (unit) {
    case 'kgreps':
      return (
        <>
          <NumField value={entry.kg} placeholder={hint?.kg} suffix="kg" decimal onChange={(v) => onChange({ kg: v })} />
          <NumField value={entry.reps} placeholder={hint?.reps} suffix="ism" onChange={(v) => onChange({ reps: v })} />
        </>
      );
    case 'sec':
      return <NumField value={entry.sec} placeholder={hint?.sec} suffix="mp" onChange={(v) => onChange({ sec: v })} />;
    case 'reps':
      return <NumField value={entry.reps} placeholder={hint?.reps} suffix="ism" onChange={(v) => onChange({ reps: v })} />;
    case 'run':
      return (
        <>
          <NumField value={entry.min} placeholder={hint?.min} suffix="perc" onChange={(v) => onChange({ min: v })} />
          <NumField value={entry.km} placeholder={hint?.km} suffix="km" decimal onChange={(v) => onChange({ km: v })} />
        </>
      );
    default:
      return <span className="set-plain">kész?</span>;
  }
}

export function ExerciseCard({
  ex,
  date,
  restSec,
  rest,
  editable,
}: {
  ex: ResolvedExercise;
  date: string;
  restSec?: number;
  rest?: string;
  editable: boolean;
}) {
  const { days, updateDay, program } = useStore();
  const timer = useTimer();
  const [open, setOpen] = useState(false);
  const log = days[date]?.sets?.[ex.id] ?? [];
  const last = lastResult(days, ex.id, date);
  const n = ex.sets ?? 1;
  const doneCount = log.filter((s) => s?.done).length;
  const r = rest ?? ex.rest;
  const rs = restSec ?? ex.restSec;

  const change = (i: number, patch: Partial<SetEntry>) =>
    updateDay(date, (d) => {
      const arr = (d.sets[ex.id] ??= []);
      while (arr.length <= i) arr.push({ done: false });
      arr[i] = { ...arr[i], ...patch };
      for (const k of Object.keys(arr[i]) as (keyof SetEntry)[]) if (arr[i][k] === undefined) delete arr[i][k];
    });

  const toggle = (i: number) => {
    const wasDone = !!log[i]?.done;
    change(i, { done: !wasDone });
    if (!wasDone && rs) timer.start(rs, ex.name);
  };

  /** A jobb oldali gomb: a következő még nem kész sorozat kipipálása (mind kész esetén visszavonja az utolsót) */
  const tickNext = () => {
    const next = Array.from({ length: n }, (_, i) => i).find((i) => !log[i]?.done);
    if (next === undefined) change(n - 1, { done: false });
    else toggle(next);
  };

  return (
    <div className={'ex' + (doneCount >= n ? ' ex-done' : '')}>
      <div className="ex-head">
        <button className="ex-main" onClick={() => setOpen(!open)} aria-expanded={open}>
          <div className="ex-name">
            {ex.name}
            {ex.isNew && <span className="badge">ÚJ</span>}
          </div>
          <div className="ex-meta">
            <span className="ex-presc">{prescription(ex)}</span>
            {r && <span>· {r}</span>}
            {ex.deloaded && <span className="muted">· könnyítve</span>}
          </div>
          {ex.note && <div className="ex-note">{ex.note}</div>}
          {last && <div className="ex-last">legutóbb: {last.sets.map((s) => setText(s, ex.unit)).join(', ')}</div>}
          <div className="ex-hint">{open ? 'Bezárás ˄' : 'Eredmények beírása ˅'}</div>
        </button>
        <button
          className={'ex-count' + (doneCount >= n ? ' full' : '')}
          disabled={!editable}
          onClick={tickNext}
          aria-label={`Következő sorozat kipipálása, kész: ${doneCount} / ${n}`}
        >
          <span className="ex-count-num">
            {doneCount}/{n}
          </span>
          <span className="ex-count-label">{doneCount >= n ? 'kész' : 'pipa'}</span>
        </button>
      </div>
      {open && (
        <div className="ex-body">
          {Array.from({ length: n }, (_, i) => {
            const e = log[i] ?? { done: false };
            return (
              <div className="set" key={i}>
                <span className="set-no">{i + 1}.</span>
                <SetInputs unit={ex.unit} entry={e} hint={last?.sets[i]} onChange={(p) => change(i, p)} />
                <button
                  className={'check' + (e.done ? ' on' : '')}
                  onClick={() => toggle(i)}
                  disabled={!editable}
                  aria-label={`${i + 1}. sorozat kész`}
                >
                  ✓
                </button>
              </div>
            );
          })}
          {ex.rule && program.rules?.[ex.rule] && <div className="rule">{program.rules[ex.rule]}</div>}
          {!editable && <div className="muted small">Jövőbeli napra még nem lehet naplózni.</div>}
        </div>
      )}
    </div>
  );
}
