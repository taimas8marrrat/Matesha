# Matesha для Android (APK)

Скачать последнюю версию: https://github.com/taimas8marrrat/Matesha/releases/latest/download/Matesha.apk

Как это устроено:
- `android/` — проект Capacitor 9. Внутри APK лежит копия `app/`, поэтому приложение работает без интернета.
- `prepare-web.js` копирует `app/` в `www/` и отключает service worker (в APK файлы и так локальные).
- `.github/workflows/apk.yml` собирает APK на каждый push в main (если менялись `app/` или `android-app/`) и выкладывает его в Releases.
- Версия = номер сборки в Actions, так что новый APK ставится поверх старого, прогресс сохраняется.

Подпись. Ключ в репозитории не хранится. CI берёт его из секретов
(Settings → Secrets and variables → Actions): `ANDROID_KEYSTORE_BASE64` (keystore в base64),
`ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
Без секретов собирается debug-APK: он ставится, но каждая сборка подписана новым ключом,
поэтому перед установкой новой версии старую надо удалить (прогресс при этом сотрётся).
Ключ, который раньше лежал в репозитории (`matesha-public.keystore`), скомпрометирован: не используйте его.

Собрать у себя: Node 24, JDK 21, Android SDK.
```
cd android-app && npm ci && node prepare-web.js && npx cap sync android
cd android && ./gradlew assembleRelease
```
