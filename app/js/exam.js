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

  function points(item, input) {
    if (item.type === 'match') return item.parts.reduce((s, p, i) => s + (input && input[i] === p.a ? 1 : 0), 0);
    if (item.type === 'multi') {
      const got = input || [], wrong = got.filter(v => !item.a.includes(v)).length + item.a.filter(v => !got.includes(v)).length;
      return !got.length ? 0 : wrong === 0 ? 2 : wrong === 1 ? 1 : 0;
    }
    return input === item.a ? 1 : 0;
  }
  const max = item => (item.type === 'match' || item.type === 'multi' ? 2 : 1);

  /* 25 single + 5 context + 5 multi + 5 matching = 40 tasks, 50 points */
  function profile(r, singleIds) {
    const single = i => { const id = singleIds[i % singleIds.length]; let task = Gen.task(id, r, int(r, 0, 6)); if (task.kind === 'check') task = Gen.G[id](r); return { ...task, kind: undefined, id, type: 'choice', options: Gen.options(task, 4, r) }; };
    const pool = mix(r, singleIds);
    const pairs = [['linear', 'percent'], ['deriv', 'integral'], ['logs', 'powers'], ['pythag', 'circle'], ['arith', 'geom']];
    return [...Array.from({ length: 25 }, (_, i) => single(singleIds.indexOf(pool[i % pool.length]))), ...context(r),
      ...['quad', 'muldiv', 'linfun', 'ineq', 'powers'].map(id => multi(r, id)), ...pairs.map(([a, b]) => matching(r, a, b))];
  }

  const api = { matching, multi, context, points, max, profile, MULTI };
  if (typeof module !== 'undefined') module.exports = api; else root.Exam = api;
})(this);
