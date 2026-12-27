/* Lava Reader — плагин для Lava. Порт читалки BookBoo reader.html:
   те же настройки (яркость, шрифт, размер, тема dark/light/sepia), главы,
   содержание, свайпы, прогресс. Источник книг здесь — заметки Lava. */
(function () {
  var SETTINGS_KEY = 'lava-reader-settings';
  var POS_PREFIX = 'lava-reader-pos:';
  var DEFAULT_SETTINGS = {
    font: "'Open Sans', sans-serif",
    size: 16,
    theme: 'dark',
    bright: 100,
  };

  function styles() {
    return [
      '.lava-reader{--lr-bg:#1f1f1f;--lr-fg:#ececec;--lr-muted:#8a8a8a;--lr-accent:#a8b5a9;--lr-track:#3a3a3a;--lr-font:"Open Sans",sans-serif;--lr-size:16px;--lr-bright:1;position:relative;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:var(--lr-bg);color:var(--lr-fg);font-family:"Montserrat",system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-tap-highlight-color:transparent;}',
      '.lava-reader[data-theme="light"]{--lr-bg:#ffffff;--lr-fg:#1f1f1f;--lr-muted:#6f6f6f;--lr-track:#e4e4e4;}',
      '.lava-reader[data-theme="sepia"]{--lr-bg:#f3ead8;--lr-fg:#3b3226;--lr-muted:#8c7f6b;--lr-track:#dccfb4;}',
      '.lava-reader *,.lava-reader *::before,.lava-reader *::after{box-sizing:border-box;}',
      '.lava-reader [hidden]{display:none!important;}',
      '.lava-reader button{font-family:inherit;color:inherit;}',
      '.lr-library{flex:1;overflow-y:auto;padding:22px 20px 32px;-webkit-overflow-scrolling:touch;}',
      '.lr-lib-head h1{margin:0 0 6px;font-size:24px;font-weight:700;letter-spacing:-.01em;}',
      '.lr-lib-head p{margin:0 0 20px;color:var(--lr-muted);font-family:"Open Sans",system-ui,sans-serif;font-size:14px;line-height:1.5;}',
      '.lr-book-list{display:flex;flex-direction:column;gap:8px;}',
      '.lr-book{display:flex;flex-direction:column;gap:3px;width:100%;padding:16px 18px;text-align:left;border:1px solid var(--lr-track);border-radius:18px;background:transparent;cursor:pointer;}',
      '.lr-book:active{transform:scale(.99);}',
      '.lr-book-title{font-size:17px;font-weight:600;line-height:1.35;overflow-wrap:anywhere;}',
      '.lr-book-meta{font-size:12px;color:var(--lr-muted);}',
      '.lr-reader-pane{flex:1;min-height:0;display:flex;flex-direction:column;}',
      '.lr-header{display:flex;align-items:center;gap:8px;padding:8px 12px 4px;max-width:560px;width:100%;margin:0 auto;}',
      '.lr-heading{flex:1;min-width:0;text-align:center;}',
      '.lr-title{margin:0;font-size:14px;font-weight:600;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
      '.lr-subtitle{display:block;margin-top:2px;color:var(--lr-muted);font-size:11px;line-height:1.3;}',
      '.lr-icon{width:44px;height:44px;display:grid;place-items:center;flex-shrink:0;border:0;border-radius:50%;background:transparent;color:inherit;cursor:pointer;}',
      '.lr-icon svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;}',
      '.lr-icon:disabled{opacity:.3;cursor:default;}',
      '.lr-library-link{display:inline-flex;align-items:center;gap:2px;min-height:44px;padding:0 8px 0 2px;border:0;border-radius:999px;background:transparent;color:inherit;font:400 13px "Montserrat",system-ui,sans-serif;cursor:pointer;}',
      '.lr-library-link svg{width:22px;height:22px;flex-shrink:0;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;}',
      '.lr-text{flex:1;min-height:0;overflow-y:auto;padding:8px 20px 24px;max-width:560px;width:100%;margin:0 auto;filter:brightness(var(--lr-bright));-webkit-overflow-scrolling:touch;touch-action:pan-y;}',
      '.lr-text h2{font-family:var(--lr-font);font-size:calc(var(--lr-size) * 1.35);line-height:1.3;margin:0 0 18px;}',
      '.lr-text p{font-family:var(--lr-font);font-size:var(--lr-size);line-height:1.6;margin:0 0 1.1em;}',
      '.lr-state{color:var(--lr-muted);font-size:14px;text-align:center;padding:40px 0;}',
      '.lr-footer{flex:0 0 auto;padding:10px 20px max(14px,env(safe-area-inset-bottom));width:100%;max-width:560px;margin:0 auto;}',
      '.lr-bar{height:4px;background:var(--lr-track);border-radius:2px;margin-bottom:8px;overflow:hidden;}',
      '.lr-fill{display:block;height:100%;width:0;background:var(--lr-accent);transition:width .2s;}',
      '.lr-nav{display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--lr-muted);}',
      '.lr-toc-btn{border:0;background:none;color:inherit;min-height:44px;padding:0 14px;font:400 12px "Montserrat",sans-serif;cursor:pointer;}',
      '.lr-sheet{position:absolute;left:0;right:0;bottom:0;z-index:30;max-width:560px;margin:0 auto;background:#f2f2f0;color:#1f1f1f;border-radius:24px 24px 0 0;padding:12px 20px 28px;box-shadow:0 -8px 30px rgba(0,0,0,.25);max-height:82%;overflow-y:auto;animation:lr-sheet-in .22s ease-out;}',
      '@keyframes lr-sheet-in{from{transform:translateY(100%);}to{transform:none;}}',
      '.lr-grip{width:40px;height:4px;border-radius:2px;background:#c9c9c6;margin:0 auto 16px;}',
      '.lr-row{margin-bottom:18px;}',
      '.lr-row label{display:block;font-size:13px;margin-bottom:8px;}',
      '.lr-row input[type=range]{width:100%;accent-color:#e8c8cc;}',
      '.lr-fonts{display:flex;justify-content:space-between;gap:4px;}',
      '.lr-fonts button{flex:1;border:0;background:none;padding:8px 2px;font-size:12px;border-radius:12px;cursor:pointer;color:inherit;}',
      '.lr-fonts button[aria-pressed="true"]{background:#e8c8cc;}',
      '.lr-themes{display:flex;gap:14px;}',
      '.lr-themes button{width:44px;height:44px;border-radius:50%;border:2px solid #d4d4d0;cursor:pointer;}',
      '.lr-themes button[aria-pressed="true"]{border-color:#a8b5a9;box-shadow:0 0 0 3px #a8b5a955;}',
      '.lr-sheet h3{font-size:15px;margin:0 0 8px;}',
      '.lr-toc{list-style:none;margin:0;padding:0;}',
      '.lr-toc button{width:100%;text-align:left;background:none;border:0;padding:12px 8px;font:400 14px "Montserrat",sans-serif;border-radius:12px;cursor:pointer;color:inherit;}',
      '.lr-toc button[aria-current="true"]{background:#e8c8cc;font-weight:600;}',
      '.lr-scrim{position:absolute;inset:0;z-index:20;border:0;background:rgba(0,0,0,.35);}',
      '.lava-reader :focus-visible{outline:2px solid var(--lr-accent);outline-offset:2px;}',
      '@media (prefers-reduced-motion:reduce){.lava-reader *{animation:none!important;transition:none!important;}}',
    ].join('\n');
  }

  function html() {
    return [
      '<div class="lava-reader" data-theme="dark" data-screen="library" tabindex="-1">',
      '  <section class="lr-library" aria-label="Библиотека заметок">',
      '    <div class="lr-lib-head"><h1>Заметки</h1><p>Выберите заметку — она откроется как книга.</p></div>',
      '    <div class="lr-book-list"></div>',
      '  </section>',
      '  <section class="lr-reader-pane" hidden>',
      '    <header class="lr-header">',
      '      <button type="button" class="lr-to-library lr-library-link" aria-label="К списку заметок"><svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg><span>Заметки</span></button>',
      '      <div class="lr-heading"><h1 class="lr-title"></h1><span class="lr-subtitle"></span></div>',
      '      <button type="button" class="lr-icon lr-open-settings" aria-label="Настройки чтения"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg></button>',
      '    </header>',
      '    <main class="lr-text" aria-live="polite"></main>',
      '    <footer class="lr-footer">',
      '      <div class="lr-bar"><i class="lr-fill"></i></div>',
      '      <div class="lr-nav">',
      '        <button type="button" class="lr-icon lr-prev" aria-label="Предыдущая глава"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>',
      '        <button type="button" class="lr-toc-btn" aria-label="Содержание"><span class="lr-page">—</span></button>',
      '        <button type="button" class="lr-icon lr-next" aria-label="Следующая глава"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>',
      '      </div>',
      '    </footer>',
      '  </section>',
      '  <button type="button" class="lr-scrim" aria-label="Закрыть" hidden></button>',
      '  <section class="lr-sheet lr-settings-sheet" aria-label="Настройки чтения" hidden>',
      '    <div class="lr-grip"></div>',
      '    <div class="lr-row"><label for="lr-bright">Яркость:</label><input type="range" id="lr-bright" class="lr-bright" min="50" max="100" value="100"></div>',
      '    <div class="lr-row"><label>Шрифт:</label><div class="lr-fonts">',
      '      <button type="button" data-f="\'Open Sans\', sans-serif" style="font-family:\'Open Sans\', sans-serif">Open Sans</button>',
      '      <button type="button" data-f="\'Montserrat\', sans-serif" style="font-family:\'Montserrat\', sans-serif">Montserrat</button>',
      '      <button type="button" data-f="\'Lato\', sans-serif" style="font-family:\'Lato\', sans-serif">Lato</button>',
      '      <button type="button" data-f="\'PT Sans\', sans-serif" style="font-family:\'PT Sans\', sans-serif">PT Sans</button>',
      '    </div></div>',
      '    <div class="lr-row"><label for="lr-size">Размер текста:</label><input type="range" id="lr-size" class="lr-size" min="13" max="26" value="16"></div>',
      '    <div class="lr-row"><label>Тема:</label><div class="lr-themes">',
      '      <button type="button" data-t="light" style="background:#fff" aria-label="Светлая"></button>',
      '      <button type="button" data-t="dark" style="background:#1f1f1f" aria-label="Тёмная"></button>',
      '      <button type="button" data-t="sepia" style="background:#f3ead8" aria-label="Сепия"></button>',
      '    </div></div>',
      '  </section>',
      '  <section class="lr-sheet lr-toc-sheet" aria-label="Содержание" hidden>',
      '    <div class="lr-grip"></div><h3>Содержание</h3><ul class="lr-toc"></ul>',
      '  </section>',
      '</div>',
    ].join('\n');
  }

  function titleFromPath(path) {
    var base = String(path).split('/').pop() || path;
    return base.replace(/\.md$/i, '');
  }

  function plural(n, one, few, many) {
    var a = Math.abs(n) % 100;
    var b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }

  function cleanInline(line) {
    var s = String(line);
    s = s.replace(/^\s{0,3}>\s?/, '');
    s = s.replace(/^\s{0,3}#{1,6}\s+/, '');
    s = s.replace(/^\s*[-*+]\s+\[([ xX])\]\s+/, function (_, mark) {
      return mark.toLowerCase() === 'x' ? '☑ ' : '☐ ';
    });
    s = s.replace(/^\s*[-*+]\s+/, '• ');
    s = s.replace(/^\s*\d+[.)]\s+/, function (m) { return m.trim() + ' '; });
    s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
    s = s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
    s = s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (_, target, alias) { return alias || target; });
    s = s.replace(/`([^`]*)`/g, '$1');
    s = s.replace(/(\*\*|__)(.*?)\1/g, '$2');
    s = s.replace(/(\*|_)(.*?)\1/g, '$2');
    s = s.replace(/~~(.*?)~~/g, '$1');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  function splitChapters(noteTitle, markdown) {
    var lines = String(markdown).replace(/\r\n?/g, '\n').split('\n');
    var chapters = [];
    var current = { title: noteTitle, lines: [], preamble: true };
    var inFence = false;
    for (var i = 0; i < lines.length; i += 1) {
      var line = lines[i];
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;
      var m = /^(#{1,2})\s+(.+?)\s*#*\s*$/.exec(line);
      if (m) {
        var heading = cleanInline(m[2]);
        // H1, повторяющий имя заметки, — это её заголовок, а не глава:
        // в статье из Obsidian заголовок обычно продублирован в тексте.
        if (m[1].length === 1 && heading.toLowerCase() === noteTitle.toLowerCase()) continue;
        if (current.lines.join('\n').trim()) chapters.push(current);
        current = { title: heading || noteTitle, lines: [], preamble: false };
      } else {
        current.lines.push(line);
      }
    }
    if (current.lines.join('\n').trim()) chapters.push(current);
    // Короткая служебная шапка статьи (ссылка на карту, автор, темы) — не глава.
    if (chapters.length > 1) {
      chapters = chapters.filter(function (chapter) {
        if (!chapter.preamble) return true;
        var text = chapter.lines.map(cleanInline).filter(Boolean).join(' ');
        return /[.!?…]/.test(text) || text.length > 300;
      });
    }
    if (!chapters.length) chapters.push({ title: noteTitle, lines: [] });
    return chapters;
  }

  function stripFrontmatter(raw) {
    return String(raw).replace(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
  }

  function mount(container) {
    var doc = container.ownerDocument;

    function readJSON(key, fallback) {
      try {
        var value = app.storage.get(key);
        return value && typeof value === 'object' ? value : fallback;
      } catch (e) {
        return fallback;
      }
    }
    function writeJSON(key, value) {
      try { app.storage.set(key, value); } catch (e) { /* чтение важнее */ }
    }

    var state = readJSON(SETTINGS_KEY, {});
    state.font = state.font || DEFAULT_SETTINGS.font;
    state.size = typeof state.size === 'number' ? state.size : DEFAULT_SETTINGS.size;
    state.theme = state.theme || DEFAULT_SETTINGS.theme;
    state.bright = typeof state.bright === 'number' ? state.bright : DEFAULT_SETTINGS.bright;

    container.innerHTML = '<style>' + styles() + '</style>' + html();
    var root = container.querySelector('.lava-reader');
    var $ = function (selector) { return root.querySelector(selector); };
    var $$ = function (selector) { return Array.prototype.slice.call(root.querySelectorAll(selector)); };

    var library = $('.lr-library');
    var bookList = $('.lr-book-list');
    var readerPane = $('.lr-reader-pane');
    var titleEl = $('.lr-title');
    var subtitleEl = $('.lr-subtitle');
    var textEl = $('.lr-text');
    var pageEl = $('.lr-page');
    var fillEl = $('.lr-fill');
    var prevBtn = $('.lr-prev');
    var nextBtn = $('.lr-next');
    var tocEl = $('.lr-toc');
    var settingsSheet = $('.lr-settings-sheet');
    var tocSheet = $('.lr-toc-sheet');
    var scrim = $('.lr-scrim');
    var brightInput = $('.lr-bright');
    var sizeInput = $('.lr-size');

    var currentPath = null;
    var chapters = [];
    var chapterIndex = 0;

    function applySettings() {
      root.style.setProperty('--lr-font', state.font);
      root.style.setProperty('--lr-size', state.size + 'px');
      root.style.setProperty('--lr-bright', String(state.bright / 100));
      root.setAttribute('data-theme', state.theme);
      brightInput.value = String(state.bright);
      sizeInput.value = String(state.size);
      $$('.lr-fonts button').forEach(function (button) {
        button.setAttribute('aria-pressed', button.getAttribute('data-f') === state.font ? 'true' : 'false');
      });
      $$('.lr-themes button').forEach(function (button) {
        button.setAttribute('aria-pressed', button.getAttribute('data-t') === state.theme ? 'true' : 'false');
      });
    }

    function saveSettings() { writeJSON(SETTINGS_KEY, state); }

    function closeSheets() {
      settingsSheet.hidden = true;
      tocSheet.hidden = true;
      scrim.hidden = true;
      root.classList.remove('lr-sheet-open');
    }

    function openSheet(sheet) {
      closeSheets();
      sheet.hidden = false;
      scrim.hidden = false;
      root.classList.add('lr-sheet-open');
    }

    function renderParagraphs(chapter) {
      textEl.innerHTML = '';
      var heading = doc.createElement('h2');
      heading.textContent = chapter.title;
      textEl.appendChild(heading);

      var blocks = chapter.lines.join('\n').split(/\n\s*\n/);
      blocks.forEach(function (block) {
        var buffer = [];
        var flush = function () {
          if (!buffer.length) return;
          var p = doc.createElement('p');
          p.textContent = cleanInline(buffer.join(' '));
          if (p.textContent) textEl.appendChild(p);
          buffer = [];
        };
        block.split('\n').forEach(function (line) {
          if (!line.trim()) { flush(); return; }
          if (/^\s*([-*_]\s*){3,}$/.test(line)) { flush(); return; }
          if (/^\s*([-*+]\s+|\d+[.)]\s+|>\s?|#{1,6}\s+)/.test(line)) {
            flush();
            var item = cleanInline(line);
            if (item) {
              var p = doc.createElement('p');
              p.textContent = item;
              textEl.appendChild(p);
            }
          } else {
            buffer.push(line.trim());
          }
        });
        flush();
      });
      if (!textEl.querySelector('p')) {
        var empty = doc.createElement('p');
        empty.className = 'lr-state';
        empty.textContent = 'В этой заметке пока нет текста.';
        textEl.appendChild(empty);
      }
    }

    function savePosition() {
      if (currentPath) writeJSON(POS_PREFIX + currentPath, { ch: chapterIndex });
    }

    function renderChapter(index, remember) {
      if (!chapters.length) return;
      chapterIndex = Math.max(0, Math.min(chapters.length - 1, index));
      var chapter = chapters[chapterIndex];
      renderParagraphs(chapter);
      textEl.scrollTop = 0;
      pageEl.textContent = (chapterIndex + 1) + ' / ' + chapters.length;
      fillEl.style.width = ((chapterIndex + 1) / chapters.length) * 100 + '%';
      prevBtn.disabled = chapterIndex === 0;
      nextBtn.disabled = chapterIndex === chapters.length - 1;
      if (remember !== false) savePosition();

      tocEl.innerHTML = '';
      chapters.forEach(function (item, i) {
        var li = doc.createElement('li');
        var button = doc.createElement('button');
        button.type = 'button';
        button.textContent = item.title;
        button.setAttribute('data-i', String(i));
        if (i === chapterIndex) button.setAttribute('aria-current', 'true');
        li.appendChild(button);
        tocEl.appendChild(li);
      });
    }

    function showLibrary() {
      closeSheets();
      root.setAttribute('data-screen', 'library');
      readerPane.hidden = true;
      library.hidden = false;
      root.focus();
    }

    async function openLibrary() {
      showLibrary();
      bookList.innerHTML = '<div class="lr-state">Загрузка заметок…</div>';
      try {
        var files = await app.vault.list();
        var notes = files
          .filter(function (file) {
            return /\.md$/i.test(file.path) && !file.path.split('/').some(function (part) { return part.charAt(0) === '.'; });
          })
          .sort(function (a, b) { return titleFromPath(a.path).localeCompare(titleFromPath(b.path), 'ru'); });
        bookList.innerHTML = '';
        if (!notes.length) {
          var empty = doc.createElement('p');
          empty.className = 'lr-state';
          empty.textContent = 'В хранилище пока нет заметок.';
          bookList.appendChild(empty);
          return;
        }
        notes.forEach(function (file) {
          var button = doc.createElement('button');
          button.type = 'button';
          button.className = 'lr-book';
          button.setAttribute('data-path', file.path);
          var name = doc.createElement('span');
          name.className = 'lr-book-title';
          name.textContent = titleFromPath(file.path);
          var meta = doc.createElement('span');
          meta.className = 'lr-book-meta';
          meta.textContent = file.path;
          button.appendChild(name);
          button.appendChild(meta);
          bookList.appendChild(button);
        });
      } catch (error) {
        bookList.innerHTML = '';
        var failed = doc.createElement('p');
        failed.className = 'lr-state';
        failed.textContent = 'Не удалось прочитать список заметок.';
        bookList.appendChild(failed);
        app.console.error('reader: list failed', error);
      }
    }

    async function openBook(path) {
      if (!path) { await openLibrary(); return; }
      try {
        var raw = await app.vault.read(path);
        var title = titleFromPath(path);
        chapters = splitChapters(title, stripFrontmatter(raw));
        currentPath = path;
        titleEl.textContent = title;
        subtitleEl.textContent = chapters.length + ' ' + plural(chapters.length, 'глава', 'главы', 'глав');
        closeSheets();
        library.hidden = true;
        readerPane.hidden = false;
        root.setAttribute('data-screen', 'reader');
        var saved = readJSON(POS_PREFIX + path, {});
        renderChapter(typeof saved.ch === 'number' ? saved.ch : 0, false);
        root.focus();
      } catch (error) {
        app.console.error('reader: open failed', error);
        await openLibrary();
        bookList.innerHTML = '';
        var failed = doc.createElement('p');
        failed.className = 'lr-state';
        failed.textContent = 'Не удалось открыть заметку «' + titleFromPath(path) + '».';
        bookList.appendChild(failed);
      }
    }

    // События — только на элементах внутри контейнера плагина: при закрытии
    // экрана Lava удаляет DOM, и слушатели уходят вместе с ним.
    root.querySelector('.lr-to-library').addEventListener('click', function () { openLibrary(); });
    root.querySelector('.lr-open-settings').addEventListener('click', function () {
      if (settingsSheet.hidden) openSheet(settingsSheet); else closeSheets();
    });
    scrim.addEventListener('click', closeSheets);
    bookList.addEventListener('click', function (event) {
      var button = event.target.closest('.lr-book');
      if (button) openBook(button.getAttribute('data-path'));
    });
    prevBtn.addEventListener('click', function () { renderChapter(chapterIndex - 1, true); });
    nextBtn.addEventListener('click', function () { renderChapter(chapterIndex + 1, true); });
    root.querySelector('.lr-toc-btn').addEventListener('click', function () {
      openSheet(tocSheet);
    });
    tocEl.addEventListener('click', function (event) {
      var button = event.target.closest('button');
      if (!button) return;
      renderChapter(Number(button.getAttribute('data-i')), true);
      closeSheets();
    });
    brightInput.addEventListener('input', function () {
      state.bright = Number(brightInput.value);
      applySettings();
      saveSettings();
    });
    sizeInput.addEventListener('input', function () {
      state.size = Number(sizeInput.value);
      applySettings();
      saveSettings();
    });
    root.querySelector('.lr-fonts').addEventListener('click', function (event) {
      var button = event.target.closest('button');
      if (!button) return;
      state.font = button.getAttribute('data-f');
      applySettings();
      saveSettings();
    });
    root.querySelector('.lr-themes').addEventListener('click', function (event) {
      var button = event.target.closest('button');
      if (!button) return;
      state.theme = button.getAttribute('data-t');
      applySettings();
      saveSettings();
    });

    // Свайп влево/вправо, как в reader.html.
    var swipeStart = null;
    textEl.addEventListener('touchstart', function (event) {
      swipeStart = event.touches[0].clientX;
    }, { passive: true });
    textEl.addEventListener('touchend', function (event) {
      if (swipeStart === null || !chapters.length) return;
      var dx = event.changedTouches[0].clientX - swipeStart;
      swipeStart = null;
      if (Math.abs(dx) > 80) renderChapter(chapterIndex + (dx < 0 ? 1 : -1), true);
    }, { passive: true });

    // Клавиатура: стрелки, когда фокус внутри читалки.
    root.addEventListener('keydown', function (event) {
      if (!chapters.length || readerPane.hidden) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); renderChapter(chapterIndex + 1, true); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); renderChapter(chapterIndex - 1, true); }
      if (event.key === 'Escape') closeSheets();
    });

    applySettings();
    // Открытие читалки всегда начинается со списка заметок: заметка
    // открывается только по выбору пользователя, а не автоматически.
    openLibrary();
  }

  module.exports = {
    onload: function () {
      app.workspace.registerView({
        id: 'reader',
        name: 'Читалка',
        render: function (container) { mount(container); },
      });
    },
    onunload: function () {},
  };
})();
