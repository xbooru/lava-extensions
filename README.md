# Lava — расширения

Бесплатные расширения для ядра Lava. Каждое расширение — отдельная папка с `manifest.json` и `main.js`.

- `lava-iconize/` — Иконайз: линейные иконки Lucide для заметок и папок
- `lava-graph/` — Граф связей заметок
- `lava-shift/` — График смен
- `lava-reader/` — Читалка
- `lava-vibe/` — Сделай вайбово
- `lava-starter/` — минимальный шаблон расширения для авторов; паспорт API — `docs/EXTENSION_SDK.md`

**Паспорт камня:** [docs/PASSPORT.md](docs/PASSPORT.md) — что можно, чего нельзя, как публиковать и как просить изменения ядра. Подробный справочник: [docs/EXTENSION_SDK.md](docs/EXTENSION_SDK.md). Проверка папки расширения: `node scripts/check-extension.mjs lava-<id>`.

В `screenshots/` — превью для карточек каталога, в `release/` — собранные `.zip` для публикации.

Сборка одного расширения:

```bash
python pack-plugin.py lava-graph
```

Ядро Lava и платные плагины находятся в отдельных репозиториях.
