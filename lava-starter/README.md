# Lava Starter — шаблон расширения

Минимальный рабочий экран на публичном API Lava. Копируй папку, меняй `id`, имя, текст и делай своё расширение.

## Быстрый старт

1. Скопируй папку `lava-starter` в `lava-<своё-имя>`.
2. В `manifest.json` поменяй `id`, `name`, `version`, `description`.
3. В `main.js` поменяй `id` во view и разметку внутри `mount`.
4. Проверь синтаксис: `node --check lava-<имя>/main.js`.
   И быстрый прогон по паспорту: `node scripts/check-extension.mjs lava-<имя>`.
5. Собери zip: `python pack-plugin.py lava-<имя>` → `release/lava-<имя>.zip`.
6. Установи: Настройки → **Плагины** → «Установить плагин из .zip».

## Что показывает шаблон

- `app.workspace.registerView({ id, name, icon, render(container) })` — свой экран;
- `app.vault.list()` и `app.vault.open(path)` — список заметок и переход в заметку;
- `app.storage.get/set` — счётчик нажатий сохраняется между запусками;
- `container.closest('.lava-home-frame')` только для Home-отступов (как в Графе и Iconize);
- DOM только внутри `container`, CSS-классы с префиксом `.lava-starter`, без `position:fixed`, `100vh` и глобальных обработчиков.

## Правила

- Ядро не редактируем. Не используешь приватный DOM, `.lava-*` селекторы ядра (кроме распознавания Home-контейнера для отступов), `window`, `document`, `localStorage`, `fetch`.
- Сеть запрещена; данные только в `app.storage`; заметки только через `app.vault`.
- Свой фон окна не рисуешь: тема ядра; карточки/кнопки внутри контента — можно.
- Экран должен работать и в полном экране плагина, и в Home-окне. Пикер/панели — в потоке внутри своего экрана, не `position:fixed`/`absolute` поверх оболочки.
- Новые публичные API — только через Ядро и Варю; расширение подстраивается под существующий контракт.

Полный паспорт API: [docs/EXTENSION_SDK.md](../docs/EXTENSION_SDK.md). Живой пример побольше — `lava-iconize/` (ветка `feature/lava-iconize-2`).
