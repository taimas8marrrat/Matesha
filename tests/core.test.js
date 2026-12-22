// run: node tests/core.test.js
const assert = require('assert');
const C = require('../app/js/core.js'), Gen = require('../app/js/gen.js'), { TOPICS } = require('../app/js/map.js');
require('../app/js/drill.js');
const collisions = {};
let seed = 1; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const ids = new Set(TOPICS.map(t => t.id));
for (const t of TOPICS) { t.need.forEach(n => assert(ids.has(n), `${t.id} needs ${n}`)); if (Gen.G[t.id]) assert(t.rule && t.simple, t.id + ' text'); }
for (const [id, g] of Object.entries(Gen.G)) {
  assert(ids.has(id), id);
  for (let i = 0; i < 2000; i++) {
    const task = g(r);
    const text = JSON.stringify(task);
    assert(!/NaN|undefined|Infinity/.test(text), `${id}: ${text}`);
    assert(C.check(task, task.a), `${id} own answer: ${text}`);
    for (const [v] of task.wrong) if (task.type !== 'choice' && C.check(task, v)) collisions[id] = (collisions[id] || 0) + 1;
    for (const n of task.type === 'choice' ? [4] : [4, 5]) {
      const o = Gen.options(task, n, r);
      assert.strictEqual(o.length, n, `${id} options ${text} ${o}`);
      assert.strictEqual(o.filter(x => C.check(task.type === 'set' ? task : { ...task }, x)).length, 1, `${id} one right: ${text} ${o}`);
    }
  }
}
// independent check of roots: put each root back into the equation (any a, incomplete forms too)
const forms = new Set();
for (let i = 0; i < 2000; i++) {
  const task = Gen.G.quad(r), eq = task.q[2].split(': ')[1].replace(/−/g, '-').replace(/\s/g, '').replace('=0', '');
  const terms = eq.match(/[+-]?[^+-]+/g), val = x => terms.reduce((s, t) => { const m = t.match(/^([+-]?)(\d*)(x²|x)?$/); assert(m, eq + ' / ' + t); const c = Number(m[1] + (m[2] || (m[3] ? 1 : 0))); return s + c * (m[3] === 'x²' ? x * x : m[3] ? x : 1); }, 0);
  const xs = task.a.split(';').map(Number); assert(xs.length === 2 && xs[0] !== xs[1], eq);
  for (const x of xs) assert.strictEqual(val(x), 0, eq + ' x=' + x);
  forms.add(terms.length + (terms[0].startsWith('x') ? 'm' : 'a'));
}
assert(forms.size >= 4, 'quad forms: ' + [...forms]);
for (const [a, i] of [['1.5', '1 1/2'], ['0.5', '.5'], ['7', '7.'], ['7', '+7'], ['-3', '–3'], ['5', '5%']]) assert(C.check({ type: 'num', a }, i), i);
assert(!C.check({ type: 'num', a: '23' }, '2 3'));
assert(C.check({ type: 'num', a: '1/2' }, '0,5') && !C.check({ type: 'num', a: '1/2' }, '') && !C.check({ type: 'num', a: '0' }, 'abc'));
const S = { topic: {}, goal: ['uni'], grade: 9, minutes: 60, perWeek: 7, deadline: '2027-06-01' };
for (let i = 0; i < 8; i++) C.answer(S, 'order', true, false, '2026-12-13');
assert(!S.topic.order.mastered, 'one day is not mastery');
for (let i = 0; i < 2; i++) C.answer(S, 'order', true, false, '2026-12-14');
assert(S.topic.order.mastered && S.topic.order.due === '2026-12-15');
C.answer(S, 'order', false, false, '2026-12-15'); C.answer(S, 'order', false, false, '2026-12-16'); assert(!S.topic.order.mastered);
const route = C.path(S, TOPICS, id => !!Gen.G[id]), pos = id => route.findIndex(t => t.id === id);
for (const t of route) for (const n of t.need) if (pos(n) >= 0) assert(pos(n) < pos(t.id), `${n} before ${t.id}`);
assert.strictEqual(C.rootGap({ topic: {} }, TOPICS, 'quad'), 'order');
const G = [4, 5, 6, 7];
assert.strictEqual(C.placementNext({ 6: { ok: 6, n: 6 } }, 6, G), 7);
assert.strictEqual(C.placementNext({ 6: { ok: 1, n: 6 } }, 6, G), 5);
assert.strictEqual(C.placementNext({ 6: { ok: 1, n: 6 }, 5: { ok: 5, n: 6 } }, 6, G), null);
assert.strictEqual(C.placementLevel({ 6: { ok: 1, n: 6 }, 5: { ok: 5, n: 6 } }), 5);
assert.strictEqual(C.streak({ '2026-12-13': true, '2026-12-11': true }, '2026-12-13'), 2);
console.log('mistake value equals answer (no error message then):', collisions);
console.log('OK:', Object.keys(Gen.G).length, 'generators,', TOPICS.length, 'topics');

require('../app/js/gen2.js');
const Exam = require('../app/js/exam.js'), Content = require('../app/js/content.js');
for (const t of TOPICS) { assert(Gen.G[t.id], 'no generator ' + t.id); assert(Content[t.id] && Content[t.id].length === 6, 'no content ' + t.id); }
for (const [id, g] of Object.entries(Gen.G)) for (let i = 0; i < 2000; i++) {
  const task = g(r), text = JSON.stringify(task);
  assert(!/NaN|undefined|Infinity|− −|\+ -/.test(text), `${id}: ${text}`);
  assert(C.check(task, task.a), `${id}: ${text}`);
  const n = task.type === 'choice' ? 4 : 5, o = Gen.options(task, n, r);
  assert(o.length === n && o.filter(x => C.check(task, x)).length === 1, `${id}: ${text} ${o}`);
}
const ids2 = Object.keys(Gen.G).filter(id => TOPICS.some(t => t.id === id)).filter(id => { const g = TOPICS.find(t => t.id === id).g; return g >= 7 && g <= 11; });
for (let i = 0; i < 1000; i++) {
  const paper = Exam.profile(r, ids2);
  assert.strictEqual(paper.length, 40);
  assert.strictEqual(paper.reduce((s, x) => s + Exam.max(x), 0), 50);
  for (const x of paper) {
    assert(x.options.length >= 4 && new Set(x.options).size === x.options.length, JSON.stringify(x));
    const right = x.type === 'match' ? x.parts.map(p => p.a) : x.a;
    assert.strictEqual(Exam.points(x, right), Exam.max(x), JSON.stringify(x));
    assert.strictEqual(Exam.points(x, null), 0);
    if (x.type === 'multi') assert(x.options.length === 5 && x.a.length >= 1 && x.a.every(v => x.options.includes(v)), JSON.stringify(x));
  }
}
console.log('OK all:', Object.keys(Gen.G).length, 'generators, exam 40 tasks / 50 points');
{
  // high-level block: 5 different tasks per paper, each with one right option among 4 and a sane text
  for (let i = 0; i < 300; i++) {
    const hi = Exam.profile(r, ids2).filter(x => x.block === 'high');
    assert.strictEqual(hi.length, 5); assert.strictEqual(new Set(hi.map(x => x.id)).size, 5);
  }
  for (const id of Object.keys(Exam.HARD)) for (let i = 0; i < 2000; i++) {
    const x = Exam.high(r, id), text = JSON.stringify(x);
    assert(!/NaN|undefined|Infinity|− −|\+ -|\+ 0\b|− 0\b/.test(text), text);
    assert(x.options.length === 4 && new Set(x.options).size === 4 && x.options.filter(o => C.check({ ...x, type: 'num' }, o)).length === 1, text);
    assert(Number.isFinite(+x.a), text);
  }
  console.log('OK high level:', Object.keys(Exam.HARD).join(' '));
}
{
  // mock variety: every situation gives 5 clean tasks with one right option among 4; the last situation is not repeated
  const known = new Set(TOPICS.map(t => t.id));
  for (const name of Object.keys(Exam.CTX)) for (let i = 0; i < 2000; i++) {
    const set = Exam.CTX[name](r);
    assert.strictEqual(set.length, 5);
    for (const x of set) {
      const text = JSON.stringify(x);
      assert(!/NaN|undefined|Infinity|− −|\+ -/.test(text), text);
      assert(Gen.G[x.id] && known.has(x.id), 'context id ' + x.id);
      assert(x.options.length === 4 && new Set(x.options).size === 4 && x.options.filter(o => C.check({ ...x, type: 'num' }, o)).length === 1, text);
    }
  }
  for (let i = 0; i < 500; i++) { const last = Object.keys(Exam.CTX)[i % 9]; assert(Exam.profile(r, ids2, last).filter(x => x.block === 'context').every(x => x.ctx !== last)); }
  for (const id of Object.keys(Exam.MULTI)) for (let i = 0; i < 2000; i++) {
    const x = Exam.multi(r, id), text = JSON.stringify(x);
    assert(!/NaN|undefined|− −|\+ -/.test(text), text);
    assert(x.options.length === 5 && new Set(x.options).size === 5 && x.a.length >= 1 && x.a.length <= 3 && x.a.every(v => x.options.includes(v)), text);
  }
  for (const [a, b] of Exam.PAIRS) assert(Gen.G[a] && Gen.G[b], 'pair ' + a + b);
  console.log('OK mock variety:', Object.keys(Exam.CTX).length, 'situations,', Object.keys(Exam.MULTI).length, 'multi,', Exam.PAIRS.length, 'pairs,', Object.keys(Exam.HARD).length, 'high');
}

{
  const S = { topic: {}, goal: ['ent'], grade: 9, minutes: 60, perWeek: 7, deadline: '2027-03-01', log: {}, review: { n: 4, ok: 3 } };
  const route = C.path(S, TOPICS, id => !!Gen.G[id]), p = C.plan(S, route, '2026-12-14');
  assert.strictEqual(p.weeks.flatMap(w => w.ids).length + p.left.length, route.length);
  const short = C.plan({ ...S, deadline: '2026-12-21' }, route, '2026-12-14');
  assert(short.left.length > 0 && short.weeks.flatMap(w => w.ids).length <= 3);
  S.plan = { start: '2026-12-14', until: '2027-03-01', ids: route.map(t => t.id) };
  assert.strictEqual(C.progress(S, '2026-12-14').gap, 0); assert(C.progress(S, '2027-02-01').gap < 0);
  C.log(S, '2026-12-14', true, 30, false); C.log(S, '2026-12-14', false, 9999, true);
  const st = C.stats(S, '2026-12-14');
  assert(st.tasks === 2 && st.accuracy === 50 && st.minutes === 4 && st.retention === 75);
  console.log('OK plan and analytics');
}

{
  require('../app/js/variants.js');
  const Fig = require('../app/js/figures.js');
  let total = 0, problems = [];
  for (const t of TOPICS) {
    assert(Gen.G[t.id] && Content[t.id], 'missing ' + t.id);
    const have = Gen.kinds(t.id);
    if (have.length < 3) problems.push(t.id + ' only ' + have);
    total += have.length;
    for (const kind of have) for (let i = 0; i < 1500; i++) {
      const task = kind === 'calc' ? Gen.G[t.id](r) : kind === 'check' ? Gen.check(t.id, r) : Gen.V[t.id][kind](r);
      const text = JSON.stringify(task), at = `${t.id}/${kind}: ${text}`;
      assert(!/NaN|undefined|Infinity|− −|\+ -|\d\.\d{6,}/.test(text), at);
      assert(C.check(task, task.a), 'own answer ' + at);
      if (task.fig) { const s = Fig.draw(task.fig); assert(s.startsWith('<svg') && !/NaN|undefined/.test(s), 'figure ' + at); }
      if (kind !== 'check') { const n = task.type === 'choice' ? 4 : 5, o = Gen.options(task, n, r); assert(o.length === n && o.filter(x => C.check(task, x)).length === 1, 'options ' + at + ' ' + o); }
      if (Array.isArray(task.q)) assert(task.q.length === 3 && task.q.every(Boolean), 'languages ' + at);
    }
  }
  assert.deepStrictEqual(problems, []);
  console.log('OK variants:', TOPICS.length, 'topics,', total, 'task types');
}

{
  const S = { topic: {} };
  for (let i = 0; i < 8; i++) C.answer(S, 'order', true, false, '2026-12-14', 'calc');
  assert(!S.topic.order.mastered, 'one task type is not enough');
  C.answer(S, 'order', true, false, '2026-12-14', 'check');
  assert(!S.topic.order.mastered);
  C.answer(S, 'order', true, false, '2026-12-14', 'word');
  assert(!S.topic.order.mastered, 'needs a second day');
  C.answer(S, 'order', true, false, '2026-12-15', 'word');
  assert(S.topic.order.mastered);
  const window = {}; global.window = window; require('../app/js/i18n.js');
  for (const t of TOPICS) for (const k of Gen.kinds(t.id)) for (let i = 0; i < 40; i++) {
    const x = k === 'calc' ? Gen.G[t.id](r) : k === 'check' ? Gen.check(t.id, r) : Gen.V[t.id][k](r);
    for (const [, key] of x.wrong) assert(window.I18N.has('e_' + key), 'no message ' + key);
  }
  console.log('OK mastery and mistake messages');
}

{
  const route = C.path({ topic: {}, goal: ['ent'], grade: 9 }, TOPICS, id => !!Gen.G[id]), pos = id => route.findIndex(t => t.id === id);
  for (const t of route) for (const n of t.need) if (pos(n) >= 0) assert(pos(n) < pos(t.id), `${n} before ${t.id}`);
  assert(pos('percent') < pos('det') || pos('det') < 0);
  console.log('OK route');
}

{
  require('../app/js/topics3.js'); require('../app/js/topics4.js'); require('../app/js/topics5.js');
  const V = require('../app/js/value.js');
  for (const id of ['algfrac', 'rateineq', 'logineq', 'sysexp', 'quadri', 'sinecos', 'rounds', 'space3d', 'absval', 'disc', 'extroot', 'antideriv', 'param']) {
    assert(Gen.kinds(id).length >= 4, id + ' ' + Gen.kinds(id));
    assert(Content[id].length === 6, id);
    for (const kind of Gen.kinds(id)) for (let i = 0; i < 1500; i++) {
      const task = kind === 'calc' ? Gen.G[id](r) : kind === 'check' ? Gen.check(id, r) : Gen.V[id][kind](r), text = JSON.stringify(task);
      assert(!/NaN|undefined|Infinity|− −|\+ -/.test(text), text);
      assert(C.check(task, task.a), text);
      const o = Gen.options(task, 4, r);
      assert(task.type !== 'num' || (o.length === 4 && o.filter(x => C.check(task, x)).length === 1), text + o);
    }
  }
  // interval answers checked by brute force
  for (let i = 0; i < 500; i++) {
    const task = Gen.G.rateineq(r), m = task.q[0].replace(/−/g, '-').match(/\(x ([+-]) (\d+)\) \/ \(x ([+-]) (\d+)\)/);
    const p = Number(m[1] + m[2]), q = Number(m[3] + m[4]);
    let count = 0; for (let x = -100; x <= 100; x++) if (x + q !== 0 && (x + p) / (x + q) <= 0) count++;
    assert.strictEqual(String(count), task.a, task.q[0]);
  }
  const known = new Set(TOPICS.map(t => t.id));
  for (const id of Object.keys(Exam.HARD)) assert(known.has(id), 'high-level id: ' + id);
  for (const ids of [...V.PROFILE, ...V.LIT]) for (const id of ids) assert(known.has(id), 'spec map: ' + id);
  assert.strictEqual(V.score([...known]).profile, 50); assert.strictEqual(V.score([...known]).literacy, 10);
  const S = { topic: {}, goal: ['ent'], grade: 11, minutes: 60, perWeek: 6, deadline: '2027-06-01' };
  const route = C.path(S, TOPICS, id => !!Gen.G[id]), pos = id => route.findIndex(t => t.id === id);
  for (const t of route) for (const need of t.need) if (pos(need) >= 0) assert(pos(need) < pos(t.id), `${need} before ${t.id}`);
  // the point of the ordering: the first fifth of the route holds clearly more than a fifth of the points
  const fifth = V.score(route.slice(0, Math.round(route.length / 5)).map(t => t.id)), hoursAll = route.reduce((s, t) => s + V.hours(t), 0);
  let h = 0; const early = route.filter(t => (h += V.hours(t)) <= hoursAll / 5).map(t => t.id), e = V.score(early);
  console.log('topics', route.length, 'hours', hoursAll, '| 20% of time gives profile', e.profile, '/50, literacy', e.literacy, '/10 |', 'core', C.coreSet(S, TOPICS, id => !!Gen.G[id]).size);
  // compare with the school order (grade by grade) for the same fifth of the time
  let g = 0; const school = V.score(route.slice().sort((a, b) => a.g - b.g).filter(t => (g += V.hours(t)) <= hoursAll / 5).map(t => t.id));
  console.log('school order, same time:', school.profile, '/50', school.literacy, '/10');
  assert(e.profile + e.literacy > school.profile + school.literacy, 'ordering is no better than the school order');
  for (const target of [20, 30, 40]) console.log(' target', target, JSON.stringify(V.toTarget(route, [], target)));
  console.log('OK value engine');
}

{
  const V = require('../app/js/value.js');
  const S = { topic: {}, goal: ['ent'], grade: 11, minutes: 30, perWeek: 5, deadline: '2027-06-12', target: 25 };
  const full = C.path(S, TOPICS, id => !!Gen.G[id]), f = C.focus(S, full, '2026-12-14'), ids = f.route.map(t => t.id);
  assert(f.hidden.length > 0 && f.route.length + f.hidden.length === full.length);
  assert(V.score(ids).profile >= 31 && V.score(ids).literacy === 10, JSON.stringify(V.score(ids)));
  for (const t of f.route) for (const n of t.need) if (full.some(x => x.id === n)) assert(ids.indexOf(n) >= 0 && ids.indexOf(n) < ids.indexOf(t.id), t.id);
  assert.strictEqual(C.focus({ ...S, minutes: 240, perWeek: 7 }, full, '2026-12-14').hidden.length, 0);
  assert.strictEqual(C.focus({ ...S, target: 45 }, full, '2026-12-14').hidden.length, 0);
  assert.strictEqual(C.focus({ ...S, goal: ['gaps'] }, full, '2026-12-14').hidden.length, 0);
  console.log('OK focus: keeps', f.route.length, 'of', full.length, 'hours', f.route.reduce((h, t) => h + V.hours(t), 0));
}

{ const W = require('../app/js/why.js'); require('../app/js/why2.js'); for (const t of TOPICS) assert(W[t.id], 'why missing ' + t.id); for (const [id, w] of Object.entries(W)) { assert(TOPICS.some(t => t.id === id), id); assert(w.length === 6 && w.every(Boolean), id); } console.log('OK why:', Object.keys(W).length); }

{ require('../app/js/stories.js');
  for (const id of ['geom','sysineq','trig','powers','rounds','quad','order','system','rect','volume','muldiv']) {
    assert(Gen.V[id].stories >= 2, id);
    const seen = new Set();
    for (let i = 0; i < 3000; i++) { const task = Gen.V[id].word(r), text = JSON.stringify(task); seen.add(task.q[0].replace(/\d+/g, '#'));
      assert(!/NaN|undefined|Infinity|− −|\+ -/.test(text), text); assert(C.check(task, task.a), text);
      const o = Gen.options(task, 4, r); assert(o.length === 4 && o.filter(x => C.check(task, x)).length === 1, text + o); }
    assert(seen.size >= Gen.V[id].stories, id + ' stories seen ' + seen.size);
  } console.log('OK stories'); }

{ const V = require('../app/js/value.js'), S0 = { topic: {}, goal: ['ent'], grade: 11 }, rt = C.path(S0, TOPICS, id => !!Gen.G[id]);
  const a = V.reach(rt, [], 20), b = V.reach(rt, [], 60), z = V.reach(rt, [], 0);
  assert(z.topics === 0 && b.topics > a.topics && b.profile >= a.profile && a.profile > 0);
  const M = { topic: {}, goal: ['ent'] }; C.answer; for (let i = 0; i < 8; i++) C.answer(M, 'order', true, false, i < 4 ? '2026-12-12' : '2026-12-13'); assert.strictEqual(M.topic.order.at, '2026-12-13'); console.log('OK reach and mastery date'); }

{ const R = require('../app/js/ready.js'), V = require('../app/js/value.js'), day = '2026-12-15';
  const mk = () => ({ topic: {}, exams: [], goal: ['ent'] });
  const empty = R.profile(mk(), day); assert(empty.mid > 7 && empty.mid < 11 && empty.high - empty.low >= 6, JSON.stringify(empty));   // guessing floor, wide range
  const S = mk(); for (const id of Object.keys(V.profile)) { S.topic[id] = { hist: [1, 1, 1, 1, 1, 1, 1, 1], mastered: true, due: '2027-01-01', n: 8, sec: 8 * 60 }; }
  const full = R.profile(S, day); assert(full.mid > 33 && full.mid <= 50 && full.low < full.high, JSON.stringify(full));
  // one bad mock must not drag a strong topic record down to 60/100
  S.exams = [{ kind: 'prof', score: 30, max: 50, date: day, byType: { single: [18, 25], context: [3, 5], multi: [4, 10], match: [5, 10] }, missed: ['quad'], knownMissed: ['quad', 'powers', 'trig'], blank: 5, slow: 6 }];
  const mixed = R.profile(S, day); assert(mixed.mid > 30 && mixed.mid < full.mid && mixed.gap < 0, JSON.stringify(mixed)); assert(mixed.mid > 33, 'one mock dominates: ' + mixed.mid);
  const why = R.causes(S); assert(['c_blank', 'c_slow', 'c_format', 'c_careless'].every(c => why.includes(c)), why.join());
  assert(R.speed(S).share === 100); S.topic.quad.sec = 8 * 200; assert(R.speed(S).slow[0].id === 'quad');
  const more = mk(); more.topic.order = { hist: [1, 1, 1, 1, 1, 1, 1, 1], mastered: true, due: '2027-01-01' }; assert(R.profile(more, day).mid > empty.mid);
  const late = mk(); late.topic.order = { hist: [1, 1, 1, 1, 1, 1, 1, 1], mastered: true, due: '2026-10-01' }; assert(R.profile(late, day).mid < R.profile(more, day).mid);
  assert(R.gains(mk(), TOPICS, day).length === 3);
  console.log('OK readiness: empty', empty.low + '-' + empty.high, 'full', full.low + '-' + full.high, 'mixed', mixed.low + '-' + mixed.high); }

{ // answers typed the way learners write them
  const ok = (type, a, i) => assert(C.check({ type, a }, i), `${a} <- ${i}`), no = (type, a, i) => assert(!C.check({ type, a }, i), `${a} !<- ${i}`);
  ok('num', '4', 'x = 4'); ok('num', '-3', 'x₁ = −3'); ok('num', '76', '76°'); ok('num', '120', '120 м²'); ok('num', '300', '300 ₸'); ok('num', '12', '12 km');
  ok('set', '4;5', '4, 5'); ok('set', '4;5', '5 4'); ok('set', '4;5', 'x₁ = 4; x₂ = 5'); ok('set', '0.5;2', '0,5;2'); ok('num', '4.5', '4,5');
  no('num', '23', '2 3'); no('num', '5', '5x'); no('set', '4;5', '4,5;6'); no('set', '4;5', '4');
  // shown text has no "1x", "+ 0", "+ −" after tidy, in any task type
  require('../app/js/topics3.js'); require('../app/js/topics4.js'); require('../app/js/topics5.js');
  const Tidy = require('../app/js/tidy.js'), ugly = /(^|[^\d.,\w])1[a-zA-Zα-ω]|[+−-] 0[a-zα-ω]|[+−] 0(?![\d.,])|\^1(?![\d.,])|\+ −|− −|\+ -/;
  for (const t of TOPICS) for (const k of Gen.kinds(t.id)) for (let i = 0; i < 300; i++) {
    const x = Tidy.tidy(k === 'calc' ? Gen.G[t.id](r) : k === 'check' ? Gen.check(t.id, r) : Gen.V[t.id][k](r));
    for (const s of [x.q, x.steps].flat(2)) if (typeof s === 'string') assert(!ugly.test(s), `${t.id}/${k}: ${s}`);
  }
  console.log('OK typed answers and clean text');
}

{ // Russian nouns agree with the number before them ("3 шара", not "3 шаров")
  assert.strictEqual(Gen.pl(1, 'шар', 'шара', 'шаров'), '1 шар'); assert.strictEqual(Gen.pl(22, 'шар', 'шара', 'шаров'), '22 шара');
  assert.strictEqual(Gen.pl(12, 'шар', 'шара', 'шаров'), '12 шаров'); assert.strictEqual(Gen.pl(111, 'шар', 'шара', 'шаров'), '111 шаров');
  const forms = [['шар', 'шара', 'шаров'], ['ученик', 'ученика', 'учеников'], ['квадрат', 'квадрата', 'квадратов'], ['оборот', 'оборота', 'оборотов'], ['подписчик', 'подписчика', 'подписчиков'],
    ['тетрадь', 'тетради', 'тетрадей'], ['булочку', 'булочки', 'булочек'], ['книгу', 'книги', 'книг'], ['порцию', 'порции', 'порций'], ['лампа', 'лампы', 'ламп'], ['минута', 'минуты', 'минут'], ['билет', 'билета', 'билетов']];
  const pre = /(?:^|\s)(?:из|от|до|у|без|для|с|со|к|о|об|в|во|при|за|под|над|около|по)\s$/i;
  for (const t of TOPICS) for (const k of Gen.kinds(t.id)) for (let i = 0; i < 200; i++) {
    const x = k === 'calc' ? Gen.G[t.id](r) : k === 'check' ? Gen.check(t.id, r) : Gen.V[t.id][k](r);
    const ru = Array.isArray(x.q) && x.q.length === 3 && typeof x.q[0] === 'string' ? x.q[0] : '';
    for (const m of ru.matchAll(/(?<![\d.,\/^])(\d+) (?:одинаковых |одинаковый )?([а-яё]+)/g)) {
      if (pre.test(ru.slice(0, m.index))) continue;
      const f = forms.find(f => f.includes(m[2])); if (f) assert(Gen.pl(+m[1], ...f).endsWith(' ' + m[2]), `${t.id}/${k}: ${ru}`);
    }
  }
  console.log('OK russian plurals');
}

/* personal pace: hours per topic from the learner's own history */
{
  const V = require('../app/js/value.js'), quad = TOPICS.find(t => t.id === 'quad'), lin = TOPICS.find(t => t.id === 'linear');
  const few = { log: { '2026-12-01': { n: 10, ok: 8, sec: 600 } }, topic: {} };
  assert(!C.speed(few).ok && C.speed(few).n === 10, 'too little data → assumption');
  V.setPace(C.speed(few)); assert.strictEqual(V.hours(quad), V.base(quad));
  const slow = { log: { '2026-12-01': { n: 60, ok: 36, sec: 60 * 100 } }, topic: { quad: { hist: [0, 1, 0, 0, 1, 0], n: 12, sec: 12 * 150, mastered: false }, linear: { hist: [1, 1, 1, 1, 1, 1, 1], n: 7, sec: 7 * 40, mastered: false } } };
  const sp = C.speed(slow);
  assert(sp.ok && sp.k > 1.3 && sp.own.quad > sp.k, 'slow learner is slower, slowest on quad: ' + JSON.stringify(sp));
  V.setPace(sp);
  assert(V.hours(quad) > V.base(quad), 'quad takes longer');
  assert(V.hours(lin) < V.base(lin), 'almost done topic takes less');
  const fast = C.speed({ log: { a: { n: 40, ok: 38, sec: 40 * 30 } }, topic: {} });
  assert(fast.k < 1, 'fast learner'); V.setPace(fast); assert(V.hours(TOPICS[0]) <= V.base(TOPICS[0]));
  V.setPace(null); assert.strictEqual(V.hours(quad), V.base(quad));
  console.log('OK pace: slow k', sp.k, 'quad', sp.per.quad, 'fast k', fast.k);
}

/* mock mistakes move topics up in the plan */
{
  const base = { topic: {}, goal: ['ent'], grade: 11, minutes: 60, perWeek: 7, deadline: '2027-06-01', exams: [] };
  const r0 = C.path(base, TOPICS, id => !!Gen.G[id]).map(t => t.id);
  const late = r0.filter(id => require('../app/js/value.js').profile[id]).at(-1);
  const r1 = C.path({ ...base, exams: [{ kind: 'prof', missed: [late] }] }, TOPICS, id => !!Gen.G[id]).map(t => t.id);
  assert(r1.indexOf(late) < r0.indexOf(late), `missed ${late} moves up: ${r0.indexOf(late)} → ${r1.indexOf(late)}`);
  for (const t of TOPICS) for (const n of t.need) if (r1.includes(n) && r1.includes(t.id)) assert(r1.indexOf(n) < r1.indexOf(t.id), 'prereq order kept');
  console.log('OK mock boost:', late, r0.indexOf(late), '→', r1.indexOf(late));
}

/* trap tasks: "what was the mistake?" */
{
  const Traps = require('../app/js/traps.js'), I = global.window.I18N, has = k => I.has('e_' + k), pool = I.errKeys();
  let rr = 7; const r = () => (rr = rr * 48271 % 2147483647) / 2147483647;
  let n = 0, topics = 0;
  for (const t of TOPICS) {
    let any = false;
    for (let i = 0; i < 20; i++) {
      const x = Traps.make(t.id, r, has, pool, ['sign']);
      if (!x) continue; any = true; n++;
      assert(x.options.includes(x.a) && new Set(x.options).size === x.options.length && x.options.length >= 3, t.id + ' options ' + x.options);
      assert(x.options.every(o => has(o.slice(2))), t.id + ' texts');
      const q = x.q.join(' '); assert(!/NaN|undefined|Infinity| X\./.test(q), t.id + ': ' + q);
    }
    if (any) topics++;
  }
  assert(topics >= 20, 'traps for ' + topics + ' topics');
  console.log('OK traps:', n, 'tasks over', topics, 'topics');
}
{ // stages come from mastered topics; review gaps never jump past the UNT; week days count, nothing is lost
  assert.strictEqual(C.stage(0), 0); assert.strictEqual(C.stage(3), 1); assert.strictEqual(C.stage(39), 3); assert.strictEqual(C.stage(73), 4);
  assert.strictEqual(C.gapTo({ goal: ['ent'], deadline: '2027-01-10' }, '2027-01-01', 16), 4);
  assert.strictEqual(C.gapTo({ goal: ['gaps'], deadline: '2027-01-10' }, '2027-01-01', 16), 16);
  assert.strictEqual(C.gapTo({ goal: ['ent'], deadline: '2027-06-10' }, '2027-01-01', 16), 16);
  assert.strictEqual(C.weekDays({ '2027-01-07': true, '2027-01-05': true, '2026-12-30': true }, '2027-01-07'), 2);
  console.log('OK stage, exam-aware spacing, week days'); }
{ // progress map, self comparison, learning metrics
  const S = { topic: {}, goal: ['gaps'], grade: 9 };
  for (let i = 0; i < 10; i++) C.answer(S, 'order', i < 4, false, '2026-12-01', 'calc');
  assert.strictEqual(C.selfCompare(S.topic.order), null, 'needs 20 answers');
  for (let i = 0; i < 10; i++) C.answer(S, 'order', i < 8, false, '2026-12-02', i % 2 ? 'word' : 'calc');
  assert.deepStrictEqual(C.selfCompare(S.topic.order), { was: 4, now: 8 });
  assert.strictEqual(S.met.fresh.n, 1, 'word is a new type once');
  C.answer(S, 'order', true, false, '2026-12-12', 'calc');
  assert.deepStrictEqual(S.met.late, { n: 1, ok: 1 }, 'right after 10 days away');
  C.answer(S, 'order', true, true, '2026-12-20', 'calc');
  assert.deepStrictEqual(S.met.late, { n: 2, ok: 1 }, 'a hinted answer is not counted as right');
  assert.strictEqual(C.mapState3(undefined, '2026-12-20'), null);
  assert.strictEqual(C.mapState3({ hist: [1], mastered: false }, '2026-12-20'), 'progress');
  assert.strictEqual(C.mapState3({ hist: [1], mastered: true, due: '2026-12-25' }, '2026-12-20'), 'mastered');
  assert.strictEqual(C.mapState3({ hist: [1], mastered: true, due: '2026-12-19' }, '2026-12-20'), 'review');
  const log = { '2026-12-01': { n: 10, ok: 4 }, '2026-12-05': { n: 3, ok: 2 }, '2026-12-10': { n: 10, ok: 8 } };
  assert.deepStrictEqual(C.selfAll(log), { was: 4, now: 8, from: '2026-12-01' });
  assert.strictEqual(C.selfAll({ '2026-12-01': { n: 12, ok: 4 } }), null, 'one day cannot be compared with itself');
  console.log('OK topic map, self comparison, metrics');
}

/* sketchnote lessons: every lesson builds in every language, its topics exist, its mistake links point at real steps */
{
  const Sketch = require('../app/js/sketch.js'), SL = require('../app/js/lessons.js'); require('../app/js/lessons2.js'); require('../app/js/lessons3.js');
  const ids = new Set(TOPICS.map(x => x.id));
  for (const x of SL.LIST) {
    for (const lang of [0, 1, 2]) {
      const B = Sketch.builder((s, size) => [...s].length * size * 0.5);
      x.draw(B, lang);
      assert.ok(B.steps.length >= 4 && B.steps.length <= 7, `${x.id}: 4–7 blocks`);
      assert.ok(B.steps.every((s, i) => !i || s.focus >= B.steps[i - 1].focus - 300), `${x.id}: blocks go down the page`);
      assert.ok(B.steps.every(s => s.els.length && s.focus >= 0 && s.focus <= x.height), `${x.id}: every block draws inside the page`);
      for (const [k, st] of Object.entries(x.traps)) assert.ok(st > 0 && st < B.steps.length, `${x.id}: trap ${k} → step ${st}`);
    }
    for (const id of x.topics) { assert.ok(ids.has(id), `${x.id}: topic ${id} exists`); assert.strictEqual(SL.forTopic(id), x); }
    assert.ok(x.title.length === 3 && x.title.every(Boolean), `${x.id}: title in ru/kk/en`);
  }
  assert.strictEqual(SL.stepFor('quad', 'vieta'), 4);
  assert.strictEqual(SL.stepFor('quad', 'nothing'), 0);
  assert.strictEqual(SL.forTopic('order'), null);
  console.log(`OK sketchnote lessons: ${SL.LIST.length}`);
}

/* answers checked a second way, not by the formula of the generator */
{
  const near = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m}: ${a} is not ${b}`);
  const SUB = '₀₁₂₃₄₅₆₇₈₉', log = (base, x) => Math.log(+x) / Math.log(base);
  const seen = new Set();
  for (let i = 0; i < 4000; i++) {
    const task = Gen.G.logprops(r), m = task.q[0].replace('Вычисли: ', '').replace(/log([₀-₉]+)/g, (_, d) => 'L' + [...d].map(c => SUB.indexOf(c)).join('') + 'L').replace(/lg/g, 'L10L').match(/^(?:(\d+)·)?L(\d+)L (\d+) ([+−]) L(\d+)L (\d+)$/);
    assert(m, task.q[0]); seen.add(task.q[0]);
    near((+m[1] || 1) * log(+m[2], m[3]) + (m[4] === '+' ? 1 : -1) * log(+m[5], m[6]), +task.a, task.q[0]);
  }
  assert(seen.size > 15);
  // "how many" is never negative
  for (const id of Object.keys(Gen.G)) for (let i = 0; i < 1600; i++) {
    const task = Gen.task(id, r, i % 8), q = [].concat(task.q)[0];
    if (task.type === 'num' && /сколько/i.test(q)) assert(C.value(task.a) >= 0, `${id}: ${q} = ${task.a}`);
  }
  for (let i = 0; i < 20000; i++) { const q = Gen.V.sysineq.word(r), m = q.q[0].match(/(\d+)–(\d+) °C, ночью по плану (\d+)–(\d+)/); if (m) assert(+m[3] < +m[4], q.q[0]); }
  // "choose everything equal to n": no wrong option is equal to n
  for (let i = 0; i < 4000; i++) {
    const it = Exam.multi(r, 'logs'), n = +it.q[0].split(' ').pop();
    for (const o of it.options) { const m = o.match(/^(?:log_(\d+)|lg)\((\d+)\)$/); assert.strictEqual(Math.abs(log(+m[1] || 10, m[2]) - n) < 1e-9, it.a.includes(o), `${it.q[0]}: ${o}`); }
  }
  // a shown wrong answer is explained by its own mistake
  for (let i = 0; i < 4000; i++) { const base = Gen.check('linear', r); if (base.a === 'no') assert(['transfer', 'noDivide'].includes(base.wrong[0][1])); }
  for (const [a, i] of [['12000', '12 000'], ['1200000', '1 200 000 ₸'], ['-1400', '−1 400']]) assert(C.check({ type: 'num', a }, i), i);
  assert(!C.check({ type: 'num', a: '1200' }, '12 00'));
  console.log('OK answers checked a second way');
}
/* the mistake notebook: a wrong answer stays in it with or without a confidence mark, only a right one without help removes it */
{
  const S = { mistakes: ['a'], fixed: 0, xp: 0 }, put = (id, o) => { C.notebook(S, id, o); return S.mistakes.join(); };
  assert.strictEqual(put('b', { ok: false }), 'a,b'); assert.strictEqual(put('b', { ok: false }), 'a,b');
  assert.strictEqual(put('c', { ok: false, sure: true }), 'c,a,b'); assert.deepStrictEqual([S.fixed, S.xp], [0, 0]);
  assert.strictEqual(put('a', { ok: true, hint: true }), 'c,a,b'); assert.strictEqual(S.xp, 2);
  assert.strictEqual(put('a', { ok: true, sure: true, fix: true }), 'c,b'); assert.deepStrictEqual([S.fixed, S.xp], [1, 7]);
  console.log('OK mistake notebook');
}
