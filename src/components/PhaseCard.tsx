import type { DayInfo } from '../logic/calendar';
import { formatShort } from '../logic/calendar';
import { useStore } from '../data/store';
import { fmt, weeklyAverages } from '../logic/stats';

export function PhaseCard({ info }: { info: DayInfo }) {
  const { program, body } = useStore();
  const ph = info.phase;
  const pct = Math.round(info.programProgress * 100);

  const weeks = weeklyAverages(body).filter((w) => w.count > 0 && w.week <= info.date);
  const cur = weeks.at(-1);
  const prev = weeks.at(-2);
  const delta = cur && prev ? cur.avg - prev.avg : undefined;
  const p = ph?.phase;
  let verdict = '';
  if (delta !== undefined && p?.weeklyChangeMin !== undefined && p.weeklyChangeMax !== undefined) {
    if (delta < p.weeklyChangeMin) verdict = 'a cél alatt';
    else if (delta > p.weeklyChangeMax) verdict = 'a cél felett';
    else verdict = 'a célon belül';
  }

  return (
    <section className="card phase">
      {ph ? (
        <>
          <div className="phase-top">
            <div>
              <div className="phase-name">{ph.phase.name}</div>
              <div className="muted">
                {ph.week}. hét / {ph.weeks} · {ph.daysLeft === 0 ? 'a szakasz utolsó napja' : `még ${ph.daysLeft} nap a szakaszból`}
              </div>
            </div>
          </div>
          <div className="macros">
            <div>
              <b>{ph.phase.calories}</b>
              <span>kalória</span>
            </div>
            <div>
              <b>{ph.phase.protein}</b>
              <span>fehérje</span>
            </div>
            <div>
              <b>{ph.phase.fat}</b>
              <span>zsír</span>
            </div>
          </div>
          {ph.phase.caloriesNote && <div className="muted small">{ph.phase.caloriesNote}</div>}
          <div className="goal-row">
            <span>Testsúlycél: {ph.phase.weightGoal}</span>
            {delta !== undefined && (
              <span className={'pill ' + (verdict === 'a célon belül' ? 'ok' : '')}>
                heti átlag {delta >= 0 ? '+' : ''}
                {fmt(delta)} kg · {verdict}
              </span>
            )}
          </div>
        </>
      ) : (
        <div className="muted">Nincs aktív szakasz erre a napra.</div>
      )}
      <div className="progress" aria-label={`Program: ${pct}%`}>
        <div style={{ width: `${pct}%` }} />
      </div>
      <div className="muted small">
        {info.status === 'during'
          ? `${pct}% · cél: ${formatShort(program.meta.end)}`
          : info.status === 'before'
            ? `Kezdés: ${formatShort(program.meta.start)}`
            : 'A program véget ért'}
      </div>
    </section>
  );
}
