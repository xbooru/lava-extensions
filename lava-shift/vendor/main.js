(() => {
  "use strict";
  const $ = (s) => document.querySelector(s),
    R = Object.keys(VARKA_CONFIG),
    round = (n) => Math.round((n + Number.EPSILON) * 100) / 100,
    key = (d) =>
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0"),
    parse = (k) =>
      new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)),
    today = () => key(new Date()),
    flip = (m) => (m === "day" ? "night" : "day"),
    mode = (m) => (m === "day" ? "День" : m === "night" ? "Ночь" : "Не задано"),
    rub = (n) =>
      new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(
        round(n),
      ) + " ₽",
    STORE = "glow-salary-ledger-v1";
  const holidays = [
    "2026-11-04",
    "2026-12-31",
    "2027-02-22",
    "2027-02-23",
    "2027-03-08",
    "2027-05-01",
    "2027-05-03",
    "2027-05-09",
    "2027-05-10",
    "2027-06-12",
    "2027-06-14",
    "2027-11-04",
    "2027-11-05",
    "2027-12-31",
  ];
  for (let i = 1; i <= 8; i++)
    holidays.push("2027-01-" + String(i).padStart(2, "0"));
  const red = (k) => [0, 6].includes(parse(k).getDay()) || holidays.includes(k);
  function week(k) {
    const d = parse(k);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  }
  function normalize(v) {
    const valid = (k) =>
        typeof k === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(k) &&
        key(parse(k)) === k,
      finite = (n) =>
        typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= 1e12;
    if (!v || !Array.isArray(v.entries)) throw Error("Неверный журнал");
    v = JSON.parse(JSON.stringify(v));
    for (const e of v.entries) {
      if (
        !e ||
        !valid(e.date) ||
        !finite(e.amount) ||
        (e.kind && !["base", "extra", "adjustment"].includes(e.kind)) ||
        (e.baseRate !== undefined && (!finite(e.baseRate) || e.baseRate < 0))
      )
        throw Error("Неверная запись");
      e.kind ||= "base";
      if (e.kind !== "adjustment" && e.baseRate === undefined) {
        if (e.amount < 0) throw Error("Неверная ставка");
        e.baseRate = e.amount;
      }
    }
    for (const p of ["overrides", "deductions"])
      if (
        v[p] !== undefined &&
        (!v[p] || typeof v[p] !== "object" || Array.isArray(v[p]))
      )
        throw Error("Неверные данные");
    for (const [k, n] of Object.entries(v.overrides || {}))
      if (!valid(k) || !finite(n) || n < 0) throw Error("Неверный итог");
    for (const [m, d] of Object.entries(v.deductions || {}))
      if (
        !/^\d{4}-(0[1-9]|1[0-2])$/.test(m) ||
        !d ||
        !finite(d.advance) ||
        !finite(d.other) ||
        d.advance < 0 ||
        d.other < 0
      )
        throw Error("Неверные вычеты");
    if (v.schedules !== undefined && !Array.isArray(v.schedules))
      throw Error("Неверный график");
    for (const a of v.schedules || [])
      if (!a || !valid(a.from) || !["day", "night"].includes(a.mode))
        throw Error("Неверный график");
    return {
      ...v,
      ...VarkaBonus.normalize(v),
      version: 7,
      role: R.includes(v.role) ? v.role : null,
      overrides: v.overrides || {},
      deductions: v.deductions || {},
      schedules: v.schedules || [],
    };
  }
  let s = {
      version: 7,
      entries: [],
      overrides: {},
      deductions: {},
      schedules: [],
      role: null,
      supplementRules: [],
      supplementOverrides: {},
    },
    bad = false,
    raw = "",
    storage = true;
  try {
    raw = localStorage.getItem(STORE) || "";
    if (raw) s = normalize(JSON.parse(raw));
  } catch (e) {
    bad = true;
  }
  function save() {
    if (bad) return;
    try {
      localStorage.setItem(STORE, JSON.stringify(s));
      storage = true;
    } catch (e) {
      storage = false;
    }
  }
  function shift(k) {
    const a = s.schedules
      .filter((a) => a.from <= k)
      .sort((a, b) => a.from.localeCompare(b.from))
      .at(-1);
    return !a
      ? null
      : Math.round((week(k) - week(a.from)) / 604800000) % 2 === 0
        ? a.mode
        : flip(a.mode);
  }
  function build() {
    const ds = {},
      counts = {};
    for (const e of s.entries) {
      ds[e.date] ||= { entries: [], worked: false };
      ds[e.date].entries.push(e);
      if (["base", "extra"].includes(e.kind)) ds[e.date].worked = true;
    }
    for (const k in s.overrides) ds[k] ||= { entries: [], worked: false };
    for (const k of Object.keys(ds).sort()) {
      const d = ds[k],
        m = k.slice(0, 7);
      d.shift = d.worked ? (counts[m] = (counts[m] || 0) + 1) : 0;
      d.b20 = d.b50 = 0;
      let sum = 0;
      for (const e of d.entries) {
        if (e.kind === "adjustment") {
          sum += e.amount;
          continue;
        }
        const b = e.baseRate ?? e.amount,
          a = red(k) ? round(b * 0.2) : 0,
          z = d.shift >= 22 ? round(b * 0.5) : 0;
        d.b20 += a;
        d.b50 += z;
        sum += round(b + a + z);
      }
      d.manual = Object.hasOwn(s.overrides, k);
      d.supplement = VarkaBonus.value(s, k, d.worked);
      d.total = d.manual ? s.overrides[k] : round(sum + d.supplement);
    }
    return { ds, counts };
  }
  let calc = build(),
    target = today(),
    guard = null,
    temp = null,
    lastWork = "",
    view = new Date(),
    lastDate = today(),
    screen = "",
    timer,
    shown = [0, 0],
    anim;
  const MIN = new Date(2026, 10, 1),
    MAX = new Date(2027, 11, 1),
    months = [
      "январь",
      "февраль",
      "март",
      "апрель",
      "май",
      "июнь",
      "июль",
      "август",
      "сентябрь",
      "октябрь",
      "ноябрь",
      "декабрь",
    ];
  function clamp(d) {
    return d < MIN
      ? new Date(MIN)
      : d > MAX
        ? new Date(MAX)
        : new Date(d.getFullYear(), d.getMonth(), 1);
  }
  view = clamp(view);
  try {
    lastWork = localStorage.getItem("glow-salary-last-work") || "";
  } catch (e) {}
  const day = (k) =>
      calc.ds[k] || {
        entries: [],
        worked: false,
        total: 0,
        shift: 0,
        b20: 0,
        b50: 0,
        supplement: 0,
      },
    baseMode = (k) =>
      day(k).entries.find((e) => e.kind === "base" && e.workMode)?.workMode ||
      shift(k),
    gross = (m) =>
      round(
        Object.entries(calc.ds)
          .filter(([k]) => k.startsWith(m))
          .reduce((a, [k, d]) => a + d.total, 0),
      ),
    ded = (m) => s.deductions[m] || { advance: 0, other: 0 },
    net = (m) => round(gross(m) - ded(m).advance - ded(m).other),
    mk = () => key(view).slice(0, 7),
    num = (k) =>
      1 +
      Object.entries(calc.ds).filter(
        ([a, d]) => a < k && a.slice(0, 7) === k.slice(0, 7) && d.worked,
      ).length;
  function el(t, x, c) {
    const e = document.createElement(t);
    e.textContent = x;
    if (c) e.className = c;
    return e;
  }
  function help(x) {
    $("#content").append(el("p", x, "help"));
  }
  function btn(p, x, f, c = "action") {
    const b = el("button", x, c);
    b.onclick = f;
    p.append(b);
    return b;
  }
  function open(x, n = "") {
    guard = null;
    screen = n;
    $("#title").textContent = x;
    $("#content").replaceChildren();
    if (!$("#sheet").open) $("#sheet").showModal();
  }
  function close() {
    if (guard && !guard()) return;
    $("#sheet").close();
  }
  $("#close").onclick = close;
  $("#sheet").addEventListener("cancel", (e) => {
    if (guard && !guard()) e.preventDefault();
  });
  function list() {
    const e = el("div", "", "list");
    $("#content").append(e);
    return e;
  }
  function link(x, h) {
    const a = el("a", x);
    a.href = h;
    a.target = "_blank";
    a.rel = "noopener";
    $("#content").append(a, document.createElement("br"));
  }
  function val(v) {
    v = v.replace(/\s/g, "").replace(",", ".");
    return !v
      ? 0
      : /^\d+(?:\.\d{1,2})?$/.test(v) && +v <= 999999999
        ? round(+v)
        : null;
  }
  function money(smooth = false) {
    cancelAnimationFrame(anim);
    const to = [net(mk()), day(today()).total],
      from = shown.slice(),
      start = performance.now();
    function paint(v) {
      $("#total").textContent = rub(v[0]);
      $("#todaySum").textContent =
        "Сегодня " + (v[1] >= 0 ? "+" : "") + rub(v[1]);
    }
    function tick(t) {
      const p = Math.min(1, (t - start) / 900),
        q = 1 - (1 - p) ** 3;
      shown = to.map((n, i) => from[i] + (n - from[i]) * q);
      paint(shown);
      if (p < 1) anim = requestAnimationFrame(tick);
    }
    if (smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      anim = requestAnimationFrame(tick);
    else {
      shown = to;
      paint(to);
    }
  }
  function render() {
    const m = months[view.getMonth()];
    $("#year").textContent = view.getFullYear();
    $("#month").textContent = m;
    $("#month").style.fontSize =
      m.length >= 8 ? "38px" : m.length >= 6 ? "45px" : "54px";
    $("#days").replaceChildren();
    const first =
        (new Date(view.getFullYear(), view.getMonth(), 1).getDay() + 6) % 7,
      n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    for (let i = 0; i < first; i++) $("#days").append(el("span", ""));
    for (let i = 1; i <= n; i++) {
      const k = key(new Date(view.getFullYear(), view.getMonth(), i)),
        d = day(k),
        b = el(
          "button",
          String(i),
          "day" +
            (red(k) ? " red" : "") +
            (k === today() ? " today" : "") +
            (d.worked ? " worked" : "") +
            (d.shift >= 22 ? " premium" : ""),
        );
      b.setAttribute(
        "aria-label",
        k + (d.worked ? " смена " + d.shift : " выходной"),
      );
      b.onclick = () => {
        target = k;
        actions();
      };
      $("#days").append(b);
    }
    $("#prev").disabled = +view <= +MIN;
    $("#next").disabled = +view >= +MAX;
    const c = calc.counts[mk()] || 0;
    $("#count").textContent = "Смен за месяц: " + c;
    $("#premium").textContent =
      c >= 22 ? "С 22-й: +50%" : "До 22-й: " + (22 - c);
    $("#icon").textContent = shift(today()) === "night" ? "☾" : "☀";
    $("#mode").textContent = mode(shift(today()));
    $("#work").textContent =
      s.role && VARKA_CONFIG[s.role].works[lastWork]
        ? lastWork
        : "Выбрать работу";
  }
  function commit(before) {
    save();
    calc = build();
    render();
    money(true);
    document.querySelectorAll(".gain").forEach((e) => e.remove());
    const d = round(net(target.slice(0, 7)) - before);
    if (d) {
      const e = el("div", (d > 0 ? "+ " : "− ") + rub(Math.abs(d)), "gain");
      $("#wallet").append(e);
      setTimeout(() => e.remove(), 2500);
    }
  }
  for (const [b, n] of [
    ["prev", -1],
    ["next", 1],
  ])
    $("#" + b).onclick = () => {
      view = clamp(new Date(view.getFullYear(), view.getMonth() + n, 1));
      render();
      money();
    };
  function rolePicker() {
    open("Должность");
    help("Прокрутите список. Тарифы примерные.");
    const w = el("div", "", "wheel");
    w.tabIndex = 0;
    w.setAttribute("role", "listbox");
    R.forEach((r, i) => {
      const e = el("div", r);
      e.setAttribute("role", "option");
      e.onclick = () => w.scrollTo({ top: i * 48, behavior: "smooth" });
      w.append(e);
    });
    $("#content").append(w);
    function paint() {
      const p = w.scrollTop / 48;
      [...w.children].forEach((e, i) => {
        const d = Math.abs(p - i);
        e.style.transform = "scale(" + Math.max(0.55, 1 - d * 0.22) + ")";
        e.style.opacity = Math.max(0.15, 1 - d * 0.36);
        e.style.color = Math.round(p) === i ? "var(--a)" : "";
        e.setAttribute("aria-selected", String(Math.round(p) === i));
      });
    }
    w.onscroll = () => requestAnimationFrame(paint);
    w.onkeydown = (e) => {
      if (["ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        w.scrollTo({
          top:
            Math.max(
              0,
              Math.min(
                R.length - 1,
                Math.round(w.scrollTop / 48) + (e.key === "ArrowDown" ? 1 : -1),
              ),
            ) * 48,
          behavior: "smooth",
        });
      }
    };
    w.scrollTop = Math.max(0, R.indexOf(s.role)) * 48;
    paint();
    guard = () => !!s.role;
    btn(
      $("#content"),
      "Продолжить",
      () => {
        s.role =
          R[Math.max(0, Math.min(R.length - 1, Math.round(w.scrollTop / 48)))];
        save();
        guard = null;
        close();
        render();
      },
      "action primary",
    );
    help("Продолжая, вы подтверждаете ознакомление с условиями.");
    link("Соглашение", "/terms.html");
  }
  function theme(t) {
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem("glow-salary-theme", t);
    } catch (e) {}
  }
  try {
    theme(
      localStorage.getItem("glow-salary-theme") === "rose" ? "rose" : "lime",
    );
  } catch (e) {
    theme("lime");
  }
  function settings() {
    open("Настройки");
    const p = el("div", "", "pair");
    $("#content").append(p);
    for (const [t, x] of [
      ["lime", "Лаймовая"],
      ["rose", "Розовый закат"],
    ])
      btn(p, x, () => {
        theme(t);
        settings();
      });
    help("Сменить день / ночь");
    const q = el("div", "", "pair");
    $("#content").append(q);
    for (const m of ["day", "night"])
      btn(q, mode(m), () => {
        s.schedules = s.schedules.filter((a) => a.from !== today());
        s.schedules.push({ from: today(), mode: m });
        save();
        render();
        settings();
      });
    help(
      "С сегодняшнего дня до конца недели. Далее недели чередуются с понедельника. Записанные работы сохраняют свой режим.",
    );
    btn($("#content"), "Доплата", bonusSettings);
    btn($("#content"), "Журнал начислений", journal);
    btn($("#content"), "Установить приложение", () => window.VarkaInstall?.());
    link("Сайт", "/");
    link("Инструкция", "/guide.html");
    link("Соглашение", "/terms.html");
  }
  function bonusInput(label, type, value, parent = $("#content")) {
    const wrap = el("label", label, "bonus-label"),
      i = document.createElement("input");
    i.type = type;
    if (type === "checkbox") i.checked = !!value;
    else i.value = value;
    i.setAttribute("aria-label", label);
    wrap.append(i);
    parent.append(wrap);
    return i;
  }
  function bonusSettings() {
    if (bad) {
      journal();
      return;
    }
    open("Доплата", "bonus");
    const current = VarkaBonus.active(s, today()) || {
      from: today(),
      enabled: false,
      amount: 0,
      schedule: "all",
      weekdays: [],
      dates: [],
    };
    let dirty = false,
      dates = new Set(current.dates),
      weekdays = new Set(current.weekdays);
    const amount = bonusInput(
      "Сумма за рабочий день, ₽",
      "text",
      String(current.amount).replace(".", ","),
    );
    amount.inputMode = "decimal";
    const enabled = bonusInput(
      "Добавлять автоматически",
      "checkbox",
      current.enabled,
    );
    const label = el("label", "Когда добавлять", "bonus-label"),
      select = document.createElement("select");
    select.setAttribute("aria-label", "Когда добавлять");
    for (const [v, t] of [
      ["all", "Каждую отработанную смену"],
      ["weekdays", "По дням недели"],
      ["dates", "В выбранные даты"],
    ]) {
      const o = el("option", t);
      o.value = v;
      select.append(o);
    }
    select.value = current.schedule;
    label.append(select);
    $("#content").append(label);
    const weekdaysBox = el("div", "", "bonus-week"),
      datesBox = el("div", "", "bonus-dates");
    $("#content").append(weekdaysBox, datesBox);
    for (const [i, t] of ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].entries()) {
      const b = btn(
        weekdaysBox,
        t,
        () => {
          weekdays.has(i + 1) ? weekdays.delete(i + 1) : weekdays.add(i + 1);
          b.setAttribute("aria-pressed", String(weekdays.has(i + 1)));
          dirty = true;
        },
        "action",
      );
      b.setAttribute("aria-pressed", String(weekdays.has(i + 1)));
    }
    let calendar = clamp(new Date());
    function drawDates() {
      datesBox.replaceChildren();
      const head = el("div", "", "bonus-calendar-head");
      btn(head, "‹", () => {
        calendar = clamp(
          new Date(calendar.getFullYear(), calendar.getMonth() - 1, 1),
        );
        drawDates();
      });
      head.append(
        el("span", months[calendar.getMonth()] + " " + calendar.getFullYear()),
      );
      btn(head, "›", () => {
        calendar = clamp(
          new Date(calendar.getFullYear(), calendar.getMonth() + 1, 1),
        );
        drawDates();
      });
      datesBox.append(head);
      const grid = el("div", "", "bonus-grid");
      for (const t of ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"])
        grid.append(el("small", t));
      const first =
          (new Date(calendar.getFullYear(), calendar.getMonth(), 1).getDay() +
            6) %
          7,
        n = new Date(
          calendar.getFullYear(),
          calendar.getMonth() + 1,
          0,
        ).getDate();
      for (let i = 0; i < first; i++) grid.append(el("span", ""));
      for (let i = 1; i <= n; i++) {
        const k = key(new Date(calendar.getFullYear(), calendar.getMonth(), i)),
          b = btn(
            grid,
            String(i),
            () => {
              dates.has(k) ? dates.delete(k) : dates.add(k);
              dirty = true;
              drawDates();
            },
            "action",
          );
        b.setAttribute("aria-pressed", String(dates.has(k)));
        b.setAttribute("aria-label", k);
      }
      datesBox.append(grid);
      datesBox.append(
        el(
          "p",
          "Выбрано дат: " + dates.size + ". Доплата только при наличии работы.",
          "help",
        ),
      );
      if (dates.size)
        btn(datesBox, "Очистить выбранные даты", () => {
          dates.clear();
          dirty = true;
          drawDates();
        });
    }
    drawDates();
    function showSchedule() {
      weekdaysBox.hidden = select.value !== "weekdays";
      datesBox.hidden = select.value !== "dates";
    }
    select.onchange = () => {
      dirty = true;
      showSchedule();
    };
    showSchedule();
    const from = bonusInput("Применить с даты", "date", today());
    from.min = "2026-11-01";
    from.max = "2027-12-31";
    for (const i of [amount, enabled, from]) i.oninput = () => (dirty = true);
    help(
      "Сумма сохраняется и для ручного добавления. Автоматическая доплата — один раз за рабочую дату, без +20% и +50%. Нет работы — нет доплаты.",
    );
    help(
      "По умолчанию изменения с сегодняшнего дня: прошлое не меняется. Для пересчёта выберите дату раньше. Следующее уже сохранённое правило ограничивает действие этого. Ручные полные итоги остаются неизменными.",
    );
    const history = el("details", ""),
      summary = el("summary", "История правил");
    history.append(summary);
    for (const r of (s.supplementRules || [])
      .slice()
      .sort((a, b) => b.from.localeCompare(a.from)))
      history.append(
        el(
          "p",
          r.from +
            " · " +
            rub(r.amount) +
            " · " +
            (r.enabled
              ? "авто: " +
                { all: "каждая смена", weekdays: "дни недели", dates: "даты" }[
                  r.schedule
                ]
              : "авто выключено"),
          "help",
        ),
      );
    $("#content").append(history);
    guard = () => !dirty || confirm("Закрыть без сохранения доплаты?");
    btn(
      $("#content"),
      "Сохранить доплату",
      () => {
        const n = val(amount.value),
          start = from.value;
        if (
          n === null ||
          !VarkaBonus.date(start) ||
          start < "2026-11-01" ||
          start > "2027-12-31"
        ) {
          alert("Проверьте сумму и дату.");
          return;
        }
        if (
          enabled.checked &&
          (n <= 0 ||
            (select.value === "weekdays" && !weekdays.size) ||
            (select.value === "dates" && ![...dates].some((k) => k >= start)))
        ) {
          alert(
            "Укажите сумму больше нуля и дни / даты не раньше начала действия.",
          );
          return;
        }
        const rule = {
          from: start,
          enabled: enabled.checked,
          amount: n,
          schedule: select.value,
          weekdays: [...weekdays].sort(),
          dates: [...dates].sort(),
        };
        if (
          start < today() &&
          !confirm(
            "Пересчитать автоматическую доплату с " +
              start +
              "? Ручные полные итоги останутся неизменными.",
          )
        )
          return;
        const data = {
          ...s,
          supplementRules: [
            ...(s.supplementRules || []).filter((r) => r.from !== start),
            rule,
          ],
        };
        try {
          Object.assign(s, VarkaBonus.normalize(data));
        } catch (e) {
          alert(e.message);
          return;
        }
        dirty = false;
        guard = null;
        save();
        calc = build();
        render();
        money(true);
        settings();
      },
      "action primary",
    );
  }
  function bonusDay() {
    if (bad) {
      journal();
      return;
    }
    const d = day(target);
    open("Доплата · " + target);
    if (!d.worked) {
      help(
        "Сначала отметьте работу: доплата применяется только к рабочей дате.",
      );
      return;
    }
    const r = VarkaBonus.active(s, target),
      automatic = VarkaBonus.value(
        { ...s, supplementOverrides: {} },
        target,
        true,
      ),
      manualBonus = Object.hasOwn(s.supplementOverrides || {}, target);
    help(
      "Сейчас: " +
        rub(d.supplement || 0) +
        (manualBonus ? " · индивидуально" : " · автоматически") +
        ". По правилу: " +
        rub(automatic) +
        ".",
    );
    if (d.manual)
      help(
        "Есть ручной полный итог. Изменение доплаты скорректирует его только на разницу доплат.",
      );
    const preset = r?.amount ?? 0,
      input = bonusInput(
        "Доплата за эту дату, ₽",
        "text",
        String(
          manualBonus ? s.supplementOverrides[target] : d.supplement || preset,
        ).replace(".", ","),
      );
    input.inputMode = "decimal";
    function apply(n, reset = false) {
      const before = net(target.slice(0, 7)),
        previous = d.supplement || 0;
      s.supplementOverrides ||= {};
      if (reset) delete s.supplementOverrides[target];
      else s.supplementOverrides[target] = n;
      const next = VarkaBonus.value(s, target, true);
      if (d.manual) s.overrides[target] = round(d.total + next - previous);
      guard = null;
      close();
      commit(before);
    }
    const p = list();
    btn(
      p,
      "Добавить сохранённую сумму: " + rub(preset),
      () => {
        if (preset <= 0) {
          alert("Сначала задайте сумму в Настройки → Доплата.");
          return;
        }
        apply(preset);
      },
      "",
    );
    btn(
      p,
      "Сохранить сумму за день",
      () => {
        const n = val(input.value);
        if (n === null) {
          alert("Введите неотрицательную сумму.");
          return;
        }
        apply(n);
      },
      "",
    );
    btn(p, "Убрать только за этот день", () => apply(0), "");
    btn(p, "Вернуть автоматический расчёт", () => apply(0, true), "");
  }
  function ensure(next) {
    if (bad) {
      journal();
      return;
    }
    if (!s.role) {
      rolePicker();
      return;
    }
    temp = null;
    if (baseMode(target)) {
      next();
      return;
    }
    open("Смена на " + target);
    help("Разовый выбор, недельный график не меняется.");
    const l = list();
    for (const m of ["day", "night"])
      btn(
        l,
        mode(m),
        () => {
          temp = m;
          next();
        },
        "",
      );
  }
  function rate(w, extra) {
    let m = baseMode(target) || temp || "day";
    if (extra && w === "Замывка") m = flip(m);
    const b = VARKA_CONFIG[s.role].works[w][m];
    return { baseRate: b, workMode: m, role: s.role, amount: b };
  }
  function cost(r) {
    return round(
      r.baseRate +
        (red(target) ? round(r.baseRate * 0.2) : 0) +
        (num(target) >= 22 ? round(r.baseRate * 0.5) : 0),
    );
  }
  function choose(extra = false, replace = false) {
    open(extra ? "Добавить работу" : "Выберите работу");
    help(
      target +
        " · " +
        s.role +
        " · смена №" +
        num(target) +
        (extra ? " · Замывка в противоположную смену" : ""),
    );
    const l = list(),
      ws = extra
        ? VARKA_CONFIG[s.role].extras
        : Object.keys(VARKA_CONFIG[s.role].works);
    let locked = false;
    for (const w of ws) {
      const r = rate(w, extra),
        b = btn(
          l,
          w,
          () => {
            if (locked) return;
            locked = true;
            const before = net(target.slice(0, 7)),
              old = day(target);
            if (!extra && !replace && old.worked) {
              duplicate();
              return;
            }
            if (replace) {
              s.entries = s.entries.filter(
                (e) => !(e.date === target && e.kind === "base"),
              );
              delete s.overrides[target];
            }
            s.entries.push({
              id: Date.now().toString(36) + Math.random().toString(36).slice(2),
              date: target,
              time: new Date().toISOString(),
              word: w,
              kind: extra ? "extra" : "base",
              ...r,
            });
            if (extra && old.manual)
              s.overrides[target] = round(old.total + cost(r));
            if (!extra) {
              lastWork = w;
              try {
                localStorage.setItem("glow-salary-last-work", w);
              } catch (e) {}
            }
            close();
            commit(before);
          },
          "",
        );
      b.append(
        el(
          "small",
          mode(r.workMode) +
            " · " +
            rub(r.baseRate) +
            (red(target) ? " +20%" : "") +
            (num(target) >= 22 ? " +50%" : "") +
            " = " +
            rub(cost(r)),
        ),
      );
    }
  }
  function duplicate() {
    open("Вы уже делали выбор");
    help("Повторного начисления нет.");
    const l = list();
    btn(l, "Изменить сумму вручную", manual, "");
    btn(l, "Доплата за день", bonusDay, "");
    btn(l, "Добавить работу", () => ensure(() => choose(true)), "");
  }
  function actions() {
    open(target);
    const d = day(target);
    help(
      (d.worked ? "Смена №" + d.shift : "Работа не выбрана") +
        " · " +
        rub(d.total) +
        " · " +
        mode(baseMode(target)) +
        (d.supplement ? " · доплата " + rub(d.supplement) : "") +
        (d.manual ? " · вручную" : ""),
    );
    const l = list();
    btn(
      l,
      "Выбрать / заменить работу",
      () => ensure(() => choose(false, true)),
      "",
    );
    btn(l, "Добавить работу", () => ensure(() => choose(true)), "");
    btn(l, "Изменить сумму вручную", manual, "");
    btn(l, "Доплата за день", bonusDay, "");
    btn(
      l,
      "Сделать выходным",
      () => {
        if (bad || !confirm("Удалить работы за " + target + "?")) return;
        const before = net(target.slice(0, 7));
        s.entries = s.entries.filter((e) => e.date !== target);
        delete s.overrides[target];
        delete s.supplementOverrides[target];
        close();
        commit(before);
      },
      "",
    );
  }
  function manual() {
    open("Сумма за день");
    help(
      target +
        ". Полный итог с надбавками и доплатой. Доплата уже включена, второй раз не прибавляется. Без работы смена не засчитывается.",
    );
    const i = el("input", "");
    i.inputMode = "decimal";
    i.value = String(day(target).total).replace(".", ",");
    i.setAttribute("aria-label", "Сумма за день");
    $("#content").append(i);
    btn(
      $("#content"),
      "Сохранить",
      () => {
        const n = val(i.value);
        if (n === null || bad) {
          alert("Проверьте сумму и журнал.");
          return;
        }
        const before = net(target.slice(0, 7));
        s.overrides[target] = n;
        close();
        commit(before);
      },
      "action primary",
    );
  }
  function row(x, v, sub = "") {
    const p = el("div", "", "row"),
      a = el("span", x),
      b = el("b", v);
    if (sub) a.append(el("small", sub));
    p.append(a, b);
    $("#content").append(p);
    return b;
  }
  function info() {
    const m = mk();
    open(months[view.getMonth()] + " " + view.getFullYear(), "info");
    const ds = Object.entries(calc.ds).filter(([k]) => k.startsWith(m));
    row("Смен", String(calc.counts[m] || 0));
    row(
      "+20%",
      rub(ds.reduce((a, [k, d]) => a + d.b20, 0)),
      "Смен: " + ds.filter(([k, d]) => d.worked && red(k)).length,
    );
    row(
      "+50%",
      rub(ds.reduce((a, [k, d]) => a + d.b50, 0)),
      "Смен: " + ds.filter(([k, d]) => d.shift >= 22).length,
    );
    row(
      "Доплата",
      rub(ds.reduce((a, [k, d]) => a + (d.supplement || 0), 0)),
      "Один раз за рабочую дату; без +20% и +50%. При ручном итоге уже включена.",
    );
    row("Начислено", rub(gross(m)));
    const inputs = {};
    for (const [f, x] of [
      ["advance", "Аванс, ₽"],
      ["other", "Прочее, ₽"],
    ]) {
      const p = el("div", "", "row"),
        i = el("input", "");
      i.inputMode = "decimal";
      i.value = String(ded(m)[f]).replace(".", ",");
      i.setAttribute("aria-label", x);
      inputs[f] = i;
      p.append(el("label", x), i);
      $("#content").append(p);
    }
    const total = row("К выплате", rub(net(m)));
    let dirty = false;
    function store() {
      const a = val(inputs.advance.value),
        o = val(inputs.other.value);
      if (a === null || o === null || bad) {
        alert("Проверьте вычеты и журнал.");
        return false;
      }
      s.deductions[m] = { advance: a, other: o };
      save();
      dirty = false;
      total.textContent = rub(net(m));
      money(true);
      return true;
    }
    for (const i of Object.values(inputs)) {
      i.oninput = () => {
        dirty = true;
        const a = val(inputs.advance.value),
          o = val(inputs.other.value);
        if (a !== null && o !== null) total.textContent = rub(gross(m) - a - o);
      };
      i.onchange = store;
    }
    btn($("#content"), "Сохранить вычеты", store, "action primary");
    guard = () => !dirty || store();
    help(
      "С 1-го числа новый расчёт, архив сохраняется. Проценты складываются: +70%. При ручном итоге статистика надбавок — до корректировки.",
    );
  }
  function download(v, n) {
    const u = URL.createObjectURL(new Blob([v], { type: "application/json" })),
      a = el("a", "");
    a.href = u;
    a.download = n;
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 30000);
  }
  function journal() {
    open("Журнал начислений");
    help(
      "Одна дата — одна смена. С 22-й +50%, в красный день +20%. Тарифы примерные.",
    );
    if (bad) {
      help(
        "Данные повреждены, перезапись заблокирована. Скачайте исходник, затем импортируйте исправленную копию.",
      );
      btn($("#content"), "Скачать исходные данные", () =>
        download(raw, "Varka_original.json"),
      );
    }
    if (!storage) help("Хранилище недоступно. Экспортируйте до закрытия.");
    const ul = el("ul", "");
    for (const [k, d] of Object.entries(calc.ds).sort((a, b) =>
      b[0].localeCompare(a[0]),
    ))
      ul.append(
        el(
          "li",
          k +
            " · " +
            (d.worked ? "смена " + d.shift : "без смены") +
            " · " +
            d.entries
              .filter((e) => e.kind !== "adjustment")
              .map(
                (e) =>
                  e.word +
                  " (" +
                  (e.role ? e.role + ", " : "") +
                  mode(e.workMode || shift(k)) +
                  ")",
              )
              .join(", ") +
            " · " +
            rub(d.total) +
            (red(k) && d.worked ? " · +20%" : "") +
            (d.shift >= 22 ? " · +50%" : "") +
            (d.supplement ? " · доплата " + rub(d.supplement) : "") +
            (d.manual ? " · вручную" : ""),
        ),
      );
    $("#content").append(ul);
    btn($("#content"), "Экспорт данных", () =>
      download(JSON.stringify(s, null, 2), "Зарплата_" + today() + ".json"),
    );
    btn($("#content"), "Импорт данных", () => $("#import").click());
  }
  $("#import").onchange = async (e) => {
    try {
      const f = e.target.files[0];
      if (!f) return;
      const v = normalize(JSON.parse(await f.text()));
      if (!confirm("Заменить журнал? Сначала сохраните текущий экспорт."))
        return;
      v.role = s.role || v.role;
      s = v;
      bad = false;
      save();
      calc = build();
      close();
      render();
      money();
      if (!s.role) rolePicker();
    } catch (err) {
      alert("Ошибка импорта: " + err.message);
    } finally {
      e.target.value = "";
    }
  };
  $("#menu").onclick = settings;
  $("#info").onclick = info;
  $("#total").onclick = journal;
  $("#todaySum").onclick = () => {
    target = today();
    manual();
  };
  $("#choice").onclick = () => {
    target = today();
    if (day(target).worked) duplicate();
    else ensure(() => choose());
  };
  function sync(force = false) {
    const d = today();
    if (force || d !== lastDate) {
      const changed = d.slice(0, 7) !== lastDate.slice(0, 7);
      lastDate = d;
      view = clamp(new Date());
      calc = build();
      render();
      money();
      if (
        changed &&
        $("#sheet").open &&
        screen === "info" &&
        (!guard || guard())
      )
        info();
    }
    clearTimeout(timer);
    const n = new Date();
    timer = setTimeout(
      () => sync(true),
      Math.max(
        1000,
        new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n + 100,
      ),
    );
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) sync(true);
  });
  addEventListener("pageshow", () => sync(true));
  setInterval(() => {
    if (!document.hidden) sync();
  }, 15000);
  sync(true);
  if (bad) journal();
  else if (!s.role) rolePicker();
})();
