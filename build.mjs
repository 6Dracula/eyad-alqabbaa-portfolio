#!/usr/bin/env node
/* ============================================================
   build.mjs — zero-dependency sanity build for the portfolio.
   Checks: required files, every local reference in index.html
   resolves on disk, dashboard payload is valid JS data.
   Exits 0 on success, 1 on any failure.
   ============================================================ */
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const errors = [];
const notes = [];

function check(cond, msg) {
  if (cond) notes.push(`  ok  ${msg}`);
  else errors.push(`  ERR ${msg}`);
}

/* 1. required files */
const required = ['index.html', 'styles.css', 'script.js', 'saudi-dashboard-data.js'];
for (const f of required) check(existsSync(join(root, f)), `${f} exists`);

/* 2. every local src/href in index.html resolves */
const html = readFileSync(join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]);
let checked = 0;
for (const ref of refs) {
  if (/^(https?:|mailto:|tel:|#)/.test(ref)) continue;
  checked++;
  check(existsSync(join(root, ref)), `reference ${ref} resolves`);
}

/* 3. dashboard payload sanity */
const payload = readFileSync(join(root, 'saudi-dashboard-data.js'), 'utf8');
check(payload.includes('window.SAUDI_BI_DATA'), 'payload sets window.SAUDI_BI_DATA');
check(/quarters/.test(payload) && /regions/.test(payload) && /revenueByRegionQuarter/.test(payload),
  'payload has quarters, regions, revenueByRegionQuarter');

/* 4. script.js loads after the payload (order matters) */
const payloadIdx = html.indexOf('src="saudi-dashboard-data.js"');
const scriptIdx = html.indexOf('src="script.js"');
check(payloadIdx !== -1 && scriptIdx !== -1 && payloadIdx < scriptIdx,
  'payload script tag precedes script.js');

/* report */
console.log('eyad-alqabbaa-portfolio — build');
console.log(notes.join('\n'));
if (errors.length) {
  console.log('\nFAILED:');
  console.log(errors.join('\n'));
  process.exit(1);
}
const size = (f) => `${(statSync(join(root, f)).size / 1024).toFixed(1)} kB`;
console.log(`\nPASS — ${checked} local references checked`);
console.log(`index.html ${size('index.html')} · styles.css ${size('styles.css')} · script.js ${size('script.js')}`);