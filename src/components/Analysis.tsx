import { useState } from 'react';
import { useStore } from '../data/store';
import { exerciseTrends, weekSummary, type ExerciseTrend, type Session } from '../logic/analysis';
import { addDays, formatShort, todayKey } from '../logic/calendar';
import { fmt, setText } from '../logic/stats';
import { LineChart } from './LineChart';

const UNIT_LABEL: Record<string, string> = { sec: 'mp', reps: 'ism', kgreps: 'kg', run: 'km', done: 'sorozat' };

function bestText(s: Session, t: ExerciseTrend) {
  if (s.best === 0 && t.unit !== 'done') return `${s.sets.filter((x) => x.done).length} sorozat kész`;
  const u = UNIT_LABEL[t.unit ?? 'done'];
  if (t.unit === 'kgreps' && s.bestReps !== undefined) return `${fmt(s.best)} kg × ${s.bestReps}`;
  if (t.unit === 'kgreps' && s.bestReps === undefined) return `${fmt(s.best)} ism`;
  return `${fmt(s.best)} ${u}`;
}

function metricName(t: ExerciseTrend) {
  switch (t.unit) {
    case 'sec': return 'leghosszabb tartás';
    case 'reps': return 'legtöbb ismétlés';
    case 'kgreps': return 'legnehezebb sorozat';
    case 'run': return 'leghosszabb táv';
    default: return 'kész sorozatok';
  }
}

/** Elemzés: gyakorlatonként hogyan fejlődsz a napló alapján */
export function Analysis() {
  const { program, days } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const trends = exerciseTrends(program, days).sort((a, b) => b.last.date.localeCompare(a.last.date) || a.name.localeCompare(b.name));
  const today = todayKey();
  const thisW = weekSummary(days, today);
  const prevW = weekSummary(days, addDays(today, -7));

  return (
    <>
      <section className="card">
        <div className="card-title">Ez a hét</div>
        <div className="stats">
          <div>
            <b>{thisW.trainingDays}</b>
            <span>edzésnap</span>
            <em>múlt héten {prevW.trainingDays}</em>
          </div>
          <div>
            <b>{thisW.doneSets}</b>
            <span>kész sorozat</span>
            <em>múlt héten {prevW.doneSets}</em>
          </div>
          <div>
            <b>{thisW.avgRpe === null ? '–' : fmt(Math.round(thisW.avgRpe * 10) / 10)}</b>
            <span>átlagos nehézség</span>
            <em>múlt héten {prevW.avgRpe === null ? '–' : fmt(Math.round(prevW.avgRpe * 10) / 10)}</em>
          </div>
        </div>
      </section>

      <section className="card list analysis">
        <div className="card-title">Elemzés – gyakorlatonként</div>
        {trends.length === 0 && (
          <p className="muted small" style={{ paddingRight: 16 }}>
            Amint beírsz eredményeket a gyakorlatoknál, itt látod, miben és mennyit fejlődsz: első alkalom, legutóbbi, rekord és grafikon.
          </p>
        )}
        {trends.map((t) => {
          const up = t.change > 0;
          const down = t.change < 0;
          const isOpen = open === t.id;
          return (
            <div key={t.id} className="an-item">
              <button className="an-row" onClick={() => setOpen(isOpen ? null : t.id)} aria-expanded={isOpen}>
                <span className="an-main">
                  <span className="an-name">{t.name}</span>
                  <span className="muted small">
                    {t.sessions.length} alkalom · {metricName(t)}
                  </span>
                  <span className="an-values">
                    {t.sessions.length > 1 ? (
                      <>
                        {bestText(t.first, t)} → <b>{bestText(t.last, t)}</b>
                      </>
                    ) : (
                      <b>{bestText(t.last, t)}</b>
                    )}
                  </span>
                </span>
                <span className={'an-change' + (up ? ' good' : down ? ' warn' : '')}>
                  {t.sessions.length > 1 ? (up ? '▲' : down ? '▼' : '＝') : ''}
                  {t.sessions.length > 1 && t.change !== 0 && (
                    <small>
                      {up ? '+' : ''}
                      {fmt(t.change)}
                      {t.changePct !== null && ` (${up ? '+' : ''}${Math.round(t.changePct)}%)`}
                    </small>
                  )}
                </span>
              </button>
              {isOpen && (
                <div className="an-detail">
                  <div className="muted small">
                    Rekord: <b>{bestText(t.record, t)}</b> ({formatShort(t.record.date)})
                  </div>
                  <LineChart
                    unit={UNIT_LABEL[t.unit ?? 'done']}
                    points={t.sessions.map((s) => ({ label: formatShort(s.date), value: s.best }))}
                  />
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>Nap</th>
                        <th>Sorozatok</th>
                        <th>{t.unit === 'kgreps' ? 'Volumen' : 'Összesen'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...t.sessions].reverse().map((s) => (
                        <tr key={s.date}>
                          <td>{formatShort(s.date)}</td>
                          <td>{s.sets.map((x) => setText(x, t.unit)).join(', ')}</td>
                          <td>
                            {t.unit === 'kgreps'
                              ? s.total
                                ? `${fmt(s.total)} kg`
                                : ''
                              : t.unit === 'run'
                                ? s.total
                                  ? `${fmt(s.total)} perc`
                                  : ''
                                : `${fmt(s.total)} ${UNIT_LABEL[t.unit ?? 'done']}`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </section>
    </>
  );
}
