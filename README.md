<div align="center">

<img src="docs/img/v45/banner.jpg" alt="Matesha. Найди пробел. Закрой. Иди дальше.">

### [▶ Открыть Matesha в браузере](https://taimas8marrrat.github.io/Matesha/) · [⬇ Скачать APK](https://github.com/taimas8marrrat/Matesha/releases/latest/download/Matesha.apk)

</div>

## Что умеет

- **Находит пробел.** Короткий тест по классам показывает, с какой темы начать, даже если она из 5 класса.
- **Говорит, какая ошибка.** Не просто «неверно», а «потерян корень» или «ошибка в знаке», и даёт задачи именно на неё.
- **Пробный ЕНТ каждую неделю.** 40 заданий по спецификации 2026, таймер на задание и график баллов до цели.
- **План по твоей скорости.** Сколько часов на тему и что успеешь к дате экзамена.

Русский, қазақша, English. Работает без интернета, без регистрации, бесплатно.

## Экраны

<p align="center">
<img src="docs/img/v45/phone-light-today.jpg" width="200" alt="Сегодня: тема, которую изучаешь сейчас">
<img src="docs/img/v45/phone-light-lib.jpg" width="200" alt="Библиотека тем">
<img src="docs/img/v45/phone-light-exam.jpg" width="200" alt="Пробный ЕНТ и график баллов">
<img src="docs/img/v45/phone-light-settings.jpg" width="200" alt="Настройки: язык, тема, копия данных">
</p>

<p align="center">
<img src="docs/img/v45/desktop-today.jpg" width="620" alt="Matesha на компьютере">
<img src="docs/img/v45/phone-dark-today.jpg" width="186" alt="Тёмная тема">
</p>

## Интро при первом запуске

<p align="center">
<img src="docs/img/v45/intro.gif" width="260" alt="Интро: шесть слайдов и выбор темы">
<img src="docs/img/v45/phone-light-tour.jpg" width="260" alt="Обучение по интерфейсу">
</p>

Шесть слайдов, честный слайд о минусах, выбор светлой или тёмной темы, потом короткий тур по интерфейсу. Тур и интро можно запустить снова в настройках (шестерёнка вверху «Сегодня»).

## Запуск

1. **Телефон:** открой [ссылку](https://taimas8marrrat.github.io/Matesha/) и нажми «Установить приложение» (Android) или «Поделиться → На экран Домой» (iPhone). Или поставь [APK](https://github.com/taimas8marrrat/Matesha/releases/latest/download/Matesha.apk).
2. **Локально:** `git clone https://github.com/taimas8marrrat/Matesha && cd Matesha/app && python3 -m http.server 8000`, затем открой http://localhost:8000
3. **Тесты:** `node tests/core.test.js`

<details><summary>Для разработчиков и прежние версии README</summary>

Чистый HTML/CSS/JS без фреймворков и сборки. Каждый пуш в `main` прогоняет тесты и выкладывает `app/` на GitHub Pages; APK собирается из `android-app/` (Capacitor).

> Если на телефоне стоит APK **1.0.6 или старше**: удалите его один раз и установите заново. Новые версии подписаны новым ключом. Прогресс хранится в телефоне и при удалении сотрётся.

Документы: [TZ.md](TZ.md), [HANDOFF.md](HANDOFF.md), [docs/DESIGN.md](docs/DESIGN.md), [docs/SCREENS.md](docs/SCREENS.md), [docs/spec/](docs/spec/) (спецификации ЕНТ 2026). Прежние README: [v31](docs/README-v31.md), [v18](docs/README-v18.md), [первый](docs/README-old.md).

</details>
