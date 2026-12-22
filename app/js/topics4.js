/* Four high-value UNT topics the first sets lacked: log properties, radians, tangent line, cone/pyramid/sphere.
   Same pattern as topics3.js. Load right after topics3.js. */
(function (root) {
  const node = typeof module !== 'undefined';
  const Gen = root.Gen || require('./variants.js'), { TOPICS } = root.Curriculum || require('./map.js'), Content = root.Content || require('./content.js');
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const pick = (r, l) => l[int(r, 0, l.length - 1)];
  const L = (ru, kk, en) => [ru, kk, en];
  const n = (q, a, steps, wrong = []) => ({ type: 'num', q, a: String(a), steps, wrong: wrong.filter(([v]) => String(v) !== String(a)).map(([v, k]) => [String(v), k]) });
  const sub = d => String(d).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[c]).join('');
  const add = (id, g, s, core, need, name, rule, simple, method, use, gen, variants) => {
    if (!TOPICS.some(t => t.id === id)) TOPICS.push({ id, g, s, core, need: need.split(' '), name, rule, simple });
    Content[id] = [...method, ...use]; Gen.G[id] = gen; Gen.V[id] = variants;
  };
  const lg = c => (c === 10 ? 'lg' : 'log' + sub(c));
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), frac = (p, q) => { const g = gcd(Math.abs(p), q); return q / g === 1 ? String(p / g) : `${p / g}/${q / g}`; };

  /* ---- properties of logarithms ---- */
  const SUMS = [[10, 4, 25, 2], [10, 2, 5, 1], [10, 5, 20, 2], [6, 4, 9, 2], [6, 2, 18, 2], [6, 12, 3, 2], [12, 3, 48, 2], [12, 9, 16, 2], [2, 16, 2, 5], [3, 27, 3, 4], [5, 25, 5, 3]];
  const DIFFS = [[2, 48, 3, 4], [3, 54, 2, 3], [5, 250, 2, 3], [10, 5000, 5, 3], [6, 72, 2, 2], [2, 96, 3, 5], [3, 162, 2, 4]];
  const POWS = [[2, 3, 6, 27, 3], [3, 2, 6, 4, 2], [2, 2, 12, 9, 4]];   // k·log_c A − log_c B ...
  add('logprops', 10, 'alg', 1, 'logs',
    L('Свойства логарифмов', 'Логарифм қасиеттері', 'Properties of logarithms'),
    L('log(ab) = log a + log b; log(a/b) = log a − log b; log aᵏ = k·log a. Основание у всех одно.', 'log(ab) = log a + log b; log(a/b) = log a − log b; log aᵏ = k·log a. Негізі бірдей болуы керек.', 'log(ab) = log a + log b; log(a/b) = log a − log b; log aᵏ = k·log a. The base must match.'),
    L('Сумма логарифмов — это логарифм произведения.', 'Логарифмдер қосындысы — көбейтіндінің логарифмі.', 'A sum of logs is the log of a product.'),
    L('1) одно основание 2) собери в один логарифм 3) посчитай, в какую степень возводится основание', '1) негіз бірдей 2) бір логарифмге жина 3) негіз қандай дәрежеде екенін есепте', '1) same base 2) combine into one log 3) find the power of the base'),
    L('Децибелы и сила звука', 'Децибел және дыбыс күші', 'Decibels and sound level'),
    r => { const f = int(r, 0, 2);
      if (f === 0) { const [c, a, b, e] = pick(r, SUMS), q = `${lg(c)} ${a} + ${lg(c)} ${b}`;
        return n(L(`Вычисли: ${q}`, `Есепте: ${q}`, `Evaluate: ${q}`), e, [`${a}·${b} = ${a * b}`, `${a * b} = ${c}^${e}`], [[a + b, 'sum']]); }
      if (f === 1) { const [c, a, b, e] = pick(r, DIFFS), q = `${lg(c)} ${a} − ${lg(c)} ${b}`;
        return n(L(`Вычисли: ${q}`, `Есепте: ${q}`, `Evaluate: ${q}`), e, [`${a} : ${b} = ${a / b}`, `${a / b} = ${c}^${e}`], [[a - b, 'sum']]); }
      const [c, k, A, B, e] = pick(r, POWS), q = `${k}·${lg(c)} ${A} − ${lg(c)} ${B}`;
      return n(L(`Вычисли: ${q}`, `Есепте: ${q}`, `Evaluate: ${q}`), e, [`${A}^${k} = ${A ** k}`, `${A ** k} : ${B} = ${A ** k / B}`, `${A ** k / B} = ${c}^${e}`], [[k * A - B, 'sum']]); },
    { word: r => { const m = int(r, 1, 4);
        return n(L(`Уровень звука L = 10·lg(I/I₀) дБ. Интенсивность звука выросла в ${10 ** m} раз. На сколько дБ вырос уровень?`, `Дыбыс деңгейі L = 10·lg(I/I₀) дБ. Қуаты ${10 ** m} есе өсті. Деңгей неше дБ-ге өсті?`, `Sound level is L = 10·lg(I/I₀) dB. The intensity grew ${10 ** m} times. By how many dB did the level grow?`), 10 * m, [`lg ${10 ** m} = ${m}`, `10·${m}`], [[10 ** m, 'sum']]); },
      rev: r => { const [c, x, a, s] = pick(r, [[2, 4, 2, 3], [2, 8, 6, 4], [3, 9, 6, 3], [10, 20, 15, 2], [10, 25, 21, 2]]), q = `${lg(c)} x + ${lg(c)} (x − ${a}) = ${s}`;
        return n(L(`${q}, x > ${a}. Найди x`, `${q}, x > ${a}. x-ті тап`, `${q}, x > ${a}. Find x`), x, [`x(x − ${a}) = ${c}^${s} = ${c ** s}`, `x = ${x}`], [[x - a, 'root'], [c ** s, 'sum']]); } });

  /* ---- radians ---- */
  const ANG = [30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 360];
  add('radians', 10, 'fun', 1, 'trig',
    L('Радианы', 'Радиан', 'Radians'),
    L('180° = π. Градусы → радианы: умножь на π/180. Длина дуги l = r·φ.', '180° = π. Градус → радиан: π/180-ге көбейт. Доға ұзындығы l = r·φ.', '180° = π. Degrees → radians: multiply by π/180. Arc length l = r·φ.'),
    L('Половина оборота — это π, четверть — π/2.', 'Жарты айналым — π, ширек — π/2.', 'Half a turn is π, a quarter turn is π/2.'),
    L('1) запомни 180° = π 2) найди долю от 180 3) умножь на π', '1) 180° = π есте сақта 2) 180-нің үлесін тап 3) π-ге көбейт', '1) remember 180° = π 2) find the share of 180 3) multiply by π'),
    L('Длина дуги и колесо', 'Доға ұзындығы және дөңгелек', 'Arc length and the wheel'),
    r => { if (int(r, 0, 1)) { const d = pick(r, ANG), v = frac(d, 180);
        return n(L(`Переведи ${d}° в радианы. Ответ: сколько π? (дробью)`, `${d}°-ты радианға ауыстыр. Жауап: неше π? (бөлшекпен)`, `Convert ${d}° to radians. Answer: how many π? (fraction)`), v, [`${d}/180 = ${v}`], [[frac(180, d), 'inverse']]); }
      const d = pick(r, ANG), p = d / 30, q = 6, num = frac(p, q), [pp, qq] = num.includes('/') ? num.split('/') : [num, '1'], text = qq === '1' ? (pp === '1' ? 'π' : `${pp}π`) : `${pp === '1' ? '' : pp}π/${qq}`;
      return n(L(`Сколько градусов в ${text} радиан?`, `${text} радиан неше градус?`, `How many degrees are ${text} radians?`), d, [`π = 180°`, `${text} = ${d}°`], [[Math.round(d * Math.PI / 100), 'pi']]); },
    { word: r => { const R = int(r, 2, 9) * 3, k = pick(r, [[1, 3], [1, 6], [1, 2], [2, 3]]), l = frac(R * k[0], k[1]);
        return n(L(`Радиус дуги ${R} см, угол ${k[0] === 1 ? '' : k[0]}π/${k[1]} рад. Длина дуги (в см) равна ? ·π. Найди ?`, `Доға радиусы ${R} см, бұрыш ${k[0] === 1 ? '' : k[0]}π/${k[1]} рад. Доға ұзындығы (см) = ? ·π. ?-ті тап`, `Arc radius ${R} cm, angle ${k[0] === 1 ? '' : k[0]}π/${k[1]} rad. Arc length (cm) = ? ·π. Find ?`), l, [`l = r·φ`, `${R}·${k[0]}/${k[1]}`], [[R, 'forgot']]); },
      rev: r => { const [D, q] = pick(r, [[150, 6], [100, 9], [75, 12], [60, 15], [50, 18], [180, 5]]);
        return n(L(`Угол 5π/q радиан равен ${D}°. Найди q`, `5π/q радиан бұрышы ${D}° тең. q-ді тап`, `The angle 5π/q radians equals ${D}°. Find q`), q, [`5·180/q = ${D}`, `q = 900/${D}`], [[D / 30, 'inverse']]); } });

  /* ---- tangent line ---- */
  const poly = (a, b, c) => `${a === 1 ? '' : a}x²${b ? (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x' : ''}${c ? (c < 0 ? ' − ' : ' + ') + Math.abs(c) : ''}`;
  add('tangent', 11, 'calc', 1, 'deriv',
    L('Касательная к графику', 'Графикке жүргізілген жанама', 'Tangent line'),
    L('Угловой коэффициент касательной в точке x₀ равен f′(x₀). Уравнение: y = f(x₀) + f′(x₀)(x − x₀).', 'x₀ нүктесіндегі жанаманың бұрыштық коэффициенті f′(x₀). Теңдеуі: y = f(x₀) + f′(x₀)(x − x₀).', 'The slope of the tangent at x₀ is f′(x₀). Equation: y = f(x₀) + f′(x₀)(x − x₀).'),
    L('Производная — это наклон графика в одной точке.', 'Туынды — графиктің бір нүктедегі еңісі.', 'The derivative is the slope of the graph at one point.'),
    L('1) найди f′(x) 2) подставь x₀ 3) собери y = f(x₀) + k(x − x₀)', '1) f′(x) тап 2) x₀ қой 3) y = f(x₀) + k(x − x₀) құрастыр', '1) find f′(x) 2) put in x₀ 3) assemble y = f(x₀) + k(x − x₀)'),
    L('Касательная и скорость', 'Жанама және жылдамдық', 'Tangent and speed'),
    r => { const a = pick(r, [1, 1, 2, 3, -1, -2]), b = int(r, -6, 6), c = int(r, -5, 5), x0 = int(r, -3, 4), k = 2 * a * x0 + b, f = poly(a, b, c), y0 = a * x0 * x0 + b * x0 + c;
      if (int(r, 0, 1)) return n(L(`Найди угловой коэффициент касательной к y = ${f} в точке x₀ = ${x0}`, `y = ${f} графигіне x₀ = ${x0} нүктесінде жүргізілген жанаманың бұрыштық коэффициентін тап`, `Find the slope of the tangent to y = ${f} at x₀ = ${x0}`), k, [`y′ = ${2 * a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`, `y′(${x0}) = ${k}`], [[y0, 'value'], [2 * a * x0, 'forgot']]);
      const x1 = x0 + 1; return n(L(`Касательная к y = ${f} в точке x₀ = ${x0}. Найди её значение при x = ${x1}`, `y = ${f} графигіне x₀ = ${x0} нүктесінде жанама жүргізілді. x = ${x1} болғандағы жанама мәнін тап`, `Tangent to y = ${f} at x₀ = ${x0}. Find its value at x = ${x1}`), y0 + k, [`k = ${k}, f(${x0}) = ${y0}`, `y = ${y0} ${k < 0 ? '−' : '+'} ${Math.abs(k)}·1`], [[k, 'slope'], [y0, 'value']]); },
    { word: r => { const a = int(r, 1, 4), c = int(r, -6, 6), x0 = int(r, 1, 5), ans = c - a * x0 * x0;
        return n(L(`Касательная к y = ${a === 1 ? '' : a}x² ${c < 0 ? '−' : '+'} ${Math.abs(c)} в точке x₀ = ${x0} пересекает ось Oy. Найди ординату точки пересечения`, `y = ${a === 1 ? '' : a}x² ${c < 0 ? '−' : '+'} ${Math.abs(c)} графигіне x₀ = ${x0} нүктесіндегі жанама Oy осін қияды. Қиылысу нүктесінің ординатасын тап`, `The tangent to y = ${a === 1 ? '' : a}x² ${c < 0 ? '−' : '+'} ${Math.abs(c)} at x₀ = ${x0} crosses the Oy axis. Find the ordinate of the crossing`), ans, [`k = ${2 * a * x0}`, `y(0) = ${a * x0 * x0 + c} − ${2 * a * x0}·${x0}`], [[a * x0 * x0 + c, 'value']]); },
      rev: r => { const a = pick(r, [1, 2, 3]), b = int(r, -5, 5), x0 = int(r, -3, 4), k = 2 * a * x0 + b;
        return n(L(`У параболы y = ${poly(a, b, 0)} угловой коэффициент касательной равен ${k}. Найди абсциссу точки касания`, `y = ${poly(a, b, 0)} параболасының жанамасының бұрыштық коэффициенті ${k}. Жанасу нүктесінің абсциссасын тап`, `For y = ${poly(a, b, 0)} the tangent slope is ${k}. Find the x of the touching point`), x0, [`${2 * a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${k}`, `x = ${x0}`], [[k - b, 'forgot']]); } });

  /* ---- cone, pyramid, sphere ---- */
  add('bodies', 11, 'geo', 1, 'volume',
    L('Конус, пирамида, шар', 'Конус, пирамида, шар', 'Cone, pyramid, sphere'),
    L('Конус и пирамида: V = ⅓·S·h. Шар: V = 4/3·π·r³, поверхность 4πr². Не забудь про треть.', 'Конус пен пирамида: V = ⅓·S·h. Шар: V = 4/3·π·r³, беті 4πr². Үштен бірін ұмытпа.', 'Cone and pyramid: V = ⅓·S·h. Sphere: V = 4/3·π·r³, surface 4πr². Do not forget the third.'),
    L('Конус втрое меньше цилиндра с тем же основанием и высотой.', 'Конус сондай табаны мен биіктігі бар цилиндрден үш есе кіші.', 'A cone is a third of the cylinder with the same base and height.'),
    L('1) площадь основания 2) умножь на высоту 3) раздели на 3 (для шара: 4/3 r³)', '1) табан ауданы 2) биіктікке көбейт 3) 3-ке бөл (шар: 4/3 r³)', '1) base area 2) multiply by height 3) divide by 3 (sphere: 4/3 r³)'),
    L('Куча песка и резервуар', 'Құм үйіндісі және сыйымдылық', 'A sand pile and a tank'),
    r => { const f = int(r, 0, 2);
      if (f === 0) { const k = int(r, 1, 4), R = 3 * k, h = int(r, 2, 12);
        return n(L(`Объём конуса: радиус ${R}, высота ${h}. Ответ: V = ? ·π`, `Конус көлемі: радиусы ${R}, биіктігі ${h}. Жауап: V = ? ·π`, `Cone volume: radius ${R}, height ${h}. Answer: V = ? ·π`), R * R * h / 3, [`V = ⅓·π·${R}²·${h}`, `${R * R}·${h} : 3`], [[R * R * h, 'third']]); }
      if (f === 1) { const R = 3 * int(r, 1, 2), v = 4 * R ** 3 / 3;
        return n(L(`Объём шара радиуса ${R}. Ответ: V = ? ·π`, `Радиусы ${R} шардың көлемі. Жауап: V = ? ·π`, `Volume of a sphere of radius ${R}. Answer: V = ? ·π`), v, [`V = 4/3·π·${R}³`, `4·${R ** 3} : 3`], [[R ** 3, 'coef'], [4 * R ** 3, 'third']]); }
      const a = int(r, 2, 9), h = 3 * int(r, 1, 4);
      return n(L(`Объём правильной четырёхугольной пирамиды: сторона основания ${a}, высота ${h}`, `Төртбұрышты дұрыс пирамида көлемі: табан қабырғасы ${a}, биіктігі ${h}`, `Volume of a regular square pyramid: base side ${a}, height ${h}`), a * a * h / 3, [`S = ${a}² = ${a * a}`, `V = ⅓·${a * a}·${h}`], [[a * a * h, 'third']]); },
    { word: r => { const k = int(r, 1, 3), R = 3 * k, h = int(r, 2, 9);
        return n(L(`Песок насыпали конусом: радиус ${R} м, высота ${h} м. Объём в м³ равен ? ·π. Найди ?`, `Құм конус болып үйілді: радиусы ${R} м, биіктігі ${h} м. Көлемі (м³) = ? ·π. ?-ті тап`, `Sand forms a cone: radius ${R} m, height ${h} m. Volume in m³ is ? ·π. Find ?`), R * R * h / 3, [`⅓·π·${R}²·${h}`], [[R * R * h, 'third']]); },
      rev: r => { const k = int(r, 1, 3), R = 3 * k, h = int(r, 2, 10), V = R * R * h / 3;
        return n(L(`Объём конуса ${V}π, радиус основания ${R}. Найди высоту`, `Конус көлемі ${V}π, табан радиусы ${R}. Биіктігін тап`, `A cone has volume ${V}π and base radius ${R}. Find the height`), h, [`⅓·${R}²·h = ${V}`, `h = ${V}·3 : ${R * R}`], [[V / (R * R), 'third']]); } });

  if (node) module.exports = Gen;
})(this);
