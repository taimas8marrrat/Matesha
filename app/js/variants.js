/* Task types besides plain calculation: word = real-life problem, rev = reverse problem, graph = read a drawing,
   check = "is this solution right?" (built from any calc task). A task may carry fig for figures.js. */
(function (root) {
  const Gen = root.Gen || require('./gen2.js'), { G, frac, gcd, pl } = Gen;
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const nz = (r, a, b) => int(r, a, b) || 1;
  const pick = (r, l) => l[int(r, 0, l.length - 1)];
  const L = (ru, kk, en) => [ru, kk, en];
  const n = (q, a, steps = [], wrong = [], fig) => ({ type: 'num', q, a: String(a), steps, wrong: wrong.map(([v, k]) => [String(v), k || 'read']), ...(fig ? { fig } : {}) });
  const c = (q, a, others, steps = [], fig) => ({ type: 'choice', q, a, wrong: others.map(v => [v, 'read']), steps, ...(fig ? { fig } : {}) });
  const sg = v => (v < 0 ? `− ${-v}` : `+ ${v}`);
  const V = {};
  const add = (id, types) => Object.assign((V[id] ||= {}), types);

  add('order', {
    word: r => { const k = int(r, 2, 9), p = int(r, 3, 20) * 10, d = int(r, 2, 9) * 50;
      return n(L(`Купили ${pl(k, 'булочку', 'булочки', 'булочек')} по ${p} ₸ и сок за ${d} ₸. Сколько заплатили?`, `${p} ₸-ден ${k} тоқаш және ${d} ₸-ге шырын алынды. Барлығы қанша?`, `${k} buns at ${p} ₸ and juice for ${d} ₸. Total?`), k * p + d, [`${k} · ${p} = ${k * p}`, `${k * p} + ${d} = ${k * p + d}`], [[k * (p + d), 'order']]); },
    rev: r => { const a = int(r, 2, 20), b = int(r, 2, 9), x = int(r, 2, 9);
      return n(L(`${a} + x · ${b} = ${a + x * b}. Найди x`, `${a} + x · ${b} = ${a + x * b}. x-ті тап`, `${a} + x · ${b} = ${a + x * b}. Find x`), x, [`x · ${b} = ${x * b}`, `x = ${x}`], [[x * b, 'noDivide']]); } });
  add('muldiv', {
    word: r => { const box = int(r, 6, 24), k = int(r, 4, 30);
      return n(L(`${pl(box * k, 'тетрадь', 'тетради', 'тетрадей')} разложили по ${box} в коробку. Сколько коробок?`, `${box * k} дәптерді ${box}-нан қорапқа салды. Неше қорап?`, `${box * k} notebooks, ${box} per box. How many boxes?`), k, [`${box * k} : ${box} = ${k}`], [[box * box * k, 'formula']]); },
    rev: r => { const b = int(r, 3, 12), q = int(r, 5, 40), rem = int(r, 1, b - 1);
      return n(L(`Число при делении на ${b} даёт ${q} и остаток ${rem}. Какое это число?`, `Санды ${b}-ге бөлгенде ${q} шығып, ${rem} қалдық қалды. Сан қандай?`, `A number divided by ${b} gives ${q} remainder ${rem}. The number?`), b * q + rem, [`${b} · ${q} + ${rem}`], [[b * q]]); } });
  add('units', {
    word: r => { const km = int(r, 1, 4), m = int(r, 1, 9) * 100;
      return n(L(`До школы ${km} км ${m} м. Сколько это метров?`, `Мектепке дейін ${km} км ${m} м. Бұл неше метр?`, `School is ${km} km ${m} m away. In metres?`), km * 1000 + m, [`${km} · 1000 + ${m}`], [[km * 100 + m, 'unit']]); },
    rev: r => { const h = int(r, 1, 5), m = pick(r, [10, 15, 20, 30, 45]);
      return n(L(`${pl(h * 60 + m, 'минута', 'минуты', 'минут')} = ${h} ч и сколько минут?`, `${h * 60 + m} минут = ${h} сағ және неше минут?`, `${h * 60 + m} minutes = ${h} h and how many minutes?`), m, [`${h * 60 + m} − ${h} · 60`], [[h * 60 + m - h * 100, 'unit']]); } });
  add('motion', {
    word: r => { const v1 = int(r, 40, 80), v2 = int(r, 40, 80), t = int(r, 2, 5);
      return n(L(`Две машины едут навстречу: ${v1} и ${v2} км/ч. Встретились через ${t} ч. Расстояние между городами (км)?`, `Екі көлік қарсы жүрді: ${v1} және ${v2} км/сағ. ${t} сағаттан кейін кездесті. Арақашықтық (км)?`, `Two cars drive toward each other at ${v1} and ${v2} km/h and meet after ${t} h. Distance (km)?`), (v1 + v2) * t, [`v = ${v1} + ${v2} = ${v1 + v2}`, `s = ${v1 + v2} · ${t}`], [[Math.abs(v1 - v2) * t, 'formula']]); },
    rev: r => { const v = int(r, 2, 6) * 10, extra = 10, k = v * (v + extra) / extra, t = int(r, 1, Math.max(1, Math.min(4, Math.floor(900 / k)))), s = k * t, T1 = s / v, T2 = s / (v + extra);
      return n(L(`${s} км: медленный едет ${v} км/ч, быстрый ${v + extra} км/ч. На сколько часов быстрый приедет раньше?`, `${s} км: баяуы ${v} км/сағ, жылдамы ${v + extra} км/сағ. Жылдамы неше сағат бұрын жетеді?`, `${s} km at ${v} km/h versus ${v + extra} km/h. How many hours sooner is the faster one?`), T1 - T2, [`${s} : ${v} = ${T1}`, `${s} : ${v + extra} = ${T2}`, `${T1} − ${T2}`], [[T1 + T2]]); } });
  add('rect', {
    word: r => { const a = int(r, 3, 9), b = int(r, 3, 9), price = int(r, 2, 9) * 500;
      return n(L(`Пол комнаты ${a} × ${b} м. Ламинат ${price} ₸ за м². Сколько стоит покрытие?`, `Бөлме едені ${a} × ${b} м. Ламинат м² үшін ${price} ₸. Жабын қанша тұрады?`, `A floor is ${a} × ${b} m, laminate costs ${price} ₸ per m². Total cost?`), a * b * price, [`S = ${a} · ${b} = ${a * b}`, `${a * b} · ${price}`], [[2 * (a + b) * price, 'areaPerim']]); },
    rev: r => { const a = int(r, 3, 20), b = int(r, 2, 15);
      return n(L(`Площадь прямоугольника ${a * b}, одна сторона ${a}. Периметр?`, `Тіктөртбұрыш ауданы ${a * b}, бір қабырғасы ${a}. Периметрі?`, `A rectangle has area ${a * b} and one side ${a}. Perimeter?`), 2 * (a + b), [`b = ${a * b} : ${a} = ${b}`, `P = 2 · (${a} + ${b})`], [[b], [a + b]]); },
    graph: r => { const a = int(r, 4, 12), b = int(r, 2, a - 1);
      return n(L('Найди площадь фигуры на рисунке', 'Суреттегі фигураның ауданын тап', 'Find the area of the shape'), a * b, [`S = ${a} · ${b}`], [[2 * (a + b), 'areaPerim']], { t: 'rect', a, b }); } });
  add('fracAdd', {
    word: r => { const b = int(r, 3, 6), d = b + int(r, 1, 3);
      return n(L(`В первый день прочитали 1/${b} книги, во второй 1/${d}. Какую часть прочитали всего?`, `Бірінші күні кітаптың 1/${b}, екінші күні 1/${d} бөлігі оқылды. Барлығы қандай бөлігі?`, `1/${b} of a book was read on day one and 1/${d} on day two. What part in total?`), frac(b + d, b * d), [`${d}/${b * d} + ${b}/${b * d}`], [[frac(2, b + d), 'addDenom']]); },
    rev: r => { const d = int(r, 5, 12), a = int(r, 1, d - 2), x = int(r, 1, d - a - 1);
      return n(L(`${a}/${d} + x = ${a + x}/${d}. Найди x`, `${a}/${d} + x = ${a + x}/${d}. x-ті тап`, `${a}/${d} + x = ${a + x}/${d}. Find x`), frac(x, d), [`x = ${a + x}/${d} − ${a}/${d}`], [[frac(a + x + a, d), 'sign']]); } });
  add('fracMul', {
    word: r => { const b = int(r, 3, 8), a = int(r, 1, b - 1), total = b * int(r, 2, Math.max(2, Math.floor(36 / b)));
      return n(L(`В классе ${pl(total, 'ученик', 'ученика', 'учеников')}, ${a}/${b} из них ходят в кружок. Сколько это человек?`, `Сыныпта ${total} оқушы, оның ${a}/${b} бөлігі үйірмеге барады. Неше адам?`, `${a}/${b} of ${total} students attend a club. How many?`), total / b * a, [`${total} : ${b} = ${total / b}`, `${total / b} · ${a}`], [[total - a], [total / b]]); },
    rev: r => { const b = int(r, 3, 8), a = int(r, 1, b - 1), part = a * int(r, 2, 12);
      return n(L(`${a}/${b} числа равны ${part}. Найди число`, `Санның ${a}/${b} бөлігі ${part}. Санды тап`, `${a}/${b} of a number is ${part}. Find the number`), part / a * b, [`${part} : ${a} = ${part / a}`, `${part / a} · ${b}`], [[frac(part * a, b), 'flip']]); } });
  add('decimals', {
    word: r => { const a = int(r, 120, 990), b = int(r, 20, 110);
      return n(L(`Было ${a / 10} м ткани, отрезали ${b / 10} м. Сколько осталось?`, `${a / 10} м матадан ${b / 10} м қиылды. Қанша қалды?`, `${b / 10} m is cut from ${a / 10} m of fabric. How much is left?`), (a - b) / 10, [`${a / 10} − ${b / 10}`], [[(a + b) / 10]]); },
    rev: r => { const a = int(r, 11, 99), b = int(r, 101, 300);
      return n(L(`x + ${a / 10} = ${b / 10}. Найди x`, `x + ${a / 10} = ${b / 10}. x-ті тап`, `x + ${a / 10} = ${b / 10}. Find x`), (b - a) / 10, [`x = ${b / 10} − ${a / 10}`], [[(b + a) / 10, 'transfer']]); } });
  add('gcdlcm', {
    word: r => { const [a, b] = pick(r, [[4, 6], [6, 8], [10, 15], [12, 18], [9, 12], [8, 20]]), l = a * b / gcd(a, b);
      return n(L(`Один автобус ходит каждые ${a} мин, другой каждые ${b} мин. Сейчас они вместе. Через сколько минут снова?`, `Бір автобус ${a} минут сайын, екіншісі ${b} минут сайын жүреді. Қазір бірге. Неше минуттан кейін тағы кездеседі?`, `Buses leave every ${a} and every ${b} minutes and are together now. Next time in how many minutes?`), l, [`LCM(${a}, ${b}) = ${l}`], [[a * b, 'gcdMix'], [a + b]]); },
    rev: r => { const g = int(r, 3, 9), a = g * 2, b = g * 3;
      return n(L(`Яблок ${a}, груш ${b}. Из них делают одинаковые наборы без остатка. Наибольшее число наборов?`, `${a} алма мен ${b} алмұрттан қалдықсыз бірдей жиынтық жасалады. Ең көп жиынтық саны?`, `${a} apples and ${b} pears go into identical sets with none left. Most sets possible?`), g, [`GCD(${a}, ${b}) = ${g}`], [[6 * g, 'gcdMix']]); } });
  add('percent', {
    word: r => { const price = int(r, 2, 40) * 500, d = pick(r, [10, 15, 20, 30, 40]);
      return n(L(`Куртка стоила ${price} ₸, скидка ${d}%. Сколько платить?`, `Күрте ${price} ₸ болды, жеңілдік ${d}%. Қанша төлеу керек?`, `A jacket cost ${price} ₸, ${d}% off. What do you pay?`), price * (100 - d) / 100, [`100% − ${d}% = ${100 - d}%`, `${price} · ${(100 - d) / 100}`], [[price - d, 'pctAsNum'], [price * d / 100]]); },
    rev: r => { const x = int(r, 2, 40) * 100, p = pick(r, [10, 20, 25, 50]);
      return n(L(`После подорожания на ${p}% товар стоит ${x * (100 + p) / 100} ₸. Старая цена?`, `${p}% қымбаттағаннан кейін тауар ${x * (100 + p) / 100} ₸. Бұрынғы бағасы?`, `After a ${p}% rise the price is ${x * (100 + p) / 100} ₸. The old price?`), x, [`${x * (100 + p) / 100} = ${(100 + p) / 100} · x`], [[x * (100 + p) / 100 * (100 - p) / 100, 'pctAsNum']]); } });
  add('ratio', {
    word: r => { const k = int(r, 2, 6), g = int(r, 2, 6) * 50, m = k * int(r, 2, 4);
      return n(L(`На ${pl(k, 'порцию', 'порции', 'порций')} нужно ${g * k} г риса. Сколько граммов на ${pl(m, 'порцию', 'порции', 'порций')}?`, `${k} порцияға ${g * k} г күріш керек. ${m} порцияға неше грамм?`, `${k} servings need ${g * k} g of rice. Grams for ${m} servings?`), g * m, [`${g * k} : ${k} = ${g}`, `${g} · ${m}`], [[g * k + m]]); },
    rev: r => { const a = int(r, 2, 5), b = a + int(r, 1, 4), k = int(r, 3, 15);
      return n(L(`${(a + b) * k} ₸ разделили в отношении ${a}:${b}. Большая часть?`, `${(a + b) * k} ₸ ${a}:${b} қатынасында бөлінді. Үлкен бөлігі?`, `${(a + b) * k} ₸ is split ${a}:${b}. The larger share?`), b * k, [`${(a + b) * k} : ${a + b} = ${k}`, `${k} · ${b}`], [[a * k]]); } });
  add('signed', {
    word: r => { const a = int(r, 3, 20), d = int(r, 5, 25);
      return n(L(`Утром было −${a}°, днём потеплело на ${d}°. Какая стала температура?`, `Таңертең −${a}° болды, күндіз ${d}° жылынды. Температура қандай?`, `It was −${a}° and warmed by ${d}°. The temperature now?`), d - a, [`−${a} + ${d}`], [[-a - d, 'sign'], [a + d, 'sign']]); },
    rev: r => { const a = nz(r, -15, 15), x = nz(r, -15, 15);
      return n(L(`x + (${a}) = ${x + a}. Найди x`, `x + (${a}) = ${x + a}. x-ті тап`, `x + (${a}) = ${x + a}. Find x`), x, [`x = ${x + a} − (${a})`], [[x + 2 * a, 'sign']]); } });
  add('linear', {
    word: r => { const x = int(r, 3, 40), k = int(r, 2, 5), extra = int(r, 1, 9) * 100, price = x * 10;
      return n(L(`${pl(k, 'одинаковый билет', 'одинаковых билета', 'одинаковых билетов')} и сбор ${extra} ₸ стоят ${k * price + extra} ₸. Цена одного билета?`, `${k} бірдей билет пен ${extra} ₸ алым ${k * price + extra} ₸ тұрады. Бір билет бағасы?`, `${k} equal tickets plus a ${extra} ₸ fee cost ${k * price + extra} ₸. One ticket?`), price, [`${k}x + ${extra} = ${k * price + extra}`, `${k}x = ${k * price}`, `x = ${price}`], [[frac(k * price + 2 * extra, k), 'transfer']]); },
    rev: r => { const x = nz(r, -9, 9), k = int(r, 2, 6), m = k + int(r, 1, 4), b = nz(r, -20, 20), d = (k - m) * x + b;
      return n(L(`Реши: ${k}x ${sg(b)} = ${m}x ${sg(d)}`, `Шеш: ${k}x ${sg(b)} = ${m}x ${sg(d)}`, `Solve: ${k}x ${sg(b)} = ${m}x ${sg(d)}`), x, [`${k}x − ${m}x = ${d} − (${b})`, `${k - m}x = ${d - b}`], [[-x, 'sign']]); } });
  add('powers', {
    word: r => { const k = int(r, 3, 8), s = int(r, 1, 5);
      return n(L(`Бактерий ${s}, каждый час их число удваивается. Сколько будет через ${k} ч?`, `${s} бактерия бар, әр сағат сайын саны екі еселенеді. ${k} сағаттан кейін неше болады?`, `${s} bacteria double every hour. How many after ${k} h?`), s * 2 ** k, [`${s} · 2^${k}`], [[s * 2 * k, 'powMul']]); },
    rev: r => { const a = int(r, 2, 5), m = int(r, 2, 5), x = int(r, 2, 6);
      return n(L(`${a}^x : ${a}^${m} = ${a}^${x}. Найди x`, `${a}^x : ${a}^${m} = ${a}^${x}. x-ті тап`, `${a}^x : ${a}^${m} = ${a}^${x}. Find x`), x + m, [`x − ${m} = ${x}`], [[x * m, 'powMul']]); } });
  add('brackets', {
    word: r => { const x = int(r, 8, 30), a = int(r, 1, 6);
      return n(L(`Сторону квадрата ${x} м увеличили на ${a} м. На сколько м² выросла площадь?`, `${x} м квадрат қабырғасы ${a} м ұзартылды. Ауданы неше м²-ге артты?`, `A ${x} m square side grows by ${a} m. By how many m² does the area grow?`), 2 * a * x + a * a, [`(${x} + ${a})² − ${x}² = 2·${x}·${a} + ${a}²`], [[a * a, 'pq']]); },
    rev: r => { const a = nz(r, -9, 9), b = nz(r, -9, 9);
      return n(L(`(x ${sg(a)})(x + k) = x² ${sg(a + b)}x ${sg(a * b)}. Найди k`, `(x ${sg(a)})(x + k) = x² ${sg(a + b)}x ${sg(a * b)}. k-ны тап`, `(x ${sg(a)})(x + k) = x² ${sg(a + b)}x ${sg(a * b)}. Find k`), b, [`${a} + k = ${a + b}`], [[a + b]]); } });
  add('squares', {
    word: r => { const b = int(r, 2, 9), a = b + int(r, 10, 30);
      return n(L(`Из квадрата ${a} × ${a} вырезали квадрат ${b} × ${b}. Площадь остатка?`, `${a} × ${a} квадраттан ${b} × ${b} квадрат қиылды. Қалған аудан?`, `A ${b} × ${b} square is cut from a ${a} × ${a} square. Area left?`), a * a - b * b, [`(${a} − ${b})(${a} + ${b})`], [[(a - b) ** 2, 'diffSq']]); },
    rev: r => { const b = int(r, 2, 12);
      return n(L(`x² − ${b * b} = (x − k)(x + k), k > 0. Найди k`, `x² − ${b * b} = (x − k)(x + k), k > 0. k-ны тап`, `x² − ${b * b} = (x − k)(x + k), k > 0. Find k`), b, [`k² = ${b * b}`], [[b * b, 'halfRoot']]); } });
  add('factor', {
    word: r => { const k = int(r, 3, 9) * 100, a = int(r, 3, 30), b = 100 - a;
      return n(L(`Вычисли удобно: ${k} · ${a} + ${k} · ${b}`, `Ыңғайлы есепте: ${k} · ${a} + ${k} · ${b}`, `Compute the smart way: ${k} · ${a} + ${k} · ${b}`), k * 100, [`${k} · (${a} + ${b})`], [[k * a * b]]); },
    rev: r => { const k = int(r, 2, 9), m = int(r, 2, 9);
      return n(L(`${k * m}x² + ${k}x = ${k}x(ax + 1). Найди a`, `${k * m}x² + ${k}x = ${k}x(ax + 1). a-ны тап`, `${k * m}x² + ${k}x = ${k}x(ax + 1). Find a`), m, [`${k * m} : ${k}`], [[k * m, 'noDivide']]); } });
  add('linfun', {
    word: r => { const start = int(r, 3, 9) * 100, per = int(r, 8, 20) * 10, km = int(r, 3, 15);
      return n(L(`Такси: посадка ${start} ₸ и ${per} ₸ за км. Поездка стоила ${start + per * km} ₸. Сколько км?`, `Такси: отыру ${start} ₸, әр км ${per} ₸. Сапар ${start + per * km} ₸ тұрды. Неше км?`, `Taxi: ${start} ₸ plus ${per} ₸ per km. The ride cost ${start + per * km} ₸. How many km?`), km, [`${start} + ${per}·x = ${start + per * km}`, `x = ${per * km} : ${per}`], [[Math.round((start + per * km) / per)]]); },
    rev: r => { const k = nz(r, -6, 6), x = nz(r, -8, 8), b = int(r, -9, 9);
      return n(L(`Прямая y = kx ${sg(b)} проходит через (${x}; ${k * x + b}). Найди k`, `y = kx ${sg(b)} түзуі (${x}; ${k * x + b}) нүктесінен өтеді. k-ны тап`, `The line y = kx ${sg(b)} passes through (${x}; ${k * x + b}). Find k`), k, [`${k * x + b} = ${x}k ${sg(b)}`], [[-k, 'sign']]); },
    graph: r => { const k = pick(r, [-3, -2, -1, 1, 2, 3]), b = int(r, -3, 3);
      return n(L('Найди угловой коэффициент k прямой на графике', 'Графиктегі түзудің бұрыштық коэффициенті k-ны тап', 'Find the slope k of the line'), k, [`(0; ${b}) → (1; ${b + k})`, `k = ${k}`], [[-k, 'sign'], [b, 'graph']], { t: 'line', k, b }); } });
  add('system', {
    word: r => { const x = int(r, 2, 9) * 50, y = int(r, 2, 9) * 30;
      return n(L(`2 ручки и 1 тетрадь стоят ${2 * x + y} ₸, 1 ручка и 1 тетрадь ${x + y} ₸. Цена ручки?`, `2 қалам мен 1 дәптер ${2 * x + y} ₸, 1 қалам мен 1 дәптер ${x + y} ₸. Қалам бағасы?`, `2 pens and 1 notebook cost ${2 * x + y} ₸, 1 pen and 1 notebook ${x + y} ₸. Price of a pen?`), x, [`${2 * x + y} − ${x + y}`], [[y, 'otherVar']]); },
    rev: r => { const x = int(r, -6, 9), y = int(r, -6, 9);
      return n(L(`2x + y = ${2 * x + y}, x − y = ${x - y}. Найди y`, `2x + y = ${2 * x + y}, x − y = ${x - y}. y-ті тап`, `2x + y = ${2 * x + y}, x − y = ${x - y}. Find y`), y, [`3x = ${3 * x}`, `y = ${x} − (${x - y})`], [[x, 'otherVar']]); } });
  add('angles', {
    word: r => { const top = int(r, 10, 70) * 2;
      return n(L(`Крыша: равнобедренный треугольник, угол наверху ${top}°. Угол у основания?`, `Шатыр: теңбүйірлі үшбұрыш, төбесіндегі бұрыш ${top}°. Табанындағы бұрыш?`, `A roof is an isosceles triangle with apex ${top}°. A base angle?`), (180 - top) / 2, [`180° − ${top}°`, `: 2`], [[180 - top, 'noDivide']]); },
    rev: r => { const x = int(r, 15, 35);
      return n(L(`Углы треугольника x, 2x и ${180 - 3 * x}°. Найди x`, `Үшбұрыш бұрыштары x, 2x және ${180 - 3 * x}°. x-ті тап`, `Triangle angles are x, 2x and ${180 - 3 * x}°. Find x`), x, [`3x = ${3 * x}`], [[3 * x, 'noDivide']]); },
    graph: r => { const a = int(r, 40, 70), b = int(r, 40, 70);
      return n(L('Найди неизвестный угол x', 'Белгісіз x бұрышын тап', 'Find the unknown angle x'), 180 - a - b, [`180° − ${a}° − ${b}°`], [[a + b]], { t: 'tri', a, b }); } });
  add('circle', {
    word: r => { const R = int(r, 2, 9) * 10, turns = int(r, 2, 20);
      return n(L(`Колесо радиуса ${R} см сделало ${pl(turns, 'оборот', 'оборота', 'оборотов')}. Путь равен kπ см. Найди k`, `Радиусы ${R} см дөңгелек ${turns} айналым жасады. Жол kπ см. k-ны тап`, `A wheel of radius ${R} cm turns ${turns} times. Distance is kπ cm. Find k`), 2 * R * turns, [`C = 2π·${R}`, `· ${turns}`], [[R * R * turns, 'areaPerim']]); },
    rev: r => { const R = int(r, 2, 15);
      return n(L(`Площадь круга ${R * R}π. Найди радиус`, `Дөңгелек ауданы ${R * R}π. Радиусын тап`, `A circle's area is ${R * R}π. Find the radius`), R, [`r² = ${R * R}`], [[R * R / 2, 'halfRoot']]); },
    graph: r => { const R = int(r, 2, 12);
      return n(L('Площадь круга на рисунке равна kπ. Найди k', 'Суреттегі дөңгелек ауданы kπ. k-ны тап', 'The circle area is kπ. Find k'), R * R, [`S = π·${R}²`], [[2 * R, 'areaPerim']], { t: 'circle', r: R }); } });
  add('similar', {
    word: r => { const h = int(r, 1, 2), s = int(r, 1, 3), k = int(r, 3, 9);
      return n(L(`Палка ${h} м даёт тень ${s} м. Дерево даёт тень ${s * k} м. Высота дерева (м)?`, `${h} м таяқтың көлеңкесі ${s} м. Ағаш көлеңкесі ${s * k} м. Ағаш биіктігі (м)?`, `A ${h} m stick casts a ${s} m shadow; a tree casts ${s * k} m. Tree height (m)?`), h * k, [`k = ${s * k} : ${s} = ${k}`, `${h} · ${k}`], [[h + s * k - s, 'addScale']]); },
    rev: r => { const k = int(r, 2, 5), S = int(r, 2, 12);
      return n(L(`Коэффициент подобия ${k}, площадь малого треугольника ${S}. Площадь большого?`, `Ұқсастық коэффициенті ${k}, кіші үшбұрыш ауданы ${S}. Үлкенінің ауданы?`, `Scale factor ${k}, small triangle area ${S}. Large area?`), S * k * k, [`${S} · ${k}²`], [[S * k, 'noSquare']]); } });
  add('coord', {
    word: r => { const x1 = int(r, -8, 8), y1 = int(r, -8, 8), x2 = x1 + 2 * int(r, 1, 6), y2 = y1 + 2 * int(r, 1, 6);
      return n(L(`Дома в точках (${x1}; ${y1}) и (${x2}; ${y2}). Остановка ровно посередине. Её координата x?`, `Үйлер (${x1}; ${y1}) және (${x2}; ${y2}) нүктелерінде. Аялдама дәл ортада. Оның x координатасы?`, `Houses at (${x1}; ${y1}) and (${x2}; ${y2}), a stop halfway. Its x?`), (x1 + x2) / 2, [`(${x1} + (${x2})) / 2`], [[x2 - x1, 'formula']]); },
    rev: r => { const xm = int(r, -6, 6), x1 = int(r, -9, 9);
      return n(L(`Середина отрезка x = ${xm}, один конец x = ${x1}. Другой конец?`, `Кесінді ортасы x = ${xm}, бір ұшы x = ${x1}. Екінші ұшы?`, `Midpoint x = ${xm}, one end x = ${x1}. The other end?`), 2 * xm - x1, [`2 · ${xm} − (${x1})`], [[(xm + x1) / 2]]); },
    graph: r => { const [a, b, h] = pick(r, [[3, 4, 5], [4, 3, 5]]), x = int(r, -3, 0), y = int(r, -3, 0);
      return n(L('Найди расстояние между точками на рисунке', 'Суреттегі нүктелердің арасын тап', 'Find the distance between the points'), h, [`√(${a}² + ${b}²)`], [[a + b, 'pythSum']], { t: 'points', p: [[x, y], [x + a, y + b]] }); } });
  add('quad', {
    word: r => { const w = int(r, 3, 12), d = int(r, 1, 6);
      return n(L(`Площадь участка ${w * (w + d)} м², длина на ${d} м больше ширины. Ширина (м)?`, `Жер ауданы ${w * (w + d)} м², ұзындығы енінен ${d} м артық. Ені (м)?`, `A plot of ${w * (w + d)} m² is ${d} m longer than wide. Width (m)?`), w, [`x(x + ${d}) = ${w * (w + d)}`, `x = ${w}`], [[w + d, 'read']]); },
    rev: r => { const x = nz(r, -9, 9), y = nz(r, -9, 9);
      return n(L(`Корень x² + bx ${sg(x * y)} = 0 равен ${x}. Найди b`, `x² + bx ${sg(x * y)} = 0 теңдеуінің бір түбірі ${x}. b-ны тап`, `${x} is a root of x² + bx ${sg(x * y)} = 0. Find b`), -(x + y), [`x₂ = ${x * y} : ${x} = ${y}`, `b = −(x₁ + x₂)`], [[x + y, 'vieta']]); } });
  add('roots', {
    word: r => { const a = int(r, 4, 30);
      return n(L(`Квадратный участок ${a * a} м². Сколько метров забора вокруг?`, `Квадрат жер ${a * a} м². Айнала қоршау неше метр?`, `A square plot is ${a * a} m². Fence length around it?`), 4 * a, [`a = √${a * a} = ${a}`, `4 · ${a}`], [[a], [a * a / 4, 'halfRoot']]); },
    rev: r => { const x = int(r, 3, 30);
      return n(L(`√x = ${x}. Найди x`, `√x = ${x}. x-ті тап`, `√x = ${x}. Find x`), x * x, [`x = ${x}²`], [[2 * x, 'noSquare']]); } });
  add('pythag', {
    word: r => { const [a, b, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17]]), k = int(r, 1, 3);
      return n(L(`Лестница ${h * k} м, её низ в ${a * k} м от стены. На какой высоте верх?`, `Саты ${h * k} м, табаны қабырғадан ${a * k} м. Жоғарғы ұшы қандай биіктікте?`, `A ${h * k} m ladder has its foot ${a * k} m from a wall. How high does it reach?`), b * k, [`${h * k}² − ${a * k}²`], [[(h - a) * k, 'pythSum']]); },
    rev: r => { const [a, b, h] = pick(r, [[6, 8, 10], [9, 12, 15], [12, 16, 20]]);
      return n(L(`Гипотенуза ${h}, катет ${a}. Площадь треугольника?`, `Гипотенуза ${h}, катет ${a}. Үшбұрыш ауданы?`, `Hypotenuse ${h}, one leg ${a}. Triangle area?`), a * b / 2, [`b = √(${h}² − ${a}²) = ${b}`, `S = ${a}·${b}/2`], [[a * b, 'formula'], [a * h / 2]]); },
    graph: r => { const [a, b, h] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
      return n(L('Найди гипотенузу x', 'x гипотенузасын тап', 'Find the hypotenuse x'), h, [`x² = ${a}² + ${b}²`], [[a + b, 'pythSum']], { t: 'right', a, b }); } });
  add('ineq', {
    word: r => { const have = int(r, 10, 40) * 100, p = int(r, 3, 9) * 70, fee = int(r, 1, 5) * 100;
      return n(L(`Есть ${have} ₸, вход ${fee} ₸, каждый аттракцион ${p} ₸. Наибольшее число аттракционов?`, `${have} ₸ бар, кіру ${fee} ₸, әр аттракцион ${p} ₸. Ең көп неше аттракцион?`, `You have ${have} ₸, entry ${fee} ₸, each ride ${p} ₸. Most rides?`), Math.floor((have - fee) / p), [`${fee} + ${p}x ≤ ${have}`, `x ≤ ${(have - fee) / p > Math.floor((have - fee) / p) ? ((have - fee) / p).toFixed(2) : (have - fee) / p}`], [[Math.floor(have / p)]]); },
    graph: r => { const a = int(r, -4, 4), gt = r() < .5, closed = r() < .5, s = gt ? (closed ? '≥' : '>') : (closed ? '≤' : '<');
      return c(L('Какое неравенство показано на прямой?', 'Түзуде қай теңсіздік көрсетілген?', 'Which inequality does the number line show?'), `x ${s} ${a}`, ['>', '≥', '<', '≤'].filter(v => v !== s).map(v => `x ${v} ${a}`), [`x ${s} ${a}`], { t: 'numline', a: gt ? a : null, b: gt ? null : a, closed }); } });
  add('arith', {
    word: r => { const first = int(r, 2, 9) * 100, d = int(r, 1, 5) * 50, m = int(r, 6, 12);
      return n(L(`В первый месяц отложили ${first} ₸, каждый следующий на ${d} ₸ больше. Сколько всего за ${m} мес.?`, `Бірінші айда ${first} ₸ жиналды, әр келесі айда ${d} ₸ артық. ${m} айда барлығы қанша?`, `Save ${first} ₸ the first month and ${d} ₸ more each next month. Total after ${m} months?`), m * (2 * first + (m - 1) * d) / 2, [`a${m} = ${first + (m - 1) * d}`, `S = (a₁ + a${m})·${m}/2`], [[first + (m - 1) * d]]); },
    rev: r => { const a = int(r, 1, 9), d = int(r, 2, 8), k = int(r, 6, 20);
      return n(L(`a₁ = ${a}, d = ${d}. Какой номер у члена, равного ${a + (k - 1) * d}?`, `a₁ = ${a}, d = ${d}. ${a + (k - 1) * d} мүшесінің нөмірі қандай?`, `a₁ = ${a}, d = ${d}. Which term number equals ${a + (k - 1) * d}?`), k, [`${a + (k - 1) * d} = ${a} + (n − 1)·${d}`], [[k - 1, 'offByOne']]); } });
  add('geom', {
    word: r => { const p = pick(r, [10, 20, 50]), s = int(r, 1, 9) * 1000, a2 = s * (100 + p) * (100 + p) / 10000;
      return n(L(`Вклад ${s} ₸ растёт на ${p}% в год. Сколько будет через 2 года?`, `${s} ₸ салым жылына ${p}% өседі. 2 жылдан кейін қанша болады?`, `A ${s} ₸ deposit grows ${p}% a year. Value after 2 years?`), a2, [`${s} · ${(100 + p) / 100}²`], [[s * (100 + 2 * p) / 100, 'pctAsNum']]); },
    rev: r => { const b = int(r, 1, 6), q = pick(r, [2, 3, 4]);
      return n(L(`b₁ = ${b}, b₃ = ${b * q * q}, q > 0. Найди q`, `b₁ = ${b}, b₃ = ${b * q * q}, q > 0. q-ды тап`, `b₁ = ${b}, b₃ = ${b * q * q}, q > 0. Find q`), q, [`q² = ${q * q}`], [[q * q, 'noSquare']]); } });
  add('prob', {
    word: r => { const d = int(r, 1, 9), total = pick(r, [20, 25, 50, 100]);
      return n(L(`В партии ${pl(total, 'лампа', 'лампы', 'ламп')}, из них бракованных: ${d}. Вероятность взять исправную?`, `${total} шамның ${d}-і ақаулы. Жарамдысын алу ықтималдығы?`, `${d} of ${total} lamps are faulty. P(picking a good one)?`), frac(total - d, total), [`${total} − ${d} = ${total - d}`, `/ ${total}`], [[frac(d, total), 'read']]); },
    rev: r => { const k = int(r, 2, 9), total = k * int(r, 3, 6);
      return n(L(`Всего ${pl(total, 'шар', 'шара', 'шаров')}, P(красный) = 1/${total / k}. Сколько красных?`, `Барлығы ${total} шар, P(қызыл) = 1/${total / k}. Неше қызыл шар?`, `${total} balls, P(red) = 1/${total / k}. How many are red?`), k, [`${total} · 1/${total / k}`], [[total - k]]); } });
  add('stats', {
    word: r => { const m = int(r, 60, 90), d = int(r, 1, 9);
      return n(L(`Баллы за тесты: ${m - d}, ${m}, ${m + d}. Средний балл?`, `Тест балдары: ${m - d}, ${m}, ${m + d}. Орташа балл?`, `Test scores: ${m - d}, ${m}, ${m + d}. Mean?`), m, [`${3 * m} : 3`], [[3 * m, 'noDivide']]); },
    rev: r => { const m = int(r, 10, 30), a = m - int(r, 1, 8), b = m + int(r, 1, 8);
      return n(L(`Среднее трёх чисел ${m}. Два из них ${a} и ${b}. Третье?`, `Үш санның ортасы ${m}. Екеуі ${a} және ${b}. Үшіншісі?`, `The mean of three numbers is ${m}; two are ${a} and ${b}. The third?`), 3 * m - a - b, [`${m} · 3 = ${3 * m}`, `${3 * m} − ${a} − ${b}`], [[m]]); } });
  add('trig', {
    word: r => { const len = int(r, 3, 20) * 2;
      return n(L(`Пандус длиной ${len} м под углом 30° к земле. Высота подъёма (м)?`, `Ұзындығы ${len} м пандус жермен 30° жасайды. Көтерілу биіктігі (м)?`, `A ${len} m ramp makes 30° with the ground. Height (m)?`), len / 2, [`h = ${len} · sin 30°`], [[len * 2, 'flip']]); },
    graph: r => { const [a, b, h] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]]), f = pick(r, ['sin', 'cos', 'tg']), val = f === 'sin' ? frac(a, h) : f === 'cos' ? frac(b, h) : frac(a, b);
      return n(L(`Найди ${f} α по рисунку (α напротив стороны ${a})`, `Сурет бойынша ${f} α-ны тап (α ${a} қабырғасына қарсы)`, `Find ${f} α from the figure (α is opposite side ${a})`), val, [f === 'sin' ? `${a}/${h}` : f === 'cos' ? `${b}/${h}` : `${a}/${b}`], [[f === 'sin' ? frac(b, h) : frac(a, h), 'formula']], { t: 'right', a, b, c: h, angle: true }); } });
  add('parabola', {
    word: r => { const t = int(r, 1, 5), h0 = int(r, 0, 10);
      return n(L(`Высота мяча h(t) = −5t² + ${10 * t}t + ${h0}. Наибольшая высота?`, `Доп биіктігі h(t) = −5t² + ${10 * t}t + ${h0}. Ең үлкен биіктік?`, `A ball's height is h(t) = −5t² + ${10 * t}t + ${h0}. Maximum height?`), 5 * t * t + h0, [`t₀ = ${10 * t}/10 = ${t}`, `h(${t})`], [[t], [h0]]); },
    graph: r => { const h = int(r, -3, 3), k = int(r, -4, 1);
      return n(L('Найди наименьшее значение функции по графику', 'График бойынша функцияның ең кіші мәнін тап', 'Read the minimum value from the graph'), k, [`(${h}; ${k})`], [[h, 'graph']], { t: 'parabola', h, k }); },
    rev: r => { const h = nz(r, -8, 8);
      return n(L(`Вершина y = x² + bx + 1 имеет x = ${h}. Найди b`, `y = x² + bx + 1 төбесінің абсциссасы ${h}. b-ны тап`, `The vertex of y = x² + bx + 1 is at x = ${h}. Find b`), -2 * h, [`−b/2 = ${h}`], [[2 * h, 'sign']]); } });
  add('quadineq', {
    word: r => { const a = int(r, 2, 9), b = a + int(r, 3, 9);
      return n(L(`Прибыль P(x) = −(x − ${a})(x − ${b}). При скольких целых x прибыль положительна?`, `Пайда P(x) = −(x − ${a})(x − ${b}). x-тің неше бүтін мәнінде пайда оң?`, `Profit is P(x) = −(x − ${a})(x − ${b}). For how many integer x is it positive?`), b - a - 1, [`${a} < x < ${b}`], [[b - a, 'ends'], [b - a + 1, 'ends']]); },
    rev: r => { const a = int(r, 2, 12);
      return n(L(`Наибольшее целое решение x² < ${a * a}`, `x² < ${a * a} теңсіздігінің ең үлкен бүтін шешімі`, `Largest integer solution of x² < ${a * a}`), a - 1, [`−${a} < x < ${a}`], [[a, 'ends']]); } });
  add('rateq', {
    word: r => { const [a, b, t] = pick(r, [[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8]]), k = int(r, 1, 4);
      return n(L(`Один выполнит работу за ${a * k} ч, другой за ${b * k} ч. За сколько часов вместе?`, `Біреуі жұмысты ${a * k} сағатта, екіншісі ${b * k} сағатта бітіреді. Бірге неше сағатта?`, `One finishes a job in ${a * k} h, another in ${b * k} h. Together?`), t * k, [`1/${a * k} + 1/${b * k} = 1/x`], [[(a + b) * k / 2, 'addDenom']]); },
    rev: r => { const x = int(r, 2, 12), d = int(r, 1, 6);
      return n(L(`(x + ${d}) / x = ${frac(x + d, x)}. Найди x`, `(x + ${d}) / x = ${frac(x + d, x)}. x-ті тап`, `(x + ${d}) / x = ${frac(x + d, x)}. Find x`), x, [`x ≠ 0`, `x + ${d} = x · ${frac(x + d, x)}`], [[d]]); } });
  add('nonlin', {
    word: r => { const a = int(r, 3, 12), b = a + int(r, 1, 6);
      return n(L(`Периметр прямоугольника ${2 * (a + b)}, площадь ${a * b}. Меньшая сторона?`, `Тіктөртбұрыш периметрі ${2 * (a + b)}, ауданы ${a * b}. Кіші қабырғасы?`, `A rectangle has perimeter ${2 * (a + b)} and area ${a * b}. Shorter side?`), a, [`x + y = ${a + b}`, `xy = ${a * b}`], [[b]]); },
    rev: r => { const x = int(r, 1, 9), y = int(r, 1, 9);
      return n(L(`x − y = ${x - y}, xy = ${x * y}, x, y > 0. Найди x + y`, `x − y = ${x - y}, xy = ${x * y}, x, y > 0. x + y-ті тап`, `x − y = ${x - y}, xy = ${x * y}, x, y > 0. Find x + y`), x + y, [`(x + y)² = (x − y)² + 4xy`], [[x * y]]); } });
  add('sysineq', {
    word: r => { const lo = int(r, 2, 9), hi = lo + int(r, 3, 9);
      return n(L(`Билет берут, если людей не меньше ${lo} и меньше ${hi}. Сколько подходящих размеров группы?`, `Топта кемінде ${lo}, бірақ ${hi}-ден аз адам болуы керек. Неше түрлі топ мөлшері жарайды?`, `A group needs at least ${lo} and fewer than ${hi} people. How many group sizes work?`), hi - lo, [`${lo} ≤ n < ${hi}`], [[hi - lo + 1, 'ends'], [hi - lo - 1, 'ends']]); },
    graph: r => { const a = int(r, -5, 0), b = a + int(r, 3, 6);
      return n(L('Сколько целых чисел в закрашенном промежутке (концы не входят)?', 'Боялған аралықта неше бүтін сан бар (ұштары кірмейді)?', 'How many integers lie in the shaded interval (ends excluded)?'), b - a - 1, [`${a} < x < ${b}`], [[b - a, 'ends'], [b - a + 1, 'ends']], { t: 'numline', a, b, closed: false }); } });
  add('logs', {
    word: r => { const k = int(r, 3, 10), s = int(r, 1, 9) * 10;
      return n(L(`Было ${pl(s, 'подписчик', 'подписчика', 'подписчиков')}, число удваивается каждый месяц. Через сколько месяцев станет ${s * 2 ** k}?`, `${s} жазылушы бар, саны ай сайын екі еселенеді. Неше айда ${s * 2 ** k} болады?`, `${s} followers double monthly. After how many months are there ${s * 2 ** k}?`), k, [`2^t = ${2 ** k}`, `t = log_2(${2 ** k})`], [[2 ** k / 2, 'logDiv']]); },
    rev: r => { const a = pick(r, [2, 3, 5]), k = int(r, 2, 4);
      return n(L(`log_${a}(x) = ${k}. Найди x`, `log_${a}(x) = ${k}. x-ті тап`, `log_${a}(x) = ${k}. Find x`), a ** k, [`x = ${a}^${k}`], [[a * k, 'powMul']]); } });
  add('expeq', {
    word: r => { const k = int(r, 2, 6), h = int(r, 2, 5), s = int(r, 1, 5) * 100;
      return n(L(`Вирус удваивается каждые ${h} ч. Через сколько часов из ${s} станет ${s * 2 ** k}?`, `Вирус ${h} сағат сайын екі еселенеді. ${s}-ден ${s * 2 ** k} болуы үшін неше сағат керек?`, `A count doubles every ${h} h. Hours to go from ${s} to ${s * 2 ** k}?`), k * h, [`2^n = ${2 ** k}, n = ${k}`, `${k} · ${h}`], [[k, 'shift']]); },
    rev: r => { const x = int(r, 1, 5);
      return n(L(`4^x = ${4 ** x}. Найди 2x`, `4^x = ${4 ** x}. 2x-ті тап`, `4^x = ${4 ** x}. Find 2x`), 2 * x, [`x = ${x}`], [[x, 'read']]); } });
  add('deriv', {
    word: r => { const a = int(r, 1, 6), t = int(r, 1, 8), b = int(r, 0, 9);
      return n(L(`Путь s(t) = ${a}t² + ${b}t (м). Скорость при t = ${t} с?`, `Жол s(t) = ${a}t² + ${b}t (м). t = ${t} с кезіндегі жылдамдық?`, `s(t) = ${a}t² + ${b}t metres. Speed at t = ${t} s?`), 2 * a * t + b, [`v = s′ = ${2 * a}t + ${b}`], [[a * t * t + b * t, 'noDeriv']]); },
    rev: r => { const a = int(r, 1, 6), x = int(r, 1, 9), b = int(r, -9, 9);
      return n(L(`f(x) = ${a}x² ${sg(b)}x. При каком x производная равна ${2 * a * x + b}?`, `f(x) = ${a}x² ${sg(b)}x. x-тің қай мәнінде туынды ${2 * a * x + b}?`, `f(x) = ${a}x² ${sg(b)}x. For which x is f′ = ${2 * a * x + b}?`), x, [`${2 * a}x ${sg(b)} = ${2 * a * x + b}`], [[2 * a * x, 'noDivide']]); } });
  add('integral', {
    word: r => { const k = int(r, 1, 6), t = int(r, 2, 8);
      return n(L(`Скорость v(t) = ${2 * k}t м/с. Путь за первые ${t} с?`, `Жылдамдық v(t) = ${2 * k}t м/с. Алғашқы ${t} с ішіндегі жол?`, `v(t) = ${2 * k}t m/s. Distance in the first ${t} s?`), k * t * t, [`∫ ${2 * k}t dt = ${k}t²`], [[2 * k * t, 'noInteg']]); },
    rev: r => { const b = int(r, 2, 9), k = int(r, 1, 9);
      return n(L(`∫₀^${b} k dx = ${k * b}. Найди k`, `∫₀^${b} k dx = ${k * b}. k-ны тап`, `∫₀^${b} k dx = ${k * b}. Find k`), k, [`k · ${b} = ${k * b}`], [[k * b, 'noDivide']]); } });
  add('volume', {
    word: r => { const a = int(r, 2, 9), b = int(r, 2, 9), h = int(r, 2, 9);
      return n(L(`Аквариум ${a} × ${b} × ${h} дм. Сколько литров воды войдёт? (1 дм³ = 1 л)`, `Аквариум ${a} × ${b} × ${h} дм. Неше литр су сыяды? (1 дм³ = 1 л)`, `A tank is ${a} × ${b} × ${h} dm. How many litres? (1 dm³ = 1 L)`), a * b * h, [`V = ${a}·${b}·${h}`], [[2 * (a * b + b * h + a * h), 'areaPerim']]); },
    rev: r => { const S = int(r, 4, 30), h = int(r, 2, 12);
      return n(L(`Объём призмы ${S * h}, площадь основания ${S}. Высота?`, `Призма көлемі ${S * h}, табан ауданы ${S}. Биіктігі?`, `A prism has volume ${S * h} and base area ${S}. Height?`), h, [`${S * h} : ${S}`], [[S * h * S, 'formula']]); },
    graph: r => { const a = int(r, 2, 9), b = int(r, 2, 6), h = int(r, 2, 9);
      return n(L('Найди объём параллелепипеда', 'Параллелепипед көлемін тап', 'Find the volume of the box'), a * b * h, [`${a}·${b}·${h}`], [[a + b + h, 'formula']], { t: 'box', a, b, c: h }); } });
  add('trigid', {
    word: r => { const k = int(r, 2, 20);
      return n(L(`Упрости и вычисли: ${k}sin²17° + ${k}cos²17°`, `Ықшамдап есепте: ${k}sin²17° + ${k}cos²17°`, `Simplify: ${k}sin²17° + ${k}cos²17°`), k, [`sin²a + cos²a = 1`], [[2 * k]]); },
    rev: r => { const [s, co, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17]]);
      return n(L(`cos a = ${co}/${h}, a острый. tg a = ?`, `cos a = ${co}/${h}, a сүйір. tg a = ?`, `cos a = ${co}/${h}, a acute. tan a = ?`), frac(s, co), [`sin a = ${s}/${h}`, `tg a = sin a / cos a`], [[frac(co, s), 'flip']]); } });
  add('trigeq', {
    word: r => { const k = int(r, 1, 4);
      return n(L(`Сколько корней имеет sin x = 0 на отрезке [0°; ${k * 360}°]?`, `[0°; ${k * 360}°] кесіндісінде sin x = 0 теңдеуінің неше түбірі бар?`, `How many roots does sin x = 0 have on [0°; ${k * 360}°]?`), 2 * k + 1, [`x = 0°, 180°, ..., ${k * 360}°`], [[2 * k, 'ends'], [k, 'period']]); },
    rev: r => { const [f, root] = pick(r, [['sin', 30], ['cos', 60]]);
      return n(L(`${f} x = 1/2. Второй положительный корень (в градусах)?`, `${f} x = 1/2. Екінші оң түбірі (градуспен)?`, `${f} x = 1/2. Second positive root (degrees)?`), f === 'sin' ? 150 : 300, [f === 'sin' ? `180° − ${root}°` : `360° − ${root}°`], [[root + 360, 'period']]); } });
  add('irrat', {
    word: r => { const s = int(r, 2, 12), k = int(r, 1, 3) * 5;
      return n(L(`Время падения t = √(h/5) с. С какой высоты h (м) тело падает ${s} с?`, `Құлау уақыты t = √(h/5) с. ${s} с құлау үшін h биіктігі (м)?`, `Fall time is t = √(h/5) s. From what height h (m) does it take ${s} s?`), 5 * s * s, [`h/5 = ${s * s}`], [[5 * s, 'noSquare']]); },
    rev: r => { const x = int(r, 1, 30), k = int(r, 2, 9);
      return n(L(`√x + ${k} = ${k + x}. Найди x`, `√x + ${k} = ${k + x}. x-ті тап`, `√x + ${k} = ${k + x}. Find x`), x * x, [`√x = ${x}`], [[x, 'noSquare']]); } });
  add('logeq', {
    word: r => { const k = int(r, 2, 6);
      return n(L(`Уровень L = log_2(N). Сколько объектов N при уровне ${k}?`, `Деңгей L = log_2(N). ${k} деңгейде N нешеге тең?`, `Level L = log_2(N). What is N at level ${k}?`), 2 ** k, [`N = 2^${k}`], [[2 * k, 'powMul']]); },
    rev: r => { const x = int(r, 2, 12), k = int(r, 1, 9);
      return n(L(`log_2(x + ${k}) = log_2(${x + k}). Найди x`, `log_2(x + ${k}) = log_2(${x + k}). x-ті тап`, `log_2(x + ${k}) = log_2(${x + k}). Find x`), x, [`x + ${k} = ${x + k}`], [[x + 2 * k, 'transfer']]); } });
  add('expineq', {
    word: r => { const k = int(r, 3, 9);
      return n(L(`Сегодня число равно 1 и удваивается каждый день. Через сколько дней впервые станет больше ${2 ** k}?`, `Бүгін сан 1-ге тең, ол күн сайын екі еселенеді. Неше күннен кейін алғаш ${2 ** k}-ден асады?`, `Today the number is 1 and it doubles every day. After how many days does it first exceed ${2 ** k}?`), k + 1, [`2^n > 2^${k}`], [[k, 'ends']]); },
    rev: r => { const k = int(r, 2, 4), a = pick(r, [2, 3]);
      return n(L(`Наименьшее целое решение ${a}^x ≥ ${a ** k}`, `${a}^x ≥ ${a ** k} теңсіздігінің ең кіші бүтін шешімі`, `Smallest integer solution of ${a}^x ≥ ${a ** k}`), k, [`x ≥ ${k}`], [[k + 1, 'ends']]); } });
  add('extremum', {
    word: r => { const half = int(r, 4, 30);
      return n(L(`Забор ${4 * half} м огораживает прямоугольник. Наибольшая возможная площадь?`, `${4 * half} м қоршаумен тіктөртбұрыш қоршалады. Ең үлкен аудан?`, `${4 * half} m of fence encloses a rectangle. Largest area?`), half * half, [`S(x) = x(${2 * half} − x)`, `S′ = 0, x = ${half}`], [[2 * half, 'read']]); },
    rev: r => { const h = int(r, 1, 6);
      return n(L(`f(x) = x³ − ${3 * h * h}x. Точка минимума x = ?`, `f(x) = x³ − ${3 * h * h}x. Минимум нүктесі x = ?`, `f(x) = x³ − ${3 * h * h}x. Minimum point x = ?`), h, [`f′ = 3x² − ${3 * h * h}`, `x = ±${h}`], [[-h, 'sign']]); } });
  add('stereo', {
    word: r => { const a = int(r, 2, 9);
      return n(L(`Коробка-куб с ребром ${a} см. Сколько см² картона нужно?`, `Қыры ${a} см куб қорап. Неше см² картон керек?`, `A cube box has edge ${a} cm. Cardboard needed (cm²)?`), 6 * a * a, [`6 · ${a}²`], [[a ** 3, 'areaPerim']]); },
    rev: r => { const a = int(r, 2, 9);
      return n(L(`Объём куба ${a ** 3}. Площадь его поверхности?`, `Куб көлемі ${a ** 3}. Бетінің ауданы?`, `A cube's volume is ${a ** 3}. Its surface area?`), 6 * a * a, [`a = ${a}`, `6a²`], [[a * a, 'formula']]); },
    graph: r => { const [a, b, h, d] = pick(r, [[2, 1, 2, 3], [6, 2, 3, 7], [4, 1, 8, 9]]);
      return n(L('Найди диагональ параллелепипеда', 'Параллелепипед диагоналін тап', 'Find the space diagonal'), d, [`√(${a}² + ${b}² + ${h}²)`], [[a + b + h, 'pythSum']], { t: 'box', a, b, c: h }); } });
  add('vectors', {
    word: r => { const [a, b, h] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13]]);
      return n(L(`Прошли ${a} км на восток и ${b} км на север. Расстояние от старта (км)?`, `Шығысқа ${a} км, солтүстікке ${b} км жүрді. Бастапқы нүктеден қашықтық (км)?`, `Walk ${a} km east and ${b} km north. Distance from start (km)?`), h, [`|v| = √(${a}² + ${b}²)`], [[a + b, 'pythSum']]); },
    rev: r => { const x = nz(r, -6, 6), y = nz(r, -6, 6), k = nz(r, -6, 6);
      return n(L(`a(${x}; ${y}) и b(${y}; k) перпендикулярны. Найди k`, `a(${x}; ${y}) және b(${y}; k) перпендикуляр. k-ны тап`, `a(${x}; ${y}) and b(${y}; k) are perpendicular. Find k`), -x, [`(${x})·(${y}) + (${y})·k = 0`], [[x, 'sign']]); },
    graph: r => { const x = int(r, 1, 4), y = int(r, 1, 4);
      return n(L('Найди сумму координат вектора на рисунке', 'Суреттегі вектор координаталарының қосындысын тап', 'Add the coordinates of the drawn vector'), x + y, [`(${x}; ${y})`], [[x * y]], { t: 'points', p: [[0, 0], [x, y]], arrow: true }); } });
  add('limit', {
    word: r => { const a = int(r, 2, 9), b = int(r, 1, 9);
      return n(L(`Средняя цена единицы: (${a}x + ${b * 100}) / x. К чему она стремится при x → ∞?`, `Бірліктің орташа бағасы: (${a}x + ${b * 100}) / x. x → ∞ болғанда неге ұмтылады?`, `Average unit cost is (${a}x + ${b * 100}) / x. What does it approach as x → ∞?`), a, [`${a} + ${b * 100}/x → ${a}`], [[a + b * 100]]); },
    rev: r => { const a = int(r, 2, 9), b = int(r, 2, 9);
      return n(L(`lim(x→∞) (${a * b}x + 1) / (${b}x − 3) = ?`, `lim(x→∞) (${a * b}x + 1) / (${b}x − 3) = ?`, `lim(x→∞) (${a * b}x + 1) / (${b}x − 3) = ?`), a, [`${a * b} / ${b}`], [[0, 'zeroZero']]); } });
  add('chain', {
    word: r => { const k = int(r, 2, 6), t = int(r, 1, 4);
      return n(L(`Радиус пятна r = ${k}t, площадь S = πr². S′(${t}) = mπ. Найди m`, `Дақ радиусы r = ${k}t, ауданы S = πr². S′(${t}) = mπ. m-ді тап`, `A spot has r = ${k}t and S = πr². S′(${t}) = mπ. Find m`), 2 * k * k * t, [`S′ = 2πr · r′`], [[2 * k * t, 'chainInner']]); },
    rev: r => { const k = int(r, 2, 9);
      return n(L(`(sin ${k}x)′ при x = 0 равно?`, `(sin ${k}x)′ x = 0 болғанда?`, `(sin ${k}x)′ at x = 0?`), k, [`${k} · cos ${k}x`], [[1, 'chainInner']]); } });
  add('det', {
    word: r => { const a = int(r, 2, 6), d = int(r, 2, 6), b = int(r, 0, 3), cc = int(r, 0, 1);
      return n(L(`Матрица [${a} ${b}; ${cc} ${d}] преобразует квадрат площади 1. Новая площадь?`, `[${a} ${b}; ${cc} ${d}] матрицасы ауданы 1 квадратты түрлендіреді. Жаңа аудан?`, `[${a} ${b}; ${cc} ${d}] maps a unit square. New area?`), Math.abs(a * d - b * cc), [`|ad − bc|`], [[a * d + b * cc, 'sign']]); },
    rev: r => { const a = int(r, 2, 9), d = int(r, 2, 9), b = int(r, 1, 9);
      return n(L(`det [${a} ${b}; k ${d}] = 0. Найди k`, `det [${a} ${b}; k ${d}] = 0. k-ны тап`, `det [${a} ${b}; k ${d}] = 0. Find k`), frac(a * d, b), [`${a}·${d} − ${b}k = 0`], [[frac(-a * d, b), 'sign']]); } });
  add('comb', {
    word: r => { const a = int(r, 2, 8), b = int(r, 2, 8), cc = int(r, 2, 5);
      return n(L(`Футболок: ${a}, брюк: ${b}, пар обуви: ${cc}. Сколько разных комплектов?`, `${a} футболка, ${b} шалбар, ${cc} жұп аяқ киім. Неше түрлі жиынтық?`, `${a} shirts, ${b} trousers, ${cc} pairs of shoes. How many outfits?`), a * b * cc, [`${a}·${b}·${cc}`], [[a + b + cc, 'formula']]); },
    rev: r => { const m = int(r, 3, 6); let f = 1; for (let i = 2; i <= m; i++) f *= i;
      return n(L(`Сколькими способами можно поставить ${pl(m, 'книгу', 'книги', 'книг')} в ряд?`, `${m} кітапты қатарға неше тәсілмен қоюға болады?`, `In how many orders can ${m} books stand in a row?`), f, [`${m}!`], [[m * m, 'formula']]); } });
  add('expect', {
    word: r => { const price = int(r, 2, 9) * 100, prize = price * int(r, 3, 8), total = 100, wins = int(r, 1, 5);
      return n(L(`${total} билетов по ${price} ₸, выигрышных ${wins} по ${prize} ₸. Средняя потеря на билет (₸)?`, `${price} ₸-ден ${total} билет, ${wins} ұтысты билет ${prize} ₸-ден. Бір билеттен орташа шығын (₸)?`, `${total} tickets at ${price} ₸, ${wins} winners of ${prize} ₸. Average loss per ticket (₸)?`), price - wins * prize / total, [`E = ${wins}/100 · ${prize} = ${wins * prize / total}`, `${price} − E`], [[wins * prize / total, 'read']]); },
    rev: r => { const win = int(r, 2, 20) * 100, p = pick(r, [20, 25, 50]);
      return n(L(`Выигрыш ${win} с вероятностью ${p}%, иначе 0. Какой взнос делает игру честной?`, `${p}% ықтималдықпен ${win} ұтыс, әйтпесе 0. Ойын әділ болуы үшін жарна қанша?`, `Win ${win} with probability ${p}%, else 0. Fair entry fee?`), win * p / 100, [`${win} · ${p / 100}`], [[win / 2, 'noWeights']]); } });
  add('series', {
    word: r => { const h = int(r, 2, 20);
      return n(L(`Мяч падает с ${h} м и каждый раз отскакивает на половину высоты. Весь путь (м)?`, `Доп ${h} м биіктіктен түсіп, әр жолы жарты биіктікке секіреді. Барлық жол (м)?`, `A ball drops ${h} m and bounces to half each time. Total distance (m)?`), 3 * h, [`${h} + 2·(${h}/2 + ${h}/4 + ...)`], [[2 * h, 'read']]); },
    rev: r => { const S = int(r, 2, 30);
      return n(L(`q = 1/2, сумма ряда ${2 * S}. Найди b₁`, `q = 1/2, қатар қосындысы ${2 * S}. b₁-ді тап`, `q = 1/2 and the sum is ${2 * S}. Find b₁`), S, [`b₁ / (1 − 1/2) = ${2 * S}`], [[4 * S, 'flip']]); } });
  add('diffeq', {
    word: r => { const k = int(r, 2, 6), s = int(r, 1, 9) * 100;
      return n(L(`N′ = kN, N(0) = ${s}, N(1) = ${s * k}. Найди N(2)`, `N′ = kN, N(0) = ${s}, N(1) = ${s * k}. N(2)-ні тап`, `N′ = kN, N(0) = ${s}, N(1) = ${s * k}. Find N(2)`), s * k * k, [`N(t) = ${s}·${k}^t`], [[s * (2 * k - 1), 'formula']]); },
    rev: r => { const k = int(r, 2, 9), C = int(r, 2, 9);
      return n(L(`y = ${C}e^(${k}x) решает y′ = my. Найди m`, `y = ${C}e^(${k}x) функциясы y′ = my шешімі. m-ді тап`, `y = ${C}e^(${k}x) solves y′ = my. Find m`), k, [`y′ = ${k}y`], [[C * k, 'read']]); } });
  add('bayes', {
    word: r => { const a = int(r, 2, 8) * 10, b = 100 - a, x = pick(r, [1, 2, 3]), y = pick(r, [4, 5]);
      return n(L(`Завод А даёт ${a}% деталей (брак ${x}%), Б ${b}% (брак ${y}%). Деталь бракованная. P(она с А)?`, `А зауыты бөлшектің ${a}%-ын (ақау ${x}%), Б ${b}%-ын (ақау ${y}%) береді. Бөлшек ақаулы. Оның А-дан болу ықтималдығы?`, `Plant A makes ${a}% of parts (${x}% faulty), B ${b}% (${y}% faulty). A part is faulty. P(from A)?`), frac(a * x, a * x + b * y), [`${a}·${x} / (${a}·${x} + ${b}·${y})`], [[frac(a, 100), 'baseRate']]); },
    rev: r => { const total = int(r, 2, 9) * 100, ill = total / 10, tp = ill * 9 / 10, fp = (total - ill) / 10;
      return n(L(`Из ${total} человек больны ${ill}; тест положителен у больных: ${tp}, у здоровых: ${fp}. Всего плюсов?`, `${total} адамның ${ill}-і ауру; тест ${tp} ауруда және ${fp} сауда оң. Барлық оң нәтиже?`, `Of ${total} people ${ill} are ill; the test is positive for ${tp} ill and ${fp} healthy. Total positives?`), tp + fp, [`${tp} + ${fp}`], [[tp]]); } });
  add('complex', {
    word: r => { const a = int(r, 1, 9), b = int(r, 1, 9), d = int(r, 1, 9), e = int(r, 1, 9);
      return n(L(`Действительная часть (${a} + ${b}i)(${d} + ${e}i)?`, `(${a} + ${b}i)(${d} + ${e}i) нақты бөлігі?`, `Real part of (${a} + ${b}i)(${d} + ${e}i)?`), a * d - b * e, [`${a}·${d} − ${b}·${e}`], [[a * d + b * e, 'sign']]); },
    rev: r => { const a = int(r, 1, 12), b = int(r, 1, 12);
      return n(L(`(${a} + ${b}i)(${a} − ${b}i) = ?`, `(${a} + ${b}i)(${a} − ${b}i) = ?`, `(${a} + ${b}i)(${a} − ${b}i) = ?`), a * a + b * b, [`${a}² + ${b}²`], [[a * a - b * b, 'sign']]); } });

  /* ---------- topics from the UNT maths literacy and profile specifications ---------- */
  Object.assign(G, {
    pattern: r => { const a = int(r, 1, 20), d = int(r, 2, 9), q = [0, 1, 2, 3].map(i => a + i * d);
      return n(L(`Продолжи: ${q.join(', ')}, ...`, `Жалғастыр: ${q.join(', ')}, ...`, `Continue: ${q.join(', ')}, ...`), a + 4 * d, [`+ ${d}`], [[a + 5 * d, 'offByOne']]); },
    charts: r => { const v = Array.from({ length: 4 }, () => int(r, 2, 12) * 5), sum = v.reduce((s, x) => s + x, 0);
      return n(L('Сколько всего продано за 4 дня? (см. диаграмму)', '4 күнде барлығы қанша сатылды? (диаграмма)', 'Total sold over 4 days? (see chart)'), sum, [v.join(' + ')], [[Math.max(...v)]], { t: 'bars', v }); },
    median: r => { const m = int(r, 10, 40), a = m - int(r, 4, 8), b = m - int(r, 1, 3), d = m + int(r, 1, 3), e = m + int(r, 4, 12), set = [d, a, m, e, b].join(', ');
      return n(L(`Медиана ряда: ${set}`, `Қатардың медианасы: ${set}`, `Median of: ${set}`), m, [[a, b, m, d, e].join(', ')], [[Math.round((a + b + m + d + e) / 5) === m ? e - a : Math.round((a + b + m + d + e) / 5)]]); },
    logic: r => { const both = int(r, 2, 10), a = int(r, 3, 15), b = int(r, 3, 15);
      return n(L(`${a + both} человек любят чай, ${b + both} кофе, ${both} и то и другое. Сколько любят хоть что-то?`, `${a + both} адам шай, ${b + both} кофе ұнатады, ${both}-і екеуін де. Кемінде біреуін ұнататыны неше?`, `${a + both} like tea, ${b + both} coffee, ${both} like both. How many like at least one?`), a + b + both, [`${a + both} + ${b + both} − ${both}`], [[a + b + 2 * both, 'twice']]); },
    surface: r => { const a = int(r, 2, 9), b = int(r, 2, 9), h = int(r, 2, 9);
      return n(L(`Площадь поверхности параллелепипеда ${a} × ${b} × ${h}?`, `${a} × ${b} × ${h} параллелепипед бетінің ауданы?`, `Surface area of a ${a} × ${b} × ${h} box?`), 2 * (a * b + b * h + a * h), [`2·(${a}·${b} + ${b}·${h} + ${a}·${h})`], [[a * b * h, 'areaPerim']], { t: 'box', a, b, c: h }); },
    transform: r => { const x = nz(r, -9, 9), y = nz(r, -9, 9), dx = nz(r, -9, 9), dy = nz(r, -9, 9);
      return n(L(`Точку (${x}; ${y}) перенесли на вектор (${dx}; ${dy}). Новая координата x?`, `(${x}; ${y}) нүктесі (${dx}; ${dy}) векторына көшірілді. Жаңа x координатасы?`, `Point (${x}; ${y}) is translated by (${dx}; ${dy}). New x?`), x + dx, [`${x} + (${dx})`], [[x - dx, 'sign']]); },
    trigineq: r => { const [q, a, others] = pick(r, [['sin x > 1/2', '(30°; 150°)', ['(150°; 390°)', '(60°; 120°)', '(0°; 30°)']], ['cos x > 1/2', '(−60°; 60°)', ['(60°; 300°)', '(−30°; 30°)', '(0°; 60°)']], ['sin x < 0', '(180°; 360°)', ['(0°; 180°)', '(90°; 270°)', '(270°; 450°)']], ['cos x < 0', '(90°; 270°)', ['(−90°; 90°)', '(0°; 180°)', '(180°; 360°)']]]);
      return c(L(`Реши на одном периоде: ${q}`, `Бір периодта шеш: ${q}`, `Solve on one period: ${q}`), a, others, [a]); },
    irratineq: r => { const k = int(r, 1, 8), b = int(r, 2, 6), hi = b * b + k;
      return c(L(`Реши: √(x − ${k}) < ${b}`, `Шеш: √(x − ${k}) < ${b}`, `Solve: √(x − ${k}) < ${b}`), `[${k}; ${hi})`, [`(−∞; ${hi})`, `[${k}; ${b + k})`, `(${hi}; +∞)`], [`x − ${k} ≥ 0`, `x − ${k} < ${b * b}`]); } });
  add('pattern', {
    word: r => { const k = int(r, 4, 15);
      return n(L(`Из спичек складывают квадраты в ряд: 1 квадрат 4 спички, каждый следующий ещё 3. Сколько спичек на ${pl(k, 'квадрат', 'квадрата', 'квадратов')}?`, `Сіріңкеден қатар квадраттар жасалады: біріншісіне 4, әр келесісіне тағы 3. ${k} квадратқа неше сіріңке?`, `Squares in a row from matches: 4 for the first, 3 more for each next. Matches for ${k} squares?`), 3 * k + 1, [`4 + 3·${k - 1}`], [[4 * k, 'formula']]); },
    rev: r => { const q = pick(r, [2, 3]), a = int(r, 1, 6);
      return n(L(`Продолжи: ${[0, 1, 2, 3].map(i => a * q ** i).join(', ')}, ...`, `Жалғастыр: ${[0, 1, 2, 3].map(i => a * q ** i).join(', ')}, ...`, `Continue: ${[0, 1, 2, 3].map(i => a * q ** i).join(', ')}, ...`), a * q ** 4, [`· ${q}`], [[a * q ** 3 + (a * q ** 3 - a * q ** 2), 'formula']]); } });
  add('charts', {
    word: r => { const total = int(r, 2, 20) * 100, p = pick(r, [10, 20, 25, 40]);
      return n(L(`На круговой диаграмме доля еды ${p}%. Бюджет ${total * 10} ₸. Сколько уходит на еду?`, `Дөңгелек диаграммада тамақ үлесі ${p}%. Бюджет ${total * 10} ₸. Тамаққа қанша кетеді?`, `Food is ${p}% on a pie chart of a ${total * 10} ₸ budget. Money for food?`), total * p / 10, [`${total * 10} · ${p}/100`], [[total * 10 - p, 'pctAsNum']]); },
    graph: r => { const v = Array.from({ length: 4 }, () => int(r, 2, 12) * 5); if (Math.max(...v) === Math.min(...v)) v[0] += 5;
      return n(L('На сколько лучший день превзошёл худший?', 'Ең жақсы күн ең нашар күннен қанша артық?', 'How much does the best day beat the worst?'), Math.max(...v) - Math.min(...v), [`${Math.max(...v)} − ${Math.min(...v)}`], [[Math.max(...v)]], { t: 'bars', v }); } });
  add('median', {
    word: r => { const m = int(r, 10, 40), a = m - int(r, 2, 9), d = m + int(r, 2, 15);
      return n(L(`Возраст в команде: ${m}, ${a}, ${d}, ${m}, ${a - 1}. Мода?`, `Командадағы жастар: ${m}, ${a}, ${d}, ${m}, ${a - 1}. Мода?`, `Team ages: ${m}, ${a}, ${d}, ${m}, ${a - 1}. Mode?`), m, [`${m} × 2`], [[d]]); },
    rev: r => { const lo = int(r, 3, 20), range = int(r, 5, 30);
      return n(L(`Наименьшее число ряда ${lo}, размах ${range}. Наибольшее?`, `Қатардың ең кіші саны ${lo}, ауқымы ${range}. Ең үлкені?`, `Smallest value ${lo}, range ${range}. Largest value?`), lo + range, [`${lo} + ${range}`], [[range - lo, 'sign']]); } });
  add('logic', {
    word: r => { const total = int(r, 25, 35), a = int(r, 8, 14), b = int(r, 8, 14), both = int(r, 2, 6);
      return n(L(`В классе ${total}. В футбол играют ${a}, в шахматы ${b}, в оба ${both}. Сколько не играют ни во что?`, `Сыныпта ${total}. Футбол ${a}, шахмат ${b}, екеуін де ${both}. Ештеңе ойнамайтыны неше?`, `Class of ${total}: ${a} play football, ${b} chess, ${both} both. How many play neither?`), total - (a + b - both), [`${a} + ${b} − ${both} = ${a + b - both}`, `${total} − ${a + b - both}`], [[total - a - b, 'twice']]); },
    rev: r => { const k = int(r, 3, 20);
      return n(L(`В мешке красных шаров: ${k}, синих: ${k + 2}. Сколько шаров взять вслепую, чтобы точно были два разных цвета?`, `Қапта ${k} қызыл, ${k + 2} көк шар. Екі түрлі түс болуы үшін қараусыз неше шар алу керек?`, `${k} red and ${k + 2} blue balls. How many to draw to be sure of two colours?`), k + 3, [`${k + 2} + 1`], [[2, 'read'], [k + 1]]); } });
  add('surface', {
    word: r => { const a = int(r, 3, 8), b = int(r, 3, 8), h = 3;
      return n(L(`Красят стены и потолок комнаты ${a} × ${b}, высота ${h} м (без окон). Сколько м²?`, `${a} × ${b}, биіктігі ${h} м бөлменің қабырғасы мен төбесі боялады (терезесіз). Неше м²?`, `Paint walls and ceiling of a ${a} × ${b} room, ${h} m high. Area (m²)?`), 2 * (a + b) * h + a * b, [`2·(${a} + ${b})·${h} + ${a}·${b}`], [[2 * (a * b + a * h + b * h)]]); },
    rev: r => { const a = int(r, 2, 12);
      return n(L(`Поверхность куба ${6 * a * a}. Ребро?`, `Куб бетінің ауданы ${6 * a * a}. Қыры?`, `A cube's surface is ${6 * a * a}. Edge?`), a, [`a² = ${a * a}`], [[a * a, 'halfRoot']]); } });
  add('transform', {
    word: r => { const x = nz(r, -9, 9), y = nz(r, -9, 9);
      return n(L(`Точку (${x}; ${y}) отразили относительно оси Ox. Новая y?`, `(${x}; ${y}) нүктесі Ox осіне қатысты шағылды. Жаңа y?`, `Reflect (${x}; ${y}) in the x-axis. New y?`), -y, [`(x; y) → (x; −y)`], [[y, 'sign']]); },
    rev: r => { const x = nz(r, -9, 9), dx = nz(r, -9, 9);
      return n(L(`После сдвига на ${dx} по x точка имеет x = ${x + dx}. Исходная x?`, `x бойынша ${dx} жылжытқаннан кейін x = ${x + dx}. Бастапқы x?`, `After shifting by ${dx}, x = ${x + dx}. Original x?`), x, [`${x + dx} − (${dx})`], [[x + 2 * dx, 'transfer']]); } });
  add('trigineq', {
    word: r => { const k = pick(r, [[30, 150], [45, 135], [60, 120]]), v = k[0] === 30 ? '1/2' : k[0] === 45 ? '√2/2' : '√3/2';
      return n(L(`Длина (в градусах) промежутка на [0°; 360°], где sin x ≥ ${v}?`, `[0°; 360°] аралығында sin x ≥ ${v} болатын бөліктің ұзындығы (градус)?`, `Length in degrees of the part of [0°; 360°] where sin x ≥ ${v}?`), k[1] - k[0], [`[${k[0]}°; ${k[1]}°]`], [[k[1]]]); } });
  add('irratineq', {
    word: r => { const k = int(r, 1, 8), b = int(r, 2, 6);
      return n(L(`Сколько целых решений у √(x − ${k}) < ${b}?`, `√(x − ${k}) < ${b} теңсіздігінің неше бүтін шешімі бар?`, `How many integer solutions does √(x − ${k}) < ${b} have?`), b * b, [`${k} ≤ x < ${k + b * b}`], [[b * b + k, 'read'], [b, 'noSquare']]); } });

  add('trigineq', {
    rev: r => { const [v, lo] = pick(r, [['1/2', 60], ['√2/2', 45], ['√3/2', 30]]);
      return n(L(`Длина (в градусах) части [0°; 360°], где cos x ≤ ${v}?`, `[0°; 360°] ішінде cos x ≤ ${v} болатын бөліктің ұзындығы (градус)?`, `Length in degrees of the part of [0°; 360°] where cos x ≤ ${v}?`), 360 - 2 * lo, [`[${lo}°; ${360 - lo}°]`], [[2 * lo, 'read']]); } });
  add('irratineq', {
    rev: r => { const k = int(r, 1, 9), b = int(r, 2, 7);
      return n(L(`Наименьшее целое решение √(x − ${k}) ≥ ${b}`, `√(x − ${k}) ≥ ${b} теңсіздігінің ең кіші бүтін шешімі`, `Smallest integer solution of √(x − ${k}) ≥ ${b}`), k + b * b, [`x − ${k} ≥ ${b * b}`], [[k + b, 'noSquare']]); } });

  /* check: show a ready answer, sometimes the typical mistake, and ask whether it is right */
  function check(id, r) {
    const base = G[id](r);
    if (base.type !== 'num') return null;
    const bad = base.wrong.map(w => w[0]).filter(v => v !== base.a && !(Number.isFinite(+v) && +v === +base.a));
    const right = !bad.length || r() < .5, shown = right ? base.a : bad[0];
    return { type: 'choice', q: base.q.map(h => `${h} → ${shown}`), a: right ? 'yes' : 'no', options: ['yes', 'no'], wrong: [[right ? 'no' : 'yes', right ? 'read' : base.wrong[0][1]]], steps: [...base.steps, `= ${base.a}`], fig: base.fig };
  }
  const SEQUENCE = ['calc', 'calc', 'word', 'rev', 'calc', 'graph', 'word', 'check'];
  const kinds = id => ['calc', ...['word', 'rev', 'graph'].filter(k => V[id]?.[k]), ...(G[id](() => 0.5).type === 'num' ? ['check'] : [])];
  /* the n-th task of a topic: types follow one another so the learner cannot just repeat one trick */
  function task(id, r, n = 0) {
    const have = kinds(id);
    let kind = SEQUENCE[n % SEQUENCE.length];
    if (!have.includes(kind)) kind = have[n % have.length];
    const made = kind === 'calc' ? G[id](r) : kind === 'check' ? check(id, r) : V[id][kind](r);
    return made ? { ...made, kind } : { ...G[id](r), kind: 'calc' };
  }

  Object.assign(Gen, { V, task, kinds, check });
  if (typeof module !== 'undefined') module.exports = Gen;
})(this);
