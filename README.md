# PITCH11

A játék nyelve angol. A játék a Pitch11 folytatása. Alap stadion: SDG Stadium.

3D-s, böngészőben futó focijáték (Three.js), gyors meccs a gép ellen. Telefonon (fekvő mód) és gépen is játszható.

**Indítás:** nyisd meg az `index.html`-t böngészőben, vagy kapcsold be a GitHub Pages-t (Settings → Pages → `main` ág).

## Funkciók
- 11 a 11 ellen, 7 kitalált csapat játékosértékelésekkel, 4 nehézségi szint, scripting nélkül
- Felállások (4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 5-3-2), 5 csere, állóképesség, szünet menü
- Passz, mélységi, ívelés, lövés, finesse, kapásból lövés, fejelés, csel, szerelés, becsúszás, kísérgetés
- Les, fault, sárga és piros lap, büntető, szabadrúgás, szöglet, bedobás, kirúgás
- Labdafizika: gravitáció, légellenállás, Magnus-hatás (pörgés), pattanás és gurulás, kapufa és háló
- Játékosfizika: tehetetlenség, fordulási korlát, labdavezetés, testtel takarás, ütközések, átvétel
- Okosabb gépi helyezkedés: védővonal, emberfogás, támogató futások, mélységi indulások
- Generált hangok: közönség, sípszó, rúgás (M: némítás)
- Stadion: kétszintes lelátók tetővel, kb. 13 000 animált néző (gólnál ugrálnak), vendégszektor, LED-reklámtáblák, eredményjelző kivetítők, villanyfények, vakuvillanások, esti égbolt, kopott gyep
- Hangulat: meccs előtti kamerafelvezetés, fénycsóvák, filmes színkezelés, zászlók, molinók, fáklyák és füst, konfetti gólnál, játékvezető és partjelzők, fotósok, alagút
- Grafikai beállítás: alacsony, közepes, magas
- Átvezetők több változatban: meccs előtti felvezetés (4), gólünneplés (5 ünneplés × 3 kamera + szurkolói kép), visszajátszás (4 kameraszög, néha két szögből), félidő és lefújás (2), lapok (2 kamera, piros lapnál levonulás), csere táblával, pontrúgás a rúgó mögül
- Tévés felvezetés: nyitóképernyő (2 változat), meccskártya, 4 nyitókép, bevonulás az alagútból, felsorakozás, mindkét kezdőcsapat felállással, kapitányok
- Levezetés: végeredmény a gólszerzőkkel, 3 változat (kézfogás, tiszteletkör, ünneplés középen), a meccs embere, statisztikák (birtoklás, lövés, passz, szerelés, szöglet, fault, lap)
- Részletes, testreszabható játékosmodellek (ízületek, arc, 7 frizura, 6 hajszín, szakáll, 6 bőrszín, magasság, testalkat, cipőszín, név és mezszám a háton, kapitányi karszalag, kapuskesztyű), szerepkör szerinti alapértékekkel
- 3D játékos alagút: csempés falak, címerek, korlátok, fényes padló, üvegajtók, kijárati fény, kihúzható ponyva; kísérő gyerekek, kabalafigura, kézikamera, erősödő közönségzaj, kézfogás
- Hazai és vendég öltöző (mezek névvel és számmal, padok, taktikai tábla, címer), sajtóterem (szponzorfal, asztal, mikrofonok, kamerák); öltözői jelenet a meccs előtt és félidőben, sajtótájékoztató vagy villáminterjú a meccs után; edzők a kispadnál
- 23 gólöröm; saját gólnál interaktívan, helyfüggő mozdulatokkal (koppintás, nyomva tartás, elhúzás 4 irányba; pálya, szögletzászló, szurkolók, kamera); csapatonként egy sztárnak jellegzetes gólöröme van, ami mindig lejátszódik (pl. ugrás forgással, égre mutatás, karba tett kéz, szív, hasra vetődés, bölcsőringatás, szögletzászló-tánc, cigánykerék, szaltó, telefonhívás, „nem hallak”, „csend”, címer ütögetése, szobor, íjász, robot, fekvőtámasz), játékosonként választható a szerkesztőben
- MotionFlow animációk: rúgásmozdulat lendítéssel, előredőlés sprintnél, bedőlés kanyarban, kapusvetődés, fejkövetés (a játékosok a labdát nézik)
- Instant replay a szünet menüből: utolsó 20 mp, lejátszás/szünet, csúszka, ±5 mp, 0,25–2× sebesség, 6 kamera (közvetítés, szabad körkamera, labda mögül, gólvonal, taktikai, játékoskamera)
- Arcanimáció: pislogás, beszéd közbeni szájmozgás (sajtó, edzői beszéd), kiabálás ünneplésnél, lebiggyedt száj csalódáskor
- FC-stílusú, saját dizájnú főmenü élő stadionháttérrel (bemelegítő játékosok, körbeforgó kamera): HOME csempék, kiemelt játékoskártya, PLAY csapatválasztó kártyákkal, SQUAD játékoskártyák, SETTINGS; új HUD és szünetmenü
- Játékosszerkesztő a menüben (böngészőben mentve)
- Kommentár-feliratok

## Irányítás (gépen)
WASD mozgás · Shift sprint · E passz/szerelés · Space lövés/becsúszás · R mélységi/váltás · F ívelés/kísérgetés · C csel (lövés közben: finesse) · Q váltás · Esc/P szünet

## Offline mód és hibanapló
Az első megnyitás után net nélkül is elindul (`sw.js`). A 3D motor (Three.js r128, MIT) és a betűk (Barlow Condensed, OFL) a `vendor` mappában vannak. Ha új fájl kerül a játékba, a `sw.js` CORE listájába is fel kell venni, és a `C` verziót növelni. SETTINGS → COPY DIAGNOSTICS: a telefon adatai, az FPS és a hibák a vágólapra.

## Teljes képernyő
A töltés végén a TAP TO PLAY érintés kapcsolja be (a böngészők csak érintésre engedik). Telepítve (böngésző menü → Hozzáadás a kezdőképernyőhöz) rögtön teljes képernyőn, fekvő nézetben indul.

## Irányítás (telefonon)
Bal oldalt lebegő joystick, jobb oldalt 4 gomb.

| Gomb | Koppintás / tartás | Fel | Balra | Le | Jobbra |
|---|---|---|---|---|---|
| PASS | rövid passz | ívelt | erős, lapos | passz és indulás | – |
| T-PASS | mélységi | ívelt mélységi | külsős | – | külsős ívelt |
| SHOOT | lövés (tartva erősebb) | emelés | csavart | lapos | külsős |
| DASH | tartva sprint | megtolás | sarkas csel | társak indítása | szivárványcsel |

Védekezésnél: SWITCH (koppintás: legjobb helyzetű védő; húzás: az abban az irányban lévő társ, középre visszahúzva mégse), SLIDE (becsúszás), 2ND DEF (második védő, felfelé húzva a kapus kifut), TACKLE (tartva rátámad és szerel, balra húzva kísérget).

**Autoplay:** az AUTO gomb (gépen G) teljesen átadja a játékot a gépnek; ha hozzáérsz az irányításhoz, azonnal te játszol. **Movement assist** (SETTINGS): ha elengeded a joystickot, a játékosod magától a labdára fut, védekezésnél a labdás és a kapu közé áll és kísérget.

**Játékosváltás (SETTINGS → Player switching):** Auto = mindig a legjobb helyzetű védő; Semi-auto = csak szabad labdánál vált; Manual = csak a SWITCH gombra.

## Csapatok importálása (CSV)
Menü → „Csapatok importálása (CSV)”. A böngésző megjegyzi; „Alap csapatok” visszaállít. GitHub Pages alatt az `index.html` mellé tett `teams.csv` automatikusan betöltődik.

Oszlopok (`;` vagy `,` elválasztó, fejléc kötelező; minta: `pitch11_csapatok_minta.csv`):
`csapat;rovid;szin;nadrag;szam_szin;poszt;mezszam;nev;ovr;tempo;loves;passz;vedekezes;kapus;magassag;testalkat;borszin;frizura;hajszin;szakall;cipo;kapitany;golorom`

- Csapatonként az első 11 sor a kezdő (sorrend: kapus, védők, középpályások, támadók), a további legfeljebb 7 a kispad. A csapat színeit az első sor adja (`#rrggbb`).
- Csak a `csapat` és a `nev` kötelező; ami üres, azt a játék az `ovr` alapján tölti ki.
- `borszin`, `frizura`, `hajszin`, `szakall`, `cipo`, `golorom`: a játékban látható nevek (pl. „Afro”, „Szív”) vagy sorszám. `kapitany`: igen/üres.

## Beépített játékoskeret
247 licencelt játékos (köztük 11 legenda) a valódi klubjuk szerint csoportosítva, leíró, angol (város + szín) csapatnévvel és saját, általános pajzsos címerrel (a mezszín a klub hagyományos színeit követi). Az 5-nél kevesebb játékossal szereplő klubok játékosai 4 „World XI” csapatba kerültek, a legendák a „Legends XI”-be. A hiányzó posztokat kitalált játékosok töltik ki. A valódi klub a Játékosszerkesztőben adatként látszik.
Frissítés: `pdftotext -raw players.pdf players.txt && python3 tools/roster.py players.txt tools/roster.json`, majd a JSON az `index.html` `rosterData` blokkjába kerül.

## Külső grafikai elemek
- assets/grass_diff.jpg, grass_nor.jpg: Poly Haven „Leafy Grass” (CC0)
- assets/jersey_nor.jpg: Poly Haven „Cotton Jersey” (CC0)
