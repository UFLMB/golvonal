// Verzióváltás egy helyen: node tools/version.mjs 0.35  (az index.html összes ?v= jelölése, a logó és a BOOT.v)
import { readFileSync, writeFileSync } from 'node:fs';
const v = process.argv[2]; if (!/^\d+\.\d+(\.\d+)?$/.test(v || '')) { console.error('Használat: node tools/version.mjs 0.35'); process.exit(1); }
const f = new URL('../index.html', import.meta.url), s = readFileSync(f, 'utf8');
writeFileSync(f, s.replace(/\?v=[\d.]+/g, `?v=${v}`).replace(/v:'[\d.]+'/, `v:'${v}'`).replace(/(opacity:\.5">v)[\d.]+/, `$1${v}`));
console.log('Verzió:', v);
