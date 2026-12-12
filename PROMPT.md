# Edzésapp – projektleírás

## CÉL

Építs nekem egy egyszerű, ingyenes edzésappot saját használatra, amit az iPhone-omon használok edzés közben. Megnyitáskor rögtön mutassa a mai edzést a dátum alapján, a 4 hetes ciklusom aktuális hetéhez igazítva. Mutassa azt is, hogy épp tömegelek vagy szálkásítok, és milyen célokkal.

Csak én használom: nincs regisztráció, nincs szerver, minden adat a telefonomon marad.

## KIINDULÓPONT

- Kész edzéstervem van (Calisthenics Program 4.0 + izomépítő kiegészítések), minden adata lent a MELLÉKLET-ben.
- A mappában még csak ez a PROMPT.md van, kód még nincs.
- Claude Code-dal dolgozom. Nem vagyok programozó: a futtatást, a telepítést és a frissítést lépésről lépésre írd le.
- iPhone-om van, Safarival.
- A program 2026. december 14-én (hétfő) indul, a cél dátuma 2027. május 9.

## MIT TUDJON

**Kötelező**

1. **Mai nap (főképernyő):** dátum, a mai edzés neve, a hét sorszáma és típusa (pl. „6. hét · Terhelés növelése”). Alatta a gyakorlatok blokkokba rendezve: sorozat × ismétlés vagy tartásidő, pihenő, megjegyzés. Az „ÚJ” gyakorlatok legyenek megjelölve. Egy napon több edzés is lehet (szombaton felsőtest és hosszú futás), pihenőnapon pedig ezt írja ki.
2. **Szakasz kártya:** Tömegelés vagy Szálkásítás, hányadik hét a szakaszból, hány nap van hátra. Kalória-, fehérje- és zsírcél, testsúlycél, és egy folyamatjelző a május 9-i célig.
3. **4 hetes ciklus a dátumból:** a kezdődátumtól számolja a hét típusát: 1. Alap / technika, 2. Terhelés növelése, 3. Intenzitás, 4. Könnyített + teszt. Gyakorlatonként lehessen más érték hét-típusonként és a hét sorszáma szerint is (sorozat, ismétlés, megjegyzés), pl. a Nordic az 1–2. héten 2 × 3–4, utána 3 × 4–6. Ha nincs megadva, a könnyített héten a sorozatszám automatikusan ×0,65, kerekítve, legalább 1.
4. **Program fájlból:** az edzésterv egy JSON fájlban legyen (program.json), ezt a MELLÉKLET alapján te készíted el. Az appban legyen „Program betöltése” (JSON feltöltése vagy beillesztése) és „Program exportálása”. Így új tervet újratelepítés nélkül tudok betölteni, és a naplóm megmarad.
5. **Egyszerű napló:** minden gyakorlatnál kipipálhatók a sorozatok, és beírhatom, mi sikerült (súly, ismétlés vagy mp). A gyakorlat mellett látsszon a legutóbbi eredményem, hogy tudjam, mikor emeljek.
6. **Testsúly és derék:** reggeli testsúly napi beírása, a heti átlag és a változás az előző héthez képest, a szakasz céljához mérve. Derékbőség hetente.
7. **Teszt a könnyített héten:** a 4. héten jelenjen meg egy teszt blokk: max tartásidő planche-ban és front leverben, plusz a súlyos húzódzkodás és tolódzkodás legjobb sorozata. Az eredmények mentődjenek, és lássam a korábbiakat.
8. **Lapozás:** előző és következő nap, plusz heti nézet a 7 nappal.
9. **Program előtt és után:** december 14. előtt visszaszámlálás és az első hét előnézete; május 9. után összegzés és új program betöltése.
10. **Offline és főképernyő:** net nélkül is működjön (PWA), és app-ként lehessen kitenni az iPhone főképernyőjére.
11. **Mentés:** minden adat a telefonon legyen (IndexedDB vagy localStorage), és legyen „Adatok exportálása / importálása” JSON-ban biztonsági mentésnek.

**Jó lenne**

- Pihenőidő-számláló: egy sorozat kipipálásakor induljon a gyakorlat pihenőideje, a végén hangjelzéssel.
- Grafikon a heti átlag testsúlyról és a tesztek eredményeiről.
- Rövid megjegyzés edzésenként (pl. „könyök érzékeny”).
- A progressziós szabályok röviden a gyakorlatoknál (lent a MELLÉKLET-ben).

## KORLÁTOK

- Teljesen ingyenes legyen: nincs App Store-díj, előfizetés vagy fizetős szolgáltatás. Ingyenes tárhelyen fusson (pl. GitHub Pages, Netlify vagy Vercel), javasolj egyet.
- Nincs backend, adatbázisszerver, bejelentkezés, reklám és követés.
- Egyszerű, népszerű technológia, amit később Claude Code-dal könnyű módosítani (pl. Vite + React + TypeScript). Felesleges könyvtárat ne használj.
- Ne találj ki edzésadatot: csak a MELLÉKLET gyakorlatai és számai kerüljenek bele. Ami hiányzik, az maradjon szerkeszthető helykitöltő.
- A felület magyar nyelvű legyen.

## PÉLDA

Hangulatában olyan legyen, mint az Apple saját appjai: sok levegő, nagy betűk, kevés szín, egyetlen kiemelő szín. Kövesse a telefon világos vagy sötét módját. Edzés közben egy kézzel is kezelhető legyen, nagy gombokkal.

Ne legyen zsúfolt, mint sok fitneszapp: nincs felesleges menü, nincs pontgyűjtés, nincs közösségi rész.

A főképernyő nagyjából így nézzen ki:

```text
Hétfő, jan. 18.                Tömegelés · 6. hét / 8
6. hét · Terhelés növelése     még 20 nap a szakaszból

HÉTFŐ – Planche max erő + dinamikus
Statikus erő
  Band-assisted full planche  3 × 5–8 mp   2–3 p   legutóbb: 7, 6, 6
  One-leg planche             2 × 3–5 mp   2–3 p   legutóbb: 4, 4
…
Kalória 2900–3300 · Fehérje 140–160 g · Zsír 60–75 g
```

## KÉSZ, HA

- A telefonon megnyitva a mai dátumhoz a jó edzés, a jó hét-típus és a jó szakasz jelenik meg.
- Ezek a dátumok automatikus teszttel is helyesek:
  - 2026. dec. 14. (hétfő): 1. hét, Alap / technika, Tömegelés, planche nap. Dec. 16. (szerda): Nordic 2 × 3–4. Dec. 19. (szombat): HSPU-edzés és hosszú futás.
  - 2027. jan. 7. (csütörtök): 4. hét, Könnyített, kevesebb sorozat és teszt blokk.
  - 2027. febr. 8. (hétfő): 9. hét, Alap / technika, Szálkásítás.
  - 2027. máj. 9. (vasárnap): 21. hét, utolsó nap, végső teszt és fotó.
- A kipipált sorozatok és beírt eredmények bezárás után is megmaradnak, és a következő héten látom a legutóbbi eredményt.
- Repülőgép-módban is megnyílik és működik.
- A főképernyőről app-ként nyílik, saját ikonnal, teljes képernyőn.
- Új program.json betöltése után frissül a terv, a napló megmarad.
- Ingyenes tárhelyen fut, és van magyar nyelvű README a futtatásról, a frissítésről, a programcseréről és a mentésről.

## KIMENET ÉS MUNKAMÓD

1. **Előbb terv:** írd le röviden a stacket, a mappaszerkezetet, a program.json szerkezetét és a képernyőket. Kérdezz, ha valami nem egyértelmű, és csak a jóváhagyásom után kezdj kódolni.
2. **Utána lépésenként:** program.json a MELLÉKLET alapján → dátum- és ciklus-logika tesztekkel → Mai nap képernyő → szakasz kártya → napló → testsúly → PWA és offline → telepítés.
3. Minden lépés végén mondd meg, mit nézzek meg a telefonon vagy a böngészőben.
4. A végén vezess végig, hogyan teszem ki az iPhone főképernyőjére, és hogyan frissítem később a programot.

## MELLÉKLET: a program adatai

**Időzítés**

- Kezdés: 2026-12-14 (hétfő). Vége és végső teszt: 2027-05-09 (vasárnap).
- Tömegelés: 2026-12-14 – 2027-02-07. Kalória: fenntartó + 200–300 kcal (kb. 2900–3300). Fehérje 140–160 g, zsír 60–75 g. Testsúlycél: +0,5–1 kg havonta.
- Szálkásítás: 2027-02-08 – 2027-05-09. Kalória: fenntartó − 400–500 kcal (kb. 2200–2600). Fehérje 140–160 g, zsír 60–75 g. Testsúlycél: −0,3–0,5 kg hetente.
- 4 hetes ciklus: 1. Alap / technika, 2. Terhelés növelése, 3. Intenzitás, 4. Könnyített (30–40%-kal kevesebb sorozat) + teszt. Könnyített hetek: 4., 8., 12., 16., 20.

**Hétfő – Planche max erő + dinamikus (75–90 perc)**

- Bemelegítés: wrist mobility 3 perc; scapula push-up 2 × 10; light planche lean 2 × 10 mp.
- Statikus erő: band-assisted full planche hold (kék gumi) 3 × 5–8 mp, pihenő 2–3 perc; one-leg planche hold 2 × 3–5 mp, 2–3 perc.
- Dinamikus erő: advanced tuck planche push-up 4 × 3–5, 3–4 perc; planche lean 2 × 15–20 mp, 2–3 perc.
- HSPU technika: light HSPU progression 2 × 3–5, 2–3 perc.
- Izomépítés (ÚJ): ferde pados kézisúlyzós nyomás 30° 3 × 8–12, 90 mp; oldalemelés 3 × 12–20, 60 mp.
- Prehab: wrist conditioning 5–8 perc.

**Kedd – Front lever max erő + dinamikus (75–90 perc)**

- Bemelegítés: scapula pull-up 2 × 10; band straight-arm activation 2 × 10; tuck front lever 2 × 5 mp.
- Statikus erő: half-lay front lever hold 4 × 4–6 mp, 2–3 perc; band-assisted full front lever hold 2 × 5–8 mp, 2–3 perc.
- Dinamikus erő: advanced tuck FL pull-up vagy row 4 × 3–5, 3–4 perc; front lever raise 2 × 3–5, 3–4 perc.
- Kiegészítő: band straight-arm pulldown (sárga gumi) 3 × 10–12, 60–90 mp; ÚJ egykezes kézisúlyzós evezés 3 × 8–12 karonként, 90 mp; ÚJ bicepsz kézisúlyzóval 3 × 8–12, 60–90 mp; hollow body hold 2 × 25–35 mp, 60 mp.

**Szerda – Láb: erő (~55 perc)**

- Bemelegítés (7 perc): 2 perc kardió, 90/90 csípőváltás, world's greatest stretch, bokamobilizálás, goblet guggolás alul tartva, RDL üres rúllal.
- Guggolás 3 × 3–5, RIR 2, pihenő 2,5–3 perc (a pihenőben csípőhajlító-nyújtás).
- Felhúzás 3 × 3–5, RIR 2–3, pihenő 2,5–3 perc (a pihenőben 90/90 nyújtás).
- Nordic hamstring curl 3 × 4–6, pihenő 90 mp; az 1–2. héten 2 × 3–4.
- Szuperszett: sissy squat 2 × 8–12 + hátfeszítés 2 × 10–15, a kör végén 60 mp pihenő.
- Szuperszett: egylábas vádliemelés 2 × 8–12 lábanként + Copenhagen plank 2 × 15–30 mp oldalanként, a kör végén 60 mp pihenő.
- Levezetés (4 perc): couch stretch, galambpóz, mély guggolás-tartás.

**Csütörtök – Maximális súlyos erő (75–90 perc)**

- Bemelegítés: shoulder mobility 3 perc; scapula pull-up 2 × 8; könnyű húzódzkodás és tolódzkodás 2 sorozat.
- Nehéz: weighted pull-up 4 × 4–6 (32,5 kg), 3–4 perc; weighted dip 4 × 4–6 (27,5 kg), 3–4 perc.
- ÚJ visszaterhelő: húzódzkodás kb. 15 kg-mal 2 × 8–10, 2 perc; tolódzkodás kb. 10 kg-mal 2 × 8–12, 2 perc.
- Kiegészítő: bodyweight row súlymellénnyel 3 × 8–12, 90 mp; band face pull (lila gumi) 3 × 12–15, 60 mp; biceps curl 2 × 8–12, 60–90 mp; core gyakorlat 2 × 8–12, 60 mp.

**Péntek – Láb: plyometria + sprint (~45–55 perc)**

- Bemelegítés (10 perc): 3 perc ugrókötél, láblendítés, kitörés törzsforgatással, A-skip 2 × 20 m, pogo 2 × 10, 2 felgyorsuló futás 40 m-en.
- Ugrások, 60–90 mp pihenővel: helyből magasugrás vagy dobozra ugrás 3 × 3; helyből távolugrás 3 × 3; oldalirányú szökdelés 2 × 4 oldalanként; bounding 2 × 20 m.
- Sprint, 10 méterenként kb. 1 perc pihenővel: 1–2. hét 6 × 20 m; 3. héttől 6 × 30 m; 4. héttől plusz 2–3 × repülőrajtos 20 m.
- Levezetés (4 perc): séta, vádli- és csípőhajlító-nyújtás.

**Szombat – HSPU erő + skill + állóképesség (75–90 perc)**

- Bemelegítés: wrist mobility 3 perc; shoulder activation 2 × 10; handstand gyakorlás 5 perc.
- HSPU erő: deficit HSPU 4 × 3–6, 3–4 perc.
- Könnyű skill: light planche hold 2 × 6–8 mp; light front lever hold 2 × 6–8 mp; 2–3 perc.
- Állóképesség: bodyweight pull-up 3 × 8–10, 90–150 mp; dip súlymellénnyel 3 × 10–15, 90–150 mp.
- ÚJ: oldalemelés 3 × 15–20, 60 mp.
- Törzs: L-sit 3 × 10–20 mp, 60 mp.
- Levezetés: wrist mobility 5 perc; shoulder mobility 5 perc.

**Szombat – 2. edzés: Hosszú futás (~55 perc)**

- Bemelegítés 3 perc: séta, láblendítés.
- 40–45 perc futás beszélgetős tempóban; a táv hetente legfeljebb 10%-kal nő.
- Levezetés: vádli, couch stretch, adduktor, „4-es” nyújtás.
- Tömegelés alatt ezen a napon +400–600 kcal.

**Vasárnap – Pihenőnap**

- Teljes pihenő.

**Progressziós szabályok**

- Statikus: forma → tartásidő → nehezebb fokozat; +1–2 mp, ha minden sorozat szabályos.
- Dinamikus: 4 × 3 → 4 × 4 → 4 × 5, utána nehezebb fokozat.
- Súlyos és ÚJ gyakorlatok: ha minden sorozatban megvan a felső ismétlésszám 1–2 tartalékkal, jöhet a súlyemelés.
- Állóképesség: az összismétlés fokozatos növelése, 2–3 ismétlés tartalékkal.
