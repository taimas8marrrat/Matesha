/* Sketchnote lessons for the topics that cost the most UNT points: one page each, a few taps long.
   A lesson: {id, topics, title:[ru,kk,en], height, traps:{mistakeKey: step}, draw(B, lang)}.
   traps sends a learner who made that mistake straight to the block that explains it. Page is 360 units wide. */
(function (root) {
  const pick = (arr, lang) => arr[lang] || arr[0];
  const comma = (s, lang) => (lang === 2 ? s : s.replace(/(\d)\.(\d)/g, '$1,$2'));

  const quad = {
    id: 'quad', topics: ['quad', 'disc'], height: 950,
    title: ['Дискриминант', 'Дискриминант', 'Discriminant'],
    traps: { vieta: 4, sign: 1, noSquare: 1, dNeg: 2, oneRoot: 2 },
    draw(B, l) {
      const { S } = B, T = a => pick(a, l);
      B.step(110);
      B.ribbon(T(this.title), 180, 52, 34);
      B.text('ax² + bx + c = 0', 180, 128, { size: 36, bold: 1, align: 'center' });

      B.step(250);
      B.box(40, 185, 280, 110);
      B.text('D = b² − 4ac', 180, 252, { size: 44, bold: 1, align: 'center' });
      const x0 = 180 - B.width('D = b² − 4ac', 44) / 2;
      B.swash([[x0 - 2, 266], [x0 + B.width('D', 44) + 2, 266]], { w: 9 });

      B.step(450);
      B.fat(180, 305, 180, 343);
      const col = (cx, lab, res, f, roots) => {
        B.ink(S.line(cx - 50, 455, cx + 50, 455), { w: 1.5, col: 'note' });
        B.ink(S.fn(f, -1.2, 1.2, cx, 455, 34, 30), { w: 2.4 });
        if (roots.length) B.dots(roots.map(x => [cx + x * 34, 455]));
        B.text(lab, cx, 378, { size: 28, bold: 1, align: 'center' });
        B.text(res, cx, 505, { size: 24, align: 'center' });
      };
      col(62, 'D > 0', T(['2 корня', '2 түбір', '2 roots']), x => x * x - 1, [-1, 1]);
      col(180, 'D = 0', T(['1 корень', '1 түбір', '1 root']), x => x * x, [0]);
      col(298, 'D < 0', T(['нет корней', 'түбір жоқ', 'no roots']), x => x * x + 0.6, []);

      B.step(665);
      B.box(30, 548, 300, 232);
      B.ribbon(T(['Пример', 'Мысал', 'Example']), 180, 551, 24, { col: 'g1' });
      B.text('x² − 5x + 6 = 0', 180, 618, { size: 32, bold: 1, align: 'center' });
      B.text('D = 25 − 24 = 1', 180, 662, { size: 29, align: 'center' });
      B.text('x = (5 ± √1) : 2', 180, 706, { size: 29, align: 'center' });
      B.text(T(['x = 3,  x = 2', 'x = 3,  x = 2', 'x = 3,  x = 2']), 180, 752, { size: 32, bold: 1, align: 'center' });
      B.loop(180, 742, 92, 26);

      B.step(870);
      B.warn(54, 862);
      B.text('x = (−b ± √D) : 2a', 92, 872, { size: 30, bold: 1 });
      const bx = 92 + B.width('x = (', 30);
      B.swash([[bx - 2, 885], [bx + B.width('−b', 30) + 2, 885]], { w: 9 });
      B.text(T(['знак у b меняем', 'b таңбасын өзгертеміз', 'flip the sign of b']), 92, 912, { size: 23 });
    }
  };

  const angles = {
    id: 'angles', topics: ['angles'], height: 900,
    title: ['Углы треугольника', 'Үшбұрыш бұрыштары', 'Angles of a triangle'],
    traps: { angleSum: 4 },
    draw(B, l) {
      const { S } = B, T = a => pick(a, l), PI = Math.PI;
      const A = [36, 430], V = [324, 430], Tp = [196, 215], ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
      const arc = (P, a0, a1, r, acc) => { B.marker([P, ...S.circle(P[0], P[1], r, a0, a1)], { col: acc ? 'acc' : 'g2', d: 0.25 }); B.ink(S.circle(P[0], P[1], r, a0, a1), { w: 1.7, d: 0.2 }); };
      B.step(110);
      B.ribbon(T(this.title), 180, 52, 30);
      B.text(T(['почему всегда 180°?', 'неге әрқашан 180°?', 'why always 180°?']), 180, 122, { size: 26, align: 'center' });

      B.step(320);
      B.marker([A, V, Tp], { col: 'g1', d: 0.4 });
      B.ink([A, V, Tp, A], { w: 2.6, d: 0.9 });
      arc(A, ang(A, Tp), 0, 36); B.text('α', A[0] + 44, A[1] - 12, { size: 28, bold: 1 });
      arc(V, PI, ang(V, Tp) + 2 * PI, 32); B.text('γ', V[0] - 56, V[1] - 12, { size: 28, bold: 1 });
      arc(Tp, ang(Tp, V), ang(Tp, A), 30, 1); B.text('β', Tp[0] - 6, Tp[1] + 62, { size: 28, bold: 1 });

      B.step(250);
      B.ink(S.line(24, 215, 340, 215), { w: 1.8, dash: [8, 7], d: 0.6 });
      B.text(T(['проведём параллель', 'параллель жүргіземіз', 'draw a parallel line']), 180, 182, { size: 24, align: 'center' });
      arc(Tp, ang(Tp, A), PI, 30); B.text('α', Tp[0] - 60, Tp[1] + 24, { size: 26, bold: 1 });
      arc(Tp, 0, ang(Tp, V), 30); B.text('γ', Tp[0] + 42, Tp[1] + 24, { size: 26, bold: 1 });

      B.step(300);
      B.swash(S.circle(Tp[0], Tp[1], 46, 0, PI), { w: 7, d: 0.6 });
      B.text('α + β + γ = 180°', 180, 505, { size: 34, bold: 1, align: 'center' });
      const e = 180 + B.width('α + β + γ = 180°', 34) / 2;
      B.swash([[e - B.width('180°', 34) - 2, 517], [e + 2, 517]], { w: 9 });

      B.step(650);
      B.box(40, 560, 280, 170);
      B.ribbon(T(['Пример', 'Мысал', 'Example']), 180, 563, 24, { col: 'g1' });
      B.text('50° + 70° + ? = 180°', 180, 630, { size: 28, align: 'center' });
      B.text('? = 180° − 120°', 180, 672, { size: 28, align: 'center' });
      B.text('? = 60°', 180, 714, { size: 32, bold: 1, align: 'center' });
      B.loop(180, 704, 56, 24);

      B.step(820);
      B.warn(54, 812);
      B.text(T(['180°, а не 360°', '360° емес, 180°', '180°, not 360°']), 92, 822, { size: 30, bold: 1 });
      B.text(T(['360° — у четырёхугольника', '360° — төртбұрышта', '360° is a quadrilateral']), 92, 856, { size: 23 });
    }
  };

  const system = {
    id: 'system', topics: ['system'], height: 920,
    title: ['Система уравнений', 'Теңдеулер жүйесі', 'System of equations'],
    traps: { noDivide: 4, otherVar: 4 },
    draw(B, l) {
      const { S } = B, T = a => pick(a, l), X = 118, sz = 34;
      B.step(110);
      B.ribbon(T(this.title), 180, 52, 30);
      B.text(T(['сложим два уравнения', 'екі теңдеуді қосамыз', 'add the two equations']), 180, 122, { size: 25, align: 'center' });

      B.step(250);
      B.ink([[X - 14, 168], [X - 24, 172], [X - 24, 196], [X - 32, 202], [X - 24, 208], [X - 24, 232], [X - 14, 236]], { w: 2.2, d: 0.35 });
      B.text('x + y = 7', X, 192, { size: sz, bold: 1 });
      B.text('x − y = 1', X, 234, { size: sz, bold: 1 });
      const yx = X + B.width('x ', sz), yw = B.width('+ y', sz);
      B.swash([[yx - 2, 180], [yx + yw + 2, 180]], { w: 4, d: 0.2 });
      B.swash([[yx - 2, 222], [yx + yw + 2, 222]], { w: 4, d: 0.2 });
      B.ink(S.line(X - 10, 250, X + B.width('x + y = 7', sz) + 10, 250), { w: 2, d: 0.3 });
      B.text('2x = 8', X, 292, { size: sz, bold: 1 });
      B.text(T(['y сократился', 'y қысқарды', 'y cancels out']), 268, 236, { size: 20 });

      B.step(400);
      B.text('x = 8 : 2 = 4', 180, 362, { size: 34, bold: 1, align: 'center' });
      B.loop(180, 352, 96, 26);
      B.text('y = 7 − 4 = 3', 180, 420, { size: 30, align: 'center' });

      B.step(600);
      const ox = 110, oy = 650, u = 22;
      B.ink(S.line(ox - 10, oy, ox + 8 * u, oy), { w: 1.5, col: 'note' });
      B.ink(S.line(ox, oy + 10, ox, oy - 7.5 * u), { w: 1.5, col: 'note' });
      B.ink(S.line(ox, oy - 7 * u, ox + 7 * u, oy), { w: 2.4 });
      B.ink(S.line(ox + 1 * u, oy, ox + 7.5 * u, oy - 6.5 * u), { w: 2.4 });
      B.dots([[ox + 4 * u, oy - 3 * u]], 6);
      B.text('(4; 3)', ox + 4 * u + 16, oy - 3 * u + 9, { size: 24, bold: 1 });
      B.text(T(['ответ — точка пересечения', 'жауабы — қиылысу нүктесі', 'the answer is where they cross']), 180, oy + 42, { size: 22, align: 'center' });

      B.step(800);
      B.warn(54, 790);
      B.text('2x = 8  →  x = 4', 92, 800, { size: 30, bold: 1 });
      B.text(T(['не забудь разделить', 'бөлуді ұмытпа', 'remember to divide']), 92, 834, { size: 23 });
      B.text(T(['и дай ту букву, что спросили', 'сұралған әріпті жаз', 'and give the letter asked for']), 92, 864, { size: 23 });
    }
  };

  const percent = {
    id: 'percent', topics: ['percent'], height: 920,
    title: ['Проценты', 'Пайыздар', 'Percent'],
    traps: { pctAsNum: 4 },
    draw(B, l) {
      const { S } = B, T = a => pick(a, l), c = s => comma(s, l);
      B.step(110);
      B.ribbon(T(this.title), 180, 52, 32);
      B.text('1% = 1/100', 180, 128, { size: 36, bold: 1, align: 'center' });

      B.step(260);
      const gx = 105, gy = 160, cell = 15;
      B.marker([[gx, gy], [gx + 2 * cell, gy], [gx + 2 * cell, gy + 10 * cell], [gx, gy + 10 * cell]], { col: 'acc', d: 0.5 });
      B.ink(S.rect(gx, gy, 10 * cell, 10 * cell, 2), { w: 2.2, d: 0.5 });
      for (let i = 1; i < 10; i++) { B.ink(S.line(gx + i * cell, gy, gx + i * cell, gy + 10 * cell), { w: 0.9, col: 'note', d: 0.06, amp: 0.5 }); B.ink(S.line(gx, gy + i * cell, gx + 10 * cell, gy + i * cell), { w: 0.9, col: 'note', d: 0.06, amp: 0.5 }); }
      B.text(c('20% = 0.2'), 180, 352, { size: 32, bold: 1, align: 'center' });

      B.step(470);
      B.text(T(['20% от 300', '300-дің 20%-ы', '20% of 300']), 180, 430, { size: 30, align: 'center' });
      B.text(c('300 · 0.2 = 60'), 180, 478, { size: 34, bold: 1, align: 'center' });
      B.loop(180 + B.width(c('300 · 0.2 = '), 34) / 2 + 2, 468, 36, 24);

      B.step(640);
      B.box(30, 545, 300, 170);
      const row = (y, sgn, k, res) => {
        const up = sgn === '+', ax = 56; B.ink(up ? [[ax, y + 4], [ax, y - 22], [ax - 8, y - 14], [ax, y - 22], [ax + 8, y - 14]] : [[ax, y - 22], [ax, y + 4], [ax - 8, y - 4], [ax, y + 4], [ax + 8, y - 4]], { w: 2.4, col: 'acc', d: 0.25 });
        B.text(`${sgn}20%`, 72, y, { size: 26, bold: 1 });
        B.text(c(`300 · ${k} = ${res}`), 146, y, { size: 26 });
      };
      row(600, '+', '1.2', 360);
      row(670, '−', '0.8', 240);

      B.step(820);
      B.warn(54, 800);
      B.text('300 + 20% ≠ 320', 92, 810, { size: 30, bold: 1 });
      B.text(T(['процент — это доля, а не число', 'пайыз — үлес, сан емес', 'a percent is a share, not a number']), 92, 844, { size: 23 });
    }
  };

  const prog = {
    id: 'prog', topics: ['arith', 'geom'], height: 930,
    title: ['Прогрессии', 'Прогрессиялар', 'Progressions'],
    traps: { offByOne: 4 },
    draw(B, l) {
      const { S } = B, T = a => pick(a, l);
      const chain = (y, vals, op) => {
        vals.forEach((v, i) => { const x = 66 + i * 76; B.ink(S.circle(x, y, 22), { w: 2.2, d: 0.2 }); B.text(String(v), x, y + 9, { size: 26, bold: 1, align: 'center', d: 0.15 }); });
        vals.slice(1).forEach((_, i) => { const x = 66 + i * 76; B.ink(S.circle(x + 38, y - 14, 30, -2.6, -0.55), { w: 1.6, col: 'note', d: 0.2 }); B.text(op, x + 38, y - 50, { size: 22, bold: 1, align: 'center', col: 'acc', d: 0.15 }); });
      };
      B.step(110);
      B.ribbon(T(this.title), 180, 52, 32);
      B.text(T(['шаг за шагом', 'қадам сайын', 'step by step']), 180, 120, { size: 26, align: 'center' });

      B.step(260);
      chain(225, [2, 5, 8, 11], '+3');
      B.text('aₙ = a₁ + (n − 1)d', 180, 300, { size: 32, bold: 1, align: 'center' });

      B.step(440);
      chain(405, [3, 6, 12, 24], '·2');
      B.text('bₙ = b₁ · qⁿ⁻¹', 180, 480, { size: 32, bold: 1, align: 'center' });

      B.step(620);
      B.box(40, 540, 280, 150);
      B.ribbon(T(['Пример', 'Мысал', 'Example']), 180, 543, 24, { col: 'g1' });
      B.text('a₁ = 2,  d = 3', 180, 608, { size: 28, align: 'center' });
      B.text('a₁₀ = 2 + 9 · 3 = 29', 180, 656, { size: 30, bold: 1, align: 'center' });
      B.loop(180, 646, 120, 24);

      B.step(810);
      for (let i = 0; i < 5; i++) { const x = 104 + i * 40; B.ink(S.line(x, 790, x, 742), { w: 3, d: 0.12 }); }
      for (let i = 0; i < 4; i++) { const x = 104 + i * 40; B.swash([[x + 4, 768], [x + 36, 768]], { w: 6, d: 0.12 }); }
      B.warn(54, 766);
      B.text(T(['5 столбов — 4 промежутка', '5 бағана — 4 аралық', '5 posts — 4 gaps']), 180, 830, { size: 25, bold: 1, align: 'center' });
      B.text(T(['шагов n − 1, а не n', 'қадам саны n − 1, n емес', 'n − 1 steps, not n']), 180, 864, { size: 23, align: 'center' });
    }
  };

  const LIST = [quad, angles, system, percent, prog];
  const byTopic = {}; LIST.forEach(x => x.topics.forEach(id => { byTopic[id] = x; }));
  const api = {
    LIST,
    add(x) { LIST.push(x); x.topics.forEach(id => { byTopic[id] = x; }); },
    forTopic: id => byTopic[id] || null,
    /* the step that explains a mistake, or the first step */
    stepFor: (id, key) => { const x = byTopic[id]; return (x && key && x.traps[key]) || 0; },
    labels: lang => ({
      next: ['Дальше', 'Әрі қарай', 'Next'][lang] || 'Дальше', again: ['Заново', 'Қайтадан', 'Again'][lang] || 'Заново',
      done: ['Готово', 'Дайын', 'Done'][lang] || 'Готово', close: ['Закрыть', 'Жабу', 'Close'][lang] || 'Закрыть'
    }),
    words: { lesson: ['Урок', 'Сабақ', 'Lesson'], watch: ['Урок по этой ошибке', 'Осы қате бойынша сабақ', 'Lesson on this mistake'], all: ['Уроки', 'Сабақтар', 'Lessons'] }
  };
  if (typeof module !== 'undefined') module.exports = api; else root.SketchLessons = api;
})(this);
