// Meccsteszt: böngészőben, gyorsítva végigjátszik néhány teljes gép-gép meccset.
// Az index.html-t nem módosítja, csak a memóriában nyitja ki a kód külső { } blokkját.
// Futtatás: cd tests && npm install && npx playwright install chromium && npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const ROOT = new URL('../', import.meta.url);
const THREE_JS = new URL('./node_modules/three/build/three.min.js', import.meta.url);
const SEEDS = Array.from({ length: Number(process.env.MECCSEK) || 6 }, (_, i) => i + 1);
const TYPES = { html: 'text/html; charset=utf-8', jpg: 'image/jpeg' };
let browser, touchPage, results, pageErrors = [];

async function openedHtml() {
  const s = (await readFile(new URL('index.html', ROOT), 'utf8')).replace(/\r\n/g, '\n');
  const open = '<script>\n{\n', close = '\n}\n</script>';
  const a = s.indexOf(open), b = s.lastIndexOf(close);
  assert.ok(a > 0 && b > a, 'Megváltozott az index.html kerete, a teszt betöltőjét is igazítani kell');
  return s.slice(0, a) + '<script>\n' + s.slice(a + open.length, b) + '\n</script>' + s.slice(b + close.length);
}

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
  const html = await openedHtml();
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const open = async phone => {
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: phone, isMobile: phone });
    page.on('pageerror', e => pageErrors.push(String(e)));
    // Már betöltéskor rögzített véletlen és álló rajzolás: így minden futás ugyanazt adja.
    await page.addInitScript(() => { let r = 1; Math.random = () => (r = (r * 16807) % 2147483647) / 2147483647; window.requestAnimationFrame = () => 0; });
    await page.route('**/*', async route => {
      const u = new URL(route.request().url());
      if (u.pathname.endsWith('/three.min.js')) return route.fulfill({ path: THREE_JS.pathname, contentType: 'text/javascript' });
      if (u.host !== 'pitch11.test') return route.abort();
      if (u.pathname === '/') return route.fulfill({ body: html, contentType: TYPES.html });
      try { return await route.fulfill({ body: await readFile(new URL('.' + u.pathname, ROOT)), contentType: TYPES[u.pathname.split('.').pop()] || 'text/plain' }); }
      catch { return route.fulfill({ status: 404 }); }
    });
    await page.goto('http://pitch11.test/', { waitUntil: 'load', timeout: 90000 });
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

test('a játék hiba nélkül betölt', () => assert.deepEqual(pageErrors, []));
test('minden meccs lemegy a 90. percig', () => { for (const m of results) { assert.equal(m.error, null); assert.ok(m.clock >= 90, `#${m.seed} megállt: ${m.clock}. perc`); } });
test('nem ragad be átvezetőben vagy pontrúgásnál', () => { for (const m of results) assert.ok(m.maxWait < 1500, `#${m.seed}: ${m.maxWait} lépés állás`); });
test('nincs hibás vagy pályáról elkóborló pozíció', () => { for (const m of results) { assert.equal(m.bad, 0); assert.equal(m.far, 0, `#${m.seed}`); } });
test('reális gólszám (meccsenként 0,3-8)', () => { const g = sum('score') / SEEDS.length; assert.ok(g >= 0.3 && g <= 8, `átlag ${g.toFixed(1)}`); });
test('reális szögletszám (minden 2-15. lövésre egy)', () => { const c = sum('corners'), s = sum('shots'); assert.ok(c * 15 >= s && c * 2 <= s, `${c} szöglet ${s} lövésre`); });
test('nincs öngólgyár (legfeljebb minden 10. meccsen egy)', () => { const o = total('own'); assert.ok(o <= Math.max(1, SEEDS.length / 10), `${o} öngól`); });

// Telefon: valódi érintésekkel nyomja a gombokat
test('mobil irányítás: feliratok, lebegő joystick, sprint és cselek', async () => {
  const cdp = await touchPage.context().newCDPSession(touchPage);
  const at = id => touchPage.evaluate(i => { const r = document.getElementById(i).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, id);
  const touch = (type, ...pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
  const step = (n = 1) => touchPage.evaluate(k => { for (let i = 0; i < k; i++) update(1 / 30); }, n);
  const reset = (team = 0) => touchPage.evaluate(t => { state = 'play'; const p = teams[t][9]; for (const q of players) if (q !== p) q.pos.set(-40, 0, q.i * 2 - 20); p.pos.set(0, 0, 0); p.dir.set(1, 0, 0); p.vel.set(0, 0, 0); p.skillCd = p.boostT = p.stun = 0; give(p); ball.protect = 5; window.p9 = p; }, team);
  const skillDir = () => touchPage.evaluate(() => p9.boostT > 0 ? [Math.round(p9.bdx * 10) / 10, Math.round(p9.bdz * 10) / 10] : null);
  await touchPage.evaluate(() => { document.getElementById('spl')?.remove(); start(); cine = null; cineQ.length = 0; });

  await reset(1); await step(); assert.equal(await touchPage.evaluate(() => document.getElementById('b1').textContent), 'TACKLE');
  await reset(0); await step(); assert.equal(await touchPage.evaluate(() => document.getElementById('b1').textContent), 'PASS');

  await touch('touchStart', { x: 200, y: 250 }); await touch('touchMove', { x: 260, y: 250 });
  assert.ok(await touchPage.evaluate(() => joy.x > 0.95 && Math.abs(joy.y) < 0.1), 'a joystick nem az ujjhoz igazodik');
  await touch('touchEnd'); assert.equal(await touchPage.evaluate(() => joy.x), 0);

  const s = await at('b5');
  await reset(); await touch('touchStart', s); await touch('touchEnd'); await step(); assert.ok(await skillDir(), 'koppintásra nincs csel');
  for (const [dx, dy, want] of [[40, 0, [1, 0]], [-40, 0, [-1, 0]], [0, -40, [0.4, -0.9]], [0, 40, [0.4, 0.9]]]) {
    await reset(); await touch('touchStart', s); await touch('touchMove', { x: s.x + dx, y: s.y + dy }); await step();
    assert.deepEqual((await skillDir())?.map(v => v + 0), want, `húzás ${dx},${dy}`);
    assert.ok(await touchPage.evaluate(() => btn.b5), 'húzás közben is sprintel'); await touch('touchEnd'); await step();
  }
  await reset(); await touch('touchStart', s); await touchPage.waitForTimeout(300); await touch('touchEnd'); await step(); assert.equal(await skillDir(), null, 'hosszú nyomás ne cselezzen');

  const b = await at('b2');
  await reset(); await touchPage.evaluate(() => { p9.pos.x = 35; window.__sh ??= shoot; shoot = (...a) => { window.fin = a[3]; window.__sh(...a); }; });
  await touch('touchStart', b); await touch('touchMove', { x: b.x - 40, y: b.y }); await step(10); await touch('touchEnd'); await step();
  assert.equal(await touchPage.evaluate(() => !!window.fin), true, 'elhúzott lövés legyen csavart');
});
