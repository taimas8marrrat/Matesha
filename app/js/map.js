/* Curriculum map. grade 12 = higher maths. core = the 80/20 topics. need = prerequisites.
   Texts are [ru, kk, en]. A topic is playable when Gen.G has a generator with its id. */
(function (root) {
  const STRANDS = { num: ['Числа', 'Сандар', 'Numbers'], alg: ['Алгебра', 'Алгебра', 'Algebra'], fun: ['Функции', 'Функциялар', 'Functions'],
    geo: ['Геометрия', 'Геометрия', 'Geometry'], data: ['Вероятность и данные', 'Ықтималдық және деректер', 'Probability and data'], calc: ['Анализ', 'Анализ', 'Calculus'] };
  const M = [];
  // id, grade, strand, core, need, name, rule, simple
  const add = (id, g, s, core, need, name, rule, simple) => M.push({ id, g, s, core: !!core, need: need ? need.split(' ') : [], name, rule, simple });

  add('order', 4, 'num', 1, '', ['Порядок действий', 'Амалдар реті', 'Order of operations'],
    ['Скобки, затем · и :, потом + и −.', 'Алдымен жақша, сосын · және :, соңында + және −.', 'Brackets first, then · and :, then + and −.'],
    ['Умножение «склеивает» числа крепче сложения.', 'Көбейту сандарды қосудан гөрі мықтырақ «жабыстырады».', 'Multiplication glues numbers tighter than addition.']);
  add('muldiv', 4, 'num', 1, '', ['Умножение и деление', 'Көбейту және бөлу', 'Multiplication and division'],
    ['Разбей число на десятки и единицы. Деление проверяй умножением.', 'Санды ондық пен бірлікке жікте. Бөлуді көбейтумен тексер.', 'Split into tens and ones. Check division by multiplying.'],
    ['47·6 — это 40·6 и ещё 7·6.', '47·6 дегеніміз 40·6 және тағы 7·6.', '47·6 is 40·6 plus 7·6.']);
  add('rect', 4, 'geo', 0, 'muldiv', ['Площадь и периметр', 'Аудан және периметр', 'Area and perimeter'],
    ['P = 2(a+b), S = a·b.', 'P = 2(a+b), S = a·b.', 'P = 2(a+b), S = a·b.'],
    ['Периметр — забор вокруг, площадь — плитка внутри.', 'Периметр — айнала қоршау, аудан — ішіндегі тақта.', 'Perimeter is the fence, area is the tiles inside.']);
  add('fracAdd', 5, 'num', 1, 'muldiv', ['Сложение дробей', 'Бөлшектерді қосу', 'Adding fractions'],
    ['Приведи к общему знаменателю, сложи числители.', 'Ортақ бөлімге келтіріп, алымдарын қос.', 'Make a common denominator, add the numerators.'],
    ['Половинки и трети нельзя считать вместе, пока не нарежешь одинаковые куски.', 'Жарты мен үштен бірді бірдей бөлікке кеспей қосуға болмайды.', 'Cut halves and thirds into equal pieces before counting.']);
  add('fracMul', 5, 'num', 1, 'muldiv', ['Умножение и деление дробей', 'Бөлшектерді көбейту және бөлу', 'Multiplying and dividing fractions'],
    ['Умножай верх на верх, низ на низ. Делить — умножить на перевёрнутую.', 'Алымды алымға, бөлімді бөлімге көбейт. Бөлу — кері бөлшекке көбейту.', 'Top by top, bottom by bottom. To divide, multiply by the flipped one.'],
    ['Половина от трети — это одна шестая.', 'Үштен бірдің жартысы — алтыдан бір.', 'Half of a third is a sixth.']);
  add('decimals', 5, 'num', 0, 'muldiv', ['Десятичные дроби', 'Ондық бөлшектер', 'Decimals'],
    ['Складывай разряд под разрядом, запятая под запятой.', 'Разрядты разрядтың астына, үтірді үтірдің астына жаз.', 'Line up the decimal points.'],
    ['Это как деньги: тенге к тенге, тиыны к тиынам.', 'Ақша сияқты: теңге теңгеге, тиын тиынға.', 'Like money: coins with coins.']);
  add('percent', 6, 'num', 1, 'fracMul', ['Проценты', 'Пайыз', 'Percentages'],
    ['p% от n = n·p/100. Рост на p% — умножь на (100+p)/100.', 'n санының p%-ы = n·p/100. p%-ға өсу — (100+p)/100-ге көбейту.', 'p% of n = n·p/100. To raise by p%, multiply by (100+p)/100.'],
    ['1% — это одна сотая часть.', '1% — жүзден бір бөлік.', '1% is one hundredth.']);
  add('ratio', 6, 'num', 1, 'fracMul', ['Пропорции', 'Пропорция', 'Ratios and proportions'],
    ['a:b = c:d, значит a·d = b·c.', 'a:b = c:d болса, a·d = b·c.', 'If a:b = c:d then a·d = b·c.'],
    ['Вдвое больше гостей — вдвое больше риса.', 'Қонақ екі есе көп болса, күріш те екі есе көп.', 'Twice the guests, twice the rice.']);
  add('signed', 6, 'num', 1, 'order', ['Отрицательные числа', 'Теріс сандар', 'Negative numbers'],
    ['Минус на минус даёт плюс. Вычесть отрицательное — прибавить.', 'Минус пен минус — плюс. Теріс санды азайту — қосу.', 'Minus times minus is plus. Subtracting a negative adds.'],
    ['Отмени долг — станешь богаче.', 'Қарызды өшірсең, байисың.', 'Cancel a debt and you are richer.']);
  add('linear', 6, 'alg', 1, 'signed', ['Линейные уравнения', 'Сызықтық теңдеулер', 'Linear equations'],
    ['Перенеси числа с обратным знаком, потом раздели на коэффициент.', 'Сандарды қарсы таңбамен көшіріп, коэффициентке бөл.', 'Move numbers across with the opposite sign, then divide.'],
    ['Уравнение — весы: что сделал слева, сделай справа.', 'Теңдеу — таразы: сол жаққа не істесең, оң жаққа да соны істе.', 'An equation is a scale: do the same on both sides.']);
  add('powers', 7, 'alg', 1, 'muldiv', ['Степени', 'Дәрежелер', 'Powers'],
    ['aᵐ·aⁿ = aᵐ⁺ⁿ.', 'aᵐ·aⁿ = aᵐ⁺ⁿ.', 'aᵐ·aⁿ = aᵐ⁺ⁿ.'],
    ['Степень считает, сколько раз число умножили на себя.', 'Дәреже сан өзіне неше рет көбейтілгенін санайды.', 'A power counts how many times a number multiplies itself.']);
  add('brackets', 7, 'alg', 1, 'signed powers', ['Раскрытие скобок', 'Жақшаны ашу', 'Expanding brackets'],
    ['Каждый член первой скобки умножь на каждый член второй.', 'Бірінші жақшаның әр мүшесін екіншісінің әр мүшесіне көбейт.', 'Multiply every term by every term.'],
    ['Все здороваются со всеми.', 'Бәрі бәрімен амандасады.', 'Everyone shakes hands with everyone.']);
  add('squares', 7, 'alg', 0, 'brackets', ['Разность квадратов', 'Квадраттар айырымы', 'Difference of squares'],
    ['a² − b² = (a−b)(a+b).', 'a² − b² = (a−b)(a+b).', 'a² − b² = (a−b)(a+b).'],
    ['Из большого квадрата вырезали маленький и сложили прямоугольник.', 'Үлкен квадраттан кішісін қиып, тіктөртбұрыш жинадық.', 'Cut a small square out and rearrange into a rectangle.']);
  add('linfun', 7, 'fun', 1, 'linear', ['Линейная функция', 'Сызықтық функция', 'Linear functions'],
    ['y = kx + b: k — наклон, b — старт при x = 0.', 'y = kx + b: k — көлбеулік, b — x = 0 болғандағы мән.', 'y = kx + b: k is slope, b is the value at x = 0.'],
    ['Такси: b — посадка, k — цена километра.', 'Такси: b — отыру ақысы, k — бір шақырым бағасы.', 'A taxi: b is the start fee, k the price per km.']);
  add('system', 7, 'alg', 0, 'linear', ['Системы уравнений', 'Теңдеулер жүйесі', 'Systems of equations'],
    ['Сложи или подставь, чтобы осталась одна переменная.', 'Бір айнымалы қалу үшін қос немесе орнына қой.', 'Add or substitute until one unknown is left.'],
    ['Две подсказки про два неизвестных.', 'Екі белгісіз туралы екі кеңес.', 'Two clues about two unknowns.']);
  add('angles', 7, 'geo', 1, 'signed', ['Углы треугольника', 'Үшбұрыш бұрыштары', 'Triangle angles'],
    ['Сумма углов треугольника 180°.', 'Үшбұрыш бұрыштарының қосындысы 180°.', 'The angles of a triangle add to 180°.'],
    ['Оторви три уголка и сложи — получится прямая.', 'Үш бұрышты жыртып қатар қойсаң, түзу шығады.', 'Put the three corners together and they make a line.']);
  add('quad', 8, 'alg', 1, 'brackets roots', ['Квадратные уравнения', 'Квадрат теңдеулер', 'Quadratic equations'],
    ['D = b² − 4ac, x = (−b ± √D)/2a. Виет: x₁+x₂ = −p, x₁x₂ = q.', 'D = b² − 4ac, x = (−b ± √D)/2a. Виет теоремасы: x₁+x₂ = −p, x₁x₂ = q.', 'D = b² − 4ac, x = (−b ± √D)/2a. Vieta: x₁+x₂ = −p, x₁x₂ = q.'],
    ['Подбери два числа по сумме и произведению.', 'Қосындысы мен көбейтіндісі бойынша екі санды тап.', 'Find two numbers from their sum and product.']);
  add('roots', 8, 'num', 1, 'powers', ['Квадратные корни', 'Квадрат түбірлер', 'Square roots'],
    ['√a — неотрицательное число, квадрат которого a.', '√a — квадраты a болатын теріс емес сан.', '√a is the non-negative number whose square is a.'],
    ['Сторона квадрата, если знаешь его площадь.', 'Ауданы белгілі квадраттың қабырғасы.', 'The side of a square when you know its area.']);
  add('pythag', 8, 'geo', 1, 'roots angles', ['Теорема Пифагора', 'Пифагор теоремасы', 'Pythagorean theorem'],
    ['c² = a² + b² в прямоугольном треугольнике.', 'Тікбұрышты үшбұрышта c² = a² + b².', 'In a right triangle c² = a² + b².'],
    ['Два маленьких квадрата вместе равны большому.', 'Екі кіші квадрат бірге үлкеніне тең.', 'The two small squares fill the big one.']);
  add('ineq', 8, 'alg', 0, 'linear', ['Неравенства', 'Теңсіздіктер', 'Inequalities'],
    ['Делишь на отрицательное — переверни знак.', 'Теріс санға бөлсең, таңбаны ауыстыр.', 'Dividing by a negative flips the sign.'],
    ['Минус зеркалит числовую прямую.', 'Минус сан түзуін айнадай аударады.', 'A minus mirrors the number line.']);
  add('arith', 9, 'fun', 0, 'linfun', ['Арифметическая прогрессия', 'Арифметикалық прогрессия', 'Arithmetic progression'],
    ['aₙ = a₁ + (n−1)d.', 'aₙ = a₁ + (n−1)d.', 'aₙ = a₁ + (n−1)d.'],
    ['Одинаковые шаги по лестнице.', 'Баспалдақпен бірдей қадам.', 'Equal steps on a ladder.']);
  add('geom', 9, 'fun', 0, 'powers', ['Геометрическая прогрессия', 'Геометриялық прогрессия', 'Geometric progression'],
    ['bₙ = b₁·qⁿ⁻¹.', 'bₙ = b₁·qⁿ⁻¹.', 'bₙ = b₁·qⁿ⁻¹.'],
    ['Каждый раз во столько же раз больше.', 'Әр жолы бірдей есе артады.', 'Grows by the same factor each time.']);
  add('prob', 9, 'data', 1, 'fracAdd', ['Вероятность', 'Ықтималдық', 'Probability'],
    ['P = подходящие исходы / все исходы.', 'P = қолайлы нәтижелер / барлық нәтиже.', 'P = favourable outcomes / all outcomes.'],
    ['Доля «твоих» шаров в мешке.', 'Қаптағы «сенің» шарларыңның үлесі.', 'The share of your balls in the bag.']);
  add('stats', 9, 'data', 1, 'muldiv', ['Среднее и данные', 'Орта мән және деректер', 'Mean and data'],
    ['Среднее = сумма / количество.', 'Орта мән = қосынды / саны.', 'Mean = sum / count.'],
    ['Раздай всем поровну.', 'Бәріне тең бөліп бер.', 'Share it all out equally.']);
  add('trig', 9, 'geo', 1, 'pythag ratio', ['Основы тригонометрии', 'Тригонометрия негіздері', 'Basic trigonometry'],
    ['sin = противолежащий/гипотенуза, cos = прилежащий/гипотенуза.', 'sin = қарсы катет/гипотенуза, cos = іргелес катет/гипотенуза.', 'sin = opposite/hypotenuse, cos = adjacent/hypotenuse.'],
    ['Как круто поднимается горка.', 'Төбенің қаншалықты тік екені.', 'How steep a slope is.']);
  add('logs', 10, 'fun', 1, 'powers', ['Логарифмы', 'Логарифмдер', 'Logarithms'],
    ['logₐb = n значит aⁿ = b.', 'logₐb = n дегеніміз aⁿ = b.', 'logₐb = n means aⁿ = b.'],
    ['Вопрос: в какую степень возвести a, чтобы получить b?', 'Сұрақ: b алу үшін a-ны қай дәрежеге шығару керек?', 'To what power must a be raised to get b?']);
  add('expeq', 10, 'alg', 0, 'powers linear', ['Показательные уравнения', 'Көрсеткіштік теңдеулер', 'Exponential equations'],
    ['Приведи к одному основанию и приравняй степени.', 'Бір негізге келтіріп, дәрежелерді теңестір.', 'Use one base and equate the exponents.'],
    ['Равные основания — сравниваем только этажи.', 'Негіздері тең болса, тек дәрежені салыстырамыз.', 'Same base: compare only the exponents.']);
  add('deriv', 10, 'calc', 1, 'linfun powers', ['Производная', 'Туынды', 'Derivative'],
    ['(axⁿ)′ = a·n·xⁿ⁻¹.', '(axⁿ)′ = a·n·xⁿ⁻¹.', '(axⁿ)′ = a·n·xⁿ⁻¹.'],
    ['Спидометр: скорость изменения прямо сейчас.', 'Спидометр: дәл қазіргі өзгеру жылдамдығы.', 'A speedometer: the rate of change right now.']);
  add('integral', 11, 'calc', 1, 'deriv', ['Интеграл', 'Интеграл', 'Integral'],
    ['∫ₐᵇ f = F(b) − F(a), где F′ = f.', '∫ₐᵇ f = F(b) − F(a), мұндағы F′ = f.', '∫ₐᵇ f = F(b) − F(a) where F′ = f.'],
    ['Площадь под графиком; обратное к производной.', 'График астындағы аудан; туындыға кері амал.', 'Area under the graph; the reverse of a derivative.']);
  add('volume', 11, 'geo', 0, 'rect powers', ['Объёмы тел', 'Денелердің көлемі', 'Volumes of solids'],
    ['V = S основания · h (призма, цилиндр).', 'V = табан ауданы · h (призма, цилиндр).', 'V = base area · h (prism, cylinder).'],
    ['Стопка одинаковых блинов.', 'Бірдей құймақтар үйіндісі.', 'A stack of identical pancakes.']);
  add('limit', 12, 'calc', 1, 'squares linfun', ['Пределы', 'Шектер', 'Limits'],
    ['Получил 0/0 — разложи и сократи.', '0/0 шықса, жіктеп, қысқарт.', 'If you get 0/0, factor and cancel.'],
    ['К чему подбирается значение, когда x всё ближе.', 'x жақындаған сайын мән неге ұмтылады.', 'Where the value heads as x gets closer.']);
  add('chain', 12, 'calc', 1, 'deriv', ['Производная сложной функции', 'Күрделі функцияның туындысы', 'Chain rule'],
    ['(f(g(x)))′ = f′(g)·g′.', '(f(g(x)))′ = f′(g)·g′.', '(f(g(x)))′ = f′(g)·g′.'],
    ['Матрёшка: снаружи внутрь, и всё перемножить.', 'Матрешка: сырттан ішке қарай, бәрін көбейт.', 'Nesting dolls: outside in, multiply it all.']);
  add('det', 12, 'alg', 1, 'signed system', ['Матрицы и определитель', 'Матрица және анықтауыш', 'Matrices and determinants'],
    ['det [a b; c d] = ad − bc.', 'det [a b; c d] = ad − bc.', 'det [a b; c d] = ad − bc.'],
    ['Во сколько раз матрица растягивает площадь.', 'Матрица ауданды неше есе созады.', 'How much the matrix stretches area.']);
  add('comb', 12, 'data', 1, 'prob', ['Комбинаторика', 'Комбинаторика', 'Combinatorics'],
    ['C(n,k) = n!/(k!(n−k)!).', 'C(n,k) = n!/(k!(n−k)!).', 'C(n,k) = n!/(k!(n−k)!).'],
    ['Команда без ролей: порядок не важен.', 'Рөлсіз команда: реті маңызды емес.', 'A team without roles: order does not matter.']);
  add('expect', 12, 'data', 0, 'prob percent', ['Матожидание', 'Математикалық күтім', 'Expected value'],
    ['E = сумма (значение · вероятность).', 'E = (мән · ықтималдық) қосындысы.', 'E = sum of value · probability.'],
    ['Средний итог, если играть очень много раз.', 'Өте көп ойнағандағы орташа нәтиже.', 'The average result over very many plays.']);

  add('units', 4, 'num', 0, 'muldiv', ['Единицы измерения', 'Өлшем бірліктері', 'Units of measure'],
    ['1 км = 1000 м, 1 кг = 1000 г, 1 ч = 60 мин.', '1 км = 1000 м, 1 кг = 1000 г, 1 сағ = 60 мин.', '1 km = 1000 m, 1 kg = 1000 g, 1 h = 60 min.'],
    ['Мелких единиц всегда получается больше.', 'Ұсақ бірлікке ауыстырғанда сан үлкейеді.', 'Smaller units give a bigger number.']);
  add('motion', 4, 'fun', 1, 'muldiv', ['Задачи на движение', 'Қозғалыс есептері', 'Speed, time, distance'],
    ['s = v·t, v = s/t, t = s/v.', 's = v·t, v = s/t, t = s/v.', 's = v·t, v = s/t, t = s/v.'],
    ['Скорость — сколько пути за один час.', 'Жылдамдық — бір сағатта жүрілетін жол.', 'Speed is the distance per hour.']);
  add('gcdlcm', 5, 'num', 0, 'muldiv', ['НОД и НОК', 'ЕҮОБ және ЕКОЕ', 'GCD and LCM'],
    ['НОД · НОК = a · b.', 'ЕҮОБ · ЕКОЕ = a · b.', 'GCD · LCM = a · b.'],
    ['НОД — самый большой общий кусок, НОК — первая общая встреча.', 'ЕҮОБ — ең үлкен ортақ бөлік, ЕКОЕ — алғашқы ортақ кездесу.', 'GCD is the biggest shared piece, LCM the first shared meeting.']);
  add('factor', 7, 'alg', 0, 'brackets', ['Разложение на множители', 'Көбейткіштерге жіктеу', 'Factoring'],
    ['Вынеси общий множитель: ab + ac = a(b + c).', 'Ортақ көбейткішті жақша сыртына шығар: ab + ac = a(b + c).', 'Take out the common factor: ab + ac = a(b + c).'],
    ['Раскрытие скобок наоборот.', 'Жақшаны ашуға кері амал.', 'Expanding, in reverse.']);
  add('circle', 8, 'geo', 1, 'powers', ['Окружность и круг', 'Шеңбер және дөңгелек', 'Circle'],
    ['C = 2πr, S = πr².', 'C = 2πr, S = πr².', 'C = 2πr, S = πr².'],
    ['Длина — ободок, площадь — всё внутри.', 'Ұзындық — жиегі, аудан — іші.', 'Circumference is the rim, area is the inside.']);
  add('similar', 8, 'geo', 1, 'ratio angles', ['Подобие треугольников', 'Үшбұрыштардың ұқсастығы', 'Similar triangles'],
    ['Стороны подобных треугольников пропорциональны, площади — как k².', 'Ұқсас үшбұрыштардың қабырғалары пропорционал, аудандары k² қатынасында.', 'Sides scale by k, areas by k².'],
    ['Одна форма, разный масштаб, как фото.', 'Пішіні бірдей, масштабы әртүрлі, фото сияқты.', 'Same shape, different zoom.']);
  add('coord', 8, 'geo', 0, 'pythag', ['Координаты', 'Координаталар', 'Coordinates'],
    ['d = √((x₂−x₁)² + (y₂−y₁)²).', 'd = √((x₂−x₁)² + (y₂−y₁)²).', 'd = √((x₂−x₁)² + (y₂−y₁)²).'],
    ['Расстояние по карте — это гипотенуза.', 'Картадағы қашықтық — гипотенуза.', 'Distance on a map is a hypotenuse.']);
  add('parabola', 9, 'fun', 1, 'quad linfun', ['Квадратичная функция', 'Квадраттық функция', 'Quadratic functions'],
    ['Вершина параболы: x₀ = −b/2a.', 'Парабола төбесі: x₀ = −b/2a.', 'Vertex of a parabola: x₀ = −b/2a.'],
    ['Траектория брошенного мяча.', 'Лақтырылған доптың жолы.', 'The path of a thrown ball.']);
  add('quadineq', 9, 'alg', 1, 'quad ineq', ['Квадратные неравенства', 'Квадрат теңсіздіктер', 'Quadratic inequalities'],
    ['Найди корни, затем определи знак на промежутках.', 'Түбірлерді тауып, аралықтардағы таңбаны анықта.', 'Find the roots, then check the sign between them.'],
    ['Где парабола выше нуля, а где ниже.', 'Парабола нөлден қай жерде жоғары, қай жерде төмен.', 'Where the parabola is above or below zero.']);
  add('rateq', 9, 'alg', 1, 'linear squares', ['Дробно-рациональные уравнения', 'Бөлшек-рационал теңдеулер', 'Rational equations'],
    ['Сначала запиши, где знаменатель не равен нулю, потом умножай.', 'Алдымен бөлім нөл болмайтын мәндерді жаз, содан кейін көбейт.', 'First exclude zero denominators, then multiply through.'],
    ['На ноль делить нельзя — проверь это первым.', 'Нөлге бөлуге болмайды — алдымен соны тексер.', 'You cannot divide by zero, so check that first.']);
  add('nonlin', 9, 'alg', 0, 'system quad', ['Нелинейные системы', 'Сызықтық емес жүйелер', 'Nonlinear systems'],
    ['Вырази одну переменную и подставь.', 'Бір айнымалыны өрнектеп, орнына қой.', 'Express one unknown and substitute.'],
    ['Сумма и произведение двух чисел.', 'Екі санның қосындысы мен көбейтіндісі.', 'The sum and product of two numbers.']);
  add('sysineq', 9, 'alg', 0, 'ineq', ['Системы неравенств', 'Теңсіздіктер жүйесі', 'Systems of inequalities'],
    ['Реши каждое и возьми общую часть.', 'Әрқайсысын шешіп, ортақ бөлігін ал.', 'Solve each, keep the overlap.'],
    ['Число должно устроить оба условия сразу.', 'Сан екі шартқа да сай болуы керек.', 'The number must satisfy both conditions.']);
  add('trigid', 10, 'alg', 1, 'trig squares', ['Тригонометрические тождества', 'Тригонометриялық тепе-теңдіктер', 'Trigonometric identities'],
    ['sin²a + cos²a = 1, tg a = sin a / cos a.', 'sin²a + cos²a = 1, tg a = sin a / cos a.', 'sin²a + cos²a = 1, tan a = sin a / cos a.'],
    ['Теорема Пифагора на единичной окружности.', 'Бірлік шеңбердегі Пифагор теоремасы.', 'Pythagoras on the unit circle.']);
  add('trigeq', 10, 'alg', 1, 'trigid linear', ['Тригонометрические уравнения', 'Тригонометриялық теңдеулер', 'Trigonometric equations'],
    ['Найди угол по таблице, затем учти период.', 'Кестеден бұрышты тауып, периодты ескер.', 'Find the angle from the table, then add the period.'],
    ['Колесо повторяет положение каждый оборот.', 'Дөңгелек әр айналымда сол орнына келеді.', 'A wheel returns to the same spot every turn.']);
  add('irrat', 10, 'alg', 1, 'roots linear', ['Иррациональные уравнения', 'Иррационал теңдеулер', 'Radical equations'],
    ['Возведи обе части в квадрат и проверь корень.', 'Екі жағын квадраттап, түбірді тексер.', 'Square both sides and check the root.'],
    ['Сними корень, потом проверь, не появился ли лишний.', 'Түбірден құтыл, сосын бөгде түбірді тексер.', 'Remove the root, then check for false answers.']);
  add('logeq', 10, 'alg', 0, 'logs linear', ['Логарифмические уравнения', 'Логарифмдік теңдеулер', 'Logarithmic equations'],
    ['logₐf = n значит f = aⁿ, при f > 0.', 'logₐf = n болса, f = aⁿ, мұнда f > 0.', 'logₐf = n means f = aⁿ, with f > 0.'],
    ['Перепиши логарифм как степень.', 'Логарифмді дәреже түрінде жаз.', 'Rewrite the log as a power.']);
  add('expineq', 10, 'alg', 0, 'expeq ineq', ['Показательные неравенства', 'Көрсеткіштік теңсіздіктер', 'Exponential inequalities'],
    ['Если основание больше 1, знак сохраняется.', 'Негіз 1-ден үлкен болса, таңба сақталады.', 'With a base above 1 the sign stays.'],
    ['Большая степень даёт большее число.', 'Дәреже үлкен болса, сан да үлкен.', 'A bigger exponent gives a bigger number.']);
  add('extremum', 11, 'calc', 1, 'deriv parabola', ['Применение производной', 'Туындыны қолдану', 'Using the derivative'],
    ['В точке максимума и минимума f′(x) = 0.', 'Максимум мен минимум нүктесінде f′(x) = 0.', 'At a maximum or minimum f′(x) = 0.'],
    ['На вершине горки дорога на миг ровная.', 'Төбенің басында жол бір сәт тегіс.', 'At the top of a hill the road is flat for a moment.']);
  add('stereo', 11, 'geo', 1, 'volume pythag', ['Стереометрия', 'Стереометрия', 'Solid geometry'],
    ['Диагональ параллелепипеда: d² = a² + b² + c².', 'Параллелепипед диагоналі: d² = a² + b² + c².', 'Box diagonal: d² = a² + b² + c².'],
    ['Самая длинная палка, что влезет в коробку.', 'Қорапқа сыятын ең ұзын таяқ.', 'The longest stick that fits in the box.']);
  add('vectors', 11, 'geo', 1, 'coord', ['Векторы', 'Векторлар', 'Vectors'],
    ['a·b = x₁x₂ + y₁y₂ + z₁z₂, |a| = √(x² + y² + z²).', 'a·b = x₁x₂ + y₁y₂ + z₁z₂, |a| = √(x² + y² + z²).', 'a·b = x₁x₂ + y₁y₂ + z₁z₂, |a| = √(x² + y² + z²).'],
    ['Стрелка: куда и на сколько.', 'Бағыттауыш: қайда және қаншаға.', 'An arrow: which way and how far.']);
  add('series', 12, 'calc', 0, 'geom limit', ['Ряды', 'Қатарлар', 'Series'],
    ['Сумма бесконечной геометрической прогрессии: b₁/(1−q), |q| < 1.', 'Шексіз геометриялық прогрессия қосындысы: b₁/(1−q), |q| < 1.', 'Infinite geometric sum: b₁/(1−q), |q| < 1.'],
    ['Пол-торта, потом четверть: вместе не больше целого.', 'Жарты торт, сосын ширек: бәрі бүтіннен аспайды.', 'Half a cake, then a quarter: never more than one.']);
  add('diffeq', 12, 'calc', 0, 'integral', ['Дифференциальные уравнения', 'Дифференциалдық теңдеулер', 'Differential equations'],
    ['y′ = ky даёт y = Ce^(kx).', 'y′ = ky болса, y = Ce^(kx).', 'y′ = ky gives y = Ce^(kx).'],
    ['Скорость роста зависит от того, сколько уже есть.', 'Өсу жылдамдығы қазіргі мөлшерге тәуелді.', 'Growth speed depends on how much there is.']);
  add('bayes', 12, 'data', 1, 'prob percent', ['Формула Байеса', 'Байес формуласы', "Bayes' rule"],
    ['P(A|B) = P(B|A)·P(A) / P(B).', 'P(A|B) = P(B|A)·P(A) / P(B).', 'P(A|B) = P(B|A)·P(A) / P(B).'],
    ['Новая улика меняет уверенность.', 'Жаңа дерек сенімділікті өзгертеді.', 'New evidence updates your belief.']);
  add('complex', 12, 'alg', 0, 'quad', ['Комплексные числа', 'Комплекс сандар', 'Complex numbers'],
    ['i² = −1, |a + bi| = √(a² + b²).', 'i² = −1, |a + bi| = √(a² + b²).', 'i² = −1, |a + bi| = √(a² + b²).'],
    ['Число как точка на плоскости.', 'Сан жазықтықтағы нүкте ретінде.', 'A number as a point on a plane.']);

  add('pattern', 5, 'fun', 1, 'order', ['Закономерности', 'Заңдылықтар', 'Number patterns'],
    ['Найди, что меняется от члена к члену.', 'Мүшеден мүшеге не өзгеретінін тап.', 'Find what changes from term to term.'],
    ['Сначала проверь разности, потом отношения.', 'Алдымен айырманы, сосын қатынасты тексер.', 'Check differences first, then ratios.']);
  add('charts', 6, 'data', 1, 'percent', ['Диаграммы и таблицы', 'Диаграммалар мен кестелер', 'Charts and tables'],
    ['Сначала прочитай подписи и единицы, потом считай.', 'Алдымен атаулары мен бірліктерін оқы, сосын есепте.', 'Read labels and units before calculating.'],
    ['Картинка вместо длинного списка чисел.', 'Ұзын сандар тізімінің орнына сурет.', 'A picture instead of a long list of numbers.']);
  add('median', 7, 'data', 1, 'stats', ['Медиана, мода, размах', 'Медиана, мода, ауқым', 'Median, mode, range'],
    ['Медиана — середина упорядоченного ряда, мода — самое частое, размах — max − min.', 'Медиана — реттелген қатардың ортасы, мода — ең жиі, ауқым — max − min.', 'Median is the middle when sorted, mode the most frequent, range max − min.'],
    ['Три разных ответа на вопрос «какое тут обычное число».', '«Мұндағы әдеттегі сан қандай» деген сұрақтың үш жауабы.', 'Three answers to what a typical value is.']);
  add('logic', 7, 'data', 1, 'signed', ['Множества и логика', 'Жиындар мен логика', 'Sets and logic'],
    ['|A∪B| = |A| + |B| − |A∩B|.', '|A∪B| = |A| + |B| − |A∩B|.', '|A∪B| = |A| + |B| − |A∩B|.'],
    ['Кто в обоих кружках, того не считай дважды.', 'Екі үйірмеде де барды екі рет санама.', 'Do not count people in both groups twice.']);
  add('transform', 9, 'geo', 0, 'coord', ['Преобразования на плоскости', 'Жазықтықтағы түрлендірулер', 'Transformations'],
    ['Перенос: прибавь вектор. Симметрия по Ox: меняется знак y.', 'Көшіру: векторды қос. Ox бойынша симметрия: y таңбасы өзгереді.', 'Translation adds a vector; reflection in Ox flips the sign of y.'],
    ['Фигуру двигают или отражают, форма та же.', 'Фигура жылжиды не шағылады, пішіні өзгермейді.', 'The shape moves or mirrors but stays the same.']);
  add('trigineq', 10, 'alg', 0, 'trigeq', ['Тригонометрические неравенства', 'Тригонометриялық теңсіздіктер', 'Trigonometric inequalities'],
    ['Реши уравнение и выбери дугу на единичной окружности.', 'Теңдеуді шешіп, бірлік шеңберден доғаны таңда.', 'Solve the equation, then pick the arc on the unit circle.'],
    ['Какая часть круга выше линии.', 'Шеңбердің қай бөлігі сызықтан жоғары.', 'Which part of the circle is above the line.']);
  add('irratineq', 10, 'alg', 0, 'irrat ineq', ['Иррациональные неравенства', 'Иррационал теңсіздіктер', 'Radical inequalities'],
    ['Сначала подкоренное ≥ 0, потом возводи в квадрат.', 'Алдымен түбір асты ≥ 0, сосын квадратта.', 'First require the radicand ≥ 0, then square.'],
    ['Корень не берётся из отрицательного — это первое условие.', 'Теріс саннан түбір алынбайды — бірінші шарт.', 'No roots of negatives: that comes first.']);
  add('surface', 11, 'geo', 1, 'rect', ['Площадь поверхности', 'Бет ауданы', 'Surface area'],
    ['Параллелепипед: S = 2(ab + bc + ac).', 'Параллелепипед: S = 2(ab + bc + ac).', 'Box: S = 2(ab + bc + ac).'],
    ['Сколько бумаги нужно, чтобы обернуть коробку.', 'Қорапты орауға қанша қағаз керек.', 'How much paper wraps the box.']);

  const api = { STRANDS, TOPICS: M };
  if (typeof module !== 'undefined') module.exports = api; else root.Curriculum = api;
})(this);
