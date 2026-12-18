/* Extra real-life stories for the topics with the best return, so a word problem cannot be learnt as one template.
   Each story is an alternative for Gen.V[id].word; one is picked at random. Load after topics3.js. */
(function (root) {
  const Gen = root.Gen || require('./variants.js'), V = Gen.V;
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const L = (ru, kk, en) => [ru, kk, en], pl = Gen.pl;
  const n = (q, a, steps, wrong = []) => ({ type: 'num', q, a: String(a), steps, wrong: wrong.filter(([v]) => String(v) !== String(a)).map(([v, k]) => [String(v), k]) });
  const S = {
    geom: [
      r => { const b = int(r, 2, 5), q = int(r, 2, 3), k = int(r, 3, 5);
        return n(L(`В первый день у канала ${pl(b, 'подписчик', 'подписчика', 'подписчиков')}, каждый день их в ${q} раза больше. Сколько будет на ${k}-й день?`, `Арнада бірінші күні ${b} жазылушы, күн сайын ${q} есе көбейеді. ${k}-күні неше болады?`, `A channel has ${b} followers on day 1 and ${q} times more each day. How many on day ${k}?`), b * q ** (k - 1), [`b₁ = ${b}, q = ${q}`, `${b} · ${q}^${k - 1}`], [[b * q ** k, 'formula']]); },
      r => { const H = int(r, 2, 12) * 8;
        return n(L(`Мяч падает с ${H} м и после каждого удара подскакивает на половину прежней высоты. Какая высота после третьего удара (м)?`, `Доп ${H} м-ден түсіп, әр соққыдан кейін алдыңғы биіктіктің жартысына көтеріледі. Үшінші соққыдан кейінгі биіктік (м)?`, `A ball drops from ${H} m and rebounds to half the previous height each time. Height after the third bounce (m)?`), H / 8, [`${H} · (1/2)³`], [[H / 4, 'formula'], [H / 6, 'formula']]); }],
    sysineq: [
      r => { const a = int(r, 5, 30) * 100, w = int(r, 3, 12);
        return n(L(`Билет стоит дороже ${a} ₸, но не дороже ${a + w * 100} ₸ (цена в сотнях тенге целая). Сколько возможных цен?`, `Билет ${a} ₸-ден қымбат, бірақ ${a + w * 100} ₸-ден аспайды (бағасы жүздікпен бүтін). Неше баға мүмкін?`, `A ticket costs more than ${a} ₸ but at most ${a + w * 100} ₸ (whole hundreds). How many possible prices?`), w, [`${a / 100} < x ≤ ${a / 100 + w}`], [[w + 1, 'ends'], [w - 1, 'ends']]); },
      r => { const a = int(r, 5, 15), b = a + int(r, 8, 14), c = a + int(r, 2, 5), d = b - int(r, 1, 4);
        return n(L(`Днём в комнате ${a}–${b} °C, ночью по плану ${c}–${d} °C. Сколько целых значений температуры подходят и днём, и ночью?`, `Күндіз бөлмеде ${a}–${b} °C, түнде жоспар бойынша ${c}–${d} °C. Күндіз де, түнде де қанша бүтін мән сәйкес?`, `By day ${a}–${b} °C, by night ${c}–${d} °C. How many whole values suit both?`), d - c + 1, [`[${c}; ${d}]`, `${d} − ${c} + 1`], [[d - c, 'ends'], [b - a + 1, 'read']]); }],
    trig: [
      r => { const k = int(r, 2, 12);
        return n(L(`Лестница длиной ${2 * k} м стоит под углом 30° к земле. На какой высоте она касается стены (м)?`, `Ұзындығы ${2 * k} м сатының жермен бұрышы 30°. Қабырғаға қандай биіктікте тиеді (м)?`, `A ${2 * k} m ladder leans at 30° to the ground. How high does it reach (m)?`), k, ['h = L · sin 30°', `${2 * k} · 1/2`], [[2 * k, 'formula'], [k * 3, 'formula']]); },
      r => { const k = int(r, 2, 15) * 2;
        return n(L(`Солнце стоит под углом 45°, тень дерева ${k} м. Высота дерева (м)?`, `Күн 45° бұрышпен тұр, ағаш көлеңкесі ${k} м. Ағаш биіктігі (м)?`, `The sun is at 45° and a tree casts a ${k} m shadow. Tree height (m)?`), k, ['tg 45° = 1', `h = ${k} · 1`], [[2 * k, 'formula'], [k / 2, 'formula']]); }],
    powers: [
      r => { const x = int(r, 2, 9), h = int(r, 3, 7);
        return n(L(`Число вирусов удваивается каждый час. Сейчас их ${x}. Сколько будет через ${h} ч?`, `Вирус саны сағат сайын екі есе өседі. Қазір ${x}. ${h} сағаттан кейін қанша болады?`, `Viruses double every hour. There are ${x} now. How many after ${h} h?`), x * 2 ** h, [`${x} · 2^${h}`], [[x * 2 * h, 'powMul'], [x * h * h, 'powMul']]); },
      r => { const a = int(r, 2, 5), b = int(r, 2, 5);
        return n(L(`Одна папка весит 2^${a} МБ, в ней 2^${b} таких файлов. Сколько МБ всего?`, `Бір файл 2^${a} МБ, 2^${b} осындай файл бар. Барлығы неше МБ?`, `One file is 2^${a} MB and there are 2^${b} of them. Total MB?`), 2 ** (a + b), [`2^${a} · 2^${b} = 2^${a + b}`], [[2 ** (a * b), 'powMul'], [2 ** a + 2 ** b, 'powMul']]); }],
    rounds: [
      r => { const R = int(r, 2, 10), h = int(r, 3, 15);
        return n(L(`Банка: радиус ${R} см, высота ${h} см, π ≈ 3. Сколько см² бумаги нужно для этикетки по боку?`, `Банка: радиусы ${R} см, биіктігі ${h} см, π ≈ 3. Бүйіріне белгі үшін неше см² қағаз керек?`, `A can has radius ${R} cm, height ${h} cm, π ≈ 3. Label area for the side (cm²)?`), 6 * R * h, [`2 · 3 · ${R} · ${h}`], [[3 * R * R * h, 'formula'], [6 * R * R, 'formula']]); },
      r => { const R = int(r, 1, 12);
        return n(L(`Мяч радиуса ${R} см. При π ≈ 3 площадь его поверхности (см²)?`, `Доптың радиусы ${R} см. π ≈ 3 болғанда беті (см²)?`, `A ball has radius ${R} cm. With π ≈ 3 its surface area (cm²)?`), 12 * R * R, [`4 · 3 · ${R}²`], [[4 * R * R, 'formula'], [6 * R, 'formula']]); }],
    quad: [
      r => { const x = int(r, 2, 9), d = int(r, 1, 6);
        return n(L(`Площадь прямоугольного участка ${x * (x + d)} м², одна сторона на ${d} м длиннее другой. Короткая сторона (м)?`, `Тікбұрышты жер ауданы ${x * (x + d)} м², бір қабырғасы екіншісінен ${d} м ұзын. Қысқа қабырға (м)?`, `A plot has area ${x * (x + d)} m² and one side ${d} m longer. The short side (m)?`), x, [`x(x + ${d}) = ${x * (x + d)}`, `x² + ${d}x − ${x * (x + d)} = 0`], [[x + d, 'read']]); },
      r => { const x = int(r, 2, 8), y = x + int(r, 1, 7);
        return n(L(`Сумма двух чисел ${x + y}, произведение ${x * y}. Найди большее`, `Екі санның қосындысы ${x + y}, көбейтіндісі ${x * y}. Үлкенін тап`, `Two numbers add to ${x + y} and multiply to ${x * y}. Find the larger`), y, [['Виета: x₁ + x₂ = ' + (x + y), 'Виет теоремасы: x₁ + x₂ = ' + (x + y), 'Vieta: x₁ + x₂ = ' + (x + y)], `x₁ · x₂ = ${x * y}`], [[x, 'read'], [x + y, 'vieta']]); }],
    order: [
      r => { const a = int(r, 3, 8) * 100, b = int(r, 4, 9) * 10, k = int(r, 3, 15), c = int(r, 1, 5) * 100;
        return n(L(`Такси: посадка ${a} ₸, ${b} ₸ за км, поездка ${k} км, чаевые ${c} ₸. Сколько всего?`, `Такси: отыру ${a} ₸, шақырымы ${b} ₸, жол ${k} км, шайлық ${c} ₸. Барлығы қанша?`, `Taxi: ${a} ₸ start, ${b} ₸ per km, ${k} km, ${c} ₸ tip. Total?`), a + b * k + c, [`${b} · ${k} = ${b * k}`, `${a} + ${b * k} + ${c}`], [[(a + b) * k + c, 'order']]); }],
    system: [
      r => { let c, a, p1, q1, p2, q2;
        do { c = int(r, 2, 9) * 100; a = c + int(r, 1, 5) * 100; p1 = int(r, 1, 5); q1 = int(r, 1, 5); p2 = int(r, 1, 5); q2 = int(r, 1, 5); } while (p1 * q2 === p2 * q1);
        return n(L(`Взрослых билетов ${p1} и детских ${q1}: вместе ${p1 * a + q1 * c} ₸. Взрослых ${p2} и детских ${q2}: ${p2 * a + q2 * c} ₸. Цена взрослого билета?`, `${p1} ересек және ${q1} бала билеті ${p1 * a + q1 * c} ₸, ал ${p2} ересек және ${q2} бала — ${p2 * a + q2 * c} ₸. Ересек билетінің бағасы?`, `${p1} adult + ${q1} child tickets cost ${p1 * a + q1 * c} ₸ and ${p2} adult + ${q2} child cost ${p2 * a + q2 * c} ₸. Adult price?`), a, [`${p1}x + ${q1}y = ${p1 * a + q1 * c}`, `${p2}x + ${q2}y = ${p2 * a + q2 * c}`], [[c, 'read']]); }],
    rect: [
      r => { const a = int(r, 3, 12), b = int(r, 2, 10), p = int(r, 2, 9) * 100;
        return n(L(`Теплицу ${a} × ${b} м обносят бордюром по периметру, метр стоит ${p} ₸. Сколько стоит бордюр?`, `${a} × ${b} м жылыжайды периметрі бойынша жиектейді, метрі ${p} ₸. Жиек құны?`, `A ${a} × ${b} m greenhouse gets edging along the perimeter at ${p} ₸ per m. Cost?`), 2 * (a + b) * p, [`P = 2 · (${a} + ${b})`, `P · ${p}`], [[a * b * p, 'areaPerim']]); }],
    volume: [
      r => { const a = int(r, 3, 10), b = int(r, 2, 8), h = int(r, 2, 6);
        return n(L(`Аквариум ${a} × ${b} дм, воды налито на высоту ${h} дм. Сколько литров воды (1 дм³ = 1 л)?`, `Аквариум ${a} × ${b} дм, су ${h} дм биіктікке құйылған. Неше литр су (1 дм³ = 1 л)?`, `An aquarium ${a} × ${b} dm is filled to ${h} dm. Litres of water (1 dm³ = 1 L)?`), a * b * h, [`V = ${a} · ${b} · ${h}`], [[2 * (a * b + a * h + b * h), 'formula']]); }],
    muldiv: [
      r => { const k = int(r, 20, 50), m = int(r, 2, 9), rem = int(r, 1, k - 1);
        return n(L(`В автобус садится ${k} человек. Сколько автобусов нужно для ${k * m + rem} человек?`, `Автобусқа ${k} адам сияды. ${k * m + rem} адамға неше автобус керек?`, `A bus seats ${k}. How many buses for ${k * m + rem} people?`), m + 1, [[`${k * m + rem} : ${k} = ${m} (ост. ${rem})`, `${k * m + rem} : ${k} = ${m} (қалдық ${rem})`, `${k * m + rem} : ${k} = ${m} (remainder ${rem})`], ['остаток тоже нужно перевезти', 'қалдықты да тасу керек', 'the remainder still has to be carried']], [[m, 'slip']]); }]
  };
  for (const [id, alts] of Object.entries(S)) {
    const base = V[id] && V[id].word;
    if (!base) continue;
    const all = [base, ...alts];
    V[id].word = r => all[int(r, 0, all.length - 1)](r);
    V[id].stories = all.length;
  }
  if (typeof module !== 'undefined') module.exports = Gen;
})(this);
