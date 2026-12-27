/* Lava Vibe — офлайн-карточка настроения из активной заметки. Без сети, ИИ и изменения заметок. */
(function () {
  'use strict';
  var MOODS = [
    { id: 'evening', name: 'Тихий вечер' },
    { id: 'morning', name: 'Утро' },
    { id: 'rain', name: 'Дождь' },
    { id: 'retro', name: 'Ретро' },
  ];
  var CSS = [
    '.lava-vibe{width:100%;height:100%;box-sizing:border-box;overflow:auto;padding:18px 16px calc(112px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;justify-content:center;background:transparent;color:var(--color-text);font-family:var(--font-sans,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);}',
    '.lava-vibe [hidden]{display:none !important;}',
    '.lava-vibe__wrap{width:100%;max-width:360px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;}',
    '.lava-vibe__card{position:relative;isolation:isolate;overflow:hidden;width:100%;box-sizing:border-box;min-height:292px;border-radius:28px;padding:22px 22px 20px;display:flex;flex-direction:column;border:1px solid color-mix(in srgb,var(--color-text) 14%,transparent);background:var(--color-surface-raised);box-shadow:0 18px 46px color-mix(in srgb,var(--color-bg) 55%,transparent);color:var(--color-text);}',
    '.lava-vibe[data-mood="evening"] .lava-vibe__card{background:linear-gradient(158deg,color-mix(in srgb,var(--color-accent) 34%,var(--color-surface-raised)),var(--color-surface-raised) 58%,color-mix(in srgb,var(--color-accent) 12%,var(--color-bg)));}',
    '.lava-vibe[data-mood="morning"] .lava-vibe__card{background:linear-gradient(152deg,color-mix(in srgb,var(--color-warning) 34%,var(--color-surface-raised)),var(--color-surface-raised) 55%,color-mix(in srgb,var(--color-accent) 12%,var(--color-bg)));}',
    '.lava-vibe[data-mood="rain"] .lava-vibe__card{background:linear-gradient(160deg,color-mix(in srgb,var(--color-accent) 36%,var(--color-surface-raised)),var(--color-surface-raised) 60%,color-mix(in srgb,var(--color-accent) 18%,var(--color-bg)));}',
    '.lava-vibe[data-mood="retro"] .lava-vibe__card{background:linear-gradient(150deg,color-mix(in srgb,var(--color-warning) 28%,var(--color-surface-raised)),var(--color-surface-raised) 58%,color-mix(in srgb,var(--color-accent) 16%,var(--color-bg)));}',
    '.lava-vibe__decor{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;border-radius:inherit;}',
    '.lava-vibe__orb{position:absolute;width:180px;height:180px;right:-52px;top:-62px;border-radius:50%;opacity:0;background:radial-gradient(circle at 42% 42%,color-mix(in srgb,var(--color-accent) 56%,transparent),transparent 68%);}',
    '.lava-vibe__rain{position:absolute;inset:0;opacity:0;background-image:repeating-linear-gradient(112deg,transparent 0 21px,color-mix(in srgb,var(--color-text) 15%,transparent) 21px 22px);}',
    '.lava-vibe[data-mood="evening"] .lava-vibe__decor{opacity:.65;background-image:radial-gradient(circle,color-mix(in srgb,var(--color-text) 72%,transparent) 0 0.9px,transparent 1.4px);background-size:43px 41px;background-position:7px 11px;mask-image:linear-gradient(to bottom,var(--color-text),transparent 85%);}',
    '.lava-vibe[data-mood="evening"] .lava-vibe__orb{opacity:.55;width:210px;height:210px;right:-80px;top:-95px;background:radial-gradient(circle at 50% 50%,color-mix(in srgb,var(--color-accent) 44%,transparent),transparent 70%);}',
    '.lava-vibe[data-mood="morning"] .lava-vibe__orb{opacity:1;width:156px;height:156px;right:-26px;top:-38px;background:radial-gradient(circle at 42% 42%,color-mix(in srgb,var(--color-warning) 68%,transparent),transparent 68%);}',
    '.lava-vibe[data-mood="morning"] .lava-vibe__decor{opacity:.35;background-image:linear-gradient(118deg,transparent 0 44%,color-mix(in srgb,var(--color-text) 12%,transparent) 44% 45%,transparent 45% 100%);}',
    '.lava-vibe[data-mood="rain"] .lava-vibe__rain{opacity:.72;}',
    '.lava-vibe[data-mood="rain"] .lava-vibe__decor{opacity:.32;background-image:radial-gradient(circle at 24% 30%,color-mix(in srgb,var(--color-text) 55%,transparent) 0 2px,transparent 3px);}',
    '.lava-vibe[data-mood="retro"] .lava-vibe__orb{opacity:.9;width:190px;height:190px;right:-56px;top:-66px;background:radial-gradient(circle,transparent 0 35%,color-mix(in srgb,var(--color-text) 26%,transparent) 36% 38%,transparent 39% 49%,color-mix(in srgb,var(--color-text) 22%,transparent) 50% 52%,transparent 53%);}',
    '.lava-vibe[data-mood="retro"] .lava-vibe__decor{opacity:.35;background-image:repeating-linear-gradient(0deg,transparent 0 22px,color-mix(in srgb,var(--color-text) 15%,transparent) 22px 23px);}',
    '.lava-vibe__content{position:relative;z-index:1;display:flex;flex-direction:column;flex:1;min-width:0;}',
    '.lava-vibe__top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:22px;}',
    '.lava-vibe__moodname{display:inline-flex;align-items:center;gap:8px;font-size:10.5px;font-weight:650;letter-spacing:.12em;text-transform:uppercase;color:var(--color-text-muted);}',
    '.lava-vibe__moodname::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--color-accent);box-shadow:0 0 0 4px color-mix(in srgb,var(--color-accent) 18%,transparent);}',
    '.lava-vibe__badge{font-size:9.5px;letter-spacing:.04em;color:var(--color-text-muted);opacity:.85;white-space:nowrap;}',
    '.lava-vibe__title{margin:0 0 14px;font-size:clamp(25px,7vw,34px);line-height:1.1;letter-spacing:-0.025em;font-weight:700;overflow-wrap:anywhere;color:var(--color-text);}',
    '.lava-vibe__quotewrap{position:relative;padding-left:18px;margin:0 0 16px;}',
    '.lava-vibe__quotewrap::before{content:"";position:absolute;left:0;top:4px;bottom:4px;width:2px;border-radius:2px;background:color-mix(in srgb,var(--color-accent) 80%,transparent);}',
    '.lava-vibe__line{margin:0;font-size:clamp(16px,4.6vw,19px);line-height:1.5;letter-spacing:0.005em;color:var(--color-text);overflow-wrap:anywhere;}',
    '.lava-vibe[data-mood="evening"] .lava-vibe__line,.lava-vibe[data-mood="retro"] .lava-vibe__line{font-family:Georgia,"Times New Roman",serif;font-style:italic;}',
    '.lava-vibe[data-mood="morning"] .lava-vibe__title{letter-spacing:-0.035em;}',
    '.lava-vibe__source{margin-top:auto;padding-top:18px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:10.5px;color:var(--color-text-muted);}',
    '.lava-vibe__from{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}',
    '.lava-vibe__hint{flex:0 0 auto;opacity:.75;}',
    '.lava-vibe__controls{display:flex;gap:10px;flex-wrap:wrap;}',
    '.lava-vibe__btn{appearance:none;min-height:46px;flex:1 1 140px;padding:10px 14px;border-radius:16px;border:1px solid color-mix(in srgb,var(--color-text) 18%,transparent);background:color-mix(in srgb,var(--color-surface-raised) 78%,transparent);color:var(--color-text);font:inherit;font-size:13px;font-weight:600;line-height:1.2;cursor:pointer;touch-action:manipulation;}',
    '.lava-vibe__btn:active{background:color-mix(in srgb,var(--color-accent) 22%,var(--color-surface-raised));}',
    '.lava-vibe__btn:focus-visible{outline:2px solid var(--color-accent);outline-offset:2px;}',
    '.lava-vibe__btn[disabled]{opacity:.5;cursor:default;}',
    '.lava-vibe__empty{width:100%;max-width:360px;box-sizing:border-box;padding:26px 22px;border-radius:24px;border:1px dashed color-mix(in srgb,var(--color-text) 24%,transparent);background:color-mix(in srgb,var(--color-surface-raised) 55%,transparent);text-align:center;}',
    '.lava-vibe__empty-mark{width:46px;height:46px;margin:0 auto 14px;border-radius:50%;background:radial-gradient(circle at 36% 34%,color-mix(in srgb,var(--color-accent) 70%,transparent),transparent 70%);}',
    '.lava-vibe__empty-title{margin:0 0 8px;font-size:18px;font-weight:650;line-height:1.25;color:var(--color-text);}',
    '.lava-vibe__empty-text{margin:0 auto;max-width:280px;font-size:13px;line-height:1.55;color:var(--color-text-muted);}',
    '@media (prefers-reduced-motion: reduce){.lava-vibe__btn{transition:none;}}',
  ].join('\n');
  function extractLines(raw) {
    var text = String(raw || '').replace(/\r\n/g, '\n').replace(/^---\n[\s\S]*?\n---\n?/, '');
    var chunks = [], inCode = false;
    text.split('\n').forEach(function (line) {
      var t = line.trim();
      if (/^```/.test(t)) { inCode = !inCode; return; }
      if (inCode || !t) return;
      if (/^#{1,6}\s+/.test(t)) return;
      t = t.replace(/^>+\s?/, '').replace(/^([-*+]|\d+[.)])\s+/, '');
      t = t.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
      t = t.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, function (m, target, label) { return label || target; });
      t = t.replace(/[*_`~]/g, '').replace(/\s+/g, ' ').trim();
      if (!t || /^(https?:\/\/|www\.)/i.test(t) || /^[-|: ]+$/.test(t)) return;
      var parts = t.split(/(?<=[.!?…])\s+/);
      parts.forEach(function (p) { p = p.trim(); if (p.length >= 12 && p.length <= 170) chunks.push(p); });
    });
    var unique = [], seen = {};
    chunks.forEach(function (c) { var k = c.toLowerCase(); if (!seen[k]) { seen[k] = 1; unique.push(c); } });
    if (!unique.length) {
      var plain = text.replace(/[#>*_`\-\[\]()]/g, ' ').replace(/\s+/g, ' ').trim();
      if (plain) unique.push(plain.slice(0, 160));
    }
    return unique.slice(0, 12);
  }
  function mount(container, app) {
    var doc = container.ownerDocument;
    var root = doc.createElement('div'); root.className = 'lava-vibe';
    root.innerHTML = '<style>' + CSS + '</style>'
      + '<div class="lava-vibe__wrap">'
      + '<article class="lava-vibe__card" aria-live="polite">'
      + '<div class="lava-vibe__decor" aria-hidden="true"><span class="lava-vibe__orb"></span><span class="lava-vibe__rain"></span></div>'
      + '<div class="lava-vibe__content">'
      + '<div class="lava-vibe__top"><span class="lava-vibe__moodname"></span><span class="lava-vibe__badge">офлайн · без ИИ</span></div>'
      + '<h2 class="lava-vibe__title"></h2>'
      + '<div class="lava-vibe__quotewrap"><p class="lava-vibe__line"></p></div>'
      + '<div class="lava-vibe__source"><span class="lava-vibe__from">из твоей заметки</span><span class="lava-vibe__hint"></span></div>'
      + '</div></article>'
      + '<div class="lava-vibe__controls"><button type="button" class="lava-vibe__btn lava-vibe__btn--mood">Другое настроение</button><button type="button" class="lava-vibe__btn lava-vibe__btn--line">Другая строка</button></div>'
      + '</div>'
      + '<div class="lava-vibe__empty" hidden><div class="lava-vibe__empty-mark" aria-hidden="true"></div><p class="lava-vibe__empty-title">Открой заметку…</p><p class="lava-vibe__empty-text">Выбери заметку, затем открой «Сделай вайбово» в левом меню — я сделаю из неё карточку настроения. Заметку не меняю.</p></div>';
    container.appendChild(root);
    var card = root.querySelector('.lava-vibe__card'), controls = root.querySelector('.lava-vibe__controls'), empty = root.querySelector('.lava-vibe__empty');
    var titleEl = root.querySelector('.lava-vibe__title'), lineEl = root.querySelector('.lava-vibe__line'), moodEl = root.querySelector('.lava-vibe__moodname'), fromEl = root.querySelector('.lava-vibe__from'), hintEl = root.querySelector('.lava-vibe__hint');
    var moodBtn = root.querySelector('.lava-vibe__btn--mood'), lineBtn = root.querySelector('.lava-vibe__btn--line');
    var state = { mood: 0, lineIndex: 0, lines: [], title: '', path: '' };
    try { var saved = Number(app.storage.get('vibe-mood')); if (isFinite(saved) && saved >= 0 && saved < MOODS.length) state.mood = Math.floor(saved); } catch (e) {}
    function render() {
      var hasNote = !!(state.title || state.lines.length);
      card.hidden = !hasNote; controls.hidden = !hasNote; empty.hidden = hasNote;
      if (!hasNote) return;
      root.setAttribute('data-mood', MOODS[state.mood].id);
      moodEl.textContent = MOODS[state.mood].name;
      titleEl.textContent = state.title || 'Заметка';
      var count = state.lines.length;
      if (count) { state.lineIndex = ((state.lineIndex % count) + count) % count; lineEl.textContent = state.lines[state.lineIndex]; }
      else { lineEl.textContent = 'В этой заметке пока нет строк — напиши пару слов, и появится настроение.'; }
      fromEl.textContent = 'из заметки «' + (state.title || 'без названия') + '»';
      hintEl.textContent = count > 1 ? ('строка ' + (state.lineIndex + 1) + ' из ' + count) : 'из твоей заметки';
      lineBtn.disabled = count <= 1;
    }
    async function refresh() {
      var active = null;
      try { active = app.workspace.getActiveFile ? app.workspace.getActiveFile() : null; } catch (e) {}
      var path = typeof active === 'string' ? active : (active && active.path ? String(active.path) : '');
      if (!path) { state.title = ''; state.lines = []; state.path = ''; render(); return; }
      var raw = '';
      try { raw = await app.vault.read(path); } catch (e) { raw = ''; }
      var cache = {};
      try { cache = app.metadataCache && app.metadataCache.getFileCache ? app.metadataCache.getFileCache(path) || {} : {}; } catch (e) {}
      var fm = (cache && cache.frontmatter) || {};
      var fileName = String(path).split('/').pop() || '';
      var title = String(fm.title || fileName.replace(/\.md$/i, '') || '').trim() || 'Заметка';
      state.path = path; state.title = title; state.lines = extractLines(raw); state.lineIndex = state.lines.length ? state.mood % state.lines.length : 0;
      render();
    }
    moodBtn.addEventListener('click', function () {
      state.mood = (state.mood + 1) % MOODS.length;
      try { app.storage.set('vibe-mood', state.mood); } catch (e) {}
      if (state.lines.length) state.lineIndex = state.mood % state.lines.length;
      render();
    });
    lineBtn.addEventListener('click', function () {
      if (state.lines.length > 1) { state.lineIndex = (state.lineIndex + 1) % state.lines.length; render(); }
    });
    refresh();
  }
  module.exports = {
    onload: function () {
      app.workspace.registerView({ id: 'vibe', name: 'Сделай вайбово', icon: 'pen', render: function (container) { mount(container, app); } });
    }
  };
})();
