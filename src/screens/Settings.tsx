import { useRef, useState } from 'react';
import { defaultProgram, useStore, validateProgram } from '../data/store';
import { formatDate, todayKey } from '../logic/calendar';
import type { Exercise, Program } from '../types';
import { prescription } from '../components/ExerciseCard';

async function saveFile(name: string, text: string) {
  const file = new File([text], name, { type: 'application/json' });
  const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: name });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function Settings({ updateApp }: { updateApp?: () => void }) {
  const { program, setProgram, exportData, importData } = useStore();
  const [msg, setMsg] = useState('');
  const [paste, setPaste] = useState('');
  const [editing, setEditing] = useState(false);
  const progFile = useRef<HTMLInputElement>(null);
  const dataFile = useRef<HTMLInputElement>(null);

  const loadProgram = async (text: string) => {
    try {
      const p = validateProgram(JSON.parse(text));
      await setProgram(p);
      setPaste('');
      setMsg(`Betöltve: ${p.meta.name}. A napló megmaradt.`);
    } catch (e) {
      setMsg('Nem sikerült betölteni: ' + (e instanceof SyntaxError ? 'hibás JSON szöveg.' : (e as Error).message));
    }
  };

  const stamp = todayKey();

  if (editing) return <ProgramEditor onClose={() => setEditing(false)} />;

  return (
    <div className="screen">
      <header className="top">
        <h1>Beállítások</h1>
      </header>
      {msg && (
        <div className="card msg" onClick={() => setMsg('')}>
          {msg}
        </div>
      )}

      <section className="card">
        <div className="card-title">Program</div>
        <p>
          <b>{program.meta.name}</b>
          <br />
          <span className="muted">
            {formatDate(program.meta.start, true)} – {formatDate(program.meta.end, true)}
          </span>
        </p>
        <button className="primary" onClick={() => setEditing(true)}>
          Edzésterv szerkesztése
        </button>
        <button onClick={() => saveFile(`program-${stamp}.json`, JSON.stringify(program, null, 2))}>Program exportálása</button>
        <button onClick={() => progFile.current?.click()}>Program betöltése fájlból</button>
        <input
          ref={progFile}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) await loadProgram(await f.text());
            e.target.value = '';
          }}
        />
        <textarea className="note" placeholder="…vagy illeszd be ide a program.json tartalmát" value={paste} onChange={(e) => setPaste(e.target.value)} />
        {paste.trim() && <button onClick={() => loadProgram(paste)}>Beillesztett program betöltése</button>}
        {program !== defaultProgram && (
          <button
            className="danger"
            onClick={async () => {
              if (confirm('Visszaállítod az eredeti programot? A napló megmarad.')) {
                await setProgram(null);
                setMsg('Az eredeti program visszaállítva.');
              }
            }}
          >
            Eredeti program visszaállítása
          </button>
        )}
      </section>

      <section className="card">
        <div className="card-title">Biztonsági mentés</div>
        <p className="muted small">Minden adat csak ezen a telefonon van. Hetente érdemes menteni (pl. a Fájlok appba vagy iCloud Drive-ra).</p>
        <button className="primary" onClick={() => saveFile(`edzesapp-mentes-${stamp}.json`, exportData())}>
          Adatok exportálása
        </button>
        <button onClick={() => dataFile.current?.click()}>Adatok importálása</button>
        <input
          ref={dataFile}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            if (!confirm('Az importálás lecseréli a mostani adatokat a mentésben lévőkre. Folytatod?')) return;
            try {
              await importData(await f.text());
              setMsg('Mentés visszaállítva.');
            } catch (err) {
              setMsg('Nem sikerült: ' + (err as Error).message);
            }
          }}
        />
      </section>

      {updateApp && (
        <section className="card">
          <div className="card-title">Új verzió érhető el</div>
          <button className="primary" onClick={updateApp}>
            Frissítés most
          </button>
        </section>
      )}
      <p className="muted small center">Offline is működik · nincs fiók, nincs követés</p>
    </div>
  );
}

const FIELDS: { key: keyof Exercise; label: string; num?: boolean }[] = [
  { key: 'name', label: 'Név' },
  { key: 'sets', label: 'Sorozat', num: true },
  { key: 'target', label: 'Ismétlés / idő' },
  { key: 'rest', label: 'Pihenő (szöveg)' },
  { key: 'restSec', label: 'Pihenő a számlálóhoz (mp)', num: true },
  { key: 'note', label: 'Megjegyzés' },
];

/** Egyszerű szerkesztő: gyakorlatok értékeinek módosítása JSON nélkül */
function ProgramEditor({ onClose }: { onClose: () => void }) {
  const { program, setProgram } = useStore();
  const [draft, setDraft] = useState<Program>(() => structuredClone(program));
  const [wid, setWid] = useState<string | null>(null);
  const [sel, setSel] = useState<{ b: number; i: number } | null>(null);
  const [dirty, setDirty] = useState(false);

  const save = async () => {
    await setProgram(validateProgram(structuredClone(draft)));
    setDirty(false);
    onClose();
  };

  const w = wid ? draft.workouts[wid] : null;
  const ex = w && sel ? w.blocks[sel.b].items[sel.i] : null;

  const setField = (k: keyof Exercise, v: string, num?: boolean) => {
    setDraft((d) => {
      const n = structuredClone(d);
      const e = n.workouts[wid!].blocks[sel!.b].items[sel!.i] as unknown as Record<string, unknown>;
      if (v.trim() === '') delete e[k];
      else e[k] = num ? Number(v.replace(',', '.')) || 0 : v;
      return n;
    });
    setDirty(true);
  };

  return (
    <div className="screen">
      <header className="top">
        <div className="top-row">
          <button
            className="nav text"
            onClick={() => {
              if (ex) setSel(null);
              else if (w) setWid(null);
              else if (!dirty || confirm('Elveted a változtatásokat?')) onClose();
            }}
          >
            ‹ Vissza
          </button>
          <button className="today-btn" disabled={!dirty} onClick={save}>
            Mentés
          </button>
        </div>
        <h1>{ex ? ex.name : w ? w.name : 'Edzésterv'}</h1>
        {!w && <div className="subtitle">Válassz edzést, majd gyakorlatot.</div>}
      </header>

      {!w && (
        <section className="card list">
          {Object.entries(draft.workouts).map(([id, x]) => (
            <button key={id} className="week-row" onClick={() => setWid(id)}>
              <span className="week-name">{x.name}</span>
              <span className="chev">›</span>
            </button>
          ))}
        </section>
      )}

      {w && !ex &&
        w.blocks.map((b, bi) => (
          <section className="card list" key={bi}>
            <div className="card-title">{b.title}</div>
            {b.items.map((it, ii) => (
              <button key={it.id} className="week-row" onClick={() => setSel({ b: bi, i: ii })}>
                <span className="week-name">
                  {it.name}
                  <span className="muted small">{prescription(it)}</span>
                </span>
                <span className="chev">›</span>
              </button>
            ))}
          </section>
        ))}

      {ex && (
        <section className="card">
          {FIELDS.map((f) => (
            <label className="field" key={f.key}>
              <span>{f.label}</span>
              <input
                inputMode={f.num ? 'decimal' : 'text'}
                value={ex[f.key] === undefined ? '' : String(ex[f.key])}
                onChange={(e) => setField(f.key, e.target.value, f.num)}
              />
            </label>
          ))}
          <label className="field row">
            <input
              type="checkbox"
              checked={!!ex.isNew}
              onChange={(e) => {
                setDraft((d) => {
                  const n = structuredClone(d);
                  n.workouts[wid!].blocks[sel!.b].items[sel!.i].isNew = e.target.checked || undefined;
                  return n;
                });
                setDirty(true);
              }}
            />
            <span>ÚJ jelölés</span>
          </label>
          {ex.overrides?.length ? (
            <p className="muted small">
              Ennek a gyakorlatnak hetenként eltérő értékei is vannak ({ex.overrides.map((o) => (o.weeks ? `${o.weeks.join('., ')}. hét` : `${o.weekType}. típusú hét`)).join('; ')}). Ezeket a program.json-ban lehet módosítani.
            </p>
          ) : null}
          <p className="muted small">A napló a gyakorlat azonosítójához kötődik ({ex.id}), így átnevezés után is megmarad.</p>
        </section>
      )}
    </div>
  );
}
