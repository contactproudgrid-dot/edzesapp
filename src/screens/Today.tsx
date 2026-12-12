import { useState } from 'react';
import { addDays, dayPlan, formatDate, formatShort, todayKey, WEEKDAYS, weekStart, type ResolvedWorkout } from '../logic/calendar';
import { useStore } from '../data/store';
import { PhaseCard } from '../components/PhaseCard';
import { ExerciseCard, SetInputs } from '../components/ExerciseCard';
import { Scale } from '../components/Scale';
import { NumField } from '../components/NumField';
import { fmt, setText, weeklyAverages } from '../logic/stats';
import type { SetEntry, TestItem } from '../types';

export function Today({ date, setDate, goSettings }: { date: string; setDate: (d: string) => void; goSettings: () => void }) {
  const { program } = useStore();
  const plan = dayPlan(program, date);
  const { info } = plan;
  const today = todayKey();
  // Bármelyik napra lehet naplózni, ami nem a jövőben van (a program előtt is, gyakorlásnak)
  const editable = date <= today;

  return (
    <div className="screen">
      <header className="top">
        <div className="top-row">
          <button className="nav" onClick={() => setDate(addDays(date, -1))} aria-label="Előző nap">
            ‹
          </button>
          <button className={'today-btn' + (date === today ? ' hidden' : '')} onClick={() => setDate(today)}>
            Ma
          </button>
          <button className="nav" onClick={() => setDate(addDays(date, 1))} aria-label="Következő nap">
            ›
          </button>
        </div>
        <h1>{formatDate(date)}</h1>
        <div className="subtitle">
          {info.status === 'during'
            ? `${info.week}. hét · ${info.weekTypeName}`
            : info.status === 'before'
              ? 'A program még nem kezdődött el'
              : 'A program véget ért'}
        </div>
      </header>

      {info.status === 'before' && <Countdown days={info.daysUntilStart} setDate={setDate} />}
      {info.status === 'after' && <Summary goSettings={goSettings} />}

      {info.phase && <PhaseCard info={info} />}

      {date <= today && info.status !== 'after' && <CheckIn date={date} />}

      {info.isFinalDay && (
        <section className="card final">
          <h2>{program.finalDay?.title ?? 'Utolsó nap'}</h2>
          <p className="muted">Végső teszt, aztán egy fotó az összehasonlításhoz. Gratulálok a 21 héthez!</p>
          {program.finalDay?.photo && <PhotoCheck date={date} />}
        </section>
      )}

      {plan.workouts.map((w) => (
        <WorkoutView key={w.id} w={w} date={date} weekday={info.weekday} editable={editable} />
      ))}

      {plan.tests.length > 0 && (
        <section className="workout">
          <h2 className="w-title">{program.tests?.title ?? 'Teszt'}</h2>
          <div className="muted small">Bemelegítés után, frissen. A legjobb eredményt írd be.</div>
          {plan.tests.map((t) => (
            <TestCard key={t.id} t={t} date={date} editable={editable} />
          ))}
        </section>
      )}

      {plan.isRestDay && info.status !== 'after' && (
        <section className="card rest">
          <div className="rest-title">Pihenőnap</div>
          <div className="muted">{program.restDayText ?? 'Teljes pihenő.'}</div>
        </section>
      )}

      {info.weekType === program.cycle.weekTypes.length && program.cycle.deloadNote && plan.workouts.length > 0 && (
        <div className="muted small center">{program.cycle.deloadNote}</div>
      )}
    </div>
  );
}

function WorkoutView({ w, date, weekday, editable }: { w: ResolvedWorkout; date: string; weekday: number; editable: boolean }) {
  const { days, updateDay } = useStore();
  const log = days[date];
  return (
    <section className="workout">
      <h2 className="w-title">
        <span className="w-day">{WEEKDAYS[weekday].toUpperCase()}</span> {w.name}
      </h2>
      <div className="muted small">
        {w.duration}
        {w.phaseNote && <span className="pill accent">{w.phaseNote}</span>}
      </div>
      {w.blocks.map((b, bi) => {
        const simple = b.kind === 'warmup' || b.kind === 'cooldown';
        return (
          <div className="block" key={bi}>
            <div className="block-title">
              {b.title}
              {b.kind === 'superset' && b.rest && <span className="muted"> · {b.rest}</span>}
            </div>
            {b.note && <div className="muted small">{b.note}</div>}
            {simple ? (
              <div className="checklist">
                {b.items.map((it) => {
                  const on = !!log?.checks?.[it.id];
                  return (
                    <button
                      key={it.id}
                      className={'check-item' + (on ? ' on' : '')}
                      disabled={!editable}
                      onClick={() => updateDay(date, (d) => void (d.checks[it.id] = !on))}
                    >
                      <span className="tick">{on ? '✓' : ''}</span>
                      <span>
                        {it.name}
                        {it.target && <span className="muted"> · {it.target}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              b.items.map((ex, i) => {
                const lastInSuperset = b.kind === 'superset' && i === b.items.length - 1;
                return (
                  <ExerciseCard
                    key={ex.id}
                    ex={ex}
                    date={date}
                    editable={editable}
                    restSec={b.kind === 'superset' ? (lastInSuperset ? b.restSec : undefined) : undefined}
                    rest={b.kind === 'superset' ? '' : undefined}
                  />
                );
              })
            )}
          </div>
        );
      })}
      {editable && (
        <div className="block">
          <Scale
            label="Mennyire volt nehéz?"
            max={10}
            low="könnyű"
            high="max"
            value={log?.rpe?.[w.id]}
            onChange={(v) =>
              updateDay(date, (d) => {
                if (v === undefined) delete d.rpe[w.id];
                else d.rpe[w.id] = v;
              })
            }
          />
          <textarea
            className="note"
            placeholder="Megjegyzés (pl. könyök érzékeny)"
            defaultValue={log?.notes?.[w.id] ?? ''}
            key={date + w.id}
            onBlur={(e) => {
              const t = e.target.value.trim();
              updateDay(date, (d) => {
                if (t) d.notes[w.id] = t;
                else delete d.notes[w.id];
              });
            }}
          />
        </div>
      )}
    </section>
  );
}

export function testHistory(days: ReturnType<typeof useStore>['days'], id: string) {
  return Object.keys(days)
    .sort()
    .map((k) => ({ date: k, e: days[k].tests?.[id] }))
    .filter((x): x is { date: string; e: SetEntry } => !!x.e && (x.e.sec !== undefined || x.e.reps !== undefined));
}

function TestCard({ t, date, editable }: { t: TestItem; date: string; editable: boolean }) {
  const { days, updateDay } = useStore();
  const e = days[date]?.tests?.[t.id] ?? { done: false };
  const hist = testHistory(days, t.id).filter((h) => h.date !== date);
  return (
    <div className="ex test">
      <div className="ex-name">{t.name}</div>
      {hist.length > 0 && (
        <div className="ex-last">
          korábban: {hist.slice(-4).map((h) => `${formatShort(h.date)} ${setText(h.e, t.unit)}${t.unit === 'sec' ? ' mp' : ''}`).join(' · ')}
        </div>
      )}
      {editable && (
        <div className="set">
          <SetInputs
            unit={t.unit}
            entry={e}
            onChange={(p) =>
              updateDay(date, (d) => {
                const cur = { ...(d.tests[t.id] ?? { done: false }), ...p };
                cur.done = cur.sec !== undefined || cur.reps !== undefined;
                d.tests[t.id] = cur;
              })
            }
          />
        </div>
      )}
    </div>
  );
}

function PhotoCheck({ date }: { date: string }) {
  const { days, updateDay } = useStore();
  const on = !!days[date]?.photo;
  return (
    <button className={'check-item' + (on ? ' on' : '')} onClick={() => updateDay(date, (d) => void (d.photo = !on))}>
      <span className="tick">{on ? '✓' : ''}</span>
      <span>Fotó elkészült</span>
    </button>
  );
}

function CheckIn({ date }: { date: string }) {
  const { body, updateBody } = useStore();
  const b = body[date];
  const isMonday = weekStart(date) === date;
  const [open, setOpen] = useState(false);
  const summary = [
    b?.weight !== undefined ? `${fmt(b.weight)} kg` : '',
    b?.waist !== undefined ? `derék ${fmt(b.waist)} cm` : '',
    b?.sleep ? `alvás ${b.sleep}` : '',
    b?.energy ? `energia ${b.energy}` : '',
    b?.soreness ? `izomláz ${b.soreness}` : '',
  ].filter(Boolean).join(' · ');
  if (!open)
    return (
      <button className="card checkin-closed" onClick={() => setOpen(true)}>
        <span>
          <span className="card-title">Reggeli check-in</span>
          <span className={summary ? '' : 'muted'}>{summary || (isMonday ? 'Testsúly, derék, közérzet' : 'Testsúly és közérzet')}</span>
        </span>
        <span className="chev">›</span>
      </button>
    );
  return (
    <section className="card">
      <button className="card-title checkin-toggle" onClick={() => setOpen(false)}>Reggeli check-in ˅</button>
      <div className="checkin-row">
        <span>Testsúly</span>
        <NumField value={b?.weight} suffix="kg" decimal wide onChange={(v) => updateBody(date, { weight: v })} />
      </div>
      {isMonday || b?.waist !== undefined ? (
        <div className="checkin-row">
          <span>Derékbőség {isMonday && <span className="muted small">(hétfőnként)</span>}</span>
          <NumField value={b?.waist} suffix="cm" decimal wide onChange={(v) => updateBody(date, { waist: v })} />
        </div>
      ) : null}
      <Scale label="Alvás" low="rossz" high="kiváló" value={b?.sleep} onChange={(v) => updateBody(date, { sleep: v })} />
      <Scale label="Energia" low="fáradt" high="tele energiával" value={b?.energy} onChange={(v) => updateBody(date, { energy: v })} />
      <Scale label="Izomláz / fájdalom" low="semmi" high="erős" value={b?.soreness} onChange={(v) => updateBody(date, { soreness: v })} />
    </section>
  );
}

function Countdown({ days, setDate }: { days: number; setDate: (d: string) => void }) {
  const { program } = useStore();
  const start = program.meta.start;
  return (
    <section className="card countdown">
      <div className="big-number">{days}</div>
      <div>nap a kezdésig ({formatShort(start)})</div>
      <div className="card-title" style={{ marginTop: 16 }}>
        Az első hét
      </div>
      {Array.from({ length: 7 }, (_, i) => addDays(start, i)).map((d) => {
        const p = dayPlan(program, d);
        return (
          <button key={d} className="week-row" onClick={() => setDate(d)}>
            <span className="week-day">{WEEKDAYS[p.info.weekday]}</span>
            <span className="week-name">{p.workouts.map((w) => w.name).join(' + ') || 'Pihenőnap'}</span>
            <span className="chev">›</span>
          </button>
        );
      })}
    </section>
  );
}

function Summary({ goSettings }: { goSettings: () => void }) {
  const { program, body, days } = useStore();
  const weeks = weeklyAverages(body).filter((w) => w.count > 0 && w.week >= weekStart(program.meta.start));
  const first = weeks[0];
  const last = weeks.at(-1);
  return (
    <section className="card">
      <div className="card-title">Összegzés</div>
      {first && last && (
        <p>
          Heti átlag testsúly: {fmt(first.avg)} kg → {fmt(last.avg)} kg ({last.avg - first.avg >= 0 ? '+' : ''}
          {fmt(last.avg - first.avg)} kg)
        </p>
      )}
      {(program.tests?.items ?? []).map((t) => {
        const h = testHistory(days, t.id);
        if (!h.length) return null;
        const u = t.unit === 'sec' ? ' mp' : '';
        return (
          <p key={t.id}>
            {t.name}: {setText(h[0].e, t.unit)}
            {u} → {setText(h.at(-1)!.e, t.unit)}
            {u}
          </p>
        );
      })}
      <button className="primary" onClick={goSettings}>
        Új program betöltése
      </button>
    </section>
  );
}
