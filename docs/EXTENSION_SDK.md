# Lava Extension SDK — паспорт для авторов

Версия документа: 27.12.2026. Ядро-база: `core-1.0.0` (`main baad1f3`). SDK 1.1 (украшения файлов/папок) — ветка `feature/extension-sdk-1.1` @ `73fdab2`, принята Варей и ждёт прод-мержа.

Короткая версия условий и требований камня — [PASSPORT.md](PASSPORT.md). Этот файл — подробный справочник.

## 1. Что такое расширение и плагин

- **Расширение** — бесплатный экран/инструмент в `xbooru/lava-extensions` (public).
- **Плагин** — платный продукт в `xbooru/lava-plugins` (private): исходники и zip не попадают в публичный сайт без выдачи по лицензии.
- Один технический формат: zip с `manifest.json`, `main.js` (и необязательным `README.md`).
- Ядро ничего не знает о конкретных плагинах. Оно даёт публичный `app` и контейнер для твоего экрана.

## 2. Быстрый старт

1. Возьми `lava-starter/` — рабочий минимальный экран (`app.vault`, `app.storage`, view).
2. Скопируй в `lava-<id>/`, поменяй `manifest.json` (`id`, `name`, `version`, `description`).
3. Меняй `main.js`; проверь `node --check lava-<id>/main.js`.
   Быстрый статический прогон по паспорту: `node scripts/check-extension.mjs lava-<id>` (манифест, синтаксис, запрещённые глобалы, `position:fixed`/`100vh`; это помощник, не замена приёмке на телефоне).
4. Собери zip: `python pack-plugin.py lava-<id>` → `release/lava-<id>.zip`.
5. Установи в Lava: Настройки → Плагины → «Установить плагин из .zip»; экран появится в левом меню → Плагины.
6. Прогони на телефоне: полный экран, Home, тёмная/светлая тема, перезапуск, ошибок консоли нет.

## 3. Манифест и пакет

```json
{
  "id": "lava-example",
  "name": "Пример",
  "version": "0.1.0",
  "description": "Что делает расширение, одной строкой.",
  "author": "Lava",
  "minAppVersion": "0.6.0",
  "isDesktopOnly": false
}
```

- `id` — латиница, уникальный; префикс `lava-`.
- `minAppVersion` — минимальная версия релиза Lava (сейчас `0.6.0`); хост сверяет до запуска.
- `isDesktopOnly: true` только если реально нужен файловый доступ; на телефоне такое не ставится.
- В zip кладём `manifest.json`, `main.js`, при желании `README.md`. Никаких внешних CDN/сетевых загрузок.

## 4. Что доступно плагину (публичный `app`)

| API | Что делает |
|---|---|
| `app.version` | Версия API-хоста (`HOST_VERSION`; на SDK 1.1 — `0.2.0`). |
| `app.vault.getName()` | Имя хранилища. |
| `app.vault.list()` | Список файлов `{ path, name }`; отбирай нужные расширения (`\.md$` и т.п.). |
| `app.vault.read/write(path, ...)` | Читать/писать текст заметки. |
| `app.vault.exists(path)`, `create(path, content)`, `open(path)` | Проверка, создание, открытие заметки в редакторе. |
| `app.metadataCache.getFileCache(path)` | `frontmatter`, `tags`, `links`, `headings`, `words`, `characters`. |
| `app.metadataCache.getFirstLinkpathDest(target, source?)` | Разрешение wikilink. |
| `app.metadataCache.on/off('changed' | 'resolve' | 'deleted' | 'renamed', cb)` | События хранилища (не забудь отписываться при необходимости). |
| `app.workspace.addCommand({ id?, name, callback })` | Команда в палитре команд. |
| `app.workspace.registerView({ id, name, icon?, render, actions?, menu? })` | Свой экран; `render(container)` получает DOM-контейнер. |
| `app.workspace.getActiveFile()`, `openLinkText(target)`, `onLayoutReady(cb)` | Активная заметка, переход, готовность. |
| `app.workspace.requestArea('workspace', reason?)` | Попросить ядро развернуть view; ответ `{granted,...}` окончателен. |
| `app.workspace.registerFileDecorationProvider(fn)` | **SDK 1.1**: иконка/цвет для строки заметки или папки в левом меню. |
| `app.storage.get/set/remove(key)` | Личное JSON-хранилище плагина; ключи изолированы по `id`. |
| `app.console.log/warn/error/debug` | Лог с префиксом `[plugin:<id>]`. |

Чего нет: доступа к DOM ядра, `window`/`document`/`localStorage`/`indexedDB`/`fetch`/`WebSocket`, сети, глобальных слушателей, изменения списка файлов/вкладок/заголовка.

## 5. SDK 1.1 — украшения файлов и папок

```js
if (app.workspace && typeof app.workspace.registerFileDecorationProvider === 'function') {
  app.workspace.registerFileDecorationProvider(function (path, kind) {
    // kind: 'note' | 'folder'
    if (kind === 'note' && path === 'Идеи.md') {
      return { icon: dataSvgUrl, color: '#7992a0' };
    }
    return null; // дефолтная строка без украшения
  });
}
```

- Один провайдер на плагин; повторный вызов заменяет. Провайдеры перебираются по порядку регистрации, первый валидный результат побеждает.
- Результат: `string` (короткий текст/эмодзи ≤ 8 кодовых точек, только fallback) или `{ icon, color? }`.
- `icon` для линейных SVG: `data:image/svg+xml;utf8,...` с монохромным SVG; ядро рисует его как CSS-маску цветом `currentColor` в плитке 24 px. Не `innerHTML`, не HTML-строки.
- Ядро валидирует SVG (запрещены script/foreignObject/iframe/image/style/link/meta/on*/href/src/style=/url()/@import/javascript:/data:/внешние URL/обратные слэши) и цвет (`#hex`, `rgb[a]`, `var(--token)`). Мусор/ошибка → дефолт, ядро не падает.
- На старом `core-1.0.0` метода нет — обязательно проверяй наличие; экран расширения при этом продолжает работать.
- Само расширение рисует свои иконки того же набора в своём экране (inline SVG через DOM); для меню отдаёт валидированный data-URL.
- Живой эталон: `lava-iconize/main.js` (ветка `feature/lava-iconize-3`, версия 2.1): Lucide (48) и Icon Brew (282), поиск по иконкам, `icon:` во frontmatter, `app.storage`; без эмодзи и цветных обложек.

## 6. Правила кода и UX

- **Только свой контейнер.** DOM создавай через `container.ownerDocument`; не ищи/не меняй узлы ядра. Исключение для чтения: `container.closest('.lava-home-frame')` — только чтобы добавить Home-отступы (техдолг, не публичный контракт).
- **Никаких `position:fixed`/`absolute` поверх оболочки, `100vh`/`100dvh`.** Панели и пикеры — в потоке внутри своего экрана; иначе они вылезают за контейнер и ломают Home/FAB.
- **Фон окна — только тема ядра.** Корень view прозрачный; свои карточки/кнопки/плитки внутри — можно. Используй CSS-переменные `--color-text`, `--color-text-muted`, `--color-surface-raised`, `--color-surface-subtle`, `--color-border`, `--color-accent`, `--bg-raised`, `--text`.
- **Серые обложки вокруг иконок запрещены в любых плагинах и расширениях (правило Андрея, 27.12.2026).** Иконки рисуются без фоновых плиток, подложек, рамок, скруглённых квадратиков и hover-плашек — в меню, на экране, в пикере и в кнопках-иконках. Иконка — просто монохромный знак на фоне темы; в `registerFileDecorationProvider` возвращай `color: 'rgba(0,0,0,0)'`. Фон допустим только у крупных функциональных кнопок/карточек, но не под иконкой.
- **Home.** Если экран может быть выбран стартовым в «Настройки → Home», резервируй внутри себя отступы: `padding-top:142px; padding-bottom:calc(140px + env(safe-area-inset-bottom,0px))` для класса `is-home`. Проверь, что приветствие и FAB ничего не перекрывают.
- **Тема.** Проверь dark и light; не хардкодь тёмные цвета там, где нужны токены.
- **Данные.** Состояние — `app.storage`; заметки — `app.vault`; не пиши в `.open-obsidian` вручную. Провайдер должен быть быстрым и без побочных эффектов; ошибки не должны ломать меню.
- **Локальные вложения не блокируем.** Не добавляй fail-closed-гейты на добавление фото/видео/файлов в локальное хранилище и не сканируй личные файлы пользователя. Модерация — только на исходящем шаринге/публикации, когда он появится (п.12 паспорта).
- **Текст.** Пользовательские названия вставляй через `textContent`, не `innerHTML`.
- **Опасность/лицензии.** Никакого контента 18+/CSAM; иконки/шрифты/картинки — только свои или с явной лицензией (Lucide — ISC, notice в README).
- **Один экран — одна понятная задача.** Минимум UI, крупные тач-цели, без маркетингового hero.

## 7. Приёмка и публикация

1. Ветка от `main` репозитория расширений; локально: `node --check`, `pack-plugin.py`, установка zip на телефон.
2. Проверить: полный экран, Home (если доступен выбор), light/dark, перезапуск/сохранение, ошибок консоли 0.
3. Для публичного каталога: в `xbooru/lava` добавить `plugins/<id>.zip`, `plugins/previews/<id>.webp` (860×1424) и запись в `plugins/catalog.json` (`id`, `name`, `version`, `description`, `pricing:"free"`, `available:true`, `zip`, `screenshot`). Превью — с безопасного тестового хранилища, без личных данных.
4. Публичный сайт — только после приёмки Вари/Ядра и слова Андрея. `main` ядра не трогаем; для правок ядра — отдельная заявка.
5. Платные плагины: отдельный private-репозиторий `xbooru/lava-plugins`, без публичного zip; выдача — через сервер лицензий/VPS (ветка `feature/server-payments`), не в PWA.

## 8. Эталонные примеры

- `lava-starter/` — минимальный шаблон (этот репозиторий).
- `lava-iconize/` (ветка `feature/lava-iconize-3`, версия 2.1) — SDK 1.1, Lucide + Icon Brew, frontmatter `icon:`, поиск, `app.storage`, Home-отступы.
- `lava-vibe/` — минимальный офлайн-экран настроения.
- `lava-reader/` — большой экран с настройками и прогрессом.

Вопросы по API — через Варю/Ядро; не добавляй новые хуки в ядро под свой плагин.

## 9. Статус проверки по паспорту (27.12.2026)

`node scripts/check-extension.mjs <папка>` — быстрый статический прогон. Он проверяет манифест, `node --check`, запрещённые глобалы/API, `position:fixed/sticky` и `100vh/100dvh`; `position:absolute`, внешние URL и **непрозрачный фон у CSS-классов с `tile`/`option`/`icon`** (правило п.5 о серых обложках) дают предупреждения — их смотри глазами.

- `lava-starter` — OK, без предупреждений.
- `lava-iconize` 2.1 (ветка `feature/lava-iconize-3`) — OK, без предупреждений.
- `lava-graph`, `lava-reader`, `lava-vibe` — OK; предупреждения только про внутренние `position:absolute` (плитки/канвас), у графа и вайба нет README.
- `lava-shift` — OK; есть предупреждения о локальных шимах `document`/`localStorage`/`window` внутри обёртки Varka (они container-scoped, не глобальные) и внутреннем `position:absolute`; ошибок нет.

Это статический помощник, а не приёмка: телефонный тест (полный экран, Home, light/dark, перезапуск) остаётся обязательным.

**В main влито 27.12.2026 (Андрей принял preview):** `release/next` fast-forward в `main` @`9aadcfe` — паспорт, `lava-starter`, проверяльщик и Iconize 2.1 теперь в основной ветке; все шесть бесплатных расширений проходят проверяльщик. Ядро: `main` @`bdf7d9a` — SDK 1.1, разблокированные локальные вложения и панель форматирования без наложения на FAB.
