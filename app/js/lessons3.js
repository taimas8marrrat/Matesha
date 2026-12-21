/* Sketchnote lessons, part 3: the next 10 topics by UNT points per hour. Blocks come from lessons2.js (SL.kit). */
(function (root) {
  const SL = typeof module !== 'undefined' ? (require('./lessons2.js'), require('./lessons.js')) : root.SketchLessons;
  const { head, example, trap, axes } = SL.kit, PI = Math.PI;
  const L = [];

  L.push({ id: 'circle', topics: ['circle'], height: 840, title: ['Окружность и круг', 'Шеңбер және дөңгелек', 'Circle'], traps: { areaPerim: 4, halfRoot: 3 },
    draw(B, l) { const T = a => a[l] || a[0], { S } = B;
      head(B, T, this.title);
      B.step(250); const cx = 100, cy = 250, r = 70;
      B.marker(S.circle(cx, cy, r - 1), { col: 'g1', d: 0.3 }); B.swash(S.circle(cx, cy, r), { w: 6, d: 0.6 }); B.ink(S.circle(cx, cy, r), { w: 2, d: 0.5 });
      B.ink([[cx, cy], [cx + r, cy]], { w: 2.2, d: 0.2 }); B.dots([[cx, cy]], 4); B.text('r', cx + r / 2, cy - 8, { size: 26, bold: 1, align: 'center' });
      B.text('C = 2πr', 200, 230, { size: 30, bold: 1 }); B.text(T(['длина — граница', 'ұзындық — шекара', 'length: the edge']), 200, 260, { size: 20 });
      B.text('S = πr²', 200, 305, { size: 30, bold: 1 }); B.text(T(['площадь — внутри', 'аудан — ішкі бөлігі', 'area: the inside']), 200, 335, { size: 20 });
      B.step(440); B.ink([[40, 420], [320, 420]], { w: 2.2, d: 0.4 }); [40, 129, 218, 307].forEach(x => B.ink([[x, 410], [x, 430]], { w: 2, d: 0.1 }));
      B.text(T(['C ≈ 3 диаметра (π ≈ 3,14)', 'C ≈ 3 диаметр (π ≈ 3,14)', 'C ≈ 3 diameters (π ≈ 3.14)']), 180, 462, { size: 22, align: 'center' });
      B.step(610); example(B, T, 510, ['S = 9π', 'r² = 9', 'r = 3']);
      trap(B, T, 760, 'C = 2πr,  S = πr²', ['длину и площадь не путай', 'ұзындық пен ауданды шатастырма', 'do not mix up length and area']);
    } });

  L.push({ id: 'pythag', topics: ['pythag'], height: 860, title: ['Теорема Пифагора', 'Пифагор теоремасы', 'Pythagoras'], traps: { pythSum: 4, formula: 3, read: 3 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title);
      B.step(270); const A = [110, 270], Bp = [198, 270], Cp = [110, 204];
      const s1 = [A, Bp, [198, 358], [110, 358], A], s2 = [A, Cp, [44, 204], [44, 270], A], s3 = [Cp, Bp, [264, 182], [176, 116], Cp];
      B.marker(s1, { col: 'g1', d: 0.25 }); B.marker(s2, { col: 'g1', d: 0.25 }); B.marker(s3, { col: 'acc', d: 0.3 });
      [s1, s2, s3].forEach(q => B.ink(q, { w: 2, d: 0.35 }));
      B.ink([A, Bp, Cp, A], { w: 2.8, d: 0.4 });
      const mid = q => [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
      [[s1, '16'], [s2, '9'], [s3, '25']].forEach(([q, n]) => { const [x, y] = mid(q); B.text(n, x, y + 9, { size: 26, bold: 1, align: 'center' }); });
      B.step(450); B.text('c² = a² + b²', 180, 420, { size: 36, bold: 1, align: 'center' }); B.text('9 + 16 = 25', 180, 458, { size: 26, align: 'center' });
      B.step(630); example(B, T, 520, [T(['лестница 15 м, низ в 9 м', 'баспалдақ 15 м, төменгі ұшы 9 м', 'ladder 15 m, foot 9 m out']), 'h² = 225 − 81 = 144', 'h = 12']);
      trap(B, T, 780, 'c ≠ a + b', ['сначала квадраты, потом корень', 'алдымен квадраттар, сосын түбір', 'squares first, then the root']);
    } });

  L.push({ id: 'similar', topics: ['similar'], height: 840, title: ['Подобие', 'Ұқсастық', 'Similarity'], traps: { addScale: 4, noSquare: 3 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title);
      B.step(240); const t1 = [[40, 290], [100, 290], [40, 245], [40, 290]], t2 = [[170, 290], [290, 290], [170, 200], [170, 290]];
      B.marker(t1, { col: 'g1', d: 0.2 }); B.ink(t1, { w: 2.4, d: 0.3 }); B.marker(t2, { col: 'g1', d: 0.25 }); B.ink(t2, { w: 2.4, d: 0.4 });
      B.text('4', 70, 314, { size: 22, bold: 1, align: 'center' }); B.text('3', 28, 274, { size: 22, bold: 1 }); B.text('8', 230, 314, { size: 22, bold: 1, align: 'center' }); B.text('6', 156, 252, { size: 22, bold: 1 });
      B.fat(108, 210, 142, 210, { w: 9 }); B.text('· 2', 125, 194, { size: 22, bold: 1, align: 'center', col: 'acc' });
      B.text('k = 2', 300, 230, { size: 28, bold: 1 });
      B.step(440); B.text(T(['стороны · k', 'қабырғалар · k', 'sides · k']), 30, 440, { size: 25, bold: 1 });
      B.text(T(['площади · k²', 'аудандар · k²', 'areas · k²']), 30, 480, { size: 25, bold: 1 });
      B.ink(B.S.rect(220, 420, 40, 40, 2), { w: 2, d: 0.2 }); B.ink(B.S.rect(270, 420, 80, 80, 2), { w: 2, d: 0.3 }); B.ink([[310, 420], [310, 500]], { w: 1.2, col: 'note', d: 0.1 }); B.ink([[270, 460], [350, 460]], { w: 1.2, col: 'note', d: 0.1 });
      B.marker(B.S.rect(271, 421, 38, 38, 2), { col: 'acc', d: 0.15 }); B.text('×4', 200, 490, { size: 22, bold: 1, col: 'acc' });
      B.step(640); example(B, T, 540, ['k = 5,  S = 3', 'S = 3 · 25 = 75']);
      trap(B, T, 760, ['8 → 24: это · 3, а не + 16', '8 → 24: бұл · 3, + 16 емес', '8 → 24 is · 3, not + 16'], ['подобие — умножение', 'ұқсастық — көбейту', 'similarity is multiplying']);
    } });

  L.push({ id: 'surface', topics: ['surface'], height: 860, title: ['Площадь поверхности', 'Бетінің ауданы', 'Surface area'], traps: { areaPerim: 4, read: 3, halfRoot: 3 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title, ['развёртка коробки', 'қорап жазбасы', 'a box unfolded']);
      B.step(290); const a = 70, b = 50, c = 40, x0 = 40, y0 = 170;
      const R = (x, y, w, h, col) => { const P = [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]; B.marker(P, { col, d: 0.15 }); B.ink(P, { w: 2, d: 0.2 }); };
      R(x0 + c, y0, a, c, 'g2'); R(x0, y0 + c, c, b, 'g1'); R(x0 + c, y0 + c, a, b, 'acc'); R(x0 + c + a, y0 + c, c, b, 'g1'); R(x0 + 2 * c + a, y0 + c, a, b, 'acc'); R(x0 + c, y0 + c + b, a, c, 'g2');
      B.text(T(['6 граней = 3 пары', '6 жақ = 3 жұп', '6 faces = 3 pairs']), 180, y0 + 2 * c + b + 40, { size: 24, bold: 1, align: 'center' });
      B.step(470); B.text('S = 2(ab + bc + ac)', 180, 460, { size: 32, bold: 1, align: 'center' }); B.text(T(['куб: S = 6a²', 'куб: S = 6a²', 'cube: S = 6a²']), 180, 500, { size: 26, align: 'center' });
      B.step(650); example(B, T, 545, ['5 × 7 × 4', '2(35 + 28 + 20)', 'S = 166']);
      trap(B, T, 790, ['не забудь · 2', '· 2 ұмытпа', 'do not forget · 2'], ['каждая грань есть дважды', 'әр жақ екі рет кездеседі', 'every face comes twice']);
    } });

  L.push({ id: 'factor', topics: ['factor'], height: 820, title: ['Вынести за скобки', 'Жақша алдына шығару', 'Taking out a factor'], traps: { noDivide: 4, read: 3 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title);
      B.step(230); B.text('3x − 21 = 3(x − 7)', 180, 220, { size: 34, bold: 1, align: 'center' });
            B.text(T(['общий множитель — за скобки', 'ортақ көбейткіш — жақша алдына', 'common factor out front']), 180, 262, { size: 22, align: 'center' });
      B.step(420); B.text('a² − b² = (a − b)(a + b)', 180, 380, { size: 28, bold: 1, align: 'center' }); B.text('(a ± b)² = a² ± 2ab + b²', 180, 424, { size: 28, bold: 1, align: 'center' });
      B.step(600); example(B, T, 490, ['500 · 18 + 500 · 82', '500 · (18 + 82)', '= 50 000']);
      trap(B, T, 740, ['делим каждый член: 21 : 3 = 7', 'әр мүшені бөлеміз: 21 : 3 = 7', 'divide every term: 21 : 3 = 7'], ['проверь: раскрой скобки', 'тексер: жақшаны аш', 'check: expand it back']);
    } });

  L.push({ id: 'rateineq', topics: ['rateineq'], height: 840, title: ['Метод интервалов', 'Интервалдар әдісі', 'Interval method'], traps: { read: 3, ends: 4 },
    draw(B, l) { const T = a => a[l] || a[0], { S } = B;
      head(B, T, this.title, ['(x + 2) : (x − 6) ≤ 0', '(x + 2) : (x − 6) ≤ 0', '(x + 2) : (x − 6) ≤ 0']);
      B.step(260); const y = 270, X = v => 180 + v * 18 - 36;
      B.ink([[30, y], [335, y]], { w: 2.2, d: 0.4 });
      B.marker([[X(-2), y - 10], [X(6), y - 10], [X(6), y + 10], [X(-2), y + 10]], { col: 'acc', d: 0.3 });
      B.dots([[X(-2), y]], 6); B.ink(S.circle(X(6), y, 6), { w: 2.2, d: 0.15 });
      B.text('−2', X(-2), y + 34, { size: 24, bold: 1, align: 'center' }); B.text('6', X(6), y + 34, { size: 24, bold: 1, align: 'center' });
      [[(30 + X(-2)) / 2, '+'], [(X(-2) + X(6)) / 2, '−'], [(X(6) + 335) / 2, '+']].forEach(([x, sg]) => B.text(sg, x, y - 18, { size: 30, bold: 1, align: 'center' }));
      B.step(420); B.text(T(['1) нули  2) знаки справа: +, −, +', '1) нөлдер  2) таңба оңнан: +, −, +', '1) zeros  2) signs from the right: +, −, +']), 180, 390, { size: 22, align: 'center' });
      B.text('x ∈ [−2; 6)', 180, 436, { size: 32, bold: 1, align: 'center' });
      B.step(600); example(B, T, 490, ['−2, −1, 0, …, 5', T(['8 чисел', '8 сан', '8 numbers'])]);
      trap(B, T, 760, ['знаменатель ≠ 0', 'бөлім ≠ 0', 'denominator ≠ 0'], ['точка 6 пустая, даже при ≤', '6 нүктесі бос, ≤ болса да', 'point 6 is open, even with ≤']);
    } });

  L.push({ id: 'trigid', topics: ['trigid'], height: 870, title: ['Основное тождество', 'Негізгі тепе-теңдік', 'The main identity'], traps: { noSquare: 4, flip: 3, read: 3 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title);
      B.step(250); const ox = 90, oy = 300, R = 150, a = 0.6, px = ox + R * Math.cos(a), py = oy - R * Math.sin(a);
      B.marker([[ox, oy], [px, oy], [px, py]], { col: 'g1', d: 0.3 }); B.ink([[ox, oy], [px, oy], [px, py], [ox, oy]], { w: 2.4, d: 0.5 });
      B.ink([[px - 12, oy], [px - 12, oy - 12], [px, oy - 12]], { w: 1.4, d: 0.1 });
      B.text('1', (ox + px) / 2 - 14, (oy + py) / 2 - 6, { size: 26, bold: 1 }); B.text('cos a', (ox + px) / 2, oy + 28, { size: 24, bold: 1, align: 'center' }); B.text('sin a', px + 8, (oy + py) / 2 + 8, { size: 24, bold: 1 });
      B.step(430); B.text('sin²a + cos²a = 1', 180, 400, { size: 34, bold: 1, align: 'center' }); B.text(T(['это Пифагор в круге', 'бұл шеңбердегі Пифагор', 'Pythagoras in the circle']), 180, 434, { size: 22, align: 'center' });
      B.text('tg a = sin a : cos a', 180, 474, { size: 28, align: 'center' });
      B.step(640); example(B, T, 520, ['sin a = 7/25', 'cos²a = 1 − 49/625', 'cos²a = 576/625', 'cos a = 24/25'], 25);
      trap(B, T, 790, 'cos²a = 1 − sin²a', ['квадрат, потом корень', 'квадрат, сосын түбір', 'square, then the root']);
    } });

  L.push({ id: 'trigeq', topics: ['trigeq'], height: 840, title: ['Уравнения с sin и cos', 'sin мен cos теңдеулері', 'Equations with sin, cos'], traps: { period: 4, ends: 3 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title, ['sin x = 1/2', 'sin x = 1/2', 'sin x = 1/2']);
      B.step(260); const ox = 30, oy = 260, sx = 300 / 360, sy = 60;
      axes(B, ox, oy, -5, 310, -sy - 10, sy + 15);
      B.ink(B.S.fn(d => Math.sin(d * PI / 180), 0, 360, ox, oy, sx, sy), { w: 2.4, d: 0.6 });
      B.ink([[ox, oy - sy / 2], [ox + 305, oy - sy / 2]], { w: 1.4, dash: [6, 6], col: 'note', d: 0.3 });
      B.dots([[ox + 30 * sx, oy - sy / 2], [ox + 150 * sx, oy - sy / 2]], 6);
      B.text('30°', ox + 30 * sx, oy + 26, { size: 22, bold: 1, align: 'center' }); B.text('150°', ox + 150 * sx, oy + 26, { size: 22, bold: 1, align: 'center' }); B.text('360°', ox + 300, oy + 26, { size: 20, align: 'center' });
      B.step(430); B.text('x = 30°,  150°', 180, 400, { size: 32, bold: 1, align: 'center' }); B.text(T(['и + 360° · n', 'және + 360° · n', 'plus 360° · n']), 180, 436, { size: 24, align: 'center' });
      B.step(620); example(B, T, 510, ['sin 2x = 1', '2x = 90°', 'x = 45°']);
      trap(B, T, 760, ['sin 2x: угол делим на 2', 'sin 2x: бұрышты 2-ге бөлеміз', 'sin 2x: divide the angle by 2'], ['и период тоже: 180°', 'периоды да: 180°', 'the period too: 180°']);
    } });

  L.push({ id: 'logeq', topics: ['logeq'], height: 820, title: ['Уравнения с логарифмом', 'Логарифмі бар теңдеулер', 'Equations with logs'], traps: { powMul: 4, transfer: 3 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title);
      B.step(230); B.text('log₃(x − 2) = 2', 180, 200, { size: 34, bold: 1, align: 'center' }); B.fat(180, 215, 180, 250, { w: 10 }); B.text('x − 2 = 3²', 180, 290, { size: 34, bold: 1, align: 'center' });
      B.step(400); B.text('logₐ b = c  ↔  b = aᶜ', 180, 380, { size: 30, bold: 1, align: 'center' }); B.text(T(['под логарифмом > 0', 'логарифм астында > 0', 'inside the log > 0']), 180, 418, { size: 24, align: 'center' });
      B.step(580); example(B, T, 470, ['x − 2 = 9', T(['проверка: 11 − 2 > 0 ✓', 'тексеру: 11 − 2 > 0 ✓', 'check: 11 − 2 > 0 ✓']), 'x = 11'], 25);
      trap(B, T, 740, ['3² = 9, а не 3 · 2', '3² = 9, 3 · 2 емес', '3² = 9, not 3 · 2'], ['логарифм — показатель степени', 'логарифм — дәреже көрсеткіші', 'a log is an exponent']);
    } });

  L.push({ id: 'irrat', topics: ['irrat'], height: 820, title: ['Уравнения с корнем', 'Түбірі бар теңдеулер', 'Equations with roots'], traps: { noSquare: 4 },
    draw(B, l) { const T = a => a[l] || a[0];
      head(B, T, this.title);
      B.step(230); B.text('√(x+7) = 6', 180, 200, { size: 36, bold: 1, align: 'center' }); B.fat(180, 218, 180, 252, { w: 10 }); B.text(T(['обе части в квадрат', 'екі жағын квадраттаймыз', 'square both sides']), 196, 242, { size: 20 });
      B.text('x + 7 = 36', 180, 296, { size: 34, bold: 1, align: 'center' });
      B.step(400); B.text('x = 29', 180, 370, { size: 34, bold: 1, align: 'center' }); B.loop(180, 360, 62, 24);
      B.text(T(['проверка: √36 = 6 ✓', 'тексеру: √36 = 6 ✓', 'check: √36 = 6 ✓']), 180, 414, { size: 24, align: 'center' });
      B.step(580); example(B, T, 470, ['√x + 8 = 20', '√x = 12', 'x = 144']);
      trap(B, T, 740, ['и правую часть: 6² = 36', 'оң жағын да: 6² = 36', 'the right side too: 6² = 36'], ['потом проверь корень', 'сосын түбірді тексер', 'then check the root']);
    } });

  L.forEach(x => SL.add(x));
  if (typeof module !== 'undefined') module.exports = L;
})(this);
