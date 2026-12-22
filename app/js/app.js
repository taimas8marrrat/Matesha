/* Screens. No styling on purpose: semantic HTML with data-testid hooks for the designer. */
(() => {
  const C = window.Core, { TOPICS, STRANDS } = window.Curriculum, { G, options } = window.Gen, Lib = window.Content, Exam = window.Exam, Fig = window.Figures, Gen = window.Gen, KEY = 'matesha-v1';
  const $app = document.getElementById('app'), $nav = document.getElementById('nav');
  const LANGS = ['ru', 'kk', 'en'];
  const root_Why = window.Why || {}, Ready = window.Ready;
  let S, view = { name: 'today' }, run = null, timer = null;

  const fresh = () => ({ app: 'matesha', v: 1, helped: false, ui: null, ready: false, name: '', grade: 9, goal: ['gaps'], deadline: C.addDays(C.dayStr(), 180), minutes: 30, perWeek: 5, why: '',
    level: null, topic: {}, days: {}, xp: 0, fixed: 0, mistakes: [], bosses: {}, notes: {}, links: [], history: [],
    target: 35, alarmAt: '19:00', log: {}, review: { n: 0, ok: 0 }, errKinds: {}, cards: {}, exams: [], diag: [], plan: null, lastCheck: null, count: {}, selfErr: {}, calib: { sure: { n: 0, ok: 0 }, unsure: { n: 0, ok: 0 } }, met: { late: { n: 0, ok: 0 }, fresh: { n: 0, ok: 0 } }, group: null, intro: false, toured: false, theme: null });
  const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const valid = o => isObj(o) && o.app === 'matesha' && o.v === 1 && [null, ...LANGS].includes(o.ui) && Number.isFinite(o.grade) && Array.isArray(o.goal) && Number.isFinite(o.minutes) && o.minutes >= 5 && o.minutes <= 600 && Number.isFinite(Date.parse(o.deadline)) && [3, 5, 7].includes(o.perWeek)
    && Number.isFinite(o.xp) && isObj(o.topic) && Object.values(o.topic).every(t => isObj(t) && Array.isArray(t.hist)) && isObj(o.days) && isObj(o.bosses) && isObj(o.notes)
    && Array.isArray(o.mistakes) && Array.isArray(o.links) && Array.isArray(o.history) && /^\d{4}-\d\d-\d\d$/.test(o.deadline)
    && isObj(o.count) && Object.values(o.count).every(Number.isFinite) && isObj(o.selfErr) && isObj(o.log) && Object.values(o.log).every(isObj) && isObj(o.review) && isObj(o.errKinds) && isObj(o.cards) && Array.isArray(o.exams) && Array.isArray(o.diag) && /^\d\d:\d\d$/.test(o.alarmAt) && (o.plan === null || (isObj(o.plan) && Array.isArray(o.plan.ids)));
  // saves from the first version get the new fields
  const ids = new Set(TOPICS.map(x => x.id)), numObj = x => (isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k, v]) => /^\w{1,30}$/.test(k) && Number.isFinite(v))) : x), dateOk = d => /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d));
  const upgrade = o => {
    if (!isObj(o)) return o;
    const r = { ...fresh(), ...o, app: o.app === 'math' + 'ika' ? 'matesha' : o.app };
    if (isObj(r.topic)) r.topic = Object.fromEntries(Object.entries(r.topic).filter(([k]) => ids.has(k)));
    if (isObj(r.notes)) r.notes = Object.fromEntries(Object.entries(r.notes).filter(([k, v]) => ids.has(k) && typeof v === 'string'));
    if (Array.isArray(r.mistakes)) r.mistakes = r.mistakes.filter(m => m && ids.has(m.topic || m.id || m));
    r.errKinds = numObj(r.errKinds); r.selfErr = numObj(r.selfErr); r.count = numObj(r.count);
    if (Array.isArray(r.exams)) r.exams = r.exams.filter(e => isObj(e) && dateOk(e.date) && Number.isFinite(e.score) && Number.isFinite(e.max));
    if (Array.isArray(r.diag)) r.diag = r.diag.filter(d => isObj(d) && dateOk(d.date) && (d.level === null || Number.isFinite(d.level)));
    if (Array.isArray(r.links)) r.links = r.links.filter(u => typeof u === 'string' && /^https?:\/\//i.test(u) && u.length < 500);
    /* numbers that reach the page unescaped must be numbers, also in an imported file */
    r.target = Number.isFinite(+r.target) ? Math.min(50, Math.max(5, Math.round(+r.target))) : 35; r.fixed = Number.isFinite(+r.fixed) ? Math.max(0, Math.round(+r.fixed)) : 0;
    const cc = x => ({ n: Math.max(0, Math.round(+x?.n || 0)), ok: Math.max(0, Math.round(+x?.ok || 0)) });
    r.calib = { sure: cc(r.calib?.sure), unsure: cc(r.calib?.unsure) };
    r.met = { late: cc(r.met?.late), fresh: cc(r.met?.fresh) };
    r.group = isObj(r.group) && dateOk(r.group.from) ? { n: Math.min(5, Math.max(1, Math.round(+r.group.n) || 2)), from: r.group.from } : null;
    r.mockRetry = isObj(r.mockRetry) && dateOk(r.mockRetry.date) && Array.isArray(r.mockRetry.ids) ? { date: r.mockRetry.date, ids: r.mockRetry.ids.filter(id => ids.has(id)).slice(0, 6) } : null;
    if (typeof r.name !== 'string') r.name = ''; if (typeof r.why !== 'string') r.why = '';
    /* saves from before the intro: these learners already know the app, so no intro and no tour */
    if (!('intro' in o)) { r.intro = true; r.toured = true; }
    if (!['light', 'dark'].includes(r.theme)) r.theme = null;
    return r;
  };
  try { const raw = localStorage.getItem(KEY) || localStorage.getItem('math' + 'ika-v1'), o = upgrade(JSON.parse(raw)); if (valid(o)) S = o; else { try { if (raw) localStorage.setItem(KEY + '.bak', raw); } catch (e) {} S = fresh(); } } catch (e) { S = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { if (!save.warned) { save.warned = true; alert(t('saveBad')); } } };

  const li = () => Math.max(0, LANGS.indexOf(S.ui || 'ru'));
  const t = k => I18N.t(k, li());
  const tx = v => (Array.isArray(v) ? v[li()] : v);
  const lib = (id, part) => Lib[id][(part === 'use' ? 3 : 0) + li()];
  // real superscripts and subscripts instead of ^ and _
  const fmt = v => esc(v).replace(/(\d)\.(\d)/g, (m, x, y) => (li() < 2 ? x + ',' + y : m)).replace(/\^\(([^)]*)\)/g, '<sup>$1</sup>').replace(/\^(-?\w+)/g, '<sup>$1</sup>').replace(/log_(\w)/g, 'log<sub>$1</sub>');
  const seeded = n => { let x = n * 7919 + 13; return () => (x = x * 16807 % 2147483647) / 2147483647; };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const btn = (action, label, arg = '', attrs = '') => `<button type="button" data-action="${action}" data-arg="${esc(arg)}" ${attrs}>${label}</button>`;
  const today = () => C.dayStr();
  const topic = id => TOPICS.find(x => x.id === id);
  const playable = id => !!G[id];
  const fullRoute = () => C.path(S, TOPICS, playable);
  const focused = () => C.focus(S, fullRoute(), today());
  const route = () => focused().route;
  let coreCache = {}, levCache;
  const coreIds = () => (coreCache[S.goal.join() + S.grade] ||= C.coreSet(S, TOPICS, playable));
  const knownIds = () => TOPICS.filter(x => C.known(S, x.id)).map(x => x.id);
  // what the next step buys, in UNT points per hour
  const gain = x => { const p = (Value.profile[x.id] || 0) + (Value.literacy[x.id] || 0); const n = (levCache ||= Value.leverage(TOPICS))[x.id]; return S.goal.includes('ent') && p ? ` <small data-testid="gain">+${p.toFixed(1)} ${t('pts')} / ${Value.hours(x)} ${t('hrs')}${n ? ` · ${t('opens')} ${n}` : ''}</small>` : ''; };
  const due = () => Object.entries(S.topic).filter(([id, r]) => r.mastered && r.due <= today() && G[id]).map(([id]) => id);
  const weak = () => Object.entries(S.topic).filter(([, r]) => r.hist.length >= 3 && C.accuracy(r.hist) < 70).sort((a, b) => C.accuracy(a[1].hist) - C.accuracy(b[1].hist)).map(([id]) => id);
  const masteredCount = () => Object.values(S.topic).filter(r => r.mastered).length;
  const make = (id, nOpts, extra = {}) => { const task = window.Tidy.tidy(G[id](Math.random)); if (nOpts || task.type === 'choice') { task.options = options(task, nOpts || 4, Math.random); task.type = 'choice'; } return { ...task, id, ...extra }; };
  // each topic remembers how many tasks it has given, so the types keep rotating
  const typed = (id, extra = {}) => { const k = (S.count[id] = (S.count[id] || 0) + 1) - 1, task = window.Tidy.tidy(Gen.task(id, Math.random, k)); if (task.type === 'choice' && !task.options) task.options = options(task, 4, Math.random); return { ...task, id, ...extra }; };
  const cycle = (ids, n, extra) => (ids.length ? Array.from({ length: n }, (_, i) => typed(ids[i % ids.length], extra)) : []);
  const optionLabel = o => (o === 'yes' || o === 'no' ? t(o + 'S') : String(o).startsWith('e:') ? esc(t('e_' + o.slice(2))) : fmt(o));
  /* trap tasks, aimed at the learner's most frequent slips first */
  const hasErr = k => I18N.has('e_' + k);
  const trap = id => { const top = Object.entries(S.errKinds).sort((a, b) => b[1] - a[1]).map(e => e[0]), task = window.Traps.make(id, Math.random, hasErr, [...top, ...I18N.errKeys()], top.slice(0, 5)); return task && { ...window.Tidy.tidy(task), options: task.options, a: task.a, id }; };
  const trapIds = () => [...new Set([...S.mistakes, ...route().slice(0, 8).map(x => x.id), ...Object.keys(S.topic).filter(id => S.topic[id].hist.length)])].filter(id => playable(id) && window.Traps.can(id, hasErr));
  const figure = it => (it.fig ? `<figure data-testid="figure">${Fig.draw(it.fig)}</figure>` : '');

  /* design: line icons for the bottom bar, drawn in currentColor */
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICONS = {
    today: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    lib: svg('<path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM20 19v3H6"/>'),
    planTab: svg('<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M7 13h4M7 17h7"/>'),
    exam: svg('<path d="M9 11l2 2 4-4"/><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 17h8"/>'),
    progress: svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    help: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>')
  };
  /* the character: a tree that grows through 5 stages with the rank, one branch per strand of knowledge the learner has mastered something in */
  function sprout() {
    const stage = C.stage(masteredCount()), strands = Object.keys(STRANDS).filter(sid => TOPICS.some(x => x.s === sid && S.topic[x.id]?.mastered)).length;
    const h = [26, 34, 42, 50, 56][stage], top = 92 - h, parts = [`<path class="ground" d="M20 92h80"/>`, `<path class="trunk" d="M60 92V${top}" stroke-width="${3 + stage * 1.5}"/>`];
    if (stage === 0) parts.push(`<ellipse class="leaf" cx="50" cy="${top - 2}" rx="11" ry="6" transform="rotate(-25 50 ${top - 2})"/>`, `<ellipse class="leaf" cx="70" cy="${top - 2}" rx="11" ry="6" transform="rotate(25 70 ${top - 2})"/>`);
    else {
      const n = Math.max(stage, strands), r = 8 + stage * 5;
      for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, y = top + 6 + Math.floor(i / 2) * (h / (n / 2 + 1)), x = 60 + side * (10 + stage * 4); parts.push(`<path class="trunk" d="M60 ${y + 6}Q${60 + side * 4} ${y} ${x} ${y - 4}"/>`, `<circle class="${i < strands ? 'leaf' : 'leaf dim'}" cx="${x}" cy="${y - 6}" r="${5 + stage}"/>`); }
      parts.push(`<circle class="leaf" cx="60" cy="${top}" r="${r}"/>`);
      if (stage === 4) [[50, top - 2], [68, top + 4], [58, top + 10]].forEach(([x, y]) => parts.push(`<circle class="fruit" cx="${x}" cy="${y}" r="3.5"/>`));
    }
    return `<svg class="sprout" data-stage="${stage}" viewBox="0 0 120 100" role="img" aria-label="${rankName()}">${parts.join('')}</svg>`;
  }
  /* state of a topic on the library path: locked, recommended, in progress, mastered, time to review */
  const mapState = (x, rec) => { const r = S.topic[x.id]; return r?.mastered ? (r.due <= today() ? 'due' : 'mastered') : r?.assumed ? 'mastered' : r?.hist.length ? 'progress' : rec.has(x.id) ? 'rec' : x.need.some(n => !C.known(S, n)) ? 'locked' : 'open'; };

  /* Today: the topic being learned as one clear card. The ring is honest progress towards mastery: right answers among the last 8 (mastery needs 7) */
  const ring = (n, m) => `<svg class="ring" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18" class="rb"/>${n ? `<circle cx="22" cy="22" r="18" class="rf" stroke-dasharray="${(113 * n / m).toFixed(0)} 113"/>` : ''}<text x="22" y="26">${n}/${m}</text></svg>`;
  const nowCard = x => {
    const h = (S.topic[x.id]?.hist || []).slice(-8), ok = h.filter(Boolean).length, p = (Value.profile[x.id] || 0) + (Value.literacy[x.id] || 0);
    const val = S.goal.includes('ent') && p ? fmt(`+${p.toFixed(1)} ${t('pts')} ${t('ent')} · ~${Value.hours(x)} ${t('hrs')}`) : '';
    return `<button type="button" class="now" data-action="topic" data-arg="${esc(x.id)}" data-testid="now-topic" aria-label="${esc(t('nowH') + ': ' + tx(x.name) + ', ' + ok + '/8')}">${ring(ok, 8)}<span class="tx"><small>${t('nowH')}</small><strong>${esc(tx(x.name))}</strong>${val ? `<em>${val}</em>` : ''}</span><span class="arr" aria-hidden="true">›</span></button>`;
  };
  const tile = (big, label, pct, id) => `<div data-testid="${id}"><b>${big}</b><small>${label}</small><i><u style="width:${Math.max(0, Math.min(100, pct))}%"></u></i></div>`;
  /* settings sit behind a gear at the top of Today and Progress: language, theme and the backup are one tap away */
  const gearBtn = () => btn('nav', ICONS.gear, 'settings', `class="gear" data-testid="nav-settings" aria-label="${t('settingsH')}"`);
  const mockDue = () => { if (!S.goal.includes('ent')) return false; const last = S.exams.filter(e => e.kind === 'prof').at(-1); return !last || C.daysBetween(last.date, today()) >= 7; };
  function go(name, extra = {}) { clearInterval(timer); if (run) run.live = false; view = { name, ...extra }; render(); window.scrollTo(0, 0); }
  /* theme: the learner's pick, or the phone's setting when there is none */
  function applyTheme() {
    const d = document.documentElement;
    if (S.theme) d.dataset.theme = S.theme; else delete d.dataset.theme;
    const dark = S.theme ? S.theme === 'dark' : window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
    document.querySelectorAll('meta[name=theme-color]').forEach(m => { m.content = dark ? '#0e1613' : '#f1f8f4'; if (S.theme) m.removeAttribute('media'); });
  }
  /* first run: language, then the intro with the theme step, then setup. The tour comes the first time Today is shown */
  function introNext() {
    if (S.ui && !S.intro && !Intro.isOpen()) Intro.start({ lang: li(), theme: S.theme, setTheme: v => { S.theme = v; applyTheme(); }, done: v => { S.theme = v; S.intro = true; save(); render(); } });
    else if (S.intro && S.ready && !S.toured && view.name === 'today' && !Intro.isOpen()) setTimeout(() => { if (!S.toured && view.name === 'today' && !Intro.isOpen()) Intro.tour(li(), () => { S.toured = true; save(); }); }, 450);
  }
  function render() {
    applyTheme();
    if (S.ui && S.ready) Value.setPace(C.speed(S));
    document.documentElement.lang = S.ui || 'ru';
    document.body.dataset.view = !S.ui ? 'lang' : !S.ready && view.name !== 'quiz' ? 'setup' : view.name;
    $nav.hidden = !S.ready || view.name === 'quiz';
    /* a tap on "sure", a hint or "more examples" redraws the screen: what is already typed must stay */
    const box = $app.querySelector('[name=v]:not([disabled]), [name=note]'), typedIn = box && box.value, key = view.name === 'quiz' ? run && run.items[run.i] : view.id, same = key && key === render.key;
    render.key = key;
    $app.innerHTML = !S.ui ? langView() : view.name === 'quiz' ? (run && run.live ? quizView() : '') : !S.ready ? setupView() : Views[view.name]();
    if (same && typedIn) { const el = $app.querySelector(`[name=${box.name}]:not([disabled])`); if (el) el.value = typedIn; }
    $nav.innerHTML = ['today', 'lib', 'exam', 'planTab', 'progress'].map(n => btn('nav', `${ICONS[n]}<span>${t(n)}</span>`, n, `data-testid="nav-${n}" aria-label="${t(n)}" ${n === 'exam' ? `class="center" ${S.ready && mockDue() ? 'data-due="true"' : ''}` : ''} ${view.name === n ? 'aria-current="page"' : ''}`)).join('');
    introNext();
  }
  const langView = () => `<h1>Matesha</h1><p>Выбери язык / Тілді таңда / Choose a language</p>${btn('lang', 'Русский', 'ru')}${btn('lang', 'Қазақша', 'kk')}${btn('lang', 'English', 'en')}`;
  const field = (label, html) => `<p><label>${label}<br>${html}</label></p>`;
  /* setup: first run is four short steps (one question each, like the intro); editing later shows the same blocks on one page.
     Every choice is a real form input (radio/checkbox styled as chips and cards), so the submit handler and stored fields stay the same */
  const GOAL_ICON = {
    gaps: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" stroke-dasharray="2.6 2.4"/>',
    ent: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8.5 11l2.2 2.2L15.5 8.5M8 17h8"/>',
    uni: '<path d="M15 4c-2-1-3.5.5-4 3l-2 10c-.5 2.5-2 4-4 3"/><path d="M7 11h7"/><path d="M17 12l3 5m0-5l-3 5"/>'
  };
  const inDays = d => { const n = C.daysBetween(today(), d); if (!(n >= 0)) return ''; return [Gen.pl(n, 'день', 'дня', 'дней').replace(/^/, 'через '), `${n} күннен кейін`, `in ${n} day${n === 1 ? '' : 's'}`][li()]; };
  let setupStep = 0;
  const setupView = () => {
    const edit = S.level !== null || S.xp, mins = [...new Set([15, 30, 45, 60, 90, S.minutes])].sort((a, b) => a - b);
    const chip = (name, v, on, label, cls = '') => `<label class="chip ${cls}"><input type="radio" name="${name}" value="${v}" ${on ? 'checked' : ''}><span>${label}</span></label>`;
    const steps = [
      `<div class="s-hero" aria-hidden="true">${sprout()}<b class="s-tag" data-tag>${esc(S.name)}</b></div>
       <label class="s-q" for="s-name">${t('name')}</label><input id="s-name" class="s-big" name="name" maxlength="20" required autocomplete="off" value="${esc(S.name)}" data-testid="setup-name">`,
      `<h2 class="s-q">${t('gradeQ')}</h2><div class="chips grades" role="radiogroup">${[4, 5, 6, 7, 8, 9, 10, 11].map(g => chip('grade', g, g === S.grade, g)).join('')}${chip('grade', 12, S.grade === 12, t('uniG'), 'wide')}</div>`,
      `<h2 class="s-q">${t('goalQ')}</h2><div class="goals">${['gaps', 'ent', 'uni'].map(g => `<label class="goal"><input type="checkbox" name="goal" value="${g}" ${S.goal.includes(g) ? 'checked' : ''}><svg class="gi" viewBox="0 0 24 24" aria-hidden="true">${GOAL_ICON[g]}</svg><span>${t('g_' + g)}</span><svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg></label>`).join('')}</div>`,
      `<h2 class="s-q">${t('whenQ')}</h2>
       <label class="s-sub" for="s-date">${t('deadline')}</label><div class="s-date"><input id="s-date" class="s-big" type="date" name="deadline" required min="${today()}" value="${S.deadline}"><small data-days>${inDays(S.deadline)}</small></div>
       <p class="s-sub">${t('minutes')}</p><div class="chips mins" role="radiogroup" aria-label="${t('minutes')}">${mins.map(m => chip('minutes', m, m === S.minutes, `<b>${m}</b> ${t('min')}`)).join('')}</div>
       <details class="more" data-testid="setup-more" ${edit ? 'open' : ''}><summary>${t('moreSet')}</summary>
       ${field(t('perWeek'), `<select name="perWeek">${[3, 5, 7].map(n => `<option ${n === S.perWeek ? 'selected' : ''}>${n}</option>`).join('')}</select>`)}
       ${field(t('target'), `<input type="number" name="target" min="5" max="50" value="${S.target}">`)}
       ${field(t('alarmAt'), `<input type="time" name="alarmAt" value="${S.alarmAt}">`)}${LN() ? `<label><input type="checkbox" name="remind" data-testid="remind" ${S.remind !== false ? 'checked' : ''}> ${t('remindOn')}</label>` : ''}
       ${field(t('why'), `<input name="why" maxlength="200" value="${esc(S.why)}">`)}</details>`
    ];
    if (edit) return `<h1>${t('setup')}</h1><form data-form="setup" class="setup flat">${steps.map(s => `<section class="s-step">${s}</section>`).join('')}
      <div class="s-bar"><button data-testid="save-setup">${t('save')}</button><button type="button" data-action="cancelSetup" data-testid="cancel-setup">${t('cancel')}</button></div></form>`;
    const k = setupStep = Math.min(setupStep, steps.length - 1);
    return `<form data-form="setup" class="setup steps" data-step="${k}" novalidate>
      <div class="s-top"><button type="button" class="s-back" data-action="setupGo" data-arg="-1" aria-label="${t('back')}" ${k ? '' : 'hidden'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><div class="i-dots">${steps.map((_, i) => `<u data-s="${i < k ? 'done' : i === k ? 'now' : ''}"><b></b></u>`).join('')}</div></div>
      <div class="s-view"><div class="s-track" style="--k:${k}">${steps.map((s, i) => `<section class="s-step${i === k ? ' on' : ''}" ${i === k ? '' : 'inert aria-hidden="true"'}>${s}</section>`).join('')}</div></div>
      <div class="s-bar"><button data-testid="${k === steps.length - 1 ? 'save-setup' : 'setup-next'}">${t(k === steps.length - 1 ? 'save' : 'next')}</button></div></form>`;
  };
  /* move between setup steps without re-rendering, so typed values stay. Forward only when the current step is valid */
  function setupGo(dir) {
    const f = document.querySelector('form.setup.steps'); if (!f) return;
    const steps = [...f.querySelectorAll('.s-step')], k = +f.dataset.step, n = Math.max(0, Math.min(steps.length - 1, k + dir));
    if (dir > 0) { const bad = [...steps[k].querySelectorAll('input')].find(i => !i.checkValidity()); if (bad) { bad.reportValidity(); bad.classList.remove('shake'); void bad.offsetWidth; bad.classList.add('shake'); return; } }
    setupStep = n; f.dataset.step = n;
    f.querySelector('.s-track').style.setProperty('--k', n);
    steps.forEach((s, i) => { s.classList.toggle('on', i === n); s.inert = i !== n; s.setAttribute('aria-hidden', String(i !== n)); });
    f.querySelectorAll('.i-dots u').forEach((u, i) => u.dataset.s = i < n ? 'done' : i === n ? 'now' : '');
    f.querySelector('.s-back').hidden = !n;
    const b = f.querySelector('.s-bar button'), last = n === steps.length - 1;
    b.textContent = t(last ? 'save' : 'next'); b.dataset.testid = last ? 'save-setup' : 'setup-next';
    if (n === 0) setTimeout(() => f.querySelector('#s-name')?.focus({ preventScroll: true }), 420);
  }
  document.addEventListener('input', e => {
    if (e.target.id === 's-name') { const g = document.querySelector('[data-tag]'); if (g) g.textContent = e.target.value; }
    if (e.target.id === 's-date') { const g = document.querySelector('[data-days]'); if (g) g.textContent = inDays(e.target.value); }
  });

  /* after 23:00 and before 5:00 the app suggests sleep: memory needs it more than one more session */
  const late = () => { const h = new Date().getHours(); return h >= 23 || h < 5; };
  const lastDay = () => Object.keys(S.days).sort().pop();
  const away = () => (lastDay() ? C.daysBetween(lastDay(), today()) : 0);
  const rankName = () => t('r' + C.stage(masteredCount()));
  function startDaily() {
    const m = C.mission(S.minutes, away()), path = route();
    const current = path[0]?.id;
    const reviewIds = due().length ? due() : Object.keys(S.topic).filter(id => S.topic[id].mastered);
    // spaced review first: it is the most useful part and the one a tired learner skips
    /* a new topic starts with a check of its base: two tasks on the weakest prerequisite, if there is one */
    const isNew = current && !(S.topic[current]?.hist.length), base = isNew && C.rootGap(S, TOPICS, current);
    const items = [...cycle(reviewIds, Math.min(m.review, Math.max(3, reviewIds.length * 2))), ...S.mistakes.slice(0, 2).map(id => typed(id, { fix: true })), ...(base && G[base] ? cycle([base], 2) : []), ...cycle(current ? [current] : [], m.learn), ...cycle(weak().filter(id => id !== current), m.weak)];
    if (!items.length) items.push(...cycle(TOPICS.filter(x => playable(x.id)).map(x => x.id), 8));
    const mr = S.mockRetry;
    if (mr && Array.isArray(mr.ids) && typeof mr.date === 'string' && mr.date <= today()) { items.unshift(...mr.ids.filter(id => G[id]).slice(0, 4).map(id => typed(id, { fix: true }))); S.mockRetry = null; }
    const tp = [...reviewIds, ...weak()].find(id => window.Traps.can(id, hasErr)), tr = tp && trap(tp);
    if (tr) items.splice(Math.min(items.length, 3), 0, tr);   // one trap a day keeps the typical slips in sight
    startRun('daily', items, { lesson: current && !(S.topic[current]?.hist.length) ? current : null });
  }
  // the short session: a little review, the next topic, one own mistake
  function startQuick() {
    const current = route()[0]?.id, old = due().length ? due() : Object.keys(S.topic).filter(id => S.topic[id].mastered);
    const items = [...S.mistakes.filter(id => id !== current).slice(0, 1).map(id => typed(id, { fix: true })), ...cycle(old, 3)];
    items.push(...cycle(current ? [current] : TOPICS.filter(x => playable(x.id)).map(x => x.id), 8 - items.length));
    startRun('daily', items, { lesson: current && !(S.topic[current]?.hist.length) ? current : null });
  }
  /* exam tactics: what the clock and the blanks say after a mock */
  function tactics() {
    const budget = 120, spent = run.items.map((it, i) => ({ id: it.id, sec: Math.round(it.sec || 0), ok: Exam.points(it, run.answers[i]) === Exam.max(it), blank: run.answers[i] === undefined || run.answers[i] === null }));
    const done = spent.filter(x => x.sec), avg = done.length ? Math.round(done.reduce((s, x) => s + x.sec, 0) / done.length) : 0;
    const slow = spent.filter(x => x.sec > budget && !x.ok).sort((a, b) => b.sec - a.sec).slice(0, 3), blank = spent.filter(x => x.blank).length;
    // minutes sunk past 3 minutes into tasks that still were not solved: what deferring would have saved
    const sunk = Math.round(spent.filter(x => !x.ok && x.sec > SKIP_AT).reduce((s, x) => s + x.sec - SKIP_AT, 0) / 60);
    const blocks = run.exam === 'lit' ? [] : ['single', 'high', 'context', 'multi', 'match'].map(b => { const ix = run.items.map((it, i) => i).filter(i => (run.items[i].block || 'single') === b); if (!ix.length) return null;
      const sec = Math.round(ix.reduce((s, i) => s + (run.items[i].sec || 0), 0) / ix.length), pts = ix.reduce((s, i) => s + Exam.points(run.items[i], run.answers[i]), 0), mx = ix.reduce((s, i) => s + Exam.max(run.items[i]), 0);
      return [t('bl_' + b), `${sec > budget ? '<strong>' : ''}${mmss(sec)}${sec > budget ? '</strong>' : ''}`, `${pts}/${mx}`]; }).filter(Boolean);
    return `<section data-testid="tactics"><h2>${t('tacticsH')}</h2><p>${t('avgTime')}: ${avg} ${t('sec')} (${t('budget')} ${budget})</p>
      ${blank ? `<p>${t('blanks')}: ${blank}. ${t('noBlank')}</p>` : ''}
      ${blocks.length ? `<div data-testid="time-blocks">${table([t('blockH'), t('avgShort'), t('points')], blocks)}</div>` : ''}
      ${sunk ? `<p data-testid="sunk"><strong>${t('sunkA')} ${sunk} ${t('minShort')}</strong> ${t('sunkB')}</p>` : ''}
      ${slow.length ? `<p>${t('slowH')}</p><ul>${slow.map(x => `<li>${topicBtn(x.id)} ${x.sec} ${t('sec')}</li>`).join('')}</ul>` : ''}<p><small>${t('skipRule')}</small></p></section>`;
  }
  const startRun = (kind, items, meta = {}) => { go('quiz'); run = { kind, items, i: 0, ok: 0, done: null, hint: 0, step: 0, at: Date.now(), live: true, answers: [], picked: {}, ...meta }; render(); };
  const savePlan = () => { const p = C.plan(S, route(), today()); S.plan = { start: today(), until: S.deadline, ids: p.weeks.flatMap(w => w.ids) }; save(); };

  /* placement: up to 6 tasks per grade, multiple choice */
  const GRADES = [...new Set(TOPICS.filter(x => G[x.id]).map(x => x.g))].sort((a, b) => a - b);
  function gradeItems(g) {
    const ids = TOPICS.filter(x => x.g === g && G[x.id]).sort((a, b) => b.core - a.core).map(x => x.id);
    return Array.from({ length: Math.min(6, Math.max(3, ids.length)) }, (_, i) => make(ids[i % ids.length], 4, { grade: g }));
  }
  function startPlacement() {
    const start = Math.max(GRADES[0], Math.min(S.grade - 1, GRADES[GRADES.length - 1]));
    startRun('placement', gradeItems(start), { results: {}, start, seen: {} });
  }
  function finishPlacement() {
    const level = C.placementLevel(run.results);
    for (const x of TOPICS.filter(x => G[x.id])) {
      const seen = run.seen[x.id], r = C.rec(S, x.id);
      if (r.mastered) continue;
      // tested topics follow the answers; untested ones below the level are trusted until a mistake shows up
      r.assumed = seen ? seen.every(Boolean) && x.g <= level : x.g <= level;
    }
    S.level = level; S.ready = true;
    const seen = Object.fromEntries(Object.entries(run.seen).map(([id, a]) => [id, a.every(Boolean)]));
    S.diag = [...S.diag, { date: today(), level, seen }].slice(-12);
    savePlan();
  }

  /* faded worked example in a new topic: the lesson shows a full example, then the first task comes with all steps
     but the last, the next with the first half, then none. A step fades only after a right answer without help.
     A task solved with shown steps counts as helped, so it does not count toward mastery */
  /* the UNT is taken in one language, lessons are often in the other: the same task can be shown in the second
     language (ru ↔ kk; English users see Russian). Terms are learned in both, nothing is translated by guesswork */
  const altIdx = () => (li() === 0 ? 1 : 0);
  const altLang = it => (!run || ['exam', 'placement'].includes(run.kind) || !Array.isArray(it.q) || !it.q[altIdx()] || it.q[altIdx()] === tx(it.q) ? ''
    : run.alt ? `<p data-testid="alt-q" lang="${LANGS[altIdx()]}"><small>${Array.isArray(topic(it.id)?.name) ? `<strong>${esc(topic(it.id).name[altIdx()])}</strong> · ` : ''}${fmt(it.q[altIdx()])}</small></p>` : `<p>${btn('alt', t('altLang'), '', 'data-testid="alt" class="link"')}</p>`);
  const scaf = it => {
    if (it.easy && run && !['placement', 'exam'].includes(run.kind) && it.steps && it.steps.length >= 2) return 1;   // the smaller step: the first move is given
    if (!run || run.lesson !== it.id || ['placement', 'exam', 'prove'].includes(run.kind) || C.known(S, it.id) || !it.steps || it.steps.length < 2) return 0;
    const lvl = run.fade || 1, n = it.steps.length;
    return lvl === 1 ? n - 1 : lvl === 2 ? Math.floor(n / 2) : 0;
  };
  function submit(input) {
    if (typeof input === 'string') { input = input.trim(); if (!input) return; }
    const it = run.items[run.i];
    if (run.done) return;
    if (run.kind === 'exam') { it.sec = (it.sec || 0) + (Date.now() - run.at) / 1000; run.answers[run.i] = input; return advance(); }
    const ok = input !== null && C.check(it, input), helped = run.hint > 0;
    if (run.kind !== 'placement' && scaf(it)) { run.hint = Math.max(run.hint, 1); if (ok && !helped) run.fade = (run.fade || 1) + 1; }
    run.done = { ok, input, conf: input !== null ? run.conf : null };
    if (ok) run.ok++;
    run.row = ok ? 0 : (run.row || 0) + 1;   // misses in a row: after 3 the app offers a break, another explanation or a smaller step
    if (run.kind !== 'placement') C.log(S, today(), ok, (Date.now() - run.at) / 1000, run.hint > 0);
    if (run.kind === 'placement') { (run.seen[it.id] ||= []).push(ok); const r = (run.results[it.grade] ||= { ok: 0, n: 0 }); r.n++; if (ok) r.ok++; return advance(); }
    const before = C.rec(S, it.id);
    before.sec = (before.sec || 0) + Math.min(180, Math.round((Date.now() - run.at) / 1000)); before.n = (before.n || 0) + 1;
    if (before.mastered && before.due <= today()) { S.review.n++; if (ok && !run.hint) S.review.ok++; }
    if (!ok && input !== null) { const w = it.wrong.find(([v]) => C.check({ ...it, a: v }, input)); if (w && I18N.has('e_' + w[1])) S.errKinds[w[1]] = (S.errKinds[w[1]] || 0) + 1; }
    const r = C.answer(S, it.id, ok, run.hint > 0, today(), it.kind);
    if (!ok) r.assumed = false;
    /* metacognition: confidence is compared with the result. A confident error is the most useful one to fix,
       so it goes to the front of the notebook and comes up first in the next session */
    const cf = run.done.conf;
    if (cf) { S.calib[cf].n++; if (ok) S.calib[cf].ok++; }
    C.notebook(S, it.id, { ok, hint: run.hint > 0, sure: cf === 'sure', fix: it.fix });
    save(); render();
  }
  /* a flash card's "I knew it" is confirmed by one task: self-rating alone tends to overestimate what is known */
  const setCard = (id, knew) => { const box = knew ? Math.min((S.cards[id]?.box ?? -1) + 1, 4) : 0; S.cards[id] = { box, due: C.addDays(today(), knew ? C.INTERVALS[box] : 1) }; save(); };
  function advance() {
    run.done = null; run.hint = 0; run.step = 0; run.tag = null; run.conf = null; run.other = false; run.i++; run.at = Date.now();
    if (run.kind === 'cardcheck' && run.i >= run.items.length) { setCard(run.card, run.items[0] && run.ok > 0); run.live = false; return go('cards'); }
    if (run.i < run.items.length) return render();
    if (run.kind === 'placement') {
      const next = C.placementNext(run.results, run.start, GRADES);
      if (next !== null) { run.items.push(...gradeItems(next)); return render(); }
      finishPlacement(); return go('report');
    }
    finish();
  }
  function finish() {
    clearInterval(timer);
    run.i = run.items.length;
    if (run.kind === 'exam') {
      run.score = run.items.reduce((s, it, i) => s + Exam.points(it, run.answers[i]), 0);
      run.max = run.items.reduce((s, it) => s + Exam.max(it), 0);
      run.ok = run.items.filter((it, i) => Exam.points(it, run.answers[i]) === Exam.max(it)).length;
      const kindAt = i => (run.exam === 'lit' ? 'single' : run.items[i].block || (i < 25 ? 'single' : i < 30 ? 'context' : i < 35 ? 'multi' : 'match')), byType = {};
      run.items.forEach((it, i) => { const b = (byType[kindAt(i)] ||= [0, 0]); b[0] += Exam.points(it, run.answers[i]); b[1] += Exam.max(it); });
      const lost = (it, i) => (it.parts || [it]).filter((p, j) => (it.parts ? (run.answers[i] || [])[j] !== p.a : Exam.points(it, run.answers[i]) < Exam.max(it))).map(p => p.id);
      const missed = [...new Set(run.items.flatMap((it, i) => lost(it, i)))];
      if (run.answers.some(x => x !== undefined && x !== null && x !== '' && !(Array.isArray(x) && !x.length))) S.exams = [...S.exams, { date: today(), kind: run.exam, ctx: run.items.find(x => x.ctx)?.ctx, score: run.score, max: run.max, pred: run.exam === 'prof' ? Math.round(Ready.profile(S, today()).topics * 10) / 10 : null, byType, missed, knownMissed: missed.filter(id => S.topic[id]?.mastered),
        blank: run.items.filter((it, i) => run.answers[i] == null || (Array.isArray(run.answers[i]) && !run.answers[i].length)).length, slow: run.items.filter(it => (it.sec || 0) > Ready.SEC_BUDGET).length }].slice(-30);
      // a mock shows where points really leak: a missed topic returns to the route or comes up for review
      run.items.forEach((it, i) => (it.parts || [it]).forEach((p, j) => {
        const rec = S.topic[p.id], missed = it.parts ? (run.answers[i] || [])[j] !== p.a : Exam.points(it, run.answers[i]) < Exam.max(it);
        if (rec && missed) { rec.assumed = false; if (rec.mastered) rec.due = today(); }
      }));
      // the missed topics come back once more the day after tomorrow: a delayed second look holds better than a review right away
      if (run.exam === 'prof' || run.exam === 'lit') S.mockRetry = { date: C.addDays(today(), 2), ids: missed.filter(id => G[id]).slice(0, 6) };
      // exam mistakes go to the notebook
      run.items.forEach((it, i) => { if (Exam.points(it, run.answers[i]) < Exam.max(it) && G[it.id] && !S.mistakes.includes(it.id)) S.mistakes.push(it.id); });
    }
    run.pct = Math.round(100 * (run.kind === 'exam' ? run.score / run.max : run.ok / run.items.length));
    if (run.kind === 'weekly') S.lastCheck = today();
    // a topic the learner already knows can be skipped after 4 right answers out of 5
    if (run.kind === 'prove' && run.ok >= 4) C.rec(S, run.topic).assumed = true;
    if (run.kind === 'daily' && run.ok >= Math.ceil(run.items.length / 4)) { S.days[today()] = true; S.xp += 20; }
    if (run.kind === 'boss' && run.pct >= 80) { S.bosses[run.grade] = run.pct; S.xp += 100; }
    S.history = [...S.history, { date: today(), kind: run.kind, pct: run.pct }].slice(-60);
    save(); render();
  }

  function quizView() {
    if (run.i >= run.items.length) {
      const bad = weak()[0], gap = bad && C.rootGap(S, TOPICS, bad);
      return `<h1>${t('score')}: ${run.pct}% (${run.ok}/${run.items.length})</h1>
        ${run.kind === 'exam' ? `<p>${t('points')}: ${run.score}/${run.max}${run.exam === 'prof' ? ` · ${t('goalScore')}: ${S.target}` : ''}</p>` : ''}
        ${run.kind === 'exam' ? tactics() : ''}${gap ? `<p>${t('rootGap')} ${btn('topic', tx(topic(gap).name), gap)}</p>` : ''}${run.kind === 'daily' && S.days[today()] ? `<p data-testid="day-done">${t('dayCounted')}</p>` : ''}${!['exam', 'placement'].includes(run.kind) && run.ok < run.items.length && S.mistakes.length ? `<p>${btn('fix', t('fixAll'), '', 'data-testid="fix-now"')}</p>` : ''}${btn('nav', t('finish'), run.kind === 'exam' ? 'exam' : 'today', 'data-testid="done"')}`;
    }
    const it = run.items[run.i], x = topic(it.id), a = run.done, silent = ['placement', 'exam', 'prove'].includes(run.kind);
    const head = `<p>${run.i + 1} / ${run.items.length} ${run.kind === 'exam' ? `<span id="clock">${clock()}</span> · <span id="taskclock" data-testid="taskclock">${taskClock()}</span>` : ''}</p>${run.kind === 'exam' ? `<p id="skipnudge" data-testid="skipnudge" ${taskSec() > SKIP_AT ? '' : 'hidden'}><small>${t('skipNudge')}</small></p>` : ''}${run.kind === 'exam' && run.i < run.items.length - 1 ? `<p>${btn('later', t('later'), '', 'data-testid="later"')}</p>` : ''}<progress max="${run.items.length}" value="${run.i}"></progress>${run.items[run.i].level === 'high' ? `<p data-testid="level-high"><small>${t('lvlHigh')}</small></p>` : ''}`;
    const tail = `<p>${run.kind === 'placement' && !S.ready ? '' : btn('leave', t('leave'))}</p>`;
    if (it.type === 'match') return `${head}<h2>${t('matchQ')}</h2><form data-form="match">${it.parts.map((p, i) => `<p><label>${fmt(tx(p.q))}<br><select name="m${i}" required><option value="">?</option>${it.options.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select></label></p>`).join('')}<button data-testid="submit">${t('next')}</button></form>${btn('skip', t('dunno'), '', 'data-testid="skip"')}${tail}`;
    if (it.type === 'multi') return `${head}<h2>${t('multiQ')}</h2><p data-testid="question">${fmt(tx(it.q))}</p><form data-form="multi">${it.options.map(o => `<p><label><input type="checkbox" name="o" value="${esc(o)}"> ${fmt(o)}</label></p>`).join('')}<button data-testid="submit">${t('next')}</button></form>${btn('skip', t('dunno'), '', 'data-testid="skip"')}${tail}`;
    const intro = !silent && run.lesson === it.id && !a ? (() => { const ex = window.Tidy.tidy(G[it.id](seeded(1))); return `<details ${run.i === 0 ? 'open' : ''}><summary>${tx(x.name)}</summary><p>${fmt(tx(x.rule))}</p><p>${esc(tx(x.simple))}</p><p>${esc(lib(x.id))}</p><h3>${t('example')}</h3><p>${fmt(tx(ex.q))}</p>${figure(ex)}${ex.steps.map(v => `<p>${fmt(tx(v))}</p>`).join('')}<p>= ${fmt(ex.a)}</p></details>`; })() : '';
    const keys = it.type === 'num' && !a ? `<div data-block="keys" aria-label="${t('keysH')}">${[['−', 'minus'], ['/', 'frac'], [',', 'comma'], [';', 'semi']].map(([k, n]) => btn('key', k, k, `data-testid="key-${n}"`)).join('')}</div>` : '';
    const input = a && it.options ? `<p data-testid="yours">${t('yours')}: ${a.input === null ? '—' : optionLabel(a.input)}</p>` : it.options ? it.options.map((o, i) => btn('pick', optionLabel(o), i, `data-testid="option" ${a ? 'disabled' : ''}`)).join(' ')
      : `<form data-form="answer"><input name="v" maxlength="40" autocomplete="off" inputmode="text" required aria-label="${t('yours')}" ${a ? `disabled value="${esc(a.input)}"` : ''} data-testid="answer">${a ? '' : `<button>${t('check')}</button>`}</form>${keys}`;
    const sc = a ? 0 : scaf(it), shownSteps = sc ? `<div data-block="scaffold" data-testid="scaffold"><p><small>${t('scafH')}</small></p><ol>${it.steps.slice(0, sc).map(v => `<li>${fmt(tx(v))}</li>`).join('')}<li>…</li></ol></div>` : '';
    const hints = a ? '' : [run.hint >= 1 ? `<p>${fmt(tx(x.rule))}</p><p>${esc(lib(x.id))}</p>` : '', run.hint >= 2 && it.steps[0] ? `<p>${fmt(tx(it.steps[0]))}</p>` : ''].join('');
    return `${head}${intro}${silent ? '' : `<p><small>${tx(x.name)}${it.kind ? ` · ${t('k_' + it.kind)}` : ''}</small></p>`}<p data-testid="question">${fmt(tx(it.q))}</p>${altLang(it)}${figure(it)}
      ${shownSteps}${a || silent || it.kind === 'check' ? '' : `<div data-block="conf" role="group" aria-label="${t('confQ')}"><small>${t('confQ')}</small> ${['sure', 'unsure'].map(c => btn('conf', t('conf_' + c), c, `data-testid="conf-${c}" aria-pressed="${run.conf === c}"`)).join(' ')}</div>`}
      <div data-block="answer" role="group" data-count="${it.options ? it.options.length : 0}">${input}</div>${hints}
      ${a ? `<div data-block="result" data-ok="${a.ok}"><p role="status" data-testid="result"><strong>${t('resultH')}: ${a.ok ? t('right') : (it.kind === 'check' ? t('wrongShort') : `${t('wrong')} ${optionLabel(it.a)}`)}</strong>${it.kind === 'check' ? `<br>${t(it.a === 'yes' ? 'checkYes' : 'checkNo')}` : ''}${a.conf === 'sure' && !a.ok ? `<br><span data-testid="conf-note">${t('confWrong')}</span>` : a.conf === 'unsure' && a.ok ? `<br><span data-testid="conf-note">${t('confLucky')}</span>` : ''}</p></div>
        ${!a.ok && run.row >= 3 && !silent ? `<div data-block="stuck" data-testid="stuck"><p>${t('stuckQ')}</p><p>${btn('pause', t('pause'), '', 'data-testid="pause"')} ${btn('otherWay', t('otherWay'), '', 'data-testid="other-way"')} ${btn('easier', t('smallStep'), '', 'data-testid="small-step"')}</p></div>` : ''}
        <div data-block="next">${btn('advance', t('next'), '', 'data-testid="next"')}</div>
        <div data-block="review">${run.other && !a.ok ? otherWay(x) : ''}${a.ok ? solution(it) : review(it, x, a)}</div>
        ${silent || ['trap', 'check'].includes(it.kind) || !['num', 'choice', 'set'].includes(it.type) ? '' : `<p class="social" data-testid="social">${btn('explain', t('explainFriend'), '', 'class="link" data-testid="explain"')} ${btn('together', t('together'), '', 'class="link" data-testid="together"')}</p>`}`
      : `<div data-block="secondary">${silent ? '' : btn('hint', t('hint'))} ${btn('skip', t('dunno'), '', 'data-testid="skip"')}</div>`}
      <div data-block="exit">${run.kind === 'placement' && !S.ready ? '' : btn('leave', t('leave'))}</div>`;
  }
  const why = id => { const w = root_Why[id]; if (!w) return null; const i = Math.max(0, LANGS.indexOf(S.ui || 'ru')); return [w[i], w[3 + i]]; };
  /* another way in, after several misses: the plain-words version, why it works and one worked example with other numbers */
  const otherWay = x => { const ex = window.Tidy.tidy(G[x.id](seeded(7 + (run.i || 0)))), w = why(x.id);
    return `<section data-testid="other"><h2>${t('otherH')}</h2><p>${esc(tx(x.simple))}</p>${w ? `<p>${esc(w[0])}</p>` : ''}<p><strong>${t('example')}:</strong> ${fmt(tx(ex.q))}</p>${figure(ex)}<ol>${ex.steps.map(v => `<li>${fmt(tx(v))}</li>`).join('')}</ol><p>= ${fmt(ex.a)}</p></section>`; };
  const solution = it => (it.steps.length ? `<details><summary>${t('solution')}</summary>${it.steps.map(v => `<p>${fmt(tx(v))}</p>`).join('')}</details>` : '');
  /* a wrong answer is taken apart: what probably happened, then the solution one step at a time, then a twin task */
  function review(it, x, a) {
    const hit = a.input !== null && it.wrong.find(([v]) => C.check({ ...it, a: v }, a.input));
    const cause = hit && I18N.has('e_' + hit[1]) ? hit[1] : null;
    const steps = [`${t('rule')}: ${fmt(tx(x.rule))}`, ...(why(x.id) ? [`${t('whyH')}: ${esc(why(x.id)[0])}`] : []), `${t('method')}: ${esc(lib(x.id))}`, ...it.steps.map(v => fmt(tx(v))), `${t('answerW')}: ${optionLabel(it.a)}`];
    const shown = Math.min(run.step + 1, steps.length);
    return `<section data-testid="review"><h2>${t('reviewT')}</h2>
      ${a.input === null ? '' : `<p>${t('yours')}: ${/^(yes|no|e:)/.test(String(a.input)) ? optionLabel(a.input) : esc(a.input)}</p>`}
      ${cause ? `<p><strong>${t('e_' + cause)}</strong>${lessonOf(it.id) ? ` ${lessonBtn(it.id, cause, SL.words.watch[li()])}` : ''}</p>` : a.input === null ? '' : run.tag ? `<p>${t('tag_' + run.tag)}</p>` : `<p>${t('whereQ')} ${['read', 'rule', 'calc'].map(k => btn('tag', t('s_' + k), k)).join(' ')}</p>`}
      <ol>${steps.slice(0, shown).map(v => `<li>${v}</li>`).join('')}</ol>
      ${shown < steps.length ? btn('step', t('nextStep'), '', 'data-testid="step"') : ''}
      ${run.kind === 'exam' || run.kind === 'prove' ? '' : `${btn('twin', t('twin'), '', 'data-testid="twin"')} ${it.kind === 'trap' ? '' : btn('easier', t('easier'), '', 'data-testid="easier"')}`}</section>`;
  }

  /* badges reward shown knowledge, never days in a row: mastery across strands and a mock better than the one before */
  const badges = () => { const m = masteredCount(), strands = Object.keys(STRANDS).filter(sid => TOPICS.some(x => x.s === sid && S.topic[x.id]?.mastered)).length, ms = S.exams.filter(e => e.kind === 'prof' && e.max), up = ms.some((e, i) => i && e.score / e.max > ms[i - 1].score / ms[i - 1].max); return [['b_first', m >= 1], ['b_five', m >= 5], ['b_fifteen', m >= 15], ['b_strands', strands >= 3], ['b_mockUp', up], ['b_fix', S.fixed >= 10], ['b_boss', Object.keys(S.bosses).length >= 1], ['b_teach', Object.keys(S.notes).length >= 5]]; };
  const bossReady = g => { const core = TOPICS.filter(x => x.g === g && x.core && G[x.id]); return core.length && core.every(x => C.known(S, x.id)); };

  const topicBtn = id => btn('topic', tx(topic(id).name), id);
  /* sketchnote lessons (lessons.js): drawn over the current screen, so a run in progress is never lost */
  const SL = window.SketchLessons, lessonOf = id => (SL && window.Sketch ? SL.forTopic(id) : null);
  const lessonBtn = (id, key = '', label = SL && SL.words.lesson[li()]) => (lessonOf(id) ? btn('lesson', `✎ ${esc(label)}`, key ? `${id}:${key}` : id, `class="link" data-testid="lesson-${key ? 'err' : 'open'}"`) : '');
  const openLesson = (id, key) => { const x = lessonOf(id); if (x) window.Sketch.open(x, { lang: li(), start: SL.stepFor(id, key), labels: SL.labels(li()), title: x.title[li()] || x.title[0] }); };
  /* design: explanations and notes are tucked behind one collapsed "More" so screens stay clean */
  const more = (html, label = t('moreInfo')) => (html.replace(/<[^>]*>|\s/g, '') ? `<details class="more"><summary>${label}</summary>${html}</details>` : '');
  /* which plan topics were moved up because the last mocks lost points there */
  const mockNote = () => {
    if (!S.goal.includes('ent')) return '';
    const miss = C.mockMissed(S), up = route().filter(x => miss.has(x.id)).slice(0, 5);
    return up.length ? `<p data-testid="mock-up"><small>${t('mockUp')}: ${up.map(x => tx(x.name)).join(', ')}.</small></p>` : '';
  };
  /* profile mock scores out of 50, week by week, against the target */
  const mockChart = () => {
    const ms = S.exams.filter(e => e.kind === 'prof' && e.max).slice(-10);
    if (!ms.length) return '';
    const W = 320, H = 150, L = 26, B = 20, y = v => Math.round(H - B - (H - B - 8) * Math.min(50, v) / 50), x = i => Math.round(L + 18 + i * ((W - L - 44) / Math.max(1, ms.length - 1)));
    const pts = ms.map((e, i) => [x(ms.length === 1 ? 0 : i), y(e.score / e.max * 50), Math.round(e.score / e.max * 50)]);
    const grid = [0, 25, 50].map(v => `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="g"/><text x="${L - 4}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('');
    const dots = pts.map(([a, b, v], i) => `<circle cx="${a}" cy="${b}" r="4"/><text x="${a}" y="${b - 8}" text-anchor="middle">${v}</text><text x="${a}" y="${H - 4}" text-anchor="middle">${esc(ms[i].date.slice(5))}</text>`).join('');
    const last = pts.at(-1)[2], gap = S.target - last;
    return `<h2>${t('mockTrend')}</h2><svg class="mock-chart" data-testid="mock-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('mockTrend')}">${grid}<line x1="${L}" x2="${W}" y1="${y(S.target)}" y2="${y(S.target)}" class="goal"/><text x="${W - 2}" y="${y(S.target) - 4}" text-anchor="end" class="goal-t">${t('goalScore')} ${S.target}</text><polyline points="${pts.map(p => p[0] + ',' + p[1]).join(' ')}"/>${dots}</svg>
      <p><small>${gap > 0 ? `${t('mockGap')}: ${gap}` : t('mockReached')}. ${t('mockScale')}</small></p>`;
  };
  /* says on what the hours in the plan are based: the learner's own speed or the fixed assumption */
  const paceNote = rt => {
    const sp = C.speed(S);
    if (!sp.ok) return `<p data-testid="pace"><small>${t('paceAssume')} ${sp.n} / ${sp.need}.</small></p>`;
    const r = sp.k, x = v => '×' + (S.ui === 'en' ? v.toFixed(1) : v.toFixed(1).replace('.', ',')), how = r > 1.05 ? `${t('paceSlower')}: ${x(r)}` : r < 0.95 ? `${t('paceFaster')}: ${x(1 / r)}` : t('paceSame');
    const slow = rt.filter(x => sp.own[x.id] > r * 1.15).sort((a, b) => sp.own[b.id] - sp.own[a.id]).slice(0, 3);
    return `<p data-testid="pace"><small>${t('paceOwn')}: ~${sp.sec} ${t('sec')} ${t('pacePerTask')}, ${t('acc').toLowerCase()} ${sp.acc}% (${sp.n} ${t('paceTasks')}). ${how}.${slow.length ? `<br>${t('paceSlow')}: ${slow.map(x => tx(topic(x.id).name)).join(', ')}.` : ''}</small></p>`;
  };
  const stateOf = x => { const r = S.topic[x.id]; return r?.mastered ? (r.due <= today() ? '↻ ' : '') + t('mastered') : r?.assumed ? t('assumed') : r?.hist.length ? C.accuracy(r.hist) + '%' : ''; };
  const dueCards = () => Object.entries(S.topic).filter(([id, r]) => (r.hist.length || r.mastered) && G[id] && !(S.cards[id]?.due > today())).map(([id]) => id);
  const table = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

  const readyBlock = () => {
    const r = Ready.profile(S, today()), lit = Ready.literacy(S, today()), sp = Ready.speed(S), gains = Ready.gains(S, TOPICS, today()), why = Ready.causes(S);
    return `<section data-testid="ready"><h2>${t('readyH')}</h2>
      <p data-testid="ready-range"><strong>${r.low}–${r.high}</strong> / 50 · ${t('lit')}: ${lit.low}–${lit.high} / 10</p>
      ${r.gap ? `<p data-testid="gap">${t(r.gap < 0 ? 'gapLow' : 'gapHigh')}</p>${why.length ? `<ul>${why.map(c => `<li>${t(c)}</li>`).join('')}</ul>` : ''}` : ''}
      <p data-testid="speed">${t('speedH')}: ${sp.share === null ? t('speedNone') : sp.share + '%'}${sp.slow.length ? `<br><small>${t('slowH')}</small></p><ul>${sp.slow.map(x => `<li>${topicBtn(x.id)} ${x.avg} ${t('sec')}</li>`).join('')}</ul>` : '</p>'}
      ${gains.length ? `<p>${t('gainsH')}</p><ol>${gains.map(g => `<li>${topicBtn(g.id)}</li>`).join('')}</ol>` : ''}
      ${more(`${r.mocks ? `<p><small>${t('biasH')}: ${r.bias > 0 ? '+' : ''}${r.bias.toFixed(1)}</small></p>` : ''}<p><small>${t('readyHow')}: ${t('bySrcT')} ${r.topics.toFixed(0)}${r.mock !== null ? `, ${t('bySrcM')} ${r.mock.toFixed(0)} (${r.mocks})` : `, ${t('noMock')}`}</small></p><p><small>${t('readyNote')}</small></p>`)}</section>`;
  };
  /* what the same weeks would buy at other daily times: the learner moves the dial, sees the effect */
  function whatIf() {
    const days = Math.max(0, C.daysBetween(today(), S.deadline)), ent = S.goal.includes('ent'), share = ent ? 0.85 : 1, rt = fullRoute(), known = knownIds();
    const cell = (m, d) => { const r = Value.reach(rt, known, days * d / 7 * m / 60 * share); return ent ? `${r.profile}/50` : String(r.topics); };
    const dd = [3, 5, 7], mm = [...new Set([15, 30, 45, 60, 90, S.minutes])].sort((a, b) => a - b);
    return `<h2>${t('whatH')}</h2><p><small>${t(ent ? 'whatTipE' : 'whatTip')}</small></p>${table([t('minPerDay'), ...dd.map(d => `${d} ${t('dpw')}`)], mm.map(m => [m === S.minutes ? `<strong>${m}</strong>` : m, ...dd.map(d => (m === S.minutes && d === S.perWeek ? `<strong>${cell(m, d)}</strong>` : cell(m, d)))]))}`;
  }
  /* how well confidence matches results: "sure" should be right far more often than "unsure" */
  const calibBlock = () => {
    const c = S.calib, pc = x => (x.n ? Math.round(100 * x.ok / x.n) + '%' : '—');
    if (c.sure.n + c.unsure.n < 5) return '';
    const over = c.sure.n >= 5 && c.sure.ok / c.sure.n < 0.8, under = c.unsure.n >= 5 && c.unsure.ok / c.unsure.n > 0.8;
    return `<h2>${t('calibT')}</h2><p data-testid="calib">${t('conf_sure')}: ${t('rightW')} ${pc(c.sure)} (${c.sure.n})<br>${t('conf_unsure')}: ${t('rightW')} ${pc(c.unsure)} (${c.unsure.n})</p>${over ? `<p><small>${t('calibOver')}</small></p>` : under ? `<p><small>${t('calibUnder')}</small></p>` : ''}`;
  };
  /* sharing is always the learner's own tap: plain text with no name and no scores, through the phone's share sheet,
     in the Android app through the Capacitor Share plugin, otherwise copied */
  const APP_URL = 'https://taimas8marrrat.github.io/Matesha/';
  const toast = msg => { const el = document.createElement('p'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg; document.body.appendChild(el); setTimeout(() => el.remove(), 2600); };
  async function share(text) {
    const ns = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
    if (ns) { try { await ns.share({ text: `${text}\n${APP_URL}`, dialogTitle: t('shareBtn') }); return; } catch (e) { if (/cancel/i.test(String(e && e.message))) return; } }   // Android app: the system share sheet
    try { if (navigator.share) { await navigator.share({ text, url: APP_URL }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(`${text}\n${APP_URL}`); toast(t('copied')); } catch (e) { toast(text); }
  }
  /* a share card as a picture: the tree, what was mastered and the slogan. No name, no score, nothing to compare */
  const loadImg = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
  async function cardPng(kicker, title) {
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), font = getComputedStyle(document.body).fontFamily || 'sans-serif';
    g.fillStyle = '#f1f8f4'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#d5f0e3'; g.beginPath(); g.arc(W / 2, 470, 330, 0, Math.PI * 2); g.fill();
    const tree = sprout().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="720" height="600" ').replace('>', '><style>path{fill:none;stroke-linecap:round}.trunk{stroke:#8d6e4c;stroke-width:3}.ground{stroke:#cfe5d8;stroke-width:3}.leaf{fill:#2f9e44}.leaf.dim{fill:#cfe5d8}.fruit{fill:#f59f00}</style>');
    try { g.drawImage(await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(tree)), W / 2 - 360, 150, 720, 600); } catch (e) { /* the card still works without the tree */ }
    g.textAlign = 'center'; g.fillStyle = '#4b6a5b'; g.font = `600 44px ${font}`; g.fillText(kicker, W / 2, 870);
    g.fillStyle = '#1a7d5c'; let size = 84; g.font = `800 ${size}px ${font}`;
    const words = String(title).split(/\s+/), lines = []; let line = '';
    for (const w of words) { const tryL = line ? line + ' ' + w : w; if (g.measureText(tryL).width > W - 160 && line) { lines.push(line); line = w; } else line = tryL; }
    lines.push(line); if (lines.length > 3) { size = 64; g.font = `800 ${size}px ${font}`; }
    lines.slice(0, 4).forEach((l, i) => g.fillText(l, W / 2, 970 + i * size * 1.15));
    g.fillStyle = '#4b6a5b'; g.font = `500 38px ${font}`; g.fillText(t('slogan'), W / 2, H - 130);
    g.fillStyle = '#1a7d5c'; g.font = `800 46px ${font}`; g.fillText('Matesha', W / 2, H - 70);
    return new Promise(ok => c.toBlob(ok, 'image/png'));
  }
  const b64 = blob => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
  async function shareCard(text, kicker, title) {
    let blob = null; try { blob = await cardPng(kicker, title); } catch (e) {}
    if (!blob) return share(text);
    const P = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins;
    if (P && P.Share && P.Filesystem) {   // Android app: the picture goes to the cache folder, then to the system share sheet
      try { const f = await P.Filesystem.writeFile({ path: 'matesha-card.png', data: await b64(blob), directory: 'CACHE' }); await P.Share.share({ text: `${text}\n${APP_URL}`, files: [f.uri], dialogTitle: t('shareBtn') }); return; }
      catch (e) { if (/cancel/i.test(String(e && e.message))) return; return share(text); }
    }
    const file = new File([blob], 'matesha.png', { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: `${text}\n${APP_URL}` }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    download('matesha.png', blob, 'image/png'); toast(t('imgSaved'));
  }
  const plain = v => String(tx(v) ?? '').replace(/\^\(([^)]*)\)/g, '^$1');
  const outOf = n => (li() === 1 ? `${t('ofTen')} ${n}` : `${n} ${t('ofTen')}`);
  const vsLine = c => `${t('wasW')} <strong>${outOf(c.was)}</strong> · ${t('nowW')} <strong>${outOf(c.now)}</strong>`;
  /* the topic map: every started topic in one of three states, by area */
  const topicMap = () => {
    const rows = Object.entries(STRANDS).map(([sid, name]) => { const list = TOPICS.filter(x => x.s === sid).map(x => [x, C.mapState3(S.topic[x.id], today())]).filter(([, st]) => st);
      return list.length ? `<h3>${tx(name)} <small>${list.filter(([, st]) => st !== 'progress').length}/${TOPICS.filter(x => x.s === sid).length}</small></h3><ul class="tmap">${list.map(([x, st]) => `<li data-m="${st}">${btn('topic', tx(x.name), x.id)}</li>`).join('')}</ul>` : ''; }).join('');
    const n = st => TOPICS.filter(x => C.mapState3(S.topic[x.id], today()) === st).length;
    return `<section data-testid="topic-map"><h2>${t('mapH')}</h2><p class="tmap-legend">${['mastered', 'progress', 'review'].map(st => `<span data-m="${st}">${t('st_' + st)} ${n(st)}</span>`).join(' ')}</p>${rows || `<p>${t('mapEmpty')}</p>`}${more(`<p><small>${t('howMastery')}</small></p><p><small>${t('privacy')}</small></p>`)}</section>`;
  };
  /* "was 4 of 10, now 8 of 10": overall and the topics that grew most; never against anyone else */
  const selfBlock = () => {
    const all = C.selfAll(S.log), tops = TOPICS.map(x => [x, C.selfCompare(S.topic[x.id])]).filter(([, c]) => c && c.now > c.was).sort((a, b) => (b[1].now - b[1].was) - (a[1].now - a[1].was)).slice(0, 3);
    if (!all && !tops.length) return '';
    return `<section data-testid="self"><h2>${t('selfH')}</h2>${all ? `<p data-testid="self-all">${vsLine(all)}</p>` : ''}${tops.length ? `<ul>${tops.map(([x, c]) => `<li>${topicBtn(x.id)} <small>${outOf(c.was)} → ${outOf(c.now)}</small></li>`).join('')}</ul>` : ''}</section>`;
  };
  /* a weekly goal shared with friends: the invite is sent by the learner, the count is only their own part */
  const groupBlock = () => {
    const g = S.group;
    if (!g) return `<section data-testid="group"><h2>${t('groupH')}</h2><p>${btn('group', t('groupStart'), '', 'data-testid="group-start"')}</p></section>`;
    const left = 7 - C.daysBetween(g.from, today()), got = Object.values(S.topic).filter(r => r.mastered && r.at >= g.from).length;
    return `<section data-testid="group"><h2>${t('groupH')}</h2><p>${t('groupMine')}: <strong>${Math.min(got, g.n)} / ${g.n}</strong>${left > 0 ? ` · ${t('daysLeft')}: ${left}` : ''}<br><progress max="${g.n}" value="${Math.min(got, g.n)}"></progress>${got >= g.n ? `<br>${t('groupDone')}` : ''}</p>
      <p>${left > 0 ? btn('groupInvite', t('groupMore'), '', 'class="link"') : btn('group', t('groupAgain'), '', 'data-testid="group-start"')}</p></section>`;
  };
  const Views = {
    /* the most used first: language, theme, backup. Reset last and apart */
    settings() {
      const seg = (action, items, cur, id) => `<p class="seg-row" role="radiogroup">${items.map(([v, label]) => btn(action, label, v, `role="radio" data-testid="${id}-${v || 'auto'}" aria-checked="${cur === v}"`)).join('')}</p>`;
      return `<h1>${t('settingsH')}</h1>
        <section class="card set"><h2>${t('langH')}</h2>${seg('lang', [['ru', 'Русский'], ['kk', 'Қазақша'], ['en', 'English']], S.ui, 'lang')}
        <h2>${t('themeH')}</h2>${seg('theme', ['', 'light', 'dark'].map(v => [v, t('th_' + (v || 'auto'))]), S.theme || '', 'theme')}</section>
        <section class="card set"><h2>${t('dataH')}</h2><p class="pair">${btn('export', t('exp'), '', 'data-testid="export"')}<label class="btn-like">${t('imp')}<input type="file" accept=".json" data-import hidden></label></p></section>
        <section class="card set"><h2>${t('goalH')}</h2><p>${btn('setup', t('setup'))}</p><p class="pair">${btn('placement', t('test'), '', 'data-testid="retake"')}${btn('alarm', t('alarm'))}</p></section>
        <section class="card set"><h2>${t('helpH')}</h2><p>${btn('nav', t('help'), 'help', 'data-testid="nav-help"')}</p><p class="pair">${btn('tour', t('tourAgain'), '', 'data-testid="tour-again"')}${btn('intro', t('introAgain'), '', 'data-testid="intro-again"')}</p></section>
        <details class="more"><summary>${t('links')} (${S.links.length})</summary><ul>${S.links.map((u, i) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u)}</a> ${btn('unlink', t('del'), i)}</li>`).join('')}</ul>
        <form data-form="link"><input name="url" type="url" placeholder="https://" required><button>${t('add')}</button></form></details>
        <p class="reset">${btn('reset', t('resetAll'), '', 'data-testid="reset" class="danger"')}</p>`;
    },
    /* a map of the whole app: what each tab is for, where the mock exam is, how a topic gets mastered */
    help() {
      S.helped = true; save();
      const items = [['today', 'h_today'], ['lib', 'h_lib'], ['planTab', 'h_plan'], ['exam', 'h_exam'], ['progress', 'h_prog']];
      return `<h1>${t('help')}</h1><p>${t('h_intro')}</p>
        <ol data-testid="help-map">${items.map(([v, k]) => `<li><strong>${t(v)}</strong>: ${t(k)}<br>${btn('nav', t('open'), v, `data-testid="help-${v}"`)}</li>`).join('')}</ol>
        <h2>${t('h_howH')}</h2><ul>${[1, 2, 3, 4].map(i => `<li>${t('h_how' + i)}</li>`).join('')}</ul>
        <h2>${t('h_btnH')}</h2><ul>${[1, 2, 3, 4].map(i => `<li>${t('h_btn' + i)}</li>`).join('')}</ul>`;
    },
    today() {
      const path = route(), doneToday = S.days[today()], pr = C.progress(S, today()), d = S.log[today()] || { n: 0, sec: 0 };
      const msg = doneToday ? 'm_done' : !lastDay() ? 'm_new' : away() >= 3 ? 'm_back' : due().length ? 'm_due' : 'm_go';
      const pace = pr && (pr.gap < 0 ? `${t('behind')} ${-pr.gap}` : pr.gap > 0 ? `${t('ahead')} ${pr.gap}` : t('onTrack'));
      const lastTest = S.diag.at(-1), weeklyDue = masteredCount() >= 2 && (!S.lastCheck || C.daysBetween(S.lastCheck, today()) >= 7);
      return `<section class="hero">${sprout()}<div><h1>${esc(S.name)}: ${rankName()}</h1><p>${t(msg)}</p>${S.why && !doneToday ? `<p data-testid="my-why"><small>${t('goalQ')}: ${esc(S.why)}</small></p>` : ''}</div>${gearBtn()}</section>
        ${S.deadline < today() ? `<div data-block="tip" data-testid="deadline-past"><p>${t('deadlinePast')}</p><p>${btn('setup', t('changeDate'), '', 'data-testid="change-date"')}</p></div>` : ''}
        ${view.pause ? `<div data-block="tip" data-testid="pause-note"><p>${t('pauseMsg')}</p></div>` : ''}
        ${late() ? `<div data-block="tip" data-testid="late"><p>${t('lateNight')}</p></div>` : ''}
        <div data-block="start">${btn('daily', t(away() >= 3 ? 'comeback' : 'start'), '', 'data-testid="start"')} ${btn('quick', t('quick'), '', 'data-testid="quick"')}</div>
        ${path[0] ? nowCard(path[0]) : ''}
        ${pr ? `<p class="pill" data-testid="pace" data-pace="${pr.gap < 0 ? 'behind' : pr.gap > 0 ? 'ahead' : 'ok'}">${pace}</p>` : ''}
        <div class="tiles">${pr ? tile(`${pr.done}/${pr.total}`, t('tPlan'), pr.pct, 'plan-done') : ''}${tile(`${Math.round(d.sec / 60)} <span>/ ${S.minutes} ${t('min')}</span>`, t('tToday'), Math.min(100, Math.round(100 * d.sec / 60 / S.minutes)), 'today-min')}${tile(`${C.weekDays(S.days, today())}/${S.perWeek}`, t('tDays'), Math.min(100, Math.round(100 * C.weekDays(S.days, today()) / S.perWeek)), 'week-days')}</div>
        ${weeklyDue ? `<p>${btn('weekly', t('weekly'))}</p>` : ''}
        ${lastTest && C.daysBetween(lastTest.date, today()) >= 30 ? `<p>${btn('placement', t('retest'))}</p>` : ''}
        <p class="pair">${btn('nav', `${t('cards')} (${dueCards().length})`, 'cards', 'data-testid="cards"')} ${btn('nav', `${t('errors')} (${S.mistakes.length})`, 'errors')}</p>`;
    },
    report() {
      const d = S.diag.at(-1);
      return `<h1>${t('report')}</h1><p>${t('level')} ${d.level || t('below')}</p>
        ${table([t('topicH'), t('score')], Object.entries(d.seen).map(([id, ok]) => [topicBtn(id), t(ok ? 'passedT' : 'gapT')]))}
        <h2>${t('startWith')}</h2><ol>${route().slice(0, 5).map(x => `<li>${topicBtn(x.id)}${gain(x)}</li>`).join('')}</ol>
        ${btn('nav', t('toPlan'), 'planTab', 'data-testid="to-plan"')}`;
    },
    lib() {
      const grades = [...new Set(TOPICS.map(x => x.g))].sort((a, b) => a - b), g = view.g || Math.min(12, Math.max(4, S.grade)), rec = new Set(route().slice(0, 3).map(x => x.id));
      return `<h1>${t('lib')}</h1><p class="grades">${grades.map(n => btn('grade', n === 12 ? t('g_uni') : String(n), n, `data-testid="grade-${n}" ${n === g ? 'aria-current="true"' : ''}`)).join(' ')}</p>
        ${SL && window.Sketch ? `<h2>${esc(SL.words.all[li()])}</h2><p class="lessons" data-testid="lessons">${SL.LIST.map(x => btn('lesson', `✎ ${esc(x.title[li()] || x.title[0])}`, x.topics[0], `data-testid="lesson-${x.id}"`)).join(' ')}</p>` : ''}
        ${Object.entries(STRANDS).map(([sid, name]) => { const list = TOPICS.filter(x => x.g === g && x.s === sid); return list.length ? `<h2>${tx(name)}</h2><ul class="path">${list.map(x => `<li data-state="${mapState(x, rec)}" ${coreIds().has(x.id) ? 'data-core="true"' : ''}>${btn('topic', tx(x.name), x.id, `data-testid="topic-${x.id}"`)} <small>${[coreIds().has(x.id) ? t('core') : '', stateOf(x)].filter(Boolean).join(', ')}</small></li>`).join('')}</ul>` : ''; }).join('')}
        ${more(`<h2>${t('principles')}</h2><ol>${[1, 2, 3, 4, 5].map(i => `<li>${t('p' + i)}</li>`).join('')}</ol>`)}`;
    },
    topic() {
      const x = topic(view.id), gap = C.rootGap(S, TOPICS, x.id), seed = view.seed || 1;
      const examples = Gen.kinds(x.id).filter(k => k !== 'check').map((k, i) => { const r = seeded(seed * 10 + i + 1); return { ...window.Tidy.tidy(k === 'calc' ? G[x.id](r) : Gen.V[x.id][k](r)), kind: k }; });
      const kinds = [...new Set(examples.flatMap(e => e.wrong.map(w => w[1])))].filter(k => I18N.has('e_' + k));
      const vs = C.selfCompare(S.topic[x.id]);
      return `<h1>${tx(x.name)}</h1><p><small>${[coreIds().has(x.id) ? t('core') : '', stateOf(x)].filter(Boolean).join(', ')}</small></p>${lessonOf(x.id) ? `<p>${lessonBtn(x.id)}</p>` : ''}
        ${vs ? `<p data-testid="self-topic">${vsLine(vs)}</p>` : ''}${S.topic[x.id]?.mastered ? `<p>${btn('shareTopic', t('shareBtn'), x.id, 'data-testid="share-topic"')}</p>` : ''}
        ${x.need.length ? `<p>${t('needs')} ${x.need.map(topicBtn).join(' ')}</p>` : ''}
        ${gap ? `<p>${t('rootGap')} ${topicBtn(gap)}</p>` : ''}
        <h2>${t('rule')}</h2><p>${fmt(tx(x.rule))}</p><h2>${t('simple')}</h2><p>${esc(tx(x.simple))}</p>
        <h2>${t('method')}</h2><p>${esc(lib(x.id))}</p>
        <h2>${t('example')}</h2><ol>${examples.map(e => `<li><p><small>${t('k_' + e.kind)}</small><br>${fmt(tx(e.q))}</p>${figure(e)}<details><summary>${t('solution')}</summary>${e.steps.map(v => `<p>${fmt(tx(v))}</p>`).join('')}<p>= ${fmt(e.a)}</p></details></li>`).join('')}</ol>
        ${btn('examples', t('more'), seed + 1)}
        <p>${btn('practise', t('practise'), x.id, 'data-testid="practise"')} ${C.known(S, x.id) ? '' : btn('prove', t('prove'), x.id, 'data-testid="prove"')}</p>
        ${more(`${why(x.id) ? `<h2>${t('whyH')}</h2><p data-testid="why">${esc(why(x.id)[0])}</p><p><small>${t('trapH')}: ${esc(why(x.id)[1])}</small></p>` : ''}
        ${kinds.length ? `<h2>${t('pitfalls')}</h2><ul>${kinds.map(k => `<li>${t('e_' + k)}</li>`).join('')}</ul>` : ''}
        <h2>${t('use')}</h2><p>${esc(lib(x.id, 'use'))}</p>
        <form data-form="note">${field(t('explain'), `<textarea name="note" rows="3">${esc(S.notes[x.id] || '')}</textarea>`)}<button>${t('save')}</button></form>`)}`;
    },
    planTab() {
      const p = C.plan(S, route(), today()), f = C.forecast(S, route(), today());
      const hidden = focused().hidden;
      const ent = S.goal.includes('ent'), known = knownIds(), now = Value.score(known), then = Value.score([...known, ...p.weeks.flatMap(w => w.ids)]), need = ent && Value.toTarget(fullRoute(), known, S.target);
      const value = ent ? `<h2>${t('valueH')}</h2><p data-testid="value">${t('covNow')}: ${now.profile}/50<br>${t('lit')}: ${now.literacy}/10<br>${t('covPlan')}: ${then.profile}/50<br>${t('lit')}: ${then.literacy}/10<br>${t('forTarget')} ${S.target}: ${need.topics} ${t('topicsN')}, ~${need.hours} ${t('hrs')}${need.reachable ? '' : ` (${t('notReach')})`}</p>` : '';
      return `<h1>${t('planTab')}</h1><p>${t('deadline')}: ${S.deadline} · ${S.minutes} × ${S.perWeek}</p>
        <p>${t('fNeed')}: ${f.need} · ${t('fHave')}: ${f.have}${p.left.length && f.minutesNeeded ? `<br>${t('fMore')} ${f.minutesNeeded}` : ''}</p>${f.days < 21 && f.need > f.have * 2 ? `<p><strong>${t('deadlineTight')}</strong></p>` : ''}${value}
        ${p.weeks.map((w, i) => `<details ${i ? '' : 'open'}><summary>${t('week')} ${i + 1} (${w.from})</summary><ul>${w.ids.map(id => `<li>${topicBtn(id)}</li>`).join('') || `<li>${t('cont')}</li>`}</ul></details>`).join('')}
        ${p.left.length ? `<h2>${t('notFit')} ${p.left.length}</h2><ul>${p.left.map(id => `<li>${topicBtn(id)}</li>`).join('')}</ul>` : ''}
        ${hidden.length ? `<details data-testid="hidden"><summary>${t('hiddenH')} ${hidden.length}</summary><ul>${hidden.map(x => `<li>${topicBtn(x.id)}</li>`).join('')}</ul></details>` : ''}
        <p>${btn('replan', t('replan'))} ${btn('setup', t('setup'))}</p>
        ${more(`${whatIf()}${p.reserve ? `<p>${t('reserve')}</p>` : ''}${paceNote(route())}${mockNote()}<p><small>${t('fNote')}</small></p>${ent ? `<p><small>${t('covNote')}</small></p>` : ''}${p.left.length ? `<p><small>${t('notFitTip')}</small></p>` : ''}${hidden.length ? `<p><small>${t('hiddenTip')}</small></p>` : ''}`)}`;
    },
    /* the learner's own view first: what was done, what it is worth, how far from the goal. Sharing comes last. */
    week() {
      const days = Array.from({ length: 14 }, (_, i) => C.addDays(today(), i - 13)), sum = ds => ds.reduce((a, d) => { const l = S.log[d] || { n: 0, ok: 0, sec: 0 }; return { n: a.n + l.n, ok: a.ok + l.ok, sec: a.sec + l.sec, d: a.d + (S.log[d] ? 1 : 0) }; }, { n: 0, ok: 0, sec: 0, d: 0 });
      const cur = sum(days.slice(7)), prev = sum(days.slice(0, 7)), cutoff = days[7];
      const newTopics = TOPICS.filter(x => S.topic[x.id]?.mastered && S.topic[x.id].at >= cutoff), score = Value.score(knownIds());
      const last = S.exams.filter(e => e.kind === 'prof').at(-1), pc = (a, b) => (b ? Math.round(100 * a / b) + '%' : '—'), ent = S.goal.includes('ent');
      const delta = prev.n ? Math.round(100 * (cur.n - prev.n) / prev.n) : null;
      const msg = !cur.n ? 'w_none' : delta !== null && delta > 0 ? 'w_more' : 'w_ok';
      return `<h1>${t('weekH')}</h1><p data-testid="week-msg">${t(msg)}${delta > 0 ? ` +${delta}%` : ''}</p>
        ${table(['', t('thisWeek'), t('prevWeek')], [[t('tasksN'), cur.n, prev.n], [t('acc'), pc(cur.ok, cur.n), pc(prev.ok, prev.n)], [t('minTotal'), Math.round(cur.sec / 60), Math.round(prev.sec / 60)], [t('daysStudied'), cur.d + '/7', prev.d + '/7']])}
        <h2>${t('newTopics')}: ${newTopics.length}</h2><ul>${newTopics.map(x => `<li>${tx(x.name)}</li>`).join('') || `<li>${t('none')}</li>`}</ul>
        ${ent ? `<h2>${t('untH')}</h2>${readyBlock()}<p>${t('goalScore')}: ${S.target}${last ? `<br>${t('lastMock')}: ${last.score}/${last.max} (${last.date})` : ''}<br>${t('covNow')}: ${score.profile}/50 · ${t('lit')}: ${score.literacy}/10</p>` : ''}
        <p>${btn('nav', t('toPlan'), 'planTab')}</p>
        <p>${btn('nav', t('calibH'), 'calib', 'data-testid="to-calib"')}</p><p>${btn('report', t('share'))}</p>`;
    },
    /* plain text the learner can copy and send for tuning the assessment; no name inside */
    calib() {
      const data = { v: 1, exams: S.exams.filter(e => e.kind === 'prof'), topics: Object.fromEntries(Object.entries(S.topic).filter(([, r]) => r.hist.length).map(([id, r]) => [id, { h: r.hist.join(''), m: r.mastered ? 1 : 0, n: r.n || 0, s: r.sec || 0 }])), minutes: S.minutes, goal: S.goal, target: S.target };
      return `<h1>${t('calibH')}</h1><p>${t('calibTip')}</p><textarea readonly rows="10" data-testid="calib-text" id="calib-box">${esc(JSON.stringify(data))}</textarea><p>${btn('nav', t('finish'), 'week')}</p>`;
    },
    cards() {
      const id = dueCards()[0];
      if (!id) return `<h1>${t('cards')}</h1><p>${t('noCards')}</p>${btn('nav', t('finish'), 'today')}`;
      const x = topic(id);
      return `<h1>${t('cards')}</h1><p data-testid="card">${tx(x.name)}</p>${view.open ? `<p>${fmt(tx(x.rule))}</p><p>${esc(lib(id))}</p>${btn('card', t('knew'), '1')} ${btn('card', t('forgot'), '0')}` : btn('flip', t('showA'), '', 'data-testid="flip"')}<p>${btn('nav', t('finish'), 'today')}</p>`;
    },
    errors() {
      return `<h1>${t('errors')}</h1>${S.mistakes.length ? `<ul>${S.mistakes.map(id => `<li>${topicBtn(id)}</li>`).join('')}</ul>${btn('fix', t('fixAll'))}` : `<p>${t('none')}</p>`}
        <p>${btn('traps', t('trapsGo'), '', 'data-testid="traps"')}</p><h2>${t('errTop')}</h2><ul>${Object.entries(S.errKinds).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => `<li>${esc(I18N.has('e_' + k) ? t('e_' + k) : k)} (${Number(n)})</li>`).join('') || `<li>${t('none')}</li>`}</ul><ul>${Object.entries(S.selfErr).map(([k, n]) => `<li>${esc(I18N.has('s_' + k) ? t('s_' + k) : k)}: ${Number(n)}</li>`).join('')}</ul><p>${btn('nav', t('finish'), 'today')}</p>`;
    },
    exam() {
      return `<h1>${t('exam')}</h1><details data-testid="rules"><summary>${t('tacticsH')}</summary><ol>${[1, 2, 3, 4].map(i => `<li>${t('tr' + i)}</li>`).join('')}</ol></details><p>${btn('exam', t('lit'), 'lit', 'data-testid="exam-lit"')}</p><p>${btn('exam', t('prof'), 'prof', `data-testid="exam-prof" ${mockDue() ? 'data-due="true"' : ''}`)}</p>
        ${S.goal.includes('ent') ? mockChart() : ''}<h2>${t('exams')}</h2><ul>${S.exams.slice(-8).reverse().map(e => `<li>${esc(e.date)}: ${Number(e.score)}/${Number(e.max)}</li>`).join('') || `<li>${t('none')}</li>`}</ul>
        <h2>${t('bosses')}</h2><ul>${GRADES.map(g => `<li>${g === 12 ? t('g_uni') : g}: ${S.bosses[g] ? t('won') : bossReady(g) ? btn('boss', t('fight'), g) : t('locked')}</li>`).join('')}</ul>
        ${more(`<p>${t('examNote')}</p>`)}`;
    },
    progress() {
      const s = C.stats(S, today()), m = masteredCount(), st = C.stage(m), lo = C.STAGES[st], hi = C.STAGES[st + 1], w = weak().slice(0, 5), max = Math.max(1, ...s.days.map(d => d.n)), pc = v => (v === null ? '—' : v + '%');
      return `<div class="h-row"><h1>${t('progress')}</h1>${gearBtn()}</div><section class="hero">${sprout()}<div><h2>${esc(S.name)}: ${rankName()}</h2><p><small>${t('masteredN')}: ${m}${hi ? ` · ${t('nextStage')}: ${hi - m}` : ''}</small></p>${hi ? `<progress max="${hi - lo}" value="${m - lo}"></progress>` : ''}${st ? `<br>${btn('shareStage', t('shareBtn'), '', 'class="link" data-testid="share-stage"')}` : ''}</div></section>
        ${topicMap()}${selfBlock()}
        ${table(['', ''], [[t('tasksN'), s.tasks], [t('acc'), pc(s.accuracy)], [t('minTotal'), s.minutes], [t('retention'), pc(s.retention)], [t('hintShare'), pc(s.hints)], [t('weekDays'), `${C.weekDays(S.days, today())} / ${S.perWeek}`], ...[['metLate', S.met.late], ['metFresh', S.met.fresh]].filter(([, v]) => v.n).map(([k, v]) => [t(k), `${v.ok} / ${v.n}`])])}
        ${calibBlock()}<h2>${t('last14')}</h2><div class="chart" role="img" aria-label="${t('last14')}">${s.days.map(d => `<div class="bar" title="${d.date}: ${d.n} ${t('tasksN')}, ${t('acc')} ${d.n ? Math.round(100 * d.ok / d.n) + '%' : '—'}"><span class="n">${d.n || ''}</span><span class="col" style="height:${Math.round(100 * d.n / max)}%"><span class="ok" style="height:${d.n ? Math.round(100 * d.ok / d.n) : 0}%"></span></span><span class="d">${d.date.slice(8)}</span></div>`).join('')}</div><p class="legend"><small><span class="sw all"></span> ${t('tasksN')} <span class="sw ok"></span> ${t('right').replace('!', '')}</small></p>
        ${groupBlock()}
        <h2>${t('weak')}</h2><ul>${w.length ? w.map(id => `<li>${topicBtn(id)} ${C.accuracy(S.topic[id].hist)}%</li>`).join('') : `<li>${t('none')}</li>`}</ul>
        <h2>${t('levels')}</h2><ul>${S.diag.map(d => `<li>${esc(d.date)}: ${d.level ? Number(d.level) : t('below')}</li>`).join('') || `<li>${t('none')}</li>`}</ul>
        <h2>${t('badges')}</h2><ul>${badges().map(([id, got]) => `<li data-got="${got}">${got ? '🏅' : '🔒'} ${t(id)}</li>`).join('')}</ul>
        <p>${btn('nav', t('weekH'), 'week', 'data-testid="to-week"')}</p>`;
    }
  };

  function download(name, text, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  /* time on the current task against the 2-minute norm of the ENT specification; after 3 minutes the app suggests deferring it */
  const NORM = 120, SKIP_AT = 180;
  const taskSec = () => { const it = run && run.items[run.i]; return it ? (it.sec || 0) + (Date.now() - run.at) / 1000 : 0; };
  const mmss = v => `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}`;
  const taskClock = () => `${t('thisTask')} ${mmss(taskSec())} / ${mmss(NORM)}`;
  /* daily study reminder, only inside the Android app (Capacitor Local Notifications). Rescheduled at every start, so the text names the current topic */
  const LN = () => (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications) || null;
  async function syncReminder(ask) {
    const ln = LN(); if (!ln || !S.ready && !ask) return;
    try {
      const perm = ask ? await ln.requestPermissions() : await ln.checkPermissions();
      if (perm.display !== 'granted') return;
      await ln.cancel({ notifications: [{ id: 1 }] });
      if (S.remind === false || !/^\d\d:\d\d$/.test(S.alarmAt)) return;
      const [hour, minute] = S.alarmAt.split(':').map(Number), next = route()[0];
      await ln.schedule({ notifications: [{ id: 1, title: 'Matesha', body: `${t('remindBody')} ${S.minutes} ${t('minShort')}${next ? ` · ${tx(next.name)}` : ''}`, schedule: { on: { hour, minute }, allowWhileIdle: true }, smallIcon: 'ic_stat_icon', iconColor: '#3b5bdb' }] });
    } catch (e) { /* a missing permission or plugin must never break the app */ }
  }
  const clock = () => { const s = Math.max(0, Math.round((run.end - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function startExam(kind) {
    // one task per theme of the maths literacy specification
    const lit = [['logic', 'rev'], ['linear', 'word'], ['charts', 'word'], ['median', 'calc'], ['prob', 'word'], ['linfun', 'word'], ['pattern', 'word'], ['rect', 'word'], ['charts', 'graph'], ['surface', 'word']];
    const prof = TOPICS.filter(x => x.g >= 7 && x.g <= 11).map(x => x.id);
    const items = kind === 'lit' ? lit.map(([id, k]) => { const task = window.Tidy.tidy(k === 'calc' ? G[id](Math.random) : Gen.V[id][k](Math.random)); return { ...task, id, type: 'choice', options: options(task, 5, Math.random) }; }) : Exam.profile(Math.random, prof, S.exams.filter(e => e.kind === 'prof').at(-1)?.ctx).map(it => window.Tidy.tidy(it));
    const end = Date.now() + (kind === 'lit' ? 20 : 80) * 60000;
    startRun('exam', items, { exam: kind, end });
    const tick = () => { const el = document.getElementById('clock'); if (el) el.textContent = clock(); const tc = document.getElementById('taskclock'), sn = document.getElementById('skipnudge'), ts = taskSec(); if (tc) { tc.textContent = taskClock(); tc.dataset.over = ts > SKIP_AT ? 'skip' : ts > NORM ? 'warn' : ''; } if (sn) sn.hidden = ts <= SKIP_AT; if (run.end <= Date.now()) finish(); };
    tick(); timer = setInterval(tick, 1000);
  }

  const actions = {
    shareTopic: id => { const x = topic(id); if (x && S.topic[id]?.mastered) shareCard(`${t('shareTopic')} «${tx(x.name)}». ${t('shareTail')}`, t('cardTopic'), tx(x.name)); },
    shareStage: () => shareCard(`${t('shareStage')} «${rankName()}». ${t('shareTail')}`, t('cardStage'), rankName()),
    explain: () => { const it = run && run.items[run.i]; if (it) share([t('explainIntro'), plain(it.q), ...(it.steps || []).map(plain), `${t('answerW')}: ${it.a}`].join('\n')); },
    together: () => { const it = run && run.items[run.i]; if (it) share(`${t('togetherIntro')}\n${plain(it.q)}`); },
    group: () => { S.group = { n: 2, from: today() }; save(); render(); share(t('groupInvite')); }, groupInvite: () => share(t('groupInvite')),
    pause: () => { run.live = false; go('today', { pause: true }); },
    otherWay: () => { run.other = true; run.row = 0; render(); },
    /* a smaller step: a task on the weakest prerequisite, or the basic type of this topic with its first move given */
    easier: () => { const it = run.items[run.i], gap = C.rootGap(S, TOPICS, it.id), id = gap && G[gap] ? gap : it.id, task = window.Tidy.tidy(G[id](Math.random));
      if (task.type === 'choice' && !task.options) task.options = options(task, 4, Math.random);
      run.items.splice(run.i + 1, 0, { ...task, id, kind: 'calc', easy: true }); run.row = 0; advance(); },
    // (sharing text now starts with the week summary)
    lang: a => { S.ui = a; save(); render(); }, nav: a => go(a), daily: startDaily, placement: startPlacement, setup: () => { S.ready = false; render(); }, cancelSetup: () => { S.ready = true; render(); }, setupGo: a => setupGo(+a),
    quick: startQuick,
    theme: a => { S.theme = ['light', 'dark'].includes(a) ? a : null; save(); render(); },
    tour: () => { S.toured = false; save(); go('today'); },
    intro: () => { S.intro = false; S.toured = false; save(); go('today'); },
    /* everything on this device goes, except the language; the old save stays in .bak like before an import */
    reset: () => { if (!confirm(t('resetAsk'))) return; try { localStorage.setItem(KEY + '.bak', JSON.stringify(S)); } catch (e) {} S = { ...fresh(), ui: S.ui }; setupStep = 0; save(); go('today'); },
    later: () => { const [it] = run.items.splice(run.i, 1); it.sec = (it.sec || 0) + (Date.now() - run.at) / 1000; run.items.push(it); run.at = Date.now(); render(); },
    pick: a => { if (Date.now() - run.at > 350) submit(run.items[run.i].options[+a]); }, skip: () => { if (Date.now() - run.at > 350) submit(null); }, advance, hint: () => { run.hint++; render(); }, alt: () => { if (run) { run.alt = true; render(); } } /* stays on for the rest of the session */, conf: c => { if (run && !run.done && ['sure', 'unsure'].includes(c)) { run.conf = run.conf === c ? null : c; render(); } },
    grade: a => go('lib', { g: +a }), examples: a => { view.seed = +a; render(); }, flip: () => { view.open = true; render(); },
    card: a => { const id = dueCards()[0]; if (a === '1' && G[id]) return startRun('cardcheck', [typed(id)], { card: id }); setCard(id, a === '1'); go('cards'); },
    traps: () => { const ids = trapIds(), list = ids.length ? ids : TOPICS.filter(x => playable(x.id) && window.Traps.can(x.id, hasErr)).map(x => x.id).slice(0, 10), items = [];
      for (let i = 0; items.length < 10 && i < 40; i++) { const tr = trap(list[i % list.length]); if (tr) items.push(tr); }
      if (items.length) startRun('practice', items); },
    fix: () => startRun('practice', cycle(S.mistakes.slice(0, 10), Math.min(10, S.mistakes.length), { fix: true })),
    extra: () => { const id = route()[0]?.id; if (id) startRun('practice', cycle([id], 8), { lesson: id }); },
    weekly: () => startRun('weekly', cycle(Object.keys(S.topic).filter(id => G[id] && (S.topic[id].mastered || S.topic[id].hist.length)).sort(() => Math.random() - .5), 15)),
    leave: () => { if (!run || !run.live || confirm(t('leaveAsk'))) go(run && run.kind === 'exam' ? 'exam' : 'today'); },
    replan: () => { savePlan(); render(); }, key: k => { const el = $app.querySelector('[name=v]'); if (el) { el.value += k; el.focus(); } },
    step: () => { run.step++; render(); }, tag: k => { run.tag = k; S.selfErr[k] = (S.selfErr[k] || 0) + 1; save(); render(); },
    // the same kind of task with new numbers, right after this one
    twin: () => { const it = run.items[run.i]; if (it.kind === 'trap') { const tr = trap(it.id); if (tr) run.items.splice(run.i + 1, 0, tr); return advance(); } const make2 = it.kind === 'calc' || !it.kind ? G[it.id] : it.kind === 'check' ? r => Gen.check(it.id, r) : Gen.V[it.id][it.kind]; const task = window.Tidy.tidy(make2(Math.random)); if (task.type === 'choice' && !task.options) task.options = options(task, 4, Math.random);
      run.items.splice(run.i + 1, 0, { ...task, id: it.id, kind: it.kind || 'calc' }); advance(); },
    prove: a => startRun('prove', Array.from({ length: 5 }, (_, i) => { const k = ['calc', 'word', 'rev', 'calc', 'graph'][i], have = Gen.kinds(a).includes(k) ? k : 'calc'; const task = window.Tidy.tidy(have === 'calc' ? G[a](Math.random) : Gen.V[a][have](Math.random)); if (task.type === 'choice') task.options = options(task, 4, Math.random); return { ...task, id: a, kind: have }; }), { topic: a }),
    topic: a => go('topic', { id: a }),
    /* the first practice of a topic with a lesson opens the lesson first; later the learner opens it by hand */
    practise: a => { startRun('practice', cycle([a], 8), { lesson: a }); const x = lessonOf(a); if (x && !(S.seenLessons || {})[x.id] && !(S.topic[a]?.hist.length)) { S.seenLessons = { ...(S.seenLessons || {}), [x.id]: 1 }; save(); openLesson(a); } },
    lesson: a => { const [id, key] = String(a).split(':'); openLesson(id, key); },
    exam: startExam, boss: a => { const ids = TOPICS.filter(x => x.g === +a && G[x.id]).map(x => x.id); startRun('boss', cycle(ids, 10), { grade: +a }); },
    unlink: a => { S.links.splice(+a, 1); save(); render(); },
    export: () => download(`matesha-${today()}.json`, JSON.stringify(S), 'application/json'),
    report: () => download(`matesha-report-${today()}.txt`, [S.name, `${t('xp')}: ${S.xp}`, `${t('streak')}: ${C.streak(S.days, today())}`, ...Object.entries(S.topic).filter(([, r]) => r.hist.length).map(([id, r]) => `${tx(topic(id).name)}: ${C.accuracy(r.hist)}%${r.mastered ? ' ' + t('mastered') : ''}`), ...Object.entries(S.notes).map(([id, n]) => `\n${tx(topic(id).name)}: ${n}`)].join('\n'), 'text/plain'),
    alarm: () => download('matesha.ics', ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Matesha//EN', 'BEGIN:VEVENT', 'UID:matesha-daily', `DTSTAMP:${today().replace(/-/g, '')}T000000Z`, `DTSTART:${today().replace(/-/g, '')}T${S.alarmAt.replace(':', '')}00`, 'DURATION:PT30M', 'RRULE:FREQ=DAILY', 'SUMMARY:Matesha', 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Matesha', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'), 'text/calendar')
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-action]'); if (b) actions[b.dataset.action](b.dataset.arg); });
  document.addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, d = new FormData(f);
    if (f.dataset.form === 'answer') return submit(d.get('v'));
    if (f.dataset.form === 'match') return submit([d.get('m0'), d.get('m1')]);
    if (f.dataset.form === 'multi') return submit(d.getAll('o'));
    if (f.dataset.form === 'note') { const v = String(d.get('note')).trim(); if (v) S.notes[view.id] = v; else delete S.notes[view.id]; save(); return render(); }
    if (f.dataset.form === 'link') { const u = String(d.get('url')); if (/^https?:\/\//i.test(u)) S.links.push(u); save(); return render(); }
    if (f.dataset.form === 'setup') {
      if (f.classList.contains('steps') && +f.dataset.step < f.querySelectorAll('.s-step').length - 1) return setupGo(1);
      if (f.classList.contains('steps') && !f.reportValidity()) return;
      const goal = d.getAll('goal');
      Object.assign(S, { name: String(d.get('name')).trim(), grade: +d.get('grade'), goal: goal.length ? goal : ['gaps'], deadline: d.get('deadline'), target: +d.get('target') || 35, alarmAt: d.get('alarmAt') || '19:00', remind: LN() ? d.get('remind') === 'on' : S.remind !== false, minutes: +d.get('minutes'), perWeek: +d.get('perWeek'), why: String(d.get('why')).trim() });
      save(); syncReminder(true);
      if (S.level !== null || S.xp) { S.ready = true; savePlan(); return go('today'); }
      $app.innerHTML = `<div class="s-done"><div class="s-hero" aria-hidden="true">${sprout()}<b class="s-tag">${esc(S.name)}</b></div><h1 class="s-q">${t('test')}</h1><div class="s-bar">${btn('placement', t('test'), '', 'data-testid="placement"')} ${btn('zero', t('skipTest'), '', 'data-testid="zero"')}</div></div>`;
    }
  });
  actions.zero = () => { S.level = 0; S.ready = true; savePlan(); go('planTab'); };
  document.addEventListener('change', async e => {
    if (!e.target.matches('[data-import]')) return;
    const file = e.target.files[0]; e.target.value = '';
    try { if (!file || file.size > 1e6) throw 0; const o = upgrade(JSON.parse(await file.text())); if (!valid(o)) throw 0; if (!confirm(t('importAsk'))) return; try { localStorage.setItem(KEY + '.bak', JSON.stringify(S)); } catch (x) {} S = o; save(); go('today'); } catch (x) { alert(t('importBad')); }
  });
  // the phone's Back button stays inside the app: it asks before leaving a task and otherwise goes to Today
  try { history.replaceState({ m: 1 }, ''); history.pushState({ m: 2 }, ''); window.addEventListener('popstate', () => { history.pushState({ m: 2 }, ''); if (run && run.live) { if (confirm(t('leaveAsk'))) go(run.kind === 'exam' ? 'exam' : 'today'); } else if (view.name !== 'today') go('today'); }); } catch (e) {}
  document.addEventListener('focusin', e => { if (e.target.id === 'calib-box') e.target.select(); });
  render();
  syncReminder(false);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !window.NO_SW) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
