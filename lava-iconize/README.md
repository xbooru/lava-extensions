# Lava Iconize 2.0 — «Иконайз»

Бесплатное расширение Lava для иконок заметок и папок. Идея вдохновлена [Obsidian Iconize](https://github.com/FlorianWoelki/obsidian-iconize) (MIT, Florian Woelki); это не перенос его кода: у Lava собственный публичный API.

## Что нового в 2.0

- Только **линейные иконки Lucide** (stroke, 24×24). Никаких эмодзи и «своего символа».
- **48 иконок в 8 группах** и **6 приглушённых цветов** плитки.
- Спокойный компактный экран: строка «N заметок · M папок», поиск, папки, заметки.
- Тап по плитке открывает нижний лист: сетка иконок по категориям, цвет, сброс.
- С ядром 1.1+ (есть `app.workspace.registerFileDecorationProvider`) иконки работают и в списке файлов Lava. На старом ядре расширение остаётся отдельным экраном.

## Как пользоваться

1. Открой **Плагины → Иконайз** (или выбери экран в «Настройки → Home»).
2. Тап по плитке заметки или папки — нижний лист с иконками и цветами.
3. Тап по названию заметки открывает её; тап по названию папки фильтрует список по этой папке.
4. «Сбросить» убирает назначенные иконку и цвет — возвращаются иконки по умолчанию.

## Иконки по группам

| Группа | Иконки |
|---|---|
| Заметки | `file-text`, `folder`, `folder-open`, `notebook-pen`, `sticky-note`, `paperclip` |
| Идеи и цели | `lightbulb`, `sparkles`, `target`, `trophy`, `rocket`, `flag` |
| Работа и дела | `briefcase`, `calendar-days`, `calendar-clock`, `list-checks`, `chart-column`, `wallet` |
| Дом и жизнь | `house`, `coffee`, `cooking-pot`, `heart`, `shopping-cart`, `dumbbell` |
| Книги и учёба | `book-open`, `graduation-cap`, `pencil`, `library`, `globe`, `microscope` |
| Творчество и медиа | `palette`, `camera`, `music`, `clapperboard`, `film`, `mic` |
| Природа | `leaf`, `sun`, `moon`, `cloud`, `snowflake`, `flower-2` |
| Разное | `repeat-2`, `network`, `users`, `gift`, `key`, `puzzle` |

Служебные иконки интерфейса (поиск, закрытие, сброс, стрелка папки) — тоже Lucide: `search`, `x`, `rotate-ccw`, `chevron-right`.

## Иконки по умолчанию

- заметка без совпадений — `file-text`; папка — `folder`;
- «Добро пожаловать» — `sparkles`; «Идеи» — `lightbulb`; «Планы» — `calendar-days`;
- «Граф» — `network`; «Видео» — `clapperboard`; «Рецепты» — `cooking-pot`;
- «Атомные привычки» — `repeat-2`; «График смен» — `calendar-clock`;
- «Читал…» / «книг…» — `book-open`; «attachments» / «вложения» — `paperclip`;
- «Название» — `file-text`; есть и другие смысловые совпадения (учёба, работа, финансы, здоровье, путешествия, музыка, дом).

## Интеграция с ядром

В `onload` расширение проверяет наличие `app.workspace.registerFileDecorationProvider` и, если метод есть, регистрирует провайдер `(path, kind) => ({ icon, color } | null)`:

- `icon` — монохромный SVG Lucide `viewBox="0 0 24 24"`, `fill="none"`, `stroke="#000000"`, упакованный в `data:image/svg+xml;utf8,...` для CSS-mask ядра;
- `color` — hex выбранного приглушённого тона; если цвет не выбран, поле не передаётся;
- если для пути сохранено старое emoji-значение или мусор, провайдер не отдаёт эмодзи, а использует `file-text` / `folder`.

Регистрация обёрнута в проверку и `try/catch`: на старом ядре без этого API экран работает как раньше.

## Хранение

Только `app.storage`, локально, без сети и без изменения заметок:

- `iconize-icons` — объект `{ путь: имя иконки Lucide }`;
- `iconize-colors` — объект `{ путь: id цвета }` (`blue`, `green`, `amber`, `rose`, `violet`, `teal`).

Ключи путей — как их отдаёт `app.vault.list()`: для заметок с `.md`, для папок — путь папки. Старые emoji-значения не ломают экран.

## Границы

- Только публичный API Lava: `app.workspace.registerView`, опциональный `registerFileDecorationProvider`, `app.vault.list/open`, `app.metadataCache.getFileCache`, `app.storage`.
- Нет сети, внешних шрифтов, картинок и сторонних загрузок — все SVG-пути встроены в `main.js`.
- Нет правок ядра: на старом ядре без провайдера иконки видны только на экране «Иконайз»; в списке файлов они появляются только после того, как ядро 1.1+ предоставит публичный `registerFileDecorationProvider`.
- Заметки не изменяются; настраиваются только иконка и цвет.

## Установка и сборка

```powershell
python pack-plugin.py lava-iconize
```

Готовый архив — `release/lava-iconize.zip`; превью — `screenshots/lava-iconize.webp` (860×1424).

## Лицензии и авторство

- Иконки: **Lucide** — ISC License, Copyright (c) 2026 Lucide Icons and Contributors. Пути взяты из пакета `lucide-react` (`dist/esm/icons`, версия из `node_modules` Lava); часть иконок Lucide восходит к проекту Feather (MIT).
- Идея и название-вдохновение: Obsidian Iconize, Florian Woelki (MIT); код не копировался.
- Код расширения: Lava.

Текст лицензии Lucide (ISC):

> Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.
>
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
