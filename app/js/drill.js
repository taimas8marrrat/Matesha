/* More kinds of plain tasks for the topics that cost the most points on the ENT mock:
   quadratic equations, triangle angles, systems of equations. Each generator keeps its old task
   and adds new forms, so practice is not one trick repeated. */
(function (root) {
  const Gen = root.Gen || require('./gen.js'), { G } = Gen;
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const nz = (r, a, b) => int(r, a, b) || 1;
  const pick = (r, l) => l[int(r, 0, l.length - 1)];
  const L = (ru, kk, en) => [ru, kk, en];
  const num = (q, a, wrong, steps) => ({ type: 'num', q, a: String(a), wrong: wrong.map(([v, k]) => [String(v), k || 'read']), steps });
  const set = (eq, xs, wrong, steps) => ({ type: 'set', q: ['Найди оба корня (через ;): ', 'Екі түбірді тап (; арқылы): ', 'Find both roots (use ;): '].map(h => h + eq), a: [...xs].sort((p, q) => p - q).join(';'), wrong, steps });
  // "3x²", "− x", "+ 12": a clean term with its sign; first = no leading plus
  const term = (c, v, first) => { if (!c) return ''; const s = c < 0 ? (first ? '−' : '− ') : first ? '' : '+ ', m = Math.abs(c); return `${s}${m === 1 && v ? '' : m}${v}`; };
  const poly = (...ts) => ts.map(([c, v], i) => term(c, v, i === 0)).filter(Boolean).join(' ');
  const par = v => (v < 0 ? `(${v})` : String(v));
  const mix = (id, extra) => { const base = G[id]; G[id] = r => { const k = int(r, 0, extra.length); return k === extra.length ? base(r) : extra[k](r); }; };

  mix('quad', [
    // a ≠ 1: divide by a first or use the discriminant
    r => { const a = pick(r, [2, 3, -1, -2]), x = nz(r, -6, 6); let y = nz(r, -6, 6); if (y === x) y = x === 6 ? -6 : x + 1;
      const b = -a * (x + y), c = a * x * y, D = b * b - 4 * a * c;
      return set(`${poly([a, 'x²'], [b, 'x'], [c, ''])} = 0`, [x, y], [[[-x, -y].sort((p, q) => p - q).join(';'), 'vieta']],
        [`D = ${par(b)}² − 4 · ${par(a)} · ${par(c)} = ${D}`, `x = (${-b} ± ${Math.sqrt(D)}) / ${par(2 * a)}`, `x = ${x}; ${y}`]); },
    // x² = k²: two roots, not one
    r => { const k = int(r, 2, 12), a = pick(r, [1, 1, 2, 3]);
      return set(`${poly([a, 'x²'], [-a * k * k, ''])} = 0`, [-k, k], [[String(k), 'lostRoot']], [`x² = ${k * k}`, `x = ±${k}`]); },
    // ax² + bx = 0: x goes out of the brackets, x = 0 is a root
    r => { const a = pick(r, [1, 2, 3, -1]), m = nz(r, -9, 9);
      return set(`${poly([a, 'x²'], [a * m, 'x'])} = 0`, [0, -m], [[String(-m), 'lostRoot']], [`${a === 1 ? '' : a === -1 ? '−' : a}x(x ${m < 0 ? '−' : '+'} ${Math.abs(m)}) = 0`, `x = 0; ${-m}`]); }
  ]);

  mix('angles', [
    // right triangle: the acute angles make 90°
    r => { const a = int(r, 15, 75);
      return num(L(`В прямоугольном треугольнике один острый угол ${a}°. Найди другой острый угол`, `Тікбұрышты үшбұрыштың бір сүйір бұрышы ${a}°. Екінші сүйір бұрышын тап`, `A right triangle has an acute angle of ${a}°. Find the other acute angle`),
        90 - a, [[180 - a, 'right90']], [`90° − ${a}°`]); },
    // isosceles: two equal base angles
    r => { const b = int(r, 20, 80);
      return num(L(`Угол при основании равнобедренного треугольника ${b}°. Найди угол при вершине`, `Теңбүйірлі үшбұрыштың табанындағы бұрыш ${b}°. Төбесіндегі бұрышты тап`, `A base angle of an isosceles triangle is ${b}°. Find the apex angle`),
        180 - 2 * b, [[180 - b, 'angleSum']], [`180° − 2 · ${b}°`]); },
    // exterior angle = sum of the two far angles
    r => { const a = int(r, 20, 70), b = int(r, 20, 70);
      return num(L(`Внешний угол при вершине C треугольника ABC равен ${a + b}°, угол A равен ${a}°. Найди угол B`, `ABC үшбұрышының C төбесіндегі сыртқы бұрыш ${a + b}°, A бұрышы ${a}°. B бұрышын тап`, `The exterior angle at C of triangle ABC is ${a + b}°, angle A is ${a}°. Find angle B`),
        b, [[180 - a - b, 'extAngle']], [`∠B = ${a + b}° − ${a}°`]); },
    // angles in a ratio
    r => { const k = pick(r, [[1, 2, 3], [2, 3, 4], [1, 1, 2], [3, 4, 5], [1, 2, 6], [2, 3, 7], [4, 5, 6], [1, 3, 5]]), s = k[0] + k[1] + k[2], u = 180 / s;
      return num(L(`Углы треугольника относятся как ${k.join(' : ')}. Найди наибольший угол`, `Үшбұрыш бұрыштары ${k.join(' : ')} қатынасындай. Ең үлкен бұрышын тап`, `The angles of a triangle are in the ratio ${k.join(' : ')}. Find the largest angle`),
        k[2] * u, [[u, 'read'], [k[2] * 360 / s, 'angleSum']], [`${k.join(' + ')} = ${s}`, `180° : ${s} = ${u}°`, `${k[2]} · ${u}°`]); }
  ]);

  mix('system', [
    // substitution
    r => { const x = int(r, -6, 6), k = nz(r, -4, 4), b = int(r, -9, 9); let a = nz(r, -4, 5); while (!a || a + k === 0) a++; const y = k * x + b;
      return num(L(`y = ${poly([k, 'x'], [b, ''])}, ${poly([a, 'x'], [1, 'y'])} = ${a * x + y}. Найди x`, `y = ${poly([k, 'x'], [b, ''])}, ${poly([a, 'x'], [1, 'y'])} = ${a * x + y}. x-ті тап`, `y = ${poly([k, 'x'], [b, ''])}, ${poly([a, 'x'], [1, 'y'])} = ${a * x + y}. Find x`),
        x, [[y, 'otherVar']], [`${poly([a, 'x'], [k, 'x'], [b, ''])} = ${a * x + y}`, `${a + k}x = ${(a + k) * x}`, `x = ${x}`]); },
    // elimination with coefficients
    r => { const x = int(r, -6, 6), y = int(r, -6, 6), a = int(r, 1, 4), d = int(r, 1, 4), b = int(r, 1, 5), askY = r() < .5;
      const e1 = `${poly([a, 'x'], [b, 'y'])} = ${a * x + b * y}`, e2 = `${poly([d, 'x'], [-b, 'y'])} = ${d * x - b * y}`, v = askY ? 'y' : 'x';
      return num(L(`${e1}, ${e2}. Найди ${v}`, `${e1}, ${e2}. ${v}-ті тап`, `${e1}, ${e2}. Find ${v}`), askY ? y : x, [[askY ? x : y, 'otherVar']],
        [`${a + d}x = ${(a + d) * x}`, `x = ${x}`, ...(askY ? [`${b}y = ${a * x + b * y} − ${par(a * x)}`, `y = ${y}`] : [])]); },
    // ENT likes asking for x · y or x + y
    r => { const x = nz(r, -7, 7), y = nz(r, -7, 7), a = int(r, 2, 3);
      return num(L(`${poly([a, 'x'], [1, 'y'])} = ${a * x + y}, ${poly([1, 'x'], [-1, 'y'])} = ${x - y}. Найди x · y`, `${poly([a, 'x'], [1, 'y'])} = ${a * x + y}, ${poly([1, 'x'], [-1, 'y'])} = ${x - y}. x · y-ті тап`, `${poly([a, 'x'], [1, 'y'])} = ${a * x + y}, ${poly([1, 'x'], [-1, 'y'])} = ${x - y}. Find x · y`),
        x * y, [[x + y, 'read'], [x, 'otherVar']], [`${a + 1}x = ${(a + 1) * x}`, `x = ${x}, y = ${y}`, `x · y = ${x * y}`]); }
  ]);

  if (typeof module !== 'undefined') module.exports = Gen;
})(this);
