/* Lava Starter — минимальный шаблон расширения.
 * Только публичный app.* API, DOM только внутри переданного container.
 */
(function () {
  'use strict';

  var CSS = [
    '.lava-starter{width:100%;height:100%;min-height:0;box-sizing:border-box;overflow-y:auto;padding:10px 14px calc(104px + env(safe-area-inset-bottom,0px));color:var(--color-text,#d1d1d1);font-family:var(--font-sans,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);font-size:14px;line-height:1.45;background:transparent;}',
    '.lava-starter.is-home{padding-top:142px;padding-bottom:calc(140px + env(safe-area-inset-bottom,0px));}',
    '.lava-starter *{box-sizing:border-box;}',
    '.lava-starter h2{margin:0 0 6px;font-size:20px;line-height:1.2;}',
    '.lava-starter h3{margin:18px 2px 8px;color:var(--color-text-muted,#a3a3a3);font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;}',
    '.lava-starter p{margin:0;color:var(--color-text-muted,#a3a3a3);}',
    '.lava-starter__card{padding:16px;border:1px solid var(--color-border,#3a3a3a);border-radius:18px;background:var(--color-surface-raised,#2f2f2f);}',
    '.lava-starter__row{display:flex;align-items:center;gap:12px;margin-top:14px;flex-wrap:wrap;}',
    '.lava-starter__count{color:var(--color-text-muted,#a3a3a3);font-size:13px;}',
    '.lava-starter__btn{min-height:40px;padding:8px 16px;border:1px solid color-mix(in srgb,var(--color-accent,#7992a0) 60%,transparent);border-radius:12px;background:color-mix(in srgb,var(--color-accent,#7992a0) 22%,transparent);color:var(--color-text,#d1d1d1);font:inherit;font-size:14px;font-weight:600;cursor:pointer;}',
    '.lava-starter__btn:active{transform:scale(.98);}',
    '.lava-starter__note{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:48px;margin:0 0 6px;padding:8px 12px;border:1px solid color-mix(in srgb,var(--color-text) 9%,transparent);border-radius:14px;background:transparent;color:var(--color-text,#d1d1d1);font:inherit;text-align:left;cursor:pointer;}',
    '.lava-starter__note-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;}',
    '.lava-starter__arrow{flex:0 0 auto;color:var(--color-text-muted,#a3a3a3);}',
  ].join('\n');

  function mount(container, app) {
    var doc = container.ownerDocument;
    var root = doc.createElement('div');
    root.className = 'lava-starter';
    try {
      if (container.closest && container.closest('.lava-home-frame')) root.classList.add('is-home');
    } catch (e) {}
    root.innerHTML = '<style>' + CSS + '</style>'
      + '<p data-summary>Читаю хранилище…</p>'
      + '<div class="lava-starter__card">'
      + '<h2>Привет из расширения</h2>'
      + '<p>Это шаблон. Меняй экран, добавляй свои кнопки и храни настройки в <code>app.storage</code>. Заметки читай через <code>app.vault</code>, ничего не трогай вне своего контейнера.</p>'
      + '<div class="lava-starter__row"><button type="button" class="lava-starter__btn" data-click>Нажать</button><span class="lava-starter__count" data-count>Нажатий: 0</span></div>'
      + '</div>'
      + '<h3>Заметки в хранилище</h3>'
      + '<div data-notes></div>';
    container.appendChild(root);

    var q = function (sel) { return root.querySelector(sel); };
    var summaryEl = q('[data-summary]');
    var countEl = q('[data-count]');
    var notesEl = q('[data-notes]');
    var clicks = 0;
    try {
      var saved = Number(app.storage.get('clicks'));
      if (isFinite(saved) && saved >= 0) clicks = Math.floor(saved);
    } catch (e) {}
    function renderClicks() { countEl.textContent = 'Нажатий: ' + clicks; }
    q('[data-click]').addEventListener('click', function () {
      clicks += 1;
      renderClicks();
      try { app.storage.set('clicks', clicks); } catch (e) {}
    });
    renderClicks();

    function renderNotes(files) {
      notesEl.textContent = '';
      var notes = (files || []).filter(function (file) { return file && /\.md$/i.test(file.path); });
      summaryEl.textContent = 'В хранилище ' + notes.length + ' заметок';
      if (!notes.length) {
        var empty = doc.createElement('p');
        empty.textContent = 'Пока пусто. Создай заметку в Lava — она появится здесь.';
        notesEl.appendChild(empty);
        return;
      }
      notes.slice(0, 20).forEach(function (file) {
        var title = file.path.replace(/^.*\//, '').replace(/\.md$/i, '');
        var button = doc.createElement('button');
        button.type = 'button';
        button.className = 'lava-starter__note';
        var label = doc.createElement('span');
        label.className = 'lava-starter__note-title';
        label.textContent = title;
        var arrow = doc.createElement('span');
        arrow.className = 'lava-starter__arrow';
        arrow.textContent = '›';
        button.appendChild(label);
        button.appendChild(arrow);
        button.addEventListener('click', function () {
          try {
            var result = app.vault.open(file.path);
            if (result && typeof result.catch === 'function') result.catch(function () {});
          } catch (e) {}
        });
        notesEl.appendChild(button);
      });
    }

    Promise.resolve()
      .then(function () { return app.vault.list(); })
      .then(renderNotes)
      .catch(function () {
        summaryEl.textContent = 'Не удалось прочитать список заметок';
      });
  }

  module.exports = {
    onload: function () {
      app.workspace.registerView({
        id: 'starter',
        name: 'Мой экран',
        icon: 'book',
        render: function (container) { mount(container, app); },
      });
    },
  };
})();
