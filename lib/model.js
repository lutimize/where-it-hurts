// Pure state and summary logic. No DOM, no storage, no network: the same functions run in the
// browser and in node --test.
import { META, t } from './i18n.js';
import { REGION_ORDER } from './body.js';

export const FEELS = ['sharp', 'burning', 'throbbing', 'pressure', 'cramping', 'aching', 'numb'];
export const SYMPTOMS = ['fever', 'cough', 'breath', 'nausea', 'vomit', 'diarrhea', 'dizzy', 'bleeding', 'rash'];
export const FACTS = ['pregnant', 'allergy', 'dailymeds', 'injury'];
export const SINCE = ['today', 'days', 'week', 'weeks', 'months'];
export const PATTERNS = ['constant', 'comes'];
export const QUESTIONS = ['sudden', 'spread', 'move', 'eat', 'before', 'medtaken', 'urine', 'blood', 'drink', 'night', 'breathnow', 'interpreter'];
export const ANSWERS = ['yes', 'no', 'unsure'];

export function emptyState(patientLang = 'en', clinicianLang = 'en') {
  return {
    patientLang, clinicianLang,
    regions: [], feels: [], severity: null, since: null, pattern: null,
    symptoms: [], facts: [], answers: [],
  };
}

// 0 -> none, 1-3 mild, 4-6 moderate, 7-9 severe, 10 worst.
export function severityBand(n) {
  if (n === 0) return 0;
  if (n <= 3) return 1;
  if (n <= 6) return 2;
  if (n <= 9) return 3;
  return 4;
}

export function toggle(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

// One answer per question: answering again replaces the earlier answer and moves it to the end.
export function recordAnswer(answers, question, answer, at = new Date().toISOString()) {
  if (!QUESTIONS.includes(question) || !ANSWERS.includes(answer)) throw new Error('unknown question or answer');
  return [...answers.filter((a) => a.q !== question), { q: question, a: answer, at }];
}

function ordered(values, order) {
  return order.filter((v) => values.includes(v));
}

// Rows for the summary card, written in `lang`. Values keep the canonical order so two devices
// with the same answers print the same summary.
export function buildSummary(state, lang) {
  const none = t(lang, 'notReported');
  const list = (keys, prefix, order) => {
    const vals = ordered(keys, order).map((k) => t(lang, prefix + k));
    return vals.length ? vals : null;
  };
  const sev = state.severity == null ? null
    : t(lang, 'severityValue', { n: state.severity, word: t(lang, 'sev_' + severityBand(state.severity)) });
  const rows = [
    { key: 'location', label: t(lang, 'sum_location'), values: list(state.regions, 'reg_', REGION_ORDER) },
    { key: 'feel', label: t(lang, 'sum_feel'), values: list(state.feels, 'feel_', FEELS) },
    { key: 'severity', label: t(lang, 'sum_severity'), values: sev ? [sev] : null },
    { key: 'since', label: t(lang, 'sum_since'), values: state.since ? [t(lang, 'since_' + state.since)] : null },
    { key: 'pattern', label: t(lang, 'sum_pattern'), values: state.pattern ? [t(lang, 'pattern_' + state.pattern)] : null },
    { key: 'symptoms', label: t(lang, 'sum_symptoms'), values: list(state.symptoms, 'sym_', SYMPTOMS) },
    { key: 'facts', label: t(lang, 'sum_facts'), values: list(state.facts, 'fact_', FACTS) },
  ].map((r) => ({ ...r, empty: !r.values, values: r.values || [none] }));
  const answers = state.answers.map((a) => ({ question: t(lang, 'cq_' + a.q), answer: t(lang, 'ans_' + a.a), a: a.a }));
  return {
    lang,
    dir: META[lang].dir,
    rows,
    answers,
    answersLabel: t(lang, 'sum_answers'),
    footer: t(lang, 'footer', { lang: META[state.patientLang].name }),
  };
}

// Plain text version for copy / print fallbacks and for tests.
export function summaryText(state, lang) {
  const s = buildSummary(state, lang);
  const lines = s.rows.map((r) => `${r.label}: ${r.values.join(', ')}`);
  if (s.answers.length) {
    lines.push(`${s.answersLabel}:`);
    for (const a of s.answers) lines.push(`- ${a.question} ${a.answer}`);
  }
  lines.push(s.footer);
  return lines.join('\n');
}
