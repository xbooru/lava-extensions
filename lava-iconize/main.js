/* Lava Iconize — визуальное оглавление заметок и папок.
 * Inspired by Obsidian Iconize (Florian Woelki, MIT); adapted to Lava's public plugin API.
 * No network, no DOM outside the plugin's container, no note changes. */
(function () {
  'use strict';

  var ICONS_KEY = 'iconize-icons';
  var COLORS_KEY = 'iconize-colors';
  var COLORS = [
    { id: 'blue', label: 'Синий', color: '#6aa9ff' },
    { id: 'violet', label: 'Лавандовый', color: '#b09cff' },
    { id: 'green', label: 'Зелёный', color: '#8fd3a6' },
    { id: 'amber', label: 'Янтарный', color: '#f2c06b' },
    { id: 'rose', label: 'Розовый', color: '#ff8fa3' },
    { id: 'cyan', label: 'Бирюзовый', color: '#7ad9e6' },
  ];
  var PACK = [
    { name: 'Заметки', icons: ['📝', '📄', '📃', '📋', '📌', '📍', '📎', '🔖', '🗒️', '✏️', '🖊️', '🖋️'] },
    { name: 'Идеи и цели', icons: ['💡', '🎯', '🚀', '⭐', '✨', '🔥', '🧠', '🪄', '🏆', '💎'] },
    { name: 'Работа и дела', icons: ['💼', '📊', '📈', '💰', '🧾', '🗂️', '📅', '🗓️', '⏰', '✅', '☑️', '🛠️', '🔧', '⚙️'] },
    { name: 'Дом и жизнь', icons: ['🏠', '🏡', '🌿', '🌱', '☕', '🍵', '🍎', '🛏️', '🧘', '❤️', '🧡', '💛', '💚', '💙', '💜'] },
    { name: 'Книги и учёба', icons: ['📚', '📖', '🎓', '✍️', '🔬', '🧪', '🌍', '🗺️', '🧭'] },
    { name: 'Творчество и медиа', icons: ['🎨', '🎵', '🎬', '📷', '🎮', '🎧', '🎼', '🪩'] },
    { name: 'Природа и погода', icons: ['🌙', '☀️', '🌤️', '🌈', '❄️', '🌊', '🌲', '🌸'] },
    { name: 'Разное', icons: ['🐾', '🐱', '🐶', '🍀', '🔑', '🎁', '🧩', '🪐', '👾', '🤖', '🛸'] },
  ];
  var FOLDER_ICONS = [
    [/^(art|design|рисун|творч)/i, '🎨'],
    [/^(books?|книг)/i, '📚'],
    [/^(attach|вложен)/i, '📎'],
    [/^(agents?|агент)/i, '🤖'],
    [/^(data|данн)/i, '🗃️'],
    [/^(covers?|обложк)/i, '🖼️'],
    [/^(backups?|бэкап)/i, '💾'],
    [/^(recipes?|рецепт)/i, '🍳'],
    [/^(work|работ|проект)/i, '💼'],
    [/^(home|дом)/i, '🏠'],
    [/^(travel|путеш)/i, '🧭'],
    [/^(study|учёб|учеб)/i, '🎓'],
  ];
  var TITLE_ICONS = [
    [/добро пожаловать|welcome/i, '👋'],
    [/идеи|idea/i, '💡'],
    [/планы|plan/i, '🗓️'],
    [/рецепт/i, '🍳'],
    [/видео|video/i, '🎬'],
    [/музык/i, '🎵'],
    [/книг|читал|book/i, '📚'],
    [/граф|graph/i, '🕸️'],
    [/график смен|смен/i, '⏰'],
    [/тест|test/i, '🧪'],
  ];
  var TAG_ICONS = {
    идеи: '💡', идея: '💡', планы: '🗓️', план: '🗓️', старт: '🚀', рецепты: '🍳', рецепт: '🍳',
    книги: '📚', книга: '📚', работа: '💼', учёба: '🎓', финансы: '💰', здоровье: '🌿',
    путешествия: '🧭', творчество: '🎨',
  };

  var CSS = [
    '.lava-iconize{position:relative;width:100%;height:100%;min-height:0;display:flex;flex-direction:column;overflow:hidden;background:transparent;color:var(--color-text);font-family:var(--font-sans,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);-webkit-tap-highlight-color:transparent;}',
    '.lava-iconize *{box-sizing:border-box;}',
    '.lava-iconize [hidden]{display:none!important;}',
    '.lava-iconize button{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent;}',
    '.iz-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding:6px 14px calc(100px + env(safe-area-inset-bottom,0px));-webkit-overflow-scrolling:touch;}',
    '.iz-hero{position:relative;overflow:hidden;isolation:isolate;border-radius:24px;padding:18px 18px 16px;border:1px solid color-mix(in srgb,var(--color-text) 12%,transparent);background:linear-gradient(150deg,color-mix(in srgb,var(--color-accent) 30%,var(--color-surface-raised)),var(--color-surface-raised) 56%,color-mix(in srgb,var(--color-accent) 12%,var(--color-bg)));box-shadow:0 14px 34px color-mix(in srgb,var(--color-bg) 48%,transparent);}',
    '.iz-hero__glow{position:absolute;z-index:-1;width:210px;height:210px;right:-80px;top:-100px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--color-accent) 52%,transparent),transparent 68%);pointer-events:none;}',
    '.iz-hero__dots{position:absolute;z-index:-1;inset:0;opacity:.35;background-image:radial-gradient(circle,color-mix(in srgb,var(--color-text) 60%,transparent) 0 0.9px,transparent 1.4px);background-size:27px 27px;mask-image:linear-gradient(120deg,#000,transparent 60%);pointer-events:none;}',
    '.iz-kicker{display:inline-flex;align-items:center;gap:7px;margin-bottom:12px;color:var(--color-accent);font-size:10px;font-weight:750;letter-spacing:.16em;text-transform:uppercase;}',
    '.iz-kicker::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--color-accent);box-shadow:0 0 0 4px color-mix(in srgb,var(--color-accent) 18%,transparent);}',
    '.iz-hero h1{margin:0 0 7px;font-size:clamp(24px,6.6vw,31px);line-height:1.08;letter-spacing:-.03em;font-weight:750;}',
    '.iz-hero p{margin:0;max-width:330px;color:var(--color-text-muted);font-size:13px;line-height:1.5;}',
    '.iz-stats{display:flex;gap:8px;margin-top:15px;flex-wrap:wrap;}',
    '.iz-stat{flex:1 1 84px;min-width:78px;padding:9px 10px 8px;border-radius:14px;border:1px solid color-mix(in srgb,var(--color-text) 10%,transparent);background:color-mix(in srgb,var(--color-bg) 24%,transparent);}',
    '.iz-stat b{display:block;font-size:20px;line-height:1.05;font-weight:750;font-variant-numeric:tabular-nums;}',
    '.iz-stat span{display:block;margin-top:3px;color:var(--color-text-muted);font-size:10px;line-height:1.25;}',
    '.iz-search{display:flex;align-items:center;gap:9px;margin:12px 0 2px;padding:0 13px;min-height:46px;border-radius:16px;border:1px solid color-mix(in srgb,var(--color-text) 12%,transparent);background:color-mix(in srgb,var(--color-surface-raised) 72%,transparent);color:var(--color-text-muted);}',
    '.iz-search svg{width:18px;height:18px;flex:0 0 auto;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;}',
    '.iz-search input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:var(--color-text);font:inherit;font-size:15px;padding:10px 0;}',
    '.iz-search input::placeholder{color:var(--color-text-muted);opacity:.8;}',
    '.iz-error{margin:12px 0 0;padding:12px 14px;border-radius:14px;border:1px solid color-mix(in srgb,var(--color-danger,#e66) 40%,transparent);color:var(--color-danger,#ff8c8c);font-size:13px;line-height:1.4;}',
    '.iz-loading{padding:30px 10px;text-align:center;color:var(--color-text-muted);font-size:13px;}',
    '.iz-section{margin-top:18px;}',
    '.iz-section__head{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:0 2px 8px;}',
    '.iz-section__head h2{margin:0;font-size:12px;font-weight:750;letter-spacing:.09em;text-transform:uppercase;color:var(--color-text-muted);}',
    '.iz-section__hint{color:var(--color-text-muted);font-size:10.5px;white-space:nowrap;opacity:.8;}',
    '.iz-folders{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}',
    '.iz-folder{display:flex;align-items:center;gap:8px;min-width:0;padding:9px 10px;border-radius:16px;border:1px solid color-mix(in srgb,var(--color-text) 10%,transparent);background:color-mix(in srgb,var(--color-surface-raised) 64%,transparent);}',
    '.iz-folder.is-active{border-color:color-mix(in srgb,var(--color-accent) 62%,transparent);background:color-mix(in srgb,var(--color-accent) 13%,var(--color-surface-raised));}',
    '.iz-folder__main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;align-items:flex-start;padding:2px 0;border:0;background:transparent;text-align:left;cursor:pointer;}',
    '.iz-folder__name{width:100%;font-size:14px;font-weight:600;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.iz-folder__count{width:100%;color:var(--color-text-muted);font-size:10.5px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.iz-tile{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:44px;height:44px;padding:0;border:1px solid color-mix(in srgb,var(--iz-tint,#8fa3b8) 50%,transparent);border-radius:14px;background:radial-gradient(circle at 32% 24%,color-mix(in srgb,var(--iz-tint,#8fa3b8) 38%,transparent),color-mix(in srgb,var(--iz-tint,#8fa3b8) 14%,var(--color-surface-raised)));box-shadow:inset 0 1px 0 color-mix(in srgb,#fff 16%,transparent);color:inherit;font-size:23px;line-height:1;cursor:pointer;touch-action:manipulation;}',
    '.iz-tile:active{transform:scale(.96);}',
    '.iz-tile--static{cursor:default;}',
    '.iz-tint--blue{--iz-tint:#6aa9ff;}',
    '.iz-tint--violet{--iz-tint:#b09cff;}',
    '.iz-tint--green{--iz-tint:#8fd3a6;}',
    '.iz-tint--amber{--iz-tint:#f2c06b;}',
    '.iz-tint--rose{--iz-tint:#ff8fa3;}',
    '.iz-tint--cyan{--iz-tint:#7ad9e6;}',
    '.iz-notes{display:flex;flex-direction:column;gap:7px;}',
    '.iz-note{display:flex;align-items:center;gap:9px;min-width:0;padding:8px 9px;border-radius:16px;border:1px solid color-mix(in srgb,var(--color-text) 9%,transparent);background:color-mix(in srgb,var(--color-surface-raised) 55%,transparent);}',
    '.iz-note.is-active{border-color:color-mix(in srgb,var(--color-accent) 55%,transparent);background:color-mix(in srgb,var(--color-accent) 9%,var(--color-surface-raised));}',
    '.iz-note__main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;align-items:flex-start;padding:3px 0;border:0;background:transparent;text-align:left;cursor:pointer;}',
    '.iz-note__title{width:100%;font-size:15.5px;font-weight:600;line-height:1.3;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;}',
    '.iz-note__meta{width:100%;color:var(--color-text-muted);font-size:10.5px;line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.iz-note__arrow{flex:0 0 auto;color:var(--color-text-muted);opacity:.6;font-size:22px;line-height:1;}',
    '.iz-empty{margin:4px 0;padding:18px 14px;border-radius:16px;border:1px dashed color-mix(in srgb,var(--color-text) 20%,transparent);color:var(--color-text-muted);font-size:13px;line-height:1.5;text-align:center;}',
    '.iz-foot{margin:18px 2px 0;color:var(--color-text-muted);font-size:10.5px;line-height:1.5;opacity:.8;}',
    '.iz-foot code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10.5px;color:var(--color-text);}',
    '.iz-picker{position:absolute;inset:0;z-index:20;display:flex;align-items:flex-end;background:rgba(0,0,0,.5);}',
    '.iz-picker__sheet{width:100%;max-height:83%;overflow-y:auto;border-radius:24px 24px 0 0;border-top:1px solid color-mix(in srgb,var(--color-text) 14%,transparent);background:var(--color-surface-raised);color:var(--color-text);padding:14px 16px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -14px 40px rgba(0,0,0,.45);-webkit-overflow-scrolling:touch;}',
    '.iz-picker__head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px;}',
    '.iz-picker__kicker{color:var(--color-text-muted);font-size:9.5px;font-weight:700;letter-spacing:.14em;margin-bottom:3px;}',
    '.iz-picker h3{margin:0;font-size:19px;line-height:1.2;font-weight:700;overflow-wrap:anywhere;}',
    '.iz-iconbtn{display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:36px;height:36px;padding:0;border:1px solid color-mix(in srgb,var(--color-text) 14%,transparent);border-radius:50%;background:color-mix(in srgb,var(--color-surface-subtle,var(--color-bg)) 60%,transparent);font-size:16px!important;cursor:pointer;}',
    '.iz-group{margin-bottom:11px;}',
    '.iz-group__label{font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--color-text-muted);margin-bottom:5px;}',
    '.iz-group__grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(42px,1fr));gap:6px;}',
    '.iz-choice{display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0;border:1px solid transparent;border-radius:13px;background:color-mix(in srgb,var(--color-surface-subtle,var(--color-bg)) 52%,transparent);font-size:23px;line-height:1;cursor:pointer;}',
    '.iz-choice:active{transform:scale(.95);}',
    '.iz-choice.is-current{border-color:var(--color-accent);background:color-mix(in srgb,var(--color-accent) 18%,var(--color-surface-raised));}',
    '.iz-own{margin-top:4px;padding-top:10px;border-top:1px solid color-mix(in srgb,var(--color-text) 10%,transparent);}',
    '.iz-own label{display:block;color:var(--color-text-muted);font-size:11px;margin-bottom:5px;}',
    '.iz-own__row{display:flex;gap:8px;}',
    '.iz-own input{flex:1;min-width:0;min-height:42px;padding:8px 12px;border-radius:12px;border:1px solid color-mix(in srgb,var(--color-text) 15%,transparent);background:color-mix(in srgb,var(--color-bg) 35%,transparent);color:var(--color-text);font:inherit;font-size:16px;outline:0;}',
    '.iz-own input:focus{border-color:var(--color-accent);}',
    '.iz-btn{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:8px 14px;border-radius:13px;border:1px solid color-mix(in srgb,var(--color-text) 16%,transparent);background:color-mix(in srgb,var(--color-surface-subtle,var(--color-bg)) 56%,transparent);color:var(--color-text);font:inherit;font-size:13px;font-weight:600;line-height:1.2;cursor:pointer;}',
    '.iz-btn--accent{border-color:color-mix(in srgb,var(--color-accent) 60%,transparent);background:color-mix(in srgb,var(--color-accent) 22%,var(--color-surface-raised));}',
    '.iz-btn--ghost{background:transparent;}',
    '.iz-colors{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:11px 0 2px;}',
    '.iz-colors__label{width:100%;color:var(--color-text-muted);font-size:11px;}',
    '.iz-color{width:28px;height:28px;padding:0;border-radius:50%;border:2px solid transparent;background:var(--iz-tint);cursor:pointer;}',
    '.iz-color.is-active{border-color:var(--color-text);box-shadow:0 0 0 2px var(--color-surface-raised);}',
    '.iz-picker__actions{display:flex;gap:8px;margin-top:12px;}',
    '.iz-picker__actions .iz-btn{flex:1;}',
    '.iz-btn:focus-visible,.iz-tile:focus-visible,.iz-choice:focus-visible,.iz-color:focus-visible,.iz-note__main:focus-visible,.iz-folder__main:focus-visible,.iz-iconbtn:focus-visible{outline:2px solid var(--color-accent);outline-offset:2px;}',
    '@media (max-width:330px){.iz-folders{grid-template-columns:1fr;}.iz-scroll{padding-left:10px;padding-right:10px;}}',
  ].join('\n');

  function plural(n, one, few, many) {
    var mod100 = n % 100, mod10 = n % 10;
    if (mod100 >= 11 && mod100 <= 19) return many;
    if (mod10 === 1) return one;
    if (mod10 >= 2 && mod10 <= 4) return few;
    return many;
  }

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) / 4294967296;
  }

  function defaultColor(path) {
    return COLORS[Math.floor(hash(path) * COLORS.length) % COLORS.length].id;
  }

  function defaultFolderIcon(name) {
    for (var i = 0; i < FOLDER_ICONS.length; i++) if (FOLDER_ICONS[i][0].test(name)) return FOLDER_ICONS[i][1];
    return '📁';
  }

  function defaultNoteIcon(note) {
    var fm = note.frontmatter || {};
    if (typeof fm.icon === 'string' && fm.icon.trim()) return Array.from(fm.icon.trim()).slice(0, 8).join('');
    for (var i = 0; i < TITLE_ICONS.length; i++) if (TITLE_ICONS[i][0].test(note.title)) return TITLE_ICONS[i][1];
    for (var j = 0; j < note.tags.length; j++) {
      var tag = String(note.tags[j]).replace(/^#/, '').toLowerCase();
      if (TAG_ICONS[tag]) return TAG_ICONS[tag];
    }
    return '📝';
  }

  function iconFromPack(icon) {
    for (var i = 0; i < PACK.length; i++) if (PACK[i].icons.indexOf(icon) >= 0) return true;
    return false;
  }

  function mount(container, app) {
    var doc = container.ownerDocument;
    var root = doc.createElement('div');
    root.className = 'lava-iconize';
    root.innerHTML = '<style>' + CSS + '</style>'
      + '<div class="iz-scroll">'
      + '<header class="iz-hero"><span class="iz-hero__dots" aria-hidden="true"></span><span class="iz-hero__glow" aria-hidden="true"></span><div class="iz-kicker">Iconize · Lava</div><h1>Заметки с характером</h1><p>Назначь каждой заметке и папке свой значок — и находи нужное одним взглядом.</p><div class="iz-stats" data-stats></div></header>'
      + '<label class="iz-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg><input data-search type="search" placeholder="Поиск по заметкам и папкам…" aria-label="Поиск по заметкам и папкам" autocomplete="off"></label>'
      + '<p class="iz-error" data-error hidden></p>'
      + '<p class="iz-loading" data-loading>Собираю оглавление…</p>'
      + '<div data-content hidden>'
      + '<section class="iz-section"><div class="iz-section__head"><h2>Папки</h2><span class="iz-section__hint">нажми на плитку, чтобы сменить значок</span></div><div class="iz-folders" data-folders></div></section>'
      + '<section class="iz-section"><div class="iz-section__head"><h2>Заметки</h2><span class="iz-section__hint" data-count></span></div><div class="iz-notes" data-notes></div></section>'
      + '<p class="iz-foot">Иконки хранятся только на этом устройстве. Значок можно также задать свойством <code>icon:</code> в заметке.</p>'
      + '</div></div>'
      + '<div class="iz-picker" data-picker hidden role="dialog" aria-modal="true" aria-label="Выбор иконки"><div class="iz-picker__sheet" role="document">'
      + '<div class="iz-picker__head"><div><div class="iz-picker__kicker">Иконка для</div><h3 data-picker-title></h3></div><button type="button" class="iz-iconbtn" data-picker-close aria-label="Закрыть">✕</button></div>'
      + '<div class="iz-group__label">Выбери значок</div><div data-palette></div>'
      + '<div class="iz-own"><label for="iz-own-input">Свой символ</label><div class="iz-own__row"><input id="iz-own-input" data-own-input maxlength="8" placeholder="например, 📌" autocomplete="off"><button type="button" class="iz-btn iz-btn--accent" data-own-apply>Поставить</button></div></div>'
      + '<div class="iz-colors" data-colors></div>'
      + '<div class="iz-picker__actions"><button type="button" class="iz-btn iz-btn--ghost" data-picker-reset>Сбросить</button><button type="button" class="iz-btn" data-picker-close>Готово</button></div>'
      + '</div></div>';
    container.appendChild(root);

    var q = function (sel) { return root.querySelector(sel); };
    var statsEl = q('[data-stats]'), searchEl = q('[data-search]'), errorEl = q('[data-error]'), loadingEl = q('[data-loading]'), contentEl = q('[data-content]');
    var foldersEl = q('[data-folders]'), notesEl = q('[data-notes]'), countEl = q('[data-count]');
    var pickerEl = q('[data-picker]'), paletteEl = q('[data-palette]'), colorsEl = q('[data-colors]'), pickerTitleEl = q('[data-picker-title]'), ownInputEl = q('[data-own-input]');
    var state = { icons: {}, colors: {}, notes: [], folders: [], query: '', folder: '', active: null, picker: null, loaded: false, error: null };

    function readMap(key) {
      try { var v = app.storage.get(key); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; }
    }
    state.icons = readMap(ICONS_KEY);
    state.colors = readMap(COLORS_KEY);
    function persist() {
      try { app.storage.set(ICONS_KEY, state.icons); app.storage.set(COLORS_KEY, state.colors); } catch (e) { app.console.warn('iconize storage', e); }
    }

    function el(tag, cls, text) {
      var node = doc.createElement(tag);
      if (cls) node.className = cls;
      if (text !== undefined && text !== null) node.textContent = text;
      return node;
    }
    function validColor(id) { for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === id) return id; return 'blue'; }
    function colorOf(path) { return validColor(typeof state.colors[path] === 'string' ? state.colors[path] : defaultColor(path)); }
    function customIcon(path) { return typeof state.icons[path] === 'string' && state.icons[path].trim() ? state.icons[path].trim() : null; }
    function noteIcon(note) { return customIcon(note.path) || defaultNoteIcon(note); }
    function folderIcon(folder) { return customIcon(folder.path) || defaultFolderIcon(folder.name); }

    function tile(icon, colorId, interactive, onClick, label) {
      var node = el(interactive ? 'button' : 'span', 'iz-tile iz-tint--' + validColor(colorId) + (interactive ? '' : ' iz-tile--static'), icon);
      if (interactive) {
        node.type = 'button'; node.setAttribute('aria-label', label || 'Сменить иконку'); node.title = 'Сменить иконку';
        node.addEventListener('click', onClick);
      }
      return node;
    }

    function stat(value, label) {
      var node = el('div', 'iz-stat'); node.appendChild(el('b', '', String(value))); node.appendChild(el('span', '', label)); return node;
    }

    function renderStats() {
      statsEl.innerHTML = '';
      var custom = 0;
      Object.keys(state.icons).forEach(function (k) { if (state.icons[k]) custom++; });
      statsEl.appendChild(stat(state.notes.length, plural(state.notes.length, 'заметка', 'заметки', 'заметок')));
      statsEl.appendChild(stat(state.folders.length, plural(state.folders.length, 'папка', 'папки', 'папок')));
      statsEl.appendChild(stat(custom, plural(custom, 'свой значок', 'своих значка', 'своих значков')));
    }

    function renderFolders() {
      foldersEl.innerHTML = '';
      var all = el('div', 'iz-folder' + (state.folder === '' ? ' is-active' : ''));
      all.appendChild(tile('🌐', 'cyan', false));
      var allMain = el('button', 'iz-folder__main'); allMain.type = 'button';
      allMain.appendChild(el('span', 'iz-folder__name', 'Все заметки'));
      allMain.appendChild(el('span', 'iz-folder__count', state.notes.length + ' ' + plural(state.notes.length, 'заметка', 'заметки', 'заметок')));
      allMain.addEventListener('click', function () { state.folder = ''; renderLists(); });
      all.appendChild(allMain); foldersEl.appendChild(all);
      state.folders.forEach(function (folder) {
        var card = el('div', 'iz-folder' + (state.folder === folder.path ? ' is-active' : ''));
        card.setAttribute('data-folder', folder.path);
        card.appendChild(tile(folderIcon(folder), colorOf(folder.path), true, function () { openPicker('folder', folder); }, 'Сменить иконку папки ' + folder.name));
        var main = el('button', 'iz-folder__main'); main.type = 'button'; main.title = folder.path;
        main.appendChild(el('span', 'iz-folder__name', folder.name));
        main.appendChild(el('span', 'iz-folder__count', folder.count + ' ' + plural(folder.count, 'заметка', 'заметки', 'заметок')));
        main.addEventListener('click', function () { state.folder = state.folder === folder.path ? '' : folder.path; renderLists(); });
        card.appendChild(main); foldersEl.appendChild(card);
      });
    }

    function visibleNotes() {
      var query = state.query.trim().toLowerCase();
      return state.notes.filter(function (note) {
        if (state.folder && note.folder !== state.folder && note.folder.indexOf(state.folder + '/') !== 0) return false;
        if (!query) return true;
        var haystack = (note.title + ' ' + note.path + ' ' + note.tags.join(' ')).toLowerCase();
        return haystack.indexOf(query) >= 0;
      });
    }

    function renderNotes() {
      var notes = visibleNotes();
      notesEl.innerHTML = '';
      countEl.textContent = notes.length === state.notes.length
        ? state.notes.length + ' ' + plural(state.notes.length, 'заметка', 'заметки', 'заметок')
        : 'найдено ' + notes.length;
      if (state.notes.length === 0) {
        notesEl.appendChild(el('p', 'iz-empty', 'В хранилище пока нет заметок. Создай первую — и она появится здесь.')); return;
      }
      if (notes.length === 0) {
        notesEl.appendChild(el('p', 'iz-empty', 'Ничего не найдено. Попробуй другой запрос или выбери «Все заметки».')); return;
      }
      notes.forEach(function (note) {
        var row = el('div', 'iz-note' + (state.active === note.path ? ' is-active' : ''));
        row.setAttribute('data-note', note.path);
        row.appendChild(tile(noteIcon(note), colorOf(note.path), true, function () { openPicker('note', note); }, 'Сменить иконку заметки ' + note.title));
        var main = el('button', 'iz-note__main'); main.type = 'button';
        main.appendChild(el('span', 'iz-note__title', note.title));
        var bits = [note.folder || 'в корне'];
        if (note.tags.length) { var tag = String(note.tags[0]); bits.push(tag.indexOf('#') === 0 ? tag : '#' + tag); }
        if (!customIcon(note.path) && note.frontmatter && typeof note.frontmatter.icon === 'string' && note.frontmatter.icon.trim()) bits.push('icon из свойств');
        main.appendChild(el('span', 'iz-note__meta', bits.join(' · ')));
        main.addEventListener('click', function () {
          Promise.resolve(app.vault.open(note.path)).catch(function (e) {
            state.error = 'Не удалось открыть заметку: ' + ((e && e.message) || e);
            renderStatus();
          });
        });
        row.appendChild(main);
        var arrow = el('span', 'iz-note__arrow', '›'); arrow.setAttribute('aria-hidden', 'true'); row.appendChild(arrow);
        notesEl.appendChild(row);
      });
    }

    function renderLists() { renderFolders(); renderNotes(); renderStats(); }

    function renderStatus() {
      var hasError = Boolean(state.error);
      errorEl.hidden = !hasError; errorEl.textContent = hasError ? state.error : '';
      loadingEl.hidden = state.loaded || hasError;
      contentEl.hidden = state.loaded === false || hasError;
    }

    function openPicker(kind, target) {
      state.picker = { kind: kind, path: target.path, title: kind === 'folder' ? target.name : target.title, icon: kind === 'folder' ? folderIcon(target) : noteIcon(target), color: colorOf(target.path) };
      ownInputEl.value = customIcon(target.path) || '';
      renderPicker();
      pickerEl.hidden = false;
    }
    function closePicker() { state.picker = null; pickerEl.hidden = true; }

    function renderPicker() {
      if (!state.picker) { pickerEl.hidden = true; return; }
      pickerEl.hidden = false;
      pickerTitleEl.textContent = (state.picker.kind === 'folder' ? 'Папка «' : 'Заметка «') + state.picker.title + '»';
      paletteEl.innerHTML = '';
      PACK.forEach(function (group) {
        var block = el('div', 'iz-group');
        block.appendChild(el('div', 'iz-group__label', group.name));
        var grid = el('div', 'iz-group__grid');
        group.icons.forEach(function (icon) {
          var button = el('button', 'iz-choice' + (state.picker.icon === icon ? ' is-current' : ''), icon);
          button.type = 'button'; button.setAttribute('aria-label', 'Иконка ' + icon);
          button.addEventListener('click', function () { applyPicker(icon); });
          grid.appendChild(button);
        });
        block.appendChild(grid); paletteEl.appendChild(block);
      });
      colorsEl.innerHTML = '';
      colorsEl.appendChild(el('span', 'iz-colors__label', 'Цвет плитки'));
      COLORS.forEach(function (color) {
        var dot = el('button', 'iz-color iz-tint--' + color.id + (state.picker.color === color.id ? ' is-active' : ''));
        dot.type = 'button'; dot.setAttribute('aria-label', 'Цвет: ' + color.label); dot.title = color.label; dot.style.setProperty('--iz-tint', color.color);
        dot.addEventListener('click', function () { state.picker.color = color.id; renderPicker(); });
        colorsEl.appendChild(dot);
      });
    }

    function applyPicker(icon) {
      if (!state.picker) return;
      var picked = state.picker;
      state.icons[picked.path] = icon;
      state.colors[picked.path] = picked.color;
      persist(); closePicker(); renderLists();
    }

    function resetPicker() {
      if (!state.picker) return;
      delete state.icons[state.picker.path];
      delete state.colors[state.picker.path];
      persist(); closePicker(); renderLists();
    }

    async function load() {
      state.loaded = false; state.error = null; renderStatus();
      try {
        var files = await app.vault.list();
        var notes = [], folderMap = {};
        files.forEach(function (file) {
          if (!/\.md$/i.test(file.path)) return;
          var cache = {};
          try { cache = app.metadataCache.getFileCache(file.path) || {}; } catch (e) {}
          var fm = cache.frontmatter || {};
          var filename = file.path.split('/').pop() || '';
          var title = String(fm.title || filename.replace(/\.md$/i, '')).trim() || 'Заметка';
          var folder = file.path.indexOf('/') >= 0 ? file.path.split('/').slice(0, -1).join('/') : '';
          if (folder) {
            var parts = folder.split('/');
            for (var i = 1; i <= parts.length; i++) {
              var fp = parts.slice(0, i).join('/');
              if (!folderMap[fp]) folderMap[fp] = { path: fp, name: parts[i - 1], count: 0 };
              folderMap[fp].count++;
            }
          }
          notes.push({ path: file.path, title: title, folder: folder, tags: (cache.tags || []).map(String), frontmatter: fm });
        });
        notes.sort(function (a, b) { return a.title.localeCompare(b.title, 'ru'); });
        state.notes = notes;
        state.folders = Object.keys(folderMap).sort(function (a, b) { return a.localeCompare(b, 'ru'); }).map(function (key) { return folderMap[key]; });
        try {
          var active = app.workspace.getActiveFile();
          state.active = typeof active === 'string' ? active : (active && active.path ? String(active.path) : null);
        } catch (e) { state.active = null; }
        state.loaded = true;
      } catch (e) {
        state.error = 'Не удалось прочитать хранилище: ' + ((e && e.message) || e);
        state.loaded = true;
      }
      renderStatus();
      renderLists();
    }

    searchEl.addEventListener('input', function () { state.query = searchEl.value; renderNotes(); });
    Array.prototype.forEach.call(root.querySelectorAll('[data-picker-close]'), function (button) { button.addEventListener('click', closePicker); });
    q('[data-picker-reset]').addEventListener('click', resetPicker);
    q('[data-own-apply]').addEventListener('click', function () {
      var value = Array.from(ownInputEl.value.trim()).slice(0, 8).join('');
      if (value) applyPicker(value);
    });
    ownInputEl.addEventListener('keydown', function (event) { if (event.key === 'Enter') { event.preventDefault(); q('[data-own-apply]').click(); } });
    pickerEl.addEventListener('click', function (event) { if (event.target === pickerEl) closePicker(); });

    renderLists();
    load();
  }

  module.exports = {
    onload: function () {
      app.workspace.registerView({
        id: 'iconize',
        name: 'Иконки',
        icon: 'book',
        render: function (container) { mount(container, app); },
      });
    },
  };
})();
