/* 80/20 engine: what is a topic worth, and in which order gives the most per hour.
   UNT themes follow the testcenter.kz specifications (maths profile: 18 themes, maths literacy: 10).
   The specifications give no task count per theme, so points are split evenly: an ASSUMPTION. */
(function (root) {
  const PROFILE = ['order fracAdd fracMul decimals roots', 'powers', 'trig trigid radians', 'brackets squares factor algfrac',
    'linear quad rateq absval disc param', 'trigeq irrat extroot', 'expeq logeq logs logprops', 'system nonlin', 'sysexp',
    'ineq quadineq rateineq expineq logineq trigineq irratineq', 'sysineq', 'arith geom',
    'deriv chain integral extremum limit linfun parabola motion percent ratio tangent antideriv', 'angles rect quadri circle',
    'pythag similar sinecos coord transform', 'stereo', 'volume surface rounds bodies', 'vectors space3d'].map(s => s.split(' '));
  const LIT = ['order muldiv signed gcdlcm', 'linear motion system', 'percent charts', 'stats median', 'logic comb prob',
    'linfun ratio', 'pattern', 'angles transform', 'rect circle', 'surface'].map(s => s.split(' '));
  const spread = (themes, total) => { const out = {}; themes.forEach(ids => ids.forEach(id => { out[id] = (out[id] || 0) + total / themes.length / ids.length; })); return out; };
  /* one published 40-task variant (math-ent.sdamgia.ru, no. 35810), task by task: topics only, no task text.
     One variant is a small sample, so it only gets half of the weight. */
  const VARIANT = ('powers+roots algfrac trig factor quad system integral rounds sysineq trigeq deriv rateineq pythag integral stereo irrat sysineq integral ' +
    'circle+angles similar vectors trigid logeq trigineq deriv rounds volume volume rect volume parabola quadri muldiv quad angles order trig arith+geom sysexp rounds').split(' ');
  const seen = {}; VARIANT.forEach((task, i) => task.split('+').forEach((id, _, all) => { seen[id] = (seen[id] || 0) + (i < 30 ? 1 : 2) / all.length; }));
  const equal = spread(PROFILE, 50), literacy = spread(LIT, 10);
  const profile = {}; new Set([...Object.keys(equal), ...Object.keys(seen)]).forEach(id => { profile[id] = ((equal[id] || 0) + (seen[id] || 0)) / 2; });

  // how many later topics stand on this one
  function leverage(topics) {
    const kids = {}; topics.forEach(t => t.need.forEach(n => (kids[n] ||= []).push(t.id)));
    const out = {};
    for (const t of topics) { const seen = new Set(), stack = [t.id]; while (stack.length) for (const k of kids[stack.pop()] || []) if (!seen.has(k)) { seen.add(k); stack.push(k); } out[t.id] = seen.size; }
    return out;
  }
  function values(goal, grade, topics) {
    const lev = leverage(topics), out = {};
    for (const t of topics) {
      let v = 0;
      if (goal.includes('ent')) v += (profile[t.id] || 0) + (literacy[t.id] || 0);
      if (goal.includes('gaps') && t.g <= grade) v += 0.5 + lev[t.id] / 10;
      if (goal.includes('uni')) v += (t.g === 12 ? 1.5 : 0) + lev[t.id] / 10;
      out[t.id] = v;
    }
    return out;
  }
  const base = t => (t.g <= 7 ? 2 : t.g <= 9 ? 2.5 : 3);   // assumption, used until the learner has enough history
  /* personal pace from Core.speed: { k, per: { id: multiplier } }; null = the assumption above */
  let pace = null;
  const hours = t => { const m = pace ? (pace.per[t.id] ?? pace.k) : 1; return m === 1 ? base(t) : Math.max(0.5, Math.round(base(t) * m * 2) / 2); };
  const setPace = p => { pace = p && p.ok ? p : null; };
  /* greedy: take the target whose whole missing chain returns the most value per hour, chain first */
  function order(left, vals) {
    const byId = Object.fromEntries(left.map(t => [t.id, t])), out = [], done = new Set();
    const chain = (t, acc = []) => { if (done.has(t.id) || acc.includes(t)) return acc; t.need.forEach(n => byId[n] && chain(byId[n], acc)); acc.push(t); return acc; };
    while (out.length < left.length) {
      let best = null, bestRate = -1;
      for (const t of left) {
        if (done.has(t.id)) continue;
        const c = chain(t), rate = c.reduce((s, x) => s + vals[x.id], 0) / c.reduce((s, x) => s + hours(x), 0);
        if (rate > bestRate + 1e-9) { best = c; bestRate = rate; }
      }
      best.forEach(t => { done.add(t.id); out.push(t); });
    }
    return out;
  }
  const sum = (table, ids) => [...new Set(ids)].reduce((s, id) => s + (table[id] || 0), 0);
  const score = ids => ({ profile: Math.round(sum(profile, ids)), literacy: Math.round(sum(literacy, ids)) });
  /* shortest beginning of the route that reaches the target score, keeping a 20% margin for slips */
  function toTarget(route, knownIds, target) {
    const goal = Math.min(50, target / 0.8), ids = [...knownIds]; let h = 0, n = 0;
    for (const t of route) { if (sum(profile, ids) >= goal - 1e-9) break; ids.push(t.id); h += hours(t); n++; }
    return { topics: n, hours: Math.round(h), reachable: sum(profile, ids) >= goal - 1e-9 };
  }
  /* the core: first topics of a from-zero route that already hold half of all the value */
  function core(route, vals) {
    const total = route.reduce((s, t) => s + vals[t.id], 0), set = new Set(); let got = 0;
    for (const t of route) { if (got >= total / 2) break; set.add(t.id); got += vals[t.id]; }
    return set;
  }
  /* what a given number of study hours buys along the route */
  function reach(route, knownIds, hrs) {
    const ids = [...knownIds]; let left = hrs, n = 0;
    for (const t of route) { const h = hours(t); if (left < h) break; left -= h; ids.push(t.id); n++; }
    return { topics: n, ...score(ids) };
  }
  const api = { base, setPace, reach, VARIANT, PROFILE, LIT, profile, literacy, leverage, values, hours, order, score, toTarget, core };
  if (typeof module !== 'undefined') module.exports = api; else root.Value = api;
})(this);
