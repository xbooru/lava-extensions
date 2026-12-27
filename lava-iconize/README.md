# Lava Iconize 2.1 — «Иконайз»

Бесплатное расширение Lava для иконок заметок и папок. Идея и формат иконок — по [документации Obsidian Iconize](https://florianwoelki.github.io/obsidian-iconize/) (MIT, Florian Woelki); это не перенос его кода: у Lava собственный публичный API.

## Что нового в 2.1 (по документации Iconize)

- **Только монохромные линейные SVG-иконки.** Никаких цветных эмодзи, картинок и «своего символа».
- **Пакеты иконок, как в Iconize:** `Lucide` (48 иконок в 8 группах) и `Icon Brew` (282 иконки). Переключатель пакетов и поиск по названию иконки в пикере.
- **Свойство `icon:` во frontmatter** — как в Iconize: например `icon: IbBell` (Icon Brew) или `icon: LiSparkles` (Lucide). Ручной выбор иконки в расширении имеет приоритет над frontmatter.
- **Убраны серые обложки**: иконки рисуются без фоновых плиток и цветных подложек — в списке файлов и на экране расширения. Цветные квадраты и выбор цвета плитки удалены.
- Спокойный компактный экран: строка «N заметок · M папок», поиск по заметкам, папки, заметки.
- Тап по иконке открывает встроенный пикер: поиск по иконкам, вкладки пакетов, сетка, сброс.
- С ядром 1.1+ (`registerFileDecorationProvider`) иконки работают и в списке файлов Lava. На старом ядре расширение остаётся отдельным экраном.

## Как пользоваться

1. Открой **Плагины → Иконайз** (или выбери экран в «Настройки → Home»).
2. Тап по иконке заметки или папки — пикер с пакетами Lucide / Icon Brew и поиском по названию.
3. Тап по названию заметки открывает её; тап по названию папки фильтрует список по этой папке.
4. «Сбросить» убирает назначенную иконку — возвращается frontmatter или иконка по умолчанию.

## Пакеты иконок

### Lucide (48, группы для пикера)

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

### Icon Brew (282)

Полный пакет [Icon Brew](https://iconbrew.com/) из `iconPacks/icon-brew.zip` официального репозитория Iconize, монохромные `stroke`-иконки 24×24. Имена во frontmatter — с префиксом `Ib`: `IbBell`, `IbHouse`, `IbAcademicBook`, `IbBriefcase`, `IbChevronDown` и т.д. В пикере показываются все иконки пакета, с поиском по имени.

## Frontmatter

Если в заметке есть свойство `icon`, расширение читает его через `app.metadataCache.getFileCache`. Поддерживаются имена Iconize с префиксом (`IbBell`, `LiSparkles`, `LiFileText`, …) и голые имена (`bell`, `sparkles`, `file-text`). Приоритет: ручной выбор в расширении → `icon:` из frontmatter → смысловая иконка по названию/папке. Заметки не изменяются.

## Иконки по умолчанию

- заметка без совпадений — `file-text`; папка — `folder`;
- «Добро пожаловать» — `sparkles`; «Идеи» — `lightbulb`; «Планы» — `calendar-days`;
- «Граф» — `network`; «Видео» — `clapperboard`; «Рецепты» — `cooking-pot`;
- «Атомные привычки» — `repeat-2`; «График смен» — `calendar-clock`;
- «Читал…» / «книг…» — `book-open`; «attachments» / «вложения» — `paperclip`;
- «Название» — `file-text`; есть и другие смысловые совпадения (учёба, работа, финансы, здоровье, путешествия, музыка, дом).

## Интеграция с ядром

В `onload` расширение проверяет наличие `app.workspace.registerFileDecorationProvider` и, если метод есть, регистрирует провайдер `(path, kind) => ({ icon, color } | null)`:

- `icon` — монохромный SVG `viewBox="0 0 24 24"` (Lucide или Icon Brew), упакованный в `data:image/svg+xml;utf8,...` для CSS-mask ядра;
- `color` — всегда `rgba(0,0,0,0)` (прозрачная плитка), чтобы ядро не рисовало серую/цветную обложку вокруг иконки;
- если для пути сохранено старое emoji-значение или мусор, провайдер не отдаёт эмодзи, а идёт к frontmatter/семантике.

Регистрация обёрнута в проверку и `try/catch`: на старом ядре без этого API экран работает как раньше.

## Хранение

Только `app.storage`, локально, без сети и без изменения заметок:

- `iconize-icons` — объект `{ путь: каноническое имя иконки }`: Lucide — без префикса (`sparkles`, `heart`), Icon Brew — `IbBell` и т.п. Старые значения Lucide читаются.
- `iconize-colors` больше не используется (старые значения игнорируются, цветных подложек нет).

Ключи путей — как их отдаёт `app.vault.list()`: для заметок с `.md`, для папок — путь папки. Старые emoji-значения не ломают экран.

## Границы

- Только публичный API Lava: `app.workspace.registerView`, опциональный `registerFileDecorationProvider`, `app.vault.list/open`, `app.metadataCache.getFileCache`, `app.storage`.
- Нет сети, внешних шрифтов, картинок и сторонних загрузок — все SVG-пути встроены в `main.js`.
- Нет правок ядра: на старом ядре без провайдера иконки видны только на экране «Иконайз»; в списке файлов они появляются только после того, как ядро 1.1+ предоставит публичный `registerFileDecorationProvider`.
- Заметки не изменяются; настраивается только иконка.
- Что из документации Iconize не переносится в Lava: иконки в тексте заметок (`:name:`), иконка над заголовком и иконки во вкладках — публичный API ядра не даёт менять тело/заголовок/вкладки; цвет иконки (stroke) в меню не настраивается — SDK украшений отдаёт только иконку и цвет фона; мы фон не используем. Правая кнопка «Change Icon» заменена тапом по иконке в экране «Иконки».

## Установка и сборка

```powershell
python pack-plugin.py lava-iconize
```

Готовый архив — `release/lava-iconize.zip`; превью — `screenshots/lava-iconize.webp` (860×1424).

## Лицензии и авторство

- Иконки: **Lucide** — ISC License, Copyright (c) 2026 Lucide Icons and Contributors. Пути взяты из пакета `lucide-react` (`dist/esm/icons`, версия из `node_modules` Lava); часть иконок Lucide восходит к проекту Feather (MIT).
- Иконки: **Icon Brew** — [iconbrew.com](https://iconbrew.com/); пакет взят из `iconPacks/icon-brew.zip` репозитория `FlorianWoelki/obsidian-iconize` (MIT), 282 монохромные SVG; `clipPath`/`defs` очищены для совместимости с валидатором ядра.
- Идея и название-вдохновение: Obsidian Iconize, Florian Woelki (MIT); код не копировался.
- Код расширения: Lava.

Текст лицензии Lucide (ISC):

> Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.
>
> THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
