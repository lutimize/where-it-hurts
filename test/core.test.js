import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { LANGS, META, STRINGS, t } from '../lib/i18n.js';
import { VIEWS, REGION_ORDER } from '../lib/body.js';
import { ICONS } from '../lib/icons.js';
import {
  FEELS, SYMPTOMS, FACTS, SINCE, PATTERNS, QUESTIONS, ANSWERS,
  emptyState, toggle, recordAnswer, buildSummary, summaryText, severityBand,
} from '../lib/model.js';

const root = new URL('../', import.meta.url);
const read = (p) => readFile(new URL(p, root), 'utf8');

test('every language pack has exactly the English keys, all non-empty', () => {
  const ref = Object.keys(STRINGS.en).sort();
  for (const lang of LANGS) {
    const keys = Object.keys(STRINGS[lang]).sort();
    assert.deepEqual(keys, ref, `${lang} keys differ from en`);
    for (const k of keys) assert.ok(STRINGS[lang][k].trim().length > 0, `${lang}.${k} is empty`);
  }
});

test('placeholders survive translation', () => {
  for (const lang of LANGS) {
    for (const [k, v] of Object.entries(STRINGS.en)) {
      const want = (v.match(/\{\w+\}/g) || []).sort();
      const got = (STRINGS[lang][k].match(/\{\w+\}/g) || []).sort();
      assert.deepEqual(got, want, `${lang}.${k} placeholders`);
    }
  }
});

test('every option, region and question has a label in every language and an icon where shown', () => {
  const needed = [
    ...FEELS.map((x) => 'feel_' + x), ...SYMPTOMS.map((x) => 'sym_' + x), ...FACTS.map((x) => 'fact_' + x),
    ...SINCE.map((x) => 'since_' + x), ...PATTERNS.map((x) => 'pattern_' + x),
    ...QUESTIONS.map((x) => 'cq_' + x), ...ANSWERS.map((x) => 'ans_' + x),
    ...REGION_ORDER.map((x) => 'reg_' + x), 'sev_0', 'sev_1', 'sev_2', 'sev_3', 'sev_4',
  ];
  for (const lang of LANGS) for (const k of needed) assert.ok(k in STRINGS[lang], `${lang} missing ${k}`);
  for (const k of [...FEELS, ...SYMPTOMS, ...FACTS, ...ANSWERS]) assert.ok(ICONS[k], `icon ${k}`);
  for (const lang of LANGS) assert.ok(META[lang].name && ['ltr', 'rtl'].includes(META[lang].dir));
});

test('body map: region ids are unique per view and all appear in the canonical order', () => {
  const all = new Set();
  for (const [name, v] of Object.entries(VIEWS)) {
    const ids = v.regions.map((r) => r.id);
    assert.equal(new Set(ids).size, ids.length, `duplicate ids in ${name}`);
    ids.forEach((id) => all.add(id));
  }
  assert.deepEqual([...all].sort(), [...REGION_ORDER].sort());
});

test('front view puts the patient\'s right on the viewer\'s left, back view the opposite', () => {
  const xOf = (view, id) => Number(VIEWS[view].regions.find((r) => r.id === id).d.match(/M([\d.]+)/)[1]);
  assert.ok(xOf('front', 'arm_r') < xOf('front', 'arm_l'));
  assert.ok(xOf('back', 'arm_r') > xOf('back', 'arm_l'));
  assert.equal(VIEWS.front.leftLabel, 'side_right');
  assert.equal(VIEWS.back.leftLabel, 'side_left');
});

test('severity bands at their edges', () => {
  assert.deepEqual([0, 1, 3, 4, 6, 7, 9, 10].map(severityBand), [0, 1, 1, 2, 2, 3, 3, 4]);
});

test('toggle adds and removes', () => {
  assert.deepEqual(toggle(['a'], 'b'), ['a', 'b']);
  assert.deepEqual(toggle(['a', 'b'], 'a'), ['b']);
});

test('one answer per question, latest wins', () => {
  let a = recordAnswer([], 'sudden', 'yes', 't1');
  a = recordAnswer(a, 'move', 'no', 't2');
  a = recordAnswer(a, 'sudden', 'unsure', 't3');
  assert.deepEqual(a, [{ q: 'move', a: 'no', at: 't2' }, { q: 'sudden', a: 'unsure', at: 't3' }]);
  assert.throws(() => recordAnswer([], 'nope', 'yes'));
  assert.throws(() => recordAnswer([], 'sudden', 'maybe'));
});

test('empty state: every row says Not reported', () => {
  const s = buildSummary(emptyState('es', 'en'), 'en');
  assert.ok(s.rows.every((r) => r.empty && r.values[0] === 'Not reported'));
  assert.equal(s.footer, 'Chosen by the patient with pictures, in Español. This is not a diagnosis.');
});

const filled = () => ({
  ...emptyState('ar', 'en'),
  regions: ['back_lower_r', 'abd_lr'],
  feels: ['cramping', 'sharp'],
  severity: 7,
  since: 'days',
  pattern: 'comes',
  symptoms: ['vomit', 'fever'],
  facts: ['allergy'],
  answers: [{ q: 'urine', a: 'yes', at: 'x' }],
});

test('clinician summary in English, canonical order regardless of tap order', () => {
  assert.equal(summaryText(filled(), 'en'), [
    'Pain location: Lower belly, right side, Lower back, right side',
    'Feels like: Sharp or stabbing, Cramping',
    'Pain now: 7 out of 10 (Severe)',
    'Started: 1–2 days ago',
    'Pattern: It comes and goes',
    'Other symptoms: Fever, Vomiting',
    'Important: Allergic to a medicine',
    "Answers to the clinician's questions:",
    '- Does it hurt when you pass urine? Yes',
    'Chosen by the patient with pictures, in العربية. This is not a diagnosis.',
  ].join('\n'));
});

test('patient copy is right-to-left for Arabic and fully translated', () => {
  const s = buildSummary(filled(), 'ar');
  assert.equal(s.dir, 'rtl');
  assert.equal(s.rows[2].values[0], '7 من 10 (شديد)');
  const text = summaryText(filled(), 'ar');
  for (const word of ['Sharp', 'Fever', 'Severe', 'Yes']) assert.ok(!text.includes(word), `English leaked: ${word}`);
});

test('the same answers read the same in every language (row count and order)', () => {
  const keys = LANGS.map((l) => buildSummary(filled(), l).rows.map((r) => r.key).join());
  assert.equal(new Set(keys).size, 1);
});

test('t() falls back to English and fills variables', () => {
  assert.equal(t('xx', 'start'), 'Start');
  assert.equal(t('ko', 'severityValue', { n: 3, word: '약함' }), '10점 중 3점 (약함)');
});

// Offline + privacy guarantees that are easy to break by accident.
test('index.html loads nothing from another origin', async () => {
  const html = await read('index.html');
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length >= 4);
  for (const r of refs) assert.ok(!/^(https?:)?\/\//.test(r), `external reference ${r}`);
});

test('app code makes no network requests and uses no storage', async () => {
  for (const f of ['app.js', 'lib/i18n.js', 'lib/model.js', 'lib/body.js', 'lib/icons.js']) {
    const src = await read(f);
    for (const bad of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'localStorage', 'sessionStorage', 'indexedDB', 'document.cookie', 'http://', 'https://']) {
      assert.ok(!src.includes(bad), `${f} contains ${bad}`);
    }
  }
});

test('service worker caches every file the page needs', async () => {
  const sw = await read('sw.js');
  const cached = [...sw.matchAll(/'([^']+\.(?:html|css|js|svg|webmanifest))'/g)].map((m) => m[1]);
  const html = await read('index.html');
  const pageRefs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1]);
  const imports = new Set();
  for (const f of ['app.js', 'lib/model.js', 'lib/i18n.js', 'lib/body.js', 'lib/icons.js']) {
    const src = await read(f);
    for (const m of src.matchAll(/from '\.\/(?:lib\/)?([\w.]+)'/g)) imports.add('lib/' + m[1]);
  }
  for (const need of [...pageRefs, ...imports]) assert.ok(cached.includes(need), `sw.js does not cache ${need}`);
});
