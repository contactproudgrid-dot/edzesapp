# Edzés – saját edzésapp iPhone-ra

Egyszerű, ingyenes edzésnapló. Megnyitáskor a mai edzést mutatja a 21 hetes programból (2026. dec. 14. – 2027. máj. 9.), a 4 hetes ciklus aktuális hetével és a szakasszal (Tömegelés / Szálkásítás). Minden adat csak a telefonodon van: nincs fiók, nincs szerver, nincs követés. Net nélkül is működik.

## Mit tud

- **Ma:** dátum, hét és hét-típus, szakasz kártya (kalória, fehérje, zsír, testsúlycél, folyamatjelző), a mai edzés blokkokba rendezve. ‹ › gombokkal lapozol a napok között.
- **Napló:** koppints egy gyakorlatra, írd be az eredményt (kg, ismétlés, mp), és pipáld ki a sorozatot. Gyorsan is megy: a gyakorlat jobb oldalán lévő „0/3 pipa” gomb minden koppintásra kipipálja a következő sorozatot. Pipáláskor elindul a pihenőidő-számláló. A gyakorlat alatt látod a legutóbbi eredményedet.
- **Reggeli check-in:** testsúly, hétfőn derékbőség, és egy 1–5 skála alvásra, energiára, izomlázra.
- **Edzés után:** „Mennyire volt nehéz?” 1–10 skála és rövid megjegyzés.
- **Könnyített hét (4., 8., 12., 16., 20.):** kevesebb sorozat (×0,65) és teszt blokk: planche hétfőn, front lever kedden, súlyos húzódzkodás és tolódzkodás csütörtökön. Május 9-én mind a négy teszt és egy „Fotó elkészült” pipa.
- **Hét:** a hét 7 napja, mennyi készült el belőlük.
- **Haladás:** elemzés gyakorlatonként (első alkalom → legutóbbi, rekord, grafikon, minden alkalom sorozatai), heti összesítés (edzésnapok, kész sorozatok, átlagos nehézség), heti átlag testsúly grafikonon, változás az előző héthez és a szakasz céljához képest, derékbőség, teszteredmények grafikonon, közérzet.
- **Beállítások:** edzésterv szerkesztése az appban, program betöltése/exportálása, adatok mentése/visszaállítása.

## Telepítés az iPhone főképernyőjére

1. Nyisd meg Safariban az app címét (pl. `https://FELHASZNÁLÓNÉV.github.io/edzesapp/`).
2. Alul koppints a **Megosztás** gombra (négyzet felfelé mutató nyíllal).
3. Válaszd a **Főképernyőhöz adás** pontot, majd **Hozzáadás**.
4. Ezután a főképernyőről nyisd meg: saját ikonnal, teljes képernyőn indul, és repülőgép-módban is működik.

Fontos: mindig a főképernyős ikonról használd. Az ott tárolt adatokat az iOS nem törli magától, de a Safari-lapban megnyitott változat adatai külön vannak.

## Mentés (hetente ajánlott)

**Beállítások → Adatok exportálása.** A megosztás ablakban válaszd a **Mentés a Fájlokba** pontot (pl. iCloud Drive). Visszaállítás: **Adatok importálása**, és válaszd ki a mentett fájlt. Az importálás lecseréli a telefonon lévő adatokat a mentésben lévőkre.

## Az edzésterv módosítása

Három út van, a legegyszerűbbtől:

1. **Az appban:** Beállítások → **Edzésterv szerkesztése** → edzés → gyakorlat. Itt átírhatod a nevet, a sorozatszámot, az ismétlést/időt, a pihenőt és a megjegyzést. Mentés után azonnal érvényes, a napló megmarad.
2. **Új program.json betöltése:** Beállítások → **Program betöltése fájlból** (vagy illeszd be a szövegét). A napló megmarad, mert a gyakorlatokhoz a nevük helyett egy azonosító (`id`) tartozik.
3. **Claude Code-dal:** mondd el, mit szeretnél (pl. „a Nordic a 10. héttől legyen 4 × 5”), és a `program.json` fájlt módosítja. Feltöltés után az app magától frissül (lásd lent).

### A program.json röviden

- `meta`: név, kezdő és záró dátum.
- `cycle.weekTypes`: a 4 hét-típus neve; `deloadFactor`: a könnyített hét szorzója (0,65).
- `phases`: szakaszok dátummal, kalória-, fehérje-, zsír- és testsúlycéllal.
- `schedule`: melyik napra melyik edzés (1 = hétfő … 7 = vasárnap).
- `workouts`: edzések → blokkok → gyakorlatok. Egy gyakorlat: `sets` (sorozat), `target` (ismétlés vagy idő), `unit` (`reps` ismétlés, `sec` másodperc, `kgreps` kg + ismétlés, `run` perc + km, `done` csak pipa), `rest`, `restSec` (a számlálóhoz), `note`, `isNew` (ÚJ jelölés), `rule` (progressziós szabály).
- `overrides`: hetenként eltérő érték. `"weeks": [1, 2]` a program adott heteire, `"weekType": 4` minden könnyített hétre. Ha a könnyített hétre nincs megadva semmi, a sorozatszám ×0,65 (kerekítve, legalább 1).
- `fromWeek`: a gyakorlat csak ettől a héttől jelenik meg (pl. repülőrajtos sprint a 4. héttől).
- `tests`: a teszt blokk gyakorlatai és napja; `finalDay`: a záró nap.

## Futtatás a gépen (csak fejlesztéshez)

Kell hozzá a Node.js (https://nodejs.org, „LTS” változat). A mappában, parancssorban:

```
npm install      # egyszer, a kiegészítők letöltése
npm run dev      # helyi előnézet a böngészőben
npm test         # a dátumlogika automatikus tesztjei
npm run build    # éles változat a dist mappába
```

## Frissítés és tárhely (GitHub Pages, ingyenes)

A kód egy nyilvános GitHub repóban van. Minden feltöltés (push) után a GitHub magától lefuttatja a teszteket, elkészíti az appot és kiteszi a `https://FELHASZNÁLÓNÉV.github.io/edzesapp/` címre (1–2 perc).

Első beállítás egyszer: a repóban **Settings → Pages → Build and deployment → Source: GitHub Actions**.

A telefonon az app a következő megnyitáskor észreveszi az új verziót: a Beállítások fülön megjelenik a **Frissítés most** gomb.

## Tudnivalók

- A pihenő végén hangjelzés szól, de az iPhone némító kapcsolója elnémíthatja. Rezgést a Safari weboldalból nem tud adni.
- A program előtt visszaszámlálást és az első hét előnézetét látod, május 9. után összegzést és új program betöltését.
