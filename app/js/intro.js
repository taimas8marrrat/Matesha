/* First run: a short intro (6 slides), then light or dark theme with live previews. Later: a 6-step tour of the interface.
   Both are overlays on top of the app and leave nothing behind when closed. Texts are [ru, kk, en]. */
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const UI = {
    skip: ['Пропустить', 'Өткізу', 'Skip'], next: ['Далее', 'Әрі қарай', 'Next'], go: ['Начать', 'Бастау', 'Start'],
    light: ['Светлая', 'Ашық', 'Light'], dark: ['Тёмная', 'Күңгірт', 'Dark'],
    themeH: ['Светлая или тёмная?', 'Ашық па, күңгірт пе?', 'Light or dark?'], themeP: ['Поменять можно в настройках.', 'Баптаулардан өзгертуге болады.', 'You can change it in settings.'],
    start: ['Начать', 'Бастау', 'Start'], lostRoot: ['потерян корень', 'түбір жоғалды', 'lost root'], step: ['из', '/', 'of']
  };
  /* one thought per slide. Every claim is something the app does today (see README "Что умеет") */
  const SLIDES = [
    { pic: 'pain', h: ['Задач решено много. А баллы стоят на месте.', 'Есеп көп шығарылды. Ал балл өспей тұр.', "You've solved lots of tasks. The score hasn't moved."],
      p: ['И непонятно, где именно они теряются.', 'Балл қай жерде жоғалатыны белгісіз.', "And it's not clear where the points go."] },
    { pic: 'gap', h: ['Matesha находит пробел. Даже если он с 5 класса.', 'Matesha олқылықты табады. Тіпті 5-сыныптан қалса да.', 'Matesha finds the gap. Even one from grade 5.'],
      p: ['Короткий тест по классам и план от него.', 'Сыныптар бойынша қысқа тест және соған сай жоспар.', 'A short test by grade, and a plan built on it.'] },
    { pic: 'mistake', h: ['Сборник скажет «неверно». Matesha скажет, какая ошибка.', 'Жинақ «қате» дейді. Matesha қандай қате екенін айтады.', 'A test book says “wrong”. Matesha says which mistake.'],
      p: ['И даст задачи именно на неё.', 'Және дәл соған есептер береді.', 'Then gives you tasks on exactly that.'] },
    { pic: 'daily', h: ['Видео смотришь. Здесь решаешь сам, каждый день.', 'Бейнені көресің. Мұнда күн сайын өзің шығарасың.', 'Videos you watch. Here you solve, every day.'],
      p: ['Бесплатно, без интернета, задачи не кончаются.', 'Тегін, интернетсіз, есептер таусылмайды.', 'Free, offline, and the tasks never run out.'] },
    { pic: 'honest', h: ['Честно: живого учителя здесь нет.', 'Шынын айтсақ: мұнда тірі мұғалім жоқ.', "Honestly: there's no live teacher here."],
      p: ['Задачи по шаблонам, пробный ЕНТ не официальный. Застрял надолго, спроси человека.', 'Есептер үлгі бойынша, сынақ ҰБТ ресми емес. Ұзақ тұрып қалсаң, адамнан сұра.', "Tasks follow templates, the mock isn't the official test. Stuck for long? Ask a person."] },
    { pic: 'brand', slogan: true }
  ];
  /* SLOGAN: not chosen yet. The owner picks one of these (or their own) before release */
  const SLOGANS = [
    ['Понимать, а не зубрить.', 'Жаттама, түсін.', 'Understand, don’t cram.'],
    ['Найди пробел. Закрой. Иди дальше.', 'Олқылықты тап. Жап. Алға бас.', 'Find the gap. Close it. Move on.'],
    ['Математика растёт вместе с тобой.', 'Математика сенімен бірге өседі.', 'Maths that grows with you.']
  ];
  const ICON = '<svg viewBox="0 0 512 512" aria-hidden="true"><rect width="512" height="512" rx="112" fill="#1f8a65"/><g transform="translate(256 256) scale(0.92) translate(-297 -250)"><path d="M96 286l52-26 70 136 96-280h110" fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/><path d="M218 396c-14 22-36 34-60 38M218 396c4 24 0 44-12 62M218 396c18 14 38 20 58 20" fill="none" stroke="#bde8c8" stroke-width="12" stroke-linecap="round"/><path d="M424 116c0-46 30-74 74-74 0 46-30 74-74 74z" fill="#9be38a"/><path d="M424 116c-6-34-34-54-66-52 2 34 30 56 66 52z" fill="#c8f2b8"/></g></svg>';

  const pics = {
    // more and more tasks, a flat score line
    pain: () => `<svg viewBox="0 0 320 180" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect class="i-bar" style="--d:${i * 70}ms" x="${22 + i * 42}" y="${150 - 18 - i * 15}" width="26" height="${18 + i * 15}" rx="6"/>`).join('')}
      <path class="flat" d="M18 58H302"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle class="dot" cx="${35 + i * 42}" cy="58" r="6"/>`).join('')}<path class="base" d="M10 151H310"/></svg>`,
    // grade steps 4..11, one missing
    gap: () => `<svg viewBox="0 0 320 180" aria-hidden="true">${[4, 5, 6, 7, 8, 9, 10, 11].map((g, i) => `<g class="${g === 5 ? 'hole' : 'stp'}" style="--d:${i * 60}ms"><rect x="${12 + i * 37}" y="${150 - 16 - i * 15}" width="34" height="${16 + i * 15}" rx="6"/><text x="${29 + i * 37}" y="${168}">${g}</text></g>`).join('')}
      <circle class="ring" cx="66" cy="${150 - 16 - 15 + 8}" r="26"/></svg>`,
    mistake: l => `<div class="mcard"><div class="eq">x² = 9</div><div class="eq"><span class="wrong">x = 3</span></div><div class="chip">${esc(UI.lostRoot[l])}: x = −3</div></div>`,
    daily: () => `<div class="week">${[0, 1, 2, 3, 4, 5, 6].map(i => `<span style="--d:${i * 80}ms"></span>`).join('')}</div>
      <div class="chips"><b>0 ₸</b><b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5.2-2.7M19 13a10 10 0 0 0-2.3-1.6M2 8.8A15 15 0 0 1 6.4 6M22 8.8A15 15 0 0 0 10.7 5.1M12 20h.01"/></svg></b><b>∞</b></div>`,
    honest: () => `<svg viewBox="0 0 320 180" aria-hidden="true"><g class="ghost"><circle cx="160" cy="62" r="30"/><path d="M100 160c0-34 27-56 60-56s60 22 60 56"/></g></svg>`,
    brand: () => `<div class="brand">${ICON}</div>`
  };

  /* small phone mock-ups of three main screens, drawn with the app's own colour variables, so they follow the theme live */
  const navBar = on => `<i class="pn">${[0, 1, 2, 3, 4].map(i => `<u class="${i === 2 ? 'c' : ''} ${i === on ? 'on' : ''}"></u>`).join('')}</i>`;
  const PHONES = l => [
    `<div class="ph"><i class="tree"><svg viewBox="0 0 120 100"><path d="M20 92h80" stroke="var(--line)" stroke-width="3"/><path d="M60 92V48" stroke="var(--trunk)" stroke-width="6"/><circle cx="60" cy="44" r="20" fill="var(--leaf)"/><circle cx="42" cy="62" r="8" fill="var(--leaf)"/><circle cx="78" cy="56" r="8" fill="var(--leaf)"/></svg></i><i class="ln w60"></i><i class="ln w40"></i><i class="cta">${esc(UI.start[l])}</i><i class="cd"><i class="ln w70"></i><i class="pr"><u style="width:62%"></u></i><i class="ln w50"></i><i class="pr"><u style="width:35%"></u></i></i>${navBar(0)}</div>`,
    `<div class="ph"><i class="ln w50 h"></i><i class="tabs"><u class="on"></u><u></u><u></u><u></u></i>${['m', 'm', 'p', 'r', 'o', 'l'].map(s => `<i class="row"><u class="st ${s}"></u><i class="ln w${s === 'l' ? 40 : 60}"></i></i>`).join('')}${navBar(1)}</div>`,
    `<div class="ph"><i class="ln w40 h"></i><i class="cd chart">${[38, 52, 47, 66, 74].map(v => `<u style="height:${v}%"></u>`).join('')}<b></b></i><i class="cta">ЕНТ</i><i class="ln w60"></i><i class="ln w50"></i>${navBar(2)}</div>`
  ];

  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let open = false;

  /* opts: { lang, theme: 'light'|'dark'|null, setTheme(t), done(), demo } */
  function start(opts) {
    if (open) return; open = true;
    const l = opts.lang, n = SLIDES.length + 1, root = document.createElement('div');
    let slogan = Math.max(0, Math.min(SLOGANS.length - 1, opts.slogan || 0)), cur = -1;
    const sys = () => (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    let theme = opts.theme || sys();
    const sloganSlide = () => `<div class="pic">${pics.brand()}</div><p class="name">Matesha</p><h2 data-slogan>${esc(SLOGANS[slogan][l])}</h2>${opts.demo ? `<button type="button" class="draft" data-i="slogan">Слоган: вариант ${slogan + 1} из ${SLOGANS.length} · сменить</button>` : ''}`;
    root.className = 'intro'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Matesha');
    root.innerHTML = `<div class="i-top"><div class="i-dots">${Array.from({ length: n }, () => '<u><b></b></u>').join('')}</div><button type="button" class="i-skip" data-i="skip">${esc(UI.skip[l])}</button></div>
      <div class="i-track" tabindex="-1">${SLIDES.map((s, i) => `<section class="i-slide${s.slogan ? ' brand-s' : ''}" data-pic="${s.pic}" aria-roledescription="slide" aria-label="${i + 1} / ${n}">${s.slogan ? sloganSlide() : `<div class="pic">${pics[s.pic](l)}</div><h2>${esc(s.h[l])}</h2><p>${esc(s.p[l])}</p>`}</section>`).join('')}
      <section class="i-slide theme-s" aria-label="${n} / ${n}"><h2>${esc(UI.themeH[l])}</h2>
        <div class="seg" role="radiogroup">${['light', 'dark'].map(v => `<button type="button" role="radio" data-i="theme" data-v="${v}" aria-checked="${theme === v}">${v === 'light' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'}${esc(UI[v][l])}</button>`).join('')}</div>
        <div class="phones">${PHONES(l).join('')}</div><p>${esc(UI.themeP[l])}</p></section></div>
      <div class="i-bottom"><button type="button" class="i-next" data-i="next">${esc(UI.next[l])}</button></div>`;
    document.body.appendChild(root);
    document.body.classList.add('intro-on');
    const track = root.querySelector('.i-track'), slides = [...root.querySelectorAll('.i-slide')], dots = [...root.querySelectorAll('.i-dots u')], nextB = root.querySelector('.i-next'), skipB = root.querySelector('.i-skip');
    /* nothing is stored until the learner taps: without a tap the app keeps following the phone */
    let picked = !!opts.theme;
    const setT = (v, tap) => { theme = v; if (tap) { picked = true; opts.setTheme(v); } root.querySelectorAll('[data-i=theme]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === v))); };
    setT(theme);
    const show = i => {
      if (i === cur) return; cur = i;
      slides.forEach((s, k) => { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', String(k !== i)); s.inert = k !== i; });
      dots.forEach((d, k) => d.dataset.s = k < i ? 'done' : k === i ? 'now' : '');
      nextB.textContent = UI[i === n - 1 ? 'go' : 'next'][l];
      skipB.hidden = i === n - 1;
      root.classList.toggle('mid', i >= n - 2);
    };
    const goTo = i => { i = Math.max(0, Math.min(n - 1, i)); track.scrollTo({ left: i * track.clientWidth, behavior: reduced() ? 'auto' : 'smooth' }); show(i); };
    let raf;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => show(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)))); }, { passive: true });
    const close = () => { open = false; document.removeEventListener('keydown', key); root.classList.add('out'); document.body.classList.remove('intro-on'); setTimeout(() => root.remove(), reduced() ? 0 : 320); opts.done(picked ? theme : null); };
    const key = e => { if (e.key === 'ArrowRight') goTo(cur + 1); else if (e.key === 'ArrowLeft') goTo(cur - 1); else if (e.key === 'Escape' && cur < n - 1) goTo(n - 1); };
    document.addEventListener('keydown', key);
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-i]'); if (!b) return;
      const a = b.dataset.i;
      if (a === 'next') return cur === n - 1 ? close() : goTo(cur + 1);
      if (a === 'skip') return goTo(n - 1);
      if (a === 'theme') return setT(b.dataset.v, true);
      if (a === 'slogan') { slogan = (slogan + 1) % SLOGANS.length; slides[SLIDES.length - 1].innerHTML = sloganSlide(); }
    });
    window.addEventListener('resize', () => { if (open) track.scrollTo({ left: cur * track.clientWidth }); });
    show(0);
    nextB.focus({ preventScroll: true });
  }

  /* the tour: one element lit up at a time, one sentence next to it. steps: [{ el: () => Element, text: [ru, kk, en] }] */
  function tour(steps, l, done) {
    steps = steps.filter(s => s.el());
    if (!steps.length || open) return done();
    open = true;
    const root = document.createElement('div');
    root.className = 'tour'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    root.innerHTML = `<div class="hole"></div><div class="tip" aria-live="polite"><p></p><div class="t-row"><small></small><button type="button" class="t-skip" data-t="skip">${esc(UI.skip[l])}</button><button type="button" class="t-next" data-t="next">${esc(UI.next[l])}</button></div></div>`;
    document.body.appendChild(root);
    const hole = root.querySelector('.hole'), tip = root.querySelector('.tip');
    let i = 0;
    const place = () => {
      const el = steps[i].el(); if (!el) return;
      const r = el.getBoundingClientRect(), pad = 8, vw = innerWidth, vh = innerHeight;
      Object.assign(hole.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px', borderRadius: (r.width < 90 ? 22 : 18) + 'px' });
      const tw = Math.min(340, vw - 24), below = r.top + r.height / 2 < vh / 2;
      tip.style.width = tw + 'px';
      tip.style.left = Math.max(12, Math.min(vw - tw - 12, r.left + r.width / 2 - tw / 2)) + 'px';
      if (below) { tip.style.top = r.bottom + pad + 14 + 'px'; tip.style.bottom = 'auto'; } else { tip.style.bottom = vh - r.top + pad + 14 + 'px'; tip.style.top = 'auto'; }
      tip.dataset.side = below ? 'below' : 'above';
    };
    const show = () => {
      const el = steps[i].el();
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) el.scrollIntoView({ block: 'center', behavior: 'auto' });
      tip.querySelector('p').textContent = steps[i].text[l];
      tip.querySelector('small').textContent = `${i + 1} ${UI.step[l]} ${steps.length}`;
      tip.querySelector('.t-next').textContent = UI[i === steps.length - 1 ? 'go' : 'next'][l];
      tip.querySelector('.t-skip').hidden = i === steps.length - 1;
      tip.classList.remove('in'); void tip.offsetWidth; tip.classList.add('in');
      place();
      tip.querySelector('.t-next').focus({ preventScroll: true });
    };
    const close = () => { open = false; removeEventListener('resize', place); removeEventListener('scroll', place, true); document.removeEventListener('keydown', key); root.remove(); done(); };
    const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); next(); } };
    const next = () => (i === steps.length - 1 ? close() : (i++, show()));
    root.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) (b.dataset.t === 'next' ? next : close)(); e.stopPropagation(); });
    addEventListener('resize', place); addEventListener('scroll', place, true); document.addEventListener('keydown', key);
    show();
  }

  /* what the tour points at, in this order */
  const TOUR = [
    ['[data-testid=start]', ['Одна кнопка: занятие на сегодня.', 'Бір батырма: бүгінгі сабақ.', "One button: today's session."]],
    ['.hero .sprout', ['Дерево растёт с каждой освоенной темой.', 'Әр меңгерілген тақырыппен ағаш өседі.', 'The tree grows with every topic you master.']],
    ['[data-testid=nav-lib]', ['Все темы: с 4 класса до вуза.', 'Барлық тақырып: 4-сыныптан ЖОО-ға дейін.', 'All topics, from grade 4 to university.']],
    ['[data-testid=nav-exam]', ['Пробный ЕНТ. Новый вариант каждую неделю.', 'Сынақ ҰБТ. Апта сайын жаңа нұсқа.', 'Mock UNT. A new version every week.']],
    ['[data-testid=nav-planTab]', ['План до экзамена по твоей скорости.', 'Емтиханға дейінгі жоспар, сенің жылдамдығыңмен.', 'Your plan to the exam, at your own speed.']],
    ['[data-testid=nav-progress]', ['Прогресс и настройки. Этот тур тоже там.', 'Үлгерім мен баптаулар. Бұл тур да сонда.', 'Progress and settings. This tour lives there too.']]
  ].map(([sel, text]) => ({ el: () => { const e = document.querySelector(sel); return e && e.getClientRects().length ? e : null; }, text }));

  window.Intro = { start, tour: (l, done) => tour(TOUR, l, done), isOpen: () => open, SLOGANS };
})();
