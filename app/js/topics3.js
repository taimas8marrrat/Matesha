/* Topics that the UNT specification names and the first set lacked. Adds map entries, library texts,
   generators and task types in one place. Load after variants.js and content.js. */
(function (root) {
  const node = typeof module !== 'undefined';
  const Gen = root.Gen || require('./variants.js'), { TOPICS } = root.Curriculum || require('./map.js'), Content = root.Content || require('./content.js');
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const pick = (r, l) => l[int(r, 0, l.length - 1)];
  const L = (ru, kk, en) => [ru, kk, en], pl = Gen.pl;
  const n = (q, a, steps, wrong = []) => ({ type: 'num', q, a: String(a), steps, wrong: wrong.filter(([v]) => String(v) !== String(a)).map(([v, k]) => [String(v), k]) });
  const sub = d => '₀₁₂₃₄₅₆₇₈₉'[d];
  const add = (id, g, s, core, need, name, rule, simple, method, use, gen, variants) => {
    if (!TOPICS.some(t => t.id === id)) TOPICS.push({ id, g, s, core, need: need.split(' '), name, rule, simple });
    Content[id] = [...method, ...use]; Gen.G[id] = gen; Gen.V[id] = variants;
  };

  add('algfrac', 8, 'alg', 1, 'factor squares',
    L('Алгебраические дроби', 'Алгебралық бөлшектер', 'Algebraic fractions'),
    L('Разложи верх и низ на множители и сократи общий. Знаменатель не равен нулю.', 'Алымы мен бөлімін көбейткішке жіктеп, ортағын қысқарт. Бөлім нөл емес.', 'Factorise top and bottom, cancel the common factor. The denominator is never zero.'),
    L('Сокращать можно только множители, а не слагаемые.', 'Тек көбейткіштерді қысқартуға болады, қосылғыштарды емес.', 'You cancel factors, never terms.'),
    L('1) разложи на множители 2) сократи 3) подставь число', '1) көбейткішке жікте 2) қысқарт 3) санды қой', '1) factorise 2) cancel 3) substitute'),
    L('Совместная работа и скорости', 'Бірлескен жұмыс пен жылдамдық', 'Shared work and rates'),
    r => { const a = int(r, 2, 9), v = a + int(r, 2, 20), q = `(x² − ${a * a}) / (x − ${a}), x = ${v}`;
      return n(L(`Найди значение: ${q}`, `Мәнін тап: ${q}`, `Evaluate: ${q}`), v + a, [`x² − ${a * a} = (x − ${a})(x + ${a})`, `x + ${a} = ${v} + ${a}`], [[v - a, 'sign']]); },
    { word: r => { const [a, b, t] = pick(r, [[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [12, 24, 8], [20, 30, 12]]);
        return n(L(`Одна труба наполняет бак за ${a} ч, другая за ${b} ч. За сколько часов обе вместе?`, `Бір құбыр бакты ${a} сағатта, екіншісі ${b} сағатта толтырады. Екеуі бірге неше сағатта?`, `One pipe fills a tank in ${a} h, another in ${b} h. How long together?`), t, [`1/${a} + 1/${b} = 1/${t}`, `t = ${t}`], [[(a + b) / 2, 'formula'], [a + b, 'formula']]); },
      rev: r => { const a = int(r, 2, 9), k = a + int(r, 3, 20);
        return n(L(`(x² − ${a * a}) / (x − ${a}) = ${k}. Найди x`, `(x² − ${a * a}) / (x − ${a}) = ${k}. x-ті тап`, `(x² − ${a * a}) / (x − ${a}) = ${k}. Find x`), k - a, [`x + ${a} = ${k}`, `x = ${k} − ${a}`], [[k + a, 'sign']]); } });

  add('rateineq', 9, 'alg', 0, 'quadineq',
    L('Метод интервалов', 'Интервалдар әдісі', 'Interval method'),
    L('Отметь нули верха и низа, расставь знаки. Нуль знаменателя всегда выколот.', 'Алымы мен бөлімінің нөлдерін белгілеп, таңбаларын қой. Бөлім нөлі кірмейді.', 'Mark zeros of top and bottom and set signs. A zero of the denominator is excluded.'),
    L('Знак меняется, только когда переходишь через нуль.', 'Таңба тек нөлден өткенде өзгереді.', 'The sign flips only when you cross a zero.'),
    L('1) найди нули 2) отметь на прямой 3) выбери нужный знак', '1) нөлдерін тап 2) түзуге белгіле 3) керек таңбаны таңда', '1) find zeros 2) mark them 3) choose the sign'),
    L('Где прибыль больше нуля', 'Пайда нөлден жоғары болатын аралық', 'Where profit is positive'),
    r => { const a = int(r, -6, 4), b = a + int(r, 3, 9), f = v => (v < 0 ? `+ ${-v}` : `− ${v}`), q = `(x ${f(a)}) / (x ${f(b)}) ≤ 0`;
      return n(L(`Сколько целых решений: ${q}?`, `${q}: неше бүтін шешімі бар?`, `How many integer solutions: ${q}?`), b - a, [`x ∈ [${a}; ${b})`, `${b} − (${a}) = ${b - a}`], [[b - a + 1, 'read'], [b - a - 1, 'read']]); },
    { word: r => { const a = int(r, 2, 8), b = a + int(r, 4, 12);
        return n(L(`Прибыль положительна, когда (x − ${a}) / (${b} − x) > 0, x — тысяч штук (целое). Сколько таких x?`, `(x − ${a}) / (${b} − x) > 0 болғанда пайда оң, x — мың дана (бүтін). Неше x бар?`, `Profit is positive when (x − ${a}) / (${b} − x) > 0, x thousand units (integer). How many x?`), b - a - 1, [`x ∈ (${a}; ${b})`, `${b} − ${a} − 1`], [[b - a, 'read'], [b - a + 1, 'read']]); },
      rev: r => { const a = int(r, 1, 9), m = int(r, 3, 9);
        return n(L(`У неравенства (x − ${a}) / (x − b) ≤ 0, где b > ${a}, ровно ${pl(m, 'целое решение', 'целых решения', 'целых решений')}, b целое. Найди b`, `(x − ${a}) / (x − b) ≤ 0, b > ${a}: дәл ${m} бүтін шешімі бар, b бүтін. b-ны тап`, `(x − ${a}) / (x − b) ≤ 0 with b > ${a} has exactly ${m} integer solutions, b integer. Find b`), a + m, [`x ∈ [${a}; b)`, `b − ${a} = ${m}`], [[a + m - 1, 'read']]); } });

  add('logineq', 10, 'alg', 0, 'logs ineq',
    L('Логарифмические неравенства', 'Логарифмдік теңсіздіктер', 'Logarithmic inequalities'),
    L('Сначала ОДЗ: под логарифмом > 0. При основании > 1 знак сохраняется.', 'Алдымен анықталу облысы: логарифм астында > 0. Негізі > 1 болса, таңба сақталады.', 'Domain first: the argument is > 0. With base > 1 the sign stays.'),
    L('Забыл ОДЗ — получил лишние ответы.', 'Анықталу облысы ұмытылса, артық жауап шығады.', 'Skip the domain and you gain false answers.'),
    L('1) запиши ОДЗ 2) потенцируй 3) пересеки с ОДЗ', '1) анықталу облысын жаз 2) логарифмнен құтыл (потенцирле) 3) анықталу облысымен қиылыстыр', '1) write the domain 2) exponentiate 3) intersect'),
    L('За какое время рост превысит порог', 'Өсім шектен қашан асады', 'When growth passes a threshold'),
    r => { const b = pick(r, [2, 3]), k = int(r, 2, b === 2 ? 5 : 3), a = int(r, 1, 9), q = `log${sub(b)}(x − ${a}) ≤ ${k}`;
      return n(L(`Сколько целых решений: ${q}?`, `${q}: неше бүтін шешімі бар?`, `How many integer solutions: ${q}?`), b ** k, [`x − ${a} > 0`, `x − ${a} ≤ ${b}^${k} = ${b ** k}`, `${a} < x ≤ ${a + b ** k}`], [[b ** k + 1, 'read'], [b * k, 'formula']]); },
    { word: r => { const s = int(r, 2, 9) * 100, k = int(r, 3, 7);
        return n(L(`Бактерий ${s}, каждый час их вдвое больше. Через сколько полных часов их станет больше ${s * 2 ** k}?`, `${s} бактерия сағат сайын екі есе көбейеді. Неше толық сағаттан кейін ${s * 2 ** k}-нан асады?`, `${s} bacteria double hourly. After how many whole hours are there more than ${s * 2 ** k}?`), k + 1, [`2^t > ${2 ** k}`, `t > ${k}`], [[k, 'read']]); },
      rev: r => { const b = pick(r, [2, 3]), k = int(r, 2, 4);
        return n(L(`Наименьшее целое решение: log${sub(b)}x > ${k}`, `Ең кіші бүтін шешімі: log${sub(b)}x > ${k}`, `Smallest integer solution: log${sub(b)}x > ${k}`), b ** k + 1, [`x > ${b}^${k} = ${b ** k}`], [[b ** k, 'read'], [b * k + 1, 'formula']]); } });

  add('sysexp', 10, 'alg', 0, 'expeq system logs',
    L('Системы с показателями и логарифмами', 'Көрсеткіштік және логарифмдік жүйелер', 'Exponential and log systems'),
    L('Приведи к одному основанию и получи обычную линейную систему.', 'Бір негізге келтіріп, кәдімгі сызықтық жүйе ал.', 'Use one base and you get an ordinary linear system.'),
    L('Одинаковые основания — значит, равны показатели.', 'Негіздері тең болса, көрсеткіштері де тең.', 'Equal bases mean equal exponents.'),
    L('1) одно основание 2) приравняй показатели 3) реши систему', '1) бір негіз 2) көрсеткіштерді теңестір 3) жүйені шеш', '1) one base 2) equate exponents 3) solve the system'),
    L('Два роста с общими данными', 'Ортақ деректі екі өсім', 'Two growth processes together'),
    r => { const y = int(r, 1, 5), x = y + int(r, 1, 5), q = `2^x · 2^y = ${2 ** (x + y)}, x − y = ${x - y}`;
      return n(L(`${q}. Найди x`, `${q}. x-ті тап`, `${q}. Find x`), x, [`x + y = ${x + y}`, `x − y = ${x - y}`, `2x = ${2 * x}`], [[y, 'read'], [2 * x, 'noDivide']]); },
    { word: r => { const y = int(r, 2, 6), x = 2 * y, s = x + y;
        return n(L(`Счёт A растёт как 3^x, счёт B как 9^y. Они равны, а x + y = ${s}. Найди x`, `A саны 3^x, B саны 9^y бойынша өседі. Олар тең және x + y = ${s}. x-ті тап`, `A grows as 3^x, B as 9^y. They are equal and x + y = ${s}. Find x`), x, ['3^x = 3^(2y)', `x = 2y, 3y = ${s}`, `x = ${x}`], [[y, 'read']]); },
      rev: r => { const j = int(r, 1, 3), i = j + int(r, 1, 3), a = 2 ** i, b = 2 ** j;
        return n(L(`log₂x + log₂y = ${i + j}, x − y = ${a - b}. Найди x`, `log₂x + log₂y = ${i + j}, x − y = ${a - b}. x-ті тап`, `log₂x + log₂y = ${i + j}, x − y = ${a - b}. Find x`), a, [`x · y = 2^${i + j} = ${a * b}`, `x − y = ${a - b}, x > 0, y > 0`, `x = ${a}`], [[b, 'read']]); } });

  add('quadri', 8, 'geo', 1, 'rect angles',
    L('Параллелограмм и трапеция', 'Параллелограмм және трапеция', 'Parallelogram and trapezoid'),
    L('Параллелограмм: S = a·h. Трапеция: S = (a + b)/2 · h.', 'Параллелограмм: S = a·h. Трапеция: S = (a + b)/2 · h.', 'Parallelogram: S = a·h. Trapezoid: S = (a + b)/2 · h.'),
    L('Трапеция — это прямоугольник со средней шириной.', 'Трапеция — орташа ені бар тіктөртбұрыш.', 'A trapezoid is a rectangle of average width.'),
    L('1) найди основания 2) найди высоту, а не боковую сторону 3) подставь', '1) табандарын тап 2) бүйірін емес, биіктігін ал 3) қой', '1) find the bases 2) use the height, not the side 3) substitute'),
    L('Площадь участка сложной формы', 'Күрделі пішінді жердің ауданы', 'Area of an odd-shaped plot'),
    r => { const a = int(r, 3, 12), b = a + 2 * int(r, 1, 5), h = int(r, 2, 10);
      return n(L(`Трапеция: основания ${a} и ${b}, высота ${h}. Площадь?`, `Трапеция: табандары ${a} және ${b}, биіктігі ${h}. Ауданы?`, `Trapezoid: bases ${a} and ${b}, height ${h}. Area?`), (a + b) / 2 * h, [`(${a} + ${b}) / 2 = ${(a + b) / 2}`, `${(a + b) / 2} · ${h}`], [[(a + b) * h, 'formula'], [a * b * h, 'formula']]); },
    { word: r => { const a = int(r, 8, 20), h = int(r, 4, 10), p = int(r, 2, 9) * 100;
        return n(L(`Участок — параллелограмм: сторона ${a} м, высота к ней ${h} м. Газон ${p} ₸ за м². Стоимость?`, `Жер — параллелограмм: қабырғасы ${a} м, оған биіктік ${h} м. Көгал м² үшін ${p} ₸. Құны?`, `A plot is a parallelogram: side ${a} m, height ${h} m. Turf is ${p} ₸ per m². Cost?`), a * h * p, [`S = ${a} · ${h} = ${a * h}`, `${a * h} · ${p}`], [[2 * (a + h) * p, 'areaPerim']]); },
      rev: r => { const a = int(r, 3, 12), b = a + 2 * int(r, 1, 5), h = int(r, 2, 10), s = (a + b) / 2 * h;
        return n(L(`Площадь трапеции ${s}, основания ${a} и ${b}. Высота?`, `Трапеция ауданы ${s}, табандары ${a} және ${b}. Биіктігі?`, `A trapezoid has area ${s} and bases ${a}, ${b}. Height?`), h, [`(${a} + ${b}) / 2 = ${(a + b) / 2}`, `${s} : ${(a + b) / 2} = ${h}`], [[h / 2, 'formula']]); } });

  add('sinecos', 10, 'geo', 1, 'trig pythag',
    L('Теоремы синусов и косинусов', 'Синустар мен косинустар теоремасы', 'Sine and cosine rules'),
    L('c² = a² + b² − 2ab·cos C. a / sin A = 2R.', 'c² = a² + b² − 2ab·cos C. a / sin A = 2R.', 'c² = a² + b² − 2ab·cos C. a / sin A = 2R.'),
    L('Это Пифагор с поправкой на непрямой угол.', 'Бұл — тік емес бұрышқа түзетуі бар Пифагор.', 'Pythagoras with a correction for a non-right angle.'),
    L('1) две стороны и угол — косинусы 2) сторона и противолежащий угол — синусы 3) извлеки корень', '1) екі қабырға мен бұрыш — косинустар 2) қабырға мен қарсы бұрыш — синустар 3) түбір ал', '1) two sides and an angle: cosine 2) side and opposite angle: sine 3) take the root'),
    L('Расстояние там, где нельзя пройти напрямую', 'Тікелей өлшеуге болмайтын қашықтық', 'Distances you cannot walk'),
    r => { const [a, b, g, c] = pick(r, [[3, 8, 60, 7], [5, 8, 60, 7], [8, 15, 60, 13], [3, 5, 120, 7], [7, 8, 120, 13]]), k = int(r, 1, 4), A = a * k, B = b * k;
      return n(L(`Стороны ${A} и ${B}, угол между ними ${g}°. Третья сторона?`, `Қабырғалары ${A} және ${B}, арасындағы бұрыш ${g}°. Үшінші қабырға?`, `Sides ${A} and ${B} with ${g}° between them. Third side?`), c * k, [`cos ${g}° = ${g === 60 ? '1/2' : '−1/2'}`, `c² = ${A * A} + ${B * B} ${g === 60 ? '−' : '+'} ${A * B} = ${(c * k) ** 2}`, `c = ${c * k}`], [[(c * k) ** 2, 'halfRoot'], [A + B, 'pythSum']]); },
    { word: r => { const k = int(r, 1, 5);
        return n(L(`Из одной точки под углом 60° вышли двое и прошли ${3 * k} км и ${8 * k} км. Расстояние между ними (км)?`, `Бір нүктеден 60° бұрышпен екі адам шығып, ${3 * k} км және ${8 * k} км жүрді. Арасы (км)?`, `Two people leave one point at 60° and walk ${3 * k} km and ${8 * k} km. Distance between them (km)?`), 7 * k, [`c² = ${9 * k * k} + ${64 * k * k} − ${24 * k * k} = ${49 * k * k}`, `c = ${7 * k}`], [[11 * k, 'pythSum'], [5 * k, 'sign']]); },
      rev: r => { const R = int(r, 3, 20);
        return n(L(`Радиус описанной окружности ${R}. Сторона напротив угла 30°?`, `Сырттай сызылған шеңбер радиусы ${R}. 30° бұрышқа қарсы қабырға?`, `The circumradius is ${R}. The side opposite a 30° angle?`), R, ['a = 2R · sin 30°', `a = 2 · ${R} · 1/2`], [[2 * R, 'formula']]); } });

  add('rounds', 11, 'geo', 0, 'circle volume',
    L('Цилиндр и шар: поверхность', 'Цилиндр мен шар: беті', 'Cylinder and sphere surfaces'),
    L('Боковая цилиндра 2πrh. Сфера 4πr².', 'Цилиндрдің бүйірі 2πrh. Сфера 4πr².', 'Cylinder side 2πrh. Sphere 4πr².'),
    L('Боковая поверхность цилиндра — это свёрнутый прямоугольник.', 'Цилиндр бүйірі — оралған тіктөртбұрыш.', 'The side of a cylinder is a rolled rectangle.'),
    L('1) выпиши r и h (не диаметр) 2) выбери формулу 3) посчитай коэффициент при π', '1) r мен h жаз (диаметр емес) 2) формуланы таңда 3) π алдындағы санды есепте', '1) note r and h, not the diameter 2) pick the formula 3) compute the factor of π'),
    L('Краска на бак, материал на мяч', 'Бакқа бояу, допқа материал', 'Paint for a tank, material for a ball'),
    r => { const R = int(r, 2, 12);
      return n(L(`Радиус шара ${R}. Площадь сферы равна kπ. Найди k`, `Шар радиусы ${R}. Сфера ауданы kπ. k-ны тап`, `A sphere has radius ${R}. Its area is kπ. Find k`), 4 * R * R, [`4 · ${R}² = ${4 * R * R}`], [[2 * R, 'formula'], [R * R, 'formula']]); },
    { word: r => { const R = int(r, 1, 5), h = int(r, 2, 9);
        return n(L(`Красят боковую стенку бака: радиус ${R} м, высота ${h} м, π ≈ 3. Сколько м²?`, `Бактың бүйірі боялады: радиусы ${R} м, биіктігі ${h} м, π ≈ 3. Неше м²?`, `Paint the side of a tank: radius ${R} m, height ${h} m, π ≈ 3. Area (m²)?`), 6 * R * h, [`S = 2 · 3 · ${R} · ${h}`], [[3 * R * R * h, 'formula'], [3 * R * h, 'formula']]); },
      rev: r => { const R = int(r, 2, 15);
        return n(L(`Площадь сферы ${4 * R * R}π. Радиус?`, `Сфера ауданы ${4 * R * R}π. Радиусы?`, `A sphere has area ${4 * R * R}π. Radius?`), R, [`r² = ${4 * R * R} : 4 = ${R * R}`, `r = ${R}`], [[R * R, 'halfRoot']]); } });

  add('space3d', 11, 'geo', 0, 'vectors stereo',
    L('Координаты в пространстве', 'Кеңістіктегі координаталар', 'Coordinates in space'),
    L('|AB| = √(Δx² + Δy² + Δz²). Середина — полусумма координат.', '|AB| = √(Δx² + Δy² + Δz²). Ортасы — координаталардың жарты қосындысы.', '|AB| = √(Δx² + Δy² + Δz²). The midpoint averages the coordinates.'),
    L('Тот же Пифагор, только с третьим направлением.', 'Сол Пифагор, тек үшінші бағыты бар.', 'Pythagoras with a third direction.'),
    L('1) вычти координаты 2) возведи в квадрат и сложи 3) извлеки корень', '1) координаталарды азайт 2) квадраттап қос 3) түбір ал', '1) subtract 2) square and add 3) take the root'),
    L('Положение дрона, 3D-графика', 'Дрон орны, 3D графика', 'Drone positions, 3D graphics'),
    r => { const [a, b, c, d] = pick(r, [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11]]), x = int(r, 0, 5), y = int(r, 0, 5), z = int(r, 0, 5), q = `A(${x}; ${y}; ${z}), B(${x + a}; ${y + b}; ${z + c})`;
      return n(L(`${q}. Длина AB?`, `${q}. AB ұзындығы?`, `${q}. Length of AB?`), d, [`√(${a}² + ${b}² + ${c}²)`, `√${d * d} = ${d}`], [[a + b + c, 'pythSum'], [d * d, 'halfRoot']]); },
    { word: r => { const [a, b, c, d] = pick(r, [[2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11]]), k = int(r, 2, 10);
        return n(L(`Дрон улетел на ${a * k} м на восток, ${b * k} м на север и поднялся на ${c * k} м. Расстояние до старта (м)?`, `Дрон шығысқа ${a * k} м, солтүстікке ${b * k} м ұшып, ${c * k} м көтерілді. Бастапқы нүктеге дейін (м)?`, `A drone flies ${a * k} m east, ${b * k} m north and climbs ${c * k} m. Distance to start (m)?`), d * k, [`√(${a * k}² + ${b * k}² + ${c * k}²) = ${d * k}`], [[(a + b + c) * k, 'pythSum']]); },
      rev: r => { const a = [int(r, -6, 6), int(r, -6, 6), int(r, -6, 6)], m = [int(r, -6, 6), int(r, -6, 6), int(r, -6, 6)], b = m.map((v, i) => 2 * v - a[i]), s = b[0] + b[1] + b[2];
        return n(L(`M(${m.join('; ')}) — середина AB, A(${a.join('; ')}). Сумма координат B?`, `M(${m.join('; ')}) — AB ортасы, A(${a.join('; ')}). B координаталарының қосындысы?`, `M(${m.join('; ')}) is the midpoint of AB, A(${a.join('; ')}). Sum of B's coordinates?`), s, ['B = 2M − A', `B(${b.join('; ')})`], [[m[0] + m[1] + m[2], 'read']]); } });

  if (node) module.exports = Gen;
})(this);
