/* Drawings as SVG strings. No colours: everything uses currentColor so the designer can theme them. */
(function (root) {
  const svg = (body, label) => `<svg viewBox="0 0 200 160" width="240" role="img" aria-label="${label}" fill="none" stroke="currentColor" stroke-width="1.5">${body}</svg>`;
  const txt = (x, y, s) => `<text x="${x}" y="${y}" font-size="11" fill="currentColor" stroke="none" text-anchor="middle">${s}</text>`;
  const line = (x1, y1, x2, y2, more = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${more}/>`;
  const dot = (x, y, open) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${open ? 'none' : 'currentColor'}"/>`;
  const U = 14, X = x => 100 + x * U, Y = y => 80 - y * U;
  const axes = () => {
    let g = '';
    for (let i = -6; i <= 6; i++) g += line(X(i), Y(5), X(i), Y(-5), 'opacity=".15"');
    for (let i = -5; i <= 5; i++) g += line(X(-6), Y(i), X(6), Y(i), 'opacity=".15"');
    return g + line(X(-6), Y(0), X(6), Y(0)) + line(X(0), Y(5), X(0), Y(-5)) + txt(X(1), Y(0) + 11, '1') + txt(X(0) - 6, Y(1) + 4, '1') + txt(X(6) + 6, Y(0) + 4, 'x') + txt(X(0) + 8, Y(5) + 4, 'y');
  };
  const curve = f => {
    const pts = [];
    for (let x = -6; x <= 6.001; x += .2) { const y = f(x); if (y >= -5.2 && y <= 5.2) pts.push(`${X(x).toFixed(1)},${Y(y).toFixed(1)}`); }
    return `<polyline points="${pts.join(' ')}" stroke-width="2.5"/>`;
  };
  const F = {
    line: f => svg(axes() + curve(x => f.k * x + f.b), 'graph'),
    parabola: f => svg(axes() + curve(x => (x - f.h) ** 2 + f.k) + dot(X(f.h), Y(f.k)), 'graph'),
    points: f => svg(axes() + f.p.map(([x, y]) => dot(X(x), Y(y))).join('') + line(X(f.p[0][0]), Y(f.p[0][1]), X(f.p[1][0]), Y(f.p[1][1]), 'stroke-width="2.5"') + (f.arrow ? dot(X(f.p[1][0]), Y(f.p[1][1])) : ''), 'points'),
    numline: f => {
      const at = v => 100 + v * 14, from = f.a === null ? 8 : at(f.a), to = f.b === null ? 192 : at(f.b);
      let g = line(8, 80, 192, 80);
      for (let i = -6; i <= 6; i++) g += line(at(i), 76, at(i), 84) + txt(at(i), 98, i);
      return svg(g + line(from, 80, to, 80, 'stroke-width="6" opacity=".6"') + [f.a, f.b].filter(v => v !== null).map(v => dot(at(v), 80, !f.closed)).join(''), 'number line');
    },
    rect: f => { const k = 130 / Math.max(f.a, f.b * 1.4), w = f.a * k, h = f.b * k;
      return svg(`<rect x="${100 - w / 2}" y="${75 - h / 2}" width="${w}" height="${h}"/>` + txt(100, 75 + h / 2 + 14, f.a) + txt(100 - w / 2 - 10, 79, f.b), 'rectangle'); },
    tri: f => svg('<path d="M30 130 L175 130 L105 30 Z"/>' + txt(52, 124, f.a + '°') + txt(150, 124, f.b + '°') + txt(105, 52, 'x'), 'triangle'),
    right: f => svg('<path d="M40 130 L165 130 L40 35 Z"/><path d="M40 118 H52 V130"/>' + txt(28, 86, f.angle ? f.b : f.a) + txt(102, 146, f.angle ? f.a : f.b) + txt(112, 76, f.c || 'x') + (f.angle ? txt(52, 62, 'α') : ''), 'right triangle'),
    circle: f => svg('<circle cx="100" cy="80" r="55"/>' + line(100, 80, 155, 80) + dot(100, 80) + txt(127, 74, `r = ${f.r}`), 'circle'),
    box: f => svg('<path d="M45 60 H135 V130 H45 Z M45 60 L75 35 H165 L135 60 M165 35 V105 L135 130"/>' + txt(90, 146, f.a) + txt(160, 128, f.b) + txt(32, 98, f.c), 'box'),
    bars: f => { const max = Math.max(...f.v);
      return svg(line(20, 130, 190, 130) + f.v.map((v, i) => `<rect x="${32 + i * 40}" y="${130 - v / max * 100}" width="24" height="${v / max * 100}" fill="currentColor" opacity=".35"/>` + txt(44 + i * 40, 124 - v / max * 100, v) + txt(44 + i * 40, 144, i + 1)).join(''), 'bar chart'); }
  };
  const api = { draw: f => (f && F[f.t] ? F[f.t](f) : ''), types: Object.keys(F) };
  if (typeof module !== 'undefined') module.exports = api; else root.Figures = api;
})(this);
