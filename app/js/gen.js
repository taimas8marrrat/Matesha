/* Task generators. Every answer is computed by code, so it is correct by construction and tasks never run out.
   A task: {q, a, type:'num'|'set'|'choice', wrong:[[value, mistakeKey]], steps:[...], options?}
   q and steps are a string (pure maths) or [ru, kk, en]. */
(function (root) {
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const nz = (r, a, b) => int(r, a, b) || 1;
  const pick = (r, list) => list[int(r, 0, list.length - 1)];
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const frac = (n, d) => { const g = gcd(n, d) || 1; n /= g; d /= g; if (d < 0) { n = -n; d = -d; } return d === 1 ? String(n) : `${n}/${d}`; };
  const sg = n => (n < 0 ? `− ${-n}` : `+ ${n}`);
  const par = n => (n < 0 ? `(${n})` : String(n));
  const kx = (k, v = 'x') => (k === 1 ? v : k === -1 ? '−' + v : `${k}${v}`);
  const num = (q, a, wrong = [], steps = []) => ({ type: 'num', q, a: String(a), wrong: wrong.map(([v, k]) => [String(v), k]), steps });
  const choice = (q, a, others, steps = []) => ({ type: 'choice', q, a, wrong: others.map(v => [v, 'other']), steps });
  const solve = ['Реши:', 'Шеш:', 'Solve:'];
  const calc = ['Вычисли:', 'Есепте:', 'Calculate:'];
  const t = (head, body) => head.map(h => `${h} ${body}`);

  const G = {
    order(r) { const a = int(r, 2, 30), b = int(r, 2, 9), c = int(r, 2, 9);
      return num(t(calc, `${a} + ${b} · ${c}`), a + b * c, [[(a + b) * c, 'order']], [`${b} · ${c} = ${b * c}`, `${a} + ${b * c} = ${a + b * c}`]); },
    muldiv(r) { const b = int(r, 3, 9), q = int(r, 12, 99);
      return r() < .5 ? num(t(calc, `${q} · ${b}`), q * b, [[q * b + 10, 'carry']], [`${q - q % 10}·${b} + ${q % 10}·${b} = ${q * b}`])
        : num(t(calc, `${q * b} : ${b}`), q, [[q + 1, 'slip']], [`${q} · ${b} = ${q * b}`]); },
    rect(r) { const a = int(r, 3, 25), b = int(r, 2, a), area = r() < .5;
      return num(area ? [`Площадь прямоугольника ${a} × ${b}?`, `${a} × ${b} тіктөртбұрышының ауданы?`, `Area of a ${a} × ${b} rectangle?`]
        : [`Периметр прямоугольника ${a} × ${b}?`, `${a} × ${b} тіктөртбұрышының периметрі?`, `Perimeter of a ${a} × ${b} rectangle?`],
        area ? a * b : 2 * (a + b), [[area ? 2 * (a + b) : a * b, 'areaPerim']], [area ? `S = ${a}·${b}` : `P = 2·(${a}+${b})`]); },
    fracAdd(r) { const b = int(r, 2, 9), d = int(r, 2, 9), a = int(r, 1, b), c = int(r, 1, d);
      return num(t(calc, `${a}/${b} + ${c}/${d}`), frac(a * d + c * b, b * d), [[frac(a + c, b + d), 'addDenom']], [`${a * d}/${b * d} + ${c * b}/${b * d} = ${a * d + c * b}/${b * d}`]); },
    fracMul(r) { const a = int(r, 1, 9), b = int(r, 2, 9), c = int(r, 1, 9), d = int(r, 2, 9), div = r() < .5;
      const res = div ? frac(a * d, b * c) : frac(a * c, b * d);
      return num(t(calc, `${a}/${b} ${div ? ':' : '·'} ${c}/${d}`), res, [[div ? frac(a * c, b * d) : frac(a * d, b * c), 'flip']], [div ? `${a}/${b} · ${d}/${c} = ${res}` : `(${a}·${c})/(${b}·${d}) = ${res}`]); },
    decimals(r) { const a = int(r, 11, 999), b = int(r, 11, 999);
      return num(t(calc, `${a / 10} + ${b / 100}`), (a * 10 + b) / 100, [[(a + b) / 100, 'place']], [`${(a / 10).toFixed(2)} + ${(b / 100).toFixed(2)}`]); },
    percent(r) { const p = pick(r, [5, 10, 15, 20, 25, 30, 40, 50, 75]), n = int(r, 2, 40) * 20, up = r() < .4;
      return up ? num([`Цена ${n} ₸ выросла на ${p}%. Новая цена?`, `${n} ₸ баға ${p}%-ға өсті. Жаңа баға?`, `A price of ${n} ₸ rose by ${p}%. New price?`], n + n * p / 100, [[n + p, 'pctAsNum']], [`${n} · ${(100 + p) / 100}`])
        : num([`Найди ${p}% от ${n}`, `${n} санының ${p}%-ын тап`, `Find ${p}% of ${n}`], n * p / 100, [[n - p, 'pctAsNum']], [`${n} · ${p}/100`]); },
    ratio(r) { const a = int(r, 2, 9), b = int(r, 2, 9), k = int(r, 2, 12);
      return num(t(solve, `${a} : ${b} = x : ${b * k}`), a * k, [[frac(b * b * k, a), 'cross']], [`x = ${a} · ${b * k} / ${b} = ${a * k}`]); },
    signed(r) { const a = nz(r, -20, 20), b = nz(r, -20, 20), c = nz(r, -9, 9);
      return num(t(calc, `${a} − ${par(b)} · ${par(c)}`), a - b * c, [[a + b * c, 'sign']], [`${par(b)} · ${par(c)} = ${b * c}`, `${a} − ${par(b * c)} = ${a - b * c}`]); },
    linear(r) { const k = int(r, 2, 9), x = nz(r, -12, 12), b = nz(r, -20, 20), c = k * x + b;
      return num(t(solve, `${k}x ${sg(b)} = ${c}`), x, [[frac(c + b, k), 'transfer'], [c - b, 'noDivide']], [`${k}x = ${c} − ${par(b)} = ${c - b}`, `x = ${c - b} : ${k} = ${x}`]); },
    powers(r) { const a = int(r, 2, 5), m = int(r, 2, 6), n = int(r, 2, 6);
      return num([`${a}^${m} · ${a}^${n} = ${a}^x. Найди x`, `${a}^${m} · ${a}^${n} = ${a}^x. x-ті тап`, `${a}^${m} · ${a}^${n} = ${a}^x. Find x`], m + n, [[m * n, 'powMul']], [`x = ${m} + ${n}`]); },
    brackets(r) { const a = nz(r, -9, 9), b = nz(r, -9, 9);
      return num([`(x ${sg(a)})(x ${sg(b)}) = x² + px + q. Найди p`, `(x ${sg(a)})(x ${sg(b)}) = x² + px + q. p-ны тап`, `(x ${sg(a)})(x ${sg(b)}) = x² + px + q. Find p`], a + b, [[a * b, 'pq']], [`p = ${a} + ${par(b)}`, `q = ${a} · ${par(b)}`]); },
    squares(r) { const b = int(r, 1, 9), a = b + int(r, 10, 60);
      return num(t(calc, `${a}² − ${b}²`), a * a - b * b, [[(a - b) ** 2, 'diffSq']], [`(${a} − ${b})(${a} + ${b}) = ${a - b} · ${a + b}`]); },
    linfun(r) { const k = nz(r, -6, 6), b = nz(r, -9, 9), x = nz(r, -8, 8);
      return num([`y = ${kx(k)} ${sg(b)}. Найди y при x = ${x}`, `y = ${kx(k)} ${sg(b)}. x = ${x} болғанда y-ті тап`, `y = ${kx(k)} ${sg(b)}. Find y when x = ${x}`], k * x + b, [[k * x - b, 'sign'], [k + x + b, 'order']], [`y = ${k}·${par(x)} ${sg(b)}`]); },
    system(r) { const x = int(r, -9, 9), y = int(r, -9, 9);
      return num([`x + y = ${x + y}, x − y = ${x - y}. Найди x`, `x + y = ${x + y}, x − y = ${x - y}. x-ті тап`, `x + y = ${x + y}, x − y = ${x - y}. Find x`], x, [[y, 'otherVar'], [2 * x, 'noDivide']], [`2x = ${x + y} + ${par(x - y)} = ${2 * x}`]); },
    angles(r) { const a = int(r, 20, 90), b = int(r, 20, 80);
      return num([`Два угла треугольника: ${a}° и ${b}°. Третий?`, `Үшбұрыштың екі бұрышы: ${a}° және ${b}°. Үшіншісі?`, `Two angles of a triangle are ${a}° and ${b}°. The third?`], 180 - a - b, [[360 - a - b, 'angleSum']], [`180° − ${a}° − ${b}°`]); },
    quad(r) { const x = nz(r, -9, 9); let y = nz(r, -9, 9); if (y === x) y = x === 9 ? -9 : x + 1; if (!y) y = 2;
      const p = -(x + y), q = x * y, eq = `x² ${p ? sg(p).replace(/ 1$/, ' ') + 'x' : ''} ${sg(q)} = 0`.replace(/\s+/g, ' ');
      return { type: 'set', q: ['Найди оба корня (через ;): ', 'Екі түбірді тап (; арқылы): ', 'Find both roots (use ;): '].map(h => h + eq), a: `${Math.min(x, y)};${Math.max(x, y)}`,
        wrong: [[`${Math.min(-x, -y)};${Math.max(-x, -y)}`, 'vieta']], steps: [`x₁ + x₂ = ${-p}, x₁ · x₂ = ${q}`, `x = ${x}; ${y}`] }; },
    roots(r) { const a = int(r, 2, 15), b = int(r, 2, 7);
      return num(t(calc, `√${a * a * b * b}`), a * b, [[a * a * b * b / 2, 'halfRoot']], [`${a * b}² = ${a * a * b * b}`]); },
    pythag(r) { const [a, b, c] = pick(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = int(r, 1, 4);
      return num([`Катеты ${a * k} и ${b * k}. Гипотенуза?`, `Катеттері ${a * k} және ${b * k}. Гипотенуза?`, `Legs ${a * k} and ${b * k}. Hypotenuse?`], c * k, [[(a + b) * k, 'pythSum']], [`c² = ${a * k}² + ${b * k}² = ${(c * k) ** 2}`]); },
    ineq(r) { const k = int(r, 2, 9), x = int(r, -9, 9), neg = r() < .5, c = neg ? -k * x : k * x, s = neg ? '<' : '>';
      return choice(t(solve, `${neg ? '−' : ''}${k}x > ${c}`), `x ${s} ${x}`, [`x ${neg ? '>' : '<'} ${x}`, `x ${s} ${-x || 1}`, `x ${neg ? '>' : '<'} ${-x || -1}`], [neg ? `: (−${k}) → ${s}` : `: ${k}`]); },
    arith(r) { const a = int(r, -10, 20), d = nz(r, -6, 9), n = int(r, 8, 30);
      return num([`Арифм. прогрессия: a₁ = ${a}, d = ${d}. Найди a${n}`, `Арифметикалық прогрессия: a₁ = ${a}, d = ${d}. a${n}-ді тап`, `Arithmetic progression: a₁ = ${a}, d = ${d}. Find a${n}`], a + (n - 1) * d, [[a + n * d, 'offByOne']], [`a₁ + (n−1)d = ${a} + ${n - 1}·${par(d)}`]); },
    geom(r) { const b = int(r, 1, 5), q = pick(r, [2, 3]), n = int(r, 4, 6);
      return num([`Геом. прогрессия: b₁ = ${b}, q = ${q}. Найди b${n}`, `Геометриялық прогрессия: b₁ = ${b}, q = ${q}. b${n}-ді тап`, `Geometric progression: b₁ = ${b}, q = ${q}. Find b${n}`], b * q ** (n - 1), [[b * q ** n, 'offByOne']], [`${b} · ${q}^${n - 1}`]); },
    prob(r) { const w = int(r, 2, 9), k = int(r, 2, 9);
      return num([`В мешке белых шаров: ${w}, чёрных: ${k}. P(белый)?`, `Қапта ${w} ақ, ${k} қара шар бар. P(ақ)?`, `A bag has ${w} white and ${k} black balls. P(white)?`], frac(w, w + k), [[frac(w, k), 'probRatio']], [`${w} / (${w} + ${k})`]); },
    stats(r) { const m = int(r, 6, 40), d1 = int(r, 1, 5), d2 = int(r, 1, 5), set = [m - d1, m + d2, m, m - d2, m + d1].join(', ');
      return num([`Среднее чисел: ${set}`, `Сандардың арифметикалық ортасы: ${set}`, `Mean of: ${set}`], m, [[m * 5, 'noDivide']], [`${m * 5} : 5`]); },
    trig(r) { const [f, v] = pick(r, [['sin 30°', '1/2'], ['cos 60°', '1/2'], ['sin 45°', '√2/2'], ['cos 30°', '√3/2'], ['tg 45°', '1'], ['sin 90°', '1'], ['cos 90°', '0'], ['sin 60°', '√3/2']]);
      return choice(t(calc, f), v, ['0', '1/2', '√2/2', '√3/2', '1'].filter(x => x !== v).slice(0, 4)); },
    logs(r) { const a = pick(r, [2, 3, 5]), n = int(r, 2, a === 2 ? 8 : 4);
      return num(t(calc, `log_${a}(${a ** n})`), n, [[a ** n / a, 'logDiv']], [`${a}^${n} = ${a ** n}`]); },
    expeq(r) { const a = pick(r, [2, 3, 5]), x = int(r, 1, 4), s = int(r, 1, 3);
      return num(t(solve, `${a}^(x + ${s}) = ${a ** (x + s)}`), x, [[x + s, 'shift']], [`x + ${s} = ${x + s}`]); },
    deriv(r) { const a = nz(r, -7, 7), n = int(r, 2, 4), b = nz(r, -9, 9), x = int(r, 1, 3);
      return num([`f(x) = ${kx(a)}^${n} ${sg(b)}x. Найди f′(${x})`, `f(x) = ${kx(a)}^${n} ${sg(b)}x. f′(${x})-ті тап`, `f(x) = ${kx(a)}^${n} ${sg(b)}x. Find f′(${x})`], a * n * x ** (n - 1) + b, [[a * x ** n + b * x, 'noDeriv'], [a * n * x ** (n - 1), 'lostTerm']], [`f′(x) = ${a * n}x^${n - 1} ${sg(b)}`]); },
    integral(r) { const k = int(r, 1, 6), b = int(r, 1, 6), c = int(r, 0, 9);
      return num(t(calc, `∫₀^${b} (${2 * k}x + ${c}) dx`), k * b * b + c * b, [[2 * k * b + c, 'noInteg']], [`F(x) = ${k}x² + ${c}x`, `F(${b}) − F(0)`]); },
    volume(r) { const R = int(r, 2, 9), h = int(r, 2, 12);
      return num([`Цилиндр: r = ${R}, h = ${h}. V = kπ. Найди k`, `Цилиндр: r = ${R}, h = ${h}. V = kπ. k-ны тап`, `Cylinder: r = ${R}, h = ${h}. V = kπ. Find k`], R * R * h, [[2 * R * h, 'areaPerim']], [`V = πr²h`]); },
    limit(r) { const a = int(r, 2, 9);
      return num(t(calc, `lim(x→${a}) (x² − ${a * a}) / (x − ${a})`), 2 * a, [[0, 'zeroZero']], [`(x−${a})(x+${a})/(x−${a}) = x + ${a}`]); },
    chain(r) { const k = int(r, 2, 6), b = nz(r, -5, 5), n = int(r, 2, 4);
      return num([`f(x) = (${k}x ${sg(b)})^${n}. Найди f′(0)`, `f(x) = (${k}x ${sg(b)})^${n}. f′(0)-ді тап`, `f(x) = (${k}x ${sg(b)})^${n}. Find f′(0)`], n * k * b ** (n - 1), [[n * b ** (n - 1), 'chainInner']], [`f′ = ${n}·(${k}x ${sg(b)})^${n - 1}·${k}`]); },
    det(r) { const [a, b, c, d] = [0, 0, 0, 0].map(() => nz(r, -9, 9));
      return num(t(calc, `det [${a} ${b}; ${c} ${d}]`), a * d - b * c, [[a * d + b * c, 'sign']], [`${a}·${par(d)} − ${par(b)}·${par(c)}`]); },
    comb(r) { const n = int(r, 5, 10), k = int(r, 2, 3); let c = 1, ar = 1; for (let i = 0; i < k; i++) { c = c * (n - i) / (i + 1); ar *= n - i; }
      return num([`Сколькими способами выбрать ${k} из ${n} (порядок не важен)?`, `${n} ішінен ${k}-ды неше тәсілмен таңдауға болады (реті маңызды емес)?`, `In how many ways can you choose ${k} of ${n} (order does not matter)?`], c, [[ar, 'ordered']], [`C(${n},${k}) = ${ar} / ${k}!`]); },
    expect(r) { const a = int(r, 1, 10) * 100, b = int(r, 1, 10) * 100, p = pick(r, [10, 20, 25, 50, 75]);
      return num([`Выигрыш ${a} с вероятностью ${p}%, иначе −${b}. Матожидание?`, `${p}% ықтималдықпен ${a} ұтыс, әйтпесе −${b}. Математикалық күтім?`, `Win ${a} with probability ${p}%, else −${b}. Expected value?`], (a * p - b * (100 - p)) / 100, [[(a - b) / 2, 'noWeights']], [`${a}·${p / 100} − ${b}·${(100 - p) / 100}`]); }
  };

  /* four or five options for tests: the real mistakes first, then close values */
  function options(task, n, r) {
    const set = new Set([task.a]);
    for (const [v] of task.wrong) if (set.size < n) set.add(v);
    const parts = task.a.split(';');
    for (let d = 1; set.size < n && d < 40; d++) for (const s of [d, -d]) if (set.size < n) {
      if (task.type === 'set') set.add(parts.map(x => +x + s).join(';'));
      else if (task.a.includes('/')) { const [p, q] = task.a.split('/').map(Number); if (p + s) set.add(frac(p + s, q)); }
      else if (!Number.isNaN(+task.a)) set.add(String(Math.round((+task.a + s) * 100) / 100));
    }
    const o = [...set];
    for (let i = o.length - 1; i > 0; i--) { const j = int(r, 0, i); [o[i], o[j]] = [o[j], o[i]]; }
    return o;
  }

  /* Russian noun after a number: pl(21, 'шар', 'шара', 'шаров') -> '21 шар' */
  const pl = (k, one, few, many) => { const m = Math.abs(k) % 100, d = m % 10; return `${k} ${m > 10 && m < 15 ? many : d === 1 ? one : d > 1 && d < 5 ? few : many}`; };
  const api = { G, options, frac, gcd, pl };
  if (typeof module !== 'undefined') module.exports = api; else root.Gen = api;
})(this);
