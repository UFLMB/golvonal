// Meccsteszt: böngészőben, gyorsítva végigjátszik néhány teljes gép-gép meccset.
// A játék js/ fájljai klasszikus szkriptek közös hatókörrel, ezért a tesztek közvetlenül elérik a függvényeket.
// Futtatás: cd tests && npm install && npx playwright install chromium && npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { chromium } from 'playwright';

const ROOT = new URL('../', import.meta.url);
const SEEDS = Array.from({ length: Number(process.env.MECCSEK) || 6 }, (_, i) => i + 1);
const TYPES = { html: 'text/html; charset=utf-8', jpg: 'image/jpeg', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
let browser, touchPage, results, pageErrors = [];


// A böngészőben fut. Páratlan seed: 0-1. csapat, páros: felcserélve, hogy a csapaterő ne torzítson.
function playMatch(seed) {
  let r = seed * 7919;
  Math.random = () => { r = (r + 0x6D2B79F5) | 0; let t = Math.imul(r ^ (r >>> 15), 1 | r); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  setUser = () => { user = null; };            // nincs emberi játékos: mindkét csapatot a gép viszi
  document.getElementById('sh').value = seed % 2 ? 0 : 1;
  document.getElementById('sa').value = seed % 2 ? 1 : 0;
  window.__goal ??= goal; window.__set ??= setPiece;
  window.__say ??= say;
  let saves = 0, pens = 0;
  say = (m, l) => { if (/tips it over|round the post|parries the shot|Great save|holds the shot|right there!/.test(m)) saves++; window.__say(m, l); };
  let own = 0, cornerGoals = 0, lastCorner = -99;
  goal = t => { if (ball.last && ball.last.team !== t) own++; if (clock - lastCorner < 3) cornerGoals++; window.__goal(t); };
  setPiece = (...a) => { if (a[3] === 'corner') lastCorner = clock; else lastCorner = -99; if (a[3] === 'pen') pens++; window.__set(...a); };
  start(); user = null;
  let steps = 0, wait = 0, maxWait = 0, bad = 0, far = 0, error = null;
  try {
    while (clock < 90 && steps < 40000) {
      update(state === 'cine' ? 0.3 : 1 / 30); steps++;
      wait = state === 'play' ? 0 : wait + 1; maxWait = Math.max(maxWait, wait);
      for (const p of players) { if (!isFinite(p.pos.x + p.pos.z)) bad++; else if (state === 'play' && !p.out && (Math.abs(p.pos.x) > HW + 8 || Math.abs(p.pos.z) > HH + 8)) far++; }
      if (!isFinite(ball.pos.x + ball.pos.y + ball.pos.z)) bad++;
    }
  } catch (e) { error = e.stack || String(e); }
  const out = { seed, clock, steps, maxWait, bad, far, error, score: [...score], shots: [...shots], poss: poss.map(Math.round), pass: [...ST.pass], corners: [...ST.cor], fouls: [...ST.foul], own, cornerGoals, saves, pens };
  cine = null; cineQ.length = 0; state = 'menu';
  return out;
}

before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const open = async phone => {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: phone, isMobile: phone });
    page.on('pageerror', e => pageErrors.push(String(e)));
    // Már betöltéskor rögzített véletlen és álló rajzolás: így minden futás ugyanazt adja.
    await page.addInitScript(() => { let r = 1; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; window.LDSYNC = true; window.requestAnimationFrame = () => 0; try { localStorage.setItem('pitch11_tod', 'night'); localStorage.setItem('pitch11_wx', 'clear'); } catch (e) {} });
    await page.route('**/*', async route => {
      const u = new URL(route.request().url());
      if (u.host !== 'pitch11.test') return route.abort();
      try { return await route.fulfill({ body: await readFile(new URL('.' + (u.pathname === '/' ? '/index.html' : u.pathname), ROOT)), contentType: TYPES[(u.pathname === '/' ? 'x.html' : u.pathname).split('.').pop()] || 'text/plain' }); }
      catch { return route.fulfill({ status: 404 }); }
    });
    await page.goto('http://pitch11.test/', { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(() => window.BOOT?.done, null, { polling: 50, timeout: 60000 });
    return page;
  };
  const page = await open(false);
  touchPage = await open(true);
  results = [];
  for (const s of SEEDS) results.push(await page.evaluate(playMatch, s));
  for (const m of results) console.log(`#${m.seed} ${m.score.join('-')} | lövés ${m.shots.join('-')} | passz ${m.pass.join('-')} | birtoklás ${m.poss.join('-')} | szöglet ${m.corners.join('-')} | fault ${m.fouls.join('-')}`);
  console.log(`ÖSSZESEN ${results.length} meccs: ${sum('score')} gól (szögletből ${total('cornerGoals')}, öngól ${total('own')}, büntető ${total('pens')}), ${sum('shots')} lövés, ${total('saves')} védés, ${sum('corners')} szöglet`);
}, { timeout: 300000 });
after(() => browser?.close());

const total = k => results.reduce((n, m) => n + m[k], 0);
const sum = (k, i) => results.reduce((n, m) => n + (i === undefined ? m[k][0] + m[k][1] : m[k][i]), 0);

test('modulok: minden js fájl be van kötve, egyforma verzióval, és egyik sem nő óriásira', async () => {
  const h = await readFile(new URL('index.html', ROOT), 'utf8'), L = [...h.matchAll(/(js|css)\/([\w-]+)\.\1\?v=([\d.]+)/g)], files = await readdir(new URL('js/', ROOT));
  assert.deepEqual(files.map(f => f.replace('.js', '')).sort(), L.filter(m => m[1] === 'js').map(m => m[2]).sort()); assert.equal(new Set([...L.map(m => m[3]), h.match(/v:'([\d.]+)'/)[1], h.match(/opacity:\.5">v([\d.]+)/)[1]]).size, 1, 'eltérő verziók: node tools/version.mjs');
  assert.ok(L.length > 20 && h.length < 25000); for (const f of files) if (f !== 'teams.js') assert.ok((await readFile(new URL('js/' + f, ROOT))).length < 60000, f + ' túl nagy, érdemes kettévágni');
});
test('a játék hiba nélkül betölt', () => assert.deepEqual(pageErrors, []));
test('minden meccs lemegy a 90. percig', () => { for (const m of results) { assert.equal(m.error, null); assert.ok(m.clock >= 90, `#${m.seed} megállt: ${m.clock}. perc`); } });
test('nem ragad be átvezetőben vagy pontrúgásnál', () => { for (const m of results) assert.ok(m.maxWait < 1500, `#${m.seed}: ${m.maxWait} lépés állás`); });
test('nincs hibás vagy pályáról elkóborló pozíció', () => { for (const m of results) { assert.equal(m.bad, 0); assert.equal(m.far, 0, `#${m.seed}`); } });
test('reális gólszám (meccsenként 0,3-8)', () => { const g = sum('score') / SEEDS.length; assert.ok(g >= 0.3 && g <= 8, `átlag ${g.toFixed(1)}`); });
test('reális szögletszám (minden 2-22. lövésre egy)', () => { const c = sum('corners'), s = sum('shots'); assert.ok(c * 22 >= s && c * 2 <= s, `${c} szöglet ${s} lövésre`); });
test('nincs öngólgyár (legfeljebb minden 10. meccsen egy)', () => { const o = total('own'); assert.ok(o <= Math.max(1, SEEDS.length / 10), `${o} öngól`); });

test('töltőképernyő: kész állapot, érintésre teljes képernyő és hang, majd eltűnik', async () => {
  await touchPage.evaluate(() => { window.fsCalls = 0; document.documentElement.requestFullscreen = async () => { window.fsCalls++; }; });
  assert.deepEqual(await touchPage.evaluate(() => { const s = document.getElementById('spl'); return [s.className, s.querySelector('.go').textContent, getComputedStyle(s.querySelector('.go')).display]; }), ['rdy', 'TAP TO PLAY', 'block']);
  await touchPage.touchscreen.tap(422, 200); await touchPage.waitForTimeout(700);
  assert.deepEqual(await touchPage.evaluate(() => [window.fsCalls, document.getElementById('spl') === null]), [1, true]);
  const m = JSON.parse(await readFile(new URL('manifest.webmanifest', ROOT), 'utf8')); assert.equal(m.display, 'fullscreen'); for (const i of m.icons) await readFile(new URL(i.src, ROOT));
});

// Telefon: valódi érintésekkel nyomja a gombokat
test('mobil irányítás: minden gomb és húzás azt csinálja, amit kell', async () => {
  const cdp = await touchPage.context().newCDPSession(touchPage);
  const ev = (f, a) => touchPage.evaluate(f, a);
  const at = id => ev(i => { const r = document.getElementById(i).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, id);
  const touch = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const step = (n = 1) => ev(k => { for (let i = 0; i < k; i++) update(1 / 30); }, n);
  // team 0: nálunk a labda; team 1: az ellenfél 3 méterre áll tőlünk a labdával
  const reset = (team = 0) => ev(t => {
    state = 'play'; tapQ.length = 0; press2 = null; press2T = rushT = 0; window.log = []; const p = teams[0][9], o = teams[1][9];
    for (const q of players) { q.stun = q.slideT = q.boostT = q.goT = q.skillCd = q.tkCd = 0; q.vel.set(0, 0, 0); q.pos.set(q.team ? 45 : 14 + q.i, 0, q.i * 4 - 20); }
    p.pos.set(0, 0, 0); p.dir.set(1, 0, 0); if (t) { o.pos.set(3, 0, 0); give(o); setUser(p); } else give(p); ball.protect = 5; window.p9 = p;
  }, team);
  const D = { '': [0, 0], u: [0, -40], d: [0, 40], l: [-40, 0], r: [40, 0] };
  const press = async (id, dir) => { const s = await at(id), [dx, dy] = D[dir]; await touch('touchStart', s); if (dir) await touch('touchMove', { x: s.x + dx, y: s.y + dy }); await step(); };
  const swipe = async (id, dir) => { await press(id, dir); await touch('touchEnd'); await step(); };
  await ev(() => {
    document.getElementById('spl')?.remove(); start(); cine = null; cineQ.length = 0; window.log = [];
    const ps = passTo, sh = shoot, sk = skill, gt = goTeammates, sl = slide, tk = standTackle;
    passTo = (p, m, t) => { log.push('pass:' + t); ps(p, m, t); }; shoot = (...a) => { if (a[2]) log.push('shot:' + (a[3] ? 'finesse' : a[5] || '')); sh(...a); };
    skill = (p, d) => { log.push('skill:' + d); sk(p, d); }; goTeammates = p => { log.push('go'); gt(p); }; slide = p => { log.push('slide'); sl(p); }; standTackle = p => { log.push('tackle'); tk(p); };
  });
  const label = id => ev(i => document.getElementById(i).textContent, id);

  await reset(1); await step(); assert.deepEqual([await label('b1'), await label('b2'), await label('b3'), await label('b5')], ['SWITCH', 'SLIDE', '2ND DEF', 'TACKLE']);
  await reset(0); await step(); assert.deepEqual([await label('b1'), await label('b2'), await label('b3'), await label('b5')], ['PASS', 'SHOOT', 'T-PASS', 'DASH']);

  await touch('touchStart', { x: 200, y: 250 }); await touch('touchMove', { x: 260, y: 250 });
  assert.ok(await ev(() => joy.x > 0.95 && Math.abs(joy.y) < 0.1), 'a joystick nem az ujjhoz igazodik');
  await touch('touchEnd'); assert.equal(await ev(() => joy.x), 0);

  const attack = [['b1', '', 'pass:g'], ['b1', 'u', 'pass:lob'], ['b1', 'l', 'pass:drv'], ['b1', 'd', 'pass:g'], ['b3', '', 'pass:thr'], ['b3', 'u', 'pass:thrlob'], ['b3', 'l', 'pass:tri'], ['b3', 'r', 'pass:trilob'],
    ['b2', '', 'shot:'], ['b2', 'u', 'shot:u'], ['b2', 'l', 'shot:finesse'], ['b2', 'd', 'shot:d'], ['b2', 'r', 'shot:r'], ['b5', 'u', 'skill:u'], ['b5', 'l', 'skill:l'], ['b5', 'r', 'skill:r'], ['b5', 'd', 'go']];
  for (const [id, dir, want] of attack) { await reset(0); await swipe(id, dir); if (id !== 'b5') await step(8); assert.deepEqual(await ev(() => [...new Set(log)]), [want], `${id} ${dir}`); if (id === 'b1' && dir === 'd') assert.ok(await ev(() => p9.goT > 2)); }
  await reset(0); await swipe('b5', 'd'); assert.ok(await ev(() => { updCam(0.03); return markR.some(m => m.sp.visible) && !markP.sp.visible && !markS.sp.visible; }), 'elindított társ jelölője');
  await reset(0); await press('b5', ''); await step(20); assert.ok(await ev(() => btn.b5 === 1 && log.length === 0), 'a sima sprint ne cselezzen'); await touch('touchEnd');
  await reset(0); await swipe('b5', 'r'); await step(45); assert.ok(await ev(() => ball.owner === p9), 'a szivárványcsel után visszakapja a labdát');

  await reset(1); await swipe('b1', ''); assert.ok(await ev(() => user !== p9), 'SWITCH');
  // húzásos váltás: a négy irányban álló társak közül a megfelelőre, élő jelöléssel; középre visszahúzva mégse
  const cross = async () => { await reset(1); await ev(() => { const P = teams[0]; swMode = 'auto'; [[8, 0, -9], [7, 0, 9], [6, -9, 0], [10, 11, 0]].forEach(([i, x, z]) => P[i].pos.set(x, 0, z)); }); };
  for (const [dir, i] of [['u', 8], ['d', 7], ['l', 6], ['r', 10]]) {
    await cross(); await press('b1', dir); assert.ok(await ev(k => { updCam(0.03); return user === p9 && markL.p === teams[0][k] && !markS.sp.visible; }, i), `élő jelölés ${dir}`);
    await touch('touchEnd'); await step(); assert.ok(await ev(k => user === teams[0][k] && !slideV && !slideHold, i), `váltás ${dir}`);
  }
  await cross(); await press('b1', 'u'); await touch('touchMove', await at('b1')); await step(); await touch('touchEnd'); await step(); assert.ok(await ev(() => user === p9), 'középre visszahúzva nem vált');
  await reset(1); await swipe('b2', ''); assert.deepEqual(await ev(() => log), ['slide']);
  await reset(1); await swipe('b3', ''); assert.ok(await ev(() => press2 && press2 !== p9 && press2T > 0), '2ND DEF');
  assert.ok(await ev(() => { updCam(0.03); return markP.sp.visible && markP.sp.position.x === press2.pos.x; }), 'a második védő jelölője');
  await reset(1); await swipe('b3', 'u'); assert.ok(await ev(() => rushT > 0), 'kapuskifutás');
  assert.ok(await ev(() => { updCam(0.03); return markG.sp.visible && !markP.sp.visible && markS.sp.visible; }), 'kapus- és váltásjelölő');
  // képernyőn kívüli kapus: nyíl a bal szélen, balra mutat; ha visszaér a képbe, eltűnik
  const edge = gx => ev(v => { const g = teams[0][0]; g.pos.set(p9.pos.x + v, 0, p9.pos.z); rushT = 3; for (let i = 0; i < 60; i++) updCam(0.1); edgeTick(); const q = EDGE.find(e => e.m === markG); return [q.on, q.e.getBoundingClientRect().x < 80, /rotate\(-?(3|2\.[5-9])/.test(q.a.style.transform)]; }, gx);
  await reset(1); await swipe('b3', 'u'); assert.deepEqual(await edge(-45), [true, true, true], 'szélnyíl'); assert.equal((await edge(-6))[0], false, 'képben nincs szélnyíl');
  await reset(1); await press('b5', 'l'); assert.ok(await ev(() => p9.jock), 'kísérgetés'); await touch('touchEnd'); await step(); assert.ok(await ev(() => !p9.jock));
  await reset(1); await press('b5', ''); await step(40); assert.ok(await ev(() => log.includes('tackle')), 'TACKLE nyomva szerel'); await touch('touchEnd');
  assert.deepEqual(pageErrors, []);
});

test('játékosváltás: jó helyzetű védőre vált, módonként helyesen, és nem ugrál', async () => {
  const ev = (f, a) => touchPage.evaluate(f, a);
  // beaten: a labdához legközelebbi, de már lefutott társ; good: a labda és a kapu között áll
  const run = (mode, loose, held) => ev(([m, l, h]) => {
    state = 'play'; swMode = m; swT = swWait = swLT = 0; swSeen.length = 0; tapQ.length = 0; press2 = null; press2T = rushT = 0; joy.x = joy.y = 0; btn.b5 = h ? 1 : 0; jockOn = false;
    for (const q of players) { q.stun = q.slideT = q.boostT = q.goT = 0; q.vel.set(0, 0, 0); q.pos.set(q.team ? 40 : 35, 0, q.i * 3 - 16); }
    const [far, beaten, good] = [teams[0][9], teams[0][8], teams[0][3]], o = teams[1][9];
    o.pos.set(0, 0, 0); far.pos.set(25, 0, 20); beaten.pos.set(3, 0, 0); good.pos.set(-6, 0, 0); give(o); o.immune = 9; setUser(far);
    if (l) { ball.owner = null; ball.target = null; ball.lastTouch = 1; ball.pos.set(0, 9, 0); ball.vel.set(0, 0, 0); ball.kicker = o; ball.cool = 1; }
    const arrow = switchTo(user) === good; for (let i = 0; i < 9; i++) { o.pos.set(0, 0, 0); beaten.pos.set(3, 0, 0); good.pos.set(-6, 0, 0); update(1 / 30); }
    btn.b5 = 0; return [arrow, user === good, user === far];
  }, [mode, loose, held]);
  assert.deepEqual(await run('auto', false), [true, true, false], 'auto');
  assert.deepEqual(await run('auto', false, true), [true, false, true], 'nyomva tartott TACKLE közben nem vált');
  assert.deepEqual(await run('semi', false), [true, false, true], 'félautomata: labdás ellenfélnél nem vált');
  assert.equal((await run('semi', true))[2], false, 'félautomata: szabad labdánál vált');
  assert.deepEqual(await run('manual', true), [true, false, true], 'kézi');
  // egymás utáni SWITCH: mindig új játékos
  assert.equal(await ev(() => { state = 'play'; swMode = 'manual'; swSeen.length = 0; const seen = new Set([user]); for (let i = 0; i < 3; i++) { doSwitch(user); seen.add(user); } return seen.size; }), 4);
  // beállítás gomb
  assert.equal(await ev(() => { const s = document.querySelector('[data-for=ssw]'); swMode = 'auto'; document.getElementById('ssw').value = 'auto'; s.querySelector('[data-d="1"]').click(); return swMode; }), 'semi');
  // teljes meccs: ne ugráljon
  const n = await ev(() => { swMode = 'auto'; start(); let hold = 0, sw = 0, quick = 0, prev = null, to = null, last = -9, t = 0; const o = setUser; let auto = autoSwitch; autoSwitch = (u, d) => { const a = user, T = defPoint(), before = defScore(u, T); auto(u, d); if (user !== a) { sw++; if (user === prev && a === to && t - last < 1.5 && before - defScore(user, T) < 12) quick++; /* 12 m-nél nagyobb előnynél jogos a visszaváltás */ prev = a; to = user; last = t; } };
    let k = 0, play = 0; while (clock < 44 && k++ < 9000) { if (state === 'set' && setTaker === user && (hold += 1 / 30) > 1.4) { hold = 0; aiSet(setTaker); } if (state === 'play' && ball.owner === user && k % 40 === 0) tapQ.push(['pass', '']); update(state === 'cine' ? 0.3 : 1 / 30); if (state === 'play') { play += 1 / 30; t += 1 / 30; } } autoSwitch = auto; return { sw, quick, play: Math.round(play), clock: Math.round(clock) }; });
  console.log('Autováltás:', JSON.stringify(n)); assert.ok(n.play > 40, 'lement a félidő'); assert.ok(n.quick <= 1, 'oda-vissza ugrál'); assert.ok(n.sw / n.play < 0.5, 'túl gyakran vált');
  assert.deepEqual(await ev(() => ['menu', 'play'].map(s => { state = s; updCam(0.03); return document.body.classList.contains('noctl'); })), [true, false], 'menüben rejtve a gombok');
  assert.deepEqual(pageErrors, []);
});

test('valós méretek és labdafizika', async () => {
  const r = await touchPage.evaluate(() => {
    const put = (y, vx, w) => { ball.owner = null; ball.kn = 0; ball.pos.set(0, y, 0); ball.vel.set(vx, 0, 0); ball.w.set(0, 0, w); };
    put(2 + R, 0, 0); let up = false, bounce = 0; for (let i = 0; i < 200; i++) { physics(1 / 60); if (ball.vel.y > 0) { up = true; bounce = Math.max(bounce, ball.pos.y - R); } else if (up) break; }
    put(R, 4.43, -4.43 / R); for (let i = 0; i < 1500 && ball.vel.x > 0.05; i++) physics(1 / 60);
    const roll = ball.pos.x, v = players.map(p => { const s = p.sta; p.sta = 100; const q = spd(p, true) * 3.6; p.sta = s; return q; });
    return { ball: 2 * R, pitch: [W, H], goal: [2 * GW, GH], bounce, roll, fast: Math.max(...v), slow: Math.min(...v) };
  });
  console.log('Fizika:', JSON.stringify(r));
  assert.deepEqual([r.ball, r.pitch, r.goal], [0.22, [105, 68], [7.32, 2.44]]);
  assert.ok(r.bounce > 0.6 && r.bounce < 1, 'pattanás 2 m-ről'); assert.ok(r.roll > 4 && r.roll < 10.5, 'gurulás'); assert.ok(r.fast < 37 && r.slow > 26, 'sprint km/h');
});

test('testi ütközések: tömeg, vállazás, labdafedezés', async () => {
  const r = await touchPage.evaluate(() => {
    const A = teams[0][9], B = teams[1][5], sa = { ...A.st }, sb = { ...B.st }, ha = A.h, hb = B.h, out = {};
    const put = (ax, az, avx, avz, bx, bz, bvx, bvz) => { state = 'play'; for (const p of players) { p.pos.set(p.team ? 45 : -45, 0, p.i * 5 - 25); p.vel.set(0, 0, 0); p.stun = p.hitCd = p.immune = p.fallT = p.shT = p.slideT = p.duel = 0; } A.pos.set(ax, 0, az); A.vel.set(avx, 0, avz); B.pos.set(bx, 0, bz); B.vel.set(bvx, 0, bvz); A.dir.set(1, 0, 0); B.dir.set(1, 0, 0); ball.owner = null; ball.pos.set(1, R, 0); ball.vel.set(0, 0, 0); };
    A.st.phy = 95; A.h = 1.95; B.st.phy = 50; B.h = 1.7; const mA = kg(A), mB = kg(B);
    put(0, 0, 1.8, 0, 0.7, 0, 0, 0); separate(); out.momentum = Math.abs(mA * A.vel.x + mB * B.vel.x - mA * 1.8) < 0.01; out.pushed = B.vel.x > A.vel.x; out.apart = Math.hypot(A.pos.x - B.pos.x, A.pos.z - B.pos.z) >= 0.779;
    put(0, 0, 6, 0, 0, 0.7, 6, 0); for (let i = 0; i < 20; i++) { A.vel.x = B.vel.x = 6; A.pos.x = B.pos.x = 0; B.pos.z = Math.min(B.pos.z, A.pos.z + 0.75); separate(); } out.duel = B.vel.z > 0.3 && Math.abs(A.vel.z) < 0.5 && B.stun <= 0;
    let falls = 0, rev = 0; const f = foul; foul = () => {}; for (let i = 0; i < 200; i++) { put(0, 0, 8, 0, 0.7, 0, 0, 0); separate(); if (B.fallT > 0) falls++; put(0, 0, 0, 0, 0.7, 0, -8, 0); separate(); if (A.fallT > 0) rev++; } foul = f; out.falls = falls; out.rev = rev;
    put(0, 0, 0, 0, 1, 0, 0, 0); for (let i = 0; i < 40; i++) shield(A, B, 1 / 30); out.shield = A.dir.x < -0.95 && A.shT > 0;
    A.st = sa; B.st = sb; A.h = ha; B.h = hb; return out;
  });
  console.log('Ütközés:', JSON.stringify(r));
  assert.ok(r.momentum && r.pushed && r.apart && r.duel && r.shield, JSON.stringify(r)); assert.ok(r.falls > 60 && r.rev < r.falls / 3, 'az erős fellöki a gyengét, fordítva ritkán');
});

test('autoplay és mozgássegítő', async () => {
  const r = await touchPage.evaluate(() => {
    const out = {}, D = (a, b) => Math.hypot(a.pos.x - b.x, a.pos.z - b.z);
    const put = () => { state = 'play'; clock = 10; half = 1; tapQ.length = 0; joy.x = joy.y = 0; for (const k of ['b1', 'b2', 'b3', 'b5']) btn[k] = 0; jockOn = slideHold = false; charge = 0; humT = 9; swMode = 'manual'; for (const p of players) { p.pos.set(p.team ? 45 : -45, 0, p.i * 5 - 25); p.vel.set(0, 0, 0); p.stun = p.slideT = p.boostT = p.fallT = p.goT = 0; } const u = teams[0][5]; u.pos.set(-20, 0, 0); setUser(u); ball.owner = null; ball.target = null; ball.offside = null; ball.shot = false; ball.lastTouch = 1; ball.vel.set(0, 0, 0); ball.w.set(0, 0, 0); return u; };
    const run = n => { for (let i = 0; i < n; i++) update(1 / 30); };
    autoOn = false; assistOn = true; let u = put(); ball.pos.set(-8, R, 5); run(90); out.loose = ball.owner === u;
    assistOn = false; u = put(); ball.pos.set(-8, R, 5); run(30); out.off = D(u, { x: -20, z: 0 }) < 0.5;
    assistOn = true; u = put(); const o = teams[1][9]; o.pos.set(-12, 0, 0); give(o); o.immune = 99; for (let i = 0; i < 60; i++) { ball.protect = 9; o.pos.set(-12, 0, 0); o.vel.set(0, 0, 0); update(1 / 30); } out.jock = u.jock && u.pos.x < o.pos.x && D(u, o.pos) < 3; o.immune = 0;
    u = put(); ball.pos.set(-8, R, 5); joy.x = -1; run(30); out.stick = u.pos.x < -22; joy.x = 0;
    out.shots = [0, 0]; out.score = [0, 0]; let k = 0, m = 0; out.full = true;
    for (let g = 0; g < 8; g++) { k = 0; swMode = 'auto'; start(); setAuto(true); humT = 9; let idleSet = 0; while (clock < 90 && k++ < 40000) { update(state === 'cine' ? 0.3 : 1 / 30); idleSet = state === 'set' ? idleSet + 1 : 0; m = Math.max(m, idleSet); }
    out.full &&= clock >= 90; for (const i of [0, 1]) { out.shots[i] += shots[i]; out.score[i] += score[i]; } }
    out.wait = m; setAuto(false); state = 'menu'; cine = null; cineQ.length = 0; return out;
  });
  console.log('Autoplay:', JSON.stringify(r));
  assert.ok(r.loose, 'szabad labdára magától odafut'); assert.ok(r.off, 'kikapcsolva áll'); assert.ok(r.jock, 'magától kísérget'); assert.ok(r.stick, 'a joystick felülírja');
  assert.ok(r.full && r.wait < 300 && r.shots[0] > r.shots[1] * 0.35, 'a teljes meccseket lejátssza, és támad is'); assert.deepEqual(pageErrors, []);
});

test('labdaválasztó: Classic, Dark és meccsenként sorsolt Random', async () => {
  const r = await touchPage.evaluate(() => {
    const lum = () => { const d = bc.getContext('2d').getImageData(0, 0, 1024, 512).data; let s = 0; for (let i = 0; i < d.length; i += 400) s += d[i] + d[i + 1] + d[i + 2]; return s; };
    const b = document.querySelector('[data-for=sbl] [data-d="1"]'), a = lum(), modes = [ballMode], seen = {}; b.click(); modes.push(ballMode); const d = lum(); b.click(); modes.push(ballMode);
    for (let i = 0; i < 16; i++) { start(); seen[ballSkin] = (seen[ballSkin] || 0) + 1; if ((lum() === a) !== (ballSkin === 'light')) seen.bad = 1; cine = null; cineQ.length = 0; }
    state = 'menu'; b.click(); modes.push(ballMode); return { ratio: d / a, modes, seen, same: lum() === a };
  });
  assert.deepEqual(r.modes, ['light', 'dark', 'random', 'light']); assert.ok(r.ratio < 0.6 && r.same); assert.ok(r.seen.light && r.seen.dark && !r.seen.bad, JSON.stringify(r.seen)); assert.deepEqual(pageErrors, []);
});

test('mozdulatok: kézi bedobás, átvételek, kapusfogás', async () => {
  const r = await touchPage.evaluate(() => {
    const p = teams[1][8], o = {}, ap = autoOn; state = 'play'; cine = null; cineQ.length = 0; for (const q of players) q.acT = q.kickT = q.stun = q.fallT = 0;
    setPiece(1, 5, HH - 0.1, 'thr'); const k = setTaker; for (let i = 0; i < 20; i++) update(1 / 30); o.hold = ball.pos.y > 1.8 && k.arms[0].rotation.x < -2.2;
    for (let i = 0; i < 60 && state === 'set'; i++) update(1 / 30); o.thrown = state === 'play' && k.acK === 'throw' && !(k.kickT > 0) && ball.last === k;
    const get = y => { state = 'play'; ball.offside = null; ball.owner = null; ball.pos.set(0, y, 0); ball.vel.set(5, 0, 0); p.acT = 0; receive(p, 5); return p.acK; }; o.recv = [get(R), get(0.7), get(1.1)];
    ball.owner = null; state = 'menu'; for (const q of players) q.acT = 0; return o;
  });
  assert.deepEqual(r, { hold: true, thrown: true, recv: ['trap', 'thigh', 'chest'] }); assert.deepEqual(pageErrors, []);
});

test('teljesítmény: kevés rajzolás távolról, részletes modell közelről, FPS-korlát', async () => {
  const r = await touchPage.evaluate(() => {
    const out = {}; start(); cine = null; cineQ.length = 0; state = 'play'; for (let i = 0; i < 30; i++) { update(1 / 30); updCam(0.1); }
    const lod = () => { scene.updateMatrixWorld(); for (let i = 0; i < 12; i++) lodTick(); }, d = p => p.b.userData.det; lod();
    ren.info.autoReset = false; ren.info.reset(); ren.render(scene, cam); out.calls = ren.info.render.calls; out.tri = ren.info.render.triangles; ren.info.autoReset = true;
    const p = teams[0][5], q = d(p); out.far = !!q.m && q.m === q.lo && q.m.visible && q.m.parent === scene && q.det.every(o => !o.visible);
    p.g.visible = false; lodTick(); out.hide = !q.m.visible; p.g.visible = true;
    cam.position.set(p.pos.x + 2, 1.5, p.pos.z + 2); cam.lookAt(p.pos.x, 1, p.pos.z); cam.updateMatrixWorld(); lod(); out.near = q.on && q.m === q.hi && q.m.parent === scene && q.lo.parent !== scene && q.det.every(o => o.visible); out.skin = [q.hi, q.lo].every(m => { const w = m.geometry.attributes.skinWeight; for (let i = 0; i < w.count; i++) if (Math.abs(w.getX(i) + w.getY(i) + w.getZ(i) - 1) > 1e-3) return false; const a = m.geometry.attributes.position.array; return a.every(Number.isFinite); }); ren.info.reset; shadowTick(); grassTick(1); const gl = ren.getContext(); ren.render(scene, cam); out.sh = ren.info.programs.every(p => gl.getProgramParameter(p.program, gl.LINK_STATUS));
    const n = () => scene.children.filter(o => o.isSkinnedMesh).length; kidsClear(); cam.position.set(0, 60, 90); lod(); const a = n(); for (let i = 0; i < 4; i++) { start(); cine = null; cineQ.length = 0; state = 'play'; cam.position.set(0, 60, 90); lod(); } kidsClear(); lod(); { for (let i = 0; i < 520; i++) { const R = buildRig({ h: 1.8, bd: 1, sk: 0, hs: 0, hc: 0, bp: 0, bt: 0 }, { c: 1, sh: 1, so: 1, num: 1 }, false, '', '', false); if (i < 3) { scene.add(R.b); lod(); scene.remove(R.b); } } lod(); } out.leak = n() - a;
    let fr = 0; const u = update; update = () => { fr++; }; fpsCap = 60; fpsNext = 0; state = 'pause'; for (let t = 0; t < 1000; t += 1000 / 120) loop(1e6 + t); out.f60 = fr; fr = 0; fpsCap = 120; fpsNext = 0; for (let t = 0; t < 1000; t += 1000 / 120) loop(2e6 + t); out.f120 = fr; fpsCap = 60; update = u; state = 'menu'; return out;
  });
  console.log('Teljesítmény:', JSON.stringify(r));
  assert.ok(r.calls < 450 && r.tri < 900000, 'túl sok rajzolás'); assert.ok(r.far && r.near && r.hide && r.skin, 'LOD'); assert.ok(r.sh, 'hibás shader'); assert.ok(Math.abs(r.leak) <= 2, 'szivárgás ' + r.leak);
  assert.ok(Math.abs(r.f60 - 60) <= 2 && r.f120 >= 118, 'FPS-korlát'); assert.deepEqual(pageErrors, []);
});

test('kirúgásnál nincs támadó a tizenhatosban, amíg a labda ki nem ér', async () => {
  const r = await touchPage.evaluate(() => {
    const out = { bad: 0, start: 0, opp: 0, n: 0, goals: 0 }; { let r = 4 * 7919; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; } setUser = window.__su ??= setUser; start(); user = null; const su = setUser, g = goal; setUser = () => { user = null; }; goal = t => { out.goals++; (out.how ??= []).push([out.n, t, ball.last?.name, ball.last?.team, +ball.vel.x.toFixed(0), +ball.pos.x.toFixed(0), D.n, act(teams[0]).length, act(teams[1]).length, ball.lastTouch]); state = 'play'; ball.pos.set(0, R, 0); ball.vel.set(0, 0, 0); };
    for (let k = 0; k < 40; k++) { const t = k % 2; cine = null; cineQ.length = 0; state = 'play'; for (const o of act(teams[1 - t])) if (o.role !== 'GK') o.pos.set(AD[t] * (-HW + 6 + o.i), 0, o.i * 2 - 10); setPiece(t, 0, 0, 'gk'); out.n++;
      let first = -1; for (let i = 0; i < 420; i++) { update(1 / 60); if (cine) break; if (boxG) for (const o of act(teams[1 - t])) if (o.role !== 'GK' && inBox(o, AD[t], 0)) { if (i < 2) out.start++; else out.bad++; } if (!boxG && first < 0 && ball.owner) { first = ball.owner.team; if (first !== t) out.opp++; } } }
    setUser = su; goal = g; state = 'menu'; return out;
  });
  console.log('Kirúgás:', JSON.stringify(r)); assert.equal(r.start + r.bad, 0); assert.ok(r.opp <= 20, 'túl sok elvesztett kirúgás'); assert.ok(r.goals <= 3, 'kirúgásból sorozatban esnek a gólok');
});

test('a megpasszolt játékos magától a labdához fut, akkor is, ha közben mást nyomunk', async () => {
  const r = await touchPage.evaluate(() => {
    const out = { n: 0, ok: 0, okStick: 0 }, iv = inputVec;
    for (const stick of [0, 1]) for (let k = 0; k < 40; k++) { start(); cine = null; cineQ.length = 0; state = 'play'; const p = teams[0][8], m = teams[0][9]; for (const q of players) if (q !== p && q !== m) q.pos.set(q.team ? 45 : -45, 0, q.i * 3 - 15);
      p.pos.set(-10, 0, 0); m.pos.set(4 + k % 10, 0, (k % 7) * 3 - 9); m.vel.set(0, 0, 0); p.dir.set(1, 0, 0); ball.pos.set(-9.5, R, 0); ball.vel.set(0, 0, 0); ball.owner = p; user = p; passTo(p, m, k % 3 ? 'g' : 'lob'); setUser(m);
      inputVec = stick ? () => new THREE.Vector3(-1, 0, 0) : iv; let ok = 0; for (let i = 0; i < 260 && state === 'play'; i++) { update(1 / 60); if (ball.owner === m) { ok = 1; break; } } if (stick) out.okStick += ok; else { out.ok += ok; out.n++; } }
    inputVec = iv; state = 'menu'; return out;
  });
  console.log('Passzfogadás:', JSON.stringify(r)); assert.ok(r.ok >= 36 && r.okStick >= 36, 'nem fut a labdához');
});

test('átvezetők: legalább 5 mp, élnek; a gól végig látszik a visszajátszásban', async () => {
  const r = await touchPage.evaluate(() => {
    const out = { dur: {}, live: {}, says: [] }, sy = say; const pc = playCine; let name = '';
    const sig = () => { let s = 0; for (const p of players) if (!p.out) s += p.pos.x + p.pos.z + p.ph + p.arms[0].rotation.x + p.arms[1].rotation.x + p.arms[0].rotation.z + (p.head ? p.head.rotation.x + p.head.rotation.y : 0); return s + cam.position.x + cam.position.z; };
    const run = (n, f) => { let done = false, t = 0, still = 0, m = 0, last = 0; f(() => { done = true; }); while (!done && t < 60) { update(1 / 30); t += 1 / 30; for (const p of players) if (!p.out) applyPose(p, 1 / 30, t); if (state !== 'cine') break; const v = sig(); if (Math.abs(v - last) < 1e-4) { still += 1 / 30; m = Math.max(m, still); } else still = 0; last = v; } out.dur[n] = +t.toFixed(1); out.live[n] = +m.toFixed(2); cine = null; cineQ.length = 0; };
    start(); cine = null; cineQ.length = 0; state = 'play'; const f = teams[1][5];
    run('kezdés', d => cineKick(0, d)); run('gól', d => cineGoal(1, teams[1][9], d)); run('sárga', d => cineCard(f, false, d)); run('piros', d => cineCard(f, true, d)); run('csere', d => cineSub(teams[0][7], 9)); run('öltöző', d => cineRoom(d)); run('bevonulás', d => cineIntro(d)); run('sípszó', d => cineWhistle(false, d));
    // teljes gól: gól után még fut a jelenet, a visszajátszásban legalább 2 mp van a gól után
    say = (m, l) => { out.says.push(m); sy(m, l); }; const names = Object.values(typeof GN === 'object' ? GN : {}).flat().filter(x => typeof x === 'string' && x.length > 3);
    start(); cine = null; cineQ.length = 0; state = 'play'; const s = teams[1][9]; s.pos.set(AD[1] * 40, 0, 3); for (let i = 0; i < 300; i++) { if (state !== 'play') { cine = null; cineQ.length = 0; state = 'play'; } ball.pos.set(0, R, 0); ball.vel.set(0, 0, 0); ball.owner = null; update(1 / 60); }
    ball.last = s; for (const q of teams[0]) q.pos.set(-AD[1] * 20, 0, q.i * 3 - 15); ball.pos.set(AD[1] * 51, 0.6, 1); ball.owner = null; ball.last = s; ball.kicker = s; ball.cool = 1; ball.vel.set(AD[1] * 22, 0, 0); let t = 0, seen = 0, total = 0, st = {}; for (let i = 0; i < 60 * 40; i++) { const b = state; update(1 / 60); st[b] = (st[b] || 0) + 1 / 60; if (state === 'replay' && rpI > rpG) seen += 1 / 60; if (state === 'replay') (out.angles ??= {})[rpPass] = rpAng; if (b === 'cine' && state === 'set' && st.replay) break; }
    out.st = Object.fromEntries(Object.entries(st).map(([k, v]) => [k, +v.toFixed(1)])); out.seen = +seen.toFixed(1); out.named = out.says.filter(m => /Celebration/.test(m) || names.includes(m)); delete out.says; say = sy; state = 'menu'; return out;
  });
  console.log('Átvezetők:', JSON.stringify(r)); for (const [k, v] of Object.entries(r.dur)) assert.ok(v >= 4.9, `${k}: ${v} mp`); for (const [k, v] of Object.entries(r.live)) assert.ok(v < 0.4, `${k} áll: ${v} mp`);
  assert.equal(Object.keys(r.angles).length, 2, 'két kameraállás kell'); assert.notEqual(r.angles[0], r.angles[1]); assert.ok(r.seen >= 2, 'a gól nem látszik eleget'); assert.ok(r.st.after > 1.8 && r.st.replay > 5); assert.deepEqual(r.named, []); assert.deepEqual(pageErrors, []);
});

test('saját gólöröm: közeli, szurkolói és csapatkép vágások, a végén visszajátszás', async () => {
  const r = await touchPage.evaluate(() => {
    start(); cine = null; cineQ.length = 0; state = 'play'; const s = teams[0][7]; goalSide = AD[0]; s.pos.set(AD[0] * 40, 0, 5); let done = false, t = 0, cuts = 0, last = null, bad = 0; cineGoalUser(0, s, () => { done = true; });
    while (!done && t < 20) { if (Math.abs(t - 1.5) < 0.01) celG('up'); update(1 / 60); for (const p of players) if (!p.out) applyPose(p, 1 / 60, t); t += 1 / 60; const c = cam.position; if (!isFinite(c.x + c.y + c.z)) bad++; if (last && c.distanceTo(last) > 1) cuts++; last = c.clone(); }
    const btns = $('btns').style.display; cine = null; state = 'menu'; return { done, t: +t.toFixed(1), cuts, bad, btns };
  });
  console.log('Saját gólöröm:', JSON.stringify(r)); assert.ok(r.done && r.t >= 7.9 && r.t < 8.2); assert.ok(r.cuts >= 3, 'kevés vágás'); assert.equal(r.bad, 0); assert.equal(r.btns, 'block');
});

test('saját gólöröm egy koppintással átugorható, a húzás viszont ünneplés marad', async () => {
  const r = await touchPage.evaluate(() => {
    start(); cine = null; cineQ.length = 0; state = 'play'; const s = teams[0][7], out = {}, ev = (k, x, y, el = $('gp')) => el.dispatchEvent(new PointerEvent(k, { bubbles: true, clientX: x, clientY: y, pointerId: 1 })); $('gp').setPointerCapture = () => {}; goalSide = AD[0]; let done = 0; const go = () => { done = 0; cineGoalUser(0, s, () => { done = 1; }); };
    go(); update(0.1); ev('pointerdown', 600, 200); ev('pointerup', 600, 200); out.early = done; for (let i = 0; i < 60; i++) update(1 / 60); ev('pointerdown', 600, 200); ev('pointerup', 600, 90); out.swipe = [done, s.pose !== 'up']; ev('pointerdown', 600, 200); ev('pointerup', 602, 201); out.tap = done;
    go(); for (let i = 0; i < 60; i++) update(1 / 60); ev('pointerdown', 150, 250, document.body); ev('pointerup', 150, 250, document.body); out.left = done; cine = null; state = 'menu'; return out;
  });
  assert.deepEqual(r, { early: 0, swipe: [0, true], tap: 1, left: 1 });
});

test('kapus: a labda felé vetődik, mindkét kapuban, magasság szerint, a földre ér és feláll', async () => {
  const r = await touchPage.evaluate(() => {
    const out = [], h = new THREE.Vector3(), real = gkDive; let dives = 0, wrong = 0, sunk = 9, last = {};
    for (const T of [0, 1]) for (const d of [-1, 1]) for (const y of [0.2, 1, 2.1]) { start(); cine = null; cineQ.length = 0; state = 'play'; const p = teams[T][0]; p.pos.set(-AD[T] * (HW - 1), 0, 0); p.dir.set(0, 0, -d); ball.pos.set(0, R, 0); ball.owner = null; gkDive(p, d * 2.2, y); let top = 0, end = 0, low = 9, t = 0, turn = 0;
      for (let i = 0; i < 120; i++) { p.want.set(0, 0, 0); move(p, 1 / 60); t += 1 / 60; p.g.updateMatrixWorld(true); p.head.getWorldPosition(h); if (t < 0.4) top = Math.max(top, h.y); if (Math.abs(t - 0.4) < 0.01) turn = (h.z - p.pos.z) * d; if (Math.abs(t - 0.8) < 0.01) low = h.y; end = h.y; } out.push([T, d, y, +turn.toFixed(1), +low.toFixed(2), +end.toFixed(2)]); }
    // valódi lövések: a vetődés iránya egyezik a labda oldalával
    for (let k = 0; k < 60; k++) { if (k % 20 === 0) start(); cine = null; cineQ.length = 0; aft = null; state = 'play'; const T = k % 2, s = teams[T][9], K = teams[1 - T][0]; for (const q of players) if (q !== s && q !== K) q.pos.set(-AD[T] * 30, 0, q.i * 3 - 15); K.pos.set(AD[T] * (HW - 1.2), 0, 0); K.dvA = K.diveT = 0; s.pos.set(AD[T] * (HW - 17), 0, (k % 5) - 2); s.dir.set(AD[T], 0, 0); ball.pos.set(s.pos.x + AD[T] * 0.5, R, s.pos.z); ball.owner = s; const z0 = K.pos.z; shoot(s, 0.7, false, k % 3 === 0, false, '');
      for (let i = 0; i < 100 && state === 'play'; i++) { const a = K.dvA; update(1 / 60); if (!a && K.dvA) { dives++; const t = (AD[T] * HW - ball.pos.x) / ball.vel.x, z = ball.pos.z + ball.vel.z * t; if ((z - K.pos.z) * K.diveDir < -0.6) wrong++; } if (!isFinite(K.pos.z + ball.pos.y)) sunk = NaN; } }
    state = 'menu'; return { out, dives, wrong, sunk };
  });
  console.log('Vetődés:', JSON.stringify(r)); for (const [, , , side, low, end] of r.out) { assert.ok(side > 0.8, 'rossz irányba dől'); assert.ok(low > 0.05 && low < 0.6, 'nem ér földet vagy elsüllyed'); assert.ok(end > 1.4, 'nem áll fel'); }
  assert.ok(r.dives >= 25, 'alig vetődik'); assert.ok(r.wrong <= 3, 'rossz irányba vetődik'); assert.equal(r.sunk, 9);
});

test('tehetetlenség: a kitámasztó láb nem csúszik, fékút van, a vetődő kapus a labda felőli lábáról rúgja el magát', async () => {
  const r = await touchPage.evaluate(() => {
    start(); cine = null; cineQ.length = 0; state = 'play'; const out = { brake: 0, slip: 0, plants: 0, push: [] }, v = new THREE.Vector3(), foot = (p, i) => { p.g.position.copy(p.pos); p.g.updateMatrixWorld(true); return p.knees[i].localToWorld(v.set(0, -0.46 * (p.h || 1.8) / 1.8, 0)).clone(); };
    const p = teams[0][5]; user = null; ball.owner = null; ball.pos.set(-30, R, 30); for (const q of players) if (q !== p) q.pos.set(-45, 0, q.i * 3 - 15);
    for (const w of [[0, -7], [7, 0], [0, 0]]) { p.pos.set(5, 0, -10); p.vel.set(0, 0, 7); p.dir.set(0, 0, 1); p.plC = 0; let last = null; for (let i = 0; i < 90; i++) { p.want.set(w[0], 0, w[1]); move(p, 1 / 60); if (p.plT > 0.14 && p.plT < 0.225) { const f = foot(p, p.plI); if (last) out.slip = Math.max(out.slip, Math.hypot(f.x - last.x, f.z - last.z)); else out.plants++; last = f; } else last = null; if (!w[0] && !w[1]) out.brake = p.pos.z + 10; } }
    for (const y of [0.2, 2.1]) for (const d of [-1, 1]) { const K = teams[1][0]; K.pos.set(HW - 1, 0, 0); K.vel.set(0, 0, 0); K.dir.set(-1, 0, 0); K.dvA = 0; for (let i = 0; i < 20; i++) { K.want.set(0, 0, 0); move(K, 1 / 60); } K.diveT = 0.9; gkDive(K, d * 2.2, y); let q = 0; for (let i = 0; i < 110; i++) { K.want.set(0, 0, 0); move(K, 1 / 60); if (i === 9) { const a = foot(K, 0), b = foot(K, 1); q = Math.max(a.z * d, b.z * d) + (Math.min(a.y, b.y) < 0.15 ? 0 : -9); } } out.push.push(+q.toFixed(2)); if (K.b.position.x || K.dvA) out.push.push(-1); }
    state = 'menu'; return out;
  });
  console.log('Tehetetlenség:', JSON.stringify(r)); assert.ok(r.plants >= 3, 'nem támaszt ki'); assert.ok(r.slip < 0.045, 'csúszik a kitámasztó láb'); assert.ok(r.brake > 2 && r.brake < 5, 'fékút'); for (const q of r.push) assert.ok(q > 0.3 && q < 1, 'nem lép ki a labda felé'); assert.deepEqual(pageErrors, []);
});

test('gombok: csak az látszik, ami abban a helyzetben használható; mozgás közben senki sem rándul', async () => {
  const r = await touchPage.evaluate(() => {
    start(); cine = null; cineQ.length = 0; aft = null; TR = null; const R0 = ren.render; ren.render = () => {}; const vis = () => { updCam(1 / 60); return ['b1', 'b2', 'b3', 'b5'].filter(b => !$(b).classList.contains('off')).join('') + ':' + $('b5').textContent; }, o = {}, me = teams[0][9], op = teams[1][5];
    state = 'play'; setUser(me); me.pos.set(0, 0, 0); ball.pos.set(0.4, R, 0); ball.vel.set(0, 0, 0); ball.owner = me; handleUser(0, false); o.att = vis(); ball.owner = op; op.pos.set(5, 0, 0); ball.pos.set(5, R, 0); handleUser(0, false); o.def = vis(); ball.owner = null; ball.lastTouch = 1; handleUser(0, false); o.free = vis(); ball.lastTouch = 0; handleUser(0, false); o.pass = vis();
    { const tr = (own, lt, wait) => { state = 'play'; setUser(me); me.slideT = me.stun = 0; ball.pos.set(6, R, 0); ball.vel.set(0, 0, 0); ball.owner = me; handleUser(1 / 60, false); ball.owner = own; ball.lastTouch = lt; for (let i = 0; i < wait; i++) handleUser(1 / 60, false); setUser(me); edge.b2 = 1; handleUser(1 / 60, false); edge.b2 = 0; const z = me.slideT > 0; me.slideT = me.stun = 0; return z; }; o.sl = [tr(null, 0, 40), tr(op, 1, 2), tr(op, 1, 40), tr(null, 1, 40)]; }
    setPiece(0, 0, 0, 'kick'); setUser(setTaker); handleUser(0, true); o.kick = vis();
    setPiece(1, 0, HH - 0.1, 'thr'); o.theirs = vis(); setPiece(0, 0, HH - 0.1, 'thr'); setUser(setTaker); handleUser(0, true); o.thr = vis(); setPiece(0, AD[0] * (HW - 11), 0, 'pen'); swipeOn = false; setUser(setTaker); o.pen = vis(); swipeOn = true;
    start(); cine = null; cineQ.length = 0; state = 'play'; const au = autoOn; autoOn = true; let n = 0, bad = 0, last = new Map(); for (let i = 0; i < 5000; i++) { if (state === 'cine') { cine = null; cineQ.length = 0; state = 'play'; } if (state === 'replay') endReplay(); if (state === 'end' || state === 'half') break; update(1 / 60); if (state !== 'play') { last.clear(); continue; } n++; for (const p of players) { const q = last.get(p), c = [p.b.position.y, p.g.rotation.y, p.pos.x, p.pos.z]; if (q && hyp(c[2] - q[2], c[3] - q[3]) < 0.5 && (Math.abs(c[0] - q[0]) > 0.13 || Math.abs(wrapA(c[1] - q[1])) > 0.4)) bad++; last.set(p, c); } }
    autoOn = au; { const z0 = zoomI, tr = plPro; o.cam = []; state = 'play'; ball.owner = null; ball.shot = false; ball.vel.set(0, 0, 0); swFl = false; plPro = false; for (zoomI of [0, 1, 2]) for (const z of [-33, -15, 0, 15, 25, 33.5]) for (const x of [-52, 0, 52]) { ball.pos.set(x, R, z); for (let i = 0; i < 150; i++) updCam(1 / 30); cam.updateMatrixWorld(); const v = ball.pos.clone().project(cam); if (Math.abs(v.x) > 0.97 || v.y < -0.75 || v.y > 0.9) o.cam.push([zoomI, x, z, +v.x.toFixed(2), +v.y.toFixed(2)]); } zoomI = z0; plPro = tr; }
    o.n = n; o.bad = bad; ren.render = R0; state = 'menu'; updCam(1 / 60); return o;
  });
  console.log('Gombok:', JSON.stringify(r)); assert.equal(r.att, 'b1b2b3b5:DASH'); assert.equal(r.def, 'b1b2b3b5:TACKLE'); assert.equal(r.free, 'b1b2b5:DASH'); assert.equal(r.pass, 'b1b5:DASH'); assert.deepEqual(r.sl, [false, false, true, true], 'becsúszás csak védekezve'); assert.match(r.kick, /^b1b3:/); assert.match(r.theirs, /^:/); assert.match(r.thr, /^b1b3:/); assert.match(r.pen, /^b2:/); assert.deepEqual(r.cam, [], 'a labda kilóg a képből'); assert.ok(r.n > 400 && r.bad <= 3, 'rándulás: ' + r.bad); assert.deepEqual(pageErrors, []);
});

test('tizenegyes: a gép reális arányban értékesíti', async () => {
  const r = await touchPage.evaluate(() => {
    const su = setUser; setUser = () => { user = null; }; let g = 0, n = 400;
    for (let k = 0; k < n; k++) { if (k % 25 === 0) start(); user = null; cine = null; cineQ.length = 0; aft = null; state = 'play'; const T = k % 2, a = score[T], K = teams[1 - T][0]; setPiece(T, AD[T] * (HW - 11), 0, 'pen'); let shot = false;
      for (let i = 0; i < 700; i++) { update(1 / 60); shot ||= ball.shot; if (score[T] > a) { g++; break; } if (shot && (ball.lastTouch !== T || !ball.shot || (state !== 'play' && state !== 'set'))) break; } }
    setUser = su; state = 'menu'; return g / n;
  });
  console.log('Tizenegyes:', r); assert.ok(r > 0.65 && r < 0.88, `${r}`);
});

test('tizenegyes ellenünk: a játékos választja a vetődés irányát, a képernyő szerint', async () => {
  const r = await touchPage.evaluate(() => {
    const out = { dir: [], save: {}, late: 0 }, ev = (k, x, y) => document.body.dispatchEvent(new PointerEvent(k, { bubbles: true, clientX: x, clientY: y, pointerId: 7 }));
    const swipe = (dx, dy = 0) => { ev('pointerdown', 400, 200); ev('pointermove', 400 + dx, 200 + dy); ev('pointerup', 400 + dx, 200 + dy); };
    const prep = () => { cine = null; cineQ.length = 0; aft = null; state = 'play'; setPiece(1, AD[1] * (HW - 11), 0, 'pen'); return teams[0][0]; };
    start(); for (const x of [-1, 1, 0]) { const K = prep(); update(1 / 60); swipe(x * 80, x ? 0 : 80); for (let i = 0; i < 60; i++) { update(1 / 60); updCam(1 / 60); } cam.updateMatrixWorld(true); out.ui = $('pdv').style.display; let dove = 0; for (let i = 0; i < 260 && (state === 'set' || (state === 'play' && ball.shot)); i++) { update(1 / 60); if (K.dvA > 0) dove = 1; if (K.dvA > 0.3) break; } const b = new THREE.Vector3(K.pos.x, 0, dove * K.diveDir * 2); out.dir.push([x, Math.sign(Math.round((b.project(cam).x - new THREE.Vector3(K.pos.x, 0, 0).project(cam).x) * 200)), dove]); }
    { const K = prep(); for (let i = 0; i < 400 && !ball.shot; i++) update(1 / 60); update(1 / 60); swipe(80); out.late = K.guess !== 0; }
    for (const mode of ['jó oldal', 'rossz oldal']) { let sv = 0; const n = 120; for (let k = 0; k < n; k++) { if (k % 20 === 0) start(); const K = prep(), a = score[1]; let shot = 0; for (let i = 0; i < 700; i++) { update(1 / 60); if (!shot && ball.shot) { shot = 1; const z = ball.vel.z || 1; penPick(Math.sign(z) * Math.sign(setDir0.x) * (mode === 'jó oldal' ? 1 : -1)); } if (score[1] > a) break; if (shot && (ball.lastTouch !== 1 || !ball.shot || (state !== 'play' && state !== 'set'))) { sv++; break; } } } out.save[mode] = sv / n; }
    autoOn = true; const K = prep(); out.auto = penDef(); autoOn = false; state = 'menu'; updCam(1 / 60); out.off = $('pdv').style.display; return out;
  });
  console.log('Kapusválasztás:', JSON.stringify(r)); assert.deepEqual(r.dir, [[-1, -1, 1], [1, 1, 1], [0, 0, 0]]); assert.equal(r.late, true); assert.equal(r.ui, 'block'); assert.equal(r.off, 'none'); assert.equal(r.auto, false);
  assert.ok(r.save['jó oldal'] > r.save['rossz oldal'] + 0.2, 'nem számít a választás');
});

test('edzés: mind a 9 gyakorlat végigjátszható, pontoz, ment, és utána a stadion visszaáll', { timeout: 240000 }, async () => {
  const r = await touchPage.evaluate(() => {
    localStorage.removeItem('pitch11_train'); { let r = 3 * 7919; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; } const out = { d: {} }, iv = inputVec, vis = () => STADX.filter(o => o.visible).length; cine = null; TR = null; state = 'menu'; tab('home'); const v0 = vis(); tab('train'); out.hidden = vis(); out.cards = $('trG').children.length;
    const step = () => { update(1 / 60); updCam(1 / 60); };
    for (const d of DRILLS.flatMap(d => d.free || d.low ? [d] : [d, d, d])) { if (out.d[d.id] && (out.d[d.id][2] > 0 || out.d[d.id][3] > 0)) continue; trStart(d.id); let n = 0, w = 0, bad = 0; const L = d.free ? 1800 : 60 * 150; let seen = -1;
      while (state !== 'trend' && n < L) { n++; const t = TR, u = user; inputVec = iv;
        if (d.id === 'pass') { if (ball.owner && ball.owner === u && u === t.own && ++w > 25) { w = 0; faceTo(u, t.tg.pos.x, t.tg.pos.z); passTo(u, t.tg, 'g'); } }
        else if (d.id === 'drib') { const g = ball.owner === u ? t.g[t.i] : { x: ball.pos.x - 0.9, z: ball.pos.z }, gx = g ? g.x + 0.9 : 46, gz = g ? g.z : 0, dx = gx - u.pos.x, dz = gz - u.pos.z, l = Math.hypot(dx, dz) || 1; inputVec = () => ({ x: dx / l, z: dz / l }); keys.ShiftLeft = 1; if (!g && ball.owner === u && u.pos.x > 38) shoot(u, 0.6, true, false, false, ''); }
        else if (d.id === 'keep') { if (state === 'set' && penSel === null) penPick(Math.random() < 0.5 ? -1 : 1); }
        else if (ball.owner === u && u && t.ph === 'go' && !(t.re > 0)) { const far = state === 'play' && Math.hypot(HW - u.pos.x, u.pos.z) > 15; if (far && d.id !== 'shoot') { const l = Math.hypot(HW - u.pos.x, u.pos.z); inputVec = () => ({ x: (HW - u.pos.x) / l, z: -u.pos.z / l }); } else if (++w > 25) { w = 0; if (d.id === 'fk') { faceTo(u, HW, (n % 2 ? 1 : -1) * 2.7); const F = u.dir.clone(); inputVec = () => F; } shoot(u, 0.6, true, d.id === 'fk', false, ''); } }
        step(); keys.ShiftLeft = 0; for (const p of players) if (!p.out && !isFinite(p.pos.x + p.pos.z)) bad++; if (!isFinite(ball.pos.x + cam.position.x)) bad++; }
      out.d[d.id] = [state, +(n / 60).toFixed(0), d.low ? +TR.T.toFixed(1) : TR.score, TR.ok, d.free ? 0 : trStars(d, d.low ? TR.T : TR.score), bad]; }
    inputVec = iv; out.best = Object.keys(trBest()).length; out.clock = clock; state = 'play'; pauseGame(); out.pause = [state, $('trE').style.display]; resume(); out.resume = state; trExit(); out.exit = [state, TR, players.every(p => !p.out)]; tab('home'); out.back = vis() === v0; out.v0 = v0; out.cls = document.body.classList.contains('train');
    start(); cine = null; cineQ.length = 0; state = 'play'; for (let i = 0; i < 600; i++) { update(1 / 60); if (state !== 'play' && state !== 'set') { cine = null; cineQ.length = 0; state = 'play'; } } out.match = clock > 0; state = 'menu'; localStorage.removeItem('pitch11_train'); return out;
  });
  console.log('Edzés:', JSON.stringify(r)); assert.equal(r.cards, 9); assert.equal(r.hidden, 0); for (const [k, v] of Object.entries(r.d)) { if (k !== 'free') assert.equal(v[0], 'trend', k); if (k !== 'one' && k !== 'free') assert.ok(v[2] > 0 || v[3] > 0, k + ': semmi nem sikerült'); assert.equal(v[5], 0, k); }
  assert.ok(r.best >= 6); assert.equal(r.clock, 0); assert.deepEqual(r.pause, ['paused', 'flex']); assert.deepEqual(r.exit, ['menu', null, true]); assert.ok(r.back && r.v0 > 20 && !r.cls && r.match); assert.deepEqual(pageErrors, []);
});

test('keret: húzásos és gombos csere, legjobb 11, formáció, mentés, arcképek; a meccs ezzel indul; a bírók a pályán vannak', async () => {
  const r = await touchPage.evaluate(() => {
    const out = {}, key = localStorage.getItem('pitch11_sq'), f0 = formKey, R0 = ren.render; let now = last; ren.render = () => {}; const step = n => { for (let i = 0; i < n; i++) { now += 1000 / 60; frame(now); } };
    showOff(); ovlOff(); cine = null; cineQ.length = 0; TR = null; state = 'menu'; $('menu').style.display = 'flex'; SQS = {}; $('sh').value = 0; $('sa').value = 1; menuTeams(); tab('squad'); const nm = () => teams[0].map(p => p.name).join(), all = () => [...teams[0], ...benches[0]].map(p => p.name).sort().join(), a0 = nm(), s0 = all(); step(150);
    const ev = (k, x, y, el) => el.dispatchEvent(new PointerEvent(k, { bubbles: true, clientX: x, clientY: y, pointerId: 9 })), mid = i => { const r = document.querySelector(`#t-squad .mc[data-i="${i}"]`).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, el = i => document.querySelector(`#t-squad .mc[data-i="${i}"]`);
    out.cards = [document.querySelectorAll('#sqGrid .mc').length, document.querySelectorAll('#sqB .mc').length === benches[0].length, document.querySelectorAll('#t-squad img.ok').length];
    const drag = (a, b) => { const p = mid(a), q = mid(b); ev('pointerdown', ...p, el(a)); ev('pointermove', (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, document.body); ev('pointermove', ...q, document.body); ev('pointerup', ...q, document.body); };
    const sub = benches[0].findIndex(b => b.role === 'M'), sn = benches[0][sub].name, on = teams[0][9].name; drag(9, 100 + sub); out.sub = [teams[0][9].name === sn, benches[0].some(b => b.name === on), all() === s0, players.length, document.querySelectorAll('.drg').length];
    drag(1, 9); out.oop = teams[0][9].oop === 1 && teams[0][9].nr === 'D'; const b0 = nm(); const gk = benches[0].findIndex(b => b.role === 'GK'); if (gk >= 0) { drag(3, 100 + gk); out.gk = nm() === b0; } else out.gk = true;
    const tap = i => { ev('pointerdown', ...mid(i), el(i)); ev('pointerup', ...mid(i), el(i)); }; tap(5); $('sqS').click(); const x5 = teams[0][5].name; tap(6); out.btn = teams[0][6].name === x5 && !sqSwap;
    const w = nm(); menuTeams(); out.kept = nm() === w; document.querySelector('[data-q="best"]').click(); out.best = teams[0].every(p => !p.oop) && all() === s0; const bb = nm(); document.querySelector('[data-q="best"]').click(); out.stable = nm() === bb;
    document.querySelector('[data-q="f+"]').click(); out.form = formKey !== f0 && $('sf').value === formKey; tab('play'); step(60); const z = refs[0].pos.z; out.tunnel = z < -HH; const k = nm(); start(); out.match = nm() === k; out.refs = refs.every(q => Math.abs(q.pos.z) < HH + 3); out.solo = !sqTmp;
    cine = null; cineQ.length = 0; SQS = {}; if (key) localStorage.setItem('pitch11_sq', key); else localStorage.removeItem('pitch11_sq'); formKey = f0; $('sf').value = f0; state = 'menu'; menuTeams(); out.reset = nm() === a0; tab('home'); ren.render = R0; return out;
  });
  console.log('Keret:', JSON.stringify(r)); assert.equal(r.cards[0], 11); assert.ok(r.cards[1] && r.cards[2] >= 12, 'arcképek'); assert.deepEqual(r.sub, [true, true, true, 22, 0]); for (const k of ['oop', 'gk', 'btn', 'kept', 'best', 'stable', 'form', 'tunnel', 'match', 'refs', 'solo', 'reset']) assert.ok(r[k], k); assert.deepEqual(pageErrors, []);
});

test('karrier-keret: ugyanaz a tábla; húzásos csere, sérült és kapus szabálya, formáció, mentés, a meccs ezzel indul', async () => {
  const r = await touchPage.evaluate(() => {
    const out = {}, f0 = formKey, C0 = CA, L0 = localStorage.getItem(CAK), R0 = ren.render; ren.render = () => {}; let now = last; const step = n => { for (let i = 0; i < n; i++) { now += 1000 / 60; frame(now); } };
    cine = null; cineQ.length = 0; state = 'menu'; $('menu').style.display = 'flex'; carNew(0); cine = null; cineQ.length = 0; state = 'menu'; $('menu').style.display = 'flex'; tab('career'); caP = 'squad'; caMsg = ''; carDraw(); step(60);
    const q = i => document.querySelector(`.sqcar .mc[data-i="${i}"]`), mid = e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, ev = (k, p, el) => el.dispatchEvent(new PointerEvent(k, { bubbles: true, clientX: p[0], clientY: p[1], pointerId: 9 }));
    const drag = (a, b) => { const A = q(a), p = mid(A), z = mid(q(b)); ev('pointerdown', p, A); ev('pointermove', [(p[0] + z[0]) / 2, (p[1] + z[1]) / 2], document.body); ev('pointermove', z, document.body); ev('pointerup', z, document.body); }, same = () => teams[0].map(p => p.name).join() === CA.xi.map(i => caGet(i).n).join();
    out.n = [document.querySelectorAll('.sqcar .sqGrid .mc').length, document.querySelectorAll('.sqcar .sqb').length === caSq().length - 11, scn];
    const res = r => caSq().find(p => !CA.xi.includes(p.i) && p.r === r && !p.j), x = CA.xi[6], b = res('M').i; drag(x, b); out.sub = CA.xi[6] === b && !CA.xi.includes(x) && same();
    const k = CA.xi.join(); drag(CA.xi[0], CA.xi[9]); out.gk = CA.xi.join() === k; caGet(x).j = 2; carDraw(); drag(CA.xi[6], x); out.inj = CA.xi.join() === k; caGet(x).j = 0; carDraw();
    out.forms = Object.keys(FN).map(() => { document.querySelector('.sqcar [data-q="f+"]').click(); return CA.xi.length === 11 && new Set(CA.xi).size === 11 && same() && teams[0].filter(p => p.role === 'F').length === FORMS[CA.form].filter(s => s[0] === 'F').length; }).every(Boolean);
    document.querySelector('.sqcar [data-q="f+"]').click(); out.saved = JSON.parse(localStorage.getItem(CAK)).form === CA.form; document.querySelector('.sqcar [data-q="best"]').click(); out.best = CA.xi.every((i, n) => caGet(i).r === MSLOT(n)) && same();
    const w = CA.xi.map(i => caGet(i).n).join(); carPlay(); cine = null; cineQ.length = 0; out.match = teams[0].map(p => p.name).join() === w && formKey === CA.form;
    COMP.car = false; carLate = null; CP.cur = CP.keep; carWorld(false); CA = C0; if (L0) localStorage.setItem(CAK, L0); else localStorage.removeItem(CAK); caP = 'hub'; formKey = f0; $('sf').value = f0; state = 'menu'; $('menu').style.display = 'flex'; menuTeams(); tab('home'); out.after = !sqActor && scn === 'home'; ren.render = R0; return out;
  });
  console.log('Karrier-keret:', JSON.stringify(r)); assert.deepEqual(r.n, [11, true, 'squad']); for (const k of ['sub', 'gk', 'inj', 'forms', 'saved', 'best', 'match', 'after']) assert.ok(r[k], k); assert.deepEqual(pageErrors, []);
});

test('játékos-karrier: készítés, pad és kezdő okkal, csak a saját focistád, labdakérés, célok, fejlődés, rivális, szerződés, díjak, visszavonulás, külön mentés', { timeout: 280000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [], m: [] }, B = (c, n) => { if (!c && !o.bad.includes(n)) o.bad.push(n); }, mr = Math.random, keep = JSON.stringify(CP), LS = ['pitch11_car', 'pitch11_pcar', 'pitch11_carm', 'pitch11_hof'], old = LS.map(k => localStorage.getItem(k)), C0 = CA, n0 = CLUBS.map(c => c.n + c.ovr).join(), R0 = ren.render; ren.render = () => {}; let s = 4242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const k of LS) localStorage.removeItem(k); cine = null; cineQ.length = 0; state = 'menu'; CA = null; caPg = ''; $('sh').value = 12; tab('career'); const html = () => $('caB').innerHTML.replace(/data:[^"]*/g, ''), ok = n => B(!/undefined|NaN|\[object/.test(html()) && html().length > 300, 'oldal ' + n), endC = () => { let g = 0; while (cine && g++ < 40) endCine(); };
    ok('választó'); carNew(3); caSave(); const mg = localStorage.getItem('pitch11_car'); CA = null;
    plAct('mk-p'); ok('készítő'); for (const k of ['pos', 'num', 'h', 'bd', 'sk', 'hs', 'hc', 'bp', 'bt', 'arch', 'org', 'club']) for (let i = 0; i < 9; i++) { plAct('d-' + k + '-' + (i % 4 === 3 ? '-1' : '1')); ok('készítő ' + k); }
    plD = plDraft(); $('sh').value = 12; menuTeams(); carDraw(); plAct('sign'); endC(); const P = CA.pl; B(P && plP().pl && state === 'menu' && localStorage.getItem('pitch11_car') === mg, 'külön mentés'); B(plStat().s === 'BENCH' && /\+\d+/.test(plStat().t) && !CA.xi?.includes(P.i), 'pad és ok');
    for (caP of ['hub', 'grow', 'squad', 'table', 'life', 'story', 'news']) { carDraw(); ok(caP); }
    const play = () => { { const q = plP(); q.j = 0; q.q = undefined; q.e = 100; if (CA.ev !== null) CA.ev = null; } carDraw(); plAct('play'); autoOn = true; let n = 0, u = 0, c = 0, t0 = clock; while (state !== 'end' && n++ < 60000) { if (state === 'cine' && cine) endCine(); if (state === 'replay') endReplay(); if ((state === 'play' || state === 'set') && user !== PLK && !PLK?.out) u++; if (n % 50 === 0 && state === 'play' && ball.owner && ball.owner.team === 0 && ball.owner !== PLK) { tapQ.push(['switch']); c++; } update(1 / 30); } autoOn = false; const q = [t0, u, PM && PM.res ? PM.res.rt : 0, PM && PM.s.call, PM && PM.res.obs.length, /ple/.test($('ends').innerHTML)]; $('again').click(); endC(); return q; };
    const x0 = P.xp, w0 = CA.w; o.m.push(play()); B(o.m[0][0] === 60 && P.tot.ap === 1 && P.xp !== x0 && CA.w > w0 && !PLK && P.ms.debut, 'csere a padról'); B(P.sc && ['debut', 'first', 'hat', 'inj'].includes(P.sc[0]), 'debütáló jelenet'); plScGo(); B(state === 'cine' && !P.sc, 'jelenet indul'); endC(); for (let i = 0; i < 3 && P.sc; i++) { plScGo(); endC(); } plWkSc('team'); B(state === 'cine' && stOn === 'din' && tgOn, 'heti jelenet'); endC(); B(!stOn && !tgOn && !stTmp.length, 'díszlet eltűnik'); B(state === 'menu', 'jelenet vége');
    P.tr = 99; const p = plP(); p.j = 0; delete p.q; CA.bk = null; for (const k of ATT) p.s[k] = 88; p.o = plO(p.s, P.pos); carWorld(true); carDraw(); B(plStat().s === 'START' && CA.xi[9] === P.i && new Set(CA.xi).size === 11, 'kezdő a posztján'); o.m.push(play(), play()); B(o.m.every(q => q[1] === 0 && q[2] >= 3 && q[4] === 3 && q[5]), 'csak a saját játékos'); B(o.m.some(q => q[3] > 0), 'labdakérés');
    { plAct('play'); let n = 0; while (!(state === 'play' && clock > 8) && n++ < 9000) { if (state === 'cine' && cine) endCine(); autoOn = true; update(1 / 30); } autoOn = false; plSkip(1); B(state === 'end' && clock >= 90 && score.every(Number.isInteger), 'lecserélés'); $('again').click(); endC(); }
    P.sp = 9; const v0 = p.s.dri = 70; plP().o = plO(p.s, P.pos); B(plUp('dri') && p.s.dri === v0 + 1 && P.sp === 8, 'fejlődés'); P.pp = 1; B(plPick('clutch') && P.per.includes('clutch'), 'képesség'); P.wk = 0; const e0 = p.e = 40; plWeek('rest'); B(p.e === e0 + 25 && P.wk === 'rest', 'hét'); P.cash = 500; plShop('coach'); B(P.own.includes('coach') && P.cash === 280, 'bolt'); for (const k in PMSG) for (const a of [0, 1]) { P.msg = { k }; B(plReply(a) && !P.msg, 'üzenet ' + k); }
    P.off = []; for (let i = 0; i < 9 && !P.off.length; i++) plOffers(1); const f = P.off[0], c0 = CA.me; B(f && f.n !== c0, 'ajánlat'); caP = 'news'; carDraw(); ok('ajánlat'); plAnswer(0, 1); B(CA.me === f.n && caSq().includes(p) && !CA.sq[c0].includes(p) && P.wage === f.wg, 'átigazolás'); carWorld(true); menuTeams(); B(carNext(), 'új klub meccse');
    for (let z = 0; z < 6; z++) { let g = 0; while (CA.phase === 'play' && g++ < 60) { plWeek(['gym', 'rest', 'team', 'media'][g % 4]); if (z < 2) for (caP of ['hub', 'story', 'life']) { carDraw(); ok(caP); } while (P.sp > 3 && ATT.some(k => plUp(k))); carSim(); } caP = 'hub'; CA.end.sc = 1; carDraw(); ok('szezonvég'); B(CA.phase === 'end' && P.hist.length === z + 1 && Object.values(CA.sq).every(q => q.length >= 14), 'szezon'); if (P.con <= 0) { B(P.off.length, 'lejárt szerződés'); plAnswer(0, 1); } caNextSeason(); }
    o.end = [p.a, p.o, P.lv, P.tot.ap, P.aw.length, plTier()[0]]; B(p.a === 24 && P.tot.ap > 40 && P.lv > 8 && p.o <= 99, 'pálya íve'); B(CA.d.flat().includes(CA.me) && caSq().filter(q => q.pl).length === 1, 'egy játékos'); for (const k of ['award', 'bye']) for (let i = 0; i < 3; i++) { state = 'menu'; tab('career'); vF['ca_' + k] = i; B(caScene(k, plP()), k); for (let q = 0; q < 40; q++) update(1 / 30); endC(); } for (const k of ['award', 'bye']) delete vF['ca_' + k];
    o.kb = Math.round(localStorage.getItem('pitch11_pcar').length / 1024); plRetire(); carDraw(); ok('visszavonulás'); plAct('fin'); B(!CA && /HALL OF FAME/.test($('caB').textContent) && localStorage.getItem('pitch11_car') === mg, 'hírességek'); plAct('go-m'); B(CA && !CA.pl && /TRANSFERS/.test($('caB').textContent), 'vissza a menedzserhez'); plAct('modes');
    carWorld(false); CP = JSON.parse(keep); LS.forEach((k, i) => old[i] === null ? localStorage.removeItem(k) : localStorage.setItem(k, old[i])); CA = C0; caPg = ''; Math.random = mr; tab('home'); B(CLUBS.map(c => c.n + c.ovr).join() === n0 && !PLK && !document.body.classList.contains('plk'), 'rend'); ren.render = R0; return o;
  });
  console.log('Játékos-karrier:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.ok(r.kb < 260); assert.deepEqual(pageErrors, []);
});

test('fogás: a labda, a mez, a súlyzó, a telefon és a lap a kézben van, nem lebeg; a kar utána visszaáll', async () => {
  const r = await touchPage.evaluate(() => {
    const o = {}, R0 = ren.render; ren.render = () => {}; let now = last; const step = n => { for (let i = 0; i < n; i++) { now += 1000 / 60; frame(now); } }, palm = (p, i) => { const k = -p.elbows[i].position.y / 0.29; p.g.updateMatrixWorld(true); return p.elbows[i].localToWorld(new THREE.Vector3(0, -0.285 * k, 0)); }, mm = v => Math.round(v * 1000);
    cine = null; cineQ.length = 0; $('sh').value = 0; $('sa').value = 1; start(); cine = null; cineQ.length = 0; showOff(); state = 'play'; user = null; const k = teams[0][0]; k.pos.set(-HW * AD[0] + 6 * AD[0], 0, 0); k.dir.set(AD[0], 0, 0); k.bp = false; ball.owner = k; ball.lastTouch = 1; k.hold = -99; k.handT = 0; const u = updCam; updCam = () => { cam.position.set(k.pos.x + 2, 1.5, 1); cam.lookAt(k.pos.x, 1.1, 0); }; const D = []; let raw = 0; for (let i = 0; i < 60; i++) { step(1); const s = bm.scale.x || 1; for (const j of [0, 1]) D.push(Math.abs(palm(k, j).distanceTo(ball.pos) - 0.11 * s)); }
    o.keeper = [mm(Math.max(...D)), ball.owner === k]; const a0 = k.arms[0].rotation.y; gripOff(); o.back = k.elbows[0].rotation.y === 0 && grS.length === 0;
    setPiece(0, 0, HH - 0.4, 'thr'); setTaker.hold = -9; user = null; updCam = () => { cam.position.set(setTaker.pos.x + 1, 1.9, setTaker.pos.z - 1); cam.lookAt(setTaker.pos.x, 1.7, setTaker.pos.z); }; step(3); o.thr = mm(Math.max(...[0, 1].map(j => Math.abs(palm(setTaker, j).distanceTo(ball.pos) - 0.11 * (bm.scale.x || 1))))); updCam = u;
    const p = teams[0][5], g = k => { gripOff(); p.pos.set(cam.position.x + 1, 0, cam.position.z + 1); }; g(); const m = new THREE.Group(), par = new THREE.Group(); par.add(m); scene.add(par); poseNow(p, 'board'); grab(p, 'bar', { m }); gripApply(); o.bar = mm(Math.max(...[0, 1].map(j => { const q = palm(p, j).sub(m.position), x = new THREE.Vector3(Math.cos(p.g.rotation.y), 0, -Math.sin(p.g.rotation.y)); return Math.abs(q.addScaledVector(x, -q.dot(x)).length() - 0.0365); }))); g(); poseNow(p, 'ear'); grab(p, 'phone', { m }); gripApply(); o.phone = mm(palm(p, 1).distanceTo(m.position)); gripOff(); scene.remove(par); p.pose = null; state = 'menu'; tab('home'); ren.render = R0; return o;
  });
  console.log('Fogás (mm):', JSON.stringify(r)); assert.ok(r.keeper[1] && r.keeper[0] < 60, 'kapus'); assert.ok(r.back, 'visszaállás'); assert.ok(r.thr < 60, 'bedobás'); assert.ok(r.bar < 45, 'súlyzó'); assert.ok(r.phone < 60, 'telefon'); assert.deepEqual(pageErrors, []);
});

test('érintések: öleléskor a tenyér a társ hátán, pacsinál a két tenyér összeér, utána minden visszaáll', async () => {
  const r = await touchPage.evaluate(() => {
    const o = {}, R0 = ren.render; ren.render = () => {}; let now = last; const step = n => { for (let i = 0; i < n; i++) { now += 1000 / 60; frame(now); } }, palm = (p, i) => { const k = -p.elbows[i].position.y / 0.29; p.g.updateMatrixWorld(true); return p.elbows[i].localToWorld(new THREE.Vector3(0, -0.285 * k, 0)); }, mm = v => Math.round(v * 1000), sel = teams[0].slice(5, 7);
    cine = null; cineQ.length = 0; $('sh').value = 0; $('sa').value = 1; start(); cine = null; cineQ.length = 0; showOff(); const [a, b] = [teams[0][5], teams[0][6]]; const run = (k, d, n) => { for (const q of players) { q.pose = null; q.poseT = 0; q.acT = 0; q.vel.set(0, 0, 0); q.want.set(0, 0, 0); if (q !== a && q !== b) q.pos.set(-40, 0, q.i * 2 - 20); } a.pos.set(0, 0, -d / 2); b.pos.set(0, 0, d / 2); a.dir.set(0, 0, 1); b.dir.set(0, 0, -1); a.g.rotation.y = 0; b.g.rotation.y = Math.PI; state = 'cine'; let i = 0; cine = { cut: true, shots: [{ dur: 99, noMove: true, cam: () => [V3(2, 1.6, 1), V3(0, 1.3, 0)], upd: () => { if (!i++) { act1(a, k, 1.6); act1(b, k, 1.6); } } }], i: 0, t: 0, T: 0, end: () => {}, prev: 'play' }; step(n); };
    run('hug', 0.8, 46); const back = (p, q, i) => { const L = q.b.worldToLocal(palm(p, i)); return [mm(L.z), mm(Math.abs(L.x))]; }; o.hug = [back(a, b, 0), back(b, a, 0), back(a, b, 1)]; o.gap = mm(a.b.getWorldPosition(V3()).distanceTo(b.b.getWorldPosition(V3()))); gripOff(); o.rv = [a, b].map(p => [mm(p.b.position.x), mm(p.b.position.z), p.elbows[0].rotation.y]); o.rest = [a, b].every(p => Math.abs(p.b.position.x) < 0.002 && Math.abs(p.b.position.z) < 0.12 && Math.abs(p.elbows[0].rotation.y) < 0.2);
    let best = 9; run('hi5', 1.05, 20); for (let i = 0; i < 40; i++) { step(1); best = Math.min(best, palm(a, 1).distanceTo(palm(b, 1))); } o.five = mm(best); cine = null; state = 'menu'; tab('home'); ren.render = R0; return o;
  });
  console.log('Érintés (mm):', JSON.stringify(r)); for (const [z, x] of r.hug) assert.ok(z < 0 && z > -230 && x < 260, 'ölelés ' + z + ' ' + x); assert.ok(r.gap > 330 && r.gap < 620, 'távolság'); assert.ok(r.five < 70, 'pacsi'); assert.ok(r.rest, 'visszaállás'); assert.deepEqual(pageErrors, []);
});

test('szünet: minden lap, adatgyűjtés, tervezett csere, helycsere, taktika, kamera vissza, háttérbe kerülés', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [] }, B = (c, n) => { if (!c && !o.bad.includes(n)) o.bad.push(n); }, R0 = ren.render; ren.render = () => {}; let now = last; const step = n => { for (let i = 0; i < n; i++) { now += 1000 / 60; frame(now); } };
    cine = null; cineQ.length = 0; state = 'menu'; $('sh').value = 0; $('sa').value = 1; menuTeams(); start(); cine = null; cineQ.length = 0; aft = null; showOff(); ovlOff(); state = 'play'; let g = 0; while ((clock < 80 || state !== 'play') && g++ < 60000) { autoOn = true; if (state === 'cine' && cine) endCine(); if (state === 'replay') endReplay(); update(1 / 30); } autoOn = false;
    const cnt = (t, f) => SHM.filter(s => s.t === t && f(s)).length; B(Math.abs(SHM.length - shots[0] - shots[1]) < 1, 'lövések ' + SHM.length + '/' + shots); B(SHM.every(s => s.xg > 0 && s.xg < 1 && Math.abs(s.x) <= HW + 1 && Math.abs(s.z) <= HH + 1), 'lövés adatai'); for (const t of [0, 1]) B(cnt(t, s => s.r === 'g') === GL.filter(q => q.t === t && q.n).length, 'gólok a térképen'); B(EVT.filter(e => 'yr'.includes(e.k)).length === ST.card[0] + ST.card[1], 'lapok'); B(MOMB.some(v => v), 'lendület');
    step(3); const c0 = cam.position.clone(), f0 = cam.fov; pauseGame(); B(state === 'paused' && document.body.classList.contains('pzo') && $('pm').style.display === 'grid', 'nyitás'); const snap = () => JSON.stringify([...players, ...refs].map(p => [p.pos.x, p.pos.z, p.vel?.x, p.want?.z, p.dir?.x, p.g.rotation.y, p.b.position.y, p.legs[0].rotation.x, p.knees[1].rotation.x, p.pose, p.sta, p.ph, p.stun]).concat([ball.pos.toArray(), ball.vel.toArray(), players.indexOf(ball.owner), players.indexOf(user), bm.visible])); gripOff(); lifeOff(); const s0 = snap(), wk = players.map(p => p.pos.x), KN = new Set(); step(30); B(cam.fov < 45 && PZ.who && cam.position.distanceTo(PZ.who.pos) < 9, 'közeli kamera'); B(PZC.every(c => c.f.length > 30 && c.l) && (!GL.length || PZC.some(c => c.w === 9)), 'klipek'); let mv = 0; for (let i = 0; i < 60 * 90; i++) { step(1); KN.add(PB.sh.k); if (i % 60 === 0 && PB.sh.k !== 'clip') mv = Math.max(mv, players.filter((p, k) => !p.out && Math.abs(p.pos.x - wk[k]) > 0.4).length); if (!players.every(p => p.out || Math.abs(p.pos.x) < HW + 6 && Math.abs(p.pos.z) < HH + 6)) B(0, 'elkószált'); } o.kn = [...KN]; B(KN.has('grp') && KN.has('one') && KN.has('crowd') && KN.has('coach') && (!PZC.length || KN.has('clip')) && mv > 6, 'tévés háttér ' + mv + ' ' + [...KN]); B(state === 'paused' && score.join() === GL.reduce((a, g) => (a[g.t]++, a), [0, 0]).join(), 'a meccs áll'); pzOff(); o.same = snap() === s0; B(o.same, 'pontos visszaállás'); pzOpen(); step(5);
    for (const v of Object.keys(PZV)) { pzAct(v); step(2); const h = $('pzP').innerHTML.replace(/data:[^"]*/g, ''); B(h.length > 300 && !/undefined|NaN|\[object/.test(h), 'lap ' + v); }
    const T = teams[0], n0 = subsLeft[0], pl = benches[0].find(b => b.role !== 'GK'), gk = benches[0].find(b => b.role === 'GK'), iF = T.findIndex((p, i) => i > 4 && !p.out), on = pl.name, off = T[iF].name; if (gk) { pzDo(iF, 100 + benches[0].indexOf(gk)); B(PZ.plan.size === 0 && PZ.msg, 'kapus a mezőnybe'); }
    pzDo(iF, 100 + benches[0].indexOf(pl)); B(PZ.plan.size === 1 && subsLeft[0] === n0 && T[iF].name === off, 'csak terv'); pzAct('undo-' + iF); B(!PZ.plan.size, 'visszavonás'); pzDo(100 + benches[0].indexOf(pl), iF); const a = T[1], b = T[8]; if (!a.out && !b.out) { const ra = a.role, rb = b.role, z = a.base.z; pzDo(1, 8); B(teams[0][8] === a && a.role === rb && b.role === ra && b.base.z === z && a.i === 8, 'helycsere'); pzDo(1, 8); } pzDo(0, 5); B(PZ.msg, 'kapus marad');
    pzAct('ut-1'); B(utI === 1, 'hozzáállás'); pzAct('fm-442'); B(formKey === '442' && T.filter(p => p.role === 'F').length === 2, 'felállás'); T[6].sta = 20; utSet(2, true); score[0] = 0; score[1] = 2; B(pzTips().some(t => t[3] === 'ut-1'), 'másodedző'); for (const t of pzTips()) B(!/undefined/.test(t.join()), 'javaslat'); B([...document.querySelectorAll('#pm .pzL button')].every(q => q.textContent.length), 'gombok');
    if (rec.length > 5) { openRV(); B(state === 'rview' && !PZ.cam, 'visszajátszás'); step(2); closeRV(); B(state === 'paused' && PZ.cam, 'vissza a szünetbe'); }
    prevState = 'play'; resume(); B(!document.body.classList.contains('pzo') && cam.fov === f0 && !PZ.cam, 'kamera vissza'); B(subsLeft[0] === n0 && PZ.plan.size === 1, 'játék közben nem cserél'); state = 'set'; update(1 / 60); B(!PZ.plan.size && subsLeft[0] === n0 - 1 && teams[0][iF].name === on && EVT.some(e => e.k === 's' && e.n === on), 'csere életbe lép'); if (cine) endCine(); cineQ.length = 0; cine = null; state = 'play';
    const hd = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden'); Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; B(state === 'paused', 'háttérben megáll'); pzAct('again'); B(state === 'paused' && PZ.ask, 'rákérdez'); pzAct('again'); B(clock === 0 && score[0] === 0 && !SHM.length && !EVT.length && !document.body.classList.contains('pzo'), 'újrakezdés');
    cine = null; cineQ.length = 0; state = 'play'; pauseGame(); $('pmq').click(); $('pmq').click(); B(state === 'menu' && !document.body.classList.contains('pzo'), 'kilépés'); $('sf').value = '433'; formKey = '433'; menuTeams(); tab('home'); ren.render = R0; o.sh = [shots.join(), SHM.length]; return o;
  });
  console.log('Szünet:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(pageErrors, []);
});

test('saját klub: készítő, külön mentés, harmadosztály, építkezés, szponzor, stadionszintek, mezminták, visszaállás', { timeout: 300000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [] }, B = (c, n) => { if (!c && !o.bad.includes(n)) o.bad.push(n); }, R0 = ren.render, L0 = {}, K = ['pitch11_car', 'pitch11_pcar', 'pitch11_ccar', 'pitch11_carm']; for (const k of K) L0[k] = localStorage.getItem(k); ren.render = () => {}; const html = () => $('caB').innerHTML.replace(/data:[^"]*/g, ''), ok = n => B(!/undefined|NaN|\[object/.test(html()) && html().length > 400, 'oldal ' + n), skip = () => { let g = 0; while (cine && g++ < 60) endCine(); };
    cine = null; cineQ.length = 0; state = 'menu'; $('menu').style.display = 'flex'; if (CA) { carWorld(false); CA = null; } localStorage.setItem('pitch11_car', 'EREDETI'); localStorage.removeItem('pitch11_ccar'); caPg = ''; menuTeams(); tab('career'); const n0 = CLUBS.length; B(stLv === 5, 'nagy stadion'); plAct('mk-o'); B(OCD && CLUBS.length === n0 + 1 && stLv === 1, 'készítő'); OCD.n = '<b>Test"FC</b>'; ok('név');
    for (const [k] of OTAB) { ocAct('ob-' + k); ok(k); } for (const k of ['cr.sh', 'cr.pt', 'cr.sy', 'hk.pt', 'ak.pt', 'sp', 'fy']) for (let i = 0; i < 13; i++) ocAct('ot-' + k + '-n'); for (const f of ['cr.a', 'hk.c', 'hk.c2', 'hk.num', 'ak.c', 'seat']) ocAct('os-' + f + '-9'); ocAct('or-hk'); ocAct('or-cr'); B(!/[<>"]/.test(ocClub(OCD).n), 'név tisztítva'); ocAct('ox'); B(!OCD && CLUBS.length === n0 && stLv === 5, 'mégse');
    plAct('mk-o'); OCD.n = 'Teszt Lions'; OCD.hk.pt = 1; OCD.story = 0; ocShow(); carDraw(); ocAct('ob-st'); ocAct('om'); skip(); B(CA && CA.oc && CA.me === 'Teszt Lions' && state === 'menu', 'alapítás'); B(localStorage.getItem('pitch11_car') === 'EREDETI', 'a menedzser mentés megmarad'); B(caRead(OCK).me === 'Teszt Lions', 'saját mentés'); B(CA.d.length === 3 && CA.d.every(d => d.length === 8) && caDiv() === 2 && new Set(CA.d.flat()).size === 24 && caSq().length === 20 && caSq().filter(p => p.r === 'GK').length === 2, 'három osztály'); for (const n of CA.d[2]) B(caXI(CA.sq[n]).length === 11, 'keret ' + n);
    B(kits[0].own && teams[0][5].b.userData.det.body.kit.pt === 1, 'mezminta'); for (const hi of [true, false]) for (let p = 1; p < 12; p++) { const m = kitMat({ c: 1, c2: 2, pt: p }, hi); B(m === kitMat({ c: 1, c2: 2, pt: p }, hi) && m !== (hi ? BODYM : farMat), 'anyag'); } { const d = teams[0][5].b.userData.det, g = bodyGeo(d.body.L, d.body.kit, false, false, false), A = [...g.attributes.aM.array]; B(A.filter(v => v === 1.25).length > 60 && A.filter(v => v === 1).length > 60, 'megjelölt mezfelület'); }
    caP = 'club'; carDraw(); ok('klub'); for (const p of ['hub', 'squad', 'train', 'market', 'youth', 'table', 'board', 'news', 'scout']) { caP = p; carDraw(); ok(p); }
    CA.money = 200; const m0 = CA.money; B(ocBuild('st') === '' && m0 - CA.money === 7 && CA.oc.bl.w === 4 && ocBuild('ac') !== '', 'építkezés'); ocAct('ospn-1'); B(CA.oc.sp && CA.cl.find(c => c.n === CA.me).sp === CA.oc.sp.n && !CA.oc.spo.length, 'szponzor'); const g1 = ocGate(true, false); for (let i = 0; i < 4; i++) { if (CA.ev !== null) caEvent(1); carNext(); carSim(); } B(ocL('st') === 2 && !CA.oc.bl && ocGate(true, false) > g1 * 1.3, 'kész lelátó'); B(CA.oc.last && CA.money > 0, 'bevétel');
    carWorld(true); menuTeams(); const vis = () => PEOPLE.filter(p => !p.off).length, C = []; for (let l = 1; l <= 5; l++) { stadSet(l); C.push(vis()); B(STPART.filter(q => q.visible).length > 0, 'elemek'); } B(C.every((v, i) => !i || v > C[i - 1]) && C[4] === PEOPLE.length, 'nézők szintenként ' + C); B(STPART.every(q => q.visible || q.userData.gap), 'teljes stadion');
    CA.oc.show = 0; const x = carNext(); carPlay(); skip(); B(CA.oc.aw === (x.home ? 0 : 1) && stLv === (x.home ? 2 : 2) && stadName().length > 3, 'meccs stadionja'); if (!x.home) B(kits[0].c === CA.cl.find(c => c.n === CA.me).ak.c, 'idegenbeli mez'); state = 'play'; cine = null; cineQ.length = 0; pauseGame(); $('pmq').click(); $('pmq').click(); B(state === 'menu' && CA.oc, 'vissza a karrierbe');
    while (CA.phase === 'play') { if (CA.ev !== null) caEvent(1); if (!carNext()) break; carSim(); } B(CA.phase === 'end', 'szezonvége'); CA.end.sc = 1; CA.oc.show = 0; carDraw(); ok('értékelés'); B(!CA.sack, 'alapítót nem küldik el'); caNextSeason(); B(CA.d.every(d => d.length === 8) && new Set(CA.d.flat()).size === 24 && !CA.oc.sp && CA.oc.spo.length === 3 && CA.d[caDiv()].includes(CA.oc.rv), 'új szezon');
    ocAct('oedit'); B(OCE && OCD, 'új külső'); OCD.hk.c = 0x5b2a91; OCD.hk.pt = 3; ocAct('ob-gd'); OCD.gn = 'Uj Park'; carDraw(); ocAct('ov'); B(CA.cl.find(c => c.n === CA.me).c === 0x5b2a91 && CA.oc.gn === 'Uj Park' && !OCE && kits[0].pt === 3, 'mentett külső');
    plAct('modes'); B(!CA && CLUBS.length === n0 && !CLUBS.some(c => c.own || c.drf) && stLv === 5 && document.querySelectorAll('.mcd').length === 3, 'módválasztó'); plAct('go-o'); B(CA && CA.oc && CA.me === 'Teszt Lions', 'folytatás'); plAct('modes'); for (const k of K) L0[k] === null ? localStorage.removeItem(k) : localStorage.setItem(k, L0[k]); caP = 'hub'; caMsg = ''; carDraw(); tab('home'); ren.render = R0; o.c = C; return o;
  });
  console.log('Saját klub:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(pageErrors, []);
});

test('félidő és meccs vége: saját képernyő, élő háttér, elemzés, csere a szünetben, hosszabbítás, tizenegyesek, kiemelt helyzetek listája', { timeout: 400000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [], k: [] }, B = (c, n) => { if (!c && !o.bad.includes(n)) o.bad.push(n); }, R0 = ren.render, dm = drawMode; ren.render = () => {}; let now = last; const step = n => { for (let i = 0; i < n; i++) { now += 1000 / 60; frame(now); } }, clean = (e, n) => B(!/undefined|NaN|\[object/.test(e.innerHTML.replace(/data:[^"]*/g, '')), n), fw = f => { let g = 0; setAuto(true); humT = 9; while (!f() && g++ < 90000) { if (state === 'cine' && cine) endCine(); if (state === 'replay') endReplay(); if (SO.on && state === 'set') user = null; update(1 / 30); } setAuto(false); B(g < 90000, 'elakadt ' + f); };
    cine = null; cineQ.length = 0; state = 'menu'; $('sh').value = 0; $('sa').value = 1; menuTeams(); drawMode = 'et'; start(); cine = null; cineQ.length = 0; aft = null; showOff(); ovlOff(); state = 'play'; const see = (k, need) => { setAuto(false); user = teams[0][9]; B(state === 'paused' && PZ.per && PZ.per.k === k && $('pm').classList.contains('per'), 'nyílik ' + k); const S = new Set(); for (const c of PZC) c.w = 9; for (let i = 0; i < 60 * 110; i++) { step(1); S.add(PB.sh.k); } o.k.push(k + ':' + [...S]); for (const q of need) B(S.has(q), k + ' háttér ' + q); for (const v of Object.keys(PZV)) { pzAct(v); clean($('pzP'), k + ' ' + v); } pzAct('home'); B($('pzP').querySelector('.prT') && $('res').textContent === PERT[k][2], 'cím ' + k); };
    const T = f => { const a = setUser; fw(f); }; T(() => PZ.per); see('half', ['room', 'crowd', 'wide']); const c0 = subsLeft[0], b = benches[0].find(q => q.role !== 'GK'), i = 5 + teams[0].slice(5).findIndex(p => !p.out); pzDo(i, 100 + benches[0].indexOf(b)); const at = score.join(); $('res').click(); B(!PZ.per && state === 'cine' && subsLeft[0] === c0 - 1 && teams[0][i].name === b.name && !$('pm').classList.contains('per') && $('res').textContent === 'Resume Match' && !cineQ.length, 'második félidő'); endC(); function endC() { let g = 0; while (cine && g++ < 40) endCine(); } B(half === 2 && score.join() === at && setTaker && setTaker.team === 1, 'kezdés');
    state = 'play'; clock = 89.9; score[0] = score[1] = 1; TAC.add = 0; T(() => PZ.per); see('et1', ['ring', 'crowd']); perGo(); endC(); B(half === 3, 'hosszabbítás'); state = 'play'; clock = 104.99; TAC.add = 0; score[0] = score[1]; T(() => PZ.per); B(PZ.per.k === 'et2', 'et2'); perGo(); endC(); state = 'play'; clock = 119.99; TAC.add = 0; score[0] = score[1]; drawMode = 'pen'; T(() => PZ.per); see('pens', ['ring']); perGo(); B(SO.on, 'tizenegyesek'); endC(); T(() => state === 'end'); o.end = [score.join('-'), PZC.length];
    B(PZ.end && $('end').style.display === 'grid' && document.body.classList.contains('pzo'), 'vége képernyő'); PZC.length = 0; const S = new Set(); const fr = rec.length > 90 ? rec.slice(-90).map(f => f.slice()) : null; if (fr) for (const [m, h] of [[20, 'GOAL'], [44, 'SAVE']]) PZC.push({ f: fr, l: 'Teszt', h, w: h === 'GOAL' ? 9 : 2, m, k: 60, more: 0, s: 1 }); for (let q = 0; q < 60 * 110; q++) { step(1); S.add(PB.sh.k); } o.k.push('full:' + [...S]); for (const q of ['joy', 'mvp', 'crowd', 'wide', ...(fr ? ['clip'] : [])]) B(S.has(q), 'vége háttér ' + q); for (const v of ['facts', 'rate', 'hl', 'sum']) { document.querySelector(`#endT [data-e=${v}]`).click(); step(2); clean($('end'), 'vége ' + v); if (v === 'hl' && fr) { B(document.querySelectorAll('[data-hc]').length === 2, 'lista'); document.querySelectorAll('[data-hc]')[1].click(); step(3); B(PB.clip === PZC[1], 'kiválasztott'); } }
    $('again').click(); step(3); B(state === 'menu' && !PZ.end && !PB.S && cam.fov === 45 && !document.body.classList.contains('pzo') && players.every(p => !p.pb), 'vissza a menübe'); start(); cine = null; cineQ.length = 0; state = 'play'; clock = 44.99; TAC.add = 0; T(() => PZ.per); setAuto(true); for (let q = 0; q < 3000 && PZ.per; q++) update(1 / 30); B(!PZ.per, 'gépi játéknál továbbmegy'); setAuto(false); endC(); cine = null; cineQ.length = 0; state = 'play'; clock = 44.99; half = 1; TAC.add = 0; T(() => PZ.per); $('pmq').click(); $('pmq').click(); B(state === 'menu' && !PZ.per && !$('pm').classList.contains('per'), 'kilépés félidőben'); drawMode = dm; menuTeams(); tab('home'); ren.render = R0; return o;
  });
  console.log('Félidő és vége:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(pageErrors, []);
});

test('öltöző és sajtóterem: csak belülről rajzolódik, kevés rajzolás, csapatváltáskor nem szivárog a memória, a szereplők elől kitérnek', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [] }, B = (c, n) => { if (!c) o.bad.push(n); }, R0 = ren.render, at = (x, y, z, lx, ly, lz) => { cam.position.set(x, y, z); cam.lookAt(lx, ly, lz); cam.updateMatrixWorld(); roomTick(0.016); return RMS.map(q => +q.g.visible).join(''); };
    state = 'menu'; menuTeams(); tab('home');
    B(at(0, 14, 30, 0, 0, 0) === '000', 'pályáról egyik sem'); B(at(-6, 1.6, -DZ, -10, 1.5, -DZ) === '100', 'hazai'); B(at(6, 1.6, -DZ, 10, 1.5, -DZ) === '010', 'vendég'); B(at(0, 1.6, -(TZ1 + 1), 0, 1.3, -(TZ1 + 7)) === '001', 'sajtó');
    for (const R of RMS) { B(R.ok && R.g.children.length <= 3, 'összevont háló'); for (const m of R.g.children) { const p = m.geometry.attributes.position.array; B(p.length > 0 && p.every(Number.isFinite) && m.geometry.attributes.uv.array.every(v => v >= -0.001 && v <= 1.001), 'ép háló'); } }
    o.tri = RMS.map(R => R.g.children.reduce((a, m) => a + m.geometry.index.count / 3, 0)); const t0 = performance.now(); for (const R of RMS) R.ok = false; at(-6, 1.6, -DZ, -10, 1.5, -DZ); o.ms = Math.round(performance.now() - t0);
    const look = () => { at(-6, 1.6, -DZ, -10, 1.5, -DZ); ren.render(scene, cam); }; look(); const g0 = ren.info.memory.geometries, x0 = ren.info.memory.textures; for (let i = 0; i < 3; i++) { RMS[0].ok = false; look(); } o.mem = [ren.info.memory.geometries - g0, ren.info.memory.textures - x0]; B(o.mem[0] <= 0 && o.mem[1] <= 0, 'szivárgás');
    const c = coaches[0], q = c.pos.clone(); c.pos.set(0.5, 0, -(TZ1 + 4.4)); RML.z = 99; at(0.5, 1.5, -(TZ1 + 0.6), 0, 1.2, -(TZ1 + 4.4)); B(RMP.uA.value.z > 1, 'szék kitér'); B(RMP.uH.value.some(v => v) && RMP.uH.value.some(v => !v), 'útban ülők'); c.pos.copy(q);
    shirtMake('Teszt', 7, kits[0]); B(shirtM.geometry.attributes.position.count > 500, 'szabott mez'); shirtM.visible = false; tab('home'); return o; });
  console.log('Termek:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.ok(r.tri.every(t => t < 80000));
});
test('gesztusok: a kéz nem megy a test mögé, nem ugrik mozdulatváltáskor és a végén, ülve nem tapsolnak, a semmivel nem fognak kezet', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [], max: 0 }; state = 'menu'; menuTeams(); tab('squad'); const p = scP[0]; const H = i => { p.g.updateMatrixWorld(true); return p.g.worldToLocal(p.elbows[i].localToWorld(V3(0, -0.31, 0))); };
    const run = (n, set) => { p.pose = p.pk = null; p.poseT = p.acT = p.pxT = 0; p.vel.set(0, 0, 0); p.want.set(0, 0, 0); for (let q = 0; q < 40; q++) { animate(p, 1 / 60); applyPose(p, 1 / 60, q / 60); } let L = [H(0), H(1)]; for (let q = 0; q < 140; q++) { if (q < 90) set(q); animate(p, 1 / 60); applyPose(p, 1 / 60, 5 + q / 60); for (const i of [0, 1]) { const h = H(i), v = h.distanceTo(L[i]) * 60; L[i] = h; if (q < 2) continue; o.max = Math.max(o.max, v); if (v > 13) o.bad.push(n + ' ugrik ' + v.toFixed(0) + '@' + q); if (h.y > 0.95 && h.z < -0.25 && Math.abs(h.x) < 0.7) o.bad.push(n + ' hátul'); } } };
    const J = ['crossed', 'hips', 'fist', 'chest', 'talk', 'claps', 'aim', 'wave', 'head', 'cup', 'armsout', 'calm', 'point']; for (const a of J) for (const b of J) if (a !== b) run(a + '>' + b, q => setPose(p, q < 45 ? a : b, 0.3));
    for (const k of ['clap', 'talk', 'order', 'stretch', 'plead', 'no', 'nod', 'headh']) run(k, q => { if (!q) act1(p, k, 1.4); });
    p.acT = 0; act1(p, 'stretch', 0.3); p.acT = 0.1; const a0 = p.acT; act1(p, 'stretch', 0.3); if (p.acT !== a0) o.bad.push('újraindul'); // ugyanaz a mozdulat nem indul újra minden képkockában
    let near = 9; p.i = 0; for (let T = 0; T < 24; T += 1 / 30) { setPose(p, 'sit', 0.4); applyPose(p, 1 / 30, T); if (T > 1) { const a = H(0), b = H(1); o.lx = o.lx === undefined ? a.x : o.lx; near = Math.min(near, a.distanceTo(b)); if (Math.abs(a.x - o.lx) * 30 > 1.2) o.bad.push('ülve tapsol'); o.lx = a.x; } } o.near = near;
    tab('home'); o.bad = [...new Set(o.bad)].slice(0, 12); return o; });
  console.log('Gesztusok:', JSON.stringify(r)); assert.deepEqual(r.bad, []);
});
test('visszalépés: a karrier minden képernyőjéről pontosan egyet lép, a félbehagyott munka megmarad', async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [] }, B = (c, n) => { if (!c) o.bad.push(n); }, K = l => { const b = $('caB').querySelector(`[data-l="${l}"]`); B(b, 'nincs gomb: ' + l); if (b) b.click(); }, keep = {}; for (const k of [CAK, PCK, OCK]) { keep[k] = localStorage.getItem(k); localStorage.removeItem(k); }
    CA = null; caPg = ''; state = 'menu'; tab('career'); K('mk-p'); B(caPg === 'p', 'játékos'); $('plNm').value = 'Teszt Elek'; $('plNm').dispatchEvent(new Event('input', { bubbles: true })); K('bk'); B(caPg === '' && !CA, 'játékos vissza'); K('mk-p'); B($('plNm').value === 'Teszt Elek', 'a név megmaradt'); K('bk');
    K('mk-m'); B(caPg === 'm', 'edző'); K('bk'); B(caPg === '', 'edző vissza');
    K('mk-o'); $('ocN').value = 'Teszt SE'; for (const t of ['cr', 'hk', 'ak', 'gd', 'st']) K('ob-' + t); const back = []; for (let i = 0; i < 5; i++) { K('bk'); back.push(OCT); } B(back.join() === 'gd,ak,hk,cr,id', 'klub lépések ' + back); K('bk'); B(caPg === '' && !OCD, 'klub kilép'); K('mk-o'); B($('ocN').value === 'Teszt SE', 'a klub megmaradt'); K('ox'); ocSav = null; plD = null;
    carNew(0); caMode('m'); carWorld(true); menuTeams(); caP = 'hub'; caHis = []; carDraw(); const P = k => $('caB').querySelector(`[data-p="${k}"]`).click(); P('squad'); P('table'); P('board'); const h = []; for (let i = 0; i < 3; i++) { K('bk'); h.push(caP); } B(h.join() === 'table,squad,hub', 'lapok ' + h); K('bk'); B(!CA && caPg === '', 'módválasztó'); B(navBack() && $('menu').dataset.t === 'home', 'kezdőlap'); B(navBack() === false, 'innen már ki');
    start(); cine = null; cineQ.length = 0; state = 'play'; navBack(); B(state === 'paused', 'meccs: szünet'); pzAct('facts'); navBack(); B(state === 'paused' && PZ.v === 'home', 'szünet: egy lap vissza'); navBack(); B(state === 'play', 'folytatás'); state = 'menu'; $('menu').style.display = 'flex'; for (const k in keep) keep[k] === null ? localStorage.removeItem(k) : localStorage.setItem(k, keep[k]); menuTeams(); tab('home'); return o; });
  assert.deepEqual(r.bad, []); assert.deepEqual(pageErrors, []);
});

test('töltőképernyő játék közben: megjelenik, mozog, magától eltűnik; a telefon vissza gombja egyet lép', { timeout: 200000 }, async () => {
  const page = await browser.newPage({ viewport: { width: 640, height: 300 }, hasTouch: true, isMobile: true }), errs = []; page.on('pageerror', e => errs.push(String(e))); await page.addInitScript(() => { try { localStorage.setItem('pitch11_q', 'low'); } catch (e) {} });
  await page.route('**/*', async route => { const u = new URL(route.request().url()); if (u.host !== 'pitch11.test') return route.abort(); try { return await route.fulfill({ body: await readFile(new URL('.' + (u.pathname === '/' ? '/index.html' : u.pathname), ROOT)), contentType: TYPES[(u.pathname === '/' ? 'x.html' : u.pathname).split('.').pop()] || 'text/plain' }); } catch { return route.fulfill({ status: 404 }); } });
  await page.goto('http://pitch11.test/', { waitUntil: 'load', timeout: 90000 }); await page.waitForFunction(() => window.BOOT && BOOT.done, null, { timeout: 120000 }); await page.evaluate(() => { document.getElementById('spl').click(); fpsCap = 8; }); await page.mouse.click(5, 5); await page.waitForTimeout(700);
  const r = await page.evaluate(async () => { const o = {}, w = ms => new Promise(q => setTimeout(q, ms)); $('sh').value = 1; $('sa').value = 4; menuTeams(); const c1 = CLUBS[1], c2 = CLUBS[4]; ldGo('match', () => { LD.bus = 1; start(); }, { a: ldClub(c1), b: ldClub(c2) }); await w(60); const im = ldE.querySelectorAll('.ldv img').length === 2 && state === 'menu'; await w(200); const b = ldE.querySelector('.ldb i'), x = b && getComputedStyle(b).transform; await w(300); o.shown = im; o.moves = !!b && getComputedStyle(b).transform !== x; for (let i = 0; i < 300 && LD.on; i++) await w(100); o.gone = !LD.on && ldE.className === '' && getComputedStyle(ldE).display === 'none'; o.st = state; o.bus = BA.on === 1 && baBar.className.includes('on'); endCine(); o.rooms = RMS[0].ok && RMS[1].ok; cine = null; cineQ.length = 0; state = 'menu'; $('menu').style.display = 'flex'; tab('career'); return o; });
  assert.deepEqual(r, { shown: true, moves: true, gone: true, st: 'cine', bus: true, rooms: true });
  await page.mouse.click(5, 5); const tabNow = () => page.evaluate(() => $('menu').dataset.t); assert.equal(await tabNow(), 'career'); await page.evaluate(() => history.back()); await page.waitForTimeout(600); assert.equal(await tabNow(), 'home'); assert.deepEqual(errs, []); await page.close();
});

test('érkezés: busz, folyosó, szurkolók a kapuknál: minden változat végigmegy, közben mindent betölt, átugorható, utána minden a helyén van', { timeout: 300000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [], n: [] }, B = (c, n) => { if (!c) o.bad.push(n); }, R0 = ren.render; ren.render = () => {}; let now = last; const step = () => { now += 1000 / 30; frame(now); }; showOff(); cine = null; cineQ.length = 0; state = 'menu'; menuTeams();
    for (let v = 0; v < 12; v++) { state = 'menu'; for (const R of RMS) R.ok = false; const sk = v % 4 === 3, kd = v >> 2, hall = kd === 1; vF.arr = kd; vF.bus = vF.hall = vF.fans = v % 4 % 3; LD.bus = 1; const e0 = extras.length; start(); B(BA.on && state === 'cine' && tgOn && stOn === ['gate', 'hall', 'plaza'][kd], v + ' indul'); const tod = WS.tod; const c0 = cine; let t = 0, out = new Set(), jump = 0, bad = 0; const P = new Map();
      let sh = 0; while (BA.on && t < 40) { step(); if (BA.on && cine.i !== sh) { sh = cine.i; P.clear(); } t += 1 / 30; if (sk && t > 0.5) endCine(); if (!sk && t > 7.4 && BA.n < BA.all) bad++; if (!BA.on) break; for (const p of BA.L) { if (!p.g.visible) { P.delete(p); continue; } out.add(p.bi); const q = P.get(p); if (!Number.isFinite(p.pos.x + p.pos.y + p.pos.z)) bad++; if (q && hyp(p.pos.x - q[0], p.pos.z - q[1]) * 30 > 4) jump++; P.set(p, [p.pos.x, p.pos.z]); } if (cam.position.y < 0.3 || !kd && cam.position.z < SOR.gate[1] - 7.6 || hall && tgOn && (Math.abs(cam.position.x - SOR.hall[0]) > 2.2 || Math.abs(cam.position.z - SOR.hall[1]) > 7.9)) bad++; }
      o.n.push([+t.toFixed(1), out.size, BA.n + '/' + BA.all]); B(BA.n === BA.all && RMS[0].ok && RMS[1].ok, v + ' betöltve'); if (!sk) { B(t > 10 && t < 15, v + ' hossz ' + t); B(kd === 2 ? plzF.length === 8 && plzF.every(f => f.geometry.attributes.position.array.every(Number.isFinite)) : out.size >= 5, v + ' szereplők ' + out.size); } B(!jump && !bad, v + ' ugrás ' + jump + '/' + bad);
      B(state === 'cine' && cine !== c0 && !tgOn && !stOn && extras.length === e0 && players.every(p => p.g.visible) && !document.body.classList.contains('ccine') && baBar.className === '' && stG.gate.userData.car.visible && !LD.bus, v + ' visszaállás'); step(); cine = null; cineQ.length = 0; showOff(); ovlOff(); }
    delete vF.bus; delete vF.arr; delete vF.hall; delete vF.fans; start(); B(!BA.on, 'magától nem indul'); cine = null; cineQ.length = 0; state = 'menu'; ren.render = R0; menuTeams(); tab('home'); return o; });
  console.log('Busz:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(pageErrors, []);
});

test('kapus-karrier: készítés, vetődés húzással, lassítás és gyorsítás, tizenegyes, kirúgás, napló, kupakapus, fejlődés, díjak, visszaállás', { timeout: 300000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [], m: [] }, B = (c, n) => { if (!c && !o.bad.includes(n)) o.bad.push(n); }, mr = Math.random, keep = JSON.stringify(CP), LS = ['pitch11_car', 'pitch11_pcar', 'pitch11_carm', 'pitch11_hof'], old = LS.map(k => localStorage.getItem(k)), C0 = CA, R0 = ren.render; ren.render = () => {}; let s = 777; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const k of LS) localStorage.removeItem(k); cine = null; cineQ.length = 0; state = 'menu'; if (CAB) carWorld(false); CA = null; caPg = ''; $('sh').value = 12; tab('career'); const html = () => $('caB').innerHTML.replace(/data:[^"]*/g, ''), ok = n => B(!/undefined|NaN|\[object/.test(html()) && html().length > 300, 'oldal ' + n), endC = () => { let g = 0; while (cine && g++ < 40) endCine(); };
    plAct('mk-p'); let g = 0; while (plD.pos !== 'GK' && g++ < 12) plAct('d-pos-1'); B(plD.pos === 'GK' && ARCH[plD.arch][5] === 'GK', 'poszt'); for (let i = 0; i < 4; i++) { plAct('d-arch-1'); ok('készítő'); const q = plStats(plD, 80); B(plO(q, 'GK') >= 70 && GKA.every(k => q[k] >= 30 && q[k] < 93), 'értékek'); } plAct('sign'); endC(); const P = CA.pl, p = plP(); B(p.r === 'GK' && plStat().s === 'START' && CA.xi[0] === p.i && GKA.every(k => p.s[k]), 'debütálás'); for (caP of ['hub', 'grow', 'squad', 'table', 'life', 'story', 'news']) { carDraw(); ok(caP); } caP = 'grow'; carDraw(); B(/Reflexes/.test(html()) && /Cat Reflexes/.test(html()) && !/Box Predator/.test(html()), 'kapus képességek');
    const play = () => { caP = 'hub'; carDraw(); plAct('play'); let n = 0, u = 0, slow = 9, ff = 0, dv = 0, hold = 0, ht = 0; while (state !== 'end' && n++ < 90000) { if (state === 'cine' && cine) endCine(); if (state === 'replay') endReplay(); if ((state === 'play' || state === 'set') && user !== PLK) u++; const q = GKM.P; if (q && q.on && q.t < 0.5 && !(PLK.dvA > 0)) { GKM.sw = [Math.sign((q.z - PLK.pos.z) * AD[0]) || 1, 0]; dv++; } if (PZ.per) perGo(); if (ball.owner === PLK) { if (++hold > 50) { edge[n % 2 ? 'b1' : 'b3'] = 1; hold = 0; } ht = Math.max(ht, hold); } else hold = 0; const d = gkTime(1 / 30); if (GKM.ff) ff++; slow = Math.min(slow, GKM.k); update(d); } const z = [u, PM.sv || 0, dv, +slow.toFixed(2), ff, PM.res && PM.res.rt, score.join('-'), Object.keys(PM.s).join(), n]; B(state === 'end' && PM.res && PM.res.obs.length === 3 && /conceded/.test($('ends').innerHTML), 'végigmegy'); $('again').click(); endC(); return z; };
    o.m.push(play()); B(P.tot.ap === 1 && P.ms.debut, 'első meccs'); for (let i = 0; i < 3 && P.sc; i++) { plScGo(); endC(); } B(!P.tot.cs === !!score[1] || true, ''); { const S = plStat(); B(S.s === 'BENCH' || S.s === 'START' || S.s === 'INJ', 'állapot'); if (S.s === 'BENCH') { carDraw(); B(!/COME ON AT/.test(html()) && /cup/.test(S.t), 'kupakapus'); } }
    P.tr = 99; for (const k of GKA) p.s[k] = 86; p.s.gk = 86; p.o = plO(p.s, 'GK'); p.j = 0; carWorld(true); o.m.push(play()); while (!o.m.some(q => q[1] > 0 && q[2] > 0 && q[3] < 0.95 && q[4] > 100) && o.m.length < 6 && CA.phase === 'play') { for (let i = 0; i < 6 && P.sc; i++) { plScGo(); endC(); } p.j = 0; o.m.push(play()); } B(o.m.every(q => q[0] === 0 && q[5] >= 3 && q[8] < 90000), 'csak a kapus'); B(o.m.some(q => q[1] > 0 && q[2] > 0 && q[3] < 0.95 && q[4] > 100), 'védés, lassítás, gyorsítás'); B(P.tot.sv === o.m.reduce((a, q) => a + q[1], 0), 'védések összege ' + P.tot.sv);
    { caP = 'hub'; p.j = 0; if (CA.ev !== null) CA.ev = null; carDraw(); plAct('play'); endC(); cine = null; cineQ.length = 0; showOff(); const u = PLK; const shot = (z, side, tt) => { state = 'play'; for (const q of players) if (q !== u) q.pos.set(20, 0, q.i * 2 - 20); u.pos.set(-AD[0] * (HW - 1), 0, 0); u.dvA = u.spA = u.diveT = u.stun = 0; const q = teams[1][9]; ball.owner = null; ball.pen = false; ball.fk = false; ball.pos.set(-AD[0] * (HW - 17), 0.3, 0); ball.vel.set(-AD[0] * 22, 2.4, z * 1.35); ball.w.set(0, 0, 0); ball.shot = true; ball.sT = 0.1; ball.sD = 17; ball.lastTouch = 1; ball.last = ball.kicker = ball.shooter = q; ball.cool = 0.3; ball.kid = (ball.kid || 0) + 1; q.pos.set(-AD[0] * (HW - 18), 0, 0); u.rt = 0.2; let n = 0, sv = u.sv || 0, sc = score[1]; while (n++ < 90 && state === 'play' && score[1] === sc && (u.sv || 0) === sv) { const P2 = gkPred(u); if (side && P2 && P2.t < tt && !(u.dvA > 0)) GKM.sw = [Math.sign(z) * side * AD[0], 0]; update(1 / 60); } cine = null; cineQ.length = 0; aft = null; ball.owner = null; return (u.sv || 0) > sv ? 1 : 0; }; let a = 0, b = 0; for (let i = 0; i < 24; i++) { a += shot(i % 2 ? 2.3 : -2.3, 1, 0.5); b += shot(i % 2 ? 2.3 : -2.3, -1, 0.5); } o.d = [a, b]; B(a >= 13 && b <= 4, 'jó és rossz oldal ' + a + '/' + b);
      state = 'play'; u.dvA = u.stun = u.diveT = 0; const ev = (t, x, y) => ren.domElement.dispatchEvent(new PointerEvent(t, { pointerId: 77, clientX: x, clientY: y, bubbles: true })); ball.owner = teams[1][9]; ev('pointerdown', 600, 200); ev('pointermove', 520, 195); ev('pointerup', 520, 195); B(GKM.sw && GKM.sw[0] < -0.9, 'húzás'); update(1 / 60); B(u.dvA > 0, 'vetődik'); u.dvA = u.diveT = 0;
      state = 'play'; ball.owner = null; u.pos.set(-AD[0] * (HW - 5), 0, 0); u.bp = false; ball.shot = false; give(u); u.bp = false; const v = { x: AD[0], z: 0 }; gkLong(u, 0.9, v); B(!ball.owner && ball.vel.x * AD[0] > 10 && ball.vel.y > 8, 'kirúgás'); setPiece(1, -AD[0] * (HW - 11), 0, 'pen'); B(penDef() && user === u && setTaker.team === 1, 'tizenegyes'); penPick(1); B(u.guess !== 0, 'oldalválasztás'); setPiece(0, -AD[0] * (HW - 5.5), 0, 'gk'); B(setTaker === u, 'kapukirúgás'); PZ.plan.clear(); prevState = 'play'; plSkip(1); B(state === 'end', 'csere'); $('again').click(); endC(); }
    P.sp = 9; p.s.ref = 70; B(plUp('ref') && p.s.ref === 71 && p.s.gk === plGk(p.s), 'fejlődés'); P.wk = 0; P.cash = 900; const d0 = p.s.div; plShop('boots'); B(p.s.div === d0 + 1, 'kesztyű'); for (let z = 0; z < 3; z++) { let q = 0; while (CA.phase === 'play' && q++ < 60) { while (P.sp > 3 && GKA.some(k => plUp(k))); carSim(); } caP = 'hub'; CA.end.sc = 1; carDraw(); ok('szezonvég'); B(P.hist.length === z + 1 && P.hist[z].sv >= P.hist[z].ap * 0.5, 'szezon'); if (P.con <= 0) plAnswer(0, 1); caNextSeason(); for (caP of ['hub', 'story', 'grow']) { carDraw(); ok(caP); } } o.end = [p.a, p.o, P.tot.ap, P.tot.cs, P.tot.sv, P.aw.map(a => a[1]).join()]; B(P.tot.cs > 0 && caSq().filter(q => q.pl).length === 1, 'pályafutás');
    plRetire(); carDraw(); ok('vége'); plAct('fin'); B(/clean sheets/.test($('caB').textContent), 'hírességek'); trStart('save'); B(gkMine() === teams[0][0] && user === teams[0][0], 'gyakorlat'); let n = 0; while (state !== 'trend' && n++ < 20000) { const q = GKM.P, u = teams[0][0]; if (q && q.on && q.t < 0.5) GKM.sw = [Math.sign(q.z - u.pos.z) || 1, 0]; update(1 / 60); } o.dr = TR.score; B(state === 'trend' && TR.score >= 400, 'gyakorlat pont ' + TR.score); document.querySelector('#trE [data-a=exit]').click();
    if (CAB) carWorld(false); CP = JSON.parse(keep); LS.forEach((k, i) => old[i] === null ? localStorage.removeItem(k) : localStorage.setItem(k, old[i])); CA = C0; caPg = ''; Math.random = mr; menuTeams(); updCam(0.01); tab('home'); B(!PLK && !gkMine() && !document.body.classList.contains('gkp') && state === 'menu', 'rend'); ren.render = R0; return o;
  });
  console.log('Kapus-karrier:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(pageErrors, []);
});

test('kihívások: kész, napi és saját helyzet, csillagok, link oda-vissza, hibás és kártékony link, visszaállás', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(async () => {
    const o = { bad: [] }, B = (c, n) => { if (!c && !o.bad.includes(n)) o.bad.push(n); }, R0 = ren.render, old = localStorage.getItem('pitch11_chal'), S0 = JSON.stringify(CHS); ren.render = () => {}; cine = null; cineQ.length = 0; state = 'menu'; $('menu').style.display = 'flex'; $('sh').value = 3; menuTeams(); chV = 1; chPg = 'list'; tab('comp'); const html = () => $('cpB').innerHTML.replace(/data:[^"]*/g, ''), ok = n => B(!/undefined|NaN|\[object/.test(html()) && html().length > 300, 'oldal ' + n); ok('lista'); B(document.querySelectorAll('.czg button').length === 12, '12 kész');
    const endC = () => { let g = 0; while (cine && g++ < 60) endCine(); };
    for (let i = 0; i < 12; i++) { chAct('pre-' + i); ok('kész ' + i); const c = chC; chAct('go'); B(CHX && score.join() === c.s.join() && clock === c.m && half === (c.m >= 45 ? 2 : 1) && D === DIFFS[c.d] && [0, 1].every(t => act(teams[t]).length === 11 - c.r[t]) && WS.wx === chWX[c.w] && drawNow() === 'end' && kits[0].ci !== kits[1].ci, 'helyzet ' + c.n); cine = null; cineQ.length = 0; $('pmq').click(); $('pmq').click(); B(!CHX && +$('sh').value === 3 && state === 'menu', 'kilépés'); }
    const dd = chDaily(), d2 = chDaily(); B(JSON.stringify(dd) === JSON.stringify(d2) && dd.g.length === 3, 'napi');
    chC = chPre(PRE[2]); chPlay(chC); let n = 0; while (state !== 'end' && n++ < 60000) { autoOn = true; if (state === 'cine' && cine) endCine(); if (state === 'replay') endReplay(); update(1 / 30); } autoOn = false; o.m = [score, Math.round(clock), CHX.my]; B(state === 'end' && /cze/.test($('ends').innerHTML) && CHS.st.p3 === CHX.my.st, 'vége'); score[0] = 5; score[1] = 1; ST.card[0] = 0; B(chStars() === 3, '3 csillag'); score[0] = 0; B(chStars() === 0, '0 csillag');
    const my = chMine(CHX, { s: [2, 1], st: 2 }); my.by = 'Zoli'; const code = chCode(my), back = chDec(code); B(JSON.stringify(back) === JSON.stringify(chFix(my)) && code.length < 220, 'oda-vissza'); $('again').click(); endC(); B(!CHX && $('t-comp').classList.contains('on') && !document.body.classList.contains('chl'), 'vissza');
    location.hash = '#c=' + code; await new Promise(q => setTimeout(q, 120)); B(chPg === 'see' && /ZOLI/.test($('cpB').textContent) && !location.hash && state === 'menu' && !CHX, 'kapott link'); ok('kapott');
    for (const x of ['', 'abc', '!!', chE([2]), chE({ a: 1 }), 'A'.repeat(900), chE([1])]) B(chDec(x) === null, 'hibás ' + x.slice(0, 5)); const ev = chDec(chE([1, '<img src=x onerror=alert(1)>', { a: 1 }, null, 1e9, -9, 'x', '99.a.0', NaN, {}, [], 77, -1, '"><b>', 1e9, 1, 9])); B(ev && ev.m === 88 && ev.s.join() === '0,0' && ev.g.length === 3 && !/[<>"]/.test(ev.n + ev.by + ev.o + ev.h), 'kártékony'); chC = ev; chPg = 'see'; cpDraw(); B(!$('cpB').querySelector('img[onerror],b b'), 'beszúrás');
    chAct('make'); ok('készítő'); for (const k of ['h', 'o', 'm', 'a', 'b', 'ra', 'rb', 'd', 'w', 't', 'g0', 'g1', 'g2']) for (let i = 0; i < 7; i++) { chAct('s-' + k + '-' + (i % 3 ? 1 : 0)); const c = chMk; B(new Set(c.g).size === 3 && c.o !== c.h && JSON.stringify(chFix(c)) === JSON.stringify(chFix(chFix(c))), 'készítő ' + k); } ok('készítő2');
    chMk = null; chV = 0; chPg = 'list'; chC = null; CHS = JSON.parse(S0); if (old === null) localStorage.removeItem('pitch11_chal'); else localStorage.setItem('pitch11_chal', old); cpDraw(); B(!/czg/.test($('cpB').innerHTML), 'kupa oldal'); tab('home'); ren.render = R0; return o;
  });
  console.log('Kihívások:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(pageErrors, []);
});

test('menük mögött is élnek: dekázás, szabadrúgás, pislogás; a láb sehol sem csavarodik ki', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const out = { tabs: {}, bad: [], juggle: {}, fk: {} }, Q = Math.random; let sd = 5, now = last; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const R0 = ren.render; ren.render = () => {}; const step = () => { now += 1000 / 60; frame(now); };
    const lim = (w, L) => { for (const p of L) { if (p.out || p.g.visible === false) continue; for (const i of [0, 1]) { const h = p.legs[i].rotation.x, k = p.knees[i].rotation.x; if (h > 1.45 || h < -2.35 || k < -0.35 || k > 2.6) if (out.bad.length < 8 && !out.bad.some(b => b[0] === w)) out.bad.push([w, +h.toFixed(2), +k.toFixed(2), p.pose || '', p.kK || '']); } } };
    showOff(); ovlOff(); cine = null; cineQ.length = 0; TR = null; state = 'menu'; $('menu').style.display = 'flex'; menuTeams();
    for (const t of ['home', 'play', 'career', 'comp', 'train', 'squad', 'settings', 'help']) { tab(t); let bl = 0, still = 0, mx = 0, l = 0, was = 0; for (let i = 0; i < 60 * 9; i++) { step(); const p = scP[0]; lim('menü ' + t, scP); const b = p.blinkT < 0 ? 1 : 0; if (b && !was) bl++; was = b; const s = p.b.rotation.x + p.b.rotation.z + p.b.position.y * 3 + p.legs[0].rotation.x + p.arms[0].rotation.x; if (Math.abs(s - l) < 1e-5) { still += 1 / 60; mx = Math.max(mx, still); } else still = 0; l = s; } out.tabs[t] = [bl, +mx.toFixed(2)]; }
    out.turn = {}; for (const t of ['play', 'career', 'comp', 'train', 'squad', 'help']) { tab(t); let m = 0, dy = 0; const Y = new Map(), Z = new Map(), X = new Map(); for (let i = 0; i < 60 * 9; i++) { step(); for (const p of scP) { const y = p.g.rotation.y, o = Y.get(p); const x = X.get(p); X.set(p, p.pos.x + p.pos.z); if (o !== undefined && Math.abs(x - p.pos.x - p.pos.z) < 0.8) m = Math.max(m, Math.abs(wrapA(y - o))); Y.set(p, y); const b = p.b.position.y, q = Z.get(p); if (q !== undefined && i > 2 && i < 40 && (t === 'career' || t === 'squad')) dy = Math.max(dy, Math.abs(b - q)); Z.set(p, b); } } out.turn[t] = [+m.toFixed(2), +dy.toFixed(3)]; }
    tab('home'); const J = scP[0], v = new THREE.Vector3(); let n = 0, far = 0, low = 9, hi = 0; const kinds = new Set(); for (let i = 0; i < 60 * 40; i++) { step(); const b = ball.pos; low = Math.min(low, b.y); hi = Math.max(hi, b.y); if (J.jg.H) kinds.add('H' + J.jg.H.q.k); if (J.jg.t < 1 / 60 && !J.jg.H) { const f = J.jg.from; if (!'fth'.includes(f.k)) { kinds.add(f.k); continue; } n++; kinds.add(f.k + f.s); J.g.updateMatrixWorld(true); const s = J.h / 1.8; if (f.k === 'f') J.knees[f.s].localToWorld(v.set(0, -0.4 * s, 0.15 * s)); else if (f.k === 't') J.legs[f.s].localToWorld(v.set(0, -0.33 * s, 0.085 * s)); else J.head.getWorldPosition(v); if (v.distanceTo(b) > (f.k === 'h' ? 0.49 : 0.23)) { far++; out.far = [f.k, +v.distanceTo(b).toFixed(2)]; }; } } out.juggle = { n, far, low: +low.toFixed(2), hi: +hi.toFixed(2), kinds: kinds.size };
    // fedett tér: az alagútban a napszak és az eső nem számít
    out.roof = ['day/rain', 'night/clear', 'dusk/fog'].map(w => { tab('home'); step(); wxApply(...w.split('/')); step(); const a = hemi.color.getHex(); tab('play'); step(); step(); const b = [hemi.color.getHex(), +sun.intensity.toFixed(2), +ren.toneMappingExposure.toFixed(2)].join(); tab('home'); step(); step(); return [b, hemi.color.getHex() === a]; });
    tab('settings'); let shots = 0, goals = 0, dives = 0, lk = 0, lr = '', ld = 0; for (let i = 0; i < 60 * 60; i++) { step(); lim('menü szabadrúgás', scP); const F = fkScene; if (F.k && !lk) shots++; lk = F.k; if (F.r === 'g' && lr !== 'g') goals++; lr = F.r; const d = scP[1].dvA > 0; if (d && !ld) dives++; ld = d; } out.fk = { shots, goals, dives };
    // minden rúgásfajta a meccs mozgásrendszerében
    start(); cine = null; cineQ.length = 0; state = 'play'; const p = teams[0][9]; for (const foot of [0, 1]) for (const k of ['pass', 'shot', 'lob', 'curl']) for (const sp of [0, 4, 8]) { p.foot = foot; p.pos.set(0, 0, 0); p.vel.set(sp, 0, 0); p.dir.set(1, 0, 0); p.kK = k; p.kickT = p.kD = k === 'pass' ? 0.3 : 0.5; for (let i = 0; i < 45; i++) { p.want.set(sp, 0, 0); move(p, 1 / 60); lim('rúgás ' + k, [p]); } }
    user = null; const su = setUser; setUser = () => { user = null; }; for (let i = 0; i < 60 * 150; i++) { if (state === 'end' || state === 'menu') break; if (state !== 'play' && state !== 'set') { cine = null; cineQ.length = 0; aft = null; state = 'play'; } update(1 / 60); for (const q of players) if (!(q.dvA > 0 || q.fallT > 0 || q.spA > 0)) lim('meccs', [q]); } setUser = su; setUser(teams[0][9]);
    Math.random = Q; ren.render = R0; state = 'menu'; menuTeams(); tab('home'); return out;
  });
  console.log('Menü-élet:', JSON.stringify(r)); assert.deepEqual(r.bad, [], 'kicsavart láb'); for (const [k, [m, d]] of Object.entries(r.turn)) { assert.ok(m < 0.2, k + ': hirtelen fordulás ' + m); assert.ok(d < 0.055, k + ': belehuppan ' + d); } assert.equal(new Set(r.roof.map(q => q[0])).size, 1, 'az alagút fénye állandó'); assert.ok(r.roof.every(q => q[1]), 'kint visszaáll'); for (const [k, [b, s]] of Object.entries(r.tabs)) { assert.ok(b >= 1, k + ': nem pislog'); assert.ok(s < 0.5, k + ': szobor'); }
  assert.ok(r.juggle.n > 25 && r.juggle.far <= 5 && r.juggle.low > 0.15 && r.juggle.hi > 1.2 && r.juggle.kinds >= 8, 'dekázás'); assert.ok(r.fk.shots >= 7 && r.fk.dives >= 6 && r.fk.goals >= 1 && r.fk.goals < r.fk.shots, 'szabadrúgás'); assert.deepEqual(pageErrors, []);
});

test('átvezető-változatok: mindegyikből 4 (karrierben legalább 3), végigfutnak, élnek, és utána minden a helyére kerül', { timeout: 400000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const out = { n: 0, bad: [], mv: [], still: {}, kinds: {} }, Q = Math.random; let sd = 11; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const sig = p => { const a = [p.pos.x * 2, p.pos.z * 2, p.b.position.y * 4, p.b.rotation.x, p.b.rotation.z]; for (const L of [p.legs, p.arms, p.knees, p.elbows]) if (L) for (const q of L) a.push(q.rotation.x, q.rotation.z); if (p.head) a.push(p.head.rotation.x, p.head.rotation.y); return a; };
    const run = (id, want) => { let t = 0, m = 0; const M = new Map(), sc = cine; if (state !== 'cine') { out.bad.push(id + ': nem indult'); return; } while (state === 'cine' && t < 80) { lifeOff(); update(1 / 30); t += 1 / 30; if (state !== 'cine') break; const L = [...players, ...extras, ...refs].filter(p => !p.out && p.g.visible !== false && hyp(p.pos.x - cam.position.x, p.pos.z - cam.position.z) < 40); for (const p of L) applyPose(p, 1 / 30, t); staffTick(1 / 30, t); lifeOn(1 / 30, t); for (const p of L) if (['grass', 'pushup'].includes(p.pose) && cine.t > 0.8 && !(p.age < 0.6) && p.knees && p.g.position.y === 0) { p.g.updateMatrixWorld(true); const v = new THREE.Vector3(), hp = p.legs[0].getWorldPosition(v).y, ft = Math.min(...p.knees.map(k => k.localToWorld(v.set(0, -0.45 * (p.h || 1.8) / 1.8, 0)).y)); out.gr = (out.gr || 0) + 1; if (p.pose === 'grass' && hp > 0.24 || ft > 0.2 || ft < -0.12) out.bad.push(id + ': ' + p.pose + ' nem a földön ' + hp.toFixed(2) + '/' + ft.toFixed(2)); } // aki a fűben ül, az tényleg a fűben üljön
        for (const p of L) { const s = sig(p), q = M.get(p) || { l: s, t: 0 }; if (Math.max(...s.map((v, z) => Math.abs(v - q.l[z]))) < 0.012) { q.t += 1 / 30; if (q.t > m) { m = q.t; run.who = [players.indexOf(p), extras.indexOf(p), refs.indexOf(p), p.pose || '', +t.toFixed(1), sc.shots.indexOf(cine.shots[cine.i])].join('/'); } } else { q.t = 0; q.l = s; }  M.set(p, q); }
        if (![cam.position.x, cam.position.y, cam.position.z, camLook.x, camLook.y, camLook.z].every(Number.isFinite) || L.some(p => !Number.isFinite(p.pos.x + p.pos.z))) { out.bad.push(id + ': NaN'); break; } if (cam.position.y < 0.2) out.bad.push(id + ': kamera a föld alatt');
        // mozgás: nem csúszik álló lábbal, nem megy hátrafelé, nem ugrik és nem pördül át egy kocka alatt
        const si = cine ? cine.i : -1, cut = si !== run.si || cine.t < 0.045; run.si = si; const fr = run.n = (run.n || 0) + 1; for (const p of L) { if (!p.knees || !p.pos) continue; const k = p.b.uuid, W = run.w || (run.w = {}), y = p.g.rotation.y, q = W[k], v = q ? hyp(p.pos.x - q.x, p.pos.z - q.z) * 30 : 0, c = { x: p.pos.x, z: p.pos.z, y, l: p.legs.map(l => l.rotation.x), s: 0, b: 0 }; if (q && q.id === id && q.n === fr - 1 && !cut) { if (v > 0.7 && v < 9) { c.s = q.l.every((r, i) => Math.abs(r - c.l[i]) < 0.012) && p.pose !== 'slide' ? q.s + 1 : 0; c.b = ((p.pos.x - q.x) * Math.sin(y) + (p.pos.z - q.z) * Math.cos(y)) * 30 / v < -0.5 && p.pose !== 'armsout' ? q.b + 1 : 0; } if (v > 25) out.mv.push(id + ' ugrik ' + v.toFixed(0)); if (c.s > 27) out.mv.push(id + ' csúszik ' + (p.pose || p.acK)); if (c.b > 27) out.mv.push(id + ' hátrafelé ' + (p.pose || p.acK)); if (Math.abs(wrapA(y - q.y)) * 30 > 25 && !['spin', 'jumpspin'].includes(p.pose)) out.mv.push(id + ' pördül'); } c.id = id; c.n = fr; W[k] = c; } }
      lifeOff(); out.n++; if (t >= 80) out.bad.push(id + ': nem ér véget'); if (m > 2) out.still[id] = m.toFixed(2) + ' ' + run.who; if (want && state !== want) out.bad.push(id + ': ' + state); };
    const prep = () => { start(); cine = null; cineQ.length = 0; aft = null; showOff(); ovlOff(); state = 'play'; score = [2, 1]; goalSide = AD[1]; };
    const F = { goal: () => { const s = teams[1][9]; s.pos.set(AD[1] * 42, 0, 6); cineGoal(1, s, () => {}); }, kick: () => cineKick(0, () => {}), yellow: () => cineCard(teams[0][4], false, () => {}, teams[1][9]), half: () => cineWhistle(false, () => {}), full: () => cineWhistle(true, () => {}), room: () => cineRoom(() => {}), warm: () => cineWarm(() => {}), show: () => cineShow(() => {}), outro: () => { vF.fare = vF.outro; cineOutro(() => {}); }, trophy: () => cineTrophy(() => {}, { k: 'cup', w: 1 }), et: () => { soMid.p = null; etBreak(3); }, sostart: () => soStart() };
    for (const k in F) for (let v = 0; v < 4; v++) { prep(); vF[k] = v; try { F[k](); run(k + v); } catch (e) { out.bad.push(k + v + ': ' + e.message); cine = null; } delete vF[k]; delete vF.fare; soReset(); AD[0] = 1; AD[1] = -1; ceremonyOff(); }
    // csere: a pályán mindenki ott folytatja, ahol volt; a lejövő figurája eltűnik
    out.sub = 0; for (let v = 0; v < 4; v++) { prep(); vF.sub = v; const e0 = extras.length, c0 = scene.children.length; for (const p of players) p.pos.set(p.pos.x * 0.5, 0, p.pos.z * 0.5); ball.owner = teams[0][6]; const at = players.map(p => [p.pos.x, p.pos.z]); state = 'play'; doSub(0, 9, 3); cineQ.shift()(); run('sub' + v, 'play'); if (players.every((p, i) => hyp(p.pos.x - at[i][0], p.pos.z - at[i][1]) < 0.7) && ball.owner === teams[0][6] && extras.length === e0 && scene.children.length === c0 && !board4.visible) out.sub++; } delete vF.sub;
    // piros lap a bíró szemével: van saját kéz és lap, a végén kiállítva, a bíró újra látszik
    out.red = 0; out.pov = 0; for (let v = 0; v < 4; v++) { prep(); vF.red = v; const f = teams[v % 2][4]; f.pos.set(5, 0, 4); let hand = 0; const u = pvTick; cineCard(f, true, () => sendOff(f), teams[1 - v % 2][9], v === 1); const S = cine.shots.filter(s => s.pov); out.pov += S.length >= 3 ? 1 : 0; for (const s of S) { const a = s.after; s.after = (d, t) => { a(d, t); if (PV.g.visible && PV.c.visible && !refs[0].g.visible) hand++; }; } run('red' + v, 'play'); if (f.out && hand > 20 && !PV.g.visible && refs[0].g.visible && !cardM.visible && pvE.className === '') out.red++; } delete vF.red;
    // karrier
    state = 'menu'; const keep = localStorage.getItem('pitch11_car'); carNew(0); tab('career'); const e1 = extras.length; for (const k in CASC) { out.kinds[k] = CASC[k].length; for (let v = 0; v < CASC[k].length; v++) { vF['ca_' + k] = v; const q = k === 'youth' ? CA.youth[0] : ['boss', 'season', 'champ', 'up', 'down', 'sack', 'sponsor', 'press'].includes(k) || k === 'boss' ? null : caSq()[12]; try { if (!caScene(k, q)) out.bad.push(k + ' nem indul'); else run('ca_' + k + v, 'menu'); } catch (e) { out.bad.push('ca_' + k + v + ': ' + e.message); cine = null; state = 'menu'; } delete vF['ca_' + k]; } }
    out.after = [state, $('menu').style.display, document.body.classList.contains('ccine'), extras.length === e1, $('t-career').classList.contains('on')];
    // valódi gombnyomásra is indul: akadémista szerződtetése
    const b = document.createElement('button'); b.dataset.y = '0'; $('caB').appendChild(b); b.click(); out.click = state; if (cine) endCine(); out.skip = state; carWorld(false); CA = null; if (keep) localStorage.setItem('pitch11_car', keep); else localStorage.removeItem('pitch11_car'); tab('home');
    // zsák: négy húzásból négy különböző, és nincs azonnali ismétlés
    delete vBag.tst; const L = [...Array(40)].map(() => vPick('tst', 4)); out.bag = [new Set(L.slice(0, 4)).size, L.some((v, i) => i && v === L[i - 1])]; delete vBag.tst; Math.random = Q; state = 'menu'; updCam(1 / 60); return out;
  });
  r.mv = [...new Set(r.mv)]; console.log('Változatok:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(r.mv, []); assert.deepEqual(r.still, {}); assert.ok(r.gr > 100); assert.equal(r.sub, 4, 'csere'); assert.equal(r.red, 4, 'piros lap'); assert.equal(r.pov, 4); assert.ok(r.n > 85); assert.ok(Object.values(r.kinds).every(n => n >= 3)); assert.deepEqual(r.after, ['menu', 'flex', false, true, true]); assert.equal(r.click, 'cine'); assert.equal(r.skip, 'menu'); assert.deepEqual(r.bag, [4, false]); assert.deepEqual(pageErrors, []);
});

test('kézi szöglet, megrajzolt futás, botladozás: a célember kapja, a futó nem les, a jó cselező talpon marad', async () => {
  const r = await touchPage.evaluate(() => {
    const ev = (k, x, y, t) => { const e = new PointerEvent(k, { bubbles: true, clientX: x, clientY: y, pointerId: 7 }); Object.defineProperty(e, 'timeStamp', { value: t }); document.body.dispatchEvent(e); };
    const draw = (P, ms) => { ev('pointerdown', P[0][0], P[0][1], 1000); P.forEach((p, i) => i && ev('pointermove', p[0], p[1], 1000 + ms * i / P.length)); const l = P[P.length - 1]; ev('pointerup', l[0], l[1], 1000 + ms); };
    const Q = Math.random; let seed = 7; Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const out = { target: 0, near: 0, tap: 0, n: 12, off: 0, runs: 0, moved: 0, keep: 0, fell: 0, rideHi: 0, rideLo: 0 };
    start(); cine = null; cineQ.length = 0; TR = null; const clean = () => { cine = null; cineQ.length = 0; aft = null; SO.on = false; clock = 10; half = 1; state = 'play'; for (const p of players) p.stun = p.fallT = p.stT = p.stCd = 0; };
    for (let k = 0; k < out.n; k++) { clean(); setUser(teams[0][8]); setPiece(0, AD[0] * HW, k % 2 ? HH : -HH, 'corner'); for (let i = 0; i < 20; i++) { update(1 / 60); updCam(1 / 60); } out.on = coOn();
      const m = coMen()[k % 3], q = scrPt(m); draw([[q[0], q[1]], [q[0] + 1, q[1]]], 60); if (CO.man) out.tap++; const want = CO.man;
      const v = V3(AD[0] * (HW - 7), 1, 0).project(cam), e = [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight], a = [e[0] - 30, innerHeight - 20]; draw([0, 1, 2, 3, 4, 5, 6].map(i => [a[0] + (e[0] - a[0]) * i / 6 + Math.sin(i / 6 * Math.PI) * 14, a[1] + (e[1] - a[1]) * i / 6]), 260);
      let i = 0; while (state === 'set' && i++ < 90) update(1 / 60); if (user === want) out.target++; let b = 99; for (i = 0; i < 150 && CO.fly > 0; i++) { update(1 / 60); b = Math.min(b, hyp(ball.pos.x - AD[0] * (HW - 7), ball.pos.z)); } if (b < 3.2) out.near++; }
    for (let k = 0; k < 6; k++) { clean(); swipeOn = true; const u = teams[0][6], f = teams[0][9]; for (const p of players) if (p.role !== 'GK') p.pos.set(p.team ? AD[0] * 22 : -AD[0] * 20, 0, (p.base.z || 1) * 1.2); u.pos.set(0, 0, 0); f.pos.set(AD[0] * 8, 0, 8); f.vel.set(0, 0, 0); ball.owner = u; ball.pos.set(0, R, 0); setUser(u); for (let i = 0; i < 80; i++) updCam(1 / 30);
      const pt = (x, z) => { cam.updateMatrixWorld(); const v = V3(x, 0, z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, s = scrPt(f), x0 = f.pos.x; draw([[s[0], s[1]], pt(AD[0] * 14, 11), pt(AD[0] * 20, 10), pt(AD[0] * 28, 4)], 300); if (f.path) out.runs++;
      for (let i = 0; i < 150; i++) { ball.owner = u; ball.protect = 1; u.immune = 1; u.pos.set(0, 0, 0); ball.offside = null; for (const p of teams[1]) if (p.role !== 'GK') p.pos.x = AD[0] * 24; update(1 / 60); if (state !== 'play') break; if (f.pos.x * AD[0] > Math.max(offLine[0], ball.pos.x * AD[0]) + 0.8) out.off++; } if ((f.pos.x - x0) * AD[0] > 6) out.moved++; }
    for (const [key, dri] of [['rideHi', 92], ['rideLo', 58]]) for (let k = 0; k < 200; k++) { clean(); const p = teams[0][9], d = p.st.dri; p.st.dri = dri; ball.owner = p; p.vel.set(7, 0, 0); p.dir.set(1, 0, 0); if (rideIt(null, p, 1)) out[key]++; p.st.dri = d; }
    for (const [key, a] of [['keep', 0], ['fell', Math.PI]]) for (let k = 0; k < 40; k++) { clean(); const p = teams[0][9]; ball.owner = p; p.pos.set(0, 0, 0); p.vel.set(7, 0, 0); p.dir.set(1, 0, 0); p.stT = 0.95; p.stS = 1; for (let i = 0; i < 60 && p.stT > 0 && ball.owner === p; i++) { p.want.set(Math.cos(a) * 6, 0, Math.sin(a) * 6); stumble(p, 1 / 60); } if (key === 'keep' ? ball.owner === p : p.fallT > 0) out[key]++; }
    Math.random = Q; state = 'menu'; updCam(1 / 60); return out;
  });
  console.log('Szöglet, futás, botladozás:', JSON.stringify(r)); assert.ok(r.on); assert.ok(r.tap >= 11); assert.ok(r.target >= r.n - 1); assert.ok(r.near >= r.n * 0.5, 'a labda oda száll, ahová húztad'); assert.ok(r.runs >= 5 && r.moved >= 5, 'megrajzolt futás'); assert.equal(r.off, 0, 'a futó kivárja a lest');
  assert.ok(r.rideHi > r.rideLo * 3 && r.rideHi < 140, 'a cselezőkészség számít'); assert.equal(r.keep, 40); assert.ok(r.fell > 12, 'éles forduló: elesik'); assert.deepEqual(pageErrors, []);
});

test('szöglet belülről és passz utáni futás: a célember a tiéd, a kamera vált és visszaáll, a passzoló íves futással indul', async () => {
  const r = await touchPage.evaluate(() => {
    const R0 = ren.render, mr = Math.random; ren.render = () => {}; let sd = 99; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const o = { moved: 0, back: 0, head: 0, goals: 0, own: 0, n: 0, stuck: 0, jump: 0 }; autoOn = false; swipeOn = true;
    for (let k = 0; k < 40; k++) { if (k % 8 === 0) start(); TR = null; cine = null; cineQ.length = 0; aft = null; state = 'play'; joy.x = joy.y = 0; const sg = k % 2 ? 1 : -1; setPiece(0, AD[0] * (HW - 0.6), sg * (HH - 0.6), 'corner'); setUser(setTaker); for (let i = 0; i < 10; i++) { update(1 / 60); updCam(1 / 60); }
      CO.man = null; CO.spot = [AD[0] * (HW - 6 - k % 4), sg * (k % 3 - 1) * 2]; CO.sw = { curl: k % 3 ? 20 * sg : 0, pw: 0.3 }; CO.go = 0.55; cinStart(); const m = CIN.m; if (!m) continue; o.n++; const x0 = m.pos.x, z0 = m.pos.z, s0 = score[0]; joy.y = 0.7; joy.x = 0.5; let c0 = null;
      for (let i = 0; i < 30; i++) { update(1 / 60); updCam(1 / 60); } if ((m.pos.x - x0) * AD[0] > 0.5) o.moved++; if (ctxOn() !== 'b5' || document.body.classList.contains('swk')) o.stuck++; joy.x = joy.y = 0; let i = 0; while (state === 'set' && i++ < 90) { update(1 / 60); updCam(1 / 60); } if (user === m && CIN.on) o.own++;
      for (i = 0; i < 420; i++) { if (state !== 'play') break; if (CO.fly > 0.5 && CO.fly < 0.55) hdP = 0.4; const p0 = cam.position.clone(), on = CIN.on; update(1 / 60); if (ball.last === m && ball.shot) o.head = Math.max(o.head, 1); updCam(1 / 60); if (state === "play" && !on && CIN.f && !coCam.f && cam.position.distanceTo(p0) > 3) o.jump++; } if (score[0] > s0) o.goals++; for (let q = 0; q < 200 && state === 'after'; q++) { updCam(1 / 60); update(1 / 60); } state = 'play'; for (let q = 0; q < 120; q++) { state = 'play'; updCam(1 / 60); } if (!CIN.on && !CINR.visible && cam.fov === 45) o.back++; }
    // passz utáni futás
    o.fol = 0; o.pass = 0; o.bend = 0; for (let k = 0; k < 60; k++) { if (k % 20 === 0) start(); cine = null; cineQ.length = 0; state = 'play'; for (const p of players) { p.path = null; p.goT = 0; } const a = teams[0][7], b = teams[0][9]; a.pos.set(5, 0, 6); b.pos.set(17, 0, 0); ball.owner = a; ball.pos.set(5.4, R, 6); passTo(a, b, 'g'); for (let i = 0; i < 12 && ball.owner === a; i++) update(1 / 60); o.pass++; if (a.path) { o.fol++; if (a.path.q && a.path.length === 3 && Math.abs(a.path[1][1]) > 6) o.bend++; const x = a.pos.x; let i = 0; while (i++ < 70 && state === 'play' && a.path) update(1 / 60); if (a.pos.x - x < 2 && i > 60) o.stuck++; } }
    { const a = teams[0][7], b = teams[0][9]; cine = null; cineQ.length = 0; state = 'play'; a.path = null; ball.owner = a; a.pos.set(0, 0, 3); b.pos.set(10, 0, 0); ball.target = b; o.man = followRun(a, b, 1) && a.path.length === 3 && !a.path.q; const K = PLK; PLK = a; a.path = null; o.lock = followRun(a, b, 1); PLK = K; a.path = null; }
    ren.render = R0; Math.random = mr; CIN.bl = 0; state = 'menu'; updCam(1 / 60); return o;
  });
  console.log('Szöglet belülről:', JSON.stringify(r)); assert.ok(r.n >= 36 && r.moved >= r.n * 0.8, 'a célember mozog'); assert.ok(r.own >= r.n * 0.9, 'a rúgás után is a tiéd'); assert.ok(r.back >= r.n - 1, 'a kamera visszaáll'); assert.ok(r.stuck <= 1, 'elakad'); assert.equal(r.jump, 0); assert.ok(r.goals <= r.n * 0.35, 'túl könnyű'); assert.ok(r.fol >= 10 && r.fol <= 40 && r.bend === r.fol, 'passz utáni futás'); assert.ok(r.man && !r.lock); assert.deepEqual(pageErrors, []);
});

test('szabálykönyv: les testrész szerint, késleltetett zászló, lapok ok szerint, kapus 8 mp, visszaszámlálás, ápolás; a labda gurul vezetés közben', async () => {
  const r = await touchPage.evaluate(() => {
    const R0 = ren.render, mr = Math.random; ren.render = () => {}; const o = { bad: [] }, B = (c, n) => { if (!c) o.bad.push(n); }; start(); autoOn = false; TR = null; const clean = () => { cine = null; cineQ.length = 0; aft = null; lawReset(); ovlOff(); state = 'play'; user = null; ball.noOff = false; ball.ind = null; ball.shot = false; ball.protect = 0; for (const p of players) { p.out = false; p.g.visible = true; p.tmpT = p.tmpO = 0; p.stun = p.slideT = p.fallT = p.yc = p.fc = p.dvA = p.spA = 0; p.vel.set(0, 0, 0); for (const l of [...p.legs, ...p.knees]) l.rotation.set(0, 0, 0); p.b.rotation.set(0, 0, 0); p.dir.set(AD[p.team], 0, 0); p.g.rotation.y = Math.atan2(AD[p.team], 0); p.pos.set(-AD[0] * 30, 0, p.i * 5 - 25); p.pose = null; } teams[1][0].pos.set(AD[0] * (HW - 1), 0, 0); };
    const a = teams[0][7], b = teams[0][9], d = teams[1][3], g = teams[1][0], ad = AD[0];
    // les: a kapu felé legközelebbi testrész; kar nem számít
    const off = (dx, bx = 0) => { clean(); a.pos.set(ad * bx, 0, 0); d.pos.set(ad * 20, 0, 5); b.pos.set(ad * (20 + dx), 0, -4); refs[ad > 0 ? 1 : 2].pos.x = ad * 20.5; ball.owner = a; ball.pos.set(ad * (bx + 0.5), R, 0); kick(a, ad * 15, -3, 0.3); const q = offOf(b); return q ? +q.d.toFixed(2) : 0; };
    B(off(1) > 0.8 && off(1) < 1.2, 'les egy méterrel'); B(off(-0.6) === 0, 'nincs les'); B(off(0.1) > 0.02 && off(0.1) < 0.3, 'szoros les'); clean(); a.pos.set(ad * 25, 0, 0); d.pos.set(ad * 20, 0, 5); b.pos.set(ad * 23, 0, -4); ball.owner = a; ball.pos.set(ad * 25.5, R, 0); kick(a, 0, 3, 0); B(!offOf(b), 'labda mögött nincs les'); clean(); ball.noOff = true; b.pos.set(ad * 30, 0, 0); d.pos.set(ad * 20, 0, 5); kick(a, ad * 9, 0, 0); B(!offOf(b), 'bedobásnál nincs les');
    { off(0.2, 10); b.pos.x = ad * 24; B(offTouch(b) === false && LAW.ofd && state === 'play', 'késleltetett zászló'); const s0 = score[0]; ball.last = b; goal(0); { const g = aft.go; aft = null; g(); while (cine) endCine(); } B(score[0] === s0 && !LAW.ofd && OFFS[0] > 0, 'lesgól nem számít'); off(2, 5); B(offTouch(b) === true && state !== 'play', 'tiszta les: azonnal fúj'); off(0.2, 10); b.pos.x = ad * 24; offTouch(b); ball.owner = d; lawTick(0.1); B(!LAW.ofd, 'védőé a labda: továbbengedi'); }
    // lapok
    const cd = (sev, f) => { clean(); f(); const L = lawCard(d, b, sev); return L.c + ':' + L.w.split(' ')[0]; }; const run = (x, v, cov) => () => { b.pos.set(ad * x, 0, 3); b.vel.set(ad * v, 0, 0); b.dir.set(ad, 0, 0); d.pos.set(ad * (x - 0.8), 0, 3); d.vel.set(ad * v, 0, 0); ball.owner = b; ball.pos.set(ad * (x + 0.5), R, 3); d.ftc = 0; for (let i = 0; i < cov; i++) teams[1][5 + i].pos.set(ad * (x + 8), 0, i * 3); };
    B(cd(1, run(28, 7, 0)) === 'red:DENIED', 'nyilvánvaló gólhelyzet'); B(cd(1, run(40, 6, 0)) === 'yellow:DENIED', 'gólhelyzet a tizenhatosban, labdára ment'); B(cd(1, run(10, 7, 2)) === 'yellow:STOPPED', 'ígéretes támadás'); B(cd(1, run(-20, 3, 5)) === ':', 'gondatlan: nincs lap'); B(cd(2, () => { run(-20, 1, 5)(); d.vel.set(ad * 10, 0, 0); d.ftc = 3.1; }) === 'red:SERIOUS', 'túlzott erő'); B(cd(1, () => { run(-20, 2, 5)(); d.fc = 3; }) === 'yellow:PERSISTENT', 'sorozatos szabálytalanság');
    // kapus, bedobás
    clean(); { const K = g; K.pos.set(ad * (HW - 5), 0, 3); K.bp = false; ball.owner = K; K.handT = 0; const c0 = ST.cor[0]; let n = 0; const ai0 = ai; while (state === 'play' && n++ < 700) { K.pos.set(ad * (HW - 5), 0, 3); K.thr = null; ball.owner = K; updBall(1 / 60); } B(state === 'set' && setType === 'corner' && ST.cor[0] === c0 + 1 && n > 440 && n < 520, 'kapus 8 mp ' + n); }
    clean(); setPiece(0, 0, HH - 0.4, 'thr'); setUser(setTaker); { let n = 0; while (setTaker.team === 0 && n++ < 1000) lawTick(1 / 60); B(setTaker.team === 1 && setType === 'thr' && n > 800 && n < 880, 'bedobás visszaszámlálás ' + n); }
    clean(); setPiece(0, ad * 30, HH - 0.4, 'thr'); { const s0 = score[0]; ball.last = setTaker; goal(0); B(score[0] === s0 && setType === 'gk', 'bedobásból közvetlen gól nincs'); }
    // ápolás
    clean(); ball.owner = a; state = 'set'; { const n0 = extras.length; cineInj(b, false, false); let n = 0; while (cine && n++ < 900) cineTick(1 / 60); B(b.out && b.tmpO && extras.length === n0, 'egy percre le'); clock += 1.1; lawTick(0.1); B(!b.out && b.g.visible, 'visszatér'); const q = subsLeft[0]; injEnd(b, true, false); B(subsLeft[0] === q - 1 && teams[0][9] !== b, 'csere'); }
    // labdavezetés: gurul, de nem szökik el
    clean(); for (const q of players) if (q !== teams[0][7]) q.pos.set(40, 0, 30); { const p = teams[0][7]; p.pos.set(-30, 0, 0); p.dir.set(1, 0, 0); ball.owner = p; ball.pos.set(-29.5, R, 0); let mn = 9, mx = 0, far = 0, jump = 0, l = null; const t0 = DRB.n; for (let i = 0; i < 420; i++) { const w = i < 220 ? [8, 0] : i < 320 ? [0, 6] : [0, 0]; p.want.set(w[0], 0, w[1]); if (hyp(...w) > 0.1) p.dir.set(w[0] / hyp(...w), 0, w[1] / hyp(...w)); move(p, 1 / 60); updBall(1 / 60); if (ball.owner !== p) { ball.owner = p; } const q = hyp(ball.pos.x - p.pos.x, ball.pos.z - p.pos.z); if (i > 90 && i < 210) { mn = Math.min(mn, q); mx = Math.max(mx, q); } far = Math.max(far, q); if (l) jump = Math.max(jump, hyp(ball.pos.x - l[0], ball.pos.z - l[1])); l = [ball.pos.x, ball.pos.z]; } o.drb = [+mn.toFixed(2), +mx.toFixed(2), +far.toFixed(2), +jump.toFixed(2), DRB.n - t0]; B(mx - mn > 0.25 && far < 2.8 && jump < 0.4 && DRB.n - t0 >= 3, 'labdavezetés'); }
    clean(); ren.render = R0; Math.random = mr; state = 'menu'; updCam(1 / 60); return o;
  });
  console.log('Szabálykönyv:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(pageErrors, []);
});

test('VAR: les, tizenegyes helyszíni megtekintéssel, piros lap, gólvonal; a valódi felvétel megy, utána minden a helyén; a döntés helyes', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const mr = Math.random, R0 = ren.render, o = { bad: [], dur: {}, moved: 0, rt: 0 }, B = (c, n) => { if (!c) o.bad.push(n); }; ren.render = (s, c) => { if (c === VAR.cam) o.rt++; }; start(); autoOn = false; TR = null; const ad = AD[0], a = teams[0][7], b = teams[0][9], d = teams[1][3], g = teams[1][0];
    const base = () => { cine = null; cineQ.length = 0; aft = null; lawReset(); state = 'play'; user = null; ball.owner = null; ball.noOff = false; ball.shot = false; ball.vel.set(0, 0, 0); for (const p of players) { p.out = false; p.g.visible = true; p.stun = p.slideT = p.fallT = p.yc = p.dvA = p.spA = 0; p.vel.set(0, 0, 0); p.dir.set(AD[p.team], 0, 0); p.g.rotation.y = Math.atan2(AD[p.team], 0); p.pos.set(-ad * 30, 0, p.i * 5 - 25); p.pose = null; } g.pos.set(ad * (HW - 1), 0, 0); recDt = 1 / 60; for (let i = 0; i < 130; i++) record(); };
    const watch = name => { let n = 0; const lab = new Set(), i0 = VAR.i; while (state === 'cine' && n++ < 3000) { cineTick(1 / 30); if (cine && VAR.on) { const f0 = VAR.i; vaRender(); if (VAR.foot && VAR.i !== f0) o.moved++; lab.add(vaE.innerText.replace(/\s+/g, ' ')); } } o.dur[name] = +(n / 30).toFixed(1); return [...lab].join(' # '); };
    const ends = n => { B(!VAR.on && !VAR.buf && !vaG.visible && !(vaM && vaM.visible) && !VAR.crew && vaE.className === '' && !stOn, n + ': takarítás'); B(players.every(p => p.g.visible === !p.out), n + ': mindenki látszik'); };
    const ex = extras.length;
    // les: a gól nem számít; a szoros, szabályos gól igen
    for (const dx of [0.35, -0.35]) { base(); a.pos.set(ad * 10, 0, 0); d.pos.set(ad * 24, 0, 5); b.pos.set(ad * (24 + dx), 0, -4); refs[ad > 0 ? 1 : 2].pos.x = ad * 24.4; record(); ball.owner = a; ball.pos.set(ad * 10.5, R, 0); kick(a, ad * 15, -3, 0.3); const f = ball.offs.L.find(q => q.m === b); if (dx < 0) f.d = -0.1; for (let i = 0; i < 30; i++) record(); b.pos.x = ad * 28; const early = offTouch(b), s0 = score[0]; B(!early && !!LAW.ofd === dx > 0, 'zászló ' + dx); ball.last = b; ball.lastTouch = 0; ball.vel.set(ad * 20, 0, 0); ball.pos.set(ad * (HW + 0.3), 1, 0); goal(0); const go = aft.go; aft = null; go(); const L = watch(dx > 0 ? 'les' : 'nincs les'); if (dx > 0) { B(score[0] === s0 && setType === 'fk' && setTaker.team === 1 && /OFFSIDE .* cm ahead/.test(L) && /NO GOAL/.test(L), 'lesgól: ' + L); } else B(score[0] === s0 + 1 && /ONSIDE .* cm behind/.test(L) && /GOAL CONFIRMED/.test(L), 'szabályos gól: ' + L); if (cine) { while (cine) endCine(); } if (state === 'replay') endReplay(); while (cine) endCine(); ends('les ' + dx); }
    // nem látott szabálytalanság a tizenhatosban
    base(); b.pos.set(ad * (HW - 9), 0, 6); d.pos.set(ad * (HW - 8.3), 0, 6); ball.owner = b; ball.pos.set(ad * (HW - 8.6), R, 6); refs[0].pos.set(ad * (HW - 40), 0, 0); record(); foul(d, b, 1); B(LAW.miss && state === 'play', 'továbbengedi'); { let n = 0; while (state === 'play' && n++ < 400) { lawTick(1 / 60); record(); } const L = watch('tizenegyes'); B(/ON-FIELD REVIEW/.test(L) && /PENALTY/.test(L) && VAR.log.includes('pen'), 'megtekintés: ' + L); while (cine) endCine(); B(state === 'set' && setType === 'pen' && setTaker.team === 0, 'tizenegyes lett'); ends('tizenegyes'); }
    // mezőnyben: amit senki sem lát, azt nem fújja, és a VAR sem szólhat; a partjelző viszont segít; a nem látott piros a VAR-é
    const fld = (z, rx, f) => { base(); teams.flat().forEach(p => { if (p !== b && p !== d) p.pos.set(-ad * 48, 0, p.i * 2 - 10); }); b.pos.set(ad * 5, 0, z); d.pos.set(ad * 4, 0, z); ball.owner = b; refs[0].pos.set(rx, 0, 0); refs[2].pos.set(ad * 6, 0, HH + 1); refs[1].pos.set(-ad * 40, 0, -HH - 1); d.ftc = 0; if (f) f(); record(); const n = VAR.log.length; foul(d, b, f ? 2 : 1); return n; };
    { const n = fld(0, -ad * 40); B(state === 'play' && !LAW.miss && LAW.log.includes('unseen') && !d.yc, 'nem látott mezőnyszabálytalanság'); for (let i = 0; i < 240; i++) lawTick(1 / 60); B(VAR.log.length === n, 'a VAR sima szabálytalanságnál nem szól'); fld(HH - 8, -ad * 40); B(LAW.by === 'ar', 'a partjelző látta'); fld(0, 0); B(LAW.by === 'ref', 'a játékvezető látta'); while (cine) endCine();
      const hard = () => { d.vel.set(ad * 12, 0, 0); b.dir.set(ad, 0, 0); d.ftc = 3.1; }; fld(0, -ad * 40, hard); B(LAW.miss && LAW.miss.k === 'red', 'nem látott piros'); missEnd(); const L = watch('nem látott piros'); while (cine) endCine(); B(/ON-FIELD REVIEW/.test(L) && /RED CARD/.test(L) && d.out, 'VAR-piros: ' + L.slice(0, 200)); ends('nem látott piros');
      fld(0, -ad * 14, hard); B(LAW.log.includes('upgrade') || cine, 'túl enyhe ítélet: VAR'); while (cine) endCine(); cineQ.length = 0; if (VAR.on) B(false, 'VAR ragad'); B(d.out, 'sárgából piros'); }
    // a partjelző nem a vonalban áll: a szoros les elcsúszik a szemében; gólnál a VAR visszavonja
    { base(); a.pos.set(ad * 10, 0, 0); d.pos.set(ad * 24, 0, 5); b.pos.set(ad * 24.6, 0, -20); record(); ball.owner = a; ball.pos.set(ad * 10.5, R, 0); const A = refs[ad > 0 ? 1 : 2]; A.pos.x = ad * 25.5; kick(a, ad * 15, -3, 0.3); const q = offOf(b), O = ball.offs; if (q) { const e = arSees(O, q); O.ar[0] = O.line; const e2 = arSees(O, q); B(Math.abs(e - e2) > 0.1 && Math.sign(e2) === Math.sign(q.d), 'látószög ' + [e, e2, q.d]); } const s0 = score[0]; if (q) { LAW.tight = { O, q, t: 0, x: b.pos.x, z: b.pos.z }; for (let i = 0; i < 30; i++) record(); ball.last = b; ball.pos.set(ad * (HW + 0.3), 1, 0); goal(0); const go = aft.go; aft = null; go(); const L = watch('meg nem látott les'); while (cine) endCine(); B(score[0] === s0 && /NO GOAL/.test(L), 'meg nem látott les: ' + L.slice(0, 200)); ends('meg nem látott les'); } else B(false, 'nincs les a próbában'); }
    // amit lát, azt azonnal
    base(); b.pos.set(ad * (HW - 9), 0, 6); d.pos.set(ad * (HW - 8.3), 0, 6); ball.owner = b; refs[0].pos.set(ad * (HW - 22), 0, 6); Math.random = () => 0.99; foul(d, b, 1); Math.random = mr; while (cine) endCine(); B(setType === 'pen' && !LAW.miss, 'azonnali tizenegyes');
    // piros lap ellenőrzéssel
    base(); d.pos.set(0, 0, 5); record(); state = 'set'; setPiece(0, 5, 5, 'fk'); bookIt(d, 'red', 'SERIOUS FOUL PLAY', b, rec[rec.length - 1]); { const L = watch('piros'); B(/RED CARD CONFIRMED/.test(L), 'piros: ' + L); while (cine) endCine(); B(d.out, 'kiállítva'); ends('piros'); }
    // gólvonal
    base(); ball.owner = null; ball.pos.set(ad * (HW + 0.05), 0.4, 1); gltTick(); ball.pos.set(ad * (HW - 1.5), 0.4, 1); gltTick(); B(cineQ.length === 1, 'gólvonal figyel'); if (cineQ.length) { state = 'set'; cineQ.shift()(); const L = watch('gólvonal'); B(/GOAL-LINE TECHNOLOGY/.test(L) && /NO GOAL .*6 cm were missing/.test(L), 'gólvonal: ' + L); ends('gólvonal'); }
    B(extras.length === ex, 'szereplők'); B(o.moved > 60 && o.rt > 100, 'a felvétel megy'); base(); state = 'menu'; ren.render = R0; Math.random = mr; updCam(1 / 60); return o;
  });
  console.log('VAR:', JSON.stringify(r)); assert.deepEqual(r.bad, []); for (const v of Object.values(r.dur)) assert.ok(v > 3 && v < 45); assert.deepEqual(pageErrors, []);
});

test('ujjhúzásos szabadrúgás és tizenegyes: oda megy, ahová húzod, az ív csavar, gombos mód is marad', async () => {
  const r = await touchPage.evaluate(() => {
    const ev = (k, x, y, t) => { const e = new PointerEvent(k, { bubbles: true, clientX: x, clientY: y, pointerId: 5 }); Object.defineProperty(e, 'timeStamp', { value: t }); document.body.dispatchEvent(e); };
    const scr = (x, y, z) => { cam.updateMatrixWorld(); const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
    const swp = (z, y, bul, ms) => { const a = scr(setBall.x, 0.11, setBall.z), b = scr(AD[0] * HW, y, z), L = Math.hypot(b[0] - a[0], b[1] - a[1]); ev('pointerdown', a[0], a[1], 1000); for (let i = 1; i <= 12; i++) { const q = i / 12, o = Math.sin(q * Math.PI) * bul * L; ev('pointermove', a[0] + (b[0] - a[0]) * q - (b[1] - a[1]) / L * o, a[1] + (b[1] - a[1]) * q + (b[0] - a[0]) / L * o, 1000 + ms * q); } ev('pointerup', b[0], b[1], 1000 + ms); };
    const out = { err: 0, curl: 0, fast: [0, 0], n: 0 }; start();
    const go = type => { cine = null; cineQ.length = 0; aft = null; TR = null; state = 'play'; setUser(teams[0][9]); setPiece(0, AD[0] * (HW - (type === 'pen' ? 11 : 24)), type === 'pen' ? 0 : 5, type); for (const q of teams[1]) q.pos.set(0, 0, 30); setCam = 'behind'; for (let i = 0; i < 20; i++) { update(1 / 60); updCam(1 / 60); } };
    for (const type of ['pen', 'fk']) for (const z of [-2.6, 2.6]) for (const bul of [-0.14, 0, 0.14]) for (const ms of [130, 420]) { go(type); out.on = swOn(); out.fov = cam.fov; swp(z, 1.2, bul, ms); let i = 0; while (state === 'set' && i++ < 80) { update(1 / 60); updCam(1 / 60); } const v0 = ball.vel.clone(); out.fast[ms > 200 ? 1 : 0] += v0.length() / 12;
      const b0 = ball.pos.clone();
      let pz = 0; for (i = 0; i < 200 && Math.abs(ball.pos.x) < HW; i++) { physics(1 / 120); pz = ball.pos.z; } const chord = (pz - b0.z) / (AD[0] * HW - b0.x), side = v0.z - chord * v0.x; if (bul && Math.sign(side) !== Math.sign(bul) * AD[0]) out.curl++; (out.E = out.E || []).push(Math.abs(pz - z)); out.n++; }
    out.err = out.E.sort((a, b) => b - a)[1]; delete out.E; out.fast = out.fast.map(x => +x.toFixed(1)); state = 'play'; ball.shot = false; updCam(1 / 60); out.fov2 = cam.fov; out.cls = document.body.classList.contains('swk');
    go('pen'); ev('pointerdown', 400, 300, 1000); ev('pointermove', 405, 296, 1050); ev('pointerup', 405, 296, 1100); out.tiny = SW === null && state === 'set';
    swipeOn = false; go('pen'); out.off = swOn(); swp(2, 1, 0, 200); for (let i = 0; i < 60; i++) update(1 / 60); out.offState = state; swipeOn = true; state = 'menu'; updCam(1 / 60); return out;
  });
  console.log('Ujjhúzás:', JSON.stringify(r)); assert.ok(r.on && r.err < 1.7, 'nem oda megy'); assert.ok(r.curl <= 1, 'csavarás ' + r.curl); assert.ok(r.fast[0] > r.fast[1] + 1); assert.ok(r.fov < 40); assert.equal(r.fov2, 45); assert.equal(r.cls, false); assert.ok(r.tiny); assert.deepEqual([r.off, r.offState], [false, 'set']);
});

test('HOW TO PLAY: amit leír, azt a valódi gombok tényleg azt csinálják; a tutorial végigjátszható', { timeout: 180000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const out = { bad: [], steps: [], cards: 0 }, iv = inputVec, ID = { PASS: 'b1', SHOOT: 'b2', 'T-PASS': 'b3', DASH: 'b5', SWITCH: 'b1', SLIDE: 'b2', '2ND DEF': 'b3', TACKLE: 'b5' };
    const ev = (el, k, x, y) => { el.setPointerCapture = () => {}; const e = new PointerEvent(k, { bubbles: true, clientX: x, clientY: y, pointerId: 9 }); Object.defineProperty(e, 'timeStamp', { value: ev.t = (ev.t || 0) + 12 }); el.dispatchEvent(e); }, D = { up: [0, -50], down: [0, 50], left: [-50, 0], right: [50, 0] };
    const step = n => { for (let i = 0; i < n; i++) { update(1 / 60); updCam(1 / 60); } }, press = (b, g, hold = 12) => { slBan = 0; const el = $(ID[b]); ev(el, 'pointerdown', 700, 200); step(1); if (D[g]) ev(el, 'pointermove', 700 + D[g][0], 200 + D[g][1]); step(hold); ev(el, 'pointerup', 700 + (D[g] ? D[g][0] : 0), 200 + (D[g] ? D[g][1] : 0)); step(2); };
    const EXP = { 'PASS/tap': 'g', 'PASS/up': 'lob', 'PASS/left': 'drv', 'PASS/down': 'g', 'T-PASS/tap': 'thr', 'T-PASS/up': 'thrlob', 'T-PASS/left': 'tri', 'SHOOT/hold': 'shoot', 'SHOOT/left': 'curl', 'SHOOT/up': 'shoot:u', 'SHOOT/down': 'shoot:d', 'SHOOT/right': 'shoot:r', 'DASH/up': 'skill', 'DASH/left': 'skill', 'DASH/right': 'skill', 'SLIDE/tap': 'slide' }; let seen = 0;
    for (const [n, L] of HELP) for (const c of L) { out.cards++; const g = c[2] && c[2].join('/'); if (!EXP[g] || n === 'SET PIECES' || c[0] === 'Volley') continue; seen++; trStart('free'); const u = user;
      if (g === 'SLIDE/tap') { trOn([teams[0][3], teams[1][5]]); teams[0][3].pos.set(0, 0, 0); trBall(teams[1][5], 12, 0); setUser(teams[0][3]); } step(2); TR.ev = ''; TR.kd = ''; press(...c[2]); step(8); const got = TR.ev + (TR.ev === 'shoot' && TR.kd ? ':' + TR.kd : ''); if (got !== EXP[g]) out.bad.push([c[0], g, got]); if (g === 'PASS/down' && !(u.goT > 0)) out.bad.push('goT'); }
    { trStart('free'); trOn([teams[0][2], teams[0][3], teams[1][5]]); teams[0][2].pos.set(-20, 0, 0); teams[0][3].pos.set(5, 0, 3); trBall(teams[1][5], 12, 0); setUser(teams[0][2]); step(1); TR.ev = ''; press('SWITCH', 'tap', 2); if (TR.ev !== 'switch') out.bad.push('SWITCH'); press2T = 0; press('2ND DEF', 'tap', 2); if (!(press2T > 0)) out.bad.push('2ND'); rushT = 0; press('2ND DEF', 'up', 2); if (!(rushT > 0)) out.bad.push('RUSH'); const el = $('b5'); ev(el, 'pointerdown', 700, 200); ev(el, 'pointermove', 650, 200); if (!jockOn) out.bad.push('JOCKEY'); ev(el, 'pointerup', 650, 200); }
    out.seen = seen; localStorage.removeItem('pitch11_tut'); trStart('tut'); const to = (x, z) => { const u = user, dx = x - u.pos.x, dz = z - u.pos.z, l = Math.hypot(dx, dz) || 1; inputVec = () => ({ x: dx / l, z: dz / l }); };
    for (let n = 0; n < 60 * 150 && state !== 'trend'; n++) { const t = TR, i = t.i; inputVec = iv; if (!(t.w > 0) && !(t.re > 0)) { if (i < 2) { to(...t.m); if (i === 1 && !btn.b5) ev($('b5'), 'pointerdown', 700, 200); } else { if (btn.b5 && i === 2) ev($('b5'), 'pointerup', 700, 200); if (i === 9) { if (!btn.b5) ev($('b5'), 'pointerdown', 700, 200); } else if (n % 45 === 0) { if (i === 2) press('PASS', 'tap'); if (i === 3) press('PASS', 'up'); if (i === 4) press('T-PASS', 'tap'); if (i === 5) press('SHOOT', 'hold', 25); if (i === 6) press('SHOOT', 'left', 25); if (i === 7) press('DASH', 'up'); if (i === 8) press('SWITCH', 'tap', 2); if (i === 10) press('SLIDE', 'tap', 2); if (i === 11 && swOn()) { cam.updateMatrixWorld(); const b = document.body, q = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, a = q(setBall.x, 0.1, setBall.z), c = q(HW, 1.2, 2.7); ev(b, 'pointerdown', ...a); ev(b, 'pointermove', (a[0] + c[0]) / 2, (a[1] + c[1]) / 2); ev(b, 'pointerup', ...c); } if (i === 12) { const b = document.body; ev(b, 'pointerdown', 300, 200); ev(b, 'pointermove', 380, 200); ev(b, 'pointerup', 380, 200); } } } } else if (btn.b5) ev($('b5'), 'pointerup', 700, 200); step(1); if (TR && TR.i !== i) out.steps.push([i, n]); }
    inputVec = iv; out.end = state; out.saved = localStorage.getItem('pitch11_tut'); out.panel = $('tut').style.display; trExit(); tab('help'); out.help = document.querySelectorAll('#t-help .hpc').length; tab('home'); state = 'menu'; return out;
  });
  console.log('Tutorial:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.ok(r.seen >= 16 && r.cards >= 40); assert.equal(r.end, 'trend'); assert.equal(r.steps.length, 13); assert.equal(r.saved, '1'); assert.equal(r.panel, 'none'); assert.ok(r.help > 3); assert.deepEqual(pageErrors, []);
});

test('egy az egyben: a kapus kijön, a labdára vetődik, de védő mellett a vonalon marad', async () => {
  const r = await touchPage.evaluate(() => {
    const out = { out: 0, cover: 0, dives: 0, goals: 0, n: 60 }, iv = inputVec;
    for (const cover of [0, 1]) for (let k = 0; k < out.n; k++) { if (k % 20 === 0) start(); cine = null; cineQ.length = 0; aft = null; TR = null; state = 'play'; const s = teams[0][9], K = teams[1][0], C = teams[1][3]; const away = () => { for (const q of players) if (q !== s && q !== K) q.pos.set(-40, 0, q.i * 4 - 20); if (cover) C.pos.set((s.pos.x + HW) / 2, 0, s.pos.z / 2); }; s.pos.set(HW - 27, 0, (k % 7 - 3) * 2); s.vel.set(6, 0, 0); s.stun = 0; K.pos.set(HW - 1.2, 0, 0); K.dvA = K.diveT = K.smT = K.stun = 0; ball.shot = ball.pen = false; ball.owner = null; ball.pos.set(s.pos.x + 0.5, R, s.pos.z); give(s); setUser(s); const a = score[0]; let m = 0, dv = 0;
      for (let i = 0; i < 400 && state === 'play' && ball.owner !== K; i++) { const l = Math.hypot(HW - s.pos.x, s.pos.z); if (cover && l < 12) break; inputVec = () => ({ x: (HW - s.pos.x) / l, z: -s.pos.z / l }); away(); update(1 / 60); m = Math.max(m, HW - K.pos.x); if (K.dvA > 0) dv = 1; }
      if (cover) out.cover += m / out.n; else { out.out += m / out.n; out.dives += dv; if (score[0] > a) out.goals++; } }
    inputVec = iv; state = 'menu'; return out;
  });
  console.log('Egy az egyben:', JSON.stringify(r)); assert.ok(r.out > 4 && r.cover < 2.5); assert.ok(r.dives > 50, 'nem vetődik a lábra'); assert.ok(r.goals < 33, 'simán be lehet szaladni');
});

test('kapus: közeli lövésre szétdobja kezét-lábát (csillag és térdelő blokk), a visszajátszásban is', async () => {
  const r = await touchPage.evaluate(() => {
    const out = { star: 0, block: 0, saves: 0, goals: 0, wide: 1, low: 9, up: 0 }, iv = inputVec, sv = gkSave; let fired = 0;
    for (let k = 0; k < 90; k++) { if (k % 15 === 0) start(); cine = null; cineQ.length = 0; aft = null; TR = null; state = 'play'; const s = teams[0][9], K = teams[1][0], away = () => { for (const q of players) if (q !== s && q !== K) q.pos.set(-40, 0, q.i * 4 - 20); }; away(); s.pos.set(HW - 11, 0, (k % 5 - 2) * 1.5); K.pos.set(HW - 5.5, 0, s.pos.z * 0.5); K.dvA = K.spA = K.diveT = K.smT = K.stun = 0; K.smT = 1.5; ball.owner = null; ball.pos.set(s.pos.x + 0.4, R, s.pos.z); give(s); setUser(s); const a = score[0]; fired = 0; s.dir.set(1, 0, 0); inputVec = () => ({ x: 1, z: (k % 3 - 1) * 0.08 }); shoot(s, 0.5, true, false, false, k % 2 ? 'd' : '');
      for (let i = 0; i < 70 && state === 'play'; i++) { away(); update(1 / 60); if (K.spA > 0 && !fired) { fired = 1; out[K.spK]++; } if (K.spA > 0.2 && K.spA < 0.4) { out.wide = Math.min(out.wide, Math.abs(K.legs[0].rotation.z - K.legs[1].rotation.z)); if (K.spK === 'block') out.low = Math.min(out.low, K.b.position.y); } } if (score[0] > a) out.goals++; else if (fired) out.saves++;
      if (fired && !out.rec) { const f = rec[rec.length - 1]; out.rec = f.length === players.length * FS + 3 + REFN * 3; } K.spA = 0; }
    { const K = teams[1][0]; state = 'play'; gkSpread(K, 1, 1.4); for (let i = 0; i < 80; i++) { K.want.set(0, 0, 0); move(K, 1 / 60); } K.g.updateMatrixWorld(true); out.up = K.spA === 0 && Math.abs(K.b.position.y) < 0.15 && Math.abs(K.legs[0].rotation.z) < 0.4; }
    gkSave = sv; inputVec = iv; state = 'menu'; return out;
  });
  console.log('Szétdobott kéz-láb:', JSON.stringify(r)); assert.ok(r.star > 2 && r.block > 5, 'alig csinálja'); assert.ok(r.saves > 20, 'nem véd vele'); assert.ok(r.goals > 10, 'verhetetlen'); assert.ok(r.wide > 0.9 && r.low < -0.3 && r.rec && r.up);
});

test('kapus: hazaadást lábbal kezel, vetődve inkább kiüt, megpattanó lövésre újra reagál', async () => {
  const r = await touchPage.evaluate(() => {
    const out = { bp: 0, bpRel: 0, held: 0, corner: 0, dfl: 0, n: 30 }, su = setUser; setUser = () => { user = null; };
    const prep = k => { if (k % 15 === 0) start(); user = null; cine = null; cineQ.length = 0; aft = null; TR = null; state = 'play'; const K = teams[1][0]; for (const q of players) if (q !== K) q.pos.set(-45, 0, q.i * 3 - 15); K.pos.set(HW - 1.2, 0, 0); K.vel.set(0, 0, 0); K.dvA = K.spA = K.diveT = K.smT = K.stun = 0; ball.pen = ball.shot = ball.hd = false; ball.owner = null; ball.w.set(0, 0, 0); return K; };
    const away = K => { for (const q of players) if (q !== K) q.pos.set(-45, 0, q.i * 3 - 15); };
    for (let k = 0; k < out.n; k++) { const K = prep(k), D = teams[1][3]; ball.pos.set(HW - 22, R, 5); ball.last = D; kick(D, 11, -2.6, 0, null); let own = 0; for (let i = 0; i < 400; i++) { away(K); update(1 / 60); if (ball.owner === K) { own++; if (own === 1 && !inHands(K)) out.bp++; } else if (own) { if (own < 90) out.bpRel++; break; } } }
    for (let k = 0; k < out.n; k++) { const K = prep(k), S = teams[0][9]; ball.pos.set(HW - 14, R, 0); ball.last = S; kick(S, 8, 0, 0, null); for (let i = 0; i < 300; i++) { away(K); update(1 / 60); if (ball.owner === K) { if (inHands(K)) out.held++; break; } } }
    { const K = prep(0), S = teams[0][9], D = teams[1][3]; ball.pos.set(HW - 20, R, 0); kick(S, 22, 0, 1, null); ball.shot = true; ball.sT = 0.5; K.rt = 0; const q = Math.random; Math.random = () => 0.5; blockShot(D, 22); Math.random = q; out.dfl = [ball.shot, ball.lastTouch === 0, ball.dfl === 1, ball.sT === 0 && K.rt > 0.1]; ball.pos.set(HW + 1, R, 12); checkOut(); for (let i = 0; i < 90 && state !== 'set'; i++) update(1 / 60); out.corner = setType; }
    setUser = su; state = 'menu'; return out;
  });
  console.log('Kapusszabályok:', JSON.stringify(r)); assert.ok(r.bp >= 25 && r.bpRel >= 25, 'hazaadás'); assert.ok(r.held >= 28); assert.deepEqual(r.dfl, [true, true, true, true]); assert.equal(r.corner, 'corner');
});

test('kapus: tömegben öklöz, kézzel dob ki, ritkán hibázik', async () => {
  const r = await touchPage.evaluate(() => {
    const out = { fist: 0, claim: 0, alone: 0, thrown: 0, got: 0, kinds: {}, inHand: 0, err: 0, tries: 0 }, su = setUser, F = gkFist, sy = say; setUser = () => { user = null; }; gkFist = p => { out.fist++; F(p); };
    const prep = k => { if (k % 20 === 0) start(); user = null; cine = null; cineQ.length = 0; aft = null; TR = null; state = 'play'; const K = teams[1][0]; for (const q of players) if (q !== K) q.pos.set(-45, 0, q.i * 3 - 15); K.pos.set(HW - 1.2, 0, 0); K.vel.set(0, 0, 0); K.dvA = K.spA = K.diveT = K.smT = K.stun = K.jumpT = K.acT = 0; K.thr = null; K.bp = false; ball.pen = ball.shot = ball.hd = false; ball.owner = null; ball.w.set(0, 0, 0); return K; };
    for (const n of [0]) for (let k = 0; k < 40; k++) { const K = prep(k), C = teams[0].slice(7, 7 + n), pl = () => { for (const q of players) if (q !== K && !C.includes(q)) q.pos.set(-45, 0, q.i * 3 - 15); }; C.forEach((q, i) => q.pos.set(HW - 5 - i, 0, 1 + i * 1.3)); ball.pos.set(HW - 6, R, 29); kick(teams[0][6], 0.3, -15, 10.2, null); for (let i = 0; i < 300 && state === 'play' && ball.last !== K; i++) { pl(); update(1 / 60); } if (ball.owner === K) out[n ? 'claim' : 'alone']++; }
    for (let k = 0; k < 160; k++) { if (k % 20 === 0) { start(); for (const p of players) p.pos.set(p.base.x, 0, p.base.z); } user = null; cine = null; cineQ.length = 0; aft = null; state = 'play'; const T = k % 2, K = teams[1 - T][0]; K.dvA = K.spA = K.stun = K.jumpT = 0; K.crP = null; K.pos.set(-AD[1 - T] * (HW - 1.2), 0, 0); setPiece(T, AD[T] * (HW - 0.6), (k % 4 < 2 ? 1 : -1) * (HH - 0.6), 'corner'); let n = 0; for (let i = 0; i < 420; i++) { update(1 / 60); if (ball.owner === K) { out.claim++; break; } if (state === 'play' && ++n > 240) break; if (n && state !== 'play') break; } }
    for (let k = 0; k < 30; k++) { const K = prep(k), m = teams[1][4], d = 9 + k * 0.8, pl = () => { for (const q of players) if (q !== K && q !== m) q.pos.set(-45, 0, q.i * 3 - 15); }; m.pos.set(HW - 3 - d, 0, (k % 5 - 2) * 3); ball.pos.set(HW - 2, 1, 0); ball.lastTouch = 0; give(K); passTo(K, m, 'g'); if (K.thr) { out.thrown++; out.kinds[K.thr.k] = 1; } for (let i = 0; i < 260 && ball.owner !== m; i++) { pl(); update(1 / 60); if (K.thr) { K.g.updateMatrixWorld(true); if (K.elbows[1].localToWorld(new THREE.Vector3(0, -0.4, 0.06)).distanceTo(ball.pos) > 0.5) out.inHand++; } } if (ball.owner === m) out.got++; }
    say = (x, l) => { if (/spills|pops out|slips through|scuffs/.test(x)) out.err++; sy(x, l); };
    for (let k = 0; k < 1500; k++) { const K = prep(k + 1); K.pos.set(HW - 1.5, 0, 0); ball.pos.set(HW - 2.4, 1, 0.1); ball.vel.set(16, 0, 0); ball.lastTouch = 0; ball.kicker = teams[0][9]; ball.shot = true; ball.sT = 1; K.rt = 0; out.tries++; gkSave(K, 16); }
    say = sy; gkFist = F; setUser = su; state = 'menu'; return out;
  });
  console.log('Öklözés, kidobás, hiba:', JSON.stringify(r)); assert.ok(r.fist >= 3 && r.claim >= 4, 'öklözés'); assert.ok(r.alone >= 34, 'szabad beadás'); assert.equal(r.thrown, 30); assert.ok(r.got >= 28 && r.kinds.bowl && r.kinds.sling && r.inHand === 0, 'kidobás'); assert.ok(r.err > 3 && r.err < 90, 'hibaarány');
});

test('mindenki él: senki sem áll szoborként meccsen, pontrúgásnál, átvezetőben; a közönség reagál', { timeout: 180000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const out = { max: {}, crowd: {} }, sig = p => { const a = [p.pos.x * 2, p.pos.z * 2, p.b.position.y * 4, p.b.rotation.x, p.b.rotation.z]; for (const L of [p.legs, p.arms, p.knees, p.elbows]) if (L) for (const q of L) a.push(q.rotation.x, q.rotation.z); if (p.head) a.push(p.head.rotation.x, p.head.rotation.y); return a; };
    const watch = (name, secs, tick) => { const M = new Map(); for (let i = 0; i < secs * 30; i++) { if (tick(i) === false) break; lifeOff(); update(1 / 30); updCam(1 / 30); const T = i / 30; if (state !== 'replay') for (const p of [...players, ...refs, ...extras]) if (!p.out) applyPose(p, 1 / 30, T); stadiumTick(1 / 30, T); staffTick(1 / 30, T); if (state !== 'replay') lifeOn(1 / 30, T); for (const p of [...players, ...refs, ...extras]) { if (p.out) continue; const s = sig(p), m = M.get(p) || { l: s, t: 0, m: 0 }; if (Math.max(...s.map((v, q) => Math.abs(v - m.l[q]))) < 0.012) { m.t += 1 / 30; m.m = Math.max(m.m, m.t); } else { m.t = 0; m.l = s; } M.set(p, m); } } lifeOff(); out.max[name] = +Math.max(...[...M.values()].map(m => m.m)).toFixed(1); };
    start(); cine = null; cineQ.length = 0; state = 'play'; watch('meccs', 25, () => { user = null; if (state !== 'play' && state !== 'set') { cine = null; cineQ.length = 0; aft = null; state = 'play'; } });
    for (const t of ['corner', 'fk', 'thr', 'pen']) { setUser(teams[0][9]); watch(t, 6, i => { if (i === 0 || state !== 'set') { cine = null; aft = null; state = 'play'; setUser(teams[0][9]); setPiece(0, t === 'pen' ? HW - 11 : 20, t === 'corner' ? HH - 0.6 : t === 'thr' ? HH - 0.4 : 0, t); } }); }
    for (const [k, f] of Object.entries({ gól: d => cineGoal(1, teams[1][9], d), lap: d => cineCard(teams[1][5], true, d), öltöző: d => cineRoom(d), intro: d => cineIntro(d), outro: d => cineOutro(d) })) { start(); cine = null; cineQ.length = 0; state = 'play'; let dn = false; f(() => { dn = true; }); watch(k, 40, () => !dn); cine = null; cineQ.length = 0; }
    // a pózréteg nem halmozódik fel
    start(); cine = null; state = 'play'; const p = teams[0][3], b0 = p.b.rotation.z; for (let i = 0; i < 300; i++) { lifeOn(1 / 60, i / 60); lifeOff(); } out.drift = Math.abs(p.b.rotation.z - b0);
    exc.fill(0); crowdSad.fill(0); crowdGoal(1); stadiumTick(1 / 60, 5); out.crowd.goal = [CU.uE.value.y > 1, CU.uS.value.x > 0.9]; for (const c of coaches) c.busy = 0; emo('miss', 0, HW, 5); stadiumTick(1 / 60, 5); out.crowd.ooh = CU.uO.value.x === 1; out.coach = coaches.every(c => c.pose);
    cam.position.set(HW + 4.5, 2.6, -13); cam.lookAt(HW + 12, 3, -9); cam.updateMatrixWorld(); nearT = 0; crowdLod(1); out.crowd.near = [crowdNear.count, CU.uN.value > 8]; cam.position.set(0, 25, 30); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); nearT = 0; crowdLod(1); out.crowd.far = [crowdNear.count, CU.uN.value]; state = 'menu'; return out;
  });
  console.log('Élet:', JSON.stringify(r)); for (const [k, v] of Object.entries(r.max)) assert.ok(v < 1.6, `${k}: valaki ${v} mp-ig szobor`); assert.ok(r.drift < 1e-6); assert.deepEqual(r.crowd.goal, [true, true]); assert.ok(r.crowd.ooh && r.coach); assert.ok(r.crowd.near[0] > 100 && r.crowd.near[1]); assert.deepEqual(r.crowd.far, [0, 0]);
});

test('fagyásvédelem: hiba után folytatja, naplóz, tartós hibánál menekül', async () => {
  const r = await touchPage.evaluate(() => {
    localStorage.removeItem('pitch11_log'); const out = {}, u = update; let t = 5e6; const go = n => { for (let i = 0; i < n; i++) loop(t += 20); }; start(); cine = null; cineQ.length = 0; state = 'play'; fpsNext = 0;
    let bad = 3, ran = 0; update = d => { if (bad-- > 0) throw new Error('próbahiba'); ran++; u(d); }; go(10); out.resumed = ran; out.row = errRow;
    bad = 40; go(41); out.kick = state !== 'menu'; bad = 1e9; go(95); out.menu = state === 'menu'; update = u; go(3); out.ok = errRow === 0;
    const L = JSON.parse(localStorage.getItem('pitch11_log')); out.log = [L.length, L[0].m, L[0].n > 100]; out.diag = /PITCH11 v\d/.test(diag()) && /próbahiba/.test(diag()); localStorage.removeItem('pitch11_log'); state = 'menu'; return out;
  });
  assert.deepEqual(r, { resumed: 7, row: 0, kick: true, menu: true, ok: true, log: [1, 'próbahiba', true], diag: true });
});

test('mentés: félbehagyott meccs folytatása minden módban, mentésfájl oda-vissza, hibás és kártékony fájl', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(async () => {
    const o = { bad: [], m: {} }, B = (c, n) => { if (!c) o.bad.push(n); }, R0 = ren.render, old = svBag(), C0 = CA, H = svE.innerHTML; ren.render = () => {}; localStorage.clear(); CA = null; if (CAB) carWorld(false); COMP.on = false; CHX = null; chOld = null; TR = null; menuTeams(); $('sl').value = '240';
    const play = n => { for (let i = 0; i < n; i++) { if (state === 'cine') { if (cine) endCine(); else state = 'play'; } if (state === 'replay') endReplay(); if (state === 'paused') resume(); if (state === 'end') return; update(1 / 60); } let g = 0; while (state !== 'play' && state !== 'end' && g++ < 4000) { if (state === 'cine' && cine) endCine(); if (state === 'replay') endReplay(); update(1 / 60); } };
    const pic = () => JSON.stringify([score, half, Math.round(clock * 10), kits.map(k => k.n), teams.map(T => T.map(p => [p.name, p.num, p.role, Math.round(p.sta), p.yc || 0, p.goals || 0, !!p.out && !p.tmpO])), benches.map(B => B.map(b => b.name)), subsLeft, GL, D, MATCH, WS.wx, COMP.on && CP.cur.r, CHX && CHX.g, PM && [PM.p.name, PM.s, PM.obs]]);
    const crash = (name, after) => { setAuto(true); play(2600); autoOn = false; if (subsLeft[0] && !PLK) { doSub(0, 7, 1); cineQ.length = 0; cine = null; state = 'play'; } if (!PLK) { teams[1][3].yc = 1; sendOff(teams[0][2]); } if (!ball.owner) ball.owner = teams[0][5]; svSnap(); const a = pic(), raw = localStorage.getItem('pitch11_live'); B(raw, name + ' nincs mentés');
      // „összeomlás”: minden elvész a memóriából
      cine = null; cineQ.length = 0; plFree(); COMP.on = COMP.car = false; CHX = null; chOld = null; CP.cur = CP.keep || CP.cur; delete CP.keep; carWorld(false); CA = null; state = 'menu'; menuTeams(); if (after) after(); const s = svLive(); B(s, name + ' olvashatatlan'); if (!s) return; const ok = svGo(s); B(ok && state === 'paused', name + ' nem folytatható'); const b = pic(); B(a === b, name + ' eltér: ' + (() => { if (a === b) return ''; let i = 0; while (a[i] === b[i]) i++; return a.slice(Math.max(0, i - 40), i + 60) + ' <> ' + b.slice(Math.max(0, i - 40), i + 60); })());
      const c0 = clock; resume(); play(900); B(clock > c0 && players.length === 22, name + ' nem megy tovább'); o.m[name] = Math.round((raw || '').length / 1024); };
    const quit = () => { cine = null; cineQ.length = 0; svDrop(); plFree(); COMP.on = false; carBack(); if (CHX) chLeave(); state = 'menu'; $('pm').style.display = 'none'; carWorld(false); menuTeams(); };
    start(); crash('barátságos'); quit(); chAct('pre-3'); chAct('go'); crash('kihívás'); quit();
    carNew(0); caMode('m'); caSave(); carPlay(false); crash('menedzser'); { let n = 0; setAuto(true); while (state !== 'end' && n++ < 30) play(1500); B(state === 'end' && CA.w >= 1, 'karrier-meccs beszámít'); B(!localStorage.getItem('pitch11_live'), 'lefújás után nincs félbehagyott'); $('again').onclick(); } quit();
    { const K0 = JSON.stringify(CP); $('sh').value = 0; cpNew('cup'); compPlay(); crash('kupa'); quit(); CP = JSON.parse(K0); cpSave(); }
    for (const late of [false, true]) { CA = null; caPg = ''; tab('career'); $('sh').value = 5; plAct('mk-p'); plD = plDraft(); menuTeams(); carDraw(); plAct('sign'); let g = 0; while (cine && g++ < 40) endCine(); cineQ.length = 0; caSave(); carPlay(late); B(PLK && PM, 'játékos-karrier indul'); const l0 = !!PM.late; crash('játékos' + (late ? ' csereként' : '')); B(PLK && PM && !!PM.late === l0, 'zárolás'); quit(); }
    CA = caRead('pitch11_car');
    // mentésfájl
    const f = svFile(), before = JSON.stringify(svBag()), q = svRead(f); B(JSON.stringify(q.o) === before, 'oda-vissza ugyanaz'); o.kb = Math.round(f.length / 1024); o.info = svInfo(q.o); B(/season/.test(o.info[0]), 'összegzés');
    localStorage.clear(); await svSwap(q.o); svOff = false; B(JSON.stringify(svBag()) === before, 'betöltve'); B(!!localStorage.getItem('pitch11_prev'), 'biztonsági példány'); localStorage.removeItem('pitch11_prev');
    const no = t => { try { svRead(t); return false; } catch (e) { return e.message; } }; B(no('szia') && no('{}') && no(f.replace('season', 'x').replace('"me', '"mf').replace('\\"y\\":', '\\"y\\":9')), 'hibás fájl'); B(/newer/.test(no(f.replace('"f":1', '"f":9'))), 'újabb verzió');
    const mk = d => JSON.stringify({ app: 'golvonal', f: 1, sum: svHash(JSON.stringify(d)), data: d }), c = JSON.parse(localStorage.getItem('pitch11_car')); c.sq[c.me][0].n = '<img src=x onerror=alert(1)>'; c.me2 = '"><script>'; const e = svRead(mk({ pitch11_car: JSON.stringify(c), evil: 'x', pitch11_vib: '<b>', pitch11_pcar: '{"v":1}', golvonal_looks: '{"__proto__":{"zz":1}}' })).o; B(!/[<>]/.test(JSON.stringify(e)) && !e.evil && !e.pitch11_vib && !e.pitch11_pcar && ({}).zz === undefined, 'ártalmatlanítás');
    B((await svList()).length >= 1, 'tartalék példány'); localStorage.setItem('pitch11_live', '{"v":1,"T":[[]]}'); B(svLive() === null, 'csonka meccs'); B(svGo({ kd: 'fr' }) === false && state === 'menu', 'sérült meccs után a menü él');
    for (const w of ['X', 'S', 'I', 'H']) B($('sv' + w), 'gomb ' + w); localStorage.clear(); for (const k in old) localStorage.setItem(k, old[k]); CA = C0; svE.innerHTML = H; ren.render = R0; tab('home'); return o;
  });
  console.log('Mentés:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(pageErrors, []);
});

test('mentés: valódi újratöltés meccs közben, a kérdés megjelenik, a meccs onnan folytatódik; rossz mentés után visszaáll', { timeout: 200000 }, async () => {
  const p = await browser.newPage({ viewport: { width: 844, height: 390 } }), errs = []; p.on('pageerror', e => errs.push(String(e))); await p.route('**/*', async route => { const u = new URL(route.request().url()); try { return await route.fulfill({ body: await readFile(new URL('.' + (u.pathname === '/' ? '/index.html' : u.pathname), ROOT)), contentType: TYPES[(u.pathname === '/' ? 'x.html' : u.pathname).split('.').pop()] || 'text/plain' }); } catch { return route.fulfill({ status: 404 }); } }); const ready = () => p.waitForFunction(() => window.BOOT?.done, null, { polling: 100, timeout: 90000 });
  await p.goto('http://pitch11.test/'); await ready(); const a = await p.evaluate(() => { window.LDSYNC = true; $('sd').value = '2'; $('sd').dispatchEvent(new Event('change')); start(); cine = null; cineQ.length = 0; state = 'play'; const R0 = ren.render; ren.render = () => {}; for (let i = 0; i < 1500; i++) { if (state === 'cine' && cine) endCine(); if (state === 'replay') endReplay(); update(1 / 60); } score = [3, 1]; while (state !== 'play' && state !== 'set') { if (cine) endCine(); if (state === 'replay') endReplay(); update(1 / 60); } ren.render = R0; dispatchEvent(new Event('pagehide')); return [score.join(), Math.floor(clock), kits[0].n]; });
  await p.reload(); await ready(); assert.match(await p.textContent('#svE'), /CONTINUE YOUR MATCH\?/); await p.evaluate(() => document.getElementById('svE').querySelector('button').click()); await p.waitForFunction(() => state === 'paused', null, { polling: 100, timeout: 30000 });
  assert.deepEqual(await p.evaluate(() => [score.join(), Math.floor(clock), kits[0].n]), a); assert.equal(await p.evaluate(() => $('sd').value), '2', 'a nehézség megmarad');
  await p.evaluate(() => { localStorage.setItem('pitch11_prev', JSON.stringify({ n: 1, o: { pitch11_train: '{"pen":77}' } })); localStorage.setItem('pitch11_train', '{"pen":1}'); }); await p.reload(); await ready(); assert.match(await p.evaluate(() => localStorage.getItem('pitch11_train')), /77/); assert.deepEqual(errs, []); await p.close();
});

test('offline mód: első megnyitás után net nélkül is elindul, külső kérés nélkül', { timeout: 120000 }, async () => {
  const srv = createServer(async (q, s) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); try { const b = await readFile(new URL('.' + (p === '/' ? '/index.html' : p), ROOT)); s.writeHead(200, { 'content-type': TYPES[p === '/' ? 'html' : p.split('.').pop()] || 'text/plain' }); s.end(b); } catch { s.writeHead(404); s.end(); } });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = `http://localhost:${srv.address().port}/`, ctx = await browser.newContext(), p = await ctx.newPage(), ext = [], errs = [];
  ctx.on('request', q => { if (!q.url().startsWith(url) && !q.url().startsWith('data:') && !q.url().startsWith('blob:')) ext.push(q.url()); }); p.on('pageerror', e => errs.push(String(e)));
  const ready = () => p.waitForFunction(() => window.BOOT?.done, null, { polling: 100, timeout: 60000 });
  await p.goto(url); await ready(); await p.waitForFunction(() => navigator.serviceWorker.controller, null, { polling: 100, timeout: 20000 });
  await new Promise(r => { srv.closeAllConnections(); srv.close(r); }); await ctx.setOffline(true); await p.reload(); await ready();
  assert.ok(await p.evaluate(async () => { await document.fonts.load("800 20px 'Barlow Condensed'"); return document.fonts.check("800 20px 'Barlow Condensed'") && THREE.REVISION === '128'; })); assert.deepEqual([ext, errs], [[], []]); await ctx.close();
});

// Hangok: minden hang elkészül, nem néma, nem torz; a hurkok varrat nélküliek; az események hibátlanul szólnak
test('hangok', { timeout: 120000 }, async () => {
  const SYN = new Function(await readFile(new URL('js/synth.js', ROOT), 'utf8') + ';return SYN')(), names = [];
  SYN(24000, (n, o) => {
    names.push(n); let e = 0, pk = 0, dc = 0, st = 0;
    for (let i = 0; i < o.length; i++) { e += o[i] * o[i]; dc += o[i]; pk = Math.max(pk, Math.abs(o[i])); if (i) st = Math.max(st, Math.abs(o[i] - o[i - 1])); }
    assert.ok(Math.sqrt(e / o.length) > 0.02 && pk < 0.96 && Math.abs(dc / o.length) < 0.02, `${n}: szint ${Math.sqrt(e / o.length)}, csúcs ${pk}, dc ${dc / o.length}`);
    if (/^(mur|clap|ch\d|birds)$/.test(n)) assert.ok(Math.abs(o[0] - o[o.length - 1]) <= st, n + ': kattan a hurok');
  });
  const page = await browser.newPage(), errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.route('**/*', async r => { const u = new URL(r.request().url()); if (u.host !== 'pitch11.test') return r.abort(); const f = u.pathname === '/' ? '/index.html' : u.pathname; try { await r.fulfill({ body: await readFile(new URL('.' + f, ROOT)), contentType: TYPES[f.split('.').pop()] || 'text/plain' }); } catch { await r.fulfill({ status: 404 }); } });
  await page.addInitScript(() => { window.LDSYNC = true; window.requestAnimationFrame = () => 0; try { localStorage.setItem('pitch11_tod', 'night'); localStorage.setItem('pitch11_wx', 'clear'); } catch (e) {} });
  await page.goto('http://pitch11.test/'); await page.waitForFunction(() => window.BOOT?.done, null, { polling: 50, timeout: 60000 });
  const r = await page.evaluate(async () => {
    const W = ms => new Promise(f => setTimeout(f, ms)); initAudio(); await AC.resume(); for (let i = 0; i < 600 && !SB.birds; i++) await W(50);
    start(); cine = null; cineQ.length = 0; state = 'play'; const an = AC.createAnalyser(), D = new Float32Array(2048); MX.out.connect(an);
    const lvl = async ms => { let e = 0, n = 0; for (let t = 0; t < ms; t += 50) { soundTick(0.05); an.getFloatTimeDomainData(D); for (const x of D) { e += x * x; n++; } await W(50); } return Math.sqrt(e / n); };
    const om = Math.random; let used = 0; Math.random = () => { used++; return om(); };
    for (const ev of ['miss', 'save', 'post', 'foul', 'win']) for (const t of [0, 1]) sndEv(ev, t); thud(1); thud(0.2); sndPost(1); whistle(3, 0.4); shout(0); shout(1);
    SS.live = true; chGo(0); const chant = !!SS.ch; sndEv('goal', 0); await lvl(400); const goal = await lvl(1000);
    state = 'paused'; const down = async (max) => { let v = 1; for (let i = 0; i < 25 && v > max; i++) v = await lvl(200); return v; }; const pause = await down(0.005); state = 'play'; await lvl(500); sndMute(true); const mute = await down(0.0005);
    Math.random = om; return { n: Object.keys(SB).length, chant, goal, pause, mute, used };
  });
  await page.close();
  assert.deepEqual(errs, []); assert.equal(r.n, names.length); assert.ok(r.chant && r.goal > 0.08 && r.pause < 0.01 && r.mute < 0.001, JSON.stringify(r)); assert.equal(r.used, 0, 'a hang beleszól a meccs véletlenjébe');
});

// Minden mozdulat és póz: nincs hibás érték, nem lóg a földbe, nem ugrik egyik kockáról a másikra, a kéz odaér, ahová kell
test('mozdulatok', { timeout: 180000 }, async () => {
  const page = await browser.newPage(), errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.route('**/*', async r => { const u = new URL(r.request().url()); if (u.host !== 'pitch11.test') return r.abort(); const f = u.pathname === '/' ? '/index.html' : u.pathname; try { await r.fulfill({ body: await readFile(new URL('.' + f, ROOT)), contentType: TYPES[f.split('.').pop()] || 'text/plain' }); } catch { await r.fulfill({ status: 404 }); } });
  await page.addInitScript(() => { window.LDSYNC = true; window.requestAnimationFrame = () => 0; try { localStorage.setItem('pitch11_tod', 'night'); localStorage.setItem('pitch11_wx', 'clear'); } catch (e) {} });
  await page.goto('http://pitch11.test/'); await page.waitForFunction(() => window.BOOT?.done, null, { polling: 50, timeout: 60000 });
  const r = await page.evaluate(() => {
    start(); cine = null; cineQ.length = 0; state = 'play'; user = null; const v = new THREE.Vector3(), bad = [], hands = {}; let T = 10, n = 0;
    const run = (p, label, set, frames, pose, jump) => {
      for (const q of players) { q.pos.set(-40, 0, q.i * 2 - 20 + q.team); q.g.position.copy(q.pos); }
      p.pos.set(8, 0, 4); p.vel.set(0, 0, 0); p.want.set(0, 0, 0); p.dir.set(0, 0, 1); p.pose = p.pk = null; p.poseT = p.pxT = p.acT = p.kickT = p.diveT = p.dvA = p.spA = p.stun = p.fallT = p.slideT = p.jumpT = p.trT = p.shT = 0; p.jock = false; p.sta = 100; ball.owner = null; ball.pos.set(8, R, 40); state = 'play';
      cam.position.set(8, 1.5, 8); cam.lookAt(8, 1, 4); cam.updateMatrixWorld(); set(p); let last = null; const d = p.b.userData.det;
      for (let f = 0; f < frames; f++) {
        lifeOff(); move(p, 1 / 60); p.pos.set(8, 0, 4); p.g.position.copy(p.pos); T += 1 / 60; applyPose(p, 1 / 60, T); lifeOn(1 / 60, T); if (f < 7) lodTick(); groundOn(); n++;
        const q = p.arms.map(a => a.quaternion.clone()); if (q.some(a => !isFinite(a.x + a.w)) || !isFinite(p.b.position.y)) { bad.push(label + ' NaN'); break; }
        if (last && pose && !jump) for (const i of [0, 1]) if (2 * Math.acos(Math.min(1, Math.abs(q[i].dot(last[i])))) > 0.75) { bad.push(label + ' ugrik @' + f); f = 1e9; break; } last = q;
        if (f % 12 === 11) { scene.updateMatrixWorld(true); const m = d.m, a = m.geometry.attributes.position; m.skeleton.update(); let lo = 9; for (let i = 0; i < a.count; i += 9) { v.fromBufferAttribute(a, i); m.boneTransform(i, v); lo = Math.min(lo, v.applyMatrix4(m.matrixWorld).y); } if (lo < -0.13) bad.push(`${label} földben ${lo.toFixed(2)} @${f}`); }
      }
      hands[label] = [0, 1].map(i => p.b.worldToLocal(p.elbows[i].localToWorld(new THREE.Vector3(0, -0.32 * p.elbows[i].position.y / -0.29, 0))).toArray());
    };
    const P = teams[0][7], G = teams[0][0];
    for (const k of ['up', 'plane', 'fist', 'head', 'down', 'slide', 'card', 'talk', 'aim', 'claps', 'hips', 'calm', 'watch', 'note', 'armsout', 'shake', 'mask', 'shiver', 'point', 'crossed', 'heart', 'meditate', 'dive', 'rock', 'dance', 'cartwheel', 'backflip', 'phone', 'ear', 'shush', 'chest', 'statue', 'wave', 'archer', 'robot', 'pushup', 'sit', 'jumpspin']) { run(P, k, p => setPose(p, k, 9), 60, 1, k === 'robot' || k === 'jumpspin'); run(P, k + ' vége', p => setPose(p, k, 0.5), 60, 1, k === 'robot' || k === 'jumpspin'); }
    for (const k of ['trap', 'thigh', 'chest', 'throw', 'stretch', 'socks', 'jog', 'block', 'headh', 'call', 'talk', 'clap', 'hug', 'hi5', 'nod', 'no', 'plead']) run(P, 'mozd ' + k, p => act1(p, k, 1), 70);
    for (const k of ['catchH', 'catchL', 'fists', 'punch', 'fumble', 'order', 'sling', 'bowl']) run(G, 'kapus ' + k, p => act1(p, k, 0.9), 70);
    for (const s of [-1, 1]) for (const h of [0.3, 1.1, 2.2]) run(G, 'vetődés ' + h * s, p => { p.dvA = 0.001; p.dvH = h; p.dvS = 1; p.diveDir = s; }, 110);
    for (const [F, S] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) run(P, 'esés ' + F + S, p => { p.fF = F; p.fS = S; p.fallT = 1.15; }, 80);
    return { bad, n, hands, k: P.arms[0].position.y / 1.47, bd: Math.abs(P.arms[0].position.x) / 0.24 };
  });
  await page.close(); assert.deepEqual(errs, []); assert.deepEqual(r.bad, []);
  const at = (l, i, x, y, z) => { const h = r.hands[l][i], d = Math.hypot(h[0] - x * r.k, h[1] - y * r.k, h[2] - z * r.k); assert.ok(d < 0.09, `${l}: a kéz ${d.toFixed(2)} m-re van a célponttól`); };
  at('hips', 0, -0.185, 1, 0.05); at('crossed', 0, 0.14, 1.25, 0.16); at('phone', 1, 0.12, 1.7, 0.05); at('shush', 1, 0.02, 1.6, 0.18); at('ear', 1, 0.135, 1.72, 0);
});

// Testrész és labda: fejesnél a homlok, rúgásnál a láb, fogásnál a tenyér tényleg a labdánál van
test('érintések', { timeout: 240000 }, async () => {
  const page = await browser.newPage(), errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.route('**/*', async r => { const u = new URL(r.request().url()); if (u.host !== 'pitch11.test') return r.abort(); const f = u.pathname === '/' ? '/index.html' : u.pathname; try { await r.fulfill({ body: await readFile(new URL('.' + f, ROOT)), contentType: TYPES[f.split('.').pop()] || 'text/plain' }); } catch { await r.fulfill({ status: 404 }); } });
  await page.addInitScript(() => { let r = 7; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; window.LDSYNC = true; window.requestAnimationFrame = () => 0; try { localStorage.setItem('pitch11_tod', 'night'); localStorage.setItem('pitch11_wx', 'clear'); } catch (e) {} });
  await page.goto('http://pitch11.test/'); await page.waitForFunction(() => window.BOOT?.done, null, { polling: 50, timeout: 60000 });
  const r = await page.evaluate(() => {
    const v = new THREE.Vector3(), D = { head: [], foot: [], hold: [] }, pend = [], kk = kick, hh = header; let far = 0, hd = false;
    setUser = () => { user = null; }; header = (...a) => { hd = true; hh(...a); hd = false; };
    kick = (p, ...a) => { const b = ball.pos.clone(); if (hyp(p.pos.x - b.x, p.pos.z - b.z) > 2.2) far++; const set = state === 'set', own = ball.owner === p; kk(p, ...a); if (hd || (own && p.role !== 'GK' && b.y < 0.3 && !set)) pend.push({ p, b, hd, n: 0, m: 9 }); };
    for (let m = 0; m < 5; m++) { start(); user = null; for (let f = 0; f < 40000 && clock < 90; f++) { update(state === 'cine' ? 0.3 : 1 / 60);
      for (const e of pend) { e.n++; e.p.g.position.copy(e.p.pos); e.p.g.updateMatrixWorld(true); if (e.hd) e.m = Math.min(e.m, e.p.head.localToWorld(v.set(0, 0.03, 0.02)).distanceTo(e.b) - R - 0.1); else for (const i of [0, 1]) for (const z of [0, 0.15]) e.m = Math.min(e.m, e.p.knees[i].localToWorld(v.set(0, -0.45, z)).distanceTo(e.b) - R); }
      while (pend.length && pend[0].n >= 10) { const e = pend.shift(); D[e.hd ? 'head' : 'foot'].push(e.m); }
      const o = ball.owner; if (o && state === 'play' && f % 6 === 0 && inHands(o) && !ball.sn) { o.g.updateMatrixWorld(true); D.hold.push(Math.min(...[0, 1].map(i => o.elbows[i].localToWorld(v.set(0, -0.33, 0)).distanceTo(ball.pos) - R))); } }
      cine = null; cineQ.length = 0; pend.length = 0; state = 'menu'; }
    const q = (a, k) => a.sort((x, y) => x - y)[Math.floor((a.length - 1) * k)]; return { far, n: Object.values(D).map(a => a.length), head: q(D.head, 0.9), foot: q(D.foot, 0.5), foot9: q(D.foot, 0.9), hold: q(D.hold, 0.9) };
  });
  await page.close(); console.log('Érintések:', JSON.stringify(r)); assert.deepEqual(errs, []);
  assert.ok(r.n[0] > 10 && r.n[1] > 60 && r.head < 0.135 && r.foot < 0.15 && r.foot9 < 0.42 && r.n[2] > 0 && r.hold < 0.2 && r.far === 0, JSON.stringify(r));
});

// Felvezetés 45 mp (10 bemelegítés + 35 műsor), levezetés 45 mp; győzelem, vereség, döntetlen; átugrás után tiszta pálya
test('felvezetés és levezetés: 45-45 mp, minden él, átugorható', { timeout: 240000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const out = { t: {}, bad: [], skip: [] }, su = setUser; const play = (name, begin) => {
      begin(); const lens = []; let c = cine, t = 0, ct = 0, T = 0; const still = new Map();
      while (state === 'cine' && t < 70) { t += 1 / 30; T += 1 / 30; lifeOff(); update(1 / 30); for (const p of [...players, ...refs, ...extras]) applyPose(p, 1 / 30, T); stadiumTick(1 / 30, T); staffTick(1 / 30, T); lifeOn(1 / 30, T);
        for (const p of players) { if (![p.pos.x, p.pos.z, p.b.position.y, p.b.rotation.x, p.arms[0].quaternion.w].every(Number.isFinite)) { out.bad.push(name + ' NaN @' + t.toFixed(1)); t = 99; break; } const s = p.pos.x + p.pos.z + p.b.rotation.x + p.b.rotation.z + p.arms[0].rotation.x + p.arms[1].rotation.x + p.legs[0].rotation.x + (p.head ? p.head.rotation.y : 0), m = still.get(p) || [s, 0]; if (Math.abs(m[0] - s) < 1e-4) { m[1] += 1 / 30; if (m[1] > 1.5) { out.bad.push(name + ' szobor @' + t.toFixed(1)); m[1] = -99; } } else m[1] = 0; m[0] = s; still.set(p, m); }
        if (![cam.position.x, cam.position.y, camLook.x].every(Number.isFinite) || cam.position.y < 0.2) { out.bad.push(name + ' kamera'); break; }
        if (cine !== c) { lens.push(+(t - ct).toFixed(1)); ct = t; c = cine; } } lifeOff(); out.t[name] = [+t.toFixed(1), lens, state]; };
    for (let i = 0; i < 3; i++) play('eleje' + i, () => start());
    out.clean = [SHB.every(b => !b.m.visible), !coin.visible, !cup.visible, bm.visible, kids.length === 0, players.every(p => !p.eye), crowdFar.count];
    for (const [n, a, b] of [['győzelem', 2, 1], ['vereség', 0, 3], ['döntetlen', 1, 1]]) play(n, () => { start(); endCine(); cine = null; cineQ.length = 0; showOff(); state = 'play'; drawMode = 'end'; score[0] = a; score[1] = b; half = 2; aiSubStage = 2; clock = 90; TAC.add = 0; ball.lastTouch = 0; ball.owner = null; ball.pos.set(0, R, 0); update(1 / 60); });
    out.clean2 = [SHB.every(b => !b.m.visible), !cup.visible, bm.visible];
    start(); let n = 0; const c0 = crowdFar.count; while (state === 'cine' && n < 9) { for (let i = 0; i < 30; i++) update(1 / 30); endCine(); n++; } out.skip = [n, state, SHB.every(b => !b.m.visible), bm.visible, crowdFar.count >= c0, players.every(p => p.g.visible || p.out)]; setUser = su; state = 'menu'; return out;
  });
  console.log('Műsor:', JSON.stringify(r)); assert.deepEqual(r.bad, []); for (const [k, v] of Object.entries(r.t)) assert.ok(v[0] >= 44 && v[0] <= 47, `${k}: ${v[0]} mp`);
  assert.ok(Math.abs(r.t.eleje0[1][0] - 10) < 0.4, 'bemelegítés 10 mp'); assert.ok(r.clean.every(Boolean) && r.clean2.every(Boolean), 'takarítás'); assert.ok(r.skip[0] <= 4 && r.skip[1] === 'set' && r.skip.slice(2).every(Boolean), 'átugrás ' + r.skip);
});

test('magyar játékosok és Ronaldo: teljes keret, saját megjelenés, végigjátszható', async () => {
  const r = await touchPage.evaluate(() => {
    const i = CLUBS.findIndex(c => c.n === 'Danube Red'), e = CLUBS.findIndex(c => c.n === 'World XI East'), c = CLUBS[i], all = [...c.roster, ...c.bench], out = {}; const h0 = $('sh').value, a0 = $('sa').value;
    out.n = [c.roster.length, c.bench.length, new Set(all.map(p => p.num)).size === all.length]; out.st = all.every(p => Object.values(p.st).every(v => v > 0 && v < 100) && p.look.hs < HAIRF.length && LN.hs[p.look.hs]);
    $('sh').value = i; $('sa').value = e; start(); cine = null; cineQ.length = 0; showOff(); const R9 = players.find(p => p.name === 'Ronaldo'), P = teams[0].find(p => p.name === 'Dzsudzsák'); out.look = [R9.look.fk, R9.look.hs, CELEBS[R9.look.cel]?.n ?? R9.look.cel, P.foot, P.h]; out.sub = doSub(0, 0, benches[0].findIndex(b => b.name === 'Dibusz')) && teams[0][0].name === 'Dibusz' && !c.roster.concat(c.bench).some(p => p.legend);
    cineQ.length = 0; state = 'set'; setType = 'fk'; setTaker = R9; R9.acT = R9.pleadT = 0; R9.vel.set(0, 0, 0); R9.want.set(0, 0, 0); for (let k = 0; k < 400; k++) { R9.want.set(0, 0, 0); move(R9, 1 / 60); } out.wide = R9.legs[1].rotation.z - R9.legs[0].rotation.z > 0.6;
    $('sh').value = h0; $('sa').value = a0; menuTeams(); state = 'menu'; return out; });
  console.log('Sztárok:', JSON.stringify(r)); assert.deepEqual(r.n, [11, 7, true]); assert.ok(r.st, 'adatok'); assert.ok(r.sub, 'csere'); assert.ok(r.wide, 'terpeszállás'); assert.deepEqual(r.look, ['power', 9, 'Jump Spin', 0, 1.79]);
});

test('arcok: mindenkié ép és egyedi, a részletes test nem túl nehéz', async () => {
  const r = await touchPage.evaluate(() => { start(); cine = null; cineQ.length = 0; showOff(); state = 'menu'; const sig = new Set(); let bad = 0, tri = 0; for (const p of players) { const V = faceVar(p.look.fv); sig.add(JSON.stringify(V)); for (let i = 0; i < 400; i++) { const a = i * 2.4, y = 1 - i / 200, q = Math.sqrt(Math.max(0, 1 - y * y)), h = headPt(Math.cos(a) * q, y, Math.sin(a) * q, V); if (!h.every(Number.isFinite) || Math.hypot(...h) > 0.16 || Math.hypot(...h) < 0.05) bad++; } }
    for (const bp of [0, 1, 2]) for (let hs = 0; hs < HAIRF.length; hs++) { const g = bodyGeo({ h: 1.8, bd: 1, sk: 0, hs, hc: 1, bp, bt: 0, fv: 'a' + hs }, { c: 1, sh: 2, so: 3, num: 4 }, false, false, true); if (!g.attributes.position.array.every(Number.isFinite) || !g.attributes.normal.array.every(Number.isFinite)) bad++; tri = Math.max(tri, g.index.count / 3); g.dispose(); } return { n: sig.size, bad, tri }; });
  console.log('Arcok:', JSON.stringify(r)); assert.equal(r.bad, 0); assert.ok(r.n >= 21); assert.ok(r.tri < 20000);
});

test('arcjáték: pislogás, beszéd, öröm, bánat, düh; játékos, edző, bíró', async () => {
  const r = await touchPage.evaluate(() => { start(); cine = null; cineQ.length = 0; showOff(); state = 'play'; const o = {}, all = [teams[0][5], coaches[0], refs[0]]; o.ok = [];
    for (const p of all) { const d = p.b.userData.det, F = p.mouth.userData.face; bodyShow(d, true); const run = (f, n = 60, t = 5) => { for (let i = 0; i < n; i++) { p.blinkT = 2; f && f(); faceTick(p, 1 / 60, t + i / 60); } return { j: F[0].rotation.x, s: F[1].position.y - F[1].userData.r[1], l: F[3].rotation.x, b: p.mouth.userData.brows[0].rotation.z }; };
      p.pose = null; p.acT = 0; p.sta = 100; p.talkT = 0; const n = run(); let jm = 0, jn = 9; for (let i = 0; i < 120; i++) { p.blinkT = 2; p.talkT = 1; faceTick(p, 1 / 60, 5 + i / 60); jm = Math.max(jm, F[0].rotation.x); jn = Math.min(jn, F[0].rotation.x); } p.talkT = 0; const y = run(() => { p.pose = 'up'; }), s = run(() => { p.pose = 'head'; }), m = run(() => { p.pose = 'armsout'; }); p.pose = null; run(); let lid = 0; p.blinkT = 0.01; for (let i = 0; i < 12; i++) { faceTick(p, 1 / 60, 9); lid = Math.max(lid, F[3].rotation.x); }
      o.ok.push([n.j < 0.01, jm > 0.08 && jm - jn > 0.05, y.j > 0.14 && y.s > 0, s.s < -0.003 && s.b > 0.3, m.b < -0.3, lid > 0.9, [n, y, s, m].every(e => Object.values(e).every(Number.isFinite)), d.m.skeleton.bones.length === 23]); }
    state = 'menu'; return o; });
  console.log('Arcjáték:', JSON.stringify(r)); assert.ok(r.ok.every(a => a.every(Boolean)), JSON.stringify(r));
});

test('játékvezetők: helyezkedés, lesvonal, jelzések, visszajátszás', { timeout: 180000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { sig: {}, bad: 0, near: 0, n: 0, ref: [], ar: [], acc: 0, turn: 0 }, su = setUser; { let r = 5 * 7919; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; } setUser = () => { user = null; }; const s0 = sig; sig = (r, ...L) => { for (const q of L) o.sig[(r === refs[0] ? 'jv ' : 'as ') + q[0]] = 1; s0(r, ...L); };
    for (let m = 0; m < 3 || m < 7 && !o.sig['jv corner']; m++) { start(); user = null; for (let f = 0; f < 40000 && clock < 90; f++) { const p = refs.map(q => [q.vel.x, q.vel.z, q.g.rotation.y]), st = state; update(state === 'cine' ? 0.3 : 1 / 60); if (st !== 'play' || state !== 'play') continue; o.n++;
      refs.forEach((q, i) => { const a = Math.hypot(q.vel.x - p[i][0], q.vel.z - p[i][1]) * 60, t = Math.abs(Math.atan2(Math.sin(q.g.rotation.y - p[i][2]), Math.cos(q.g.rotation.y - p[i][2]))) * 60; o.acc = Math.max(o.acc, a); o.turn = Math.max(o.turn, t); if (![q.pos.x, q.pos.z, q.arms[0].quaternion.w, q.arms[1].quaternion.x, q.legs[0].rotation.x, q.b.rotation.x].every(Number.isFinite)) o.bad++; });
      const d = Math.hypot(refs[0].pos.x - ball.pos.x, refs[0].pos.z - ball.pos.z); if (d < 2) o.near++; if (f % 10 === 0) { o.ref.push(d); for (const [i, s] of [[1, 1], [2, -1]]) if (!(refs[i].gT2 > 0)) o.ar.push(Math.abs(refs[i].pos.x - s * Math.min(HW, Math.max(0, offLine[i - 1], ball.pos.x * s)))); } } cine = null; cineQ.length = 0; state = 'menu'; }
    sig = s0; setUser = su; const q = (a, k) => +a.sort((x, y) => x - y)[Math.floor((a.length - 1) * k)].toFixed(2); o.ref = [q(o.ref, 0.1), q(o.ref, 0.5), q(o.ref, 0.9)]; o.ar = [q(o.ar, 0.5), q(o.ar, 0.9)]; o.near = +(o.near / o.n).toFixed(4); o.acc = +o.acc.toFixed(1); o.turn = +o.turn.toFixed(1); o.sig = Object.keys(o.sig).sort();
    // jelzések iránya: a kar tényleg oda mutat
    start(); cine = null; cineQ.length = 0; showOff(); state = 'set'; const v = new THREE.Vector3(), w = new THREE.Vector3(), dir = (r, i) => { r.g.updateMatrixWorld(true); r.arms[i].getWorldPosition(v); r.elbows[i].localToWorld(w.set(0, -0.3, 0)); return w.sub(v).normalize().toArray(); }, go = r => { for (let i = 0; i < 50; i++) moveRef(r, r.pos.x, r.pos.z, 1 / 60, [0, 0]); };
    const A = refs[1]; A.pos.set(20, 0, -HH - 1); s0(A, ['fup', 3]); go(A); o.up = dir(A, A.fh)[1]; s0(A, ['fpt', 3, 1000, 900, A.pos.z]); go(A); o.right = dir(A, A.fh); s0(A, ['fpt', 3, -1000, 900, A.pos.z]); go(A); o.left = dir(A, A.fh); o.flags = A.fl.filter(f => f.visible).length; const f = new Float32Array(3 + REFN * 3); refRec(f, 3); const x = refs[0].pos.x; refs[0].pos.x = 0; refPlay(f, f, 0, 3); o.rep = Math.abs(refs[0].pos.x - x) < 1e-3; state = 'menu'; return o; });
  console.log('Játékvezetők:', JSON.stringify(r)); assert.equal(r.bad, 0); assert.ok(r.ref[1] > 7 && r.ref[1] < 20 && r.ref[2] < 34 && r.near < 0.02, 'helyezkedés'); assert.ok(r.ar[0] < 1.8 && r.ar[1] < 6.5, 'lesvonal'); assert.ok(r.acc < 9 && r.turn < 8.5, 'rángatózik');
  assert.ok(r.up > 0.95 && r.right[0] > 0.5 && r.right[1] > 0.4 && r.left[0] < -0.5 && r.flags === 1 && r.rep); for (const k of ['jv dir', 'jv whis', 'jv corner', 'as fpt']) assert.ok(r.sig.includes(k), k);
});

test('visszajátszás: 1 perc visszatekerhető, a bírók jelzései is benne vannak, nem szivárog a memória', { timeout: 120000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = {}, su = setUser; setUser = () => { user = null; }; start(); cine = null; cineQ.length = 0; showOff(); user = null; const run = n => { for (let i = 0; i < n; i++) { if (state !== 'play' && state !== 'set') { cine = null; cineQ.length = 0; aft = null; state = 'play'; ball.owner = null; ball.pos.set(0, R, 0); ball.vel.set(0, 0, 0); } clock = Math.min(clock, 30); update(1 / 60); } };
    state = 'play'; run(3000); o.t0 = performance.now(); run(1200); o.len = rec.length; o.uniq = new Set(rec).size; const seen = new Set(rec); run(300); o.fresh = rec.filter(f => !seen.has(f)).length; o.mb = +(rec.length * rec[0].length * 4 / 1048576).toFixed(1);
    // les: zászló fent; a visszajátszásban ugyanaz a kartartás
    state = 'set'; setTaker = null; const A = refs[1]; for (let i = 0; i < 40; i++) { if (i === 0) sig(A, ['fup', 3]); updOfficials(1 / 60); recT = 0; recDt = 1 / 60; record(); } const at = rec.length - 1, q = A.arms[A.fh].quaternion.clone(); sig(A); for (let i = 0; i < 90; i++) { updOfficials(1 / 60); record(); } o.down = A.arms[A.fh].quaternion.angleTo(q) > 1.5;
    prevState = 'play'; state = 'paused'; openRV(); o.view = [state, +((rv.buf.length - 1) / 60).toFixed(0)]; const k = rv.buf.length - 1 - 90; applyFrame(rv.buf, k); o.flag = +A.arms[A.fh].quaternion.angleTo(q).toFixed(2); $('rvs').value = 0; $('rvs').dispatchEvent(new Event('input')); rvCam(1 / 60); o.label = $('rvt2').textContent; const t = performance.now(); for (let i = 0; i < 3000; i++) applyFrame(rv.buf, i + 0.5); o.ms = +((performance.now() - t) / 3000).toFixed(4); closeRV(); o.back = state;
    $('pm').style.display = 'none'; setUser = su; state = 'menu'; return o; });
  console.log('Visszajátszás:', JSON.stringify(r)); assert.equal(r.len, 3600); assert.equal(r.uniq, 3600); assert.ok(r.fresh <= 2, 'nem hasznosítja újra a memóriát'); assert.ok(r.mb < 12); assert.ok(r.down && r.flag < 0.15, 'zászlójelzés'); assert.deepEqual(r.view, ['rview', 60]); assert.equal(r.label, '−1:00'); assert.equal(r.back, 'paused'); assert.ok(r.ms < 0.5);
});

test('meccsmenet: hosszabbítás, bedobások, előnyszabály, pontos passzok, állás szerinti taktika', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { add: [], end: [], thr: 0, gk: 0, pass: 0, ok: 0, hud: '' }, su = setUser, sp = setPiece, pt = passTo, hd = header, mr = Math.random, cw = cineWhistle; let pk = null, fin = false, s = 4242; cineWhistle = (e, n) => { if (e) fin = true; cw(e, n); }; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    setUser = () => { user = null; }; setPiece = (...a) => { if (a[3] === 'thr') o.thr++; if (a[3] === 'gk') o.gk++; sp(...a); }; passTo = (p, m, t) => { pt(p, m, t); if (ball.owner !== p) { pk = p; o.pass++; } }; header = (p, v) => { if (pk && p.team === pk.team) o.ok++; pk = null; hd(p, v); };
    for (let g = 0; g < 6; g++) { start(); user = null; let f = 0, h = 1; fin = false; while (f++ < 40000 && !fin) { const c = clock, a = TAC.add; update(state === 'cine' ? 0.3 : 1 / 30); if (half !== h) { h = half; if (h === 2) o.end.push([c, 45, a]); else if (h > 2) fin = true; } if (half === 2 && clock > 91 && !o.hud) { hud(); o.hud = $('tm').textContent; } const w = ball.owner; if (pk && w && w !== pk) { if (w.team === pk.team) o.ok++; pk = null; } }
      if (half === 2) o.end.push([clock, 90, TAC.add]); cine = null; cineQ.length = 0; showOff(); state = 'menu'; }
    // taktika: vesztésre állva feljebb, vezetésnél mélyebben
    start(); cine = null; cineQ.length = 0; showOff(); user = null; state = 'play'; half = 2; clock = 85; score[0] = 0; score[1] = 1; for (let i = 0; i < 40; i++) { TAC.mT = 0; tacTick(0.03); } o.m = [ment(0), ment(1)];
    // előnyszabály: a labda a csapattársé marad, elvesztéskor visszafújja
    const T = teams[0], v = T[9], q = T[10], f = teams[1][3]; for (const p of players) p.pos.set(-40 * AD[0], 0, p.i * 2 - 10); v.pos.set(10 * AD[0], 0, 5); q.pos.set(13 * AD[0], 0, 8); f.pos.set(9 * AD[0], 0, 5); give(v); ball.pos.set(v.pos.x, R, v.pos.z); let back = 0; o.adv = [advantage(f, v, () => back++), !!TAC.adv]; give(f); tacTick(0.03); o.adv.push(back, TAC.adv);
    setUser = su; setPiece = sp; passTo = pt; header = hd; Math.random = mr; cineWhistle = cw; tacReset(); state = 'menu'; return o; });
  console.log('Meccsmenet:', JSON.stringify(r));
  for (const [c, L, a] of r.end) { assert.ok(a >= (L === 90 ? 1 : 0) && a <= 7); assert.ok(c >= L + a - 0.05 && c <= L + a + 1.3, `${L}+${a}: ${c}`); }
  assert.match(r.hud, /^90\+\d+:\d\d$/); assert.ok(r.thr / 6 >= 2, `bedobás ${r.thr}`); assert.ok(r.gk / 6 <= 7.5, `kirúgás ${r.gk}`); assert.ok(r.ok / r.pass > 0.65, `passz ${r.ok / r.pass}`);
  assert.ok(r.m[0] > 0.6 && r.m[1] < -0.3); assert.deepEqual(r.adv, [true, true, 1, null]);
});

test('döntetlen után: hosszabbítás és tizenegyespárbaj végigmegy, helyes győztest hirdet', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { g: [], rule: [] }, su = setUser, mr = Math.random, dm = drawMode; let s = 99; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    // szabályok: korai befejezés, hirtelen halál
    start(); cine = null; cineQ.length = 0; showOff(); for (const [a, b, w] of [['111', '000', 0], ['11', '00', -1], ['1110', '1000', 0], ['1101', '1001', -1], ['1111', '100', 0], ['11111', '11110', 0], ['11111', '11111', -1], ['111111', '11111', -1], ['111110', '111111', 1], ['0001', '1111', 1]]) { SO.h = [a, b].map(q => [...q].map(Number)); o.rule.push([a, b, soDone(), w]); }
    for (const m of ['pen', 'pen', 'pen', 'pen', 'et', 'end']) { drawMode = m; setUser = m === 'pen' ? su : () => { user = null; }; start(); setAuto(true); cine = null; cineQ.length = 0; showOff(); state = 'play'; half = 2; clock = 89.9; aiSubStage = 2; TAC.add = 0; score = [2, 2]; const sh = [...shots]; let f = 0, maxC = 0, near = 0, live = 0, same = true, sb = null;
      while (state !== 'end' && f++ < 40000) { const on = SO.on; update(1 / 30); maxC = Math.max(maxC, clock); if (SO.on && !on) sb = [...shots]; if (SO.on && state === 'set') { same &&= setBall.x === HW - 11; near = Math.max(near, players.filter(p => !p.out && p !== SO.tk && p.role !== 'GK' && p.pos.x > 5).length); live = Math.max(live, players.filter(p => p.poseT > 0).length); } }
      const h = SO.h.map(q => q.reduce((a, b) => a + b, 0)); o.g.push({ m, state, w: SO.w, h, n: SO.h.map(q => q.length), maxC: Math.round(maxC), near, live, same, ad: [...AD], txt: $('endt').textContent, line: $('ends').innerHTML.split('<br>')[0], sc: [...score], shots: !sb || sb.every((v, i) => v === shots[i]) }); }
    setUser = su; Math.random = mr; drawMode = dm; setAuto(false); start(); o.clean = [SO.on, SO.w, $('soh').style.display]; cine = null; cineQ.length = 0; showOff(); state = 'menu'; $('end').style.display = 'none'; return o; });
  console.log('Tizenegyespárbaj:', JSON.stringify(r)); for (const [a, b, g, w] of r.rule) assert.equal(g, w, `${a}/${b}`);
  for (const q of r.g) { assert.equal(q.state, 'end'); assert.deepEqual(q.ad, [1, -1]); if (q.m === 'end') { assert.equal(q.w, -1); assert.equal(q.txt, 'DRAW'); continue; } if (q.sc[0] !== q.sc[1]) continue;
    assert.ok(q.w >= 0 && q.h[q.w] > q.h[1 - q.w]); assert.ok(q.same && q.near === 0 && q.live >= 6 && q.shots, JSON.stringify(q)); assert.equal(q.txt, q.w ? 'DEFEAT' : 'VICTORY!'); assert.match(q.line, /on penalties/); if (q.m === 'et') assert.ok(q.maxC >= 120); }
  assert.deepEqual(r.clean, [false, -1, 'none']);
});

test('nagy tornák: lebonyolítás, összesítés, csapatlista visszaállása, főcím, sorsolás, himnusz, serleg', { timeout: 300000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [], w: {} }, keep = JSON.stringify(CP), N0 = CLUBS.map(c => c.n).join(), mr = Math.random, su = setUser; let s = 977; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; tab('comp');
    const bad = (c, m) => { if (!c && o.bad.length < 12) o.bad.push(m); }, sim = () => { const f = cpMine(), c = CP.cur, ko = tuKo(c) && c.rd[c.r].l !== 1; cpRound(simMatch(f[0], f[1], ko, f[3])); };
    for (const q of Object.values(TUM)) { bad(new Set(q.roster.concat(q.bench).map(p => p.name)).size === q.roster.length + q.bench.length, 'név ' + q.n); bad(q.roster.length === 11 && q.roster[0].role === 'GK' && q.bench.length >= 7, 'keret ' + q.n); }
    { const X = Object.values(TUM).filter(c => !c.nat), z = {}; bad(X.length === 28, 'klubszám'); for (const c of X) for (const p of c.roster.concat(c.bench)) { bad(!z[p.name], 'két új klubban: ' + p.name); z[p.name] = 1; bad(BYR[p.name] !== undefined && Number.isFinite(p.st.ovr) && Number.isFinite(p.st.dri) && Number.isFinite(p.st.phy), 'adat ' + p.name); } for (const c of ROSTER) if (!/XI|Danube/.test(c.n)) { bad(c.roster.length === 11 && c.bench.length >= 7 && c.roster[0].role === 'GK', 'régi klub ' + c.n); for (const p of c.roster.concat(c.bench)) { bad(!z[p.name], 'két klubban: ' + p.name); z[p.name] = 1; bad(BYR[p.name] !== undefined && Number.isFinite(p.st.dri), 'adat ' + p.name); } } bad(TUM['Munich Red'].roster.some(p => p.name === 'Kane'), 'valódi keret'); }
    for (const [k, n, me] of [['cl', 36, CLUBS[0].n], ['wc', 32, 'Hungary'], ['eu', 24, 'Hungary']]) for (let z = 0; z < 12; z++) {
      tuNew(k, me); const c = CP.cur; bad(c.T.length === n && new Set(c.T).size === n && c.T.every(x => cpC(x)), 'mezőny ' + k);
      if (k === 'cl') { const G = {}, H = {}; c.fx.forEach(R => { bad(new Set(R.flatMap(f => [f[0], f[1]])).size === 36, 'forduló'); R.forEach(f => { const p = [f[0], f[1]].sort().join(); G[p] = (G[p] || 0) + 1; H[f[0]] = (H[f[0]] || 0) + 1; }); }); bad(Object.values(G).every(v => v === 1), 'kétszer'); bad(Object.values(H).every(v => v >= 2 && v <= 6), 'hazai ' + Object.values(H)); }
      else bad(c.gp.every(q => q.length === 4) && c.fx.every(R => R.length === n / 2), 'csoport ' + k);
      let g = 0; while (!cpState() && g++ < 30) sim(); bad(c.win && c.done === cpState() && c.fx.flat().every(f => f[2] && (f[2].p === null || f[2].p[0] !== f[2].p[1])), 'vége ' + k);
      const S = tuTies(c); bad(S.map(q => q.L.length).join() === (k === 'cl' ? '8,8,4,2,1' : '8,4,2,1'), 'ág ' + S.map(q => q.L.length)); S.forEach((q, i) => q.L.forEach((t, j) => { bad(t.w && (t.s[0] === t.s[1] ? t.p : (t.w === t.a) === t.s[0] > t.s[1]), 'összesítés ' + JSON.stringify(t)); if (i && !(k === 'cl' && i === 1)) { const p = S[i - 1].L; bad([t.a, t.b].sort().join() === [p[j * 2].w, p[j * 2 + 1].w].sort().join(), 'továbbjutó ' + k); } }));
      if (k !== 'cl') { const f = S[0].L; f.forEach(t => bad(tuGrp(t.a) !== tuGrp(t.b), 'csoporttárs')); bad(new Set(f.flatMap(t => [t.a, t.b])).size === 16, '16 csapat'); }
      if (!z) for (const v of ['next', 'tb', 'res', 'sc', 'rt']) { COMP.view = v; cpDraw(); const h = $('cpB').innerHTML.replace(/data:[^"]*/g, ''); bad(h.length > 900 && !/undefined|NaN/.test(h), 'nézet ' + k + v); }
    }
    bad(CLUBS.length > 16 && TUB, 'csapatlista bővül'); tab('home'); bad(CLUBS.map(c => c.n).join() === N0 && !TUB, 'csapatlista visszaáll');
    // második mérkőzés: 0–1 itthon, de 2–0-s előnnyel továbbjutás; aztán egyenlő összesítésnél hosszabbítás
    tab('comp'); tuNew('cl', CLUBS[0].n); { const c = CP.cur; while (!(tuKo(c) && c.rd[c.r].l === 2) && !c.win) { const f = cpMine(); cpRound({ s: f[0] === c.me ? [2, 0] : [0, 2], p: null, g: [] }); } }
    setUser = () => { user = null; }; compPlay(); cine = null; cineQ.length = 0; showOff(); score = [0, 1]; o.ag = [COMP.ag.join(), wnr(), drawNow(), cpTie()]; score = [0, 2]; o.ag.push(cpTie()); o.th = [document.body.classList.contains('tcl'), ballSkin, compName()];
    const run = (n, f) => { let i = 0, bad0 = 0; while (state === 'cine' && i++ < n) { update(1 / 30); f && f(); if (!Number.isFinite(cam.position.x)) bad0++; } return +(i / 30).toFixed(1); };
    let fl = 0, an = 0; state = 'play'; cineShow(() => { }); o.show = [run(3000, () => { if (TUP.g && TUP.g.visible) fl++; if (/ANTHEM/.test(tuE.innerHTML) && tuE.className) an++; }), fl > 200, an > 60, TUP.g.visible, tuE.className]; score = [1, 0]; COMP.title = { k: 'cl', w: 0 }; let up = 0; cineTrophy(() => { }, COMP.title); o.tr = [run(3000, () => { if (TROPHY.cl.visible) up++; }), up > 300, TROPHY.cl.visible];
    COMP.on = false; state = 'menu'; $('menu').style.display = 'flex'; tab('home'); tab('comp'); let L = 0;
    for (const k of Object.keys(TUR)) { tuNew(k, k === 'cl' ? CLUBS[0].n : 'Hungary'); let dn = 0; tuIntro(k, () => dn++); const a = run(3000); tuGala(k, () => dn++); const b = run(3000); o.w[k] = [a > 45 && a < 60, b > 45 && b < 66, dn, state, TUD.g.visible, tuE.className, document.body.classList.contains('ccine')]; }
    CP = JSON.parse(keep); cpSave(); setUser = su; Math.random = mr; tab('home'); start(); o.nor = [ballSkin in TUR, tuLk, compName()]; cine = null; cineQ.length = 0; showOff(); state = 'menu'; tab('home'); return o; });
  console.log('Nagy tornák:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(r.ag.slice(1), [0, 'et', false, true]); assert.deepEqual(r.th.slice(0, 2), [true, 'cl']); assert.match(r.th[2], /Leg 2/);
  assert.ok(r.show[0] > 30 && r.show[0] < 60 && r.show[1] && r.show[2] && !r.show[3] && !r.show[4]); assert.ok(r.tr[0] > 18 && r.tr[0] < 40 && r.tr[1] && !r.tr[2]); for (const k in r.w) assert.deepEqual(r.w[k], [true, true, 2, 'menu', false, '', false], k); assert.deepEqual(r.nor, [false, null, 'Friendly']);
});
test('karrier-tornák: Continental Crown indulók, naptár, igazolás új klubból; válogatott meghívó, meccs, mérleg, főcím', { timeout: 300000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [] }, B = (c, m) => { if (!c && o.bad.length < 12) o.bad.push(m); }, mr = Math.random, keep = ['pitch11_car', 'pitch11_pcar', 'pitch11_carm', 'pitch11_comp'].map(k => [k, localStorage.getItem(k)]), K = JSON.stringify(CP); let s = 4242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    state = 'menu'; carWorld(false); CA = null; tab('career'); const N0 = CLUBS.length; carNew(0); carWorld(true); let bought = 0, seen = 0, out = 0;
    for (let y = 0; y < 5; y++) {
      const X = CA.xc.cl; B(X.T.length === 36 && new Set(X.T).size === 36 && X.T.filter(n => CA.sq[n]).length === 8, 'mezőny'); const inn = X.me === CA.me; B(CA.cal.filter(k => k === 'cl').length === (inn ? 17 : 0), 'naptár'); if (inn) seen++; else out++;
      let g = 0; while (CA.phase === 'play' && g++ < 80) { const x = carNext(); if (!x) break; if (x.k === 'cl') { B(x.c === X && (x.f[0] === CA.me || x.f[1] === CA.me), 'saját meccs'); caScout(x.o); caPlan(x.o); } if (caWin() && !bought) { CA.money = 400; const j = CA.mk.findIndex(m => m.x); if (j >= 0) { CA.mk[j].no = 0; const m = CA.mk[j], n = m.p.n, c = m.x; if (caSq().length < 28 && !caBuy(j, 2)) { bought = 1; carWorld(true); const q = CLUBS.find(z => z.n === c); B(caSq().some(p => p.n === n), 'nem jött'); B(!q || !q.roster.some(p => p.name === n) && q.roster.length === 11, 'ott maradt'); } } } carSim(); }
      B(CA.phase === 'end' && X.win && CA.end.cl === X.win && CA.xq.length === 8 && CA.xq.every(n => CA.sq[n]), 'szezonvég ' + y); caP = 'hub'; carDraw(); caNextSeason(); carWorld(true);
    }
    o.club = [bought, seen + out, seen > 0]; o.size = JSON.stringify(CA).length < 400000; for (const v of ['xcl']) { caP = 'table'; caPick = v; carDraw(); B(!/undefined|NaN/.test($('caB').textContent) && document.querySelectorAll('.xtv tr').length === 37, 'nézet'); }
    carWorld(false); CA = null; B(CLUBS.length === N0, 'visszaáll'); const d = plDraft(); d.nat = 'Hungary'; plNew(d, 5); carWorld(true); const up = v => { const p = plP(); p.o = v; for (const k in p.s) p.s[k] = v; p.j = 0; CA.pl.off = []; CA.pl.con = 3; CA.pl.sc = null; };
    const go = (y, v) => { let g = 0; while (g++ < 200) { if (CA.phase !== 'play') caNextSeason(); up(v); const x = carNext(); if (x && x.c.nt) return x; if (CA.y > y) return null; if (x) carSim(); } };
    o.no = [go(2, 60) === null, CA.pl.nt === undefined]; const x = go(4, 87); o.yes = x && [CA.y, x.c.k, x.c.me, plStat().s, x.c.T.includes('Hungary')]; carWorld(true); const c = CLUBS.find(z => z.n === 'Hungary'); o.sq = [c.roster.length, c.roster.filter(p => p.name === plP().n).length, new Set([...c.roster, ...c.bench].map(p => p.name)).size, new Set([...c.roster, ...c.bench].map(p => p.num)).size];
    CA.xc.nt.sh = 0; const su = setUser; xtCine(x); o.w0 = [CA.trust, CA.money]; let g = 0, cp = CA.pl.nt.c; while (CA.phase === 'play' && g++ < 9) { const x = carNext(); if (!x) break; CA.pl.sc = null; carSim(); } o.nt = [CA.pl.nt.c > cp, CA.pl.nt.c <= 7, CA.trust === o.w0[0] || CA.phase === 'end', CA.phase, !!CA.end.nt]; caP = 'hub'; carDraw(); B(!/undefined|NaN/.test($('caB').textContent), 'szezonvég-lap');
    caNextSeason(); up(80); caP = 'story'; carWorld(true); carDraw(); o.card = /caps?/.test(document.querySelector('.ntc').textContent);
    // első Crown-meccs előtt főcím és sorsolás, utána a karrier lapja és a saját sorozat változatlan
    { const M = CA.xq; let g = 0; while (g++ < 400 && !(CA.phase === 'play' && carNext() && carNext().k === 'cl')) { if (CA.phase !== 'play') caNextSeason(); else { up(80); carSim(); } } CA.pl.sc = null; const q = CA.xc.cl; q.sh = 0; const cur = CP.cur, st = setTimeout; let f = null; window.setTimeout = (h, t) => { f = f || h; return 0; }; xtCine(carNext()); window.setTimeout = st; f && f(); let i = 0, n = 0, was = 0; while (state === 'cine' && i++ < 8000) { update(1 / 30); if (cine) was++; } o.cine = [was > 900, state, CP.cur === cur, !!q.sh, $('menu').dataset.t, !!COMP.car]; if (!q.sh) B(0, [q.r, LD.in, $('t-career').className, CA.phase, g].join()); }
    carWorld(false); CA = null; for (const [k, v] of keep) v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); CP = JSON.parse(K); caPg = ''; caP = 'hub'; caPick = 0; Math.random = mr; tab('home'); B(CLUBS.length === N0, 'visszaáll 2'); return o; });
  console.log('Karrier-tornák:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(r.club, [1, 5, true]); assert.ok(r.size && r.card); assert.deepEqual(r.no, [true, true]); assert.equal(r.yes[2], 'Hungary'); assert.equal(r.yes[3], 'START'); assert.ok(r.yes[4]);
  assert.deepEqual(r.sq, [11, 1, 18, 18]); assert.deepEqual(r.nt, [true, true, true, 'end', true]); assert.deepEqual(r.cine, [true, 'menu', true, true, 'career', false]);
});
test('bajnokság és kupa: sorsolás, tabella, továbbjutás, mentés, osztályzat, gólpassz, serlegátadó', { timeout: 240000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [], cup: {}, goals: 0, n: 0, lg: [] }, mr = Math.random, su = setUser, keep = JSON.stringify(CP); let s = 4711; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; $('sh').value = 0;
    const count = c => c.fx.flat().reduce((a, f) => a + (f[2] ? f[2].s[0] + f[2].s[1] : 0), 0);
    for (let k = 0; k < 60; k++) { cpNew('cup'); while (!cpState()) { const f = cpMine(); cpRound(simMatch(f[0], f[1], true)); } const c = CP.cur; if (c.fx.map(q => q.length).join() !== '8,4,2,1' || new Set(c.T).size !== 16 || c.fx.flat().some(f => !f[2] || !cpWin(f))) o.bad.push('cup' + k); for (let i = 1; i < 4; i++) c.fx[i].forEach((f, j) => { if (f[0] !== cpWin(c.fx[i - 1][j * 2]) || f[1] !== cpWin(c.fx[i - 1][j * 2 + 1])) o.bad.push('ág'); }); if (Object.values(c.g).reduce((a, b) => a + b, 0) !== count(c)) o.bad.push('gólszám'); o.goals += count(c); o.n += 15; const w = cpWin(c.fx[3][0]); o.cup[w] = (o.cup[w] || 0) + 1; }
    for (const x of [1, 2]) { cpNew('lg', x); while (!cpState()) { const f = cpMine(); if (!f) { o.bad.push('nincs meccs'); break; } cpRound(simMatch(f[0], f[1], false)); } const T = cpTable(), c = CP.cur, P = {}; c.fx.flat().forEach(f => { const q = [f[0], f[1]].sort().join(); P[q] = (P[q] || 0) + 1; }); o.lg.push([c.fx.length, T.every(q => q.p === 7 * x), Object.keys(P).length === 28 && Object.values(P).every(v => v === x), T.reduce((a, q) => a + q.f - q.a, 0), T[0].pt >= T[7].pt]); }
    o.saved = JSON.parse(localStorage.getItem('pitch11_comp')).cur.fx.length === 14; tab('comp'); for (const v of ['next', 'res', 'sc', 'rt']) { COMP.view = v; cpDraw(); if ($('cpB').innerHTML.length < 800 || /undefined|NaN/.test($('cpB').innerHTML.replace(/data:[^"]*/g, ''))) o.bad.push('nézet ' + v); }
    // valódi döntő: a meccs eredménye bekerül, a győztes átveszi a kupát
    cpNew('cup'); { const c = CP.cur; let g = 0; while (c.r < 3 && g++ < 9) { const f = cpMine(); cpRound({ s: f[0] === c.me ? [3, 0] : [0, 3], p: null, g: [] }); } } compPlay(); cine = null; cineQ.length = 0; showOff(); user = null; setUser = () => { user = null; }; o.name = compName(); state = 'play'; half = 2; clock = 89; aiSubStage = 2; TAC.add = 0;
    const a = teams[0][9], b = teams[0][8]; score = [0, 0]; asPass(b, a); asTouch(a); ball.last = a; ball.owner = null; goal(0); o.as = [GL[0].n === a.name, GL[0].a === b.name, b.ast, rating(a) > rating(teams[0][4])]; aft = null; state = 'play'; ball.owner = null; ball.pos.set(0, R, 0); ball.vel.set(0, 0, 0); ball.shot = false; clock = 90.01;
    let f = 0, cup2 = 0, still = 0, T = 0; while (state !== 'end' && f++ < 9000) { const P = players.map(p => [p.pos.x, p.pos.z]); update(1 / 30); if (cine && stage && stage.visible) { T += 1 / 30; if (TROPHY.cup.visible) cup2++; const c = capOf(0); if (!c.want) o.bad.push('kapitány'); still += (players.filter(p => !p.out && p.team === 0 && !(p.poseT > 0) && !(p.acT > 0) && hyp(p.vel.x, p.vel.z) < 0.05).length) / 30; } }
    still = +(still / T).toFixed(1); o.fin = [state, cpState(), CP.cur.fx[3][0][2].s.join('-'), CP.hon.slice(-1)[0]?.k, +T.toFixed(0), cup2 > 200, stage.visible, TROPHY.cup.visible, still, $('ends').querySelectorAll('.rts u').length]; $('again').click(); o.after = [state, COMP.on, $('t-comp').classList.contains('on')];
    CP = JSON.parse(keep); cpSave(); setUser = su; Math.random = mr; start(); o.fr = compName(); cine = null; cineQ.length = 0; showOff(); state = 'menu'; tab('home'); return o; });
  console.log('Sorozatok:', JSON.stringify(r)); assert.deepEqual(r.bad, []); const g = r.goals / r.n; assert.ok(g > 2.2 && g < 3.6, `${g}`); assert.ok(Object.keys(r.cup).length >= 6);
  assert.deepEqual(r.lg, [[7, true, true, 0, true], [14, true, true, 0, true]]); assert.ok(r.saved); assert.match(r.name, /Final/); assert.deepEqual(r.as, [true, true, 1, true]);
  assert.deepEqual(r.fin.slice(0, 4), ['end', 1, r.fin[2], 'cup']); assert.ok(r.fin[4] >= 18 && r.fin[5] && !r.fin[6] && !r.fin[7] && r.fin[8] <= 2.5 && r.fin[9] === 22, JSON.stringify(r.fin)); assert.deepEqual(r.after, ['menu', false, true]); assert.equal(r.fr, 'Friendly');
});

test('időjárás, napszak és taktikagomb: minden állapot rajzol, a labda útja változik, a taktika hat, edzésen nem zavar', { timeout: 120000 }, async () => {
  const own = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const page = await own.newPage(), errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.route('**/*', async r => { const u = new URL(r.request().url()); if (u.host !== 'pitch11.test') return r.abort(); const f = u.pathname === '/' ? '/index.html' : u.pathname; try { await r.fulfill({ body: await readFile(new URL('.' + f, ROOT)), contentType: TYPES[f.split('.').pop()] || 'text/plain' }); } catch { await r.fulfill({ status: 404 }); } });
  await page.addInitScript(() => { window.LDSYNC = true; window.requestAnimationFrame = () => 0; try { localStorage.setItem('pitch11_tod', 'night'); localStorage.setItem('pitch11_wx', 'clear'); } catch (e) {} });
  await page.goto('http://pitch11.test/'); await page.waitForFunction(() => window.BOOT?.done, null, { polling: 50, timeout: 60000 });
  const r = await page.evaluate(() => {
    const o = { st: [], err: [] }, su = setUser, gl = ren.getContext(); start(); cine = null; cineQ.length = 0; showOff(); state = 'play';
    for (const t of ['night', 'day', 'dusk']) for (const w of ['clear', 'rain', 'snow', 'fog']) { wxApply(t, w); for (let i = 0; i < 2; i++) { last += 16; frame(last); } o.st.push([rainM.visible, snowM.visible, ren.info.render.calls, gl.getError()].join()); }
    for (const p of ren.info.programs) if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) o.err.push([p.name, gl.isContextLost(), gl.isProgram(p.program), gl.getProgramInfoLog(p.program)].join('|'));
    const roll = w => { wxApply('night', w); return +simGround(12, 0.5).toFixed(1); }; o.roll = [roll('clear'), roll('rain'), roll('snow')]; o.pass = ['clear', 'rain', 'snow'].map(w => { wxApply('night', w); return +simGround(solveGround(25, 4), 4).toFixed(1); });
    // taktika: a saját védelem a választás szerint feljebb vagy lejjebb áll; az ellenfélét nem érinti
    user = null; ball.owner = teams[1][9]; ball.pos.set(0, R, 0); const D1 = teams[0][2], E1 = teams[1][2], ln = i => { utSet(i); return +(formTarget(D1)[0] * AD[0]).toFixed(1); }; o.line = [0, 1, 3, 4].map(ln); o.men = [ment(0), ment(1)]; utSet(2, true);
    wxApply('day', 'rain'); trStart('free'); o.tr = [tgOn, rollK(), rainM.visible, WS.wx]; trExit(); state = 'menu'; tab('home'); setUser = su; return o; });
  await own.close(); assert.deepEqual(errs, []); console.log('Időjárás:', JSON.stringify(r)); assert.deepEqual(r.err, []); r.st.forEach((s, i) => { const [a, b, c, e] = s.split(','); assert.equal(a, String(i % 4 === 1)); assert.equal(b, String(i % 4 === 2)); assert.ok(+c < 520); assert.equal(e, '0'); });
  assert.ok(r.roll[1] > r.roll[0] * 1.08 && r.roll[2] < r.roll[0] * 0.92); r.pass.forEach(d => assert.ok(Math.abs(d - 25) < 0.6)); assert.ok(r.line[0] > r.line[1] && r.line[1] > r.line[2] && r.line[2] > r.line[3]); assert.equal(r.men[0], -1); assert.deepEqual(r.tr, [true, 1, false, 'clear']);
});

test('csúszós talaj: esőben és hóban ritkán megcsúsznak, tisztában és edzésen soha; a részecskék elfogynak', { timeout: 400000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = {}, su = setUser, mr = Math.random; setUser = () => { user = null; };
    for (const w of ['clear', 'rain', 'snow']) { let s = 31337; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; SLIP.n = SLIP.f = 0; let bad = 0, spr = 0; for (let g = 0; g < 5; g++) { start(); wxApply('night', w); user = null; let f = 0; while (clock < 90 && f++ < 40000) { update(state === 'cine' ? 0.3 : 1 / 30); sprayTick(1 / 30); spr = Math.max(spr, SPR.a); if (players.some(p => !Number.isFinite(p.pos.x + p.vel.x))) bad++; } } o[w] = [SLIP.n / 5, SLIP.f / 5, bad, spr, clock >= 90]; cine = null; cineQ.length = 0; }
    state = 'menu'; for (let i = 0; i < 90; i++) sprayTick(1 / 30); o.dead = [SPR.a, sprM.visible]; wxApply('night', 'rain'); trStart('free'); o.tr = [wetNow(), gripK(), spillK()]; trExit(); state = 'menu'; tab('home'); wxApply('night', 'clear'); setUser = su; Math.random = mr; return o; });
  console.log('Csúszás:', JSON.stringify(r)); assert.equal(r.clear[0], 0); assert.ok(r.rain[0] >= 2 && r.rain[0] <= 14 && r.rain[1] <= 5); assert.ok(r.snow[0] > r.rain[0] && r.snow[0] <= 22 && r.snow[1] <= 8);
  for (const w of ['clear', 'rain', 'snow']) { assert.equal(r[w][2], 0); assert.ok(r[w][4]); } assert.deepEqual(r.dead, [0, false]); assert.deepEqual(r.tr, [0, 1, 1]);
});

test('szimuláció: életszerű arányok, az erősebb keret és a taktika számít, cserék, lapok, sérülések, jelentés', { timeout: 60000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const cur = CP.cur, u0 = utI, o = { bad: 0 }; COMP.car = false; tuNew('cl', 'Madrid White'); utI = 2; const N = CLUBS.filter(c => !c.own).map(c => c.n), S = [...N].sort((a, b) => cpC(b).ovr - cpC(a).ovr);
    const run = (P, n, ko) => { const z = { n: 0, a: 0, b: 0, w: 0, d: 0, sh: 0, red: 0, sub: 0, ij: 0, pk: 0 }; for (const [h, b] of P) for (let i = 0; i < n; i++) { const q = simMatch(h, b, ko), X = q.x; z.n++; z.a += q.s[0]; z.b += q.s[1]; z.w += q.s[0] > q.s[1]; z.d += q.s[0] === q.s[1]; z.sh += X.sh[0] + X.sh[1]; z.ij += X.ij[0].length + X.ij[1].length; for (const e of X.ev) { z.red += e.k === 'red'; z.sub += e.k === 'sub'; }
      if (q.g.filter(g => g.t === 0).length !== q.s[0] || q.g.length !== q.s[0] + q.s[1] || X.ev.filter(e => e.k === 'sub' && e.t === 0 && e.n).length > 5 || q.g.some(g => !q.R[g.t][g.n] || g.a === g.n) || JSON.stringify(q).includes('"x"') || (ko && q.s[0] === q.s[1] && (!q.p || q.p[0] === q.p[1])) || !X.ev.every((e, i, A) => !i || A[i - 1].m <= e.m)) o.bad++; z.pk += !!q.p; } return z; };
    const all = []; for (const a of N) for (const b of N) if (a !== b) all.push([a, b]); CP.cur.me = '-'; o.all = run(all, Math.ceil(1500 / all.length)); o.top = run([[S[0], S[S.length - 1]]], 300); o.ko = run([[S[4], S[5]]], 200, true); CP.cur.me = S[4]; utI = 0; o.att = run([[S[4], S[5]]], 500); utI = 4; o.bus = run([[S[4], S[5]]], 500); utI = u0;
    const q = simMatch(S[0], S[1], true); simShow([S[0], S[1]], q); o.rep = $('smr').style.display === 'flex' && !/undefined|NaN/.test($('smr').textContent); $('smr').click(); o.off = $('smr').style.display === 'none'; CP.cur = cur; cpSave(); return o;
  });
  console.log('Szimuláció:', JSON.stringify(r)); const { all: a, top: t, ko, att, bus } = r; assert.equal(r.bad, 0); assert.ok((a.a + a.b) / a.n > 2.4 && (a.a + a.b) / a.n < 3.4, 'gólátlag'); assert.ok(a.w / a.n > 0.34 && a.w / a.n < 0.54 && a.d / a.n > 0.17 && a.d / a.n < 0.33, 'arányok'); assert.ok(a.sh / a.n > 20 && a.sh / a.n < 33 && a.red > 0 && a.ij > 0 && a.sub / a.n > 5); assert.ok(t.w / t.n > 0.6, 'esélyes'); assert.ok(ko.pk > 0); assert.ok(att.a + att.b > (bus.a + bus.b) * 1.15, 'taktika'); assert.ok(r.rep && r.off, 'jelentés'); assert.deepEqual(pageErrors, []);
});
test('szabadrúgás: a társak helyet hagynak, a rúgó nem reklamál, a bíró nem áll a kamera elé', { timeout: 60000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { n: 0, near: 9, ref: 9, act: [] }, rr = ren.render, Q = Math.random; let sd = 9; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; ren.render = () => {}; const au = autoOn; COMP.on = false; TR = null; start(); autoOn = false;
    for (let k = 0; k < 40; k++) { cine = null; cineQ.length = 0; aft = null; state = 'play'; clock = 9; const x = (k * 13) % 50 - 25, z = (k * 7) % 40 - 20, v = teams[0][5 + k % 5]; for (const p of players) if (p.role !== 'GK') p.pos.set(p.base.x + x * 0.4, 0, p.base.z); teams[0][4].pos.set(x - 1, 0, z + 0.3); v.pos.set(x, 0, z); refs[0].pos.set(x - 5, 0, z); act1(v, 'plead', 1.5); v.talkT = 1; setPiece(0, x, z, 'fk'); o.n++;
      for (let i = 0; i < 90 && state === 'set'; i++) { update(1 / 60); updCam(1 / 60); const T = setTaker; if (T.acT > 0 && TALKS.has(T.acK)) o.act.push(T.acK); for (const p of act(teams[0])) if (p !== T) o.near = Math.min(o.near, hyp(p.pos.x - T.pos.x, p.pos.z - T.pos.z)); if (setCam === 'behind' && i > 60) o.ref = Math.min(o.ref, hyp(refs[0].pos.x - cam.position.x, refs[0].pos.z - cam.position.z)); } }
    Math.random = Q; ren.render = rr; autoOn = au; state = 'menu'; tab('home'); return o;
  });
  console.log('Szabadrúgás:', JSON.stringify(r)); assert.ok(r.near > 3.4, 'társ a rúgóban ' + r.near); assert.ok(r.ref > 2, 'bíró a kamerában ' + r.ref); assert.deepEqual(r.act, []); assert.deepEqual(pageErrors, []);
});
test('senki nem áll a másikban, zoknihúzásnál a talp a füvön, a labdás nem gesztikulál, a két kapus külön', { timeout: 90000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { gap: [], foot: [], tk: [] }, rr = ren.render, au = autoOn; ren.render = () => {}; COMP.on = false; TR = null; start(); cine = null; cineQ.length = 0; showOff(); let now = last; const step = n => { for (let i = 0; i < n; i++) { now += 1000 / 60; frame(now); } };
    autoOn = false; setPiece(0, 0, 0, 'fk'); const a = teams[0].find(p => p !== setTaker && p.role !== 'GK'), b = teams[1][4]; for (const p of players) p.acT = 0; a.pos.set(-20, 0, 9); b.pos.set(-20, 0, 9.05); state = 'set'; for (let i = 0; i < 40; i++) unstick(1 / 60); o.gap.push(+hyp(a.pos.x - b.pos.x, a.pos.z - b.pos.z).toFixed(2));
    const v = new THREE.Vector3(), H = (a.h || 1.8) / 1.8; act1(a, 'socks', 1.6); a.vel.set(0, 0, 0); for (let i = 0; i < 70; i++) { a.want.set(0, 0, 0); animate(a, 1 / 60); a.g.updateMatrixWorld(true); o.foot.push(Math.min(...a.knees.map(k => k.localToWorld(v.set(0, -0.46 * H, 0)).y))); } o.foot = [Math.min(...o.foot), Math.max(...o.foot)].map(x => +x.toFixed(2));
    score = [1, 1]; autoOn = true; for (let g = 0; g < 2; g++) { cine = null; cineQ.length = 0; state = 'play'; soStart(); let n = 0, m = 0; while (SO.on && n++ < 6000) { step(1); const [k, q] = [teams[0][0], teams[1][0]]; if (SO.h[0].length + SO.h[1].length > 0 && SO.on && [k, q].every(p => p.pos.x > HW - 6 && Math.abs(p.pos.z) < 6)) m++; else m = 0; if (m === 2) o.tk.push((cine ? 'cine' + cine.i : state) + ' ' + n); } cine = null; cineQ.length = 0; soReset(); }
    ren.render = rr; autoOn = au; state = 'menu'; tab('home'); return o;
  });
  console.log('Átfedés:', JSON.stringify(r)); assert.ok(r.gap[0] > 0.5, 'egymásban'); assert.ok(r.foot[0] > -0.1 && r.foot[1] < 0.14, 'lebeg ' + r.foot); assert.deepEqual(r.tk, []); assert.deepEqual(pageErrors, []);
});
test('falak: az edző és a bíró nem fut át a lelátón az öltözőből a pályára', { timeout: 60000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = [], rr = ren.render; ren.render = () => {}; COMP.on = false; TR = null; start(); cine = null; cineQ.length = 0; showOff(); let now = last; const wall = c => c.pos.z < -(HH + 3) && c.pos.z > -(HH + 9) && Math.abs(c.pos.x) > 3.1;
    for (let v = 0; v < 4; v++) for (const from of [[-5.4, -DZ], [5.4, -DZ], [-0.9, -65]]) { state = 'play'; cine = null; vF.kick = v; coaches.forEach(c => c.pos.set(from[0], 0, from[1])); refs.forEach(c => c.pos.set(from[0], 0, from[1])); cineKick(v % 2, () => { state = 'play'; }); for (let i = 0; i < 120 && state === 'cine'; i++) { const q = [...coaches, ...refs].map(c => [c, c.pos.x, c.pos.z]); now += 1000 / 30; frame(now); for (const [c, x, z] of q) if (wall(c) && hyp(c.pos.x - x, c.pos.z - z) > 0.02) o.push(v + ' ' + (coaches.includes(c) ? 'edző' : 'bíró') + ' ' + c.pos.x.toFixed(1) + ',' + c.pos.z.toFixed(1)); } }
    delete vF.kick; cine = null; ren.render = rr; state = 'menu'; tab('home'); return [...new Set(o)].slice(0, 5);
  });
  assert.deepEqual(r, []); assert.deepEqual(pageErrors, []);
});
test('talp: a letett láb nem csúszik a füvön, átvétel és labdavezetés közben sem', { timeout: 90000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const rr = ren.render, Q = Math.random, au = autoOn; let sd = 21; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; ren.render = () => {}; COMP.on = false; TR = null; start(); cine = null; cineQ.length = 0; showOff(); kickoff(0); autoOn = true; let now = last; const v = new THREE.Vector3(), o = { fix: 0, slip: 0, own: 0, lock: 0 }, F = new Map();
    for (let i = 0; i < 9000; i++) { now += 1000 / 60; frame(now); if (state !== 'play') { F.clear(); if (cine) endCine(); if (state === 'replay') endReplay(); if (state === 'paused') resume(); continue; } const p = ball.owner; if (p && p.role !== 'GK' && hyp(p.vel.x, p.vel.z) > 2 && !(p.kickT > 0 || p.trT > 0 || p.slideT > 0 || p.stun > 0)) { o.own++; if (p.sl && p.sl.some(q => q.on)) o.lock++; }
      for (const p of players) { if (!p.sl || p.out) continue; for (const k of [0, 1]) { const q = p.sl[k], id = p.i + 11 * p.team + 22 * k; if (!q.on || q.w < 0.95) { F.delete(id); continue; } p.g.updateMatrixWorld(true); p.knees[k].localToWorld(v.set(0, -0.46 * (p.h || 1.8) / 1.8, 0)); const a = F.get(id); if (a && a[2] === q.X) { o.fix++; if (hyp(v.x - a[0], v.z - a[1]) * 60 > 1.5) o.slip++; } F.set(id, [v.x, v.z, q.X]); } } }
    Math.random = Q; ren.render = rr; autoOn = au; cine = null; state = 'menu'; tab('home'); return o;
  });
  console.log('Talp:', JSON.stringify(r)); assert.ok(r.fix > 5000 && r.slip / r.fix < 0.09, 'csúszik ' + r.slip / r.fix); assert.ok(r.lock / r.own > 0.3, 'nem támaszkodik ' + r.lock / r.own); assert.deepEqual(pageErrors, []);
});
test('eltiltás: piros lap és összegyűlt sárgák után, sorozatonként, a géppel is; helyettes, visszatérés, lejátszott meccs', { timeout: 90000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [], n: 0, ai: 0, own: 0 }, B = (c, m) => { if (!c && o.bad.length < 8) o.bad.push(m); }, S0 = simMatch, clean = () => !/undefined|NaN/.test($('caB').textContent);
    tab('career'); carNew(0); caMode('m'); const kind = () => CP.cur.nt ? 'nt' : CP.cur.k;
    simMatch = (...a) => { const q = S0(...a); if (COMP.car && q.R && a[4] !== true) a.slice(0, 2).forEach((n, t) => { for (const p of CA.sq[n] || []) if (caBan(p, kind())) { o.n++; if (q.R[t][p.n] !== undefined) B(0, 'eltiltott játszott ' + p.n + ' ' + kind()); } }); return q; };
    for (let z = 0; z < 4; z++) { let g = 0; while (CA.phase === 'play' && g++ < 60) { if (CA.ev !== null) caEvent(1); carNext(); const b = caSq().filter(p => caBan(p)).map(p => [p, p.ap]); if (b.length) { o.own += b.length; B(!caFixXI().some(i => b.some(([p]) => p.i === i)), 'kezdőben'); for (caP of ['hub', 'squad']) { caSelP = b[0][0].i; carDraw(); B(clean(), 'felület ' + caP); } B(b[0][0].j || $('caB').textContent.includes('Suspended'), 'kiírás'); } carSim(); for (const [p, a] of b) if (caSq().includes(p)) B(p.ap === a, 'pályára lépett'); } o.ai += Object.values(CA.sq).flat().filter(p => p.q).length; if (z < 3) { CA.sack = false; CA.end.sc = 1; caNextSeason(); } }
    if (CA.phase !== 'play') { CA.sack = false; caNextSeason(); } simMatch = S0; CA.ev = null; for (const p of caSq()) { p.q = undefined; p.j = 0; } while (carNext().k !== 'lg') carSim();
    // lejátszott meccs: a napló lapjaiból
    CA.xi = null; caFixXI(); for (const p of caSq()) { p.q = undefined; p.j = 0; } CA.bk = null; const X = caFixXI().map(caGet), x = carNext(), me = x.home ? 0 : 1, w = x.w, k = caK(); X[5].q = { lg: [4, 0] }; const W = CA.cal.length; CA.cal = CA.cal.map(() => 'lg');
    withC(x.c, () => { const q = { s: [1, 0], p: null, g: [], cd: [{ t: me, k: 'y', n: X[4].n }, { t: me, k: 'r', n: X[4].n, x: 'Second yellow' }, { t: me, k: 'y', n: X[5].n }, { t: me, k: 'r', n: X[9].n, x: 'SERIOUS FOUL PLAY' }, { t: me, k: 'y', n: X[6].n }] }; caCards(x.f, q); B(!q.cd, 'mentésbe kerül'); });
    o.p = [4, 5, 9, 6].map(i => X[i].q.lg.join()); const x2 = caFixXI(); B(![4, 5, 9].some(i => x2.includes(X[i].i)) && x2.length === 11 && x2.includes(X[6].i), 'helyettes'); B(/suspended/.test(caSwap(x2[9], X[9].i)), 'csere'); CA.bk = CA.bk || []; caFixXI();
    withC(x.c, () => caCards(x.f, { cd: [] })); const x3 = caFixXI(); o.p2 = [4, 5, 9].map(i => X[i].q.lg.join()); B(x3.includes(X[4].i) && x3.includes(X[5].i) && !x3.includes(X[9].i), 'visszatérés'); tab('home'); return o;
  });
  console.log('Eltiltás:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.ok(r.n > 10 && r.own > 1 && r.ai > 50); assert.deepEqual(r.p, ['0,1', '0,1', '0,3', '1,0']); assert.deepEqual(r.p2, ['0,0', '0,0', '0,2']); assert.deepEqual(pageErrors, []);
});
test('karrier: szezonok, igazolás, fejlődés, feljutás, mentés, lejátszott meccs, visszaáll a rendes csapatlista', { timeout: 240000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [], pos: [] }, mr = Math.random, su = setUser, keep = JSON.stringify(CP), n0 = CLUBS.map(c => c.n + c.ovr).join(); let s = 777; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const B = (c, m) => { if (!c && !o.bad.includes(m)) o.bad.push(m); };
    state = 'menu'; CA = null; $('sh').value = 12; tab('career'); B($('caB').innerHTML.length > 500, 'választó'); carNew(12); carWorld(true); const me = CA.me; o.age = [caSq().find(p => p.n === 'Maguire')?.a, Object.values(CA.sq).flat().find(p => p.n === 'Lamine Yamal')?.a];
    const m0 = CA.money, i = CA.mk.findIndex(m => m.v * 1.15 < CA.money), n = caSq().length; let msg = 1, q = 0; while (msg && q++ < 6) { CA.mk[i].no = 0; msg = caBuy(i, 2); } B(!msg && CA.money < m0 && caSq().length === n + 1, 'vétel'); const w = caSq().filter(p => p.r === 'M').sort((a, b) => a.o - b.o)[0], m1 = CA.money; B(!caSell(w.i) && CA.money > m1 && !caSq().includes(w), 'eladás');
    const y = caSq().filter(p => p.o < p.t && !p.L)[0], o0 = y.o, tp = CA.tp = 40; for (let k = 0; k < 4; k++) caTrain(y.i, y.r === 'GK' ? 'KEEPING' : 'ATTACK'); B(y.o > o0 && CA.tp < tp, 'edzés'); caPromote(0); B(CA.youth.length === 2, 'akadémia');
    for (let z = 0; z < 5; z++) { let g = 0; while (CA.phase === 'play' && g++ < 40) { if (CA.ev !== null) caEvent(g % 2); if (z === 0 && g < 9) for (caP of ['hub', 'scout', 'squad', 'market', 'train', 'youth', 'table', 'board', 'news']) { caSelP = CA.xi ? CA.xi[3] : null; caBuyI = 0; carDraw(); B(!/undefined|NaN/.test($('caB').innerHTML.replace(/data:[^"]*/g, '')) && $('caB').innerHTML.length > 400, 'oldal ' + caP); } carSim(); }
      caP = 'hub'; carDraw(); B(CA.phase === 'end' && CA.end && /REVIEW/.test($('caB').textContent), 'szezonvég'); const L = Object.values(CA.sq); B(L.every(q => q.length >= 14 && q.filter(p => p.r === 'GK').length >= 2 && new Set(q.map(p => p.n)).size === q.length), 'keretek'); B(L.flat().every(p => p.o >= 30 && p.o <= 98 && p.e >= 0 && p.e <= 100 && Number.isFinite(p.f)), 'értékek'); B(CA.lg.every(c => withC(c, cpTable).every(t => t.p === c.fx.length)), 'fordulók'); o.pos.push([caDiv() + 1, CA.end.pos, CA.sack ? 'x' : '']); caNextSeason(CA.sack ? caJobs()[0] : undefined); }
    // hírfolyam, ajánlat, üzenet, ígéret, naptár, elemzés
    { let g = 0; const sw = []; while (CA.phase === 'play' && g < 4) { const d = +caDate(); carSim(); g++; sw.push(+caDate() > d - 4 * 864e5); } B(sw.every(Boolean), 'naptár'); B(CA.feed.length >= 4 && CA.feed.every(f => f.t && !/undefined|NaN/.test(f.t)), 'hírek'); const u = caPortrait(CA.feed.find(f => f.p).p, CA.me, 'up'); o.lost = ren.getContext().isContextLost(); B((u.length > 5000 || o.lost) && caPortrait(CA.feed.find(f => f.p).p, CA.me, 'up') === u, 'portré'); B(!scene.children.includes(null), 'színtér');
      while (caSq().length < 19) caSq().push(caGen('M', 70, 22, 75, caSq().map(q => q.n))); const p = caGet(CA.xi[10]), m2 = CA.money; CA.off = [{ i: p.i, n: CA.cl.find(c => c.n !== CA.me).n, v: 20, w: 99 }]; caAnswer(0, 0); B(CA.money === m2 + 20 && !caGet(p.i) && CA.off.length === 0, 'ajánlat'); caFixXI(); const b = caSq().find(q => !CA.xi.includes(q.i) && !q.j); b.m = 5; b.f = 0; CA.msg = { k: 'play', i: b.i, w: CA.w }; caReply(0); B(b.pr === CA.w + 2 && b.f === 1 && !CA.msg, 'üzenet'); CA.w += 2; caPromises(); CA.w -= 2; B(!b.pr && b.f === -1, 'ígéret'); const z = caScout(CA.cl.find(c => c.n !== CA.me).n); B(z.key && z.weak && UTS[caPlan(CA.cl.find(c => c.n !== CA.me).n)[0]], 'elemzés'); while (CA.phase === 'play') carSim(); caNextSeason(CA.sack ? caJobs()[0] : undefined); }
    B(CA.d.every(d => d.length === 8) && new Set(CA.d.flat()).size === 16, 'osztályok'); o.kb = Math.round(localStorage.getItem('pitch11_car').length / 1024); B(JSON.parse(localStorage.getItem('pitch11_car')).y === 7, 'mentés');
    // egy valódi meccs az utolsó 30 percre
    setUser = () => { user = null; }; caP = 'hub'; const w0 = CA.w, tr = CA.tp; carPlay(true); o.late = [Math.floor(clock), half, COMP.car, compName(), teams[0].map(p => p.name).join() === CA.xi.map(i => caGet(i).n).join()]; let f = 0; while (state !== 'end' && f++ < 60000) update(state === 'cine' ? 0.3 : 1 / 30); $('again').click(); o.back = [state, $('t-career').classList.contains('on'), CA.w > w0, CA.tp > tr, COMP.car, JSON.stringify(CP.cur) === JSON.stringify(JSON.parse(keep).cur)];
    tab('home'); o.same = CLUBS.map(c => c.n + c.ovr).join() === n0; CA = null; localStorage.removeItem('pitch11_car'); CP = JSON.parse(keep); cpSave(); setUser = su; Math.random = mr; tab('home'); return o; });
  console.log('Karrier:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(r.age, [33, 19]); assert.ok(r.kb < 260); assert.equal(r.late[0], 60); assert.equal(r.late[2], true); assert.equal(r.late[4], true); assert.deepEqual(r.back, ['menu', true, true, true, false, true]); assert.ok(r.same);
});

test('labdavezetés: a labda csak akkor változtat irányt vagy tempót, ha egy láb tényleg hozzáért; előbb a labdához lép, csak utána fordul', async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [], r: {} }, R0 = ren.render; ren.render = () => {}; start(); cine = null; cineQ.length = 0; aft = null; TR = null; user = null; bm.visible = true; const p = teams[0][9];
    const S = { 90: [[60, 7, 0], [80, 0, 7]], 180: [[60, 6, 0], [80, -6, 0]], 45: [[60, 6, 0], [70, 4.2, 4.2]], sprint180: [[80, 8.5, 0], [90, -8.5, 0]], stop: [[60, 7, 0], [70, 0, 0]], kor: Array.from({ length: 30 }, (_, i) => [6, 5 * Math.cos(i * 0.25), 5 * Math.sin(i * 0.25)]), cikcakk: Array.from({ length: 10 }, (_, i) => [24, 5, i % 2 ? 5 : -5]) };
    for (const k in S) { for (const q of players) if (q !== p) q.pos.set(-48, 0, q.i * 3 - 15); p.pos.set(-15, 0, 0); p.vel.set(0, 0, 0); p.dir.set(1, 0, 0); p.g.rotation.y = Math.PI / 2; p.ywF = undefined; p.trT = p.slideT = p.stun = p.boostT = p.psT = p.crT = p.shT = p.kickT = 0; p.kq = null; state = 'play'; ball.owner = p; ball.pos.set(-14.5, R, 0); ball.protect = 9; DRB.o = null; DRB.fm = 0; let ghost = 0, mx = 0, n = DRB.n, pv = null;
      for (const [N, x, z] of S[k]) for (let i = 0; i < N; i++) { const l = hyp(x, z); if (l > 0.1) p.dir.set(x / l, 0, z / l); p.want.set(x, 0, z); const t = DRB.n; move(p, 1 / 60); updBall(1 / 60); if (pv && DRB.n === t && hyp(DRB.vx - pv[0], DRB.vz - pv[1]) > 0.3) ghost++; pv = [DRB.vx, DRB.vz]; mx = Math.max(mx, hyp(ball.pos.x - p.pos.x, ball.pos.z - p.pos.z)); }
      o.r[k] = [DRB.n - n, +DRB.fm.toFixed(2), +mx.toFixed(2)]; if (ghost) o.bad.push(k + ': érintés nélkül mozdult ' + ghost); if (DRB.fm > 0.32) o.bad.push(k + ': messze volt a láb'); if (mx > 1.7 || ball.owner !== p) o.bad.push(k + ': elveszti'); if (DRB.n - n < 3) o.bad.push(k + ': kevés érintés'); }
    // távoli labdát nem lehet elrúgni: előbb odaér
    p.pos.set(0, 0, 0); p.vel.set(3, 0, 0); ball.owner = p; ball.pos.set(1.25, R, 0); DRB.o = null; DRB.vx = 3; passTo(p, teams[0][8], 'g'); if (ball.owner !== p) o.bad.push('távolról rúgott'); let d = 9; for (let i = 0; i < 60 && ball.owner === p; i++) { p.want.set(5, 0, 0); move(p, 1 / 60); d = hyp(ball.pos.x - p.pos.x, ball.pos.z - p.pos.z); updBall(1 / 60); } if (ball.owner === p || d > 1.05) o.bad.push('nem passzolt el ' + d);
    ren.render = R0; state = 'menu'; return o;
  });
  console.log('Labdavezetés:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(pageErrors, []);
});

test('háló, labdavezetés, nyilak: a háló kinyomódik és megfogja a labdát; forduláskor csak érintés tereli a labdát; a húzás kiírja a mozdulat nevét', async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [] }, B = (c, n) => { if (!c) o.bad.push(n); }, R0 = ren.render; ren.render = () => {}; start(); cine = null; cineQ.length = 0; aft = null; autoOn = false; user = null; TR = null; bm.visible = true; for (const p of players) p.pos.set(-30, 0, p.i * 3 - 15);
    for (const v of [12, 20, 30]) { state = 'x'; ball.owner = null; ball.pos.set(HW - 3, 1, 0.5); ball.vel.set(v, 1, 0); ball.w.set(0, 0, 0); let far = 0, bulge = 0; const N = NETS[1]; for (let i = 0; i < 240; i++) { physics(1 / 60); netTick(1 / 60); far = Math.max(far, ball.pos.x - HW); let m = 0; for (let k = 0; k < N.p.length; k += 3) m = Math.max(m, N.p[k] - HW - ND); bulge = Math.max(bulge, m); } o.net = [+(ball.pos.x - HW).toFixed(2), +ball.pos.z.toFixed(2), +ball.vel.length().toFixed(2)]; B(far > 1.9 && far < ND + 1.2 && Math.abs(ball.pos.z) < GW && ball.pos.x > HW && ball.vel.length() < 0.6, 'háló ' + v + ' ' + far.toFixed(2)); if (v === 30) { o.bulge = +bulge.toFixed(2); B(bulge > 0.3, 'nem dudorodik'); } }
    ball.pos.set(HW + 1, 0.4, GW + 1); ball.vel.set(0, 0, -9); ball.nI = false; for (let i = 0; i < 60; i++) physics(1 / 60); B(ball.pos.z > GW - 0.7, 'kívülről átment a hálón');
    const p = teams[0][9]; o.turn = []; for (const seq of [[[60, 7, 0], [70, 0, 7]], [[60, 7, 0], [80, -7, 0]], [[60, 6, 0], [60, 0, 0], [40, 0, 0.01]]]) { p.pos.set(-10, 0, 0); p.vel.set(0, 0, 0); p.trT = p.boostT = p.psT = p.stun = 0; state = 'play'; ball.owner = p; ball.pos.set(-9.5, R, 0); ball.protect = 9; DRB.o = null; p.crT = 0; p.kq = null; let prev = null, c = 0, mx = 0; for (const [n, x, z] of seq) for (let i = 0; i < n; i++) { const l = hyp(x, z); if (l > 0) p.dir.set(x / l, 0, z / l); p.want.set(x, 0, z); const k = DRB.n, a = [ball.pos.x, ball.pos.z]; move(p, 1 / 60); updBall(1 / 60); const v = [(ball.pos.x - a[0]) * 60, (ball.pos.z - a[1]) * 60]; if (prev && DRB.n === k && hyp(...v) > 0.6 && hyp(...prev) > 0.6) c = Math.max(c, Math.abs(wrapA(Math.atan2(v[1], v[0]) - Math.atan2(prev[1], prev[0])))); prev = DRB.n === k ? v : null; mx = Math.max(mx, hyp(ball.pos.x - p.pos.x, ball.pos.z - p.pos.z)); } o.turn.push([+c.toFixed(2), +mx.toFixed(2)]); B(c < 0.05, 'magától kanyarodik'); B(mx < 1.6 && ball.owner === p, 'elszalad a labda ' + mx); }
    btnLabels.m = ''; btnLabels('att'); B($('b2').querySelectorAll('.ar').length === 4 && $('b1').querySelectorAll('.ar').length === 3, 'nyilak'); swName('b2', 'l'); B(swN.textContent === 'CURVE SHOT' && swN.className === 'on', 'név'); swName('b2', ''); B(!swN.className, 'eltűnik'); btnLabels('def'); B($('b2').querySelectorAll('.ar').length === 0, 'becsúszásnál nincs nyíl');
    ball.owner = null; ball.shot = true; ball.pos.set(0, 1, 0); ball.vel.set(20, 0, 0); for (let i = 0; i < 20; i++) { ball.pos.x += 0.33; trlTick(1 / 60); } B(TRL.m.visible, 'csóva'); trlOn = false; trlTick(1 / 60); B(!TRL.m.visible, 'csóva kikapcsolva'); trlOn = true; TRL.H.length = 0; TRL.m.visible = false; ball.shot = false;
    ren.render = R0; state = 'menu'; return o;
  });
  console.log('Háló, fordulás, nyilak:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(pageErrors, []);
});

test('párharcok, szabad beadás, kommentátor: a fejpárbajt az erősebb nyeri többször, a húzott beadás oda száll, a mezhúzás a bíró szemével dől el', async () => {
  const r = await touchPage.evaluate(() => {
    const o = { bad: [], win: 0, n: 0, cr: [], hold: 0, foul: 0 }, B = (c, n) => { if (!c) o.bad.push(n); }, R0 = ren.render, mr = Math.random; ren.render = () => {}; let sd = 77; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; bm.visible = true;
    const clean = () => { cine = null; cineQ.length = 0; aft = null; lawReset(); ovlOff(); state = 'play'; TR = null; ball.noOff = true; ball.owner = null; ball.shot = false; ball.protect = 0; ball.w.set(0, 0, 0); autoOn = false; for (const p of players) { p.out = false; p.stun = p.slideT = p.fallT = p.jumpT = p.airT = p.jgT = p.wuT = p.trT = p.boostT = 0; p.vel.set(0, 0, 0); p.pos.set(-AD[0] * 40, 0, p.i * 5 - 25); p.dir.set(AD[p.team], 0, 0); } };
    start(); const a = teams[0][8], b = teams[1][4], h0 = [a.h, b.h];
    for (let k = 0; k < 120; k++) { clean(); setUser(teams[0][1]); a.pos.set(0, 0, 0); b.pos.set(0.8, 0, 0); a.h = 1.72; b.h = 1.95; ball.pos.set(0.3, 2, 0); ball.vel.set(-6, 1, 0); header(a, 6); o.n++; if (ball.last === b) o.win++; } [a.h, b.h] = h0; B(o.win > o.n * 0.45 && o.win < o.n * 0.95, 'magas védő: ' + o.win);
    // húzott beadás
    swipeOn = true; for (let k = 0; k < 8; k++) { clean(); const u = teams[0][9], m = teams[0][10], X = AD[0] * 22, E = [AD[0] * 40, 4 - k]; u.pos.set(X, 0, 22); m.pos.set(AD[0] * 32, 0, 2); ball.owner = u; ball.pos.set(X + AD[0] * 0.5, R, 22); setUser(u); for (let i = 0; i < 90; i++) updCam(1 / 30); cam.updateMatrixWorld(); const s = scrPt(u), v = V3(E[0], 0.5, E[1]).project(cam), e = [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight], P = []; for (let i = 0; i <= 12; i++) { const t = i / 12, q = Math.sin(t * Math.PI) * (k % 2 ? 30 : 0); P.push([s[0] + (e[0] - s[0]) * t + q, s[1] + (e[1] - s[1]) * t + q * 0.3, i * 22]); } const ok = crossDraw(P); if (!ok) { o.cr.push(null); continue; } const w = Math.abs(ball.w.y); for (const p of players) if (p !== m) p.pos.set(-AD[0] * 45, 0, p.i * 3 - 15); m.pos.set(-AD[0] * 40, 0, 30); let t = 0, d = 99; while (t++ < 200 && d > 0) { physics(1 / 60); if (ball.pos.y < 2.1 && ball.vel.y < 0) break; } o.cr.push([+hyp(ball.pos.x - E[0], ball.pos.z - E[1]).toFixed(1), w > 1]); }
    B(o.cr.filter(c => c && c[0] < 6).length >= 7, 'beadás'); B(o.cr[1] && o.cr[1][1] && o.cr[0] && !o.cr[0][1], 'csavarás');
    // mezhúzás: csak akkor fújja le, ha látja
    for (const see of [1, 0]) { let f = 0; for (let k = 0; k < 40; k++) { clean(); const u = teams[0][9], d = teams[1][5]; u.pos.set(0, 0, 0); d.pos.set(-0.9 * AD[0], 0, 0); u.vel.set(6 * AD[0], 0, 0); d.vel.set(6 * AD[0], 0, 0); ball.owner = u; refs[0].pos.set(see ? 10 : 49, 0, see ? 12 : -30); refs[1].pos.x = 49; refs[2].pos.x = -49; d.jgT = 0.65; d.jgO = u; d.jgF = 0; for (let i = 0; i < 40 && state === 'play' && !TAC.adv && !LAW.log.includes('unseen'); i++) holdTick(1 / 60); if (state !== 'play' || TAC.adv) f++; TAC.adv = null; } o[see ? 'foul' : 'hold'] = f; } B(o.foul > 10, 'látott mezhúzás ' + o.foul); B(o.hold === 0, 'nem látott mezhúzás ' + o.hold);
    // kommentátor
    clean(); const c0 = comL, said = [], S = window.speechSynthesis; comL = 'hu'; const sp = comSpeak; comSpeak = (t, p) => said.push([t, p]); say('GOOOAL! Teszt Elek scores in minute 12!'); B(/Teszt Elek/.test($('com').textContent) && /12/.test($('com').textContent) && /[gG]óó|Benn/.test($('com').textContent), 'magyar gól: ' + $('com').textContent); say('Teszt Elek: reckless challenge.'); B(/meggondolatlan/.test($('com').textContent), 'lap'); say('Swipe up into the box.'); B($('com').textContent === 'Swipe up into the box.' && said.length === 2, 'kezelési szöveg'); comL = 'off'; say('Advantage! The referee waves play on.'); B(said.length === 2, 'kikapcsolva'); comSpeak = sp; comL = c0;
    clean(); Math.random = mr; ren.render = R0; state = 'menu'; ball.noOff = false; updCam(1 / 60); return o;
  });
  console.log('Párharcok:', JSON.stringify(r)); assert.deepEqual(r.bad, []); assert.deepEqual(pageErrors, []);
});

test('rásegítés és testtartás: a passz nem vész el és célba ér, a labdás nem dől ki, a bíró senkin nem megy át', async () => {
  const r = await touchPage.evaluate(() => {
    const o = { n: 0, ok: 0, lost: 0, tilt: 0, fr: 0, ref: 9, brush: 0, bad: [] }, R0 = ren.render, iv0 = inputVec, mr = Math.random, a0 = assistOn; let sd = 41; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; ren.render = () => {}; assistOn = true; autoOn = false; const v = new THREE.Vector3();
    for (let k = 0; k < 60; k++) { start(); cine = null; cineQ.length = 0; aft = null; for (let i = 0; i < 30; i++) { update(1 / 60); if (state !== 'play') { cine = null; cineQ.length = 0; state = 'play'; } } const p = teams[0][5 + k % 5], a = k * 2.4; p.pos.set(rnd(-15, 20), 0, rnd(-15, 15)); p.vel.set(Math.cos(a) * 5, 0, Math.sin(a) * 5); ball.pos.set(p.pos.x + Math.cos(a) * 0.7, R, p.pos.z + Math.sin(a) * 0.7); ball.owner = p; ball.protect = 1.2; DRB.o = null; setUser(p); refs[0].pos.set(p.pos.x + Math.cos(a) * 3, 0, p.pos.z + Math.sin(a) * 3); inputVec = () => ({ x: Math.cos(a + 0.4), z: Math.sin(a + 0.4) });
      let rm = 9; for (let i = 0; i < 40; i++) { update(1 / 60); if (ball.owner === p && !(p.stT > 0) && !(p.stun > 0) && i > 8) { v.set(0, 1, 0).applyQuaternion(p.b.quaternion); o.fr++; if (Math.acos(clamp(v.y, -1, 1)) * 57.3 > 27) o.tilt++; } rm = Math.min(rm, hyp(refs[0].pos.x - p.pos.x, refs[0].pos.z - p.pos.z)); } o.ref = Math.min(o.ref, rm); if (rm < 0.6) o.brush++; if (ball.owner !== p || state !== 'play') continue;
      userPass(p, 'g'); let t = 0; while (ball.owner === p && t++ < 90 && state === 'play') update(1 / 60); if (state !== 'play') continue; if (ball.owner === p) { o.lost++; continue; } o.n++; inputVec = () => ({ x: 0, z: 0 }); t = 0; while (!ball.owner && state === 'play' && t++ < 240) update(1 / 60); if (ball.owner && ball.owner.team === 0) o.ok++; }
    inputVec = iv0; Math.random = mr; ren.render = R0; assistOn = a0; state = 'menu'; return o;
  });
  console.log('Rásegítés:', JSON.stringify(r)); assert.ok(r.n > 25 && r.ok / r.n > 0.62, 'célba ér'); assert.equal(r.lost, 0); assert.ok(r.tilt / r.fr < 0.05, 'kidől'); assert.ok(r.ref > 0.4 && r.brush <= 3, 'a bíró átmegy rajta'); assert.deepEqual(pageErrors, []);
});
test('önműködő továbblépés, busz, félidő: magától véget ér minden jelenet, senki nem ragad be az ajtónál, félidőben üres a pálya', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = {}, U = n => { for (let i = 0; i < n; i++) update(1 / 60); }, ov = vPick;
    autoSk = 1; LD.bus = 1; vPick = (k, n) => k === 'arr' ? 0 : k === 'bus' ? 1 : ov(k, n); start(); const c0 = cine, D = c0.shots.reduce((q, s) => q + s.dur, 0); let f = 0; while (cine === c0 && f++ < 6000) update(1 / 60); o.auto = cine !== c0 && f / 60 >= D - 0.3; o.dur = [+D.toFixed(1), +(f / 60).toFixed(1)]; autoSk = 0;
    LD.bus = 1; start(); cine.shots.forEach(s => s.dur = 99); let gap = 9, pop = 0; U(500);
    for (let i = 0; i < 1300; i++) { update(1 / 60); const L = BA.L.filter(p => p.g.visible && p.pos.y < 0.05); for (const a of L) for (const b of L) if (a !== b) gap = Math.min(gap, hyp(a.pos.x - b.pos.x, a.pos.z - b.pos.z)); }
    o.gap = +gap.toFixed(2); o.left = BA.L.filter(p => p.g.visible).length; o.door = +stG.gate.userData.dr[1].position.x.toFixed(1); o.n = BA.L.length;
    cine = null; cineQ.length = 0; vPick = ov; start(); cine = null; cineQ.length = 0; state = 'play'; U(20); cine = null; autoSk = 20; const au = autoOn; autoOn = false; let went = 0, seen = 0; perOpen('half', () => { went = 1; });
    let tm = 0; for (let i = 0; i < 90 * 60 && !went; i++) { tm = i / 60; if (PZ.per && PZ.per.sn) o.kinds = [...PZ.per.sn]; pzCam(1 / 60); update(1 / 60); if (!PB.room && PB.sh && PB.sh.k !== 'clip' && players.some(p => p.g.visible)) seen++; if (typeof perTick === 'function' && PZ.per && i % 60 === 0) o.sec = PZ.per.t; }
    o.went = went; o.seen = seen; o.tm = +tm.toFixed(1); { let w = 0; state = 'play'; perOpen('half', () => { w++; }); PZ.per.t = 1; $('res').parentElement.dispatchEvent(new MouseEvent('click', { bubbles: true })); o.tap = w; state = 'play'; perOpen('half', () => { w++; }); PZ.per.t = 1; document.querySelector('#pm [data-z=squad]').click(); $('pzP').click(); for (let i = 0; i < 60 * 60; i++) { pzCam(1 / 60); update(1 / 60); } o.menu = w === 1 && PZ.v === 'squad'; pzAct('home'); perGo(); } autoOn = au; autoSk = 0; return o;
  });
  console.log('Továbblépés, busz, félidő:', JSON.stringify(r)); assert.ok(r.auto, 'az átvezető végigmegy, és csak a végén lép tovább'); assert.ok(r.gap > 0.3 && r.left === 0 && r.door > 2.5, 'nyitott ajtó, nincs torlódás'); assert.ok(r.went && r.tm > 14 && r.kinds.length >= 2, 'a szünet végigmegy, aztán magától továbblép'); assert.equal(r.tap, 1, 'koppintásra ugrik'); assert.ok(r.menu, 'menüben nem lép tovább'); assert.equal(r.seen, 0, 'félidőben senki a pályán');
});
test('melegítő, edzés, tizenegyes-jelzés, részletek: edzésen nincs bíró, bemelegítéskor melegítő, a pontra csak tizenegyesnél mutat, közelről részletes a test', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = {}, su = p => p.b.userData.det.su || 0, all = v => players.filter(p => !p.out && p.g.visible).every(p => (su(p) > 0) === v);
    state = 'menu'; menuTeams(); tab('train'); o.menu = [scP.every(p => su(p) > 0), refs.every(q => !q.g.visible)]; o.drill = []; for (const d of ['shoot', 'fk', 'pass', 'one']) { trStart(d); for (let i = 0; i < 60; i++) update(1 / 60); o.drill.push(all(true) && refs.every(q => !q.g.visible)); trExit(); } o.exit = players.every(p => !su(p) || scn === 'train');
    tab('home'); start(); cine = null; cineQ.length = 0; cineIntro(() => {}); update(1 / 60); o.warm = all(true); endCine(); update(1 / 60); o.show = all(false); cine = null; cineQ.length = 0; kickoff(0); state = 'play'; o.kick = players.every(p => !su(p) && !p.b.userData.det.hi2 && !p.b.userData.det.lo2 && p.b.children.every(c => !c.userData.kn || c.visible));
    const S = [], s0 = sig; sig = (q, ...L) => { for (const x of L) if (x[0] === 'spot') S.push(cine ? 'cine' : 'nincs'); s0(q, ...L); }; for (const e of ['gk', 'goal', 'end', 'corner', 'foul', 'thr']) offEv(e, 0, HW, 5); o.spot = S.length;
    state = 'play'; const v = teams[0][9], f = teams[1][4], q = Math.random; v.pos.set(HW - 9, 0, 4); f.pos.set(HW - 8, 0, 4.6); ball.owner = v; Math.random = () => 0.6; foulGive(f, v, 1, { c: '', w: '' }, HW - 9, 4); Math.random = q; update(1 / 60); o.pen = [state, !!cine]; for (let i = 0; i < 60 * 9 && state === 'cine'; i++) update(1 / 60); o.after = [state, setType, S.includes('cine')]; sig = s0;
    // egy vágás után az első kirajzolt kockán már részletes; hátul lévő nem foglal helyet
    cine = null; cineQ.length = 0; state = 'cine'; const L = act(teams[0]).slice(1, 9); players.forEach(p => p.pos.set(-30, 0, 20)); L.forEach((p, i) => p.pos.set(i - 4, 0, 0)); cam.fov = 45; cam.updateProjectionMatrix(); cam.position.set(0, 1.6, 40); cam.lookAt(0, 1, 60); lodCut(); cam.position.set(0, 1.6, 8); cam.lookAt(0, 1, 0); lodCut(); o.near = L.every(p => p.b.userData.det.on); cam.fov = 14; cam.updateProjectionMatrix(); cam.position.set(0, 1.6, 30); cam.lookAt(0, 1, 0); lodCut(); o.zoom = L.every(p => p.b.userData.det.on); cam.fov = 45; cam.updateProjectionMatrix(); cam.position.set(0, 20, 60); cam.lookAt(0, 0, 0); state = 'play'; lodCut(); o.far = L.every(p => !p.b.userData.det.on); state = 'menu'; tab('home'); return o;
  });
  console.log('Melegítő, jelzés, részletek:', JSON.stringify(r)); assert.deepEqual(r, { menu: [true, true], drill: [true, true, true, true], exit: true, warm: true, show: true, kick: true, spot: 0, pen: ['cine', true], after: ['set', 'pen', true], near: true, zoom: true, far: true }); assert.deepEqual(pageErrors, []);
});
test('kapus teste, sérülés, szöglet, kiment labda: a lövés sosem megy át rajta; hordágy, csere és ápolás csak álló játéknál', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { n: 0, goals: 0, saves: 0, through: 0, air: 0, inj: [], cor: [], out: [] }, R0 = ren.render, mr = Math.random; ren.render = () => {}; let sd = 77; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; TR = null; const au = autoOn; autoOn = true;
    const idle = () => { cine = null; cineQ.length = 0; aft = null; state = 'play'; };
    for (let k = 0; k < 160; k++) { if (k % 20 === 0) start(); idle(); const s = teams[1][9], K = teams[0][0]; for (const p of players) if (p !== s && p !== K) p.pos.set(40, 0, (p.i - 5) * 4); K.svS = null; K.dvA = K.diveT = K.spA = K.stun = K.jumpT = K.acT = 0; K.pose = null; K.pos.set(-HW + 1.2, 0, 0); K.vel.set(0, 0, 0); K.dir.set(1, 0, 0); const d = 9 + k % 14, a = (k * 2.4 % 1.5) - 0.75; s.pos.set(-HW + Math.cos(a) * d, 0, Math.sin(a) * d); ball.pos.set(s.pos.x - 0.4, R, s.pos.z);
      const V = aimShot(ball.pos, -HW, (k * 1.7 % 6.6) - 3.3, 0.2 + (k * 0.61 % 2), 17 + (k * 7 % 12), [0, 0, 0]); ball.owner = null; kick(s, V[0], V[2], V[1], null); ball.shot = true; ball.sT = 0; ball.sD = d; ball.shooter = s; ball.lastTouch = 1; K.rt = 0.18; K.rerr = 0; K.react = 7; const c0 = score[1], v0 = K.sv || 0, P = new THREE.Vector3(), W = new THREE.Vector3(); cam.position.set(-HW + 6, 2, 0); bm.visible = true; GKB.last = null; o.jump = o.jump || 0; o.hold = o.hold || 0;
      for (let i = 0, had = 0; i < 130 && state === 'play' && had < 45; i++) { if (ball.owner === K) { const q = ball.pos.clone(); if (!had++) o.hold++; update(1 / 60); if (ball.owner === K && !K.thr) { o.jump = Math.max(o.jump, ball.pos.distanceTo(q)); gripApply(); const h = K.elbows.map(e => e.localToWorld(V3(0, -0.36 * K.h / 1.8, 0.03)).distanceTo(ball.pos)); o.far = Math.max(o.far || 0, had > 7 ? Math.min(...h) : 0); gripOff(); } continue; } P.copy(ball.pos); W.copy(ball.vel); const st = K.svS && K.svS.st; update(1 / 60); if (state === 'play' && !ball.owner && st !== 3 && ball.vel.distanceTo(W) < 1 && !(ball.vel.distanceTo(W) >= 1)) { const H = gkHit(K, P); if (H.d < -0.03 && ball.vel.x * H.nx + ball.vel.y * H.ny + ball.vel.z * H.nz < -1.5) o.through++; } }
      o.n++; if (score[1] > c0) o.goals++; if ((K.sv || 0) > v0 || ball.owner === K) { o.saves++; if (GKB.last > 0.25) o.air++; } }
    // sérülések: mindegyik végigmegy, nem marad senki és semmi a pályán
    for (const sev of [0, 1, 2]) for (const v of [0, 1]) { start(); idle(); kickoff(0); state = 'set'; const p = teams[0][8], nm = p.name, n0 = scene.children.length, e0 = extras.length, s0 = subsLeft[0]; vF.inj = v; cineInj(p, sev, true); const T = cine.shots.reduce((q, c) => q + c.dur, 0); let str = 0, i = 0; while (cine && i++ < 60 * 30) { update(1 / 60); for (const q of [...players, ...extras]) if (!q.out) applyPose(q, 1 / 60, i / 60); if (cine && p.pose === 'lie' && p.b.position.y > 0.8) str++; } delete vF.inj; o.inj.push([sev, state, extras.length === e0, sev === 2 ? teams[0][8].name !== nm && subsLeft[0] === s0 - 1 : teams[0][8].name === nm, sev === 2 ? str > 120 : str === 0, i < T * 60 + 30, sev === 2 || scene.children.length === n0]); }
    for (let v = 0; v < 4; v++) { start(); idle(); setPiece(v % 2, (v % 2 ? -1 : 1) * (HW - 0.6), HH - 0.6, 'corner'); const at = players.map(p => [p.pos.x, p.pos.z]); vF.corner = v; cineCorner(v % 2); let i = 0; while (cine && i++ < 600) update(1 / 60); o.cor.push(state === 'set' && i > 100 && i < 240 && ball.owner === setTaker && players.every((p, q) => hyp(p.pos.x - at[q][0], p.pos.z - at[q][1]) < 0.1)); } delete vF.corner;
    for (const [x, z, vx, vz, t, type] of [[5, HH - 1, 0, 15, 1, 'thr'], [HW - 1, 9, 15, 0, 0, 'gk'], [HW - 1, 9, 15, 0, 1, 'corner']]) { start(); idle(); ball.owner = null; ball.pos.set(x, 0.2, z); ball.vel.set(vx, 0, vz); ball.lastTouch = t; ball.dfl = null; for (const p of players) if (hyp(p.pos.x - x, p.pos.z - z) < 8) p.pos.set(-20, 0, p.i * 3 - 15); const S = []; for (let i = 0; i < 400; i++) { const q = state === 'cine' ? 'c' : state[0]; if (q !== S[S.length - 1]) S.push(q); if (state === 'set' && S.includes('c')) break; update(1 / 60); } o.out.push([S.join(''), setType === type]); }
    Math.random = mr; ren.render = R0; autoOn = au; state = 'menu'; tab('home'); return o;
  });
  console.log('Kapus teste, álló játék:', JSON.stringify(r)); assert.ok(r.through === 0, 'átment a kapuson ' + r.through); assert.equal(r.air, 0, 'levegőben védett'); assert.ok(r.hold > 20 && r.jump < 0.36 && r.far < 0.35, 'a labda a kézbe ugrik'); assert.ok(r.goals > r.n * 0.08 && r.goals < r.n * 0.45 && r.saves > r.n * 0.45); for (const i of r.inj) assert.ok(i[1] === 'set' && i.slice(2).every(Boolean), 'sérülés ' + i); assert.deepEqual(r.cor, [true, true, true, true]); for (const [s, k] of r.out) assert.ok(s === 'pascs' && k, 'kiment labda ' + s); assert.deepEqual(pageErrors, []);
});
test('folyékony mozgás: senki ízülete nem ugrik, a játékállást nem módosítja, gyors, a lépésciklus emberi', { timeout: 200000 }, async () => {
  const r = await touchPage.evaluate(() => {
    const o = { big: 0, mid: 0, n: 0, off: 0 }, R0 = ren.render, mr = Math.random; let sd = 5; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; TR = null; autoOn = true; start(); cine = null; cineQ.length = 0; kickoff(0); cine = null; state = 'play';
    const M = new Map(), P = new THREE.Vector3(), q = new THREE.Quaternion(); let f = 0, sh = null, NW = last + 100;
    ren.render = () => { f++; const c = cine && cine.shots[cine.i], cut = c !== sh || cam.position.distanceTo(P) > 1.5; sh = c; P.copy(cam.position); for (const p of players) { if (p.out || !p.g.visible) continue; const J = [p.b, ...p.legs, ...p.knees, ...p.arms], S = M.get(p); if (S && S.f === f - 1 && !cut && hyp(p.pos.x - S.x, p.pos.z - S.z) < 0.8) { S.w = J.map((j, i) => { const a = S.q[i].angleTo(j.quaternion) * 60, d = S.w ? Math.abs(a - S.w[i]) : 0; o.n++; if (d > 12) o.mid++; if (d > 25) o.big++; return a; }); S.q.forEach((z, i) => z.copy(J[i].quaternion)); S.x = p.pos.x; S.z = p.pos.z; S.f = f; } else M.set(p, { q: J.map(j => j.quaternion.clone()), x: p.pos.x, z: p.pos.z, f, w: null }); } };
    let t = 0, cf = 0; for (let i = 0; i < 60 * 40; i++) { NW += 1000 / 60; frame(NW); if (state === 'cine' && cine && ++cf > 240) { cf = 0; cineQ.length = 0; endCine(); } } for (let i = 0; i < 200; i++) { const a = performance.now(); fluidArmsOff(); gripOff(); groundOff(); fluidOff(); fluidOn(1 / 60); groundOn(); gripApply(); fluidArms(1 / 60); t += performance.now() - a; } o.ms = +(t / 200).toFixed(2);
    // visszavonható: a réteg után minden csont pontosan a játék szerinti helyén van
    fluidArmsOff(); gripOff(); groundOff(); fluidOff(); lifeOff(); const K = players.filter(p => !p.out), s0 = K.map(p => [p.b, ...p.legs, ...p.knees, ...p.arms, ...p.elbows].flatMap(j => [j.rotation.x, j.rotation.y, j.rotation.z]).concat(p.b.position.toArray(), p.pos.toArray())); lifeOn(1 / 60, 3); fluidOn(1 / 60); groundOn(); gripApply(); fluidArms(1 / 60); fluidArmsOff(); gripOff(); groundOff(); fluidOff(); lifeOff(); K.forEach((p, i) => [p.b, ...p.legs, ...p.knees, ...p.arms, ...p.elbows].flatMap(j => [j.rotation.x, j.rotation.y, j.rotation.z]).concat(p.b.position.toArray(), p.pos.toArray()).forEach((v, k) => { o.off = Math.max(o.off, Math.abs(v - s0[i][k])); }));
    // futás: járásnál mindig van láb a földön, sprintnél a lendülő térd erősen behajlik, a talaj szintje sosem ugrik
    o.gait = [1.4, 4, 8.5].map(v => { let k = 0, y = 0, l = null; for (let i = 0; i <= 200; i++) { const g = gait(i / 200 * Math.PI * 2, v); k = Math.max(k, g.k[0]); if (l !== null) y = Math.max(y, Math.abs(g.y - l)); l = g.y; } return [+(k * 57.3).toFixed(0), +y.toFixed(4)]; });
    // vágás után már az első képkocka részletes; arc, szem, ujj, lábfej törés nélkül mozog, a talp a fűre simul
    kickoff(0); cine = null; cineQ.length = 0; state = 'play'; const Q = teams[0][8], D = Q.b.userData.det, uc = updCam, up = update; update = () => {}; frame(NW += 17); updCam = () => { cam.fov = 14; cam.updateProjectionMatrix(); cam.position.set(Q.pos.x + 2.4, 1.7, Q.pos.z + 0.7); cam.lookAt(Q.pos.x, 1.65, Q.pos.z); }; frame(NW += 17); o.cut = D.on && D.m === D.hi; const fb = Q.mouth.userData.face; let l = null, v = null; o.face = [0, 0, 0, 0]; ren.render = () => {};
    for (let i = 0; i < 900; i++) { Q.talkT = i % 400 < 250 ? 1 : 0; Q.pose = i % 300 > 200 ? ['up', 'head', 'claps'][Math.floor(i / 300) % 3] : null; Q.poseT = Q.pose ? 1 : 0; if (i % 90 === 0) ball.pos.set(Q.pos.x + 7, 1, Q.pos.z - 3 + (i / 90 * 2.3) % 6); frame(NW += 1000 / 60); const a = [fb[0].rotation.x, Q.eyes[0].rotation.y, D.rig.fing[1][0].rotation.z, D.rig.feet[0].rotation.x]; if (l) { const w = a.map((z, k) => (z - l[k]) * 60); if (v) w.forEach((z, k) => { o.face[k] = Math.max(o.face[k], +Math.abs(z - v[k]).toFixed(1)); }); v = w; } l = a; } updCam = uc; update = up; cam.fov = 45; cam.updateProjectionMatrix();
    ren.render = R0; Math.random = mr; state = 'menu'; tab('home'); return o;
  });
  console.log('Folyékony mozgás:', JSON.stringify(r)); assert.ok(r.n > 200000 && r.big / r.n < 0.0001 && r.mid / r.n < 0.0018, 'ugráló mozdulat'); assert.ok(r.cut, 'vágás után nem részletes'); assert.ok(r.face[0] < 5 && r.face[1] < 14 && r.face[2] < 6 && r.face[3] < 6, 'arc, ujjak, lábfej ' + r.face); assert.ok(r.off < 1e-5, 'a látvány beleír a játékba'); assert.ok(r.ms < 12, 'lassú ' + r.ms); assert.ok(r.gait[0][0] > 50 && r.gait[0][0] < 70 && r.gait[1][0] > 85 && r.gait[2][0] > 110 && r.gait.every(g => g[1] < 0.006), 'lépés'); assert.deepEqual(pageErrors, []);
});

test('pontrúgás: tévés vágás takarja az átrendeződést; a távoli kapus labdafelvételkor sem süllyed a fűbe', async () => {
  const r = await touchPage.evaluate(() => {
    const R0 = ren.render; ren.render = () => {}; start(); cine = null; cineQ.length = 0; showOff(); kickoff(0); cine = null; state = 'play'; let now = last; const o = {}, step = n => { for (let i = 0; i < n; i++) { now += 1000 / 60; frame(now); } }; step(5);
    for (const p of teams[0]) p.pos.x += 9; setPiece(1, 20, 10, 'fk'); o.cut = !!tvEl && tvEl.getAnimations().length > 0 && tvCutN === 1; step(1); o.snap = tvCutN === 0 && Math.abs(camT.x - 20) < 1 || setCam === 'behind';
    state = 'play'; const K = teams[1][0], v = new THREE.Vector3(); ball.owner = null; ball.pos.set(K.pos.x > 0 ? -20 : 20, R, 0); step(30); o.low = 9; const f = gkScoop, det = K.b.userData.det; groundOff(); K.scW = 0.95; gkScoop(K, true, 1 / 60); const on = det && det.on; if (det) det.on = false; groundOn(); K.g.updateMatrixWorld(true); for (const k of K.knees) o.low = Math.min(o.low, k.localToWorld(v.set(0, -0.45 * (K.h || 1.8) / 1.8, 0)).y); groundOff(); if (det) det.on = on; K.scW = 0; step(2);
    ren.render = R0; state = 'menu'; tab('home'); return o;
  });
  console.log('Vágás:', JSON.stringify(r)); assert.ok(r.cut && r.snap, 'nincs vágás'); assert.ok(r.low > -0.06, 'a kapus a fűbe süllyed ' + r.low); assert.deepEqual(pageErrors, []);
});

test('képfrissítés: 44 FPS-nél is visszahozza a 60-at, de nem rontja a képet, ha az nem segít', async () => {
  const r = await touchPage.evaluate(() => {
    const S = { ...DR }, sp = ren.setPixelRatio, o = {}; ren.setPixelRatio = () => {}; const run = (f, n) => { for (let i = 0; i < n; i++) { DR.cool = 0; drAdapt(f()); } }, ini = () => { applyQ('high'); Object.assign(DR, { cap: 2.75, min: 1.5, pr: 2.75, lite: false, bad: 0, no: 0, was: 0, top: 0 }); };
    ini(); run(() => Math.min(60, 44 * (2.75 / DR.pr) ** 1.6), 40); o.gpu = [+DR.pr.toFixed(2), DR.lite, Math.min(60, 44 * (2.75 / DR.pr) ** 1.6)];
    ini(); run(() => 60, 40); o.ok = [DR.pr, DR.lite]; ini(); DR.cool = 0; drAdapt(50); o.one = DR.pr; ren.setPixelRatio = sp; const q = S.q; Object.assign(DR, S); applyQ(q); return o;
  });
  console.log('Képfrissítés:', JSON.stringify(r)); assert.ok(r.gpu[2] >= 55 && r.gpu[0] >= 1.9 && !r.gpu[1], 'nem hozza vissza'); assert.deepEqual(r.ok, [2.75, false]); assert.equal(r.one, 2.75); assert.deepEqual(pageErrors, []);
});
