/* Pure logic, no DOM. Tested by tests/core.test.js */
(function (root) {
  const Value = typeof module !== 'undefined' ? require('./value.js') : root.Value;
  const INTERVALS = [1, 3, 7, 16, 35];
  const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return dayStr(d); };
  const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);

  function value(s) {
    // "x = 4", "x₁ = 4", "76°", "120 м²", "300 ₸" are read as the number itself
    let v = String(s).trim().replace(/[−–—]/g, '-').replace(/^[a-zа-яё][\w₀-₉]*\s*=\s*/i, '').replace(/\s*[%°₸]$/, '').replace(/\s+[a-zа-яё]+\.?[²³]?$/i, '').replace(/,/g, '.').replace(/^\+/, '');
    const mixed = v.match(/^(-?)(\d+)\s+(\d+)\/(\d+)$/);            // 1 1/2
    if (mixed) return Number(mixed[4]) ? (mixed[1] ? -1 : 1) * (Number(mixed[2]) + Number(mixed[3]) / Number(mixed[4])) : NaN;
    if (/^-?[1-9]\d{0,2}(?:\s\d{3})+(?:\.\d+)?$/.test(v)) v = v.replace(/\s/g, '');   // "12 000" is 12000
    if (/\d\s+\d/.test(v)) return NaN;                                // "2 3" is not 23
    v = v.replace(/\s/g, '');
    const m = v.match(/^(-?(?:\d+\.?\d*|\.\d+))(?:\/(-?(?:\d+\.?\d*|\.\d+)))?$/);
    return m && Number(m[2] || 1) !== 0 ? Number(m[1]) / Number(m[2] || 1) : NaN;
  }
  const same = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-6;
  function check(task, input) {
    if (task.type === 'choice') return input === task.a;
    if (task.type === 'num') return same(value(input), value(task.a));
    const parse = s => String(s).split(';').map(value).sort((x, y) => x - y);
    const a = parse(task.a);
    let b = parse(input);
    // "4, 5" or "4 5" for two roots: a list without ";" is accepted when it has the right length
    if (!String(input).includes(';') && a.length > 1) { const alt = String(input).trim().split(/\s*,\s*|\s+/).map(value).sort((x, y) => x - y); if (alt.length === a.length) b = alt; }
    return a.length === b.length && a.every((x, i) => same(x, b[i]));
  }

  /* with the UNT ahead, a review gap never jumps past the exam: at most half of the days left,
     so a mastered topic is seen at least once more before the test (spacing is tuned to the retention period) */
  const gapTo = (S, today, gap) => {
    if (!S.goal || !S.goal.includes('ent') || !S.deadline) return gap;
    const left = daysBetween(today, S.deadline);
    return left > 1 ? Math.min(gap, Math.max(1, Math.floor(left / 2))) : gap;
  };
  const rec = (S, id) => (S.topic[id] ||= { hist: [], box: 0, due: null, mastered: false, assumed: false, miss: 0 });
  const accuracy = h => (h && h.length ? Math.round(100 * h.reduce((a, b) => a + b, 0) / h.length) : null);
  /* mastery: 7 right out of the last 8 without help. Then it comes back on a growing schedule;
     two failed reviews in a row take mastery away. A hinted answer counts as not yet known. */
/* the mistake notebook: a wrong answer goes in (a confident one to the front), only a right answer without help takes it out */
  function notebook(S, id, { ok, hint, sure, fix }) {
    const rest = S.mistakes.filter(x => x !== id);
    if (!ok) { if (sure) S.mistakes = [id, ...rest]; else if (!S.mistakes.includes(id)) S.mistakes.push(id); return; }
    if (hint) { S.xp += 2; return; }
    if (fix) S.fixed++;
    S.mistakes = rest; S.xp += 5;
  }
  function answer(S, id, ok, hinted, today, kind) {
    const t = rec(S, id), good = ok && !hinted;
    // a right "is this correct?" answer is a coin flip, so it proves nothing
    if (kind === 'check' && ok) return t;
    /* metrics of real learning, kept on the device only: right after a week or more away from the topic,
       and right on a task type the learner meets in this topic for the first time */
    if (kind !== 'check') {
      const m = (S.met ||= { late: { n: 0, ok: 0 }, fresh: { n: 0, ok: 0 } }), last = t.hd && t.hd.length ? t.hd[t.hd.length - 1] : null;
      if (last && daysBetween(last, today) >= 7) { m.late.n++; if (good) m.late.ok++; }
      const ks = (t.ks ||= [...(t.kinds || [])]), k = kind || 'calc';
      if (t.hist.length && !ks.includes(k)) { m.fresh.n++; if (good) m.fresh.ok++; }
      if (!ks.includes(k)) ks.push(k);
      // the learner against themselves: the first 10 answers in a topic are kept, the latest 10 roll on
      const f = (t.f ||= { n: 0, ok: 0 }); if (f.n < 10) { f.n++; if (good) f.ok++; }
      t.r = [...(t.r || []), good ? 1 : 0].slice(-10); t.cnt = (t.cnt || 0) + 1;
    }
    t.hist = [...t.hist, good ? 1 : 0].slice(-8);
    // task types and days are counted over the same last 8 answers as the mastery rule
    t.hk = [...(t.hk || []), good ? kind || 'x' : null].slice(-8); t.hd = [...(t.hd || []), today].slice(-8);
    t.kinds = [...new Set(t.hk.filter(k => k && k !== 'x'))];
    if (t.mastered) {
      if (t.due && t.due <= today) {
        if (good) { t.box = Math.min(t.box + 1, INTERVALS.length - 1); t.miss = 0; t.due = addDays(today, gapTo(S, today, INTERVALS[t.box])); }
        else { t.miss++; t.box = 0; t.due = addDays(today, 1); if (t.miss >= 2) { t.mastered = false; t.due = null; t.hist = [0]; t.hk = [null]; t.hd = [today]; } }
      }
    } else if (t.hist.length === 8 && t.hist.reduce((a, b) => a + b, 0) >= 7 && (!kind || t.kinds.length >= 2) && new Set(t.hd).size >= 2) { t.mastered = true; t.at = today; t.box = 0; t.miss = 0; t.due = addDays(today, gapTo(S, today, INTERVALS[0])); }
    return t;
  }

  /* "was 4 of 10, now 8 of 10": only once the first 10 and the latest 10 answers do not overlap */
  const selfCompare = t => (t && t.f && t.f.n >= 10 && (t.cnt || 0) >= 20 && t.r && t.r.length >= 10 ? { was: t.f.ok, now: t.r.reduce((a, b) => a + b, 0) } : null);
  /* the same over all topics, from the day log: the first study days against the latest, 10+ tasks each */
  function selfAll(log) {
    const days = Object.keys(log || {}).sort(), take = list => { let n = 0, ok = 0, i = 0; for (; i < list.length && n < 10; i++) { n += log[list[i]].n || 0; ok += log[list[i]].ok || 0; } return { n, ok, used: i }; };
    const a = take(days), b = take([...days].reverse());
    if (a.n < 10 || b.n < 10 || a.used + b.used > days.length) return null;
    return { was: Math.round(10 * a.ok / a.n), now: Math.round(10 * b.ok / b.n), from: days[0] };
  }
  /* the topic map has three states: mastered, in progress, time to review */
  const mapState3 = (r, today) => (!r ? null : r.mastered ? (r.due && r.due <= today ? 'review' : 'mastered') : r.assumed && !r.hist.length ? 'mastered' : r.hist.length ? 'progress' : null);
  const known = (S, id) => !!(S.topic[id] && (S.topic[id].mastered || S.topic[id].assumed));
  /* the root of a problem: the deepest prerequisite that is not known yet */
  function rootGap(S, topics, id, seen = new Set()) {
    const t = topics.find(x => x.id === id);
    for (const n of t ? t.need : []) {
      if (seen.has(n)) continue; seen.add(n);
      const deeper = rootGap(S, topics, n, seen);
      if (deeper) return deeper;
      if (!known(S, n) || (accuracy(S.topic[n]?.hist) ?? 100) < 60) return n;
    }
    return null;
  }
  /* what to study: everything the goal needs, ordered by value per hour, never before its prerequisites */
  const top = S => (S.goal.includes('uni') ? 12 : S.goal.includes('ent') ? Math.max(11, S.grade) : S.grade);
  /* topics lost in the last two profile mocks: they count double in the plan order (an assumption) */
  const MOCK_BOOST = 2;
  const mockMissed = S => new Set((S.exams || []).filter(e => e.kind === 'prof').slice(-2).flatMap(e => Array.isArray(e.missed) ? e.missed : []));
  function path(S, topics, playable) {
    const left = topics.filter(t => playable(t.id) && t.g <= top(S) && !known(S, t.id));
    const vals = Value.values(S.goal, S.grade, topics);
    if (S.goal.includes('ent')) mockMissed(S).forEach(id => { if (vals[id] > 0) vals[id] *= MOCK_BOOST; });
    // goal "UNT only": topics worth nothing for the exam stay out unless a worthwhile topic stands on them
    if (S.goal.length && S.goal.every(g => g === 'ent')) {
      const byId = Object.fromEntries(left.map(t => [t.id, t])), keep = new Set(), mark = t => { if (!t || keep.has(t.id)) return; keep.add(t.id); t.need.forEach(n => mark(byId[n])); };
      left.filter(t => vals[t.id] > 0).forEach(mark);
      return Value.order(left.filter(t => keep.has(t.id)), vals);
    }
    return Value.order(left, vals);
  }
  /* the half-of-all-value core for this goal, counted from zero so it does not move as the learner progresses */
  const coreSet = (S, topics, playable) => Value.core(path({ ...S, topic: {} }, topics, playable), Value.values(S.goal, S.grade, topics));
  /* when everything cannot be done by the date, keep only what reaches the target score.
     Maths literacy is a separate compulsory test, so its topics always stay. */
  function focus(S, route, today) {
    const whole = { route, hidden: [] };
    if (!S.goal.includes('ent') || !route.length) return whole;
    const left = Math.max(0, daysBetween(today, S.deadline)), have = left * S.perWeek / 7 * S.minutes / 60 * 0.85;
    if (route.reduce((h, t) => h + Value.hours(t), 0) <= have) return whole;
    const knownIds = Object.keys(S.topic).filter(id => known(S, id));
    const to = Value.toTarget(route, knownIds, S.target);
    if (!to.reachable || !to.topics) return whole;
    const keep = new Set(route.slice(0, to.topics).map(t => t.id)), byId = Object.fromEntries(route.map(t => [t.id, t]));
    const add = id => { keep.add(id); byId[id].need.forEach(n => byId[n] && add(n)); };
    route.filter(t => Value.literacy[t.id]).forEach(t => add(t.id));
    return { route: route.filter(t => keep.has(t.id)), hidden: route.filter(t => !keep.has(t.id)) };
  }
  function forecast(S, route, today) {
    const need = Math.round(route.reduce((h, t) => h + Value.hours(t), 0));
    const left = Math.max(0, daysBetween(today, S.deadline));
    const have = Math.round(left * S.perWeek / 7 * S.minutes / 60 * 0.85);
    let hours = have, topics = 0;
    for (const t of route) { const h = Value.hours(t); if (hours < h) break; hours -= h; topics++; }
    const share = S.goal.includes('ent') ? 0.85 : 1;   // the rest is kept for mock exams
    return { need, have, days: left, topics, total: route.length, minutesNeeded: left ? Math.ceil(need * 60 / (left * S.perWeek / 7 * share)) : null };
  }

  /* placement: walk the grades up or down until the border is found. 2/3 right passes a grade */
  function placementNext(results, start, grades) {
    const passed = g => results[g].ok / results[g].n >= 2 / 3;
    if (!(start in results)) return start;
    const done = Object.keys(results).map(Number);
    const hi = Math.max(...done), lo = Math.min(...done);
    const i = g => grades.indexOf(g);
    if (passed(hi) && i(hi) < grades.length - 1) return grades[i(hi) + 1];
    if (!passed(lo) && i(lo) > 0 && !done.some(passed)) return grades[i(lo) - 1];
    return null;
  }
  const placementLevel = results => Math.max(0, ...Object.keys(results).map(Number).filter(g => results[g].ok / results[g].n >= 2 / 3));

  // one missed day in seven is forgiven
  function streak(days, today) {
    let n = 0, d = days[today] ? today : addDays(today, -1), sinceMiss = 7;
    for (;;) {
      if (days[d]) { n++; sinceMiss++; }
      else if (n > 0 && sinceMiss >= 6 && days[addDays(d, -1)]) sinceMiss = 0;
      else break;
      d = addDays(d, -1);
    }
    return n;
  }
  /* growth stage of the tree and the rank name: counted from mastered topics, never from time or XP,
     so the character only grows with knowledge that was shown on two different days */
  const STAGES = [0, 3, 10, 22, 40];
  const stage = mastered => STAGES.filter(n => mastered >= n).length - 1;
  /* study days in the last 7 against the learner's own days per week: nothing is lost on a missed day */
  const weekDays = (days, today) => Array.from({ length: 7 }, (_, i) => addDays(today, -i)).filter(d => days[d]).length;
  const rank = xp => Math.floor(Math.sqrt(Math.max(0, xp) / 50)) + 1;
  /* daily mission scaled by the time the learner chose */
  function mission(minutes, away) {
    if (away >= 3) return { review: 3, learn: 4, weak: 0, comeback: true };
    const k = minutes / 30;
    return { review: Math.round(5 * k), learn: Math.round(8 * k), weak: Math.max(2, Math.round(3 * k)), comeback: false };
  }

  const api = { notebook, selfCompare, selfAll, mapState3, mockMissed, INTERVALS, gapTo, STAGES, stage, weekDays, hours: Value.hours, coreSet, focus, dayStr, addDays, daysBetween, value, check, rec, accuracy, answer, known, rootGap, path, forecast, placementNext, placementLevel, streak, rank, mission };
  if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(this);

/* ---------- plan and analytics ---------- */
(function (root) {
  const C = typeof module !== 'undefined' ? module.exports : root.Core;
  const EXAM_RESERVE = 0.15;   // share of the time kept for mock exams when UNT is a goal
  /* split the route into weeks by the hours the learner really has; what does not fit is shown as such */
  C.plan = (S, route, today) => {
    const days = Math.max(0, C.daysBetween(today, S.deadline)), weeks = Math.ceil(days / 7);
    const perWeek = S.perWeek * S.minutes / 60, reserve = S.goal.includes('ent') ? EXAM_RESERVE : 0;
    let capacity = (days * S.perWeek / 7) * S.minutes / 60 * (1 - reserve), used = 0;
    const out = [], left = [];
    for (const t of route) {
      const h = C.hours(t);
      if (h > capacity || left.length) { left.push(t.id); continue; }
      capacity -= h;
      const w = Math.floor(used / (perWeek * (1 - reserve)));
      (out[w] ||= []).push(t.id); used += h;
    }
    return { weeks: Array.from({ length: Math.min(weeks, out.length) }, (_, i) => ({ from: C.addDays(today, i * 7), ids: out[i] || [] })), left, reserve };
  };
  /* how many topics should be mastered by now, against the plan saved at setup */
  C.progress = (S, today) => {
    const p = S.plan;
    if (!p || !p.ids.length) return null;
    const span = Math.max(1, C.daysBetween(p.start, p.until)), gone = Math.min(span, Math.max(0, C.daysBetween(p.start, today)));
    const expected = Math.floor(p.ids.length * gone / span), done = p.ids.filter(id => S.topic[id]?.mastered || S.topic[id]?.assumed).length;
    return { expected, done, total: p.ids.length, gap: done - expected, pct: Math.round(100 * done / p.ids.length) };
  };
  /* personal pace: hours per topic from the learner's own time per task, accuracy and progress.
     ASSUMPTIONS: a typical learner spends ~60 s per task at ~80% right; practice is ~60% of a topic's time,
     theory the rest. Below MIN_TASKS solved tasks the fixed 2-3 h per topic is used. */
  const MIN_TASKS = 30, REF_SEC = 60, REF_ACC = 0.8, TOPIC_MIN = 6;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mult = (sec, acc) => clamp(0.4 + 0.6 * clamp(sec / REF_SEC, 0.5, 2) * clamp(REF_ACC / Math.max(acc, 0.3), 0.75, 1.8), 0.6, 2.2);
  C.MIN_TASKS = MIN_TASKS;
  C.speed = S => {
    const all = Object.values(S.log || {}).reduce((a, d) => ({ n: a.n + (d.n || 0), ok: a.ok + (d.ok || 0), sec: a.sec + (d.sec || 0) }), { n: 0, ok: 0, sec: 0 });
    if (all.n < MIN_TASKS || !all.sec) return { ok: false, n: all.n, need: MIN_TASKS };
    const sec = all.sec / all.n, acc = all.ok / all.n, k = mult(sec, acc), per = {}, own = {};
    for (const [id, r] of Object.entries(S.topic || {})) {
      if (!r || r.mastered || r.assumed || !Array.isArray(r.hist) || !r.hist.length) continue;
      const right = r.hist.reduce((a, b) => a + b, 0), done = Math.min(1, right / 7);
      let m = k;
      if (r.n >= TOPIC_MIN && r.sec > 0) { m = mult(r.sec / r.n, right / r.hist.length); own[id] = m; }
      per[id] = Math.round(m * (1 - 0.6 * done) * 100) / 100;   // theory read and part of the practice done
    }
    return { ok: true, n: all.n, sec: Math.round(sec), acc: Math.round(100 * acc), k: Math.round(k * 100) / 100, per, own };
  };
  C.log = (S, today, ok, sec, hinted) => {
    const d = (S.log[today] ||= { n: 0, ok: 0, sec: 0, hint: 0 });
    d.n++; if (ok) d.ok++; if (hinted) d.hint++; d.sec += Math.min(180, Math.max(0, Math.round(sec)));
  };
  C.stats = (S, today, n = 14) => {
    const list = Array.from({ length: n }, (_, i) => C.addDays(today, i - n + 1)).map(date => ({ date, ...(S.log[date] || { n: 0, ok: 0, sec: 0, hint: 0 }) }));
    const all = Object.values(S.log).reduce((a, d) => ({ n: a.n + d.n, ok: a.ok + d.ok, sec: a.sec + d.sec, hint: a.hint + d.hint }), { n: 0, ok: 0, sec: 0, hint: 0 });
    const pct = (a, b) => (b ? Math.round(100 * a / b) : null);
    return { days: list, tasks: all.n, accuracy: pct(all.ok, all.n), minutes: Math.round(all.sec / 60), hints: pct(all.hint, all.n), retention: pct(S.review.ok, S.review.n) };
  };
})(this);
