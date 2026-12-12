import { useStore } from '../data/store';
import { dayInfo, formatShort, todayKey } from '../logic/calendar';
import { fmt, setText, weeklyAverages } from '../logic/stats';
import { LineChart } from '../components/LineChart';
import { NumField } from '../components/NumField';
import { testHistory } from './Today';
import { Analysis } from '../components/Analysis';

export function Progress() {
  const { program, body, days, updateBody } = useStore();
  const today = todayKey();
  const weeks = weeklyAverages(body);
  const withWeight = weeks.filter((w) => w.count > 0);
  const info = dayInfo(program, today);
  const ph = info.phase?.phase;

  const rows = [...weeks].reverse();
  const wellbeing = Object.values(body)
    .filter((b) => b.sleep || b.energy || b.soreness)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);

  return (
    <div className="screen">
      <header className="top">
        <h1>Haladás</h1>
      </header>

      <Analysis />

      <section className="card">
        <div className="card-title">Ma reggel</div>
        <div className="checkin-row">
          <span>Testsúly</span>
          <NumField value={body[today]?.weight} suffix="kg" decimal wide onChange={(v) => updateBody(today, { weight: v })} />
        </div>
        <div className="checkin-row">
          <span>Derékbőség</span>
          <NumField value={body[today]?.waist} suffix="cm" decimal wide onChange={(v) => updateBody(today, { waist: v })} />
        </div>
      </section>

      <section className="card">
        <div className="card-title">Heti átlag testsúly</div>
        <LineChart unit="kg" points={withWeight.map((w) => ({ label: formatShort(w.week), value: w.avg }))} />
        {ph?.weightGoal && <div className="muted small">Szakaszcél: {ph.weightGoal}</div>}
        <table className="tbl">
          <thead>
            <tr>
              <th>Hét</th>
              <th>Átlag</th>
              <th>Változás</th>
              <th>Derék</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((w) => {
              const i = withWeight.findIndex((x) => x.week === w.week);
              const prev = i > 0 ? withWeight[i - 1] : undefined;
              const delta = prev && w.count ? w.avg - prev.avg : undefined;
              const phase = dayInfo(program, w.week).phase?.phase;
              const inGoal =
                delta !== undefined && phase?.weeklyChangeMin !== undefined && phase.weeklyChangeMax !== undefined
                  ? delta >= phase.weeklyChangeMin && delta <= phase.weeklyChangeMax
                  : undefined;
              return (
                <tr key={w.week}>
                  <td>{formatShort(w.week)}</td>
                  <td>{w.count ? `${fmt(w.avg)} kg` : '–'}</td>
                  <td className={inGoal === undefined ? '' : inGoal ? 'good' : 'warn'}>
                    {delta === undefined ? '' : `${delta >= 0 ? '+' : ''}${fmt(delta)}`}
                  </td>
                  <td>{w.waist !== undefined ? `${fmt(w.waist)} cm` : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="muted small">Zöld: a heti változás a szakasz célján belül van.</div>
      </section>

      {(program.tests?.items ?? []).map((t) => {
        const h = testHistory(days, t.id);
        const val = (e: (typeof h)[number]['e']) => (t.unit === 'kgreps' ? (e.kg ?? 0) : t.unit === 'sec' ? (e.sec ?? 0) : (e.reps ?? 0));
        return (
          <section className="card" key={t.id}>
            <div className="card-title">{t.name}</div>
            <LineChart unit={t.unit === 'sec' ? 'mp' : 'kg'} points={h.map((x) => ({ label: formatShort(x.date), value: val(x.e) }))} />
            {h.length > 0 && (
              <div className="muted small">
                {[...h].reverse().map((x) => `${formatShort(x.date)}: ${setText(x.e, t.unit)}${t.unit === 'sec' ? ' mp' : ''}`).join(' · ')}
              </div>
            )}
          </section>
        );
      })}

      {wellbeing.length > 0 && (
        <section className="card">
          <div className="card-title">Közérzet (utolsó 14 nap)</div>
          <table className="tbl">
            <thead>
              <tr>
                <th>Nap</th>
                <th>Alvás</th>
                <th>Energia</th>
                <th>Izomláz</th>
              </tr>
            </thead>
            <tbody>
              {[...wellbeing].reverse().map((b) => (
                <tr key={b.date}>
                  <td>{formatShort(b.date)}</td>
                  <td>{b.sleep ?? ''}</td>
                  <td>{b.energy ?? ''}</td>
                  <td>{b.soreness ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
