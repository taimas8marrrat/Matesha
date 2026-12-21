/* Sketchnote lessons, part 2: the next 12 topics by UNT points per hour (Value.profile + literacy).
   Same shape as lessons.js; each lesson: title, the idea as a picture, the rule, one example, the typical mistake. */
(function (root) {
  const SL = typeof module !== 'undefined' ? require('./lessons.js') : root.SketchLessons;
  const PI = Math.PI;
  /* shared blocks */
  const head = (B, T, title, sub) => { B.step(110); let fs = 30; while (fs > 18 && B.width(T(title), fs) > 260) fs -= 2; B.ribbon(T(title), 180, 52, fs); if (sub) B.text(T(sub), 180, 124, { size: 28, bold: 1, align: 'center' }); };
  const fit = (B, s, size, w) => { while (size > 19 && B.width(s, size) > w) size -= 1; return size; };
  const example = (B, T, y, lines, size = 27) => {
    const h = 40 + lines.length * 42; B.box(30, y, 300, h); B.ribbon(T(['Пример', 'Мысал', 'Example']), 180, y + 3, 24, { col: 'g1' });
    lines.forEach((s, i) => { const last = i === lines.length - 1, yy = y + 64 + i * 42; B.text(s, 180, yy, { size: fit(B, s, last ? size + 2 : size, 272), bold: last ? 1 : 0, align: 'center' }); if (last) B.loop(180, yy - 9, Math.min(140, B.width(s, size + 2) / 2 + 18), 22); });
    return y + h;
  };
  const trap = (B, T, y, main, note) => { B.step(y); B.warn(54, y - 8); const m = typeof main === 'string' ? main : T(main); B.text(m, 92, y + 2, { size: fit(B, m, 27, 258), bold: 1 }); if (note) B.text(T(note), 92, y + 34, { size: fit(B, T(note), 22, 258) }); };
  const axes = (B, ox, oy, x0, x1, y0, y1) => { B.ink([[ox + x0, oy], [ox + x1, oy]], { w: 1.4, col: 'note', d: 0.2 }); B.ink([[ox, oy - y0], [ox, oy - y1]], { w: 1.4, col: 'note', d: 0.2 }); };
  const ellipse = (cx, cy, rx, ry, a0 = 0, a1 = 2 * PI) => { const P = []; for (let i = 0; i <= 36; i++) { const a = a0 + (a1 - a0) * i / 36; P.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return P; };

  const L = [];
  L.push({ id: 'sysineq', topics: ['sysineq'], height: 860, title: ['Системы неравенств', 'Теңсіздіктер жүйесі', 'Systems of inequalities'], traps: { ends: 4, read: 3 },
    draw(B, l) { const T = a => a[l] || a[0], { S } = B;
      head(B, T, this.title);
      B.ink([[132, 108], [124, 112], [124, 128], [116, 134], [124, 140], [124, 156], [132, 160]], { w: 2, d: 0.3 });
      B.text('x > −3', 140, 126, { size: 30, bold: 1 }); B.text('x ≤ 2', 140, 160, { size: 30, bold: 1 });
      B.step(260); const ox = 180, u = 30, y = 270, X = v => ox + v * u;
      B.ink([[X(-5.4), y], [X(4.4), y]], { w: 2, d: 0.4 });
      [-3, 2].forEach(v => B.text(String(v).replace('-', '−'), X(v), y + 34, { size: 24, bold: 1, align: 'center' }));
      B.marker([[X(-3), y - 30], [X(4.4), y - 30], [X(4.4), y - 8], [X(-3), y - 8]], { col: 'g2', d: 0.3 });
      B.marker([[X(-5.4), y + 8], [X(2), y + 8], [X(2), y + 30], [X(-5.4), y + 30]], { col: 'g2', d: 0.3 });
      B.marker([[X(-3), y - 8], [X(2), y - 8], [X(2), y + 8], [X(-3), y + 8]], { col: 'acc', d: 0.3 });
      B.ink(S.circle(X(-3), y, 6), { w: 2.2, d: 0.15 }); B.dots([[X(2), y]], 6);
      B.step(400); B.text('x ∈ (−3; 2]', 180, 395, { size: 34, bold: 1, align: 'center' }); B.loop(180, 385, 92, 26);
      B.text(T(['ответ — где штриховки совпали', 'жауабы — штрихтар қабаттасқан жер', 'the answer is where both shadings meet']), 180, 440, { size: 22, align: 'center' });
      B.step(590); example(B, T, 500, ['−7 < x < −1', '−6, −5, −4, −3, −2', T(['5 чисел', '5 сан', '5 numbers'])]);
      trap(B, T, 760, ['( ) — конец не входит', '( ) — шеткі сан кірмейді', '( ) — the end is out'], ['[ ] — входит, кружок закрашен', '[ ] — кіреді, дөңгелек боялған', '[ ] — the end is in, filled dot']);
    } });

  L.push({ id: 'sysexp', topics: ['sysexp'], height: 820, title: ['Показатели и логарифмы', 'Көрсеткіш пен логарифм', 'Exponents and logs'], traps: { noDivide: 3, read: 3 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title);
      B.text('log₂ 8 = 3', 92, 130, { size: 32, bold: 1, align: 'center' }); B.fat(178, 120, 214, 120, { w: 10 }); B.text('2³ = 8', 276, 130, { size: 32, bold: 1, align: 'center' });
      B.text(T(['логарифм — это показатель', 'логарифм — дәреже көрсеткіші', 'a log is an exponent']), 180, 170, { size: 22, align: 'center' });
      B.step(280); B.text('2ˣ · 2ʸ = 2ˣ⁺ʸ', 180, 250, { size: 32, bold: 1, align: 'center' });
      B.text('log x + log y = log xy', 180, 300, { size: 28, bold: 1, align: 'center' });
      B.text(T(['основания равны → равны показатели', 'негіздер тең → көрсеткіштер тең', 'same base → same exponents']), 180, 342, { size: 21, align: 'center' });
      B.step(520); example(B, T, 400, ['2ˣ · 2ʸ = 2⁹,  x − y = 3', 'x + y = 9,  x − y = 3', '2x = 12', 'x = 6'], 26);
      trap(B, T, 720, '2x = 12  →  x = 6', ['раздели и ответь на вопрос', 'бөл де, сұраққа жауап бер', 'divide, then answer the question']);
    } });

  L.push({ id: 'rounds', topics: ['rounds'], height: 880, title: ['Цилиндр и шар', 'Цилиндр мен шар', 'Cylinder and sphere'], traps: { formula: 4, halfRoot: 3 },
    draw(B, l) { const T = a => a[l] || a[0], { S } = B;
      head(B, T, this.title);
      B.step(250); const cx = 90, top = 160, bot = 300;
      B.marker([[cx - 50, top], [cx + 50, top], [cx + 50, bot], [cx - 50, bot]], { col: 'g1', d: 0.3 });
      B.ink(ellipse(cx, top, 50, 14), { w: 2.2, d: 0.3 }); B.ink([[cx - 50, top], [cx - 50, bot]], { w: 2.2, d: 0.2 }); B.ink([[cx + 50, top], [cx + 50, bot]], { w: 2.2, d: 0.2 });
      B.ink(ellipse(cx, bot, 50, 14, 0, PI), { w: 2.2, d: 0.2 }); B.ink(ellipse(cx, bot, 50, 14, PI, 2 * PI), { w: 1.4, dash: [5, 5], col: 'note', d: 0.2 });
      B.fat(150, 230, 185, 230, { w: 10 });
      B.marker([[200, 175], [335, 175], [335, 285], [200, 285]], { col: 'acc', d: 0.3 }); B.ink(S.rect(200, 175, 135, 110, 2), { w: 2.2, d: 0.3 });
      B.text('2πr', 268, 168, { size: 24, bold: 1, align: 'center' }); B.text('h', 345, 236, { size: 24, bold: 1 });
      B.text(T(['S бок = 2πrh', 'S бүйір = 2πrh', 'S side = 2πrh']), 180, 350, { size: 30, bold: 1, align: 'center' });
      B.step(470); B.ink(B.S.circle(90, 470, 55), { w: 2.4, d: 0.4 }); B.marker(B.S.circle(90, 470, 54), { col: 'g1', d: 0.3 }); B.ink(ellipse(90, 470, 55, 15, 0, PI), { w: 1.6, d: 0.2 }); B.ink(ellipse(90, 470, 55, 15, PI, 2 * PI), { w: 1.2, dash: [5, 5], col: 'note', d: 0.2 });
      B.text('S = 4πr²', 170, 455, { size: 32, bold: 1 }); B.text('V = 4/3 · πr³', 170, 500, { size: 28 });
      B.step(650); example(B, T, 560, ['r = 5', 'S = 4π · 25', 'S = 100π']);
      trap(B, T, 800, ['4πr², а не πr²', 'πr² емес, 4πr²', '4πr², not πr²'], ['сфера = 4 круга того же радиуса', 'сфера = радиусы бірдей 4 дөңгелек', 'a sphere = 4 circles of its radius']);
    } });

  L.push({ id: 'trig', topics: ['trig'], height: 900, title: ['Синус и косинус', 'Синус пен косинус', 'Sine and cosine'], traps: { flip: 4, formula: 3, other: 2 },
    draw(B, l) { const T = a => a[l] || a[0], { S } = B;
      head(B, T, this.title);
      B.step(250); const ox = 130, oy = 320, R = 130, a = PI / 6, px = ox + R * Math.cos(a), py = oy - R * Math.sin(a);
      axes(B, ox, oy, -20, R + 30, -20, R + 20); B.ink(S.circle(ox, oy, R, -PI / 2 - 0.1, 0.1), { w: 1.6, col: 'note', d: 0.4 });
      B.ink([[ox, oy], [px, py]], { w: 2.4, d: 0.3 }); B.text('1', (ox + px) / 2 - 8, (oy + py) / 2 - 8, { size: 24, bold: 1 });
      B.swash([[ox, oy], [px, oy]], { w: 7 }); B.ink([[px, py], [px, oy]], { w: 1.6, dash: [5, 5], d: 0.2 }); B.swash([[px + 4, oy], [px + 4, py]], { w: 7 });
      B.dots([[px, py]], 5); B.text('cos', (ox + px) / 2, oy + 30, { size: 24, bold: 1, align: 'center' }); B.text('sin', px + 12, (oy + py) / 2 + 6, { size: 24, bold: 1 }); B.text('30°', ox + 40, oy - 8, { size: 20 });
      B.step(440); B.text('0°   30°   45°   60°   90°', 180, 400, { size: 24, align: 'center' });
      B.text('sin:  √0  √1  √2  √3  √4', 180, 440, { size: 26, bold: 1, align: 'center' });
      B.text(T(['и всё делим на 2', 'бәрін 2-ге бөлеміз', 'then all over 2']), 180, 476, { size: 22, align: 'center' });
      B.text(T(['cos — тот же ряд справа налево', 'cos — сол қатар оңнан солға', 'cos: the same row right to left']), 180, 506, { size: 22, align: 'center' });
      B.step(650); example(B, T, 560, [T(['пандус 24 м, угол 30°', 'пандус 24 м, бұрыш 30°', 'ramp 24 m, angle 30°']), 'h = 24 · sin 30°', 'h = 12']);
      trap(B, T, 820, 'sin 30° = cos 60° = 1/2', ['против угла — sin, рядом — cos', 'бұрышқа қарсы — sin, жанында — cos', 'opposite the angle: sin, next to it: cos']);
    } });

  L.push({ id: 'stereo', topics: ['stereo'], height: 820, title: ['Диагональ параллелепипеда', 'Параллелепипед диагоналы', 'Diagonal of a box'], traps: { pythSum: 4, areaPerim: 3, formula: 3 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title);
      B.step(260); const x = 70, y = 340, w = 160, h = 110, dx = 60, dy = -50;
      const F = [[x, y], [x + w, y], [x + w, y - h], [x, y - h]], Bk = F.map(([a, b]) => [a + dx, b + dy]);
      B.marker([...F, F[0]], { col: 'g1', d: 0.3 }); B.ink([...F, F[0]], { w: 2.2, d: 0.4 });
      B.ink([F[3], Bk[3], Bk[2], F[2]], { w: 2.2, d: 0.3 }); B.ink([Bk[2], Bk[1], F[1]], { w: 2.2, d: 0.3 });
      B.ink([F[0], Bk[0], Bk[1]], { w: 1.2, dash: [5, 5], col: 'note', d: 0.3 }); B.ink([Bk[0], Bk[3]], { w: 1.2, dash: [5, 5], col: 'note', d: 0.2 });
      B.swash([F[0], Bk[2]], { w: 6, d: 0.5 }); B.text('d', x + w / 2 + 20, y - h / 2 + 4, { size: 28, bold: 1 });
      B.text('a', x + w / 2, y + 28, { size: 24, bold: 1, align: 'center' }); B.text('b', x + w + dx / 2 + 8, y + dy / 2 + 8, { size: 24, bold: 1 }); B.text('c', x - 22, y - h / 2, { size: 24, bold: 1 });
      B.step(420); B.text('d² = a² + b² + c²', 180, 415, { size: 34, bold: 1, align: 'center' });
      B.text(T(['это Пифагор два раза', 'бұл Пифагор екі рет', 'that is Pythagoras twice']), 180, 452, { size: 22, align: 'center' });
      B.step(590); example(B, T, 490, ['2 × 3 × 6', 'd² = 4 + 9 + 36 = 49', 'd = 7']);
      trap(B, T, 750, 'd ≠ a + b + c', ['сначала квадраты, потом корень', 'алдымен квадраттар, сосын түбір', 'squares first, then the root']);
    } });

  L.push({ id: 'volume', topics: ['volume'], height: 840, title: ['Объёмы тел', 'Денелердің көлемі', 'Volumes'], traps: { areaPerim: 4, formula: 4 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title);
      B.step(250); const cx = 95;
      [300, 260, 220, 180].forEach((y, i) => { B.marker(ellipse(cx, y, 55, 15), { col: i === 3 ? 'acc' : 'g1', d: 0.2 }); B.ink(ellipse(cx, y, 55, 15), { w: 1.8, d: 0.2 }); });
      B.ink([[cx - 55, 180], [cx - 55, 300]], { w: 2.2, d: 0.2 }); B.ink([[cx + 55, 180], [cx + 55, 300]], { w: 2.2, d: 0.2 });
      B.text(T(['V = S осн · h', 'V = S табан · h', 'V = S base · h']), 168, 230, { size: 28, bold: 1 });
      B.text(T(['слои основания', 'табан қабаттары', 'layers of the base']), 168, 262, { size: 20 });
      B.step(430); B.ink([[40, 470], [95, 360], [150, 470]], { w: 2.2, d: 0.4 }); B.ink(ellipse(95, 470, 55, 15, 0, PI), { w: 2, d: 0.2 }); B.ink(ellipse(95, 470, 55, 15, PI, 2 * PI), { w: 1.2, dash: [5, 5], col: 'note', d: 0.2 });
      B.marker([[40, 470], [95, 360], [150, 470]], { col: 'g1', d: 0.3 });
      B.text('V = 1/3 · S · h', 168, 420, { size: 28, bold: 1 }); B.text(T(['конус и пирамида', 'конус пен пирамида', 'cone and pyramid']), 168, 452, { size: 20 });
      B.step(620); example(B, T, 530, [T(['цилиндр: r = 3, h = 2', 'цилиндр: r = 3, h = 2', 'cylinder: r = 3, h = 2']), 'V = π · 9 · 2', 'V = 18π']);
      trap(B, T, 770, ['V = πr²h, а не 2πrh', 'V = πr²h, 2πrh емес', 'V = πr²h, not 2πrh'], ['2πrh — это боковая площадь', '2πrh — бүйір бетінің ауданы', '2πrh is the side area']);
    } });

  L.push({ id: 'powers', topics: ['powers'], height: 820, title: ['Степени', 'Дәрежелер', 'Powers'], traps: { powMul: 4 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title, ['2³ = 2 · 2 · 2', '2³ = 2 · 2 · 2', '2³ = 2 · 2 · 2']);
      B.step(260); B.text('2³ · 2²', 180, 210, { size: 32, bold: 1, align: 'center' });
      const xs = [60, 100, 140, 220, 260]; xs.forEach((x, i) => { B.ink(B.S.circle(x, 260, 17), { w: 2, d: 0.12 }); if (i > 2) B.marker(B.S.circle(x, 260, 16), { col: 'acc', d: 0.12 }); B.text('2', x, 269, { size: 24, bold: 1, align: 'center', d: 0.1 }); });
      B.text('= 2⁵', 310, 270, { size: 28, bold: 1 });
      B.text('aᵐ · aⁿ = aᵐ⁺ⁿ', 180, 330, { size: 32, bold: 1, align: 'center' });
      B.step(450); B.text('aᵐ : aⁿ = aᵐ⁻ⁿ', 180, 410, { size: 28, align: 'center' }); B.text('(aᵐ)ⁿ = aᵐⁿ', 180, 452, { size: 28, align: 'center' }); B.text('a⁰ = 1', 180, 494, { size: 28, align: 'center' });
      B.step(620); example(B, T, 540, ['4² · 4⁵ = 4ˣ', 'x = 2 + 5 = 7']);
      trap(B, T, 750, '2³ · 2² ≠ 2⁶', ['показатели складываем', 'көрсеткіштерді қосамыз', 'add the exponents']);
    } });

  L.push({ id: 'integral', topics: ['integral'], height: 900, title: ['Интеграл', 'Интеграл', 'Integral'], traps: { noInteg: 4, noDivide: 3 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title, ['площадь под графиком', 'график астындағы аудан', 'the area under a graph']);
      B.step(270); const ox = 90, oy = 360, u = 26;
      axes(B, ox, oy, -15, 7 * u, -15, 7 * u);
      B.marker([[ox, oy], [ox + 3 * u, oy - 6 * u], [ox + 3 * u, oy]], { col: 'acc', d: 0.4 });
      B.ink([[ox, oy], [ox + 3.4 * u, oy - 6.8 * u]], { w: 2.4, d: 0.3 }); B.text('y = 2x', ox + 3.6 * u, oy - 6.4 * u, { size: 22, bold: 1 });
      B.text('3', ox + 3 * u, oy + 24, { size: 22, bold: 1, align: 'center' }); B.text('S', ox + 2 * u, oy - u, { size: 26, bold: 1, align: 'center' });
      B.step(460); B.text('∫ f dx = F(b) − F(a)', 180, 440, { size: 32, bold: 1, align: 'center' });
      B.text(T(['F — первообразная: F′ = f', 'F — алғашқы функция: F′ = f', 'F is an antiderivative: F′ = f']), 180, 478, { size: 22, align: 'center' });
      B.step(640); example(B, T, 530, ['∫₀³ 2x dx', 'x² от 0 до 3: 9 − 0', 'S = 9']);
      B.text(T(['проверка: треугольник 3 · 6 : 2 = 9', 'тексеру: үшбұрыш 3 · 6 : 2 = 9', 'check: triangle 3 · 6 : 2 = 9']), 180, 730, { size: 21, align: 'center' });
      trap(B, T, 820, '2x  →  x²', ['сначала первообразная', 'алдымен алғашқы функция', 'antiderivative first']);
    } });

  L.push({ id: 'quadri', topics: ['quadri'], height: 840, title: ['Параллелограмм и трапеция', 'Параллелограмм және трапеция', 'Parallelogram and trapezoid'], traps: { formula: 4, areaPerim: 4 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title);
      B.step(220); const P = [[40, 260], [190, 260], [230, 160], [80, 160]];
      B.marker(P, { col: 'g1', d: 0.3 }); B.ink([...P, P[0]], { w: 2.4, d: 0.5 });
      B.marker([[40, 260], [80, 260], [80, 160]], { col: 'acc', d: 0.2 }); B.ink([[80, 160], [80, 260]], { w: 1.6, dash: [5, 5], d: 0.2 }); B.text('h', 86, 220, { size: 24, bold: 1 }); B.text('a', 115, 288, { size: 24, bold: 1, align: 'center' });
      B.text('S = a · h', 250, 220, { size: 30, bold: 1 });
      B.step(400); const Q = [[40, 470], [240, 470], [190, 370], [90, 370]];
      B.marker(Q, { col: 'g1', d: 0.3 }); B.ink([...Q, Q[0]], { w: 2.4, d: 0.5 }); B.ink([[90, 370], [90, 470]], { w: 1.6, dash: [5, 5], d: 0.2 });
      B.swash([[65, 420], [215, 420]], { w: 6 });
      B.text('a', 140, 362, { size: 22, bold: 1, align: 'center' }); B.text('b', 140, 498, { size: 22, bold: 1, align: 'center' }); B.text('h', 96, 450, { size: 22, bold: 1 });
      B.text('S = (a + b) : 2 · h', 180, 540, { size: 28, bold: 1, align: 'center' });
      B.step(660); example(B, T, 580, ['(10 + 12) : 2 · 9', 'S = 99']);
      trap(B, T, 770, ['h — это высота', 'h — биіктік', 'h is the height'], ['не боковая сторона', 'бүйір қабырға емес', 'not the slanted side']);
    } });

  L.push({ id: 'vectors', topics: ['vectors'], height: 860, title: ['Векторы', 'Векторлар', 'Vectors'], traps: { dotSum: 4, pythSum: 3, sign: 2 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title);
      B.step(240); const ox = 70, oy = 300, u = 32;
      axes(B, ox, oy, -10, 4.5 * u, -10, 5 * u);
      B.ink([[ox + 3 * u, oy], [ox + 3 * u, oy - 4 * u]], { w: 1.4, dash: [5, 5], col: 'note', d: 0.2 });
      const ar = B.S.arrow(ox, oy, ox + 3 * u, oy - 4 * u, 8); B.marker(ar, { col: 'acc', d: 0.2 }); B.ink(ar, { w: 1.8, d: 0.3 });
      B.text('a(3; 4)', ox + 3 * u + 10, oy - 4 * u, { size: 24, bold: 1 });
      B.text('|a|² = 3² + 4²', 220, 250, { size: 24 }); B.text('|a| = 5', 220, 290, { size: 28, bold: 1 });
      B.step(420); B.text('a · b = x₁x₂ + y₁y₂', 180, 400, { size: 30, bold: 1, align: 'center' });
      B.text(T(['a ⊥ b  ↔  a · b = 0', 'a ⊥ b  ↔  a · b = 0', 'a ⊥ b  ↔  a · b = 0']), 180, 444, { size: 28, align: 'center' });
      B.step(600); example(B, T, 500, ['a(3; 2) ⊥ b(2; k)', '3 · 2 + 2 · k = 0', 'k = −3']);
      trap(B, T, 780, ['попарно: x · x + y · y', 'жұптап: x · x + y · y', 'in pairs: x · x + y · y'], ['не (3 + 2) · (2 + k)', '(3 + 2) · (2 + k) емес', 'not (3 + 2) · (2 + k)']);
    } });

  L.push({ id: 'deriv', topics: ['deriv'], height: 860, title: ['Производная', 'Туынды', 'Derivative'], traps: { noDeriv: 4, lostTerm: 3, noDivide: 3 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title, ['скорость изменения', 'өзгеру жылдамдығы', 'rate of change']);
      B.step(260); const ox = 80, oy = 330, sx = 40, sy = 22, f = x => x * x / 2, x0 = 2;
      axes(B, ox, oy, -15, 5.5 * sx, -15, 8 * sy);
      B.ink(B.S.fn(f, 0, 3.8, ox, oy, sx, sy), { w: 2.4, d: 0.5 });
      B.swash([[ox + 0.6 * sx, oy - (f(x0) + (0.6 - x0) * x0) * sy], [ox + 4 * sx, oy - (f(x0) + (4 - x0) * x0) * sy]], { w: 5, d: 0.4 });
      B.dots([[ox + x0 * sx, oy - f(x0) * sy]], 6);
      B.text(T(['f′(x₀) — наклон касательной', 'f′(x₀) — жанаманың көлбеулігі', 'f′(x₀) is the tangent’s slope']), 180, oy + 40, { size: 22, align: 'center' });
      B.step(470); B.text('(xⁿ)′ = n · xⁿ⁻¹', 180, 450, { size: 30, bold: 1, align: 'center' }); B.text("(kx)′ = k     (c)′ = 0", 180, 494, { size: 26, align: 'center' });
      B.step(650); example(B, T, 545, ['f = −4x² + 6x', 'f′ = −8x + 6', 'f′(2) = −10']);
      trap(B, T, 790, ['f′(2), а не f(2)', 'f(2) емес, f′(2)', 'f′(2), not f(2)'], ['сначала производная', 'алдымен туынды', 'derivative first']);
    } });

  L.push({ id: 'parabola', topics: ['parabola'], height: 860, title: ['Квадратичная функция', 'Квадраттық функция', 'Quadratic function'], traps: { sign: 2, graph: 1, read: 4 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title, ['y = ax² + bx + c', 'y = ax² + bx + c', 'y = ax² + bx + c']);
      B.step(260); const ox = 60, oy = 300, sx = 32, sy = 14, f = x => (x - 4) * (x - 4) - 6;
      axes(B, ox, oy, -10, 8.5 * sx, -8 * sy, 9 * sy);
      B.ink(B.S.fn(f, 0.4, 7.6, ox, oy, sx, sy), { w: 2.4, d: 0.5 });
      B.ink([[ox + 4 * sx, oy - 9 * sy], [ox + 4 * sx, oy + 7 * sy]], { w: 1.4, dash: [6, 6], col: 'note', d: 0.3 });
      B.dots([[ox + 4 * sx, oy + 6 * sy]], 6); B.text(T(['вершина', 'төбе', 'vertex']), ox + 4 * sx + 12, oy + 6 * sy + 8, { size: 22, bold: 1 });
      B.step(470); B.text('x₀ = −b : 2a', 180, 450, { size: 34, bold: 1, align: 'center' });
      const bx = 180 - B.width('x₀ = −b : 2a', 34) / 2 + B.width('x₀ = ', 34); B.swash([[bx - 2, 462], [bx + B.width('−b', 34) + 2, 462]], { w: 8 });
      B.text(T(['y₀ — подставь x₀', 'y₀ — x₀-ді қой', 'y₀: put x₀ back in']), 180, 494, { size: 24, align: 'center' });
      B.step(650); example(B, T, 540, ['y = x² − 14x + 42', 'x₀ = 14 : 2 = 7', 'y₀ = 49 − 98 + 42 = −7'], 26);
      trap(B, T, 790, ['спросили x₀ или y₀?', 'x₀ сұрады ма, y₀ ма?', 'asked for x₀ or y₀?'], ['a > 0: y₀ — наименьшее', 'a > 0: y₀ — ең кіші', 'a > 0: y₀ is the least']);
    } });

  L.forEach(x => SL.add(x));
  SL.kit = { head, example, trap, axes, ellipse, fit }; // shared blocks for lessons3.js
  if (typeof module !== 'undefined') module.exports = L;
})(this);
