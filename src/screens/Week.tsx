import { addDays, dayPlan, formatShort, todayKey, WEEKDAYS, weekStart } from '../logic/calendar';
import { useStore } from '../data/store';

export function Week({ date, setDate, open }: { date: string; setDate: (d: string) => void; open: (d: string) => void }) {
  const { program, days } = useStore();
  const mon = weekStart(date);
  const info = dayPlan(program, mon).info;
  const today = todayKey();

  return (
    <div className="screen">
      <header className="top">
        <div className="top-row">
          <button className="nav" onClick={() => setDate(addDays(mon, -7))} aria-label="Előző hét">
            ‹
          </button>
          <button className={'today-btn' + (weekStart(today) === mon ? ' hidden' : '')} onClick={() => setDate(today)}>
            E hét
          </button>
          <button className="nav" onClick={() => setDate(addDays(mon, 7))} aria-label="Következő hét">
            ›
          </button>
        </div>
        <h1>
          {formatShort(mon)} – {formatShort(addDays(mon, 6))}
        </h1>
        <div className="subtitle">
          {info.status === 'during' ? `${info.week}. hét · ${info.weekTypeName}` : info.status === 'before' ? 'A program előtt' : 'A program után'}
          {info.phase && ` · ${info.phase.phase.name}`}
        </div>
      </header>
      <section className="card list">
        {Array.from({ length: 7 }, (_, i) => addDays(mon, i)).map((d) => {
          const p = dayPlan(program, d);
          const log = days[d];
          let total = 0;
          let done = 0;
          for (const w of p.workouts)
            for (const b of w.blocks)
              for (const ex of b.items) {
                if (b.kind === 'warmup' || b.kind === 'cooldown') continue;
                total += ex.sets ?? 1;
                done += Math.min(ex.sets ?? 1, (log?.sets?.[ex.id] ?? []).filter((s) => s?.done).length);
              }
          const pct = total ? Math.round((done / total) * 100) : 0;
          const names = [...p.workouts.map((w) => w.name), ...(p.tests.length ? ['Teszt'] : [])];
          return (
            <button key={d} className={'week-row' + (d === today ? ' is-today' : '')} onClick={() => open(d)}>
              <span className="week-day">
                {WEEKDAYS[p.info.weekday]}
                <span className="muted small">{formatShort(d)}</span>
              </span>
              <span className="week-name">{names.join(' + ') || 'Pihenőnap'}</span>
              <span className="week-pct">{total ? (pct === 100 ? '✓' : pct ? `${pct}%` : '') : ''}</span>
              <span className="chev">›</span>
            </button>
          );
        })}
      </section>
    </div>
  );
}
