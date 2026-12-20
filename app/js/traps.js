/* Trap tasks: "a student got this answer, what was the mistake?"
   Built from any plain task whose wrong answers carry a mistake key with a text (e_<key> in i18n).
   Trains the typical slips that cost points on the ENT separately from solving. */
(function (root) {
  const Gen = root.Gen || require('./gen.js'), { G } = Gen;
  const ASK = ['Ученик получил ответ X. Какую ошибку он допустил?', 'Оқушы X жауабын алды. Ол қандай қате жіберді?', 'A student got X. What was the mistake?'];
  const shuffle = (r, l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const differs = (v, a) => v !== a && !(Number.isFinite(+v) && Number.isFinite(+a) && +v === +a);
  /* has(key): the mistake key has a text; pool: other keys to use as wrong options; prefer: keys to aim at */
  function make(id, r, has, pool, prefer = []) {
    if (!G[id]) return null;
    let best = null;
    for (let i = 0; i < 12 && !(best && prefer.includes(best.k)); i++) {
      const base = G[id](r);
      if (base.type !== 'num') return null;
      const c = base.wrong.filter(([v, k]) => has(k) && differs(v, base.a));
      if (!c.length) continue;
      const [v, k] = c.find(([, k2]) => prefer.includes(k2)) || c[Math.floor(r() * c.length)];
      if (!best || prefer.includes(k)) best = { base, v, k, own: [...new Set(c.map(w => w[1]))] };
    }
    if (!best) return null;
    const { base, v, k, own } = best;
    const same = new Set(base.wrong.filter(([v2]) => !differs(v2, v)).map(w => w[1]));   // another slip giving the same number would also be right
    const others = [...new Set([...shuffle(r, own), ...shuffle(r, pool)])].filter(x => !same.has(x) && has(x)).slice(0, 3);
    if (others.length < 2) return null;
    return { type: 'choice', kind: 'trap', q: base.q.map((h, i) => `${h}\n${ASK[i].replace('X', v)}`), a: 'e:' + k,
      options: shuffle(r, ['e:' + k, ...others.map(x => 'e:' + x)]), wrong: others.map(x => ['e:' + x, 'trap']),
      steps: [...base.steps, `= ${base.a}`], fig: base.fig };
  }
  const can = (id, has) => { if (!G[id]) return false; for (let i = 0; i < 6; i++) { const b = G[id](Math.random); if (b.type !== 'num') return false; if (b.wrong.some(([v, k]) => has(k) && differs(v, b.a))) return true; } return false; };
  const api = { make, can };
  if (typeof module !== 'undefined') module.exports = api; else root.Traps = api;
})(this);
