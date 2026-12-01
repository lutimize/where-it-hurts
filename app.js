import { LANGS, META, t } from './lib/i18n.js';
import { VIEWS } from './lib/body.js';
import { ICONS, icon } from './lib/icons.js';
import {
  FEELS, SYMPTOMS, FACTS, SINCE, PATTERNS, QUESTIONS, ANSWERS,
  emptyState, toggle, recordAnswer, buildSummary, severityBand,
} from './lib/model.js';

// State lives in memory only. Closing or reloading the tab forgets everything on purpose.
const guess = (navigator.language || 'en').slice(0, 2);
let state = emptyState(LANGS.includes(guess) ? guess : 'en', 'en');
let screen = 'welcome';
let view = 'front';
let openQuestion = null;

const STEPS = ['where', 'feel', 'bad', 'since', 'other', 'summary'];
const $main = document.getElementById('main');
const $steps = document.getElementById('steps');
const $bar = document.getElementById('bar');
const $live = document.getElementById('live');

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = (key, vars) => t(state.patientLang, key, vars);
const C = (key, vars) => t(state.clinicianLang, key, vars);
const attrsFor = (lang) => `lang="${lang}" dir="${META[lang].dir}"`;

// Screens shown to the clinician use the clinician's language; everything else the patient's.
function uiLang() {
  return screen === 'ask' ? state.clinicianLang : state.patientLang;
}

function announce(text) {
  $live.textContent = '';
  setTimeout(() => { $live.textContent = text; }, 30);
}

// ---------- speech (built into the browser, works offline when the device has the voice) ----------
function findVoice(lang) {
  if (!('speechSynthesis' in window)) return null;
  const want = META[lang].speech;
  return speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(want)) || null;
}

function speak(text, lang) {
  const voice = findVoice(lang);
  if (!voice) {
    const note = document.querySelector('[data-voice-note]');
    if (note) { note.hidden = false; note.textContent = t(lang, 'noVoice'); }
    announce(t(lang, 'noVoice'));
    return;
  }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.9;
  speechSynthesis.speak(u);
}
if ('speechSynthesis' in window) speechSynthesis.getVoices();

function speakButton(text, lang, label) {
  return `<button class="speak" type="button" data-action="speak" data-text="${esc(text)}" data-lang="${lang}">${icon('speak')}<span>${esc(label)}</span></button>`;
}

// ---------- pieces ----------
function heading(qKey, hintKey) {
  const q = P(qKey);
  const hint = hintKey ? P(hintKey) : '';
  return `<div class="qhead">
    <h1 tabindex="-1">${esc(q)}</h1>
    ${hint ? `<p class="hint">${esc(hint)}</p>` : ''}
    ${speakButton(hint ? `${q} ${hint}` : q, state.patientLang, P('speak'))}
    <p class="voice-note" data-voice-note hidden></p>
  </div>`;
}

function tile(group, value, labelKey, iconName, selected) {
  return `<button type="button" class="tile${selected ? ' on' : ''}" aria-pressed="${selected}" data-action="pick" data-group="${group}" data-value="${value}">
    <span class="tile-ic">${icon(iconName)}</span>
    <span class="tile-label">${esc(P(labelKey))}</span>
    <span class="tick" aria-hidden="true">${icon('yes')}</span>
  </button>`;
}

function choice(group, value, label, selected) {
  return `<button type="button" class="choice${selected ? ' on' : ''}" aria-pressed="${selected}" data-action="pick" data-group="${group}" data-value="${value}">
    <span class="dot" aria-hidden="true"></span><span>${esc(label)}</span></button>`;
}

function bodyMap() {
  const v = VIEWS[view];
  const paths = v.regions.map((r) => {
    const on = state.regions.includes(r.id);
    return `<path d="${r.d}" class="region${on ? ' on' : ''}" role="button" tabindex="0" aria-pressed="${on}"
      aria-label="${esc(P('reg_' + r.id))}" data-action="region" data-value="${r.id}"><title>${esc(P('reg_' + r.id))}</title></path>`;
  }).join('');
  return `<svg class="body" viewBox="0 0 200 430" role="group" aria-label="${esc(P(view === 'front' ? 'view_front' : 'view_back'))}">
    <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#E8A9A6"/><path d="M0 0V6" stroke="#9F2F2D" stroke-width="2"/></pattern></defs>
    ${paths}
  </svg>`;
}

// ---------- screens ----------
const screens = {
  welcome() {
    const langButtons = (role) => LANGS.map((l) => {
      const on = state[role] === l;
      return `<button type="button" class="lang${on ? ' on' : ''}" aria-pressed="${on}" data-action="lang" data-role="${role}" data-value="${l}" lang="${l}" dir="${META[l].dir}">${esc(META[l].name)}</button>`;
    }).join('');
    return `<section class="welcome wrap">
      <p class="eyebrow"><span class="tag tag-green">${esc(P('privacy'))}</span></p>
      <h1 class="display" tabindex="-1">Where It Hurts</h1>
      <p class="lede">${esc(P('tagline'))}</p>
      <div class="langs">
        <fieldset><legend>${esc(P('langPatient'))}</legend><div class="lang-row">${langButtons('patientLang')}</div></fieldset>
        <fieldset><legend>${esc(P('langClinician'))}</legend><div class="lang-row">${langButtons('clinicianLang')}</div></fieldset>
      </div>
      <button type="button" class="cta" data-action="go" data-value="where">${esc(P('start'))}${icon('next', 'ic flip')}</button>
      <p class="fine">${esc(P('disclaimer'))}</p>
    </section>`;
  },

  where() {
    const v = VIEWS[view];
    const chips = state.regions.length
      ? state.regions.map((id) => `<li><button type="button" class="chip" data-action="region" data-value="${id}" aria-label="${esc(P('reg_' + id))}, ${esc(P('selected'))}">${esc(P('reg_' + id))}<span aria-hidden="true">${icon('no', 'ic sm')}</span></button></li>`).join('')
      : `<li class="muted">${esc(P('nothingSelected'))}</li>`;
    return `<section class="wrap split">
      <div class="where-head">${heading('q_where', 'h_where')}
        <div class="seg" role="group">
          <button type="button" class="${view === 'front' ? 'on' : ''}" aria-pressed="${view === 'front'}" data-action="view" data-value="front">${esc(P('view_front'))}</button>
          <button type="button" class="${view === 'back' ? 'on' : ''}" aria-pressed="${view === 'back'}" data-action="view" data-value="back">${esc(P('view_back'))}</button>
        </div>
      </div>
      <figure class="map" dir="ltr">
        <figcaption class="sides"><span>${esc(P(v.leftLabel))}</span><span>${esc(P(v.rightLabel))}</span></figcaption>
        ${bodyMap()}
      </figure>
      <div class="selected-box"><h2>${esc(P('selected'))}</h2><ul class="chips">${chips}</ul></div>
    </section>`;
  },

  feel() {
    return `<section class="wrap">${heading('q_feel', 'h_feel')}
      <div class="tiles">${FEELS.map((f) => tile('feels', f, 'feel_' + f, f, state.feels.includes(f))).join('')}</div>
    </section>`;
  },

  bad() {
    const n = state.severity;
    const btns = Array.from({ length: 11 }, (_, i) => {
      const on = n === i;
      return `<button type="button" class="sev b${severityBand(i)}${on ? ' on' : ''}" aria-pressed="${on}" data-action="sev" data-value="${i}"
        aria-label="${i}, ${esc(P('sev_' + severityBand(i)))}" style="--h:${12 + i * 8.8}%"><span class="bar-fill"></span><span class="num">${i}</span></button>`;
    }).join('');
    const anchors = [0, 1, 2, 3, 4].map((b) => `<span>${esc(P('sev_' + b))}</span>`).join('');
    return `<section class="wrap">${heading('q_bad', 'h_bad')}
      <div class="sev-wrap" dir="ltr"><div class="sev-row" role="group" aria-label="${esc(P('q_bad'))}">${btns}</div>
      <div class="anchors" lang="${state.patientLang}">${anchors}</div></div>
      <p class="sev-now" aria-live="polite">${n == null ? '' : esc(P('severityValue', { n, word: P('sev_' + severityBand(n)) }))}</p>
    </section>`;
  },

  since() {
    return `<section class="wrap">${heading('q_since')}
      <div class="choices">${SINCE.map((s) => choice('since', s, P('since_' + s), state.since === s)).join('')}</div>
      <h2 class="sub">${esc(P('q_pattern'))}</h2>
      <div class="choices two">${PATTERNS.map((p) => choice('pattern', p, P('pattern_' + p), state.pattern === p)).join('')}</div>
    </section>`;
  },

  other() {
    return `<section class="wrap">${heading('q_other', 'h_other')}
      <h2 class="sub">${esc(P('group_symptoms'))}</h2>
      <div class="tiles">${SYMPTOMS.map((s) => tile('symptoms', s, 'sym_' + s, s, state.symptoms.includes(s))).join('')}</div>
      <h2 class="sub">${esc(P('group_facts'))}</h2>
      <div class="tiles">${FACTS.map((f) => tile('facts', f, 'fact_' + f, f, state.facts.includes(f))).join('')}</div>
    </section>`;
  },

  summary() {
    const same = state.patientLang === state.clinicianLang;
    const card = (lang, title, cls) => {
      const s = buildSummary(state, lang);
      const rows = s.rows.map((r) => `<div class="row${r.empty ? ' empty' : ''}"><dt>${esc(r.label)}</dt><dd>${r.values.map((v) => `<span>${esc(v)}</span>`).join('')}</dd></div>`).join('');
      const ans = s.answers.length ? `<div class="row"><dt>${esc(s.answersLabel)}</dt><dd class="answers">${s.answers.map((a) => `<span class="qa"><span>${esc(a.question)}</span><b class="ans ans-${a.a}">${esc(a.answer)}</b></span>`).join('')}</dd></div>` : '';
      return `<article class="card ${cls}" ${attrsFor(lang)}><h2>${esc(title)}</h2><dl>${rows}${ans}</dl><p class="foot">${esc(s.footer)}</p></article>`;
    };
    return `<section class="wrap summary">
      <h1 tabindex="-1">${esc(P('patientTitle'))}</h1>
      <div class="cards${same ? ' one' : ''}">
        ${card(state.clinicianLang, C('clinicianTitle'), 'for-clinician')}
        ${same ? '' : card(state.patientLang, P('checkTitle'), 'for-patient')}
      </div>
      <div class="actions">
        <button type="button" class="cta" data-action="go" data-value="ask" ${attrsFor(state.clinicianLang)}>${icon('ask')}${esc(C('askBtn'))}</button>
        <button type="button" class="ghost" data-action="print">${icon('print')}${esc(P('printBtn'))}</button>
        <button type="button" class="ghost danger" data-action="clear">${icon('clear')}${esc(P('clearBtn'))}</button>
      </div>
    </section>`;
  },

  ask() {
    const items = QUESTIONS.map((q) => {
      const done = state.answers.find((a) => a.q === q);
      return `<li><button type="button" class="qbtn" data-action="question" data-value="${q}">
        <span class="qtext">${esc(C('cq_' + q))}<small ${attrsFor(state.patientLang)}>${esc(P('cq_' + q))}</small></span>
        ${done ? `<b class="ans ans-${done.a}">${esc(C('ans_' + done.a))}</b>` : `<span class="arrow">${icon('next', 'ic flip')}</span>`}
      </button></li>`;
    }).join('');
    return `<section class="wrap ask">
      <h1 tabindex="-1">${esc(C('askTitle'))}</h1>
      <p class="hint">${esc(C('askHint'))}</p>
      <ul class="qlist">${items}</ul>
    </section>`;
  },
};

function questionCard(q) {
  const pq = P('cq_' + q);
  const btns = ANSWERS.map((a) => `<button type="button" class="answer ans-${a}" data-action="answer" data-value="${a}">
    ${icon(a, 'ic lg')}<span ${attrsFor(state.patientLang)}>${esc(P('ans_' + a))}</span><small ${attrsFor(state.clinicianLang)}>${esc(C('ans_' + a))}</small></button>`).join('');
  return `<div class="overlay" role="dialog" aria-modal="true" aria-labelledby="qcard-title">
    <div class="qcard">
      <p class="turn" ${attrsFor(state.clinicianLang)}>${esc(C('turnScreen'))}</p>
      <h1 id="qcard-title" tabindex="-1" ${attrsFor(state.patientLang)}>${esc(pq)}</h1>
      <p class="clin" ${attrsFor(state.clinicianLang)}>${esc(C('cq_' + q))}</p>
      <div ${attrsFor(state.patientLang)}>${speakButton(pq, state.patientLang, P('speak'))}<p class="voice-note" data-voice-note hidden></p></div>
      <div class="answers-row">${btns}</div>
      <button type="button" class="ghost close" data-action="closeq" ${attrsFor(state.clinicianLang)}>${icon('prev', 'ic flip')}${esc(C('backToQuestions'))}</button>
    </div>
  </div>`;
}

// ---------- chrome: steps + bottom bar ----------
function renderSteps() {
  if (screen === 'welcome' || screen === 'ask') { $steps.innerHTML = ''; return; }
  const cur = STEPS.indexOf(screen);
  $steps.setAttribute('dir', META[state.patientLang].dir);
  $steps.setAttribute('lang', state.patientLang);
  $steps.innerHTML = `<ol>${STEPS.map((s, i) => `<li><button type="button" data-action="go" data-value="${s}" class="${i === cur ? 'cur' : i < cur ? 'done' : ''}" ${i === cur ? 'aria-current="step"' : ''}>
    <span class="n">${i + 1}</span><span class="l">${esc(P('step_' + s))}</span></button></li>`).join('')}</ol>`;
}

function renderBar() {
  const i = STEPS.indexOf(screen);
  if (screen === 'welcome') { $bar.innerHTML = ''; $bar.hidden = true; return; }
  $bar.hidden = false;
  const lang = uiLang();
  $bar.setAttribute('dir', META[lang].dir);
  $bar.setAttribute('lang', lang);
  if (screen === 'ask') {
    $bar.innerHTML = `<div class="bar-in"><button type="button" class="ghost" data-action="go" data-value="summary">${icon('prev', 'ic flip')}${esc(C('backToSummary'))}</button></div>`;
    return;
  }
  const prev = i === 0 ? 'welcome' : STEPS[i - 1];
  const next = STEPS[i + 1];
  $bar.innerHTML = `<div class="bar-in">
    <button type="button" class="ghost" data-action="go" data-value="${prev}">${icon('prev', 'ic flip')}${esc(P('prev'))}</button>
    ${next ? `<button type="button" class="cta" data-action="go" data-value="${next}">${esc(P('next'))}${icon('next', 'ic flip')}</button>` : ''}
  </div>`;
}

function render({ focus = true } = {}) {
  const lang = uiLang();
  document.documentElement.lang = lang;
  document.documentElement.dir = META[lang].dir;
  document.body.dataset.screen = screen;
  $main.innerHTML = screens[screen]() + (openQuestion ? questionCard(openQuestion) : '');
  renderSteps();
  renderBar();
  if (focus) {
    const h = $main.querySelector(openQuestion ? '#qcard-title' : 'h1');
    if (h) h.focus({ preventScroll: false });
  }
}

// ---------- events ----------
function go(to) {
  screen = to;
  openQuestion = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  window.scrollTo(0, 0);
  render();
}

function keepFocus(selector) {
  render({ focus: false });
  const el = $main.querySelector(selector);
  if (el) el.focus();
}

$main.addEventListener('keydown', (e) => {
  const el = e.target.closest('[data-action="region"]');
  if (el && el.tagName === 'path' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); el.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  if (e.key === 'Escape' && openQuestion) { openQuestion = null; render(); }
});

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const { action, value } = el.dataset;
  switch (action) {
    case 'go': go(value); break;
    case 'lang':
      state = { ...state, [el.dataset.role]: value };
      keepFocus(`[data-action="lang"][data-role="${el.dataset.role}"][data-value="${value}"]`);
      break;
    case 'view': view = value; keepFocus(`[data-action="view"][data-value="${value}"]`); break;
    case 'region': {
      state = { ...state, regions: toggle(state.regions, value) };
      const on = state.regions.includes(value);
      announce(`${P('reg_' + value)}${on ? ', ' + P('selected') : ''}`);
      const wasChip = el.classList.contains('chip');
      keepFocus(wasChip ? '.chips button, .seg button' : `path[data-value="${value}"]`);
      break;
    }
    case 'pick': {
      const g = el.dataset.group;
      if (g === 'since' || g === 'pattern') state = { ...state, [g]: state[g] === value ? null : value };
      else state = { ...state, [g]: toggle(state[g], value) };
      keepFocus(`[data-action="pick"][data-group="${g}"][data-value="${value}"]`);
      break;
    }
    case 'sev': {
      const n = Number(value);
      state = { ...state, severity: state.severity === n ? null : n };
      keepFocus(`[data-action="sev"][data-value="${n}"]`);
      break;
    }
    case 'speak': speak(el.dataset.text, el.dataset.lang); break;
    case 'question': openQuestion = value; render(); break;
    case 'answer': {
      const q = openQuestion;
      state = { ...state, answers: recordAnswer(state.answers, q, value) };
      openQuestion = null;
      render({ focus: false });
      const btn = $main.querySelector(`[data-action="question"][data-value="${q}"]`);
      if (btn) btn.focus();
      announce(`${C('cq_' + q)} ${C('ans_' + value)}`);
      break;
    }
    case 'closeq': openQuestion = null; render(); break;
    case 'print': window.print(); break;
    case 'clear':
      if (window.confirm(P('clearConfirm'))) {
        state = emptyState(state.patientLang, state.clinicianLang);
        view = 'front';
        go('welcome');
      }
      break;
    default: break;
  }
});

// Offline: cache the app shell once it has loaded. Only same-origin files, no third parties.
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Exposed for the headless checks in scripts/check.mjs only.
window.__wih = { getState: () => structuredClone(state), icons: Object.keys(ICONS) };

render({ focus: false });
