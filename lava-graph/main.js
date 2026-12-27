/* Lava Graph — живой граф заметок и плагинов. Сила связей, цвет, свет и жесты — здесь, не в ядре. */
(function () {
  var CSS = [
    ':host{position:relative;display:flex;flex-direction:column;height:100%;min-height:240px;background:transparent!important;}',
    '.lv-theme{position:absolute;left:12px;bottom:12px;z-index:3;display:inline-flex;align-items:center;gap:7px;border:0;border-radius:999px;padding:7px 11px;background:rgba(11,22,30,0.62);color:rgba(222,246,255,0.82);font:500 10.5px var(--font-sans,system-ui,sans-serif);cursor:pointer;backdrop-filter:blur(8px);}',
    '.lv-theme i{width:8px;height:8px;border-radius:50%;background:currentColor;box-shadow:0 0 8px currentColor;}',
    ':host(.is-home) .lv-theme{bottom:calc(104px + env(safe-area-inset-bottom,0px));}',
    '.lv-root{flex:1;min-height:0;display:flex;flex-direction:column;font-family:var(--font-sans,system-ui,sans-serif);color:var(--color-text);}',
    '.lv-stage{position:relative;flex:1;min-height:0;overflow:hidden;background:transparent;}',
    '.lv-canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab;}',
    '.lv-empty{position:absolute;inset:0;display:grid;place-items:center;padding:24px;color:var(--color-text-muted);font-size:14px;text-align:center;pointer-events:none;}',
    '.lv-gallery{position:absolute;inset:0;z-index:10;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(5,10,16,0.62);backdrop-filter:blur(10px);overflow:auto;}',
    '.lv-gallery.is-open{display:flex;}',
    '.lv-gallery-panel{width:min(100%,342px);max-height:100%;overflow:auto;border-radius:22px;padding:16px 14px 14px;background:rgba(17,25,32,0.97);border:1px solid rgba(152,225,255,0.18);box-shadow:0 20px 60px rgba(0,0,0,0.5);color:var(--color-text);font-family:var(--font-sans,system-ui,sans-serif);}',
    '.lv-gallery-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;}',
    '.lv-gallery h3{margin:0;font-size:16px;font-weight:650;letter-spacing:-0.01em;}',
    '.lv-gallery-sub{margin:4px 0 13px;font-size:11px;line-height:1.4;color:var(--color-text-muted);}',
    '.lv-gallery-close{width:32px;height:32px;border:0;border-radius:50%;background:rgba(255,255,255,0.08);color:var(--color-text);font-size:18px;line-height:1;cursor:pointer;flex:0 0 auto;}',
    '.lv-gallery-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;}',
    '.lv-theme-card{position:relative;display:flex;flex-direction:column;gap:5px;padding:8px 8px 9px;border:1px solid rgba(255,255,255,0.10);border-radius:14px;background:rgba(255,255,255,0.035);color:var(--color-text);text-align:left;cursor:pointer;}',
    '.lv-theme-card canvas{width:100%;height:64px;display:block;border-radius:9px;background:rgba(7,13,19,0.6);}',
    '.lv-theme-card b{font-size:12px;font-weight:600;line-height:1.2;}',
    '.lv-theme-card small{font-size:9.5px;line-height:1.25;color:var(--color-text-muted);}',
    '.lv-theme-card.is-active{border-color:rgba(255,218,150,0.7);box-shadow:0 0 0 1px rgba(255,218,150,0.2) inset;}',
    '.lv-theme-card.is-active:after{content:"✓";position:absolute;top:10px;right:10px;width:18px;height:18px;display:grid;place-items:center;border-radius:50%;background:rgba(255,218,150,0.92);color:#18212a;font-size:11px;font-weight:700;}',
  ].join('\n');
  var HUBS = [
    { id: 'plugin:video', title: 'Видео', anchor: { x: -0.68, y: -0.10 } },
    { id: 'plugin:graph', title: 'Граф', anchor: { x: 0.68, y: -0.28 } },
    { id: 'plugin:shift', title: 'График смен', anchor: { x: -0.50, y: 0.62 } },
    { id: 'plugin:reader', title: 'Читалка', anchor: { x: 0.62, y: 0.48 } },
  ];
  var PALETTE = [[101, 231, 255], [103, 255, 207], [147, 184, 255], [255, 183, 213], [201, 170, 255], [128, 240, 224]];
  var GOLD = [255, 214, 142], BLUE = [117, 231, 255];
  // Темы графа. «Созвездие» — сохранённая структура 1.5.0 по умолчанию.
  var THEMES = [
    { id: 'constellation', name: 'Созвездие', palette: PALETTE, gold: GOLD, blue: BLUE, edge: [104, 229, 255], stars: [159, 237, 255], ribbons: false },
    { id: 'aurora', name: 'Аврора', palette: [[95, 255, 201], [112, 255, 160], [98, 224, 255], [150, 168, 255], [118, 244, 228], [198, 255, 189]], gold: [255, 226, 155], blue: [140, 255, 235], edge: [118, 244, 211], stars: [175, 255, 229], ribbons: true },
    { id: 'ember', name: 'Закат', palette: [[255, 180, 128], [255, 136, 172], [255, 206, 132], [255, 148, 112], [222, 140, 255], [255, 180, 210]], gold: [255, 224, 160], blue: [168, 222, 255], edge: [255, 180, 128], stars: [255, 205, 172], ribbons: true },
    { id: 'ice', name: 'Лёд', palette: [[186, 230, 255], [145, 213, 255], [122, 190, 255], [224, 238, 255], [166, 210, 255], [105, 220, 235]], gold: [255, 226, 165], blue: [170, 236, 255], edge: [166, 224, 255], stars: [214, 244, 255], ribbons: true },
    { id: 'sphere', name: 'Сфера', palette: [[125, 229, 255], [96, 216, 255], [169, 197, 255], [139, 245, 231], [213, 236, 255], [101, 241, 210]], gold: [255, 226, 155], blue: [150, 236, 255], edge: [125, 225, 255], stars: [180, 242, 255], ribbons: false, layout: 'sphere' },
  ];
  function themeById(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i]; return THEMES[0]; }
  var THEME_NOTES = { constellation: 'синяя классика — сохранённая структура', aurora: 'изумрудное сияние и ленты', ember: 'тёплый закат и янтарь', ice: 'холодный кристалл и лёд', sphere: 'прозрачная сфера — объёмный граф' };
  var THEME_APPLIERS = [];
  function setThemeEverywhere(id) { for (var i = THEME_APPLIERS.length - 1; i >= 0; i--) { try { THEME_APPLIERS[i](id); } catch (e) { THEME_APPLIERS.splice(i, 1); } } }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function rgb(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a + ')'; }

  async function buildData(app) {
    var files = await app.vault.list(), notes = [];
    for (var i = 0; i < files.length; i++) {
      var f = files[i]; if (!/\.md$/i.test(f.path)) continue;
      var c = app.metadataCache.getFileCache(f.path) || {};
      var tags = (c.tags || []).map(String);
      var folder = f.path.indexOf('/') >= 0 ? f.path.split('/').slice(0, -1).join('/') : '';
      notes.push({ path: f.path, title: (c.frontmatter && c.frontmatter.title) || f.name.replace(/\.md$/i, ''), links: c.links || [], tags: tags, folder: folder, group: tags[0] || folder || 'заметки' });
    }
    function norm(p) { return String(p).replace(/\\/g, '/').replace(/\.md$/i, '').toLowerCase(); }
    var nodes = [], map = new Map();
    notes.forEach(function (n) {
      var id = norm(n.path), palette = PALETTE[Math.floor(hash(n.group) * PALETTE.length) % PALETTE.length];
      var node = { id: id, path: n.path, title: n.title, kind: 'note', tags: n.tags, folder: n.folder, group: n.group, color: palette, degree: 0, bx: 0, by: 0, px: 0, py: 0, sr: 3, phase: hash(id) * 6.283 };
      map.set(id, node); nodes.push(node);
    });
    var edges = [], seen = new Set();
    function addEdge(a, b, kind) {
      if (!a || !b || a === b) return false;
      var key = a.id < b.id ? a.id + '\u0001' + b.id : b.id + '\u0001' + a.id; if (seen.has(key)) return false;
      seen.add(key); edges.push({ source: a, target: b, kind: kind, qx: 0, qy: 0 }); return true;
    }
    notes.forEach(function (n) {
      var from = map.get(norm(n.path));
      for (var l = 0; l < n.links.length; l++) {
        var hit = app.metadataCache.getFirstLinkpathDest(n.links[l].target || '', n.path);
        if (!hit) continue;
        var to = map.get(norm(hit.path)); if (to) addEdge(from, to, 'note');
      }
    });
    edges.forEach(function (e) { e.source.degree++; e.target.degree++; });
    var top = nodes.slice().sort(function (a, b) { return b.degree - a.degree || a.title.localeCompare(b.title); });
    var viewList = app.workspace && typeof app.workspace.listPluginViews === 'function' ? app.workspace.listPluginViews() : [];
    if (!viewList.length) viewList = HUBS.map(function (h) { return { id: h.id, title: h.title, pluginName: h.title, viewName: h.title }; });
    viewList.forEach(function (view, hi) {
      var hid = 'view:' + view.id;
      var hn = { id: hid, viewId: view.id, pluginName: view.pluginName, viewName: view.viewName, path: null, title: view.title, kind: 'plugin', color: GOLD, degree: 0, anchor: { x: 0, y: 0 }, bx: 0, by: 0, px: 0, py: 0, sr: 5, phase: hash(hid) * 6.283 };
      nodes.push(hn); map.set(hn.id, hn);
      if (top.length) {
        var count = Math.min(top.length, 3);
        for (var p = 0; p < count; p++) {
          var target = top[(hi * 2 + p * 3) % top.length];
          if (addEdge(hn, target, 'hub')) { hn.degree++; target.degree++; }
        }
      }
    });
    return { nodes: nodes, edges: edges };
  }

  function mount(container, app) {
    var doc = container.ownerDocument, win = doc.defaultView;
    var host = doc.createElement('div'); host.className = 'lava-graph'; container.appendChild(host);
    var root = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var style = doc.createElement('style'); style.textContent = CSS; root.appendChild(style);
    var stage = doc.createElement('div'); stage.className = 'lv-stage';
    var canvas = doc.createElement('canvas'); canvas.className = 'lv-canvas'; canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Живой граф заметок и плагинов');
    var empty = doc.createElement('div'); empty.className = 'lv-empty'; empty.textContent = 'Пока нет заметок для графа.';
    stage.appendChild(canvas); stage.appendChild(empty); root.appendChild(stage);
    var ctx = canvas.getContext('2d');
    var S = { nodes: [], edges: [], t: { x: 0, y: 0, k: 1 }, pointers: new Map(), pinch: null, pressed: false, moved: false, down: { x: 0, y: 0 }, drag: { x: 0, y: 0 }, hover: null, selected: null, time: 0, raf: 0, alive: true, notice: '', noticeUntil: 0, needLayout: true, lw: 0, lh: 0, usage: (app.storage && app.storage.get('graph-usage')) || {}, themeId: (app.storage && app.storage.get('graph-theme')) || 'constellation' };

    function applyTheme() {
      var th = themeById(S.themeId);
      S.nodes.forEach(function (n) { n.color = n.kind === 'plugin' ? th.gold : th.palette[Math.floor(hash(n.group || 'заметки') * th.palette.length) % th.palette.length]; });
    }
    function selectTheme(id) { S.themeId = themeById(id).id; try { app.storage.set('graph-theme', S.themeId); } catch (e) {} applyTheme(); S.needLayout = true; }
    THEME_APPLIERS.push(selectTheme);
    applyTheme();
    var STARS = [];
    for (var si = 0; si < 52; si++) STARS.push({ x: (hash('star-x' + si) * 2 - 1) * 1.08, y: (hash('star-y' + si) * 2 - 1) * 1.02, size: 0.55 + hash('star-s' + si) * 1.35, phase: hash('star-p' + si) * 6.283, speed: 0.00045 + hash('star-v' + si) * 0.001 });

    function resize() {
      var ratio = win.devicePixelRatio || 1, rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * ratio)); canvas.height = Math.max(1, Math.floor(rect.height * ratio));
      S.needLayout = true;
    }

    // Силовой уклад: реальные связи стягивают заметки в кластеры, плагины стоят на своих якорях.
    function computeLayout() {
      var nodes = S.nodes, edges = S.edges, n = nodes.length; if (!n) return;
      // Тема «Сфера»: объёмный граф — заметки на сфере, плагины на орбите вокруг.
      if (themeById(S.themeId).layout === 'sphere') {
        var noteNodes = nodes.filter(function (node) { return node.kind === 'note'; }), hubNodes = nodes.filter(function (node) { return node.kind === 'plugin'; });
        noteNodes.forEach(function (nd, idx) {
          var y = 1 - ((idx + 0.5) / Math.max(1, noteNodes.length)) * 1.9, ring = Math.sqrt(Math.max(0.03, 1 - y * y));
          var theta = idx * 2.399963 + hash(nd.id) * 1.2, rr = 0.66 + hash(nd.id + 'r') * 0.30;
          nd.sx = Math.cos(theta) * ring * rr; nd.sy = y * 0.92 * rr; nd.sz = Math.sin(theta) * ring * rr;
        });
        hubNodes.forEach(function (nd, idx) { var a = idx * 1.5708 + 0.5; nd.sx = Math.cos(a) * 0.94; nd.sy = idx % 2 ? 0.14 : -0.12; nd.sz = Math.sin(a) * 0.94; });
        S.needLayout = false; return;
      }
      var ideal = Math.sqrt(3.24 / Math.max(1, n)), i, j, p;
      // В центре — то, чем Андрей пользуется чаще: счётчик тапов хранится в storage расширения.
      var anchors = [{ x: 0.02, y: -0.04 }, { x: -0.62, y: -0.46 }, { x: 0.62, y: -0.44 }, { x: -0.60, y: 0.46 }, { x: 0.0, y: 0.52 }, { x: -0.70, y: 0.04 }, { x: 0.66, y: 0.10 }];
      nodes.filter(function (node) { return node.kind === 'plugin'; }).sort(function (a, b) { return (S.usage[b.id] || 0) - (S.usage[a.id] || 0); }).forEach(function (node, idx) { node.anchor = anchors[idx % anchors.length]; });
      for (i = 0; i < n; i++) {
        var nd = nodes[i];
        if (nd.kind === 'plugin') { nd.x = nd.anchor.x; nd.y = nd.anchor.y; }
        else { var ang = i * 2.399963 + hash(nd.id) * .5, rad = 0.08 + 0.50 * Math.sqrt((i + 1) / n); nd.x = Math.cos(ang) * rad + (hash(nd.id + 'x') - .5) * .08; nd.y = Math.sin(ang) * rad + (hash(nd.id + 'y') - .5) * .08; }
      }
      for (var it = 0; it < 380; it++) {
        for (i = 0; i < n; i++) { nodes[i].fx = 0; nodes[i].fy = 0; }
        for (i = 0; i < n; i++) {
          var a = nodes[i];
          for (j = i + 1; j < n; j++) {
            var b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
            if (d2 < 0.0003) { dx = (hash(a.id + b.id) - .5) * .03; dy = (hash(b.id + a.id) - .5) * .03; d2 = Math.max(.0001, dx * dx + dy * dy); }
            var d = Math.sqrt(d2), f = (ideal * ideal / d) * 0.085;
            a.fx += dx / d * f; a.fy += dy / d * f; b.fx -= dx / d * f; b.fy -= dy / d * f;
          }
        }
        for (i = 0; i < edges.length; i++) {
          var e = edges[i], A = e.source, B = e.target, ex = B.x - A.x, ey = B.y - A.y, ed = Math.sqrt(ex * ex + ey * ey) || .001;
          var len = ideal * (e.kind === 'hub' ? 1.2 : 1.0), pull = (ed - len) * (e.kind === 'hub' ? 0.022 : 0.06), px = ex / ed * pull, py = ey / ed * pull;
          A.fx += px; A.fy += py; B.fx -= px; B.fy -= py;
        }
        for (i = 0; i < n; i++) {
          var q = nodes[i];
          if (q.kind === 'plugin') { q.fx += (q.anchor.x - q.x) * 0.20; q.fy += (q.anchor.y - q.y) * 0.20; }
          else { var used = S.usage[q.id] || 0, pullCenter = 0.012 * (1 + Math.min(5, used) * 1.8); q.fx -= q.x * pullCenter; q.fy -= q.y * pullCenter; }
        }
        for (i = 0; i < n; i++) {
          a = nodes[i];
          for (j = i + 1; j < n; j++) {
            b = nodes[j]; var cx = a.x - b.x, cy = a.y - b.y, cd = Math.sqrt(cx * cx + cy * cy), mind = a.kind === 'plugin' || b.kind === 'plugin' ? 0.17 : 0.135;
            if (cd < mind && cd > 0) { var push = (mind - cd) * 0.55; a.fx += cx / cd * push; a.fy += cy / cd * push; b.fx -= cx / cd * push; b.fy -= cy / cd * push; }
          }
        }
        for (i = 0; i < n; i++) { a = nodes[i]; if (a.kind === 'plugin') { a.x = a.anchor.x; a.y = a.anchor.y; } else { a.x = clamp(a.x + clamp(a.fx, -.08, .08) * .65, -.9, .9); a.y = clamp(a.y + clamp(a.fy, -.08, .08) * .65, -.9, .9); } }
      }
      for (i = 0; i < n; i++) { p = nodes[i]; p.bx = p.x; p.by = p.y; }
      S.needLayout = false;
    }

    function updatePositions(time, w, h) {
      var T = S.t, home = !!(host.closest && host.closest('.lava-home-frame'));
      var top = home ? 142 : 16, bottom = home ? 140 : 16, usable = Math.max(120, h - top - bottom);
      var cy = top + usable / 2 + T.y, sy = usable / 1.8, sx = w * 0.44;
      if (themeById(S.themeId).layout === 'sphere') {
        var rot = time * 0.00016, tilt = -0.32, tc = Math.cos(tilt), ts = Math.sin(tilt);
        S.nodes.forEach(function (n) {
          var x = n.sx || 0, y = n.sy || 0, z = n.sz || 0, c = Math.cos(rot), s = Math.sin(rot);
          var X = x * c - z * s, Z = x * s + z * c, Y = y * tc - Z * ts, Z2 = y * ts + Z * tc, persp = 1 + Z2 * 0.09;
          n.px = w / 2 + T.x + X * persp * sx * T.k; n.py = cy + Y * persp * sy * T.k;
          var base = n.kind === 'plugin' ? 5.4 : 2.8 + Math.min(5.2, Math.sqrt(n.degree) * 1.9);
          n.sr = Math.max(1.0, base * T.k * (0.68 + 0.34 * (Z2 + 1) / 2)); n.pz = Z2;
        });
        return;
      }
      S.nodes.forEach(function (n) {
        var x = n.bx + Math.sin(time * 0.00032 + n.phase) * 0.0075, y = n.by + Math.cos(time * 0.00028 + n.phase * 1.3) * 0.007;
        n.px = w / 2 + T.x + x * sx * T.k;
        n.py = cy + y * sy * T.k;
        var base = n.kind === 'plugin' ? 5.4 : 2.8 + Math.min(5.2, Math.sqrt(n.degree) * 1.9);
        n.sr = Math.max(1.1, base * T.k * (0.93 + 0.07 * Math.sin(time * 0.0017 + n.phase)));
      });
    }

    function connected(a, b) { return S.edges.some(function (e) { return e.source === a && e.target === b || e.source === b && e.target === a; }); }

    function draw(time) {
      if (!ctx) return;
      var ratio = win.devicePixelRatio || 1, w = canvas.width / ratio, h = canvas.height / ratio, T = S.t;
      if (!S.nodes.length) { ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, w, h); return; }
      if (S.needLayout || Math.abs(w - S.lw) > 1 || Math.abs(h - S.lh) > 1) { S.lw = w; S.lh = h; computeLayout(); }
      S.time = time; updatePositions(time, w, h);
      // Чем больше граф, тем выше heat — ярче узлы, толще лучи, больше искр и света.
      var heat = clamp((S.nodes.length + S.edges.length * 1.6 - 6) / 46, 0, 1); S.heat = heat;
      var lift = 0.50 + 0.50 * heat, bloom = 0.72 + 0.72 * heat, theme = themeById(S.themeId);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, w, h); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter';

      // Аврора-ленты для цветных тем (Созвездие остаётся как сохранено, без лент).
      if (theme.ribbons && heat > 0.1) {
        ctx.lineCap = 'round';
        for (var ri = 0; ri < 3; ri++) {
          var rc = theme.palette[(ri * 2) % theme.palette.length], ry = h * (0.28 + 0.21 * ri), ra = h * (0.045 + 0.025 * ri), rp = time * 0.00011 + ri * 1.7;
          ctx.strokeStyle = rgb(rc, 0.035 + 0.055 * heat); ctx.lineWidth = (46 + 16 * ri) * Math.min(1.2, Math.max(0.7, T.k));
          ctx.beginPath();
          for (var rx = -30; rx <= w + 30; rx += 22) { var ryy = ry + Math.sin(rx / w * Math.PI * 2 + rp) * ra + Math.sin(rx / w * Math.PI * 5 + rp * 1.9) * ra * 0.32; if (rx === -30) ctx.moveTo(rx, ryy); else ctx.lineTo(rx, ryy); }
          ctx.stroke();
        }
        ctx.lineCap = 'butt';
      }

      // Мерцающая звёздная пыль по всей площади (не граница и не рамка).
      for (var si = 0; si < STARS.length; si++) {
        if (si > 16 + 36 * heat) break;
        var st = STARS[si], tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(time * st.speed + st.phase));
        ctx.fillStyle = rgb(theme.stars, (0.10 + 0.46 * heat) * tw);
        ctx.beginPath(); ctx.arc(w / 2 + T.x + st.x * w * 0.50 * T.k, h / 2 + T.y + st.y * h * 0.50 * T.k, Math.max(0.4, st.size * (0.65 + 0.45 * heat) * T.k), 0, Math.PI * 2); ctx.fill();
      }

      // Связи: настоящее внутреннее ссылки заметок + золотые лучи от плагинов.
      S.edges.forEach(function (e, ei) {
        var a = e.source, b = e.target, dx = b.px - a.px, dy = b.py - a.py, dist = Math.sqrt(dx * dx + dy * dy) || 1;
        var bend = (e.kind === 'hub' ? 0.07 : 0.13) * (ei % 2 ? 1 : -1) * Math.min(dist, 180);
        e.qx = (a.px + b.px) / 2 - dy / dist * bend; e.qy = (a.py + b.py) / 2 + dx / dist * bend;
        var hi = S.hover && (S.hover === a || S.hover === b) || S.selected && (S.selected === a || S.selected === b);
        var dim = S.hover && !hi || S.selected && !hi;
        var cc = e.kind === 'hub' ? theme.gold : theme.edge;
        var alpha = Math.min(1, (e.kind === 'hub' ? 0.20 : 0.27 + Math.min(0.18, e.source.degree * 0.02)) * (0.50 + 0.75 * heat) * (hi ? 2.1 : dim ? 0.25 : 1));
        var width = (e.kind === 'hub' ? 0.8 : 1.0 + Math.min(0.9, e.source.degree * 0.05)) * (0.65 + 0.55 * heat) * (hi ? 1.45 : 1);
        ctx.strokeStyle = rgb(cc, alpha * 0.16); ctx.lineWidth = width * 6; ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.quadraticCurveTo(e.qx, e.qy, b.px, b.py); ctx.stroke();
        ctx.strokeStyle = rgb(cc, alpha); ctx.lineWidth = width; ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.quadraticCurveTo(e.qx, e.qy, b.px, b.py); ctx.stroke();
      });

      // Голубые искры бегут по связям от узла к узлу; с ростом графа их ярче и больше.
      S.edges.forEach(function (e, ei) {
        if (heat < 0.12) return;
        for (var q = 0; q < 2; q++) {
          var t = (time * (0.00010 + 0.00011 * heat) * (ei % 2 ? -1 : 1) + ei * 0.29 + q * 0.5) % 1; if (t < 0) t += 1;
          var a = e.source, b = e.target, u = 1 - t;
          var fx = u * u * a.px + 2 * u * t * e.qx + t * t * b.px, fy = u * u * a.py + 2 * u * t * e.qy + t * t * b.py;
          var rr = (1.4 + 2.7 * heat) * T.k;
          var gg = ctx.createRadialGradient(fx, fy, 0, fx, fy, rr * 3.2);
          gg.addColorStop(0, rgb([255, 255, 255], (0.5 + 0.45 * heat))); gg.addColorStop(0.28, rgb(theme.blue, (0.25 + 0.35 * heat))); gg.addColorStop(1, rgb(theme.blue, 0));
          ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(fx, fy, rr * 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = rgb([242, 255, 255], 0.75 + 0.25 * heat); ctx.beginPath(); ctx.arc(fx, fy, Math.max(0.9, rr * 0.42), 0, Math.PI * 2); ctx.fill();
        }
      });

      // Узлы: размер — от числа связей, цвет — от папки/тега, плагины — золотые.
      var sorted = S.nodes.slice().sort(function (a, b) { return a.degree - b.degree; });
      sorted.forEach(function (n) {
        var hi = n === S.hover || n === S.selected, hub = n.kind === 'plugin';
        var dim = (S.hover || S.selected) && !hi && !connected(n, S.hover || S.selected);
        var c = hub ? theme.gold : n.color, r = n.sr;
        ctx.globalAlpha = (hi ? 1 : dim ? 0.22 : 0.90) * (0.72 + 0.28 * heat);
        var gr = r * (hub ? 7.5 : 5.4) * bloom;
        var glow = ctx.createRadialGradient(n.px, n.py, 0, n.px, n.py, gr);
        glow.addColorStop(0, rgb([255, 255, 255], 0.94)); glow.addColorStop(0.18, rgb(c, 0.66)); glow.addColorStop(0.48, rgb(c, 0.22)); glow.addColorStop(1, rgb(c, 0));
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(n.px, n.py, gr, 0, Math.PI * 2); ctx.fill();
        var core = [c[0] * 0.45 + 255 * 0.55, c[1] * 0.45 + 255 * 0.55, c[2] * 0.45 + 255 * 0.55];
        ctx.fillStyle = rgb(core, 1); ctx.beginPath(); ctx.arc(n.px, n.py, r * (hub ? 0.88 : 0.70), 0, Math.PI * 2); ctx.fill();
        if (hub || n.degree >= 2) { ctx.strokeStyle = rgb(c, 0.45 + 0.35 * heat); ctx.lineWidth = 1.0 + 0.3 * heat; ctx.beginPath(); ctx.arc(n.px, n.py, r + (hub ? 4 : 2.5), 0, Math.PI * 2); ctx.stroke(); }
        if (hi) { ctx.strokeStyle = rgb([255, 255, 255], 0.9); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(n.px, n.py, r + 7, 0, Math.PI * 2); ctx.stroke(); }
        // Голубые спутники-точки кружат вокруг каждого узла.
        var count = hub ? 3 : 2;
        for (var s = 0; s < count; s++) {
          var a = time * (0.00055 + 0.00018 * s) * (s % 2 ? -1 : 1) + n.phase + s * 2.094;
          var orb = r + (hub ? 10 : 6.5) * T.k + s * 2.6 * T.k;
          var sx = n.px + Math.cos(a) * orb, sy = n.py + Math.sin(a) * orb * 0.72;
          var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 5.5 + 3 * heat);
          sg.addColorStop(0, rgb([255, 255, 255], 0.65 + 0.3 * heat)); sg.addColorStop(0.35, rgb(theme.blue, 0.35 + 0.3 * heat)); sg.addColorStop(1, rgb(theme.blue, 0));
          ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sx, sy, 5.5 + 3 * heat, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = rgb([234, 255, 255], 0.6 + 0.35 * heat); ctx.beginPath(); ctx.arc(sx, sy, 0.9 + 0.7 * heat, 0, Math.PI * 2); ctx.fill();
        }
      });

      // Подписи: плагины всегда, заметки — по приоритету и без наложений (приближение/тык раскрывает остальные).
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      drawLabels(w, h, time, heat);

      if (S.notice && time < S.noticeUntil) {
        var lines = [], words = S.notice.split(' '), line = '';
        ctx.font = '10.5px system-ui, -apple-system, "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        for (var wi = 0; wi < words.length; wi++) { var test = line ? line + ' ' + words[wi] : words[wi]; if (ctx.measureText(test).width > w - 36 && line) { lines.push(line); line = words[wi]; } else line = test; }
        if (line) lines.push(line);
        ctx.fillStyle = rgb([195, 246, 255], 0.9); ctx.shadowColor = 'rgba(5,24,35,0.95)'; ctx.shadowBlur = 6;
        var startY = h - 14 - lines.length * 14;
        for (var li = 0; li < lines.length; li++) ctx.fillText(lines[li], w / 2, startY + li * 14);
        ctx.shadowBlur = 0;
      }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }

    function drawLabels(w, h, time, heat) {
      var T = S.t, placed = [], theme = themeById(S.themeId);
      var order = S.nodes.slice().sort(function (a, b) {
        var pa = (a === S.hover || a === S.selected ? 1000 : 0) + (a.kind === 'plugin' ? 300 : 0) + a.degree * 18 + (a.kind === 'note' ? 5 : 0);
        var pb = (b === S.hover || b === S.selected ? 1000 : 0) + (b.kind === 'plugin' ? 300 : 0) + b.degree * 18 + (b.kind === 'note' ? 5 : 0);
        return pb - pa;
      });
      function overlaps(r) {
        for (var i = 0; i < placed.length; i++) { var p = placed[i]; if (r.x < p.x + p.w + 2 && r.x + r.w + 2 > p.x && r.y < p.y + p.h + 1 && r.y + r.h + 1 > p.y) return true; }
        return false;
      }
      order.forEach(function (n) {
        var hi = n === S.hover || n === S.selected, hub = n.kind === 'plugin';
        if (!hi && !hub && n.degree === 0 && heat < 0.35 && T.k < 1.2) return;
        var fs = hub ? 11.5 : 10.2, weight = hub ? '600 ' : '500 ';
        ctx.font = weight + fs + 'px system-ui, -apple-system, "Segoe UI", sans-serif';
        var tw = ctx.measureText(n.title).width, pad = 2, r = n.sr;
        var candidates = [
          { x: n.px - tw / 2, y: n.py + r + 5 },
          { x: n.px - tw / 2, y: n.py - r - fs - 5 },
          { x: n.px + r + 7, y: n.py - fs / 2 - 1 },
          { x: n.px - r - 7 - tw, y: n.py - fs / 2 - 1 },
        ];
        var chosen = null;
        for (var i = 0; i < candidates.length; i++) {
          var c = candidates[i], rect = { x: c.x - pad, y: c.y - pad, w: tw + pad * 2, h: fs + pad * 2 };
          if (rect.x < 3 || rect.y < 2 || rect.x + rect.w > w - 3 || rect.y + rect.h > h - 3) continue;
          if (rect.x + rect.w > w - 80 && rect.y + rect.h > h - 88) continue; // не под FAB
          if (!overlaps(rect)) { chosen = { text: c, rect: rect }; break; }
        }
        if (!chosen) return;
        placed.push(chosen.rect);
        var alpha = hub ? (hi ? 1 : 0.72 + 0.25 * heat) : (hi ? 0.98 : 0.50 + 0.38 * heat);
        ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(7,17,24,' + (hub ? 0.85 : 0.72) + ')'; ctx.lineWidth = 3;
        ctx.strokeText(n.title, chosen.text.x, chosen.text.y);
        ctx.fillStyle = hub ? rgb(theme.gold, alpha) : rgb([222, 247, 255], alpha);
        ctx.fillText(n.title, chosen.text.x, chosen.text.y);
      });
    }

    function pickAt(clientX, clientY) {
      var r = canvas.getBoundingClientRect(), x = clientX - r.left, y = clientY - r.top, best = null, bd = Infinity;
      S.nodes.forEach(function (n) { var d = Math.hypot(n.px - x, n.py - y), hit = Math.max(n.sr + 12, 26); if (d < hit && d < bd) { best = n; bd = d; } });
      return best;
    }
    function recordUse(n) {
      S.usage[n.id] = (S.usage[n.id] || 0) + 1;
      try { app.storage.set('graph-usage', S.usage); } catch (e) {}
      S.needLayout = true;
    }
    function toggleNode(n) {
      if (!n) { S.selected = null; return; }
      if (n.kind === 'plugin') {
        S.selected = n; recordUse(n);
        var isGraph = n.title === 'Граф' || n.viewName === 'Граф' || n.pluginName === 'Граф';
        if (isGraph && app.workspace && typeof app.workspace.requestArea === 'function') {
          S.notice = 'Граф просит ядро развернуть экран…'; S.noticeUntil = S.time + 8000;
          app.workspace.requestArea('workspace', 'Граф — живой граф, нужен простор').then(function (res) {
            try { app.console.log('requestArea workspace →', res); } catch (e) {}
            if (!res.granted) { S.notice = 'Ядро отказало: ' + res.reason; S.noticeUntil = S.time + 12000; }
            else { S.notice = 'Ядро разрешило: ' + res.reason; S.noticeUntil = S.time + 4000; }
          }).catch(function (err) { S.notice = 'Ядро ответило ошибкой: ' + (err && err.message ? err.message : String(err)); S.noticeUntil = S.time + 12000; });
        } else if (n.viewId && app.workspace && typeof app.workspace.openPluginView === 'function') {
          app.workspace.openPluginView(n.viewId).then(function (ok) { if (!ok) { S.notice = 'Ядро не смогло открыть экран: ' + n.title; S.noticeUntil = S.time + 5000; } }).catch(function () {});
        }
        return;
      }
      if (n.path && app.vault) { recordUse(n); app.vault.open(n.path); }
    }
    canvas.addEventListener('pointerdown', function (ev) {
      canvas.setPointerCapture(ev.pointerId); S.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (S.pointers.size >= 2) {
        if (S.pinch) return;
        var pts = Array.from(S.pointers.values()).slice(0, 2), rect = canvas.getBoundingClientRect();
        var dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), mx = (pts[0].x + pts[1].x) / 2 - rect.left, my = (pts[0].y + pts[1].y) / 2 - rect.top;
        S.pinch = dist > 0 ? { dist: dist, k: S.t.k, wx: (mx - rect.width / 2 - S.t.x) / S.t.k, wy: (my - rect.height / 2 - S.t.y) / S.t.k } : null;
        S.pressed = true; S.moved = true; S.hover = null; return;
      }
      S.pressed = true; S.moved = false; S.down = { x: ev.clientX, y: ev.clientY }; S.drag = { x: ev.clientX, y: ev.clientY }; S.selected = null;
    });
    canvas.addEventListener('pointermove', function (ev) {
      if (S.pointers.has(ev.pointerId)) S.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (S.pointers.size >= 2 && S.pinch) {
        var pts = Array.from(S.pointers.values()).slice(0, 2), p = S.pinch, rect = canvas.getBoundingClientRect();
        var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), mx = (pts[0].x + pts[1].x) / 2 - rect.left, my = (pts[0].y + pts[1].y) / 2 - rect.top;
        var k = clamp(p.k * (d / p.dist), 0.35, 4.5);
        S.t.k = k; S.t.x = mx - rect.width / 2 - p.wx * k; S.t.y = my - rect.height / 2 - p.wy * k; return;
      }
      if (S.pressed) {
        // Короткое касание с микро-дрожанием пальца — всё ещё тап, а не панорама.
        if (!S.moved && Math.hypot(ev.clientX - S.down.x, ev.clientY - S.down.y) > 14) S.moved = true;
        if (S.moved) { S.t.x += ev.clientX - S.drag.x; S.t.y += ev.clientY - S.drag.y; S.drag.x = ev.clientX; S.drag.y = ev.clientY; if (S.hover) S.hover = null; }
      } else if (ev.pointerType === 'mouse') { S.hover = pickAt(ev.clientX, ev.clientY); }
    });
    function up(ev) {
      S.pointers.delete(ev.pointerId);
      if (S.pinch) { S.pinch = null; S.pointers.clear(); S.pressed = false; S.moved = true; return; }
      var wasTap = S.pressed && !S.moved && Math.hypot(ev.clientX - S.down.x, ev.clientY - S.down.y) <= 16; S.pressed = false;
      if (wasTap) toggleNode(pickAt(ev.clientX, ev.clientY));
    }
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse' && !S.pressed) S.hover = null; up(ev); });
    canvas.addEventListener('dblclick', function (ev) { toggleNode(pickAt(ev.clientX, ev.clientY)); });
    canvas.addEventListener('wheel', function (ev) {
      ev.preventDefault(); var rect = canvas.getBoundingClientRect(), ox = ev.clientX - rect.left, oy = ev.clientY - rect.top;
      var next = clamp(S.t.k * (ev.deltaY < 0 ? 1.12 : 0.89), 0.35, 4.5);
      S.t.x = (ox - rect.width / 2) - ((ox - rect.width / 2 - S.t.x) / S.t.k) * next;
      S.t.y = (oy - rect.height / 2) - ((oy - rect.height / 2 - S.t.y) / S.t.k) * next; S.t.k = next;
    }, { passive: false });

    async function rebuild() {
      var data = await buildData(app);
      S.nodes = data.nodes; S.edges = data.edges; S.t = { x: 0, y: 0, k: 1 }; S.hover = null; S.selected = null; S.needLayout = true; applyTheme();
      empty.style.display = S.nodes.length ? 'none' : 'grid';
    }
    resize(); rebuild();
    function loop(now) {
      if (!S.alive || !host.isConnected) { S.alive = false; return; }
      var rr = canvas.getBoundingClientRect(), rdev = win.devicePixelRatio || 1, bw = Math.max(1, Math.floor(rr.width * rdev)), bh = Math.max(1, Math.floor(rr.height * rdev));
      if (canvas.width !== bw || canvas.height !== bh) resize();
      draw(now); S.raf = win.requestAnimationFrame(loop);
    }
    S.raf = win.requestAnimationFrame(loop);
    return function dispose() { S.alive = false; var at = THEME_APPLIERS.indexOf(selectTheme); if (at >= 0) THEME_APPLIERS.splice(at, 1); try { win.cancelAnimationFrame(S.raf); } catch (e) {} };
  }
  module.exports = {
    onload: function () {
      app.workspace.registerView({
        id: 'graph', name: 'Граф', icon: 'graph',
        render: function (container) { return mount(container, app); },
        menu: function () {
          var current = (app.storage && app.storage.get('graph-theme')) || 'constellation';
          return THEMES.map(function (th) {
            return { id: 'theme:' + th.id, label: 'Тема графа · ' + th.name + (th.id === current ? '  ✓' : ''), icon: 'sliders', onSelect: function () { setThemeEverywhere(th.id); } };
          });
        },
      });
    }
  };
})();
