/* Five UNT topics named as missing in TZ.md: absolute value, discriminant and D < 0, extraneous roots,
   antiderivative and area, problems with a parameter. Same pattern as topics4.js. Load right after topics4.js.
   Kazakh lines are unchecked by a native speaker. */
(function (root) {
  const node = typeof module !== 'undefined';
  const Gen = root.Gen || require('./variants.js'), { TOPICS } = root.Curriculum || require('./map.js'), Content = root.Content || require('./content.js');
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const nz = (r, a, b) => int(r, a, b) || 1;
  const pick = (r, l) => l[int(r, 0, l.length - 1)];
  const L = (ru, kk, en) => [ru, kk, en];
  const n = (q, a, steps, wrong = []) => ({ type: 'num', q, a: String(a), steps, wrong: wrong.filter(([v]) => String(v) !== String(a)).map(([v, k]) => [String(v), k]) });
  const c = (q, a, others, steps = []) => ({ type: 'choice', q, a, wrong: others.filter(v => v !== a).map(v => [v, 'other']), steps });
  const par = v => (v < 0 ? `(${v})` : String(v));
  const sg = v => (v < 0 ? `− ${-v}` : `+ ${v}`);
  const shift = (v, x = 'x') => (v ? `${x} ${sg(v)}` : x);          // x + v without "+ 0"
  const add = (id, g, s, core, need, name, rule, simple, method, use, gen, variants) => {
    if (!TOPICS.some(t => t.id === id)) TOPICS.push({ id, g, s, core, need: need.split(' '), name, rule, simple });
    Content[id] = [...method, ...use]; Gen.G[id] = gen; Gen.V[id] = variants;
  };
  const Q = (ru, kk, en) => L(ru, kk, en);

  /* ---- absolute value ---- */
  add('absval', 8, 'alg', 1, 'linear signed',
    L('Уравнения с модулем', 'Модулі бар теңдеулер', 'Absolute value equations'),
    L('|a| = a при a ≥ 0 и −a при a < 0. |x − a| = c при c > 0 даёт два корня: a + c и a − c; при c < 0 корней нет.', 'a ≥ 0 болса |a| = a, a < 0 болса |a| = −a. c > 0 болса |x − a| = c екі түбір береді: a + c және a − c; c < 0 болса түбір жоқ.', '|a| = a for a ≥ 0 and −a for a < 0. |x − a| = c with c > 0 has two roots, a + c and a − c; with c < 0 there are none.'),
    L('Модуль — расстояние до нуля на числовой прямой.', 'Модуль — сан түзуіндегі нөлге дейінгі қашықтық.', 'Absolute value is the distance to zero on the number line.'),
    L('1) оставь модуль один 2) разбери два случая: + и − 3) проверь каждый корень', '1) модульді жалғыз қалдыр 2) екі жағдайды қара: + және − 3) әр түбірді тексер', '1) isolate the modulus 2) take two cases, + and − 3) check each root'),
    L('Допуски и отклонения', 'Рұқсат етілген ауытқулар', 'Tolerances and deviations'),
    r => { const f = int(r, 0, 2), a = nz(r, -9, 9), k = int(r, 1, 9), e = `|${shift(-a)}| = ${f === 2 ? -k : k}`;
      if (f === 0) return n(Q(`Реши ${e}. Найди сумму корней`, `${e} теңдеуін шеш. Түбірлердің қосындысын тап`, `Solve ${e}. Find the sum of the roots`), 2 * a,
        [`x ${sg(-a)} = ${k}  или  x ${sg(-a)} = −${k}`, `x = ${a + k}; ${a - k}`], [[a + k, 'oneRoot'], [k, 'sign']]);
      if (f === 1) return n(Q(`Реши ${e}. Найди меньший корень`, `${e} теңдеуін шеш. Кіші түбірін тап`, `Solve ${e}. Find the smaller root`), a - k,
        [`x = ${a} ± ${k}`], [[a + k, 'oneRoot'], [-a - k, 'sign']]);
      return n(Q(`Сколько корней у уравнения ${e}?`, `${e} теңдеуінің неше түбірі бар?`, `How many roots does ${e} have?`), 0, [`|…| ≥ 0, −${k} < 0`], [[2, 'negMod']]); },
    { word: r => { const m = pick(r, [20, 50, 100, 250]), d = int(r, 2, 9);
        return n(Q(`Длина детали x мм должна отличаться от ${m} мм меньше чем на ${d} мм: |x − ${m}| < ${d}. Сколько целых значений x подходит?`, `Бөлшек ұзындығы x мм ${m} мм-ден ${d} мм-ден аз ауытқуы керек: |x − ${m}| < ${d}. x-тің неше бүтін мәні сәйкес келеді?`, `A part's length x mm must differ from ${m} mm by less than ${d} mm: |x − ${m}| < ${d}. How many whole values of x fit?`),
          2 * d - 1, [`${m - d} < x < ${m + d}`, `${m + d - 1} − ${m - d + 1} + 1 = ${2 * d - 1}`], [[2 * d + 1, 'ends'], [d, 'oneRoot']]); },
      rev: r => { const a = nz(r, -9, 9), k = int(r, 1, 9), p = a - k, q = a + k;
        return n(Q(`Корни уравнения |x − a| = c равны ${p} и ${q}. Найди a`, `|x − a| = c теңдеуінің түбірлері ${p} және ${q}. a-ны тап`, `The roots of |x − a| = c are ${p} and ${q}. Find a`), a,
          [`a = (${p} + ${par(q)}) : 2`], [[k, 'otherVar'], [p + q, 'noDivide']]); } });

  /* ---- discriminant, D < 0 ---- */
  const quadText = (a, b, k) => `${a === 1 ? '' : a}x²${b ? ` ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x` : ''}${k ? ` ${sg(k)}` : ''} = 0`;
  const roots = D => (D > 0 ? 2 : D === 0 ? 1 : 0);
  add('disc', 8, 'alg', 1, 'quad',
    L('Дискриминант и число корней', 'Дискриминант және түбірлер саны', 'Discriminant and number of roots'),
    L('D = b² − 4ac. D > 0 — два корня, D = 0 — один корень, D < 0 — действительных корней нет.', 'D = b² − 4ac. D > 0 — екі түбір, D = 0 — бір түбір, D < 0 — нақты түбір жоқ.', 'D = b² − 4ac. D > 0: two roots, D = 0: one root, D < 0: no real roots.'),
    L('D показывает, пересекает ли парабола ось x.', 'D парабола x осін қиятынын көрсетеді.', 'D tells whether the parabola crosses the x-axis.'),
    L('1) выпиши a, b, c 2) посчитай D = b² − 4ac 3) по знаку D назови число корней', '1) a, b, c жаз 2) D = b² − 4ac есепте 3) D таңбасы бойынша түбір санын айт', '1) read a, b, c 2) work out D = b² − 4ac 3) the sign of D gives the number of roots'),
    L('Долетит ли мяч до высоты', 'Доп биіктікке жете ме', 'Will a ball reach a height'),
    r => { const a = pick(r, [1, 1, 2, 3]), b = int(r, -8, 8), want = int(r, 0, 2);
      let k = want === 1 && b % 2 === 0 && a === 1 ? (b / 2) ** 2 : nz(r, -9, 9);
      if (want === 0 && b * b - 4 * a * k >= 0) k = Math.floor(b * b / (4 * a)) + int(r, 1, 5);
      const D = b * b - 4 * a * k, eq = quadText(a, b, k);
      if (int(r, 0, 1)) return n(Q(`Найди дискриминант: ${eq}`, `Дискриминантты тап: ${eq}`, `Find the discriminant: ${eq}`), D,
        [`D = ${b < 0 ? `(${b})` : b}² − 4·${a}·${k < 0 ? `(${k})` : k}`], [[b * b + 4 * a * k, 'sign'], [b - 4 * a * k, 'noSquare']]);
      return n(Q(`Сколько действительных корней у уравнения ${eq}?`, `${eq} теңдеуінің неше нақты түбірі бар?`, `How many real roots does ${eq} have?`), roots(D),
        [`D = ${D}`], [[D < 0 ? 2 : 0, 'dNeg'], [D === 0 ? 2 : 1, 'dNeg']]); },
    { word: r => { const v = pick(r, [10, 20, 30]), H = pick(r, [5, 10, 15, 20, 25, 30, 40, 45, 50, 60]), D = v * v - 20 * H;
        return n(Q(`Мяч бросили вверх, его высота h = −5t² + ${v}t (м). Сколько раз мяч окажется на высоте ${H} м?`, `Доп жоғары лақтырылды, биіктігі h = −5t² + ${v}t (м). Доп ${H} м биіктікте неше рет болады?`, `A ball is thrown up, its height is h = −5t² + ${v}t (m). How many times is it at ${H} m?`),
          roots(D), [`5t² − ${v}t + ${H} = 0`, `D = ${v}² − 4·5·${H} = ${D}`], [[D < 0 ? 2 : 0, 'dNeg'], [D === 0 ? 2 : 1, 'dNeg']]); },
      rev: r => { const k = int(r, 1, 7), b = 2 * k * pick(r, [1, -1]);
        return n(Q(`x² ${sg(b)}x + p = 0 не имеет корней при p > ? Найди границу`, `p > ? болғанда x² ${sg(b)}x + p = 0 теңдеуінің түбірі жоқ. Шекараны тап`, `x² ${sg(b)}x + p = 0 has no roots for p > ? Find the bound`), k * k,
          [`D = ${b * b} − 4p < 0`, `p > ${b * b} : 4`], [[b * b, 'noDivide'], [Math.abs(b), 'noSquare']]); } });

  /* ---- extraneous roots ---- */
  // √(x + A) = x − b with root x0 = b + s; squaring adds x1 = b + 1 − s, extraneous since x1 − b < 0
  const rad = r => { const b = int(r, -3, 4), s = int(r, 2, 6), x0 = b + s, A = s * s - x0, x1 = b + 1 - s;
    return { b, s, x0, x1, A, eq: `√(${shift(A)}) = ${shift(-b)}`.replace('√(x)', '√x') }; };
  add('extroot', 10, 'alg', 1, 'irrat rateq',
    L('Посторонние корни', 'Бөгде түбірлер', 'Extraneous roots'),
    L('После возведения в квадрат или умножения на знаменатель могут появиться лишние корни. Проверяй каждый корень: подставь его или сверь с ОДЗ.', 'Квадраттағаннан не бөлімге көбейткеннен кейін бөгде түбір пайда болуы мүмкін. Әр түбірді тексер: орнына қой не анықталу облысымен салыстыр.', 'Squaring or multiplying by a denominator can add false roots. Check every root: substitute it or compare with the domain.'),
    L('Квадрат прячет знак: и 3, и −3 дают 9.', 'Квадрат таңбаны жасырады: 3 те, −3 те 9 береді.', 'A square hides the sign: 3 and −3 both give 9.'),
    L('1) реши как обычно 2) подставь каждый корень в исходное уравнение 3) вычеркни те, что не подходят', '1) әдеттегідей шеш 2) әр түбірді бастапқы теңдеуге қой 3) сәйкес келмегенін сызып таста', '1) solve as usual 2) put each root into the original equation 3) cross out the ones that fail'),
    L('Проверка ответа в физике', 'Физикада жауапты тексеру', 'Checking an answer in physics'),
    r => { const f = int(r, 0, 2);
      if (f === 1) { const k = int(r, 1, 9);
        return n(Q(`Реши: (x² − ${k * k}) / (x − ${k}) = 0`, `Шеш: (x² − ${k * k}) / (x − ${k}) = 0`, `Solve: (x² − ${k * k}) / (x − ${k}) = 0`), -k,
          [`x ≠ ${k}`, `x² = ${k * k}, x = ±${k}`, `x = −${k}`], [[k, 'extra']]); }
      const t = rad(r);
      if (f === 2) return n(Q(`Сколько корней у уравнения ${t.eq}?`, `${t.eq} теңдеуінің неше түбірі бар?`, `How many roots does ${t.eq} have?`), 1,
        [`${shift(t.A)} = (${shift(-t.b)})²`, `x = ${t.x0}; ${t.x1}`, `${t.x1} ${sg(-t.b)} = ${t.x1 - t.b} < 0`], [[2, 'extra']]);
      return n(Q(`Реши: ${t.eq}`, `Шеш: ${t.eq}`, `Solve: ${t.eq}`), t.x0,
        [`${shift(t.A)} = (${shift(-t.b)})²`, `x = ${t.x0}; ${t.x1}`, `${t.x1} ${sg(-t.b)} = ${t.x1 - t.b} < 0`], [[t.x1, 'extra']]); },
    { word: r => { const t = rad(r), [p, q] = int(r, 0, 1) ? [t.x0, t.x1] : [t.x1, t.x0];
        return n(Q(`Ученик решил ${t.eq}, возвёл в квадрат и получил x = ${p} и x = ${q}. Какой из них настоящий корень?`, `Оқушы ${t.eq} теңдеуін квадраттап, x = ${p} және x = ${q} алды. Қайсысы нағыз түбір?`, `A student squared ${t.eq} and got x = ${p} and x = ${q}. Which is the real root?`), t.x0,
          [`√… ≥ 0, ${shift(-t.b)} ≥ 0`, `${t.x1} ${sg(-t.b)} = ${t.x1 - t.b} < 0`], [[t.x1, 'extra']]); },
      rev: r => { const t = rad(r), eq = `√(x + A) = ${shift(-t.b)}`;
        return n(Q(`Корень уравнения ${eq} равен ${t.x0}. Найди A`, `${eq} теңдеуінің түбірі ${t.x0}. A-ны тап`, `The root of ${eq} is ${t.x0}. Find A`), t.A,
          [`√(${t.x0} + A) = ${t.s}`, `${t.x0} + A = ${t.s * t.s}`], [[t.s - t.x0, 'noSquare']]); } });

  /* ---- antiderivative and area ---- */
  const mono = (k, p) => `${k === 1 ? '' : k}x${p === 1 ? '' : '^' + p}`;
  add('antideriv', 11, 'calc', 1, 'integral',
    L('Первообразная и площадь', 'Алғашқы функция және аудан', 'Antiderivative and area'),
    L('∫xⁿdx = xⁿ⁺¹/(n+1) + C. Площадь под графиком f ≥ 0 на [a; b] равна F(b) − F(a).', '∫xⁿdx = xⁿ⁺¹/(n+1) + C. [a; b] кесіндісінде f ≥ 0 графигі астындағы аудан F(b) − F(a).', '∫xⁿdx = xⁿ⁺¹/(n+1) + C. The area under f ≥ 0 on [a; b] is F(b) − F(a).'),
    L('Первообразная — функция, производная которой дана. C — любое число, его находят из условия.', 'Алғашқы функция — туындысы берілген функция. C — кез келген сан, оны шарттан табады.', 'An antiderivative is a function whose derivative is given. C is any number, found from a condition.'),
    L('1) подними степень на 1 2) раздели на новую степень 3) добавь C или подставь границы', '1) дәрежені 1-ге арттыр 2) жаңа дәрежеге бөл 3) C қос не шекараларды қой', '1) raise the power by 1 2) divide by the new power 3) add C or put in the limits'),
    L('Путь по скорости, объём по расходу', 'Жылдамдық бойынша жол, шығын бойынша көлем', 'Distance from speed, volume from flow'),
    r => { if (int(r, 0, 1)) { const p = int(r, 1, 2), k = int(r, 1, 4), m = nz(r, -5, 5), C0 = int(r, -9, 9), x0 = int(r, 1, 3), F = k * x0 ** (p + 1) + m * x0 + C0;
        const f = `${mono((p + 1) * k, p)} ${sg(m)}`;
        return n(Q(`F(x) — первообразная для f(x) = ${f}, F(0) = ${C0}. Найди F(${x0})`, `F(x) — f(x) = ${f} үшін алғашқы функция, F(0) = ${C0}. F(${x0})-ті тап`, `F(x) is an antiderivative of f(x) = ${f}, F(0) = ${C0}. Find F(${x0})`), F,
          [`F(x) = ${mono(k, p + 1)} ${sg(m)}x + C`, `C = ${C0}`], [[F - C0, 'lostTerm'], [(p + 1) * k * x0 ** p + m, 'noInteg']]); }
      const k = int(r, 1, 5);
      if (int(r, 0, 1)) return n(Q(`Найди площадь под графиком y = ${mono(k, 2)} на отрезке [0; 3]`, `[0; 3] кесіндісінде y = ${mono(k, 2)} графигі астындағы ауданды тап`, `Find the area under y = ${mono(k, 2)} on [0; 3]`), 9 * k,
        [`F(x) = ${k}x³/3`, `F(3) − F(0) = ${k}·27/3 = ${9 * k}`], [[27 * k, 'noDivide'], [6 * k, 'noInteg']]);
      const b = 2 * int(r, 1, 4);
      return n(Q(`Найди площадь под графиком y = ${mono(k, 1)} на отрезке [0; ${b}]`, `[0; ${b}] кесіндісінде y = ${mono(k, 1)} графигі астындағы ауданды тап`, `Find the area under y = ${mono(k, 1)} on [0; ${b}]`), k * b * b / 2,
        [`F(x) = ${k}x²/2`, `F(${b}) = ${k * b * b / 2}`], [[k * b * b, 'noDivide'], [k * b, 'noInteg']]); },
    { word: r => { const a = int(r, 1, 4), b = int(r, 1, 9), T = int(r, 2, 6);
        return n(Q(`Скорость тела v(t) = ${mono(2 * a, 1).replace('x', 't')} + ${b} (м/с). Какой путь (м) оно пройдёт за первые ${T} с?`, `Дененің жылдамдығы v(t) = ${mono(2 * a, 1).replace('x', 't')} + ${b} (м/с). Алғашқы ${T} с ішінде қандай жол (м) жүреді?`, `A body moves at v(t) = ${mono(2 * a, 1).replace('x', 't')} + ${b} (m/s). How far (m) does it go in the first ${T} s?`),
          a * T * T + b * T, [`s = ∫₀^${T} v dt = ${a === 1 ? '' : a}t² + ${b}t`, `${a}·${T * T} + ${b}·${T}`], [[2 * a * T + b, 'noInteg']]); },
      rev: r => { const b = int(r, 2, 9);
        return n(Q(`∫₀^b 2x dx = ${b * b}, b > 0. Найди b`, `∫₀^b 2x dx = ${b * b}, b > 0. b-ны тап`, `∫₀^b 2x dx = ${b * b}, b > 0. Find b`), b,
          [`∫₀^b 2x dx = b² − 0² = b²`, `b² = ${b * b}`], [[b * b / 2, 'halfRoot']]); } });

  /* ---- problems with a parameter ---- */
  add('param', 11, 'alg', 1, 'disc linear',
    L('Задачи с параметром', 'Параметрі бар есептер', 'Problems with a parameter'),
    L('Параметр — буква, от которой зависит ответ. Квадратное уравнение имеет один корень при D = 0, корней нет при D < 0. Уравнение kx = q при k = 0 и q ≠ 0 корней не имеет.', 'Параметр — жауап тәуелді болатын әріп. D = 0 болса квадрат теңдеудің бір түбірі бар, D < 0 болса түбірі жоқ. kx = q теңдеуінде k = 0, q ≠ 0 болса түбір жоқ.', 'A parameter is a letter the answer depends on. A quadratic has one root when D = 0 and none when D < 0. kx = q has no root when k = 0 and q ≠ 0.'),
    L('Параметр — ручка настройки: крутишь a, и меняется число корней.', 'Параметр — реттегіш: a-ны бұрасаң, түбірлер саны өзгереді.', 'A parameter is a dial: turn a and the number of roots changes.'),
    L('1) пойми вопрос: сколько корней или какой корень 2) составь условие на D или подставь корень 3) реши для параметра', '1) сұрақты түсін: түбір саны ма, түбірдің өзі ме 2) D бойынша шарт құр не түбірді орнына қой 3) параметр бойынша шеш', '1) read the ask: how many roots or which root 2) set a condition on D or substitute the root 3) solve for the parameter'),
    L('Настройка модели под условие', 'Модельді шартқа баптау', 'Tuning a model to a condition'),
    r => { const f = int(r, 0, 2);
      if (f === 0) { const k = int(r, 2, 9);
        return n(Q(`При каком положительном a уравнение x² − ax + ${k * k} = 0 имеет ровно один корень?`, `a-ның қандай оң мәнінде x² − ax + ${k * k} = 0 теңдеуінің бір ғана түбірі бар?`, `For which positive a does x² − ax + ${k * k} = 0 have exactly one root?`), 2 * k,
          [`D = a² − 4·${k * k} = 0`, `a² = ${4 * k * k}`, `a = ${2 * k}`], [[k, 'halfRoot'], [4 * k * k, 'noSquare']]); }
      if (f === 1) { const m = nz(r, -6, 6), b = nz(r, -7, 7), a = -m * m - b * m;
        return n(Q(`Число ${m} — корень уравнения x² ${sg(b)}x + a = 0. Найди a`, `${m} саны x² ${sg(b)}x + a = 0 теңдеуінің түбірі. a-ны тап`, `${m} is a root of x² ${sg(b)}x + a = 0. Find a`), a,
          [`${m < 0 ? `(${m})` : m}² ${sg(b)}·${m < 0 ? `(${m})` : m} + a = 0`, `a = ${a}`], [[-a, 'sign']]); }
      const p = nz(r, -9, 9); let q = nz(r, -9, 9); if (q === p) q = p + 1 || 2;
      return n(Q(`При каком a уравнение (a ${sg(-p)})x = ${q} не имеет корней?`, `a-ның қандай мәнінде (a ${sg(-p)})x = ${q} теңдеуінің түбірі жоқ?`, `For which a does (a ${sg(-p)})x = ${q} have no roots?`), p,
        [`a ${sg(-p)} = 0, ${q} ≠ 0`], [[q, 'otherVar'], [-p, 'sign']]); },
    { word: r => { const k = int(r, 2, 9);
        return n(Q(`Прибыль фирмы P(x) = −x² + ${2 * k}x − a (млн ₸), x — объём выпуска. При каком наибольшем a прибыль хоть при каком-то x не отрицательна?`, `Фирма пайдасы P(x) = −x² + ${2 * k}x − a (млн ₸), x — өндіріс көлемі. a-ның ең үлкен қандай мәнінде пайда қандай да бір x үшін теріс емес?`, `A firm's profit is P(x) = −x² + ${2 * k}x − a (mln ₸), x is output. What is the largest a for which profit is non-negative for some x?`), k * k,
          [L(`x² − ${2 * k}x + a ≤ 0 должно иметь решение`, `x² − ${2 * k}x + a ≤ 0 шешімі болуы керек`, `x² − ${2 * k}x + a ≤ 0 must have a solution`), `D = ${4 * k * k} − 4a ≥ 0`, `a ≤ ${k * k}`], [[2 * k, 'noSquare'], [4 * k * k, 'noDivide']]); },
      rev: r => { const k = int(r, 3, 6), s = pick(r, [1, -1]), b = 2 * k * s, eq = `x² ${sg(b)}x + a = 0`;
        return c(Q(`При каких a уравнение ${eq} не имеет корней?`, `a-ның қандай мәндерінде ${eq} теңдеуінің түбірі жоқ?`, `For which a does ${eq} have no roots?`), `a > ${k * k}`,
          [`a < ${k * k}`, `a = ${k * k}`, `a > ${2 * k}`], [`D = ${b * b} − 4a < 0`, `a > ${k * k}`]); } });

  if (node) module.exports = Gen;
})(this);
