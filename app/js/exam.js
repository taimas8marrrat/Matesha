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
      return { q: ['Всё, что равно', 'Мынаған тең өрнектердің бәрі:', 'Everything equal to'].map(h => `${h} 2^${n}`), good: mix(r, good).slice(0, int(r, 1, 3)), bad: mix(r, bad) }; },
    quadineq(r) { const a = int(r, -3, 4), b = a + int(r, 2, 4), eq = `(x ${a < 0 ? '+' : '−'} ${Math.abs(a)})(x ${b < 0 ? '+' : '−'} ${Math.abs(b)}) < 0`.replace('(x − 0)', 'x');
      return { q: ['Все целые решения неравенства', 'Теңсіздіктің барлық бүтін шешімі:', 'All integer solutions of'].map(h => `${h} ${eq}`), good: Array.from({ length: b - a - 1 }, (_, i) => a + 1 + i), bad: mix(r, [a, b, a - 1, b + 1, b + 2]) }; },
    gcdlcm(r) { const [m, n] = [[12, 18], [24, 36], [20, 30], [16, 24], [18, 27], [30, 45]][int(r, 0, 5)], all = Array.from({ length: n - 1 }, (_, i) => i + 2);
      return { q: ['Все общие делители чисел', 'Сандардың барлық ортақ бөлгіштері:', 'All common divisors of'].map(h => `${h} ${m} и ${n}`.replace(' и ', h.startsWith('All') ? ' and ' : h.startsWith('Сан') ? ' және ' : ' и ')),
        good: mix(r, all.filter(d => m % d === 0 && n % d === 0)).slice(0, int(r, 1, 3)), bad: mix(r, all.filter(d => (m % d === 0) !== (n % d === 0))) }; },
    trig(r) { const one = int(r, 0, 1), v = one ? '1' : '1/2';
      const good = one ? ['tg 45°', 'sin 90°', 'cos 0°', 'ctg 45°'] : ['sin 30°', 'cos 60°', 'sin 150°'], bad = one ? ['sin 0°', 'cos 90°', 'tg 60°', 'sin 45°', 'cos 180°'] : ['cos 30°', 'sin 60°', 'tg 45°', 'cos 120°', 'sin 45°'];
      return { q: ['Все выражения, равные', 'Мынаған тең өрнектердің бәрі:', 'Everything equal to'].map(h => `${h} ${v}`), good: mix(r, good).slice(0, int(r, 1, 3)), bad: mix(r, bad) }; },
    logs(r) { const n = int(r, 2, 5), good = [`log_2(${2 ** n})`, `log_3(${3 ** n})`, `lg(${10 ** n})`], bad = [...(n === 2 ? [] : [`log_2(${2 * n})`]), `log_3(${3 * n})`, `lg(${10 * n})`, `log_2(${2 ** (n + 1)})`, `log_${n}(${n})`];
      return { q: ['Все выражения, равные', 'Мынаған тең өрнектердің бәрі:', 'Everything equal to'].map(h => `${h} ${n}`), good: mix(r, good).slice(0, int(r, 1, 3)), bad: mix(r, bad) }; }
  };
  function multi(r, id) {
    const m = MULTI[id](r), good = m.good.map(String);
    const options = mix(r, [...good, ...[...new Set(m.bad.map(String))].filter(v => !good.includes(v)).slice(0, 5 - good.length)]);
    return { type: 'multi', id, q: m.q, options, a: good };
  }

  /* one situation, five questions */
  const num = v => String(Math.round(v * 100) / 100);
  /* big answers get round-step distractors (1003520 ± 100000), so the right option is not the middle of three neighbours */
  const near = a => { const v = +a; if (!Number.isInteger(v) || Math.abs(v) < 50) return []; const st = 10 ** (Math.floor(Math.log10(Math.abs(v))) - 1); return [v + st, v - st, v + 2 * st].filter(x => x > 0); };
  const build = (r, head, qs) => qs.map(([id, q, a, wrong = []]) => {
    const task = { type: 'num', id, q: head.map((h, i) => `${h} ${q[i]}`), a: String(a), wrong: [...new Set([...wrong, ...near(a)].map(String))].filter(v => v !== String(a) && Number.isFinite(+v.replace('/', ''))).map(v => [v, 'read']), steps: [] };
    return { ...task, type: 'choice', options: Gen.options(task, 4, r) };
  });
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
  /* deposit: simple and compound interest */
  function deposit(r) {
    const P = int(r, 1, 9) * 100000, p = [12, 15, 18][int(r, 0, 2)], y1 = P * (100 + p) / 100;
    return build(r, [`Вклад ${P} ₸ под ${p}% годовых.`, `Салым ${P} ₸, жылдық ${p}%.`, `A deposit of ${P} ₸ at ${p}% a year.`], [
      ['percent', ['Доход за первый год (₸)?', 'Бірінші жылғы табыс (₸)?', 'Interest for the first year (₸)?'], P * p / 100, [P * p / 1000, y1]],
      ['percent', ['Сумма на счёте через год (₸)?', 'Бір жылдан кейінгі сома (₸)?', 'Balance after one year (₸)?'], y1, [P * p / 100]],
      ['percent', ['Сумма через 2 года, если проценты добавляют к вкладу (₸)?', 'Пайыз салымға қосылса, 2 жылдан кейінгі сома (₸)?', 'Balance after 2 years if interest is added to the deposit (₸)?'], P * (100 + p) ** 2 / 10000, [P * (100 + 2 * p) / 100]],
      ['ratio', ['Доход в среднем за месяц в первый год (₸)?', 'Бірінші жылы айына орташа табыс (₸)?', 'Average interest per month in the first year (₸)?'], P * p / 1200, [P * p / 100 / 10]],
      ['ineq', ['Через сколько полных лет простые проценты (без капитализации) составят не меньше самого вклада?', 'Жай пайызбен (салымға қосылмай) неше толық жылда табыс салымнан кем болмайды?', 'After how many full years does simple interest reach at least the deposit itself?'], Math.ceil(100 / p), [Math.floor(100 / p)]]]);
  }
  /* phone tariff: fixed fee plus extra gigabytes */
  function tariff(r) {
    const A = [2000, 2500, 4000, 5000][int(r, 0, 3)], N = int(r, 5, 15), c = int(r, 3, 8) * 100, u = N + int(r, 2, 8), B = A + [500, 1000, 1500, 2000][int(r, 0, 3)], bill = A + (u - N) * c;
    return build(r, [`Тариф 1: ${A} ₸ в месяц, включено ${N} ГБ, каждый лишний ГБ ${c} ₸. Тариф 2: ${B} ₸ в месяц без ограничений. В этом месяце использовано ${u} ГБ.`,
      `1-тариф: айына ${A} ₸, ${N} ГБ кіреді, әр артық ГБ ${c} ₸. 2-тариф: айына ${B} ₸, шектеусіз. Осы айда ${u} ГБ жұмсалды.`,
      `Plan 1: ${A} ₸ a month with ${N} GB, each extra GB ${c} ₸. Plan 2: ${B} ₸ a month, unlimited. This month ${u} GB were used.`], [
      ['linear', ['Сколько стоит этот месяц по тарифу 1 (₸)?', 'Осы ай 1-тарифпен қанша тұрады (₸)?', 'Cost of this month on plan 1 (₸)?'], bill, [A + u * c, A]],
      ['linear', ['Наибольшее целое число ГБ в месяц, при котором тариф 1 не дороже тарифа 2?', '1-тариф 2-тарифтан қымбат болмайтын ең көп бүтін ГБ саны?', 'Most whole GB a month for which plan 1 is not dearer than plan 2?'], N + Math.floor((B - A) / c), [Math.floor((B - A) / c)]],
      ['percent', ['На сколько процентов тариф 2 дороже абонплаты тарифа 1?', '2-тариф 1-тарифтің айлық төлемінен неше пайызға қымбат?', 'By what percent is plan 2 dearer than the fee of plan 1?'], num((B - A) / A * 100), [num((B - A) / B * 100)]],
      ['order', ['Сколько стоит год на тарифе 2 (₸)?', '2-тарифпен бір жыл қанша тұрады (₸)?', 'Cost of a year on plan 2 (₸)?'], 12 * B, [12 * A]],
      ['order', ['Разница за этот месяц между тарифами (₸, по модулю)?', 'Осы айдағы тарифтер айырмасы (₸, модулі)?', 'Difference between the plans this month (₸, absolute)?'], Math.abs(bill - B), [B - A]]]);
  }
  /* room repair: areas and packs */
  function repair(r) {
    const a = int(r, 3, 6), b = int(r, 3, 5), h = [2.5, 3][int(r, 0, 1)], price = int(r, 15, 30) * 100, packs = Math.ceil(a * b / 2);
    return build(r, [`Комната ${a} × ${b} м, высота ${num(h)} м. Пачка ламината покрывает 2 м² и стоит ${price} ₸.`.replace('.5 м', ',5 м'), `Бөлме ${a} × ${b} м, биіктігі ${num(h)} м. Бір қорап ламинат 2 м² жабады, бағасы ${price} ₸.`.replace('.5 м', ',5 м'), `A ${a} × ${b} m room, ${num(h)} m high. A pack of laminate covers 2 m² and costs ${price} ₸.`], [
      ['rect', ['Площадь пола (м²)?', 'Еден ауданы (м²)?', 'Floor area (m²)?'], a * b, [2 * (a + b)]],
      ['rect', ['Площадь всех стен без окон и дверей (м²)?', 'Терезе мен есіксіз барлық қабырға ауданы (м²)?', 'Area of all walls without windows and doors (m²)?'], num(2 * (a + b) * h), [num((a + b) * h)]],
      ['ratio', ['Сколько пачек ламината нужно купить?', 'Неше қорап ламинат сатып алу керек?', 'How many packs of laminate to buy?'], packs, [Math.floor(a * b / 2), a * b]],
      ['percent', ['Сколько стоит ламинат (₸)?', 'Ламинат қанша тұрады (₸)?', 'Cost of the laminate (₸)?'], packs * price, [a * b * price / 2]],
      ['volume', ['Объём комнаты (м³)?', 'Бөлменің көлемі (м³)?', 'Volume of the room (m³)?'], num(a * b * h), [a * b]]]);
  }
  /* table of visitors: mean, median, range */
  function visits(r) {
    const v = Array.from({ length: 5 }, () => int(r, 20, 60)), s = v.reduce((x, y) => x + y, 0), mean = s / 5, med = v.slice().sort((x, y) => x - y)[2];
    const days = [['Пн', 'Вт', 'Ср', 'Чт', 'Пт'], ['Дс', 'Сс', 'Ср', 'Бс', 'Жм'], ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']], row = L => v.map((x, i) => `${days[L][i]} ${x}`).join(', ');
    return build(r, [`Посетители кружка за неделю: ${row(0)}.`, `Үйірмеге келушілер аптасына: ${row(1)}.`, `Club visitors this week: ${row(2)}.`], [
      ['stats', ['Среднее число посетителей в день?', 'Күніне орташа келушілер саны?', 'Mean visitors per day?'], num(mean), [v[2]]],
      ['median', ['Медиана ряда?', 'Қатардың медианасы?', 'Median of the data?'], med, [v[2], num(mean)]],
      ['stats', ['Размах ряда?', 'Қатардың ауқымы?', 'Range of the data?'], Math.max(...v) - Math.min(...v), [Math.max(...v)]],
      ['order', ['Сколько посетителей за неделю?', 'Аптасына барлығы неше келуші?', 'Visitors in the whole week?'], s, [num(mean)]],
      ['charts', ['Сколько дней посетителей было больше среднего?', 'Неше күні келушілер орташадан көп болды?', 'On how many days were there more visitors than the mean?'], v.filter(x => x > mean).length, [v.filter(x => x >= mean).length + 1]]]);
  }
  /* box of balls: probability and combinations */
  function balls(r) {
    const R = int(r, 3, 6), B = int(r, 2, 5), Gr = int(r, 1, 4), n = R + B + Gr, f = Gen.frac;
    return build(r, [`В коробке шары: красных ${R}, синих ${B}, зелёных ${Gr}.`, `Қораптағы шарлар: қызыл ${R}, көк ${B}, жасыл ${Gr}.`, `A box holds ${R} red, ${B} blue and ${Gr} green balls.`], [
      ['prob', ['Вероятность достать красный шар?', 'Қызыл шар шығу ықтималдығы?', 'Probability of drawing a red ball?'], f(R, n), [f(R, n - R), f(1, 3)]],
      ['prob', ['Вероятность, что шар не зелёный?', 'Шардың жасыл болмау ықтималдығы?', 'Probability that the ball is not green?'], f(R + B, n), [f(Gr, n)]],
      ['comb', ['Сколькими способами можно выбрать 2 шара из всех?', 'Барлық шардан 2 шарды неше тәсілмен таңдауға болады?', 'In how many ways can 2 balls be chosen from all?'], n * (n - 1) / 2, [n * (n - 1)]],
      ['comb', ['Сколькими способами можно выбрать 2 красных шара?', '2 қызыл шарды неше тәсілмен таңдауға болады?', 'In how many ways can 2 red balls be chosen?'], R * (R - 1) / 2, [R * (R - 1)]],
      ['prob', ['Достают 2 шара сразу. Вероятность, что оба красные?', 'Бірден 2 шар алынады. Екеуі де қызыл болу ықтималдығы?', '2 balls are drawn at once. Probability that both are red?'], f(R * (R - 1), n * (n - 1)), [f(R * R, n * n)]]]);
  }
  /* map scale */
  function scale(r) {
    const k = [50000, 100000, 200000][int(r, 0, 2)], d = 2 * int(r, 2, 6), km = d * k / 100000, w = int(r, 1, 3), l = int(r, 2, 4);
    return build(r, [`Масштаб карты 1 : ${k}. Между сёлами на карте ${d} см. Поле на карте ${w} × ${l} см.`, `Карта масштабы 1 : ${k}. Картада ауылдар арасы ${d} см. Картадағы егістік ${w} × ${l} см.`, `Map scale 1 : ${k}. The villages are ${d} cm apart on the map. A field is ${w} × ${l} cm on the map.`], [
      ['units', ['Расстояние между сёлами (км)?', 'Ауылдар арасы (км)?', 'Distance between the villages (km)?'], num(km), [num(km * 10), num(km / 10)]],
      ['units', ['То же расстояние в метрах?', 'Сол қашықтық метрмен?', 'The same distance in metres?'], d * k / 100, [d * k / 1000]],
      ['motion', ['Сколько минут ехать на велосипеде со скоростью 12 км/ч?', '12 км/сағ жылдамдықпен велосипедпен неше минут жүреді?', 'Minutes by bike at 12 km/h?'], num(km * 5), [num(km / 12)]],
      ['ratio', ['Сколько сантиметров между сёлами на карте масштаба 1 : ' + k / 2 + '?', `1 : ${k / 2} масштабты картада ауылдар арасы неше см?`, `Distance in cm on a 1 : ${k / 2} map?`], 2 * d, [d / 2]],
      ['units', ['Площадь поля (км²)?', 'Егістік ауданы (км²)?', 'Area of the field (km²)?'], num(w * l * (k / 100000) ** 2), [num(w * l * k / 100000)]]]);
  }
  /* 9 situations; the last mock's one is skipped so weekly mocks do not repeat */
  const CTX = { shop: r => shop(r), trip: r => trip(r), garden: r => garden(r), deposit, tariff, repair, visits, balls, scale };
  function context(r, avoid) {
    const names = Object.keys(CTX).filter(n => n !== avoid), name = names[int(r, 0, names.length - 1)];
    return CTX[name](r).map(it => ({ ...it, ctx: name }));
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
    return build(r, head, qs);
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
  Object.assign(HARD, {
    quad(r) { let x1, x2; do { x1 = int(r, -5, 6); x2 = int(r, -5, 6); } while (!x1 || !x2 || x1 === x2 || x1 + x2 === 0); const s = x1 + x2, p = x1 * x2;
      const eq = `x² ${s > 0 ? '−' : '+'} ${Math.abs(s)}x ${p < 0 ? '−' : '+'} ${Math.abs(p)} = 0`.replace(/ 1x/, ' x');
      return { q: L3(`x₁ и x₂ — корни уравнения ${eq}. Найди x₁² + x₂²`, `x₁ және x₂ — ${eq} теңдеуінің түбірлері. x₁² + x₂² тап`, `x₁ and x₂ are the roots of ${eq}. Find x₁² + x₂²`),
        a: s * s - 2 * p, wrong: [[s * s, 'vieta'], [s * s + 2 * p, 'sign']], steps: [`x₁ + x₂ = ${s}, x₁x₂ = ${p}`, `x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ = ${s * s - 2 * p}`] }; },
    angles(r) { const A = 2 * int(r, 15, 40), B = 2 * int(r, 15, 40), o = 180 - (A + B) / 2;
      return { q: L3(`В треугольнике ABC ∠A = ${A}°, ∠B = ${B}°. Биссектрисы углов A и B пересекаются в точке O. Найди ∠AOB (в градусах)`, `ABC үшбұрышында ∠A = ${A}°, ∠B = ${B}°. A және B бұрыштарының биссектрисалары O нүктесінде қиылысады. ∠AOB тап (градуспен)`, `In triangle ABC ∠A = ${A}°, ∠B = ${B}°. The bisectors of A and B meet at O. Find ∠AOB in degrees`),
        a: o, wrong: [[180 - A - B, 'angleSum'], [(A + B) / 2, 'formula']], steps: [`∠OAB = ${A / 2}°, ∠OBA = ${B / 2}°`, `∠AOB = 180° − ${A / 2}° − ${B / 2}° = ${o}°`] }; },
    system(r) { let p, q, a1, b1, a2, b2; do { p = int(r, 10, 40) * 10; q = int(r, 5, 30) * 10; a1 = int(r, 2, 5); b1 = int(r, 1, 4); a2 = int(r, 1, 4); b2 = int(r, 2, 5); } while (a1 * b2 === a2 * b1 || p === q);
      const X = a1 * p + b1 * q, Y = a2 * p + b2 * q;
      return { q: L3(`За ${Gen.pl(a1, 'тетрадь', 'тетради', 'тетрадей')} и ${Gen.pl(b1, 'ручку', 'ручки', 'ручек')} заплатили ${X} ₸, а за ${Gen.pl(a2, 'тетрадь', 'тетради', 'тетрадей')} и ${Gen.pl(b2, 'ручку', 'ручки', 'ручек')} — ${Y} ₸. Сколько стоит одна ручка (₸)?`, `${a1} дәптер мен ${b1} қаламға ${X} ₸, ал ${a2} дәптер мен ${b2} қаламға ${Y} ₸ төленді. Бір қалам неше теңге?`, `${a1} notebooks and ${b1} pens cost ${X} ₸, ${a2} notebooks and ${b2} pens cost ${Y} ₸. How much is one pen (₸)?`),
        a: q, wrong: [[p, 'otherVar']], steps: [`${a1}x + ${b1}y = ${X}`, `${a2}x + ${b2}y = ${Y}`, `x = ${p}, y = ${q}`] }; }
  });
  /* more high-level kinds (2026-12-20): progressions, inequalities, tangent, volume, vectors, exponent */
  const sg = n => (n < 0 ? `− ${-n}` : `+ ${n}`);
  Object.assign(HARD, {
    arith(r) { let a1, d; do { a1 = int(r, -9, 12); d = int(r, -4, 5); } while (!d); const a3 = a1 + 2 * d, a7 = a1 + 6 * d, S = 5 * (2 * a1 + 9 * d);
      return { q: L3(`В арифметической прогрессии a₃ = ${a3}, a₇ = ${a7}. Найди сумму первых десяти членов`, `Арифметикалық прогрессияда a₃ = ${a3}, a₇ = ${a7}. Алғашқы он мүшенің қосындысын тап`, `In an arithmetic progression a₃ = ${a3}, a₇ = ${a7}. Find the sum of the first ten terms`),
        a: S, wrong: [[5 * (2 * a1 + 10 * d), 'formula'], [10 * a7, 'formula']], steps: [`4d = a₇ − a₃ = ${4 * d}, d = ${d}`, `a₁ = ${a1}`, `S₁₀ = (2a₁ + 9d)·10/2 = ${S}`] }; },
    geom(r) { const q = [2, 3, -2][int(r, 0, 2)], b1 = int(r, 1, 5), b2 = b1 * q, b4 = b1 * q ** 3, S = b1 * (q ** 4 - 1) / (q - 1);
      return { q: L3(`В геометрической прогрессии b₂ = ${b2}, b₄ = ${b4}, q ${q > 0 ? '> 0' : '< 0'}. Найди сумму первых четырёх членов`, `Геометриялық прогрессияда b₂ = ${b2}, b₄ = ${b4}, q ${q > 0 ? '> 0' : '< 0'}. Алғашқы төрт мүшенің қосындысын тап`, `In a geometric progression b₂ = ${b2}, b₄ = ${b4}, q ${q > 0 ? '> 0' : '< 0'}. Find the sum of the first four terms`),
        a: S, wrong: [[b1 * (Math.abs(q) ** 4 - 1) / (Math.abs(q) - 1) === S ? -S : b1 * (Math.abs(q) ** 4 - 1) / (Math.abs(q) - 1), 'sign'], [b1 * q ** 4, 'formula']], steps: [`q² = b₄ : b₂ = ${q * q}, q = ${q}`, `b₁ = ${b1}`, `S₄ = b₁(q⁴ − 1)/(q − 1) = ${S}`] }; },
    quadineq(r) { let x1, x2; do { x1 = int(r, -6, 4); x2 = int(r, -3, 8); } while (x2 - x1 < 2 || x1 + x2 === 0 || x1 * x2 === 0); const s = x1 + x2, p = x1 * x2;
      const f = `x² ${sg(-s)}x ${sg(p)}`.replace(/([+−]) 1x/, '$1 x');
      return { q: L3(`Сколько целых решений у неравенства ${f} < 0?`, `${f} < 0 теңсіздігінің неше бүтін шешімі бар?`, `How many integer solutions does ${f} < 0 have?`),
        a: x2 - x1 - 1, wrong: [[x2 - x1 + 1, 'ends'], [x2 - x1, 'ends']], steps: [`x₁ = ${x1}, x₂ = ${x2}`, `${x1} < x < ${x2}`] }; },
    tangent(r) { let b, c, x0; do { b = int(r, -6, 6); c = int(r, -9, 9); x0 = int(r, -3, 4); } while (!b || !c || !x0 || c === x0 * x0 || c - x0 * x0 === 0);
      const f = `x² ${sg(b)}x ${sg(c)}`.replace(/([+−]) 1x/, '$1 x'), yi = c - x0 * x0;
      return { q: L3(`Касательная к графику y = ${f} в точке x₀ = ${x0} пересекает ось Oy в точке с какой ординатой?`, `y = ${f} графигіне x₀ = ${x0} нүктесінде жүргізілген жанама Oy осін қандай ординатада қияды?`, `The tangent to y = ${f} at x₀ = ${x0} meets the y-axis at what y?`),
        a: yi, wrong: [[c, 'noDeriv'], [c + x0 * x0, 'sign']], steps: [`y′ = 2x ${sg(b)}, k = ${2 * x0 + b}`, `y(${x0}) = ${x0 * x0 + b * x0 + c}`, `y = f(x₀) + k(x − x₀); x = 0 → y = ${yi}`] }; },
    volume(r) { const [k, m] = [[2, 2], [3, 3], [4, 2], [4, 8], [6, 4], [3, 1], [2, 1]][int(r, 0, 6)], ans = k * k / m;
      const h = m === 1 ? ['высоту не меняли', 'биіктігі өзгермеді', 'the height stays'] : [`высоту уменьшили в ${m} раза`, `биіктігін ${m} есе азайтты`, `the height is divided by ${m}`];
      return { q: L3(`Радиус основания цилиндра увеличили в ${k} раза, ${h[0]}. Во сколько раз увеличился объём?`, `Цилиндр табанының радиусын ${k} есе арттырды, ${h[1]}. Көлемі неше есе артты?`, `The base radius of a cylinder is multiplied by ${k}, ${h[2]}. How many times larger is the volume?`),
        a: ans, wrong: [[k / m === ans ? k : k / m, 'noSquare'], [k * k, 'formula']], steps: ['V = πr²h', `${k}² : ${m} = ${ans}`] }; },
    vectors(r) { let u, v, p; do { u = [1, 2, 3, 4][int(r, 0, 3)]; v = int(r, -6, 6); p = int(r, -5, 5); } while (!v || !p || (p * v) % u);
      const m = -p * v / u;
      return { q: L3(`При каком m векторы a(m; ${p}) и b(${u}; ${v}) перпендикулярны?`, `m-нің қандай мәнінде a(m; ${p}) және b(${u}; ${v}) векторлары перпендикуляр?`, `For which m are a(m; ${p}) and b(${u}; ${v}) perpendicular?`),
        a: m, wrong: [[-m, 'sign'], [p * u / v === m || !Number.isInteger(p * u / v) ? m + u : p * u / v, 'formula']], steps: [`a·b = ${u}m ${sg(p * v)} = 0`, `m = ${m}`] }; },
    expeq(r) { const x0 = int(r, 1, 5), a = int(r, 1, 3), N = 2 ** x0 * (2 ** a + 1);
      return { q: L3(`Реши уравнение 2^(x + ${a}) + 2^x = ${N}`, `2^(x + ${a}) + 2^x = ${N} теңдеуін шеш`, `Solve 2^(x + ${a}) + 2^x = ${N}`),
        a: x0, wrong: [[x0 + a, 'shift'], [x0 + 1, 'formula']], steps: [`2^x · (2^${a} + 1) = ${N}`, `2^x = ${2 ** x0}`, `x = ${x0}`] }; },
    stereo(r) { const k = [2, 3, 4][int(r, 0, 2)];
      return { q: L3(`Все рёбра куба увеличили в ${k} раза. Во сколько раз увеличилась площадь его поверхности?`, `Кубтың барлық қырларын ${k} есе арттырды. Бетінің ауданы неше есе артты?`, `Every edge of a cube is multiplied by ${k}. How many times larger is its surface area?`),
        a: k * k, wrong: [[k ** 3, 'formula'], [k, 'noSquare']], steps: ['S = 6a²', `${k}² = ${k * k}`] }; }
  });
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

  /* 20 single + 5 high level (5 of 19) + 5 context (1 of 9 situations, not the last one) + 5 multi (5 of 9) + 5 matching (5 of 11 pairs).
     Was: 20 single + 5 high level + 5 context + 5 multi + 5 matching = 40 tasks, 50 points.
     Every item carries its block, so the result by block stays right after "later" moves a task to the end. */
  const PAIRS = [['linear', 'percent'], ['deriv', 'integral'], ['logs', 'powers'], ['pythag', 'circle'], ['arith', 'geom'], ['quad', 'roots'], ['angles', 'pythag'], ['system', 'linear'], ['trig', 'logs'], ['prob', 'stats'], ['ratio', 'motion']];
  function profile(r, singleIds, lastCtx) {
    const single = i => { const id = singleIds[i % singleIds.length]; let task = Gen.task(id, r, int(r, 0, 6)); if (task.kind === 'check') task = Gen.G[id](r); return { ...task, kind: undefined, id, type: 'choice', block: 'single', options: Gen.options(task, 4, r) }; };
    const pool = mix(r, singleIds);
    const pairs = mix(r, PAIRS).slice(0, 5);
    const tag = block => it => ({ ...it, block });
    return [...Array.from({ length: 20 }, (_, i) => single(singleIds.indexOf(pool[i % pool.length]))), ...mix(r, Object.keys(HARD)).slice(0, 5).map(id => high(r, id)),
      ...context(r, lastCtx).map(tag('context')), ...mix(r, Object.keys(MULTI)).slice(0, 5).map(id => tag('multi')(multi(r, id))), ...pairs.map(([a, b]) => tag('match')(matching(r, a, b)))];
  }

  const api = { matching, multi, context, high, points, max, profile, MULTI, HARD, CTX, PAIRS };
  if (typeof module !== 'undefined') module.exports = api; else root.Exam = api;
})(this);
