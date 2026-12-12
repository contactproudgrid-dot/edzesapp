import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

interface Timer {
  start: (sec: number, label: string) => void;
}
const Ctx = createContext<Timer>({ start: () => {} });
export const useTimer = () => useContext(Ctx);

let audio: AudioContext | null = null;
function unlockAudio() {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
  } catch {
    /* nincs hang */
  }
}
function beep() {
  if (!audio) return;
  const t0 = audio.currentTime;
  for (let i = 0; i < 3; i++) {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.0001, t0 + i * 0.35);
    g.gain.exponentialRampToValueAtTime(0.4, t0 + i * 0.35 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.35 + 0.25);
    o.connect(g).connect(audio.destination);
    o.start(t0 + i * 0.35);
    o.stop(t0 + i * 0.35 + 0.3);
  }
  navigator.vibrate?.([200, 100, 200]);
}

export function RestTimerProvider({ children }: { children: ReactNode }) {
  const [endAt, setEndAt] = useState<number | null>(null);
  const [label, setLabel] = useState('');
  const [now, setNow] = useState(Date.now());
  const fired = useRef(false);

  const start = useCallback((sec: number, l: string) => {
    unlockAudio();
    fired.current = false;
    setLabel(l);
    setEndAt(Date.now() + sec * 1000);
    setNow(Date.now());
  }, []);

  useEffect(() => {
    if (endAt === null) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [endAt]);

  const left = endAt === null ? 0 : Math.ceil((endAt - now) / 1000);
  useEffect(() => {
    if (endAt !== null && left <= 0 && !fired.current) {
      fired.current = true;
      beep();
      const t = setTimeout(() => setEndAt(null), 4000);
      return () => clearTimeout(t);
    }
  }, [left, endAt]);

  const mm = Math.max(0, Math.floor(left / 60));
  const ss = String(Math.max(0, left % 60)).padStart(2, '0');

  return (
    <Ctx.Provider value={{ start }}>
      {children}
      {endAt !== null && (
        <div className={'timer' + (left <= 0 ? ' timer-done' : '')} role="timer">
          <div className="timer-text">
            <div className="timer-label">{left <= 0 ? 'Pihenő vége' : `Pihenő · ${label}`}</div>
            <div className="timer-time">{left <= 0 ? 'Mehet!' : `${mm}:${ss}`}</div>
          </div>
          <button className="timer-btn" onClick={() => setEndAt((e) => (e ?? Date.now()) + 15_000)}>
            +15 mp
          </button>
          <button className="timer-btn" onClick={() => setEndAt(null)}>
            Kész
          </button>
        </div>
      )}
    </Ctx.Provider>
  );
}
