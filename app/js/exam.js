/* UNT practice in the four task forms. Scoring of partial answers is an assumption to verify (see TZ.md). */
(function (root) {
  const Gen = root.Gen || require('./variants.js');
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const mix = (r, a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = int(r, 0, i); [x[i], x[j]] = [x[j], x[i]]; } return x; };

  function matching(r, idA, idB) {
    let a, b;
    for (let i = 0; i < 50; i++) { a = Gen.G[idA](r); b = Gen.G[idB](r); if (a.a !== b.a) break; }
    const set = new Set([a.a, b.a]);
    for (const v of [...Gen.options(a, 4, r), ...Gen.options(b, 4, r)]) if (set.size < 4) set.add(v);
    return { type: 'match', id: idA, parts: [{ id: idA, q: a.q, a: a.a }, { id: idB, q: b.q, a: b.a }], options: mix(r, [...set]) };
  }

  /* multi: one or more right answers out of five */
  const MULTI = {
    quad(r) { const x = int(r, 1, 6), y = x + int(r, 1, 4), eq = `(x − ${x})(x − ${y}) = 0`;
      return { q: ['Все корни уравнения', 'Теңдеудің барлық түбірі', 'All roots of'].map(h => `${h} ${eq}`), good: [x, y], bad: [-x, -y, x + y] }; },
    muldiv(r) { const n = [24, 36, 40, 60, 72][int(r, 0, 4)], all = Array.from({ length: 19 }, (_, i) => i + 2);
      return { q: ['Все делители числа', 'Санның барлық бөлгіштері', 'All divisors of'].map(h => `${h} ${n}`), good: mix(r, all.filter(d => n % d === 0)).slice(0, int(r, 1, 3)), bad: mix(r, all.filter(d => n % d)) }; },
    linfun(r) { const k = int(r, 2, 5), b = int(r, 1, 9), pt = (x, d = 0) => `(${x}; ${k * x + b + d})`, xs = mix(r, [-3, -2, -1, 0, 1, 2, 3, 4]), g = int(r, 1, 3);
      return { q: ['Точки на прямой', 'Түзудегі нүктелер', 'Points on the line'].map(h => `${h} y = ${k}x + ${b}`), good: xs.slice(0, g).map(x => pt(x)), bad: xs.slice(g).map(x => pt(x, 1)) }; },
    ineq(r) { const a = int(r, 2, 12), all = Array.from({ length: 18 }, (_, i) => i - 1);
      return { q: ['Все решения неравенства', 'Теңсіздіктің барлық шешімі', 'All solutions of'].map(h => `${h} x > ${a}`), good: mix(r, all.filter(v => v > a)).slice(0, int(r, 1, 3)), bad: mix(r, all.filter(v => v <= a)) }; },
    powers(r) { const n = int(r, 4, 9), good = [`2^${n - 1} · 2`, `2^${n + 2} : 4`, `(2^${n})^1`], bad = [`2^${n} + 2`, `2^${n - 1} · 4`, `4^${n}`, `2^${n + 1}`];
      return { q: ['Всё, что равно', 'Мынаған тең өрнектердің бәрі:', 'Everything equal to'].map(h => `${h} 2^${n}`), good: mix(r, good).slice(0, int(r, 1, 3)), bad: mix(r, bad) }; }
  };
  function multi(r, id) {
    const m = MULTI[id](r), good = m.good.map(String);
    const options = mix(r, [...good, ...[...new Set(m.bad.map(String))].filter(v => !good.includes(v)).slice(0, 5 - good.length)]);
    return { type: 'multi', id, q: m.q, options, a: good };
  }

  /* one situation, five questions */
  const build = (r, head, qs) => qs.map(([id, q, a]) => { const task = { type: 'num', id, q: head.map((h, i) => `${h} ${q[i]}`), a: String(a), wrong: [], steps: [] }; return { ...task, type: 'choice', options: Gen.options(task, 4, r) }; });
  function trip(r) {
    const v = int(r, 6, 9) * 10, t = int(r, 3, 6), fuel = int(r, 6, 10), price = int(r, 20, 26) * 10, s = v * t;
    return build(r, [`Поездка: скорость ${v} км/ч, в пути ${t} ч, расход ${fuel} л на 100 км, литр ${price} ₸.`, `Сапар: жылдамдық ${v} км/сағ, жолда ${t} сағ, 100 км-ге ${fuel} л, литрі ${price} ₸.`, `A trip: ${v} km/h for ${t} h, ${fuel} L per 100 km, ${price} ₸ per litre.`], [
      ['motion', ['Длина пути (км)?', 'Жол ұзындығы (км)?', 'Distance (km)?'], s],
      ['ratio', ['Расход топлива (л)?', 'Жанармай шығыны (л)?', 'Fuel used (L)?'], s * fuel / 100],
      ['percent', ['Стоимость топлива (₸)?', 'Жанармай құны (₸)?', 'Fuel cost (₸)?'], s * fuel * price / 100],
      ['motion', ['Сколько км за первые 2 часа?', 'Алғашқы 2 сағатта неше км?', 'Km in the first 2 hours?'], 2 * v],
      ['order', ['Путь туда и обратно (км)?', 'Барып-қайту жолы (км)?', 'Round trip (km)?'], 2 * s]]);
  }
  function garden(r) {
    const a = int(r, 10, 20), b = int(r, 5, 9), price = int(r, 3, 9) * 100;
    return build(r, [`Участок ${a} × ${b} м. Забор стоит ${price} ₸ за метр.`, `Жер ${a} × ${b} м. Қоршаудың метрі ${price} ₸.`, `A ${a} × ${b} m plot. Fencing costs ${price} ₸ per metre.`], [
      ['rect', ['Площадь (м²)?', 'Ауданы (м²)?', 'Area (m²)?'], a * b],
      ['rect', ['Периметр (м)?', 'Периметрі (м)?', 'Perimeter (m)?'], 2 * (a + b)],
      ['percent', ['Стоимость забора (₸)?', 'Қоршау құны (₸)?', 'Fence cost (₸)?'], 2 * (a + b) * price],
      ['rect', ['Площадь половины участка (м²)?', 'Жердің жартысының ауданы (м²)?', 'Area of half the plot (m²)?'], a * b / 2],
      ['order', ['Площадь, если длину увеличить на 2 м (м²)?', 'Ұзындығын 2 м арттырса, ауданы (м²)?', 'Area if the length grows by 2 m?'], (a + 2) * b]]);
  }
  function context(r) {
    const which = int(r, 0, 2);
    return which === 0 ? shop(r) : which === 1 ? trip(r) : garden(r);
  }
  function shop(r) {
    const price = int(r, 4, 20) * 100, n = int(r, 3, 9) * 10, p = [10, 20, 25, 50][int(r, 0, 3)];
    const head = [`Магазин: тетрадь стоит ${price} ₸, за день продано ${n} штук, скидка выходного дня ${p}%.`, `Дүкен: дәптер ${price} ₸, бір күнде ${n} дана сатылды, демалыс жеңілдігі ${p}%.`, `A shop: a notebook costs ${price} ₸, ${n} sold in a day, weekend discount ${p}%.`];
    const qs = [
      ['percent', ['Цена со скидкой?', 'Жеңілдікпен бағасы?', 'Discounted price?'], price * (100 - p) / 100],
      ['order', ['Выручка за день без скидки?', 'Жеңілдіксіз күндік түсім?', 'Day revenue without discount?'], price * n],
      ['percent', ['Выручка за день со скидкой?', 'Жеңілдікпен күндік түсім?', 'Day revenue with discount?'], price * n * (100 - p) / 100],
      ['linear', ['Сколько тетрадей без скидки можно купить на 10000 ₸?', '10000 ₸-ге жеңілдіксіз неше дәптер алуға болады?', 'How many notebooks does 10000 ₸ buy without discount?'], Math.floor(10000 / price)],
      ['ratio', [`Сколько продадут за 5 дней при том же темпе?`, `Осы қарқынмен 5 күнде неше дана сатылады?`, `How many sell in 5 days at this rate?`], n * 5]];
    return qs.map(([id, q, a]) => { const task = { type: 'num', id, q: head.map((h, i) => `${h} ${q[i]}`), a: String(a), wrong: [], steps: [] }; return { ...task, type: 'choice', options: Gen.options(task, 4, r) }; });
  }

  /* high level (about a fifth of the real test): several steps and a trap on the way. ids point at the topic to train after a miss. */
  const L3 = (ru, kk, en) => [ru, kk, en];
  const HARD = {
    param(r) { const k = int(r, 2, 9), b = 2 * k * (int(r, 0, 1) ? 1 : -1);
      return { q: L3(`При каком наибольшем целом a уравнение x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + a = 0 имеет два различных корня?`, `a-ның қандай ең үлкен бүтін мәнінде x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + a = 0 теңдеуінің екі әртүрлі түбірі бар?`, `What is the largest integer a for which x² ${b < 0 ? '−' : '+'} ${Math.abs(b)}x + a = 0 has two different roots?`),
        a: k * k - 1, wrong: [[k * k, 'dNeg']], steps: [`D = ${b * b} − 4a > 0`, `a < ${k * k}`, `a = ${k * k - 1}`] }; },
    extroot(r) { const b = int(r, -3, 4), s = int(r, 2, 6), x0 = b + s, A = s * s - x0, x1 = b + 1 - s;
      const eq = `√(x ${A < 0 ? '−' : '+'} ${Math.abs(A)}) = x ${b > 0 ? '−' : '+'} ${Math.abs(b)}`.replace(' + 0)', ')').replace(' + 0', '');
      return { q: L3(`Найди сумму всех корней уравнения ${eq}`, `${eq} теңдеуінің барлық түбірлерінің қосындысын тап`, `Find the sum of all roots of ${eq}`),
        a: x0, wrong: [[x0 + x1, 'extra']], steps: [`x = ${x0}; ${x1}`, L3(`${x1} — посторонний корень`, `${x1} — бөгде түбір`, `${x1} is extraneous`)] }; },
    logineq(r) { const a = int(r, -5, 5), n = int(r, 1, 4), base = int(r, 0, 1) ? 2 : 3, m = base ** n;
      const x = `x ${a < 0 ? '+' : '−'} ${Math.abs(a)}`.replace(' − 0', '');
      return { q: L3(`Сколько целых решений у неравенства log_${base}(${x}) ≤ ${n}?`, `log_${base}(${x}) ≤ ${n} теңсіздігінің неше бүтін шешімі бар?`, `How many integer solutions does log_${base}(${x}) ≤ ${n} have?`),
        a: m, wrong: [[m + 1, 'ends']], steps: [`${x} > 0`, `${x} ≤ ${m}`, `${a} < x ≤ ${a + m}`] }; },
    trigeq(r) { const k = int(r, 1, 4), f = int(r, 0, 1);
      return f ? { q: L3(`Сколько корней у уравнения sin 2x = 0 на отрезке [0; ${k === 1 ? '' : k}π]?`, `sin 2x = 0 теңдеуінің [0; ${k === 1 ? '' : k}π] кесіндісінде неше түбірі бар?`, `How many roots does sin 2x = 0 have on [0; ${k === 1 ? '' : k}π]?`), a: 2 * k + 1, wrong: [[2 * k, 'ends'], [k + 1, 'period']], steps: ['x = πn/2', `n = 0, 1, …, ${2 * k}`] }
        : { q: L3(`Сколько корней у уравнения cos x = 0 на отрезке [0; ${2 * k}π]?`, `cos x = 0 теңдеуінің [0; ${2 * k}π] кесіндісінде неше түбірі бар?`, `How many roots does cos x = 0 have on [0; ${2 * k}π]?`), a: 2 * k, wrong: [[k, 'period'], [2 * k + 1, 'ends']], steps: ['x = π/2 + πn', `${2 * k}`] }; },
    extremum(r) { const p = int(r, 1, 3), c = int(r, -9, 9), min = c - 2 * p ** 3, f = `x³ − ${3 * p * p}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}`.replace(' + 0', '');
      return { q: L3(`Найди наименьшее значение f(x) = ${f} на отрезке [0; ${2 * p}]`, `f(x) = ${f} функциясының [0; ${2 * p}] кесіндісіндегі ең кіші мәнін тап`, `Find the smallest value of f(x) = ${f} on [0; ${2 * p}]`),
        a: min, wrong: [[c, 'ends'], [p, 'otherVar']], steps: [`f′(x) = 3x² − ${3 * p * p} = 0, x = ${p}`, `f(0) = ${c}, f(${p}) = ${min}, f(${2 * p}) = ${c + 2 * p ** 3}`] }; },
    pythag(r) { const k = 5 * int(r, 1, 3), a = 3 * k, b = 4 * k, c = 5 * k, h = a * b / c;
      return { q: L3(`Катеты прямоугольного треугольника ${a} и ${b}. Найди высоту, проведённую к гипотенузе`, `Тікбұрышты үшбұрыштың катеттері ${a} және ${b}. Гипотенузаға түсірілген биіктікті тап`, `A right triangle has legs ${a} and ${b}. Find the height to the hypotenuse`),
        a: h, wrong: [[c / 2, 'formula'], [a * b / 2, 'noDivide']], steps: [`c = ${c}`, `S = ${a}·${b}/2 = ${a * b / 2}`, `h = 2S/c = ${h}`] }; },
    rateq(r) { const [a, b] = [[3, 6], [4, 12], [6, 12], [10, 15], [12, 24], [20, 30]][int(r, 0, 5)], t = a * b / (a + b);
      return { q: L3(`Первая труба наполняет бак за ${a} ч, вторая — за ${b} ч. За сколько часов наполнят бак обе трубы вместе?`, `Бірінші құбыр бакты ${a} сағатта, екіншісі ${b} сағатта толтырады. Екеуі бірге неше сағатта толтырады?`, `One pipe fills a tank in ${a} h, the other in ${b} h. How many hours do both together take?`),
        a: t, wrong: [[(a + b) / 2, 'formula'], [a + b, 'formula']], steps: [`1/${a} + 1/${b} = 1/${t}`] }; },
    percent(r) { const p = [10, 20, 30, 40, 50][int(r, 0, 4)];
      return { q: L3(`Цену повысили на ${p}%, потом снизили на ${p}%. На сколько процентов новая цена меньше исходной?`, `Бағаны ${p}%-ға көтеріп, сосын ${p}%-ға төмендетті. Жаңа баға бастапқыдан неше пайызға кем?`, `A price rose by ${p}% and then fell by ${p}%. By how many percent is it below the start?`),
        a: p * p / 100, wrong: [[0, 'pctAsNum']], steps: [`${(100 + p) / 100} · ${(100 - p) / 100} = ${(100 + p) * (100 - p) / 10000}`, `100% − ${(100 + p) * (100 - p) / 100}% = ${p * p / 100}%`] }; }
  };
  function high(r, id) {
    const h = HARD[id](r), task = { type: 'num', id, q: h.q, a: String(h.a), wrong: h.wrong.filter(([v]) => String(v) !== String(h.a)).map(([v, k]) => [String(v), k]), steps: h.steps };
    return { ...task, type: 'choice', level: 'high', block: 'high', options: Gen.options(task, 4, r) };
  }

  function points(item, input) {
    if (item.type === 'match') return item.parts.reduce((s, p, i) => s + (input && input[i] === p.a ? 1 : 0), 0);
    if (item.type === 'multi') {
      const got = input || [], wrong = got.filter(v => !item.a.includes(v)).length + item.a.filter(v => !got.includes(v)).length;
      return !got.length ? 0 : wrong === 0 ? 2 : wrong === 1 ? 1 : 0;
    }
    return input === item.a ? 1 : 0;
  }
  const max = item => (item.type === 'match' || item.type === 'multi' ? 2 : 1);

  /* 20 single + 5 high level + 5 context + 5 multi + 5 matching = 40 tasks, 50 points.
     Every item carries its block, so the result by block stays right after "later" moves a task to the end. */
  function profile(r, singleIds) {
    const single = i => { const id = singleIds[i % singleIds.length]; let task = Gen.task(id, r, int(r, 0, 6)); if (task.kind === 'check') task = Gen.G[id](r); return { ...task, kind: undefined, id, type: 'choice', block: 'single', options: Gen.options(task, 4, r) }; };
    const pool = mix(r, singleIds);
    const pairs = [['linear', 'percent'], ['deriv', 'integral'], ['logs', 'powers'], ['pythag', 'circle'], ['arith', 'geom']];
    const tag = block => it => ({ ...it, block });
    return [...Array.from({ length: 20 }, (_, i) => single(singleIds.indexOf(pool[i % pool.length]))), ...mix(r, Object.keys(HARD)).slice(0, 5).map(id => high(r, id)),
      ...context(r).map(tag('context')), ...['quad', 'muldiv', 'linfun', 'ineq', 'powers'].map(id => tag('multi')(multi(r, id))), ...pairs.map(([a, b]) => tag('match')(matching(r, a, b)))];
  }

  const api = { matching, multi, context, high, points, max, profile, MULTI, HARD };
  if (typeof module !== 'undefined') module.exports = api; else root.Exam = api;
})(this);
