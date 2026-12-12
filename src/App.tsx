import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useStore } from './data/store';
import { todayKey } from './logic/calendar';
import { Today } from './screens/Today';
import { Week } from './screens/Week';
import { Progress } from './screens/Progress';
import { Settings } from './screens/Settings';

type Tab = 'today' | 'week' | 'progress' | 'settings';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'today', label: 'Ma', icon: '◉' },
  { id: 'week', label: 'Hét', icon: '▦' },
  { id: 'progress', label: 'Haladás', icon: '↗' },
  { id: 'settings', label: 'Beállítások', icon: '⚙︎' },
];

export default function App() {
  const { ready } = useStore();
  const [tab, setTab] = useState<Tab>('today');
  const [date, setDate] = useState(todayKey());
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  // Ha az app reggelig nyitva marad, a "ma" frissüljön
  useEffect(() => {
    let last = todayKey();
    const check = () => {
      const t = todayKey();
      if (t !== last) {
        setDate((d) => (d === last ? t : d));
        last = t;
      }
    };
    document.addEventListener('visibilitychange', check);
    const id = setInterval(check, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', check);
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [tab]);

  if (!ready) return <div className="loading">Betöltés…</div>;

  return (
    <>
      <main>
        {tab === 'today' && <Today date={date} setDate={setDate} goSettings={() => setTab('settings')} />}
        {tab === 'week' && (
          <Week
            date={date}
            setDate={setDate}
            open={(d) => {
              setDate(d);
              setTab('today');
            }}
          />
        )}
        {tab === 'progress' && <Progress />}
        {tab === 'settings' && <Settings updateApp={needRefresh ? () => updateServiceWorker(true) : undefined} />}
      </main>
      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)}>
            <span className="tab-icon">{t.icon}</span>
            <span>{t.label}</span>
            {t.id === 'settings' && needRefresh && <span className="dot" />}
          </button>
        ))}
      </nav>
    </>
  );
}
