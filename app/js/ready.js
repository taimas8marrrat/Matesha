/* Readiness: what the learner would probably score on the UNT, as a range, from two independent sources.
   1) topics: per-topic chance of a right answer from the recent record (Beta estimate), weighted by UNT points;
   2) mocks: the last mock exams of the profile paper.
   They are combined by precision, so a single noisy mock cannot drag the estimate to 60/100 when the topics say otherwise:
   if the two disagree the app says so and looks for the cause. ASSUMPTIONS: prior strength, 0.9 difficulty factor, mock sd.
   Speed is a separate scale. */
(function (root) {
  const C = typeof module !== 'undefined' ? require('./core.js') : root.Core, V = typeof module !== 'undefined' ? require('./value.js') : root.Value;
  const GUESS = 0.2, PRIOR = [0.2, 0.8], DIFF = 0.9, MOCK_SD = 4, Z = 1.28, SEC_BUDGET = 120, SYS_SD = 5;   // SYS_SD: unknown systematic gap between practice and the real exam, until mocks measure it

  function topicP(S, id, today) {
    const r = S.topic[id]; let s = 0, f = 0;
    if (r && r.hist.length) { s = r.hist.reduce((a, b) => a + b, 0); f = r.hist.length - s; }
    let a = PRIOR[0] + s, b = PRIOR[1] + f;
    if (r && r.assumed && !r.hist.length) { a += 1; b += 3; }          // placement test claim is weak evidence: barely above guessing
    let p = a / (a + b); const varP = p * (1 - p) / (a + b + 1);
    if (r && r.mastered && r.due && r.due < today) p *= Math.max(0.7, Math.pow(0.97, C.daysBetween(r.due, today)));   // overdue reviews fade
    return { p: Math.max(GUESS, p * DIFF), varP };
  }
  function estimate(S, weights, today) {
    let mean = 0, variance = 0;
    for (const [id, w] of Object.entries(weights)) { const { p, varP } = topicP(S, id, today); mean += w * p; variance += w * p * (1 - p) + w * w * varP; }
    return { mean, sd: Math.sqrt(variance) };
  }
  const clip = (v, max) => Math.max(0, Math.min(max, v));

  /* The mock is modelled as: mock = topic estimate + a systematic bias + noise. The bias (exam harder or easier than the topic
     record says, speed, nerves) is learnt from the learner's own mocks with a prior of zero, so one bad day moves it little
     and a repeated gap moves it a lot. The mock is not averaged in a second time. */
  function bias(S, T, today) {
    const mocks = S.exams.filter(e => e.kind === 'prof').slice(-6); if (!mocks.length) return { b: 0, sd: 0, k: 0, last: 0 };
    const noise = T.sd * T.sd + MOCK_SD * MOCK_SD, prior = 25;
    const d = mocks.map(m => m.score / m.max * 50 - (m.pred != null ? m.pred : T.mean));
    const prec = 1 / prior + d.length / noise, b = d.reduce((a, v) => a + v, 0) / noise / prec;
    return { b, sd: Math.sqrt(1 / prec), k: d.length, last: d[d.length - 1], noise };
  }
  function profile(S, today) {
    const T = estimate(S, V.profile, today), B = bias(S, T, today), mid = T.mean + B.b, sd = Math.sqrt(T.sd * T.sd + (B.k ? B.sd * B.sd : SYS_SD * SYS_SD));
    const mocks = S.exams.filter(e => e.kind === 'prof').slice(-3), mockMean = mocks.length ? mocks.reduce((s, m) => s + m.score / m.max * 50, 0) / mocks.length : null;
    const gap = B.k && Math.abs(B.last) > 1.0 * Math.sqrt(B.noise) ? B.last : 0;
    return { mid: clip(mid, 50), low: Math.floor(clip(mid - Z * sd, 50)), high: Math.ceil(clip(mid + Z * sd, 50)), topics: T.mean, mock: mockMean, gap, mocks: mocks.length, bias: B.b, sd };
  }
  function literacy(S, today) { const T = estimate(S, V.literacy, today); return { low: Math.floor(clip(T.mean - Z * T.sd, 10)), high: Math.ceil(clip(T.mean + Z * T.sd, 10)) }; }

  /* speed: how much of the studied material is solved inside the exam time (about 2 minutes a task) */
  function speed(S) {
    let w = 0, fast = 0; const slow = [];
    for (const [id, wt] of Object.entries(V.profile)) {
      const r = S.topic[id]; if (!r || !r.n || r.n < 3) continue;
      const avg = r.sec / r.n; w += wt; if (avg <= SEC_BUDGET) fast += wt; else slow.push({ id, avg: Math.round(avg) });
    }
    return { share: w ? Math.round(100 * fast / w) : null, slow: slow.sort((a, b) => b.avg - a.avg).slice(0, 3) };
  }
  /* the topics where one more hour lifts the estimate the most */
  function gains(S, topics, today, n = 3) {
    return topics.filter(t => V.profile[t.id]).map(t => { const { p } = topicP(S, t.id, today); return { id: t.id, gain: V.profile[t.id] * Math.max(0, 0.85 - p) / V.hours(t) }; })
      .filter(x => x.gain > 0.05).sort((a, b) => b.gain - a.gain).slice(0, n);
  }
  /* why a mock came out lower than the topics: from the last mock's record */
  function causes(S) {
    const m = S.exams.filter(e => e.kind === 'prof').at(-1), out = [];
    if (!m || !m.byType) return out;
    if ((m.blank || 0) >= 4) out.push('c_blank');
    if ((m.slow || 0) >= 5) out.push('c_slow');
    const ratio = k => (m.byType[k] && m.byType[k][1] ? m.byType[k][0] / m.byType[k][1] : null), single = ratio('single');
    const hard = ['multi', 'match'].map(ratio).filter(v => v !== null);
    if (single !== null && hard.length && single - Math.min(...hard) > 0.3) out.push('c_format');
    const high = ratio('high');
    if (single !== null && high !== null && single - high > 0.4) out.push('c_high');
    if ((m.knownMissed || []).length >= 3) out.push('c_careless');
    if (!out.length && (m.missed || []).length) out.push('c_knowledge');
    return out;
  }
  const api = { bias, topicP, estimate, profile, literacy, speed, gains, causes, SEC_BUDGET };
  if (typeof module !== 'undefined') module.exports = api; else root.Ready = api;
})(this);
