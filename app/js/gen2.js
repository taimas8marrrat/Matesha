/* More generators. Same task shape as gen.js */
(function (root) {
  const Gen = root.Gen || require('./gen.js'), { G, frac } = Gen;
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const nz = (r, a, b) => int(r, a, b) || 1;
  const pick = (r, l) => l[int(r, 0, l.length - 1)];
  const gcd = Gen.gcd;
  const sg = n => (n < 0 ? `− ${-n}` : `+ ${n}`);
  const num = (q, a, wrong = [], steps = []) => ({ type: 'num', q, a: String(a), wrong: wrong.map(([v, k]) => [String(v), k]), steps });
  const choice = (q, a, others, steps = []) => ({ type: 'choice', q, a, wrong: others.map(v => [v, 'other']), steps });

  Object.assign(G, {
    units(r) { const [from, to, k] = pick(r, [[['км', 'км', 'km'], ['м', 'м', 'm'], 1000], [['кг', 'кг', 'kg'], ['г', 'г', 'g'], 1000], [['ч', 'сағ', 'h'], ['мин', 'мин', 'min'], 60], [['м', 'м', 'm'], ['см', 'см', 'cm'], 100]]), n = int(r, 2, 25);
      return num([0, 1, 2].map(i => `${n} ${from[i]} = ? ${to[i]}`), n * k, [[n * (k === 60 ? 100 : k / 10), 'unit']], [`${n} · ${k}`]); },
    motion(r) { const v = int(r, 4, 90), t = int(r, 2, 9), s = v * t, what = int(r, 0, 2);
      if (what === 0) return num([`Скорость ${v} км/ч, время ${t} ч. Путь (км)?`, `Жылдамдық ${v} км/сағ, уақыт ${t} сағ. Жол (км)?`, `Speed ${v} km/h, time ${t} h. Distance (km)?`], s, [[v + t, 'formula']], [`s = v·t = ${v}·${t}`]);
      if (what === 1) return num([`Путь ${s} км за ${t} ч. Скорость (км/ч)?`, `${s} км жол ${t} сағатта жүрілді. Жылдамдық (км/сағ)?`, `${s} km in ${t} h. Speed (km/h)?`], v, [[s * t, 'formula']], [`v = s/t = ${s}/${t}`]);
      return num([`Путь ${s} км, скорость ${v} км/ч. Время (ч)?`, `Жол ${s} км, жылдамдық ${v} км/сағ. Уақыт (сағ)?`, `${s} km at ${v} km/h. Time (h)?`], t, [[s * v, 'formula']], [`t = s/v = ${s}/${v}`]); },
    gcdlcm(r) { const g = int(r, 2, 9), [m, n] = pick(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 7]]), a = g * m, b = g * n, lcm = r() < .5;
      return num(lcm ? [`НОК(${a}; ${b})`, `ЕКОЕ(${a}; ${b})`, `LCM(${a}, ${b})`] : [`НОД(${a}; ${b})`, `ЕҮОБ(${a}; ${b})`, `GCD(${a}, ${b})`], lcm ? g * m * n : g, [[lcm ? a * b : g * m * n, 'gcdMix']], [`${a} = ${g}·${m}, ${b} = ${g}·${n}`]); },
    factor(r) { const k = int(r, 2, 9), m = nz(r, -9, 9);
      return num([`${k}x ${sg(k * m)} = ${k}(x + p). Найди p`, `${k}x ${sg(k * m)} = ${k}(x + p). p-ны тап`, `${k}x ${sg(k * m)} = ${k}(x + p). Find p`], m, [[k * m, 'noDivide']], [`p = ${k * m} : ${k}`]); },
    circle(r) { const R = int(r, 2, 15), area = r() < .5;
      return num(area ? [`r = ${R}. Площадь круга S = kπ. Найди k`, `r = ${R}. Дөңгелек ауданы S = kπ. k-ны тап`, `r = ${R}. Circle area S = kπ. Find k`] : [`r = ${R}. Длина окружности C = kπ. Найди k`, `r = ${R}. Шеңбер ұзындығы C = kπ. k-ны тап`, `r = ${R}. Circumference C = kπ. Find k`], area ? R * R : 2 * R, [[area ? 2 * R : R * R, 'areaPerim']], [area ? `S = πr²` : `C = 2πr`]); },
    similar(r) { const a = int(r, 2, 9), k = int(r, 2, 5), b = int(r, a + 1, a + 8);
      return num([`Подобные треугольники: стороне ${a} соответствует ${a * k}. Какая сторона соответствует ${b}?`, `Ұқсас үшбұрыштар: ${a} қабырғасына ${a * k} сәйкес. ${b} қабырғасына қайсысы сәйкес?`, `Similar triangles: side ${a} matches ${a * k}. What matches ${b}?`], b * k, [[b + a * k - a, 'addScale']], [`k = ${a * k}/${a} = ${k}`, `${b}·${k}`]); },
    coord(r) { const [a, b, c] = pick(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]), x = int(r, -6, 6), y = int(r, -6, 6);
      return num([`Расстояние между (${x}; ${y}) и (${x + a}; ${y + b})?`, `(${x}; ${y}) мен (${x + a}; ${y + b}) арасы?`, `Distance between (${x}; ${y}) and (${x + a}; ${y + b})?`], c, [[a + b, 'pythSum']], [`√(${a}² + ${b}²)`]); },
    parabola(r) { const h = nz(r, -8, 8), k = int(r, -9, 9), b = -2 * h, c = h * h + k, askY = r() < .5, eq = `y = x² ${sg(b)}x ${sg(c)}`;
      return num(askY ? [`${eq}. Наименьшее значение y?`, `${eq}. y-тің ең кіші мәні?`, `${eq}. Smallest value of y?`] : [`${eq}. Абсцисса вершины?`, `${eq}. Төбесінің абсциссасы?`, `${eq}. x of the vertex?`], askY ? k : h, [[askY ? c : -h, 'sign']], [`x₀ = −b/2a = ${h}`, `y₀ = ${k}`]); },
    quadineq(r) { const a = int(r, -8, 3), b = a + int(r, 2, 8), less = r() < .5, q = `(x ${sg(-a)})(x ${sg(-b)}) ${less ? '<' : '>'} 0`;
      const inside = `(${a}; ${b})`, outside = `(−∞; ${a}) ∪ (${b}; +∞)`;
      return choice(['Реши:', 'Шеш:', 'Solve:'].map(h => `${h} ${q}`), less ? inside : outside, [less ? outside : inside, `(−∞; ${a})`, `(${b}; +∞)`], [`x₁ = ${a}, x₂ = ${b}`]); },
    rateq(r) { const x = nz(r, -9, 12), d = int(r, 1, 9), k = int(r, 2, 6), den = x === d ? d + 1 : d, n = k * (x - den);
      return num(['Реши:', 'Шеш:', 'Solve:'].map(h => `${h} ${n} / (x − ${den}) = ${k}`), x, [[n / k, 'transfer']], [`x ≠ ${den}`, `x − ${den} = ${n} : ${k}`]); },
    nonlin(r) { const x = int(r, 1, 9), y = int(r, 1, 9), hi = Math.max(x, y);
      return num([`x + y = ${x + y}, xy = ${x * y}. Больший из x и y?`, `x + y = ${x + y}, xy = ${x * y}. x пен y-тің үлкені?`, `x + y = ${x + y}, xy = ${x * y}. The larger of x and y?`], hi, [[x + y, 'noDivide']], [`t² − ${x + y}t + ${x * y} = 0`, `t = ${x}; ${y}`]); },
    sysineq(r) { const a = int(r, -9, 3), b = a + int(r, 3, 9);
      return num([`Сколько целых чисел: ${a} < x < ${b}?`, `${a} < x < ${b} аралығында неше бүтін сан бар?`, `How many integers satisfy ${a} < x < ${b}?`], b - a - 1, [[b - a, 'ends'], [b - a + 1, 'ends']], [`${b} − ${par(a)} − 1`]); },
    trigid(r) { const [s, c, h] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]);
      return num([`sin a = ${s}/${h}, a — острый угол. cos a = ?`, `sin a = ${s}/${h}, a — сүйір бұрыш. cos a = ?`, `sin a = ${s}/${h}, a is acute. cos a = ?`], `${c}/${h}`, [[`${h - s}/${h}`, 'noSquare']], [`cos²a = 1 − (${s}/${h})² = ${c * c}/${h * h}`]); },
    trigeq(r) { const [eq, v] = pick(r, [['sin x = 1/2', 30], ['cos x = 1/2', 60], ['tg x = 1', 45], ['sin x = 1', 90], ['cos x = 0', 90], ['sin x = √3/2', 60], ['cos x = √3/2', 30], ['cos x = −1', 180]]), k = int(r, 1, 2);
      const q = k === 1 ? eq : eq.replace('x', '2x');
      return num([`${q}. Наименьший положительный корень (в градусах)?`, `${q}. Ең кіші оң түбірі (градуспен)?`, `${q}. Smallest positive root (degrees)?`], v / k, [[v * k, 'period']], [k === 1 ? `x = ${v}°` : `2x = ${v}°`]); },
    irrat(r) { const b = int(r, 2, 9), k = int(r, 1, 8), x = b * b - k;
      return num(['Реши:', 'Шеш:', 'Solve:'].map(h => `${h} √(x + ${k}) = ${b}`), x, [[b - k, 'noSquare']], [`x + ${k} = ${b * b}`]); },
    logeq(r) { const a = pick(r, [2, 3, 5]), n = int(r, 2, a === 2 ? 6 : 3), k = int(r, 1, 9);
      return num(['Реши:', 'Шеш:', 'Solve:'].map(h => `${h} log_${a}(x − ${k}) = ${n}`), a ** n + k, [[a * n + k, 'powMul']], [`x − ${k} = ${a}^${n} = ${a ** n}`]); },
    expineq(r) { const a = pick(r, [2, 3, 5]), n = int(r, 2, 4), s = pick(r, ['>', '<']), o = s === '>' ? '<' : '>';
      return choice(['Реши:', 'Шеш:', 'Solve:'].map(h => `${h} ${a}^x ${s} ${a ** n}`), `x ${s} ${n}`, [`x ${o} ${n}`, `x ${s} ${a ** n}`, `x ${s} ${n + 1}`], [`${a ** n} = ${a}^${n}`]); },
    extremum(r) { const h = nz(r, -6, 6), a = int(r, 1, 4), c = int(r, -9, 9), b = -2 * a * h;
      return num([`f(x) = ${a}x² ${sg(b)}x ${sg(c)}. Точка минимума x = ?`, `f(x) = ${a}x² ${sg(b)}x ${sg(c)}. Минимум нүктесі x = ?`, `f(x) = ${a}x² ${sg(b)}x ${sg(c)}. Minimum point x = ?`], h, [[-h, 'sign'], [-b / a, 'noDivide']], [`f′(x) = ${2 * a}x ${sg(b)} = 0`]); },
    stereo(r) { const [a, b, c, d] = pick(r, [[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [2, 6, 9, 11]]), k = int(r, 1, 4);
      return num([`Параллелепипед ${a * k} × ${b * k} × ${c * k}. Диагональ?`, `${a * k} × ${b * k} × ${c * k} параллелепипед. Диагоналі?`, `Box ${a * k} × ${b * k} × ${c * k}. Diagonal?`], d * k, [[(a + b + c) * k, 'pythSum']], [`d² = ${a * k}² + ${b * k}² + ${c * k}²`]); },
    vectors(r) { const v = () => [nz(r, -6, 6), nz(r, -6, 6), nz(r, -6, 6)], a = v(), b = v(), d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      return num(['Найди a·b:', 'a·b-ны тап:', 'Find a·b:'].map(h => `${h} a(${a.join('; ')}), b(${b.join('; ')})`), d, [[a.reduce((s, x, i) => s + x + b[i], 0), 'dotSum']], [a.map((x, i) => `${par(x)}·${par(b[i])}`).join(' + ')]); },
    series(r) { const b = int(r, 1, 12), m = int(r, 2, 5);
      return num([`Сумма ряда: b₁ = ${b}, q = 1/${m}`, `Қатар қосындысы: b₁ = ${b}, q = 1/${m}`, `Sum of the series: b₁ = ${b}, q = 1/${m}`], frac(b * m, m - 1), [[frac(b * m, m + 1), 'sign']], [`S = ${b} / (1 − 1/${m})`]); },
    diffeq(r) { const k = nz(r, -5, 6), C = int(r, 2, 9);
      return num([`y′ = ${k}y, y(0) = ${C}. Чему равно y′(0)?`, `y′ = ${k}y, y(0) = ${C}. y′(0) неге тең?`, `y′ = ${k}y, y(0) = ${C}. What is y′(0)?`], k * C, [[C, 'noDeriv']], [`y′(0) = ${k}·${C}`]); },
    bayes(r) { const p = pick(r, [10, 20, 25, 50]), tp = pick(r, [80, 90]), fp = pick(r, [10, 20]), a = p * tp, b = (100 - p) * fp;
      return num([`Болезнь у ${p}%. Тест: ${tp}% верных плюсов, ${fp}% ложных. P(болен | плюс)?`, `Ауру ${p}%. Тест: шын оң ${tp}%, жалған оң ${fp}%. P(ауру | оң)?`, `Prevalence ${p}%. True positive ${tp}%, false positive ${fp}%. P(ill | positive)?`], frac(a, a + b), [[frac(tp, 100), 'baseRate']], [`${p}·${tp} / (${p}·${tp} + ${100 - p}·${fp})`]); },
    complex(r) { const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]), s = pick(r, [1, -1]);
      return num([`|${s * a} + ${b}i| = ?`, `|${s * a} + ${b}i| = ?`, `|${s * a} + ${b}i| = ?`], c, [[a + b, 'pythSum']], [`√(${a}² + ${b}²)`]); }
  });
  function par(n) { return n < 0 ? `(${n})` : String(n); }
  if (typeof module !== 'undefined') module.exports = Gen;
})(this);
