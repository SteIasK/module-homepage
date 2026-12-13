var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/types.ts
var types_exports = {};
__export(types_exports, {
  DEFAULT_SETTINGS: () => DEFAULT_SETTINGS
});
var DEFAULT_SETTINGS;
var init_types = __esm({
  "src/types.ts"() {
    DEFAULT_SETTINGS = {
      layout: [
        { id: "motto", enabled: true, span: 1 },
        { id: "clock", enabled: true, span: 1 },
        { id: "search", enabled: true, span: 1 },
        { id: "shortcuts", enabled: true, span: 1 },
        { id: "stats", enabled: true, span: 3 },
        { id: "memo", enabled: true, span: 1 },
        { id: "todo", enabled: true, span: 1 },
        { id: "calendar", enabled: true, span: 1 },
        { id: "heatmap", enabled: true, span: 3 },
        { id: "apicards", enabled: false, span: 3 },
        { id: "yearProgress", enabled: false, span: 1 },
        { id: "countdown", enabled: false, span: 1 },
        { id: "hitokoto", enabled: false, span: 3 },
        { id: "pomodoro", enabled: false, span: 1 },
        { id: "recentNotes", enabled: false, span: 1 },
        { id: "randomNote", enabled: false, span: 1 },
        { id: "onThisDay", enabled: false, span: 1 },
        { id: "weread", enabled: false, span: 1 },
        { id: "weather", enabled: true, span: 1 }
      ],
      takeoverNewTab: true,
      accentColor: "",
      surfaceOpacity: 55,
      glassEnabled: false,
      radiusScale: 1,
      fontScale: 1,
      bgImage: "",
      bgDim: 30,
      bgBlur: 0,
      hideNativeActions: true,
      mottoText: "",
      clock24h: true,
      clockSeconds: false,
      greetingEnabled: true,
      lunarEnabled: true,
      searchEngines: [
        { name: "百度", url: "https://www.baidu.com/s?wd=%s" },
        { name: "必应", url: "https://www.bing.com/search?q=%s" },
        { name: "Google", url: "https://www.google.com/search?q=%s" }
      ],
      shortcuts: [],
      memoPath: "Dashboard/备忘录.md",
      memoMaxVisible: 8,
      todoPath: "Dashboard/待办.md",
      todoArchivePath: "Dashboard/归档.md",
      todoAutoArchive: true,
      statChartDays: 30,
      heatmapWeeks: 18,
      heatmapSource: "ctime",
      calendarOpenDaily: true,
      countdowns: [],
      pomodoro: {
        workMinutes: 25,
        breakMinutes: 5,
        log: {}
      },
      recentCount: 6,
      recentExcludeFolders: ["Dashboard"],
      apiCards: [
        {
          id: "example-github-stars",
          name: "示例 · Obsidian Stars",
          icon: "lucide-github",
          url: "https://api.github.com/repos/obsidianmd/obsidian-releases",
          headers: {},
          jsonPath: "stargazers_count",
          template: "⭐ {{stargazers_count}}",
          listMode: false,
          itemTemplate: "",
          listLimit: 5,
          refreshMinutes: 60
        }
      ],
      weather: {
        city: "上海",
        lat: 31.23,
        lon: 121.47,
        refreshMinutes: 60
      },
      weread: {
        apiKey: "",
        mode: "weekly",
        bookCount: 3,
        refreshMinutes: 60
      },
      backupCount: 5
    };
  }
});

// src/main.ts
var main_exports = {};
__export(main_exports, {
  ModuleHomepagePlugin: () => ModuleHomepagePlugin,
  default: () => main_default
});
module.exports = __toCommonJS(main_exports);
var import_obsidian21 = require("obsidian");
init_types();

// src/lib/dom.ts
function el(tag, cls, parent) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (parent) parent.appendChild(node);
  return node;
}
function debounce(fn, ms) {
  let timer = null;
  return function(...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
function formatSize(bytes) {
  if (!isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  if (bytes < 1024 * 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + " MB";
  return (bytes / 1024 / 1024 / 1024).toFixed(2) + " GB";
}
function getPath(obj, path) {
  if (!path) return obj;
  let cur = obj;
  for (const seg of path.split(".")) {
    if (cur == null) return void 0;
    cur = cur[seg];
  }
  return cur;
}
function renderTemplate(tpl, data) {
  return tpl.replace(/\{\{\s*([\w.\-]+)\s*\}\}/g, (_m, p) => {
    const v = getPath(data, p);
    if (v == null) return "";
    return typeof v === "object" ? JSON.stringify(v) : String(v);
  });
}

// src/widgets/motto.ts
var mottoWidget = {
  id: "motto",
  title: "自定义格言",
  zone: "hero",
  fixed: true,
  defaultSpan: 1,
  create(container, ctx) {
    const wrap = el("div", "nh-motto", container);
    const render = () => {
      const text = (ctx.settings.mottoText || "").trim();
      wrap.textContent = text;
      container.style.display = text ? "" : "none";
    };
    render();
    const unsub = ctx.store.on("settings", render);
    return {
      destroy() {
        unsub();
      }
    };
  }
};

// src/lib/dates.ts
var moment = window.moment;
function todayKey(d = /* @__PURE__ */ new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function dateKeyOf(ts) {
  return todayKey(new Date(ts));
}
function lunarText(d = /* @__PURE__ */ new Date()) {
  try {
    const fmt = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", {
      month: "long",
      day: "numeric"
    });
    return fmt.format(d);
  } catch (e) {
    return "";
  }
}
function ganzhiYear(d = /* @__PURE__ */ new Date()) {
  try {
    const fmt = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", { year: "numeric" });
    const s = fmt.format(d);
    const han = s.replace(/[^一-鿿年]/g, "");
    return han || "";
  } catch (e) {
    return "";
  }
}
function greeting(hour) {
  if (hour < 5) return "夜深了";
  if (hour < 9) return "早上好";
  if (hour < 12) return "上午好";
  if (hour < 14) return "中午好";
  if (hour < 18) return "下午好";
  if (hour < 23) return "晚上好";
  return "夜深了";
}
function startOfWeek(d) {
  const nd = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = (nd.getDay() + 6) % 7;
  nd.setDate(nd.getDate() - day);
  return nd;
}
var WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];
function monthGrid(year, month) {
  const first = new Date(year, month, 1);
  const start = startOfWeek(first);
  const cells = [];
  const total = 42;
  const cur = new Date(start);
  for (let i = 0; i < total; i++) {
    cells.push({ date: new Date(cur), inMonth: cur.getMonth() === month });
    cur.setDate(cur.getDate() + 1);
  }
  return cells;
}

// src/widgets/clock-calendar.ts
var clockWidget = {
  id: "clock",
  title: "时钟",
  zone: "hero",
  fixed: true,
  defaultSpan: 1,
  create(container, ctx) {
    const s = ctx.settings;
    const timeEl = el("div", "nh-clock-time", container);
    const metaEl = el("div", "nh-clock-meta", container);
    if (s.greetingEnabled) {
      el("span", "nh-clock-greeting", metaEl);
    }
    const dateEl = el("span", "nh-clock-date", metaEl);
    const lunarEl = el("span", "nh-clock-lunar", metaEl);
    function render() {
      const now = /* @__PURE__ */ new Date();
      const hh = s.clock24h ? String(now.getHours()).padStart(2, "0") : String(now.getHours() % 12 || 12).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const ss = String(now.getSeconds()).padStart(2, "0");
      timeEl.textContent = s.clockSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
      const weeks = ["日", "一", "二", "三", "四", "五", "六"];
      dateEl.textContent = `${now.getMonth() + 1}月${now.getDate()}日 星期${weeks[now.getDay()]}`;
      lunarEl.textContent = "";
      if (s.lunarEnabled) {
        const lunar = lunarText(now);
        if (lunar) lunarEl.textContent = ganzhiYear(now) + " " + lunar;
      }
      const g = metaEl.querySelector(".nh-clock-greeting");
      if (g) g.textContent = greeting(now.getHours());
    }
    render();
    const timer = window.setInterval(render, s.clockSeconds ? 1e3 : 15e3);
    return {
      destroy() {
        window.clearInterval(timer);
      }
    };
  }
};

// src/widgets/search.ts
var import_obsidian = require("obsidian");
var searchWidget = {
  id: "search",
  title: "搜索栏",
  zone: "hero",
  fixed: true,
  defaultSpan: 1,
  create(container, ctx) {
    const s = ctx.settings;
    const engines = s.searchEngines;
    const wrap = el("div", "nh-search", container);
    const bar = el("div", "nh-search-bar", wrap);
    const input = el("input", "nh-search-input", bar);
    input.type = "text";
    input.placeholder = "搜索笔记…";
    el("div", "nh-search-divider", bar);
    const engineBtn = el("button", "nh-search-engine", bar);
    const engineLabel = el("span", "", engineBtn);
    const engineChevron = el("span", "nh-search-chevron", engineBtn);
    (0, import_obsidian.setIcon)(engineChevron, "lucide-chevron-down");
    const menu = el("div", "nh-search-menu", wrap);
    const results = el("div", "nh-search-results", wrap);
    let mode = "file";
    function renderMenu() {
      menu.empty();
      const options = [
        { value: "file", label: "📁 搜索文件" },
        ...engines.map((e) => ({ value: e.name, label: `🌐 ${e.name}` }))
      ];
      for (const opt of options) {
        const item = el("div", "nh-search-menu-item" + (opt.value === mode ? " is-active" : ""), menu);
        item.textContent = opt.label;
        item.addEventListener("click", () => {
          mode = opt.value;
          engineLabel.textContent = mode === "file" ? "文件" : mode;
          input.placeholder = mode === "file" ? "搜索笔记…" : `用 ${mode} 搜索…`;
          closeMenu();
          if (mode === "file") runSearch();
          else renderResults([]);
          input.focus();
        });
      }
    }
    function openMenu() {
      renderMenu();
      menu.addClass("is-open");
    }
    function closeMenu() {
      menu.removeClass("is-open");
    }
    engineLabel.textContent = "文件";
    engineBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      menu.hasClass("is-open") ? closeMenu() : openMenu();
    });
    const onDocClick = (e) => {
      if (!wrap.contains(e.target)) closeMenu();
    };
    document.addEventListener("click", onDocClick);
    let current = [];
    let activeIdx = -1;
    function runSearch() {
      const q = input.value.trim();
      if (!q || mode !== "file") {
        renderResults([]);
        return;
      }
      const fuzzy = (0, import_obsidian.prepareFuzzySearch)(q);
      const scored = [];
      for (const f of ctx.app.vault.getMarkdownFiles()) {
        const mBase = fuzzy(f.basename);
        const mPath = mBase ? null : fuzzy(f.path);
        const m = mBase || mPath;
        if (m) scored.push({ file: f, score: m.score + (mBase ? 20 : 0) });
      }
      scored.sort((a, b) => b.score - a.score);
      current = scored.slice(0, 10);
      activeIdx = current.length ? 0 : -1;
      renderResults(current, true);
    }
    function renderResults(list, withActive = false) {
      results.empty();
      if (!list.length) {
        results.removeClass("is-open");
        return;
      }
      list.forEach((item, i) => {
        var _a, _b;
        const rowEl = el("div", "nh-search-result" + (withActive && i === activeIdx ? " is-active" : ""), results);
        const name = el("div", "nh-search-result-name", rowEl);
        name.textContent = item.file.basename;
        const path = el("div", "nh-search-result-path", rowEl);
        path.textContent = (_b = (_a = item.file.parent) == null ? void 0 : _a.path) != null ? _b : "/";
        rowEl.addEventListener("mousedown", (e) => {
          e.preventDefault();
          openItem(item);
        });
      });
      results.addClass("is-open");
    }
    function openItem(item) {
      ctx.app.workspace.openLinkText(item.file.path, "", false);
      input.value = "";
      renderResults([]);
    }
    function webSearch(engineName) {
      var _a;
      const engine = (_a = engines.find((e) => e.name === engineName)) != null ? _a : engines[0];
      if (!engine) return;
      const url = engine.url.replace("%s", encodeURIComponent(input.value.trim()));
      window.open(url, "_blank");
      input.value = "";
      renderResults([]);
    }
    const debouncedSearch = debounce(() => runSearch(), 80);
    input.addEventListener("input", () => {
      if (!input.value.trim()) renderResults([]);
      else debouncedSearch();
    });
    input.addEventListener("focus", () => runSearch());
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" && current.length) {
        activeIdx = (activeIdx + 1) % current.length;
        renderResults(current, true);
        e.preventDefault();
      } else if (e.key === "ArrowUp" && current.length) {
        activeIdx = (activeIdx - 1 + current.length) % current.length;
        renderResults(current, true);
        e.preventDefault();
      } else if (e.key === "Enter") {
        if (e.shiftKey && engines.length) {
          webSearch(engines[0].name);
          return;
        }
        if (mode !== "file") {
          webSearch(mode);
          return;
        }
        if (activeIdx >= 0 && current[activeIdx]) openItem(current[activeIdx]);
      } else if (e.key === "Escape") {
        input.value = "";
        closeMenu();
        renderResults([]);
        input.blur();
      }
    });
    const onBlur = (e) => {
      if (!wrap.contains(e.relatedTarget)) renderResults([]);
    };
    input.addEventListener("blur", onBlur);
    return {
      destroy() {
        document.removeEventListener("click", onDocClick);
      }
    };
  }
};

// src/widgets/shortcuts.ts
var import_obsidian2 = require("obsidian");
var COMMON_ICONS = [
  "house",
  "search",
  "calendar",
  "calendar-days",
  "clock",
  "timer",
  "alarm-clock",
  "hourglass",
  "pen-line",
  "notebook-pen",
  "file-text",
  "file-plus",
  "folder",
  "folder-open",
  "star",
  "bookmark",
  "tag",
  "inbox",
  "archive",
  "trash-2",
  "settings",
  "command",
  "layers",
  "layout-dashboard",
  "layout-grid",
  "list-todo",
  "square-check-big",
  "circle-check-big",
  "book-open",
  "book-marked",
  "library",
  "newspaper",
  "rss",
  "cloud",
  "cloud-sun",
  "umbrella",
  "thermometer",
  "activity",
  "bar-chart-3",
  "pie-chart",
  "trending-up",
  "flame",
  "zap",
  "sparkles",
  "heart",
  "smile",
  "coffee",
  "moon",
  "sun",
  "palette",
  "brush",
  "music",
  "headphones",
  "camera",
  "image",
  "video",
  "mic",
  "download",
  "upload",
  "link",
  "external-link",
  "globe",
  "mail",
  "message-circle",
  "map-pin",
  "compass",
  "rocket",
  "target",
  "trophy",
  "medal",
  "gift",
  "shopping-cart",
  "wallet",
  "credit-card",
  "calculator",
  "database",
  "terminal",
  "code",
  "braces",
  "box",
  "package",
  "key",
  "lock",
  "shield",
  "user",
  "users",
  "bot",
  "play",
  "pause",
  "refresh-cw",
  "plus",
  "dices",
  "gamepad-2",
  "puzzle",
  "flag",
  "bell",
  "feather",
  "leaf",
  "sprout",
  "bird",
  "cat",
  "dog"
];
var ShortcutEditModal = class extends import_obsidian2.Modal {
  constructor(plugin, item, onDone) {
    super(plugin.app);
    this.plugin = plugin;
    this.item = item;
    this.onDone = onDone;
  }
  onOpen() {
    var _a;
    const { contentEl } = this;
    contentEl.addClass("nh-modal");
    const item = (_a = this.item) != null ? _a : {
      id: uid(),
      icon: "lucide-circle",
      name: "",
      kind: "command",
      commandId: ""
    };
    const form = el("div", "nh-shortcut-form", contentEl);
    const kindRow = el("label", "nh-form-row", form);
    el("span", "nh-form-label", kindRow).textContent = "类型";
    const kindSel = el("select", "dropdown", kindRow);
    for (const [v, label] of [
      ["command", "命令"],
      ["file", "文件"],
      ["url", "网址"]
    ]) {
      const opt = el("option", "", kindSel);
      opt.value = v;
      opt.textContent = label;
      if (item.kind === v) opt.selected = true;
    }
    const nameRow = el("label", "nh-form-row", form);
    el("span", "nh-form-label", nameRow).textContent = "名称";
    const nameInput = el("input", "text-input", nameRow);
    nameInput.type = "text";
    nameInput.value = item.name;
    const iconRow = el("div", "nh-form-col", form);
    const iconHead = el("div", "nh-form-row", iconRow);
    el("span", "nh-form-label", iconHead).textContent = "图标 (lucide)";
    const iconInput = el("input", "text-input", iconHead);
    iconInput.type = "text";
    iconInput.value = item.icon;
    iconInput.placeholder = "输入名称或点下方选择";
    const iconPreview = el("div", "nh-icon-preview", iconHead);
    const renderIcon = () => {
      iconPreview.empty();
      (0, import_obsidian2.setIcon)(iconPreview, iconInput.value || "lucide-circle");
    };
    iconInput.addEventListener("input", renderIcon);
    renderIcon();
    const iconSearchWrap = el("div", "nh-picker", iconRow);
    const iconSearch = el("input", "nh-picker-filter", iconSearchWrap);
    iconSearch.type = "text";
    iconSearch.placeholder = "搜索图标…";
    const iconGrid = el("div", "nh-icon-grid", iconSearchWrap);
    function renderIconGrid() {
      iconGrid.empty();
      const q = iconSearch.value.trim().toLowerCase().replace(/^lucide-/, "");
      let n = 0;
      for (const name of COMMON_ICONS) {
        if (q && !name.includes(q)) continue;
        if (n++ >= 48) break;
        const cell = el("button", "nh-icon-cell" + (iconInput.value === name ? " is-active" : ""), iconGrid);
        cell.title = name;
        (0, import_obsidian2.setIcon)(cell, "lucide-" + name);
        cell.addEventListener("click", () => {
          iconInput.value = "lucide-" + name;
          renderIcon();
          renderIconGrid();
        });
      }
      if (!n) {
        iconGrid.append("无匹配图标，可直接输入完整名称");
      }
    }
    iconSearch.addEventListener("input", renderIconGrid);
    renderIconGrid();
    const targetRow = el("div", "nh-form-row", form);
    el("span", "nh-form-label", targetRow).textContent = "目标";
    const targetHost = el("div", "nh-form-target nh-picker", targetRow);
    const commands = Object.values(
      this.plugin.app.commands.commands
    ).sort((a, b) => String(a.name).localeCompare(String(b.name), "zh"));
    function renderTarget() {
      var _a2, _b;
      targetHost.empty();
      const kind = kindSel.value;
      if (kind === "command") {
        const filter = el("input", "nh-picker-filter", targetHost);
        filter.type = "text";
        filter.placeholder = "搜索命令…";
        const listEl = el("div", "nh-cmd-list", targetHost);
        let selected = (_a2 = item.commandId) != null ? _a2 : "";
        const renderCmdList = () => {
          listEl.empty();
          const q = filter.value.trim().toLowerCase();
          const matched = commands.filter((cmd) => !q || String(cmd.name).toLowerCase().includes(q) || String(cmd.id).toLowerCase().includes(q)).slice(0, 30);
          for (const cmd of matched) {
            const row = el("div", "nh-cmd-item" + (cmd.id === selected ? " is-active" : ""), listEl);
            row.textContent = cmd.name;
            row.addEventListener("click", () => {
              selected = cmd.id;
              item.commandId = cmd.id;
              renderCmdList();
            });
          }
          if (!matched.length) {
            el("div", "nh-empty-hint", listEl).textContent = "没有匹配的命令";
          }
        };
        filter.addEventListener("input", renderCmdList);
        renderCmdList();
      } else {
        const input = el("input", "text-input", targetHost);
        input.type = "text";
        input.value = (_b = kind === "file" ? item.path : item.url) != null ? _b : "";
        input.placeholder = kind === "file" ? "vault 内路径，如 notes/读书.md" : "https://…";
        input.addEventListener("change", () => {
          if (kind === "file") item.path = input.value;
          else item.url = input.value;
        });
      }
    }
    kindSel.addEventListener("change", renderTarget);
    renderTarget();
    const btnRow = el("div", "nh-form-btns", form);
    if (this.item) {
      const delBtn = el("button", "nh-btn-danger", btnRow);
      delBtn.textContent = "删除";
      delBtn.addEventListener("click", () => {
        const list = this.plugin.settings.shortcuts;
        const idx = list.findIndex((x) => x.id === item.id);
        if (idx !== -1) list.splice(idx, 1);
        this.plugin.saveSettings();
        this.close();
      });
    }
    const saveBtn = el("button", "mod-cta", btnRow);
    saveBtn.textContent = "保存";
    saveBtn.addEventListener("click", () => {
      const kind = kindSel.value;
      item.kind = kind;
      item.name = nameInput.value.trim();
      item.icon = iconInput.value.trim() || "lucide-circle";
      if (kind === "command" && !item.commandId) {
        new import_obsidian2.Notice("请先在列表中选择一个命令");
        return;
      }
      if (!item.name) {
        new import_obsidian2.Notice("请填写名称");
        return;
      }
      const list = this.plugin.settings.shortcuts;
      const idx = list.findIndex((x) => x.id === item.id);
      if (idx === -1) list.push(item);
      else list[idx] = item;
      this.plugin.saveSettings();
      this.close();
    });
  }
  onClose() {
    this.contentEl.empty();
    this.onDone();
  }
};
var shortcutsWidget = {
  id: "shortcuts",
  title: "快捷操作",
  zone: "hero",
  fixed: true,
  defaultSpan: 1,
  create(container, ctx) {
    const row = el("div", "nh-shortcuts", container);
    function render() {
      row.empty();
      for (const item of ctx.settings.shortcuts) {
        const btnWrap = el("div", "nh-shortcut", row);
        const btn = el("button", "nh-shortcut-btn", btnWrap);
        (0, import_obsidian2.setIcon)(btn, item.icon || "lucide-circle");
        const label = el("div", "nh-shortcut-label", btnWrap);
        label.textContent = item.name;
        btn.addEventListener("click", () => {
          if (item.kind === "command" && item.commandId) {
            ctx.app.commands.executeCommandById(item.commandId);
          } else if (item.kind === "file" && item.path) {
            ctx.app.workspace.openLinkText(item.path, "", false);
          } else if (item.kind === "url" && item.url) {
            window.open(item.url, "_blank");
          }
        });
        btn.addEventListener("contextmenu", (e) => {
          e.preventDefault();
          new ShortcutEditModal(ctx.plugin, item, render).open();
        });
      }
      const add = el("button", "nh-shortcut nh-shortcut-add", row);
      (0, import_obsidian2.setIcon)(add, "lucide-plus");
      el("div", "nh-shortcut-label", add).textContent = "添加";
      add.addEventListener("click", () => new ShortcutEditModal(ctx.plugin, null, render).open());
    }
    render();
    const unsub = ctx.store.on("settings", render);
    return {
      destroy() {
        unsub();
      }
    };
  }
};

// src/lib/svg-chart.ts
function svgEl(tag, attrs) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}
function lineChart(container, values, opts = {}) {
  var _a, _b;
  const W = (_a = opts.width) != null ? _a : 300;
  const H = (_b = opts.height) != null ? _b : 90;
  const pad = 6;
  const svg = svgEl("svg", {
    class: "nh-chart nh-chart-line",
    viewBox: `0 0 ${W} ${H}`,
    preserveAspectRatio: "none"
  });
  container.appendChild(svg);
  if (!values.length) return;
  const max = Math.max(1, ...values);
  const n = values.length;
  const x = (i) => n === 1 ? W / 2 : pad + (W - pad * 2) * i / (n - 1);
  const y = (v) => H - pad - (H - pad * 2) * v / max;
  const areaPts = [];
  values.forEach((v, i) => areaPts.push(`${x(i)},${y(v)}`));
  const area = svgEl("path", {
    d: `M ${pad},${H - pad} L ${areaPts.join(" L ")} L ${x(n - 1)},${H - pad} Z`,
    fill: "var(--nh-accent)",
    opacity: "0.12",
    stroke: "none"
  });
  svg.appendChild(area);
  const line = svgEl("polyline", {
    points: areaPts.join(" "),
    fill: "none",
    stroke: "var(--nh-accent)",
    "stroke-width": "2",
    "stroke-linejoin": "round",
    "stroke-linecap": "round",
    "vector-effect": "non-scaling-stroke"
  });
  svg.appendChild(line);
  values.forEach((v, i) => {
    var _a2, _b2;
    const c = svgEl("circle", {
      cx: x(i),
      cy: y(v),
      r: 8,
      fill: "transparent",
      class: "nh-chart-hit"
    });
    const title = svgEl("title", {});
    title.textContent = (_b2 = (_a2 = opts.tooltips) == null ? void 0 : _a2[i]) != null ? _b2 : String(v);
    c.appendChild(title);
    svg.appendChild(c);
  });
}
function barChart(container, values, opts = {}) {
  var _a, _b;
  const W = (_a = opts.width) != null ? _a : 300;
  const H = (_b = opts.height) != null ? _b : 90;
  const gap = 4;
  const svg = svgEl("svg", {
    class: "nh-chart nh-chart-bar",
    viewBox: `0 0 ${W} ${H}`,
    preserveAspectRatio: "none"
  });
  container.appendChild(svg);
  if (!values.length) return;
  const max = Math.max(1, ...values);
  const n = values.length;
  const bw = Math.max(2, (W - gap * (n - 1)) / n);
  values.forEach((v, i) => {
    var _a2, _b2;
    const h = (H - 8) * v / max;
    const rect = svgEl("rect", {
      x: i * (bw + gap),
      y: H - 4 - h,
      width: bw,
      height: Math.max(v > 0 ? 2 : 0, h),
      rx: Math.min(2, bw / 3),
      fill: "var(--nh-accent)",
      opacity: v > 0 ? "0.75" : "0.15"
    });
    const title = svgEl("title", {});
    title.textContent = (_b2 = (_a2 = opts.tooltips) == null ? void 0 : _a2[i]) != null ? _b2 : String(v);
    rect.appendChild(title);
    svg.appendChild(rect);
  });
}

// src/widgets/stats.ts
function shiftDay(base, delta) {
  const d = new Date(base);
  d.setDate(d.getDate() + delta);
  return d;
}
var statsWidget = {
  id: "stats",
  title: "高效统计",
  zone: "grid",
  defaultSpan: 2,
  create(container, ctx) {
    const s = ctx.settings;
    const head = el("div", "nh-card-head", container);
    el("div", "nh-card-title", head).textContent = "高效统计";
    const body = el("div", "nh-stats", container);
    const chips = el("div", "nh-stats-chips", body);
    const charts = el("div", "nh-stats-charts", body);
    const lineHost = el("div", "nh-stats-chart", charts);
    const barHost = el("div", "nh-stats-chart", charts);
    let hlNotes = 0;
    let hlWeekDone = 0;
    let hlUsageDays = 0;
    async function render() {
      var _a, _b;
      chips.empty();
      lineHost.empty();
      barHost.empty();
      const files = ctx.app.vault.getFiles();
      let totalSize = 0;
      let earliest = Infinity;
      const dayBuckets = /* @__PURE__ */ new Map();
      const days = s.statChartDays;
      const today = /* @__PURE__ */ new Date();
      for (let i = days - 1; i >= 0; i--) {
        dayBuckets.set(todayKey(shiftDay(today, -i)), 0);
      }
      for (const f of files) {
        totalSize += f.stat.size;
        if (f.stat.ctime < earliest) earliest = f.stat.ctime;
        const key = dateKeyOf(f.stat.ctime);
        if (dayBuckets.has(key)) dayBuckets.set(key, dayBuckets.get(key) + 1);
      }
      const usageDays = earliest === Infinity ? 1 : Math.floor((Date.now() - earliest) / 864e5) + 1;
      hlNotes = files.length;
      hlUsageDays = usageDays;
      const todoByDay = await ctx.plugin.noteStore.todoDoneByDay(7);
      let weekDone = 0;
      const todoValues = [];
      const todoTips = [];
      for (let i = 6; i >= 0; i--) {
        const d = shiftDay(today, -i);
        const key = todayKey(d);
        const n = (_a = todoByDay.get(key)) != null ? _a : 0;
        if (i < 7) weekDone += n;
        todoValues.push(n);
        todoTips.push(`${key}：完成 ${n} 项`);
      }
      hlWeekDone = weekDone;
      const chipData = [
        ["笔记", String(files.length)],
        ["使用天数", String(usageDays)],
        ["仓库体积", formatSize(totalSize)],
        ["本周完成待办", String(weekDone)]
      ];
      for (const [label, value] of chipData) {
        const chip = el("div", "nh-stat-chip", chips);
        const v = el("div", "nh-stat-value", chip);
        v.textContent = value;
        const l = el("div", "nh-stat-label", chip);
        l.textContent = label;
      }
      const lineTitle = el("div", "nh-chart-title", lineHost);
      lineTitle.textContent = `近 ${days} 天新增笔记`;
      const lineValues = [];
      const lineTips = [];
      for (let i = days - 1; i >= 0; i--) {
        const key = todayKey(shiftDay(today, -i));
        const n = (_b = dayBuckets.get(key)) != null ? _b : 0;
        lineValues.push(n);
        lineTips.push(`${key}：新增 ${n}`);
      }
      lineChart(lineHost, lineValues, { tooltips: lineTips, height: 90 });
      const barTitle = el("div", "nh-chart-title", barHost);
      barTitle.textContent = "近 7 天完成待办";
      barChart(barHost, todoValues, { tooltips: todoTips, height: 90 });
    }
    void render();
    return {
      getHighlight: (wide) => wide ? `笔记 ${hlNotes} · 使用 ${hlUsageDays} 天 · 本周待办 ${hlWeekDone}` : `笔记 ${hlNotes} · 本周待办 ${hlWeekDone}`
    };
  }
};

// src/widgets/memo.ts
var import_obsidian3 = require("obsidian");
var memoWidget = {
  id: "memo",
  title: "备忘录",
  zone: "grid",
  defaultSpan: 1,
  create(container, ctx) {
    const s = ctx.settings;
    const head = el("div", "nh-card-head", container);
    const title = el("div", "nh-card-title", head);
    title.textContent = "备忘录";
    const openBtn = el("button", "nh-icon-btn", head);
    openBtn.title = "打开备忘录笔记";
    (0, import_obsidian3.setIcon)(openBtn, "lucide-file-text");
    openBtn.addEventListener("click", () => {
      ctx.app.workspace.openLinkText(s.memoPath, "", false);
    });
    const inputWrap = el("div", "nh-input-wrap", container);
    const input = el("input", "nh-input", inputWrap);
    input.type = "text";
    input.placeholder = "记一条备忘，回车保存…";
    const list = el("div", "nh-memo-list", container);
    let memoCount = 0;
    async function render() {
      list.empty();
      const items = await ctx.plugin.noteStore.readMemos();
      memoCount = items.length;
      if (!items.length) {
        const empty = el("div", "nh-empty-hint", list);
        empty.textContent = "暂无备忘";
        return;
      }
      for (const item of items.slice(0, s.memoMaxVisible)) {
        renderItem(item);
      }
      if (items.length > s.memoMaxVisible) {
        const more = el("div", "nh-empty-hint", list);
        more.textContent = `还有 ${items.length - s.memoMaxVisible} 条，点击右上角查看全部`;
      }
    }
    function renderItem(item) {
      const row = el("div", "nh-memo-item", list);
      const text = el("div", "nh-memo-text", row);
      text.textContent = item.text;
      if (item.ts) {
        const ts = el("div", "nh-memo-ts", row);
        ts.textContent = item.ts;
      }
      const del = el("button", "nh-icon-btn nh-item-del", row);
      del.textContent = "×";
      del.title = "删除";
      del.addEventListener("click", async () => {
        await ctx.plugin.noteStore.removeMemo(item.raw);
        await render();
      });
    }
    input.addEventListener("keydown", async (e) => {
      if (e.key !== "Enter") return;
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      try {
        await ctx.plugin.noteStore.addMemo(text);
      } catch (err) {
        console.error(err);
        new import_obsidian3.Notice("保存备忘失败，请检查备忘录文件路径");
        return;
      }
      await render();
    });
    void render();
    const unsub = ctx.store.on("settings", () => void render());
    return {
      destroy() {
        unsub();
      },
      getHighlight: () => memoCount ? `${memoCount} 条备忘` : ""
    };
  }
};

// src/widgets/todo.ts
var import_obsidian4 = require("obsidian");
var DUE_INPUT_RE = /\s*@(\d{4}-\d{2}-\d{2})\s*$/;
var todoWidget = {
  id: "todo",
  title: "待办事项",
  zone: "grid",
  defaultSpan: 1,
  create(container, ctx) {
    const s = ctx.settings;
    const head = el("div", "nh-card-head", container);
    const title = el("div", "nh-card-title", head);
    title.textContent = "待办事项";
    const countEl = el("span", "nh-card-count", head);
    const archiveBtn = el("button", "nh-icon-btn", head);
    archiveBtn.title = "归档已完成";
    (0, import_obsidian4.setIcon)(archiveBtn, "lucide-archive");
    const openBtn = el("button", "nh-icon-btn", head);
    openBtn.title = "打开待办笔记";
    (0, import_obsidian4.setIcon)(openBtn, "lucide-file-text");
    openBtn.addEventListener("click", () => ctx.app.workspace.openLinkText(s.todoPath, "", false));
    const inputWrap = el("div", "nh-input-wrap", container);
    const input = el("input", "nh-input", inputWrap);
    input.type = "text";
    input.placeholder = "添加待办，回车保存（@2026-09-10 设截止日）…";
    const list = el("div", "nh-todo-list", container);
    archiveBtn.addEventListener("click", async () => {
      const n = await ctx.plugin.noteStore.archiveDone();
      new import_obsidian4.Notice(n ? `已归档 ${n} 条已完成待办` : "没有可归档的已完成待办");
      await render();
    });
    let hlOpen = 0;
    let hlDoneToday = 0;
    async function render() {
      list.empty();
      let items = await ctx.plugin.noteStore.readTodos();
      if (s.todoAutoArchive) {
        const stale = items.filter((t) => t.done && t.doneDate && t.doneDate < todayKey());
        if (stale.length) {
          await ctx.plugin.noteStore.archiveDone();
          items = await ctx.plugin.noteStore.readTodos();
        }
      }
      const open = items.filter((t) => !t.done);
      const doneToday = items.filter((t) => t.done && t.doneDate === todayKey());
      hlOpen = open.length;
      hlDoneToday = doneToday.length;
      countEl.textContent = doneToday.length ? `${open.length} 项待办 · 今天已完成 ${doneToday.length}` : `${open.length} 项待办`;
      if (!items.length) {
        el("div", "nh-empty-hint", list).textContent = "暂无待办";
        return;
      }
      const sorted = [...open, ...items.filter((t) => t.done)];
      for (const item of sorted.slice(0, 12)) renderItem(item);
    }
    function renderItem(item) {
      const row = el("div", "nh-todo-item" + (item.done ? " is-done" : ""), list);
      const box = el("input", "nh-todo-check", row);
      box.type = "checkbox";
      box.checked = item.done;
      box.addEventListener("change", async () => {
        await ctx.plugin.noteStore.setTodoDone(item, box.checked);
        await render();
      });
      const text = el("div", "nh-todo-text", row);
      text.textContent = item.text;
      if (item.due) {
        const overdue = !item.done && item.due < todayKey();
        const chip = el("span", "nh-todo-due" + (overdue ? " is-overdue" : ""), row);
        chip.textContent = item.due.slice(5);
        if (overdue) chip.title = "已逾期";
      }
      const del = el("button", "nh-icon-btn nh-item-del", row);
      del.textContent = "×";
      del.title = "删除";
      del.addEventListener("click", async () => {
        await ctx.plugin.noteStore.removeTodoRaw(item.raw);
        await render();
      });
    }
    input.addEventListener("keydown", async (e) => {
      if (e.key !== "Enter") return;
      let text = input.value.trim();
      if (!text) return;
      let due = "";
      const m = text.match(DUE_INPUT_RE);
      if (m) {
        due = m[1];
        text = text.replace(DUE_INPUT_RE, "").trim();
      }
      if (!text) return;
      input.value = "";
      try {
        await ctx.plugin.noteStore.addTodo(text, due);
      } catch (err) {
        console.error(err);
        new import_obsidian4.Notice("保存待办失败，请检查待办文件路径");
        return;
      }
      await render();
    });
    void render();
    const unsub = ctx.store.on("settings", () => void render());
    return {
      destroy() {
        unsub();
      },
      getHighlight: () => hlOpen || hlDoneToday ? `${hlOpen} 项待办${hlDoneToday ? ` · 今日完成 ${hlDoneToday}` : ""}` : ""
    };
  }
};

// src/widgets/heatmap.ts
var heatmapWidget = {
  id: "heatmap",
  title: "活跃热力图",
  zone: "grid",
  defaultSpan: 2,
  create(container, ctx) {
    const s = ctx.settings;
    const head = el("div", "nh-card-head", container);
    const title = el("div", "nh-card-title", head);
    title.textContent = "活跃热力图";
    const body = el("div", "nh-heatmap", container);
    const scroll = el("div", "nh-heatmap-scroll", body);
    const months = el("div", "nh-heatmap-months", scroll);
    const grid = el("div", "nh-heatmap-grid", scroll);
    const legend = el("div", "nh-heatmap-legend", body);
    let hlToday = 0;
    let hlWeeks = s.heatmapWeeks;
    let lastWidth = -1;
    function render() {
      var _a, _b;
      const cw = container.clientWidth;
      if (cw <= 0) return;
      lastWidth = cw;
      grid.empty();
      legend.empty();
      months.empty();
      const width = Math.max(120, cw - 2);
      let cell = Math.floor((width + 3) / Math.max(4, s.heatmapWeeks)) - 3;
      cell = Math.max(12, Math.min(22, cell));
      const weeks = Math.max(Math.min(52, s.heatmapWeeks), Math.min(52, Math.floor((width + 3) / (cell + 3))));
      hlWeeks = weeks;
      scroll.style.setProperty("--nh-hm-cell", `${cell}px`);
      const today = /* @__PURE__ */ new Date();
      const endOffset = 6 - (today.getDay() + 6) % 7;
      const buckets = /* @__PURE__ */ new Map();
      for (const f of ctx.app.vault.getFiles()) {
        const ts = s.heatmapSource === "mtime" ? f.stat.mtime : f.stat.ctime;
        const key = dateKeyOf(ts);
        buckets.set(key, ((_a = buckets.get(key)) != null ? _a : 0) + 1);
      }
      const todayStr = todayKey();
      const cells = [];
      let max = 0;
      for (let i = 0; i < weeks * 7; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() + endOffset - weeks * 7 + 1 + i);
        const ts = d.getTime();
        const key = dateKeyOf(ts);
        const count = (_b = buckets.get(key)) != null ? _b : 0;
        if (key === todayStr) hlToday = count;
        if (count > max) max = count;
        cells.push({ key, count, ts, month: d.getMonth() });
      }
      let lastMonth = -1;
      for (let w = 0; w < weeks; w++) {
        const label = el("span", "", months);
        const m = cells[w * 7].month;
        if (m !== lastMonth) {
          label.textContent = `${m + 1}月`;
          lastMonth = m;
        }
      }
      const levelOf = (c) => {
        if (c <= 0) return 0;
        const r = c / Math.max(1, max);
        if (r <= 0.25) return 1;
        if (r <= 0.5) return 2;
        if (r <= 0.75) return 3;
        return 4;
      };
      for (const cellInfo of cells) {
        const c = el("span", `nh-heatmap-cell lv-${levelOf(cellInfo.count)}`, grid);
        const dt = new Date(cellInfo.ts);
        c.title = `${dt.getMonth() + 1}月${dt.getDate()}日：${cellInfo.count} 个文件` + (cellInfo.key === todayStr ? "（今天）" : "");
      }
      const min = el("span", "", legend);
      min.textContent = "少";
      for (let i = 0; i < 5; i++) el("span", `nh-heatmap-cell lv-${i}`, legend);
      const maxEl = el("span", "", legend);
      maxEl.textContent = "多";
    }
    render();
    let raf = 0;
    const ro = new ResizeObserver(() => {
      const cw = container.clientWidth;
      if (cw <= 0 || Math.abs(cw - lastWidth) < 4) return;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        render();
      });
    });
    ro.observe(container);
    return {
      destroy() {
        ro.disconnect();
        if (raf) cancelAnimationFrame(raf);
      },
      getHighlight: () => `近 ${hlWeeks} 周 · 今日 ${hlToday} 个文件`
    };
  }
};

// src/widgets/apicards.ts
var import_obsidian6 = require("obsidian");

// src/core/api.ts
var import_obsidian5 = require("obsidian");
var WEATHER_CODES = {
  0: ["☀️", "晴"],
  1: ["🌤️", "大致晴朗"],
  2: ["⛅", "多云"],
  3: ["☁️", "阴"],
  45: ["🌫️", "雾"],
  48: ["🌫️", "雾凇"],
  51: ["🌦️", "小毛雨"],
  53: ["🌦️", "毛雨"],
  55: ["🌧️", "大毛雨"],
  61: ["🌦️", "小雨"],
  63: ["🌧️", "中雨"],
  65: ["🌧️", "大雨"],
  71: ["🌨️", "小雪"],
  73: ["🌨️", "中雪"],
  75: ["❄️", "大雪"],
  80: ["🌦️", "阵雨"],
  81: ["🌧️", "阵雨"],
  82: ["⛈️", "强阵雨"],
  95: ["⛈️", "雷雨"],
  96: ["⛈️", "雷雨伴冰雹"],
  99: ["⛈️", "强雷雨伴冰雹"]
};
function weatherInfo(code) {
  var _a;
  return (_a = WEATHER_CODES[code]) != null ? _a : ["🌡️", "未知"];
}
async function geocodeCity(query) {
  var _a;
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=zh&format=json`;
  const data = await fetchJson(url);
  const results = (_a = data == null ? void 0 : data.results) != null ? _a : [];
  return results.map((r) => {
    var _a2, _b;
    return {
      name: r.name,
      country: (_a2 = r.country) != null ? _a2 : "",
      admin1: (_b = r.admin1) != null ? _b : "",
      lat: r.latitude,
      lon: r.longitude
    };
  });
}
function buildWeatherUrl(lat, lon) {
  return `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=3`;
}
var ApiCache = class {
  constructor(app, pluginId) {
    this.app = app;
    this.pluginId = pluginId;
    this.entries = /* @__PURE__ */ new Map();
    this.saveTimer = null;
    this.dirty = false;
  }
  async load() {
    try {
      const raw = await this.app.vault.adapter.read(this.filepath());
      const obj = JSON.parse(raw);
      for (const [k, v] of Object.entries(obj)) this.entries.set(k, v);
    } catch (e) {
    }
  }
  async save() {
    this.dirty = false;
    if (this.saveTimer !== null) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    try {
      const obj = {};
      this.entries.forEach((v, k) => obj[k] = v);
      await this.app.vault.adapter.write(this.filepath(), JSON.stringify(obj));
    } catch (e) {
      console.warn("[module-homepage] cache save failed:", e);
    }
  }
  async flush() {
    if (this.dirty) await this.save();
  }
  get(key, maxAgeMinutes) {
    const e = this.entries.get(key);
    if (!e) return void 0;
    if (Date.now() - e.at > maxAgeMinutes * 6e4) return void 0;
    return e.data;
  }
  /** 过期也返回（作为请求失败时的兜底） */
  getStale(key) {
    const e = this.entries.get(key);
    if (!e) return void 0;
    return { data: e.data, ageMinutes: Math.round((Date.now() - e.at) / 6e4) };
  }
  set(key, data) {
    this.entries.set(key, { at: Date.now(), data });
    this.dirty = true;
    if (this.saveTimer !== null) window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = null;
      void this.save();
    }, 300);
  }
  filepath() {
    return `${this.app.vault.configDir}/plugins/${this.pluginId}/cache.json`;
  }
};
async function fetchJson(url, headers = {}) {
  const res = await (0, import_obsidian5.requestUrl)({ url, headers, throw: false });
  if (res.status >= 400) throw new Error(`HTTP ${res.status}`);
  return res.json;
}
async function postJson(url, body, headers = {}) {
  const res = await (0, import_obsidian5.requestUrl)({
    url,
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json", ...headers },
    throw: false
  });
  if (res.status >= 400) throw new Error(`HTTP ${res.status}`);
  return res.json;
}
var WEREAD_GATEWAY = "https://i.weread.qq.com/api/agent/gateway";
var WEREAD_SKILL_VERSION = "1.0.4";
async function wereadCall(apiKey, apiName, params = {}) {
  const res = await postJson(
    WEREAD_GATEWAY,
    { api_name: apiName, ...params, skill_version: WEREAD_SKILL_VERSION },
    { Authorization: `Bearer ${apiKey}` }
  );
  if (res && typeof res.errcode === "number" && res.errcode !== 0) {
    throw new Error(res.errmsg || `errcode ${res.errcode}`);
  }
  return res;
}

// src/widgets/apicards.ts
var apicardsWidget = {
  id: "apicards",
  title: "外部数据",
  zone: "grid",
  defaultSpan: 2,
  create(container, ctx) {
    const cache = ctx.plugin.apiCache;
    const head = el("div", "nh-card-head", container);
    el("div", "nh-card-title", head).textContent = "外部数据";
    const wrap = el("div", "nh-apicards", container);
    const states = /* @__PURE__ */ new Map();
    const timers = [];
    function renderSkeleton() {
      wrap.empty();
      states.clear();
      for (const cfg of ctx.settings.apiCards) {
        const card = el("div", "nh-apicard", wrap);
        const head2 = el("div", "nh-card-head", card);
        const icon = el("span", "nh-apicard-icon", head2);
        (0, import_obsidian6.setIcon)(icon, cfg.icon || "lucide-braces");
        el("span", "nh-apicard-name", head2).textContent = cfg.name;
        const refresh = el("button", "nh-icon-btn", head2);
        refresh.title = "刷新";
        (0, import_obsidian6.setIcon)(refresh, "lucide-refresh-cw");
        const body = el("div", "nh-apicard-body", card);
        const time = el("div", "nh-apicard-time", card);
        states.set(cfg.id, {
          state: { cfg, loading: false, error: "", updatedAt: 0 },
          body,
          time
        });
        refresh.addEventListener("click", () => void load(cfg.id, true));
        if (cfg.refreshMinutes > 0) {
          timers.push(setInterval(() => void load(cfg.id, true), Math.max(1, cfg.refreshMinutes) * 6e4));
        }
      }
    }
    function renderBody(id, data) {
      const entry = states.get(id);
      if (!entry) return;
      const { body, time } = entry;
      const cfg = entry.state.cfg;
      body.empty();
      if (cfg.listMode) {
        const arr = getPath(data, cfg.jsonPath);
        if (!Array.isArray(arr)) {
          body.textContent = "数据不是数组，请检查取值路径";
        } else {
          for (const item of arr.slice(0, Math.max(1, cfg.listLimit))) {
            const line = el("div", "nh-apicard-line", body);
            line.textContent = renderTemplate(cfg.itemTemplate || "{{0}}", item);
          }
        }
      } else {
        const value = cfg.jsonPath ? getPath(data, cfg.jsonPath) : data;
        const text = cfg.template ? renderTemplate(cfg.template, data) : value == null ? "（空）" : typeof value === "object" ? JSON.stringify(value, null, 1) : String(value);
        const line = el("div", "nh-apicard-line nh-apicard-value", body);
        line.textContent = text;
      }
      time.textContent = entry.state.updatedAt ? `更新于 ${new Date(entry.state.updatedAt).toTimeString().slice(0, 5)}` : "";
    }
    async function load(id, force = false) {
      var _a;
      const entry = states.get(id);
      if (!entry || entry.state.loading) return;
      const { body, time } = entry;
      const cfg = entry.state.cfg;
      if (!force) {
        const cached = cache.get(`api:${id}`, Math.max(1, cfg.refreshMinutes));
        if (cached !== void 0) {
          renderBody(id, cached);
          return;
        }
      }
      entry.state.loading = true;
      body.empty();
      el("div", "nh-empty-hint", body).textContent = "加载中…";
      try {
        const data = await fetchJson(cfg.url, cfg.headers);
        cache.set(`api:${id}`, data);
        entry.state.updatedAt = Date.now();
        entry.state.error = "";
        renderBody(id, data);
      } catch (e) {
        const stale = cache.getStale(`api:${id}`);
        if (stale) {
          renderBody(id, stale.data);
          time.textContent = `更新失败（显示 ${stale.ageMinutes} 分钟前的缓存）`;
        } else {
          entry.state.error = String((_a = e == null ? void 0 : e.message) != null ? _a : e);
          body.empty();
          el("div", "nh-empty-hint", body).textContent = `请求失败：${entry.state.error}`;
        }
      } finally {
        entry.state.loading = false;
      }
    }
    renderSkeleton();
    for (const id of states.keys()) void load(id);
    const unsub = ctx.store.on("settings", () => {
      renderSkeleton();
      for (const id of states.keys()) void load(id);
    });
    return {
      destroy() {
        unsub();
        timers.forEach(clearInterval);
      },
      getHighlight: () => `${states.size} 张数据卡`
    };
  }
};

// src/widgets/calendar.ts
var import_obsidian7 = require("obsidian");
function dateKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
var calendarWidget = {
  id: "calendar",
  title: "日历",
  zone: "grid",
  defaultSpan: 1,
  create(container, ctx) {
    var _a, _b;
    const s = ctx.settings;
    const today = /* @__PURE__ */ new Date();
    let year = today.getFullYear();
    let month = today.getMonth();
    const head = el("div", "nh-card-head", container);
    const prev = el("button", "nh-icon-btn", head);
    (0, import_obsidian7.setIcon)(prev, "lucide-chevron-left");
    prev.title = "上个月";
    const title = el("div", "nh-card-title nh-cal-title", head);
    const next = el("button", "nh-icon-btn", head);
    (0, import_obsidian7.setIcon)(next, "lucide-chevron-right");
    next.title = "下个月";
    const todayBtn = el("button", "nh-icon-btn", head);
    (0, import_obsidian7.setIcon)(todayBtn, "lucide-calendar-check");
    todayBtn.title = "回到本月";
    const lunarLine = el("div", "nh-cal-lunar", container);
    const weekdayRow = el("div", "nh-cal-weekdays", container);
    for (const w of WEEKDAYS) el("span", "", weekdayRow).textContent = w;
    const grid = el("div", "nh-cal-grid", container);
    const noteFiles = /* @__PURE__ */ new Map();
    for (const f of ctx.app.vault.getMarkdownFiles()) {
      const m = f.basename.match(/(\d{4}-\d{2}-\d{2})/);
      if (m) noteFiles.set(m[1], f);
    }
    const dailyFolder = noteFiles.size ? (_b = (_a = noteFiles.values().next().value.parent) == null ? void 0 : _a.path) != null ? _b : "" : "";
    let hl = "";
    function render() {
      title.textContent = `${year}年${month + 1}月`;
      lunarLine.textContent = "";
      hl = `${month + 1}月`;
      if (s.lunarEnabled) {
        const lunar = lunarText(new Date(year, month, Math.min(15, today.getDate())));
        if (lunar) {
          lunarLine.textContent = lunar;
          hl += ` · ${lunar}`;
        }
      }
      grid.empty();
      for (const cell of monthGrid(year, month)) {
        const key = dateKey(cell.date);
        const cls = ["nh-cal-cell"];
        if (!cell.inMonth) cls.push("is-out");
        if (key === dateKey(today)) cls.push("is-today");
        const c = el("button", cls.join(" "), grid);
        c.textContent = String(cell.date.getDate());
        const file = noteFiles.get(key);
        if (file) {
          c.addClass("has-note");
          c.title = file.basename;
          c.addEventListener("click", () => ctx.app.workspace.openLinkText(file.path, "", false));
        } else if (s.calendarOpenDaily && cell.inMonth) {
          c.title = "打开/创建这一天的笔记";
          c.addEventListener("click", () => {
            const path = `${dailyFolder ? dailyFolder + "/" : ""}${key}.md`;
            ctx.app.workspace.openLinkText(path, "", false);
          });
        }
      }
    }
    prev.addEventListener("click", () => {
      month--;
      if (month < 0) {
        month = 11;
        year--;
      }
      render();
    });
    next.addEventListener("click", () => {
      month++;
      if (month > 11) {
        month = 0;
        year++;
      }
      render();
    });
    todayBtn.addEventListener("click", () => {
      year = today.getFullYear();
      month = today.getMonth();
      render();
    });
    render();
    const unsub = ctx.store.on("settings", render);
    return {
      destroy() {
        unsub();
      },
      getHighlight: () => hl
    };
  }
};

// src/widgets/year-progress.ts
function renderBar(host, label, pct, detail) {
  const row = el("div", "nh-progress-row", host);
  el("span", "nh-progress-label", row).textContent = label;
  const track = el("div", "nh-progress-track", row);
  el("div", "nh-progress-fill", track).style.width = `${Math.min(100, pct).toFixed(1)}%`;
  el("span", "nh-progress-pct", row).textContent = detail;
}
var yearProgressWidget = {
  id: "yearProgress",
  title: "时间进度",
  zone: "grid",
  defaultSpan: 1,
  create(container, ctx) {
    const head = el("div", "nh-card-head", container);
    el("div", "nh-card-title", head).textContent = "时间进度";
    const body = el("div", "nh-progress", container);
    let hlYear = 0;
    function render() {
      body.empty();
      const now = /* @__PURE__ */ new Date();
      const yearStart = new Date(now.getFullYear(), 0, 1);
      const yearEnd = new Date(now.getFullYear() + 1, 0, 1);
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      const weekStart = startOfWeek(now);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      const yearPct = (now.getTime() - yearStart.getTime()) / (yearEnd.getTime() - yearStart.getTime()) * 100;
      hlYear = yearPct;
      const monthPct = (now.getTime() - monthStart.getTime()) / (monthEnd.getTime() - monthStart.getTime()) * 100;
      const weekPct = (now.getTime() - weekStart.getTime()) / (weekEnd.getTime() - weekStart.getTime()) * 100;
      renderBar(body, "年", yearPct, `${yearPct.toFixed(1)}%`);
      renderBar(body, "月", monthPct, `${monthPct.toFixed(1)}%`);
      renderBar(body, "周", weekPct, `${weekPct.toFixed(0)}%`);
    }
    render();
    const timer = window.setInterval(render, 6e5);
    const unsub = ctx.store.on("settings", render);
    return {
      destroy() {
        window.clearInterval(timer);
        unsub();
      },
      getHighlight: () => `年 ${hlYear.toFixed(0)}%`
    };
  }
};

// src/widgets/countdown.ts
var import_obsidian9 = require("obsidian");

// src/lib/countdown-modal.ts
var import_obsidian8 = require("obsidian");
function editCountdownModal(app, item) {
  return new Promise((resolve) => {
    const modal = new import_obsidian8.Modal(app);
    const result = { ...item };
    modal.contentEl.addClass("nh-modal");
    new import_obsidian8.Setting(modal.contentEl).setName("名称").addText(
      (t) => t.setValue(item.name).onChange((v) => result.name = v.trim())
    );
    new import_obsidian8.Setting(modal.contentEl).setName("日期").setDesc("YYYY-MM-DD，未来日期为倒计时，过去日期显示已过天数").addText((t) => t.setValue(item.date).setPlaceholder("2027-01-01").onChange((v) => result.date = v.trim()));
    new import_obsidian8.Setting(modal.contentEl).addButton(
      (b) => b.setButtonText("保存").setCta().onClick(() => {
        if (!result.name || !/^\d{4}-\d{2}-\d{2}$/.test(result.date)) {
          new import_obsidian8.Notice("请填写名称和合法日期（YYYY-MM-DD）");
          return;
        }
        modal.close();
        resolve(result);
      })
    );
    modal.onClose = () => {
      resolve(null);
    };
    modal.open();
  });
}

// src/widgets/countdown.ts
function daysTo(dateStr) {
  const target = /* @__PURE__ */ new Date(dateStr + "T00:00:00");
  if (isNaN(target.getTime())) return NaN;
  const today = /* @__PURE__ */ new Date(todayKey() + "T00:00:00");
  return Math.round((target.getTime() - today.getTime()) / 864e5);
}
var countdownWidget = {
  id: "countdown",
  title: "倒计时",
  zone: "grid",
  defaultSpan: 1,
  create(container, ctx) {
    const head = el("div", "nh-card-head", container);
    el("div", "nh-card-title", head).textContent = "倒计时";
    const addBtn = el("button", "nh-icon-btn", head);
    (0, import_obsidian9.setIcon)(addBtn, "lucide-plus");
    addBtn.title = "添加倒计时";
    addBtn.addEventListener("click", async () => {
      const created = await editCountdownModal(ctx.app, { id: uid(), name: "", date: "" });
      if (created) {
        ctx.settings.countdowns.push(created);
        await ctx.plugin.saveSettings();
      }
    });
    const body = el("div", "nh-countdown", container);
    let hlNearest = "";
    function render() {
      body.empty();
      hlNearest = "";
      const items = [...ctx.settings.countdowns].filter((c) => c.name && c.date);
      if (!items.length) {
        el("div", "nh-empty-hint", body).textContent = "在设置中添加倒计时或纪念日";
        return;
      }
      items.sort((a, b) => daysTo(a.date) - daysTo(b.date));
      for (const item of items) {
        const diff = daysTo(item.date);
        if (isNaN(diff)) continue;
        if (!hlNearest) {
          hlNearest = diff > 0 ? `${item.name} ${diff} 天后` : diff === 0 ? `${item.name} 今天` : `${item.name} 已过 ${-diff} 天`;
        }
        const row = el("div", "nh-countdown-row", body);
        const name = el("div", "nh-countdown-name", row);
        name.textContent = item.name;
        const num = el("div", "nh-countdown-num" + (diff === 0 ? " is-today" : ""), row);
        if (diff > 0) {
          num.innerHTML = `<b>${diff}</b> 天后`;
        } else if (diff === 0) {
          num.textContent = "就是今天";
        } else {
          num.innerHTML = `已过 <b>${-diff}</b> 天`;
        }
        const date = el("div", "nh-countdown-date", row);
        date.textContent = item.date;
        const del = el("button", "nh-icon-btn nh-item-del", row);
        del.textContent = "×";
        del.title = "删除";
        del.addEventListener("click", async (e) => {
          e.stopPropagation();
          ctx.settings.countdowns = ctx.settings.countdowns.filter((c) => c.id !== item.id);
          await ctx.plugin.saveSettings();
        });
      }
    }
    render();
    const unsub = ctx.store.on("settings", render);
    return {
      destroy() {
        unsub();
      },
      getHighlight: () => hlNearest
    };
  }
};

// src/widgets/hitokoto.ts
var import_obsidian10 = require("obsidian");
var URL_BASE = "https://v1.hitokoto.cn/?c=i&c=k&c=d&max_length=40";
var hitokotoWidget = {
  id: "hitokoto",
  title: "一言",
  zone: "grid",
  defaultSpan: 2,
  create(container, ctx) {
    const head = el("div", "nh-card-head", container);
    el("div", "nh-card-title", head).textContent = "一言";
    const refresh = el("button", "nh-icon-btn", head);
    refresh.title = "换一句";
    (0, import_obsidian10.setIcon)(refresh, "lucide-refresh-cw");
    refresh.style.marginLeft = "auto";
    const body = el("div", "nh-hitokoto", container);
    const text = el("div", "nh-hitokoto-text", body);
    const from = el("div", "nh-hitokoto-from", body);
    let lastQuote = "";
    async function load(force = false) {
      var _a, _b;
      text.textContent = "「 … 」";
      from.textContent = "";
      try {
        const cached = force ? void 0 : ctx.plugin.apiCache.get("hitokoto", 30);
        const data = cached !== void 0 ? cached : await fetchJson(URL_BASE);
        if (cached === void 0) ctx.plugin.apiCache.set("hitokoto", data);
        lastQuote = String((_a = data.hitokoto) != null ? _a : "");
        text.textContent = `「${lastQuote}」`;
        from.textContent = data.from_who ? `—— ${data.from_who}《${(_b = data.from) != null ? _b : ""}》` : data.from ? `—— ${data.from}` : "";
      } catch (e) {
        text.textContent = "「暂时拿不到句子，点右上角重试」";
      }
    }
    refresh.addEventListener("click", () => void load(true));
    void load();
    const unsub = ctx.store.on("settings", () => void load());
    return {
      destroy() {
        unsub();
      },
      getHighlight: (wide) => {
        if (!lastQuote) return "";
        const cap = wide ? 40 : 18;
        return lastQuote.length > cap ? lastQuote.slice(0, cap) + "…" : lastQuote;
      }
    };
  }
};

// src/widgets/pomodoro.ts
var import_obsidian11 = require("obsidian");
function beep() {
  try {
    const actx = new AudioContext();
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, actx.currentTime);
    gain.gain.exponentialRampToValueAtTime(1e-3, actx.currentTime + 0.8);
    osc.start();
    osc.stop(actx.currentTime + 0.8);
    setTimeout(() => void actx.close(), 1e3);
  } catch (e) {
  }
}
var pomodoroWidget = {
  id: "pomodoro",
  title: "番茄钟",
  zone: "grid",
  defaultSpan: 1,
  create(container, ctx) {
    const head = el("div", "nh-card-head", container);
    el("div", "nh-card-title", head).textContent = "番茄钟";
    const body = el("div", "nh-pomodoro", container);
    const timeEl = el("div", "nh-pomodoro-time", body);
    const phaseEl = el("div", "nh-pomodoro-phase", body);
    const btnRow = el("div", "nh-pomodoro-btns", body);
    const startBtn = el("button", "nh-pomodoro-btn nh-pomodoro-start", btnRow);
    (0, import_obsidian11.setIcon)(startBtn, "lucide-play");
    startBtn.title = "开始";
    const resetBtn = el("button", "nh-icon-btn", btnRow);
    (0, import_obsidian11.setIcon)(resetBtn, "lucide-rotate-ccw");
    resetBtn.title = "重置";
    const statEl = el("div", "nh-pomodoro-stat", body);
    let phase = "idle";
    let remain = ctx.settings.pomodoro.workMinutes * 60;
    let timer = null;
    function saveLog(delta) {
      var _a;
      const log = ctx.settings.pomodoro.log;
      const key = todayKey();
      log[key] = ((_a = log[key]) != null ? _a : 0) + delta;
      const keys = Object.keys(log).sort();
      while (keys.length > 60) delete log[keys.shift()];
      void ctx.plugin.saveSettings(true);
    }
    let hlToday = 0;
    function renderStat() {
      var _a;
      const log = ctx.settings.pomodoro.log;
      const today = (_a = log[todayKey()]) != null ? _a : 0;
      hlToday = today;
      const ws = startOfWeek(/* @__PURE__ */ new Date()).getTime();
      let week = 0;
      for (const [k, v] of Object.entries(log)) {
        if ((/* @__PURE__ */ new Date(k + "T00:00:00")).getTime() >= ws) week += v;
      }
      statEl.textContent = `今日 🍅 × ${today} · 本周 × ${week}`;
    }
    function fmt(sec) {
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    function renderTime() {
      timeEl.textContent = fmt(Math.max(0, remain));
      phaseEl.textContent = phase === "work" ? "专注中" : phase === "break" ? "休息一下" : "番茄钟";
      timeEl.classList.toggle("is-running", phase !== "idle");
    }
    function setPhase(p) {
      phase = p;
      remain = (p === "break" ? ctx.settings.pomodoro.breakMinutes : ctx.settings.pomodoro.workMinutes) * 60;
      renderTime();
    }
    function stopTimer() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }
    function tick() {
      remain--;
      if (remain <= 0) {
        if (phase === "work") {
          saveLog(1);
          beep();
          new import_obsidian11.Notice("🍅 番茄完成，休息一下！");
          setPhase("break");
        } else {
          beep();
          new import_obsidian11.Notice("休息结束，开始下一个番茄？");
          setPhase("idle");
          stopTimer();
          startBtn.innerHTML = "";
          (0, import_obsidian11.setIcon)(startBtn, "lucide-play");
        }
        renderStat();
      }
      renderTime();
    }
    startBtn.addEventListener("click", () => {
      if (phase === "idle") setPhase("work");
      if (timer) {
        stopTimer();
        startBtn.innerHTML = "";
        (0, import_obsidian11.setIcon)(startBtn, "lucide-play");
      } else {
        timer = window.setInterval(tick, 1e3);
        startBtn.innerHTML = "";
        (0, import_obsidian11.setIcon)(startBtn, "lucide-pause");
      }
    });
    resetBtn.addEventListener("click", () => {
      stopTimer();
      setPhase("idle");
      startBtn.innerHTML = "";
      (0, import_obsidian11.setIcon)(startBtn, "lucide-play");
    });
    setPhase("idle");
    renderStat();
    const unsub = ctx.store.on("settings", renderStat);
    return {
      destroy() {
        stopTimer();
        unsub();
      },
      getHighlight: () => `今日 🍅 × ${hlToday}`
    };
  }
};

// src/widgets/recent-notes.ts
var recentNotesWidget = {
  id: "recentNotes",
  title: "最近编辑",
  zone: "grid",
  defaultSpan: 1,
  create(container, ctx) {
    const s = ctx.settings;
    const head = el("div", "nh-card-head", container);
    el("div", "nh-card-title", head).textContent = "最近编辑";
    const list = el("div", "nh-recent", container);
    let hlLatest = "";
    function render() {
      var _a, _b;
      list.empty();
      const exclude = new Set(
        [s.memoPath, s.todoPath, s.todoArchivePath, ...s.recentExcludeFolders].filter(Boolean)
      );
      const files = ctx.app.vault.getMarkdownFiles().filter((f) => !exclude.has(f.path) && ![...exclude].some((p) => !p.endsWith(".md") && f.path.startsWith(p + "/"))).sort((a, b) => b.stat.mtime - a.stat.mtime).slice(0, Math.max(1, s.recentCount));
      hlLatest = (_b = (_a = files[0]) == null ? void 0 : _a.basename) != null ? _b : "";
      if (!files.length) {
        el("div", "nh-empty-hint", list).textContent = "暂无记录";
        return;
      }
      for (const f of files) {
        const row = el("div", "nh-recent-row", list);
        const name = el("div", "nh-recent-name", row);
        name.textContent = f.basename;
        const time = el("div", "nh-recent-time", row);
        const d = new Date(f.stat.mtime);
        time.textContent = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(
          d.getMinutes()
        ).padStart(2, "0")}`;
        row.addEventListener("click", () => ctx.app.workspace.openLinkText(f.path, "", false));
      }
    }
    render();
    const unsub = ctx.store.on("settings", render);
    return {
      destroy() {
        unsub();
      },
      getHighlight: () => hlLatest ? `最近：${hlLatest}` : ""
    };
  }
};

// src/widgets/random-note.ts
var import_obsidian12 = require("obsidian");
var randomNoteWidget = {
  id: "randomNote",
  title: "手气不错",
  zone: "grid",
  defaultSpan: 1,
  create(container, ctx) {
    const s = ctx.settings;
    const head = el("div", "nh-card-head", container);
    el("div", "nh-card-title", head).textContent = "手气不错";
    const body = el("div", "nh-random", container);
    const btn = el("button", "nh-random-btn", body);
    (0, import_obsidian12.setIcon)(btn, "lucide-dices");
    const label = el("div", "nh-random-label", body);
    label.textContent = "随机打开一篇笔记";
    btn.addEventListener("click", () => {
      const exclude = new Set(
        [s.memoPath, s.todoPath, s.todoArchivePath, ...s.recentExcludeFolders].filter(Boolean)
      );
      const files = ctx.app.vault.getMarkdownFiles().filter(
        (f) => !exclude.has(f.path) && ![...exclude].some((p) => !p.endsWith(".md") && f.path.startsWith(p + "/"))
      );
      if (!files.length) return;
      const pick = files[Math.floor(Math.random() * files.length)];
      ctx.app.workspace.openLinkText(pick.path, "", false);
    });
  }
};

// src/widgets/on-this-day.ts
var onThisDayWidget = {
  id: "onThisDay",
  title: "历史上今天",
  zone: "grid",
  defaultSpan: 1,
  create(container, ctx) {
    const head = el("div", "nh-card-head", container);
    el("div", "nh-card-title", head).textContent = "历史上今天";
    const list = el("div", "nh-otd", container);
    const now = /* @__PURE__ */ new Date();
    const mmdd = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    let hlCount = 0;
    function render() {
      list.empty();
      const matches = [];
      for (const f of ctx.app.vault.getMarkdownFiles()) {
        const m = f.basename.match(/(\d{4})-\d{2}-\d{2}/);
        if (m && Number(m[1]) < now.getFullYear() && f.basename.includes(mmdd)) {
          matches.push({ file: f, year: Number(m[1]) });
        }
      }
      hlCount = matches.length;
      if (!matches.length) {
        el("div", "nh-empty-hint", list).textContent = "往年这一天没有笔记";
        return;
      }
      matches.sort((a, b) => b.year - a.year);
      for (const { file, year } of matches.slice(0, 6)) {
        const row = el("div", "nh-otd-row", list);
        const y = el("span", "nh-otd-year", row);
        y.textContent = String(year);
        const name = el("span", "nh-otd-name", row);
        name.textContent = file.basename.replace(/\d{4}-\d{2}-\d{2}\s*/, "");
        row.addEventListener("click", () => ctx.app.workspace.openLinkText(file.path, "", false));
      }
    }
    render();
    return {
      getHighlight: () => hlCount ? `${hlCount} 条回忆` : ""
    };
  }
};

// src/widgets/weread.ts
var import_obsidian13 = require("obsidian");
function fmtDuration(seconds) {
  if (!isFinite(seconds) || seconds <= 0) return "0 分钟";
  const h = Math.floor(seconds / 3600);
  const m = Math.round(seconds % 3600 / 60);
  return h > 0 ? `${h} 小时 ${m} 分钟` : `${m} 分钟`;
}
var wereadWidget = {
  id: "weread",
  title: "微信读书",
  zone: "grid",
  defaultSpan: 1,
  create(container, ctx) {
    const s = ctx.settings.weread;
    const head = el("div", "nh-card-head", container);
    el("div", "nh-card-title", head).textContent = "微信读书";
    const modeTag = el("span", "nh-card-count", head);
    modeTag.textContent = s.mode === "weekly" ? "本周" : "本月";
    const refresh = el("button", "nh-icon-btn", head);
    refresh.title = "刷新";
    (0, import_obsidian13.setIcon)(refresh, "lucide-refresh-cw");
    refresh.style.marginLeft = "auto";
    const body = el("div", "nh-weread", container);
    let hlTime = "";
    const hlModeLabel = s.mode === "weekly" ? "本周" : "本月";
    function hint(msg) {
      body.empty();
      el("div", "nh-empty-hint", body).textContent = msg;
    }
    async function load() {
      var _a;
      if (!s.apiKey) {
        hint("需要 API Key：weread.qq.com/r/weread-skills 生成后填入设置");
        return;
      }
      hint("加载中…");
      try {
        const cacheKey = `weread:${s.mode}`;
        let stat = ctx.plugin.apiCache.get(cacheKey, s.refreshMinutes);
        let shelf = ctx.plugin.apiCache.get(cacheKey + ":shelf", s.refreshMinutes);
        if (stat === void 0) {
          stat = await wereadCall(s.apiKey, "/readdata/detail", { mode: s.mode });
          ctx.plugin.apiCache.set(cacheKey, stat);
        }
        if (shelf === void 0) {
          shelf = await wereadCall(s.apiKey, "/shelf/sync");
          ctx.plugin.apiCache.set(cacheKey + ":shelf", shelf);
        }
        render(stat, shelf);
      } catch (e) {
        const stale = ctx.plugin.apiCache.getStale(`weread:${s.mode}`);
        if (stale) {
          render(stale.data, (_a = ctx.plugin.apiCache.getStale(`weread:${s.mode}:shelf`)) == null ? void 0 : _a.data);
          hint(`已显示缓存数据（刷新失败：${e.message}）`);
          return;
        }
        hint(`获取失败：${e.message}（请检查 API Key）`);
      }
    }
    function render(stat, shelf) {
      var _a, _b;
      body.empty();
      if (stat) {
        const summary = el("div", "nh-weread-summary", body);
        const main = el("div", "nh-weread-main", summary);
        el("span", "nh-weread-emoji", main).textContent = "📚";
        const time = el("span", "nh-weread-time", main);
        hlTime = fmtDuration((_a = stat.totalReadTime) != null ? _a : 0);
        time.textContent = hlTime;
        const meta = el("div", "nh-weread-meta", summary);
        const parts = [];
        if (stat.readDays != null) parts.push(`有效 ${stat.readDays} 天`);
        if (stat.dayAverageReadTime != null) parts.push(`日均 ${fmtDuration(stat.dayAverageReadTime)}`);
        if (stat.compare != null && stat.compare !== 0) {
          const pct = Math.round(stat.compare * 100);
          parts.push(`${pct >= 0 ? "↑" : "↓"}${Math.abs(pct)}%`);
        }
        meta.textContent = parts.join(" · ");
      }
      if (shelf == null ? void 0 : shelf.books) {
        const books = shelf.books.filter((b) => !b.secret).sort((a, b) => {
          var _a2, _b2;
          return ((_a2 = b.readUpdateTime) != null ? _a2 : 0) - ((_b2 = a.readUpdateTime) != null ? _b2 : 0);
        }).slice(0, Math.max(1, s.bookCount));
        if (books.length) {
          const list = el("div", "nh-weread-books", body);
          for (const b of books) {
            const row = el("div", "nh-weread-book", list);
            if (b.cover) {
              const img = el("img", "nh-weread-cover", row);
              img.src = b.cover;
              img.loading = "lazy";
              img.alt = "";
            }
            const info = el("div", "nh-weread-bookinfo", row);
            const title = el("div", "nh-weread-booktitle", info);
            title.textContent = (_b = b.title) != null ? _b : "";
            const author = el("div", "nh-weread-bookauthor", info);
            author.textContent = [b.author, b.finishReading ? "读完 ✓" : ""].filter(Boolean).join(" · ");
            if (b.deepLink) {
              row.addEventListener("click", () => window.open(b.deepLink, "_blank"));
            }
          }
        }
      }
    }
    refresh.addEventListener("click", () => void load());
    void load();
    const unsub = ctx.store.on("settings", () => void load());
    return {
      destroy() {
        unsub();
      },
      getHighlight: () => hlTime ? `${hlModeLabel} ${hlTime}` : ""
    };
  }
};

// src/widgets/weather.ts
var import_obsidian14 = require("obsidian");
var weatherWidget = {
  id: "weather",
  title: "天气",
  zone: "grid",
  defaultSpan: 1,
  create(container, ctx) {
    const w = ctx.settings.weather;
    const head = el("div", "nh-card-head", container);
    el("div", "nh-card-title", head).textContent = w.city || "天气";
    const refresh = el("button", "nh-icon-btn", head);
    refresh.title = "刷新";
    (0, import_obsidian14.setIcon)(refresh, "lucide-refresh-cw");
    refresh.style.marginLeft = "auto";
    const body = el("div", "nh-weather", container);
    let hl = "";
    function hint(msg) {
      body.empty();
      el("div", "nh-empty-hint", body).textContent = msg;
    }
    function render(data) {
      var _a, _b;
      body.empty();
      if (!(data == null ? void 0 : data.current)) {
        el("div", "nh-empty-hint", body).textContent = "暂无数据";
        return;
      }
      const code = Number((_a = data.current.weather_code) != null ? _a : -1);
      const [emoji, desc] = weatherInfo(code);
      const main = el("div", "nh-weather-main", body);
      el("span", "nh-weather-emoji", main).textContent = emoji;
      const temp = el("span", "nh-weather-temp", main);
      temp.textContent = `${Math.round(data.current.temperature_2m)}°`;
      const sub = el("div", "nh-weather-desc", body);
      sub.textContent = `${desc} · 风速 ${Math.round(data.current.wind_speed_10m)} km/h · 湿度 ${data.current.relative_humidity_2m}%`;
      hl = `${w.city} ${Math.round(data.current.temperature_2m)}° ${desc}`;
      if (Array.isArray((_b = data.daily) == null ? void 0 : _b.time)) {
        const daily = el("div", "nh-weather-daily", body);
        data.daily.time.forEach((day, i) => {
          var _a2, _b2, _c, _d;
          if (i >= 3) return;
          const [e2] = weatherInfo(Number((_b2 = (_a2 = data.daily.weather_code) == null ? void 0 : _a2[i]) != null ? _b2 : -1));
          const row = el("div", "nh-weather-day", daily);
          const dt = /* @__PURE__ */ new Date(day + "T00:00:00");
          const wd = "日一二三四五六"[dt.getDay()];
          el("span", "", row).textContent = i === 0 ? "今天" : `周${wd}`;
          el("span", "", row).textContent = e2;
          el("span", "", row).textContent = `${Math.round((_c = data.daily.temperature_2m_min) == null ? void 0 : _c[i])}~${Math.round(
            (_d = data.daily.temperature_2m_max) == null ? void 0 : _d[i]
          )}°`;
        });
      }
    }
    async function load(force = false) {
      const titleEl = head.querySelector(".nh-card-title");
      if (titleEl) titleEl.textContent = w.city || "天气";
      const cacheKey = "weather:current";
      if (!force) {
        const cached = ctx.plugin.apiCache.get(cacheKey, w.refreshMinutes || 60);
        if (cached !== void 0) {
          render(cached);
          return;
        }
      }
      hint("加载中…");
      try {
        const data = await fetchJson(buildWeatherUrl(w.lat, w.lon));
        ctx.plugin.apiCache.set(cacheKey, data);
        render(data);
      } catch (e) {
        const stale = ctx.plugin.apiCache.getStale(cacheKey);
        if (stale) {
          render(stale.data);
          hint(`已显示缓存（刷新失败：${e.message}）`);
          return;
        }
        hint(`天气获取失败：${e.message}`);
      }
    }
    refresh.addEventListener("click", () => void load(true));
    void load();
    const unsub = ctx.store.on("settings", () => void load());
    return {
      destroy() {
        unsub();
      },
      getHighlight: (wide) => hl ? wide ? hl : hl.slice(0, 16) : ""
    };
  }
};

// src/core/registry.ts
var MODULES = [
  mottoWidget,
  clockWidget,
  searchWidget,
  shortcutsWidget,
  statsWidget,
  memoWidget,
  todoWidget,
  calendarWidget,
  heatmapWidget,
  apicardsWidget,
  yearProgressWidget,
  countdownWidget,
  hitokotoWidget,
  pomodoroWidget,
  recentNotesWidget,
  randomNoteWidget,
  onThisDayWidget,
  wereadWidget,
  weatherWidget
];
var byId = new Map(MODULES.map((m) => [m.id, m]));
function getWidget(id) {
  return byId.get(id);
}
function allWidgets() {
  return MODULES;
}

// src/core/store.ts
var Store = class {
  constructor() {
    this.listeners = /* @__PURE__ */ new Map();
  }
  on(event, cb) {
    if (!this.listeners.has(event)) this.listeners.set(event, /* @__PURE__ */ new Set());
    this.listeners.get(event).add(cb);
    return () => {
      var _a;
      return (_a = this.listeners.get(event)) == null ? void 0 : _a.delete(cb);
    };
  }
  emit(event, payload) {
    var _a;
    (_a = this.listeners.get(event)) == null ? void 0 : _a.forEach((cb) => {
      try {
        cb(payload);
      } catch (e) {
        console.error("[module-homepage] listener error:", e);
      }
    });
  }
};

// src/core/storage.ts
var import_obsidian15 = require("obsidian");
var MEMO_TS_RE = /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2})\s+(.*)$/;
var TODO_RE = /^- \[( |x|X)\] (.*)$/;
var DUE_RE = /📅\s*(\d{4}-\d{2}-\d{2})/;
var DONE_RE = /✅\s*(\d{4}-\d{2}-\d{2})/;
var NoteStore = class _NoteStore {
  constructor(app, settings) {
    this.app = app;
    this.settings = settings;
  }
  // ---------- 基础 ----------
  stripFrontmatter(content) {
    if (content.startsWith("---\n")) {
      const end = content.indexOf("\n---\n", 4);
      if (end !== -1) {
        return { fm: content.slice(0, end + 5), body: content.slice(end + 5) };
      }
    }
    return { fm: "", body: content };
  }
  async ensureFile(path, heading) {
    const norm = (0, import_obsidian15.normalizePath)(path);
    const existing = this.app.vault.getAbstractFileByPath(norm);
    if (existing instanceof import_obsidian15.TFile) return existing;
    if (existing) return null;
    const folder = norm.includes("/") ? norm.slice(0, norm.lastIndexOf("/")) : "";
    if (folder) {
      try {
        await this.app.vault.createFolder(folder);
      } catch (e) {
      }
    }
    try {
      return await this.app.vault.create(norm, `# ${heading}

`);
    } catch (e) {
      console.error("[module-homepage] create file failed:", norm, e);
      return null;
    }
  }
  /**
   * 读取笔记内容。create=false 时文件不存在不创建（用于展示类读取，
   * 避免在设置里输入路径的每个字符都触发建文件/建文件夹）。
   */
  async read(path, heading, create = false) {
    const norm = (0, import_obsidian15.normalizePath)(path);
    let existing = this.app.vault.getAbstractFileByPath(norm);
    if (!(existing instanceof import_obsidian15.TFile)) {
      if (!create) return { file: null, content: "" };
      const file = await this.ensureFile(path, heading);
      if (!file) return { file: null, content: "" };
      existing = file;
    }
    const content = await this.app.vault.read(existing);
    return { file: existing, content };
  }
  /** 写入前备份，保留最近 backupCount 份 */
  async backup(file) {
    const count = this.settings().backupCount;
    if (!count) return;
    try {
      const dir = (file.path.includes("/") ? file.path.slice(0, file.path.lastIndexOf("/")) : "") + "/.backup";
      await this.app.vault.adapter.mkdir((0, import_obsidian15.normalizePath)(dir));
      const stamp = todayKey() + "-" + (/* @__PURE__ */ new Date()).toTimeString().slice(0, 8).replace(/:/g, "");
      const content = await this.app.vault.read(file);
      await this.app.vault.adapter.write((0, import_obsidian15.normalizePath)(`${dir}/${file.basename}-${stamp}.md`), content);
      const listing = await this.app.vault.adapter.list((0, import_obsidian15.normalizePath)(dir));
      const files = listing.files.filter((f) => f.startsWith((0, import_obsidian15.normalizePath)(`${dir}/${file.basename}-`))).sort();
      while (files.length > count) {
        await this.app.vault.adapter.remove(files.shift());
      }
    } catch (e) {
      console.warn("[module-homepage] backup failed:", e);
    }
  }
  async write(file, newContent) {
    await this.backup(file);
    await this.app.vault.process(file, () => newContent);
  }
  // ---------- 备忘录 ----------
  /** 在正文第一个空行之后插入一行（新条目置顶）；找不到空行则插在首行后 */
  static insertTop(body, line) {
    const lines = body.split("\n");
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim() === "") {
        lines.splice(i + 1, 0, line);
        return lines.join("\n");
      }
    }
    lines.splice(1, 0, line);
    return lines.join("\n");
  }
  parseMemos(content) {
    const { body } = this.stripFrontmatter(content);
    const items = [];
    for (const line of body.split("\n")) {
      const m = line.match(/^- (.+)$/);
      if (!m) continue;
      const raw = m[1];
      if (TODO_RE.test(line)) continue;
      const ts = raw.match(MEMO_TS_RE);
      if (ts) items.push({ raw, ts: ts[1], text: ts[2] });
      else items.push({ raw, ts: "", text: raw });
    }
    return items;
  }
  async readMemos() {
    const s = this.settings();
    const { content } = await this.read(s.memoPath, "备忘录");
    return this.parseMemos(content);
  }
  async addMemo(text) {
    const s = this.settings();
    const { file, content } = await this.read(s.memoPath, "备忘录", true);
    if (!file) return;
    const ts = /* @__PURE__ */ new Date();
    const stamp = `${ts.getFullYear()}-${String(ts.getMonth() + 1).padStart(2, "0")}-${String(
      ts.getDate()
    ).padStart(2, "0")} ${String(ts.getHours()).padStart(2, "0")}:${String(ts.getMinutes()).padStart(2, "0")}`;
    const { fm, body } = this.stripFrontmatter(content);
    const newContent = fm + _NoteStore.insertTop(body, `- ${stamp} ${text}`);
    await this.write(file, newContent);
  }
  async removeMemo(raw) {
    const s = this.settings();
    const { file, content } = await this.read(s.memoPath, "备忘录");
    if (!file) return;
    const lines = content.split("\n");
    const idx = lines.indexOf(`- ${raw}`);
    if (idx !== -1) lines.splice(idx, 1);
    await this.write(file, lines.join("\n"));
  }
  // ---------- 待办 ----------
  parseTodos(content) {
    const { body } = this.stripFrontmatter(content);
    const items = [];
    for (const line of body.split("\n")) {
      const m = line.match(TODO_RE);
      if (!m) continue;
      const raw = m[2];
      const due = raw.match(DUE_RE);
      const done = raw.match(DONE_RE);
      items.push({
        raw,
        done: m[1].toLowerCase() === "x",
        text: raw.replace(DUE_RE, "").replace(DONE_RE, "").trim(),
        due: due ? due[1] : "",
        doneDate: done ? done[1] : ""
      });
    }
    return items;
  }
  async readTodos() {
    const s = this.settings();
    const { content } = await this.read(s.todoPath, "待办");
    return this.parseTodos(content);
  }
  async addTodo(text, due) {
    const s = this.settings();
    const { file, content } = await this.read(s.todoPath, "待办", true);
    if (!file) return;
    let line = `- [ ] ${text}`;
    if (due) line += ` 📅 ${due}`;
    const { fm, body } = this.stripFrontmatter(content);
    const newContent = fm + _NoteStore.insertTop(body, line);
    await this.write(file, newContent);
  }
  async setTodoDone(item, done) {
    const s = this.settings();
    const { file, content } = await this.read(s.todoPath, "待办");
    if (!file) return;
    const lines = content.split("\n");
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(TODO_RE);
      if (m && m[2] === item.raw) {
        let raw = item.raw.replace(DONE_RE, "").trim();
        if (done) {
          raw += ` ✅ ${todayKey()}`;
          lines[i] = `- [x] ${raw}`;
        } else {
          lines[i] = `- [ ] ${raw}`;
        }
        break;
      }
    }
    await this.write(file, lines.join("\n"));
  }
  /** 直接删除一条待办行（无论完成与否） */
  async removeTodoRaw(raw) {
    const s = this.settings();
    const { file, content } = await this.read(s.todoPath, "待办");
    if (!file) return;
    const lines = content.split("\n");
    const plain = raw.replace(DONE_RE, "").trim();
    let idx = lines.findIndex((l) => l === `- [ ] ${raw}` || l === `- [x] ${raw}` || l === `- [X] ${raw}`);
    if (idx === -1 && plain !== raw) {
      idx = lines.findIndex((l) => l.endsWith(plain) && TODO_RE.test(l));
    }
    if (idx !== -1) lines.splice(idx, 1);
    await this.write(file, lines.join("\n"));
  }
  /** 把已完成的待办移入归档文件，返回归档条数 */
  async archiveDone() {
    const s = this.settings();
    const { file, content } = await this.read(s.todoPath, "待办");
    if (!file) return 0;
    const lines = content.split("\n");
    const keep = [];
    const archived = [];
    for (const line of lines) {
      const m = line.match(TODO_RE);
      if (m && m[1].toLowerCase() === "x") archived.push(line);
      else keep.push(line);
    }
    if (!archived.length) return 0;
    await this.write(file, keep.join("\n"));
    if (s.todoArchivePath) {
      const af = await this.ensureFile(s.todoArchivePath, "已完成归档");
      if (af) {
        const ac = await this.app.vault.read(af);
        await this.app.vault.process(af, () => ac.trimEnd() + "\n" + archived.join("\n") + "\n");
      }
    }
    return archived.length;
  }
  /** 统计最近 n 天每天完成的待办数（含归档） */
  async todoDoneByDay(days) {
    var _a;
    const map = /* @__PURE__ */ new Map();
    const s = this.settings();
    const files = [s.todoPath, s.todoArchivePath];
    for (const p of files) {
      if (!p) continue;
      const f = this.app.vault.getAbstractFileByPath((0, import_obsidian15.normalizePath)(p));
      if (!(f instanceof import_obsidian15.TFile)) continue;
      const content = await this.app.vault.read(f);
      for (const item of this.parseTodos(content)) {
        if (item.doneDate) map.set(item.doneDate, ((_a = map.get(item.doneDate)) != null ? _a : 0) + 1);
      }
    }
    return map;
  }
};

// src/core/empty-state.ts
var import_obsidian17 = require("obsidian");

// src/core/renderer.ts
var import_obsidian16 = require("obsidian");
var sessionCollapsed = /* @__PURE__ */ new Map();
var DashboardRoot = class _DashboardRoot {
  constructor(container, plugin, mode) {
    this.plugin = plugin;
    this.mode = mode;
    this.instances = [];
    this.onSettingsChanged = debounce(() => {
      if (!this.rootEl.isConnected) return;
      this.rebuild();
    }, 150);
    const settings = plugin.settings;
    this.ctx = {
      plugin,
      app: plugin.app,
      settings,
      store: plugin.store,
      rebuild: () => this.rebuild(),
      mode
    };
    this.rootEl = el("div", "nh-root", container);
    this.rootEl.dataset.mode = mode;
    this.applyAppearance(settings);
    this.renderLayout(settings);
    this.unsub = plugin.store.on("settings", () => this.onSettingsChanged());
  }
  static mount(container, plugin, mode) {
    return new _DashboardRoot(container, plugin, mode);
  }
  destroy() {
    var _a, _b;
    (_a = this.unsub) == null ? void 0 : _a.call(this);
    for (const inst of this.instances) {
      try {
        (_b = inst.destroy) == null ? void 0 : _b.call(inst);
      } catch (e) {
        console.error("[module-homepage] widget destroy error:", e);
      }
    }
    this.instances = [];
    this.rootEl.remove();
  }
  rebuild() {
    var _a;
    for (const inst of this.instances) {
      try {
        (_a = inst.destroy) == null ? void 0 : _a.call(inst);
      } catch (e) {
      }
    }
    this.instances = [];
    this.rootEl.empty();
    const settings = this.plugin.settings;
    this.applyAppearance(settings);
    this.renderLayout(settings);
  }
  /** 外观变量全部由主题变量派生，保证任何主题/明暗模式下成立 */
  applyAppearance(s) {
    var _a;
    const style = this.rootEl.style;
    this.rootEl.dataset.glass = s.glassEnabled ? "1" : "0";
    style.setProperty("--nh-accent", s.accentColor || "var(--interactive-accent)");
    style.setProperty(
      "--nh-surface",
      `color-mix(in srgb, var(--background-secondary) ${s.surfaceOpacity}%, transparent)`
    );
    style.setProperty("--nh-radius", `calc(var(--radius-l) * ${s.radiusScale})`);
    if (s.fontScale !== 1) style.setProperty("zoom", String(s.fontScale));
    else style.removeProperty("zoom");
    const oldBg = this.rootEl.querySelector(":scope > .nh-bg");
    const bgUrl = this.resolveBgUrl(s.bgImage);
    if (bgUrl) {
      let bg = oldBg;
      if (!bg) {
        bg = el("div", "nh-bg", this.rootEl);
      }
      bg.style.backgroundImage = `url("${bgUrl}")`;
      bg.style.filter = s.bgBlur ? `blur(${s.bgBlur}px)` : "";
      let scrim = this.rootEl.querySelector(":scope > .nh-bg-scrim");
      if (!scrim) scrim = el("div", "nh-bg-scrim", this.rootEl);
      scrim.style.background = `rgba(0,0,0,${s.bgDim / 100 * 0.85})`;
    } else {
      oldBg == null ? void 0 : oldBg.remove();
      (_a = this.rootEl.querySelector(":scope > .nh-bg-scrim")) == null ? void 0 : _a.remove();
    }
  }
  resolveBgUrl(path) {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    const f = this.plugin.app.vault.getAbstractFileByPath((0, import_obsidian16.normalizePath)(path));
    if (f instanceof import_obsidian16.TFile) return this.plugin.app.vault.getResourcePath(f);
    return "";
  }
  renderLayout(s) {
    const scroll = el("div", "nh-scroll", this.rootEl);
    const hero = el("div", "nh-hero", scroll);
    const grid = el("div", "nh-grid", scroll);
    for (const item of s.layout) {
      if (!item.enabled) continue;
      const mod = getWidget(item.id);
      if (!mod) continue;
      if (mod.fixed) {
        const host = el("div", `nh-hero-item nh-w-${mod.id}`, hero);
        const inst = mod.create(host, this.ctx);
        if (inst) this.instances.push(inst);
      } else {
        const isHalf = item.span <= 1;
        const widthCls = isHalf ? "nh-span-half" : "nh-span-full";
        const host = el("div", `nh-card nh-grid-item ${widthCls} nh-w-${mod.id}`, grid);
        const inst = mod.create(host, this.ctx);
        if (inst) this.instances.push(inst);
        this.setupCollapse(host, mod.id, inst != null ? inst : void 0, !isHalf);
      }
    }
    if (!grid.childElementCount) grid.style.display = "none";
    else grid.style.display = "";
  }
  /**
   * 卡片收缩：默认只显示标题 + highlight（各模块提供的核心信息），
   * 点标题展开、再点收回。状态记录在 sessionCollapsed，布局重建后保持。
   */
  setupCollapse(host, id, inst, wide = false) {
    var _a;
    const head = host.querySelector(":scope > .nh-card-head");
    if (!head) return;
    host.addClass("nh-collapsible");
    head.addClass("is-clickable");
    const widget = inst;
    const highlight = el("span", "nh-card-highlight", head);
    const chevron = el("span", "nh-card-chevron", head);
    (0, import_obsidian16.setIcon)(chevron, "lucide-chevron-down");
    let collapsed = (_a = sessionCollapsed.get(id)) != null ? _a : true;
    const apply = () => {
      var _a2, _b;
      host.classList.toggle("is-collapsed", collapsed);
      chevron.classList.toggle("is-open", !collapsed);
      highlight.textContent = collapsed ? (_b = (_a2 = widget == null ? void 0 : widget.getHighlight) == null ? void 0 : _a2.call(widget, wide)) != null ? _b : "" : "";
    };
    apply();
    if (collapsed && (widget == null ? void 0 : widget.getHighlight)) {
      window.setTimeout(() => {
        var _a2, _b;
        if (host.isConnected && collapsed) {
          highlight.textContent = (_b = (_a2 = widget.getHighlight) == null ? void 0 : _a2.call(widget, wide)) != null ? _b : "";
        }
      }, 350);
    }
    head.addEventListener("click", (e) => {
      const t = e.target;
      if (t.closest("button, input, select, a")) return;
      collapsed = !collapsed;
      sessionCollapsed.set(id, collapsed);
      apply();
    });
  }
};

// src/core/empty-state.ts
var EmptyStateManager = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.managed = /* @__PURE__ */ new Map();
    this.warnedConflict = false;
    this.unsubSettings = null;
    this.initTimers = [];
    this.active = false;
    this.scheduleScan = debounce(() => {
      if (this.active) this.scan();
    }, 120);
  }
  activate() {
    this.active = true;
    this.plugin.registerEvent(this.plugin.app.workspace.on("layout-change", this.scheduleScan));
    this.plugin.registerEvent(this.plugin.app.workspace.on("active-leaf-change", this.scheduleScan));
    this.plugin.registerEvent(this.plugin.app.workspace.on("css-change", this.scheduleScan));
    this.plugin.registerEvent(this.plugin.app.workspace.on("file-open", this.scheduleScan));
    this.unsubSettings = this.plugin.store.on("settings", () => this.scheduleScan());
    this.initTimers.push(
      window.setTimeout(() => this.active && this.scan(), 400),
      window.setTimeout(() => this.active && this.scan(), 1500)
    );
  }
  deactivate() {
    var _a;
    this.active = false;
    (_a = this.unsubSettings) == null ? void 0 : _a.call(this);
    this.unsubSettings = null;
    for (const id of this.initTimers) window.clearTimeout(id);
    this.initTimers = [];
    for (const host of [...this.managed.keys()]) this.release(host);
    this.managed.clear();
  }
  scan() {
    if (!this.plugin.settings.takeoverNewTab) {
      this.deactivate();
      return;
    }
    const leaves = [];
    this.plugin.app.workspace.iterateAllLeaves((leaf) => {
      try {
        if (leaf.view && leaf.view.getViewType() === "empty") leaves.push(leaf);
      } catch (e) {
      }
    });
    const seen = /* @__PURE__ */ new Set();
    for (const leaf of leaves) {
      const containerEl = leaf.view.containerEl;
      if (!containerEl || !containerEl.isConnected) continue;
      const host = containerEl.querySelector(".empty-state-container") || containerEl.querySelector(".empty-state");
      if (!host) continue;
      seen.add(host);
      this.ensureManaged(host);
    }
    for (const [host, entry] of [...this.managed]) {
      if (!seen.has(host) || !host.isConnected || !entry.mountEl.isConnected) this.release(host);
    }
  }
  ensureManaged(host) {
    if (this.managed.has(host)) return;
    if (host.classList.contains("about-blank-managed") || host.querySelector(".about-blank-button-container")) {
      if (!this.warnedConflict) {
        this.warnedConflict = true;
        new import_obsidian17.Notice(
          "Module Homepage：检测到 Custom About Blank 也在接管新标签页，请停用其中一个，否则会互相覆盖。",
          1e4
        );
      }
      return;
    }
    host.classList.add("nh-managed");
    if (!this.plugin.settings.hideNativeActions) host.classList.add("nh-keep-native");
    const mountEl = el("div", "nh-mount", host);
    const root = DashboardRoot.mount(mountEl, this.plugin, "empty");
    const observer = new MutationObserver(() => {
      if (!host.isConnected) {
        observer.disconnect();
        return;
      }
      if (!mountEl.isConnected && this.managed.has(host)) {
        this.release(host);
        this.scheduleScan();
      }
    });
    observer.observe(host, { childList: true, subtree: true });
    this.managed.set(host, { host, mountEl, root, observer });
  }
  release(host) {
    const entry = this.managed.get(host);
    if (!entry) return;
    entry.observer.disconnect();
    try {
      entry.root.destroy();
    } catch (e) {
    }
    entry.mountEl.remove();
    host.classList.remove("nh-managed", "nh-keep-native");
    this.managed.delete(host);
  }
};

// src/core/view.ts
var import_obsidian18 = require("obsidian");
var VIEW_TYPE_MODULE_HOMEPAGE = "module-homepage-view";
var HomepageView = class extends import_obsidian18.ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.root = null;
    this.plugin = plugin;
  }
  getViewType() {
    return VIEW_TYPE_MODULE_HOMEPAGE;
  }
  getDisplayText() {
    return "主页";
  }
  getIcon() {
    return "lucide-house";
  }
  async onOpen() {
    this.contentEl.addClass("nh-view-host");
    this.root = DashboardRoot.mount(this.contentEl, this.plugin, "view");
  }
  async onClose() {
    var _a;
    (_a = this.root) == null ? void 0 : _a.destroy();
    this.root = null;
  }
};

// src/settings.ts
var import_obsidian20 = require("obsidian");

// src/module-settings.ts
var import_obsidian19 = require("obsidian");
var MODULE_HAS_SETTINGS = [
  "motto",
  "clock",
  "memo",
  "todo",
  "calendar",
  "stats",
  "heatmap",
  "countdown",
  "pomodoro",
  "recentNotes",
  "randomNote",
  "weather",
  "apicards"
];
var BUILDERS = {
  // ---------------- 格言 ----------------
  motto: (c, plugin, save) => {
    new import_obsidian19.Setting(c).setName("格言内容").setDesc("显示在时钟上方的一句话，留空则不显示").addTextArea((t) => {
      t.setValue(plugin.settings.mottoText);
      t.inputEl.rows = 2;
      t.onChange((v) => {
        plugin.settings.mottoText = v.trim();
        save();
      });
      return t;
    });
  },
  // ---------------- 时钟 ----------------
  clock: (c, plugin, save) => {
    new import_obsidian19.Setting(c).setName("24 小时制").addToggle(
      (t) => t.setValue(plugin.settings.clock24h).onChange((v) => {
        plugin.settings.clock24h = v;
        save();
      })
    );
    new import_obsidian19.Setting(c).setName("显示秒").addToggle(
      (t) => t.setValue(plugin.settings.clockSeconds).onChange((v) => {
        plugin.settings.clockSeconds = v;
        save();
      })
    );
    new import_obsidian19.Setting(c).setName("显示问候语").addToggle(
      (t) => t.setValue(plugin.settings.greetingEnabled).onChange((v) => {
        plugin.settings.greetingEnabled = v;
        save();
      })
    );
    new import_obsidian19.Setting(c).setName("显示农历").addToggle(
      (t) => t.setValue(plugin.settings.lunarEnabled).onChange((v) => {
        plugin.settings.lunarEnabled = v;
        save();
      })
    );
  },
  // ---------------- 备忘录 ----------------
  memo: (c, plugin, save) => {
    new import_obsidian19.Setting(c).setName("存档路径").setDesc("备忘写入的 markdown 笔记；保存后会自动创建文件").addText(
      (t) => t.setValue(plugin.settings.memoPath).onChange((v) => {
        plugin.settings.memoPath = v.trim() || "Dashboard/备忘录.md";
        save();
      })
    );
    new import_obsidian19.Setting(c).setName("主页最多显示条数").addSlider(
      (s) => s.setLimits(3, 20, 1).setValue(plugin.settings.memoMaxVisible).setDynamicTooltip().onChange((v) => {
        plugin.settings.memoMaxVisible = v;
        save();
      })
    );
  },
  // ---------------- 待办 ----------------
  todo: (c, plugin, save) => {
    new import_obsidian19.Setting(c).setName("存档路径").addText(
      (t) => t.setValue(plugin.settings.todoPath).onChange((v) => {
        plugin.settings.todoPath = v.trim() || "Dashboard/待办.md";
        save();
      })
    );
    new import_obsidian19.Setting(c).setName("归档文件").setDesc("已完成待办的归档去处，如 Dashboard/归档.md").addText(
      (t) => t.setValue(plugin.settings.todoArchivePath).onChange((v) => {
        plugin.settings.todoArchivePath = v.trim();
        save();
      })
    );
    new import_obsidian19.Setting(c).setName("自动归档").setDesc("完成日期早于今天的已完成待办自动移入归档文件").addToggle(
      (t) => t.setValue(plugin.settings.todoAutoArchive).onChange((v) => {
        plugin.settings.todoAutoArchive = v;
        save();
      })
    );
  },
  // ---------------- 日历 ----------------
  calendar: (c, plugin, save) => {
    new import_obsidian19.Setting(c).setName("点击日期打开/创建日记").setDesc("依据 vault 内已有的日期命名笔记（YYYY-MM-DD）推断日记目录").addToggle(
      (t) => t.setValue(plugin.settings.calendarOpenDaily).onChange((v) => {
        plugin.settings.calendarOpenDaily = v;
        save();
      })
    );
  },
  // ---------------- 统计 ----------------
  stats: (c, plugin, save) => {
    new import_obsidian19.Setting(c).setName("折线图天数").addDropdown(
      (d) => d.addOptions({ "14": "14 天", "30": "30 天", "90": "90 天" }).setValue(String(plugin.settings.statChartDays)).onChange((v) => {
        plugin.settings.statChartDays = Number(v);
        save();
      })
    );
  },
  // ---------------- 热力图 ----------------
  heatmap: (c, plugin, save) => {
    new import_obsidian19.Setting(c).setName("周数").addSlider(
      (s) => s.setLimits(8, 52, 2).setValue(plugin.settings.heatmapWeeks).setDynamicTooltip().onChange((v) => {
        plugin.settings.heatmapWeeks = v;
        save();
      })
    );
    new import_obsidian19.Setting(c).setName("数据源").addDropdown(
      (d) => d.addOptions({ ctime: "创建时间", mtime: "修改时间" }).setValue(plugin.settings.heatmapSource).onChange((v) => {
        plugin.settings.heatmapSource = v;
        save();
      })
    );
  },
  // ---------------- 倒计时 ----------------
  countdown: (c, plugin, save, rerender) => {
    plugin.settings.countdowns.forEach((cd, idx) => {
      const s = new import_obsidian19.Setting(c).setName(cd.name || "未命名").setDesc(cd.date);
      s.addButton(
        (b) => b.setButtonText("编辑").onClick(async () => {
          const edited = await editCountdownModal(plugin.app, cd);
          if (edited) {
            plugin.settings.countdowns[idx] = edited;
            await plugin.saveSettings();
            rerender();
          }
        })
      );
      s.addExtraButton(
        (b) => b.setIcon("trash-2").setTooltip("删除").onClick(async () => {
          plugin.settings.countdowns.splice(idx, 1);
          await plugin.saveSettings();
          rerender();
        })
      );
    });
    new import_obsidian19.Setting(c).addButton(
      (b) => b.setButtonText("添加倒计时").setCta().onClick(async () => {
        const created = await editCountdownModal(plugin.app, { id: uid(), name: "", date: "" });
        if (created) {
          plugin.settings.countdowns.push(created);
          await plugin.saveSettings();
          rerender();
        }
      })
    );
  },
  // ---------------- 番茄钟 ----------------
  pomodoro: (c, plugin, save) => {
    new import_obsidian19.Setting(c).setName("专注时长（分钟）").addSlider(
      (s) => s.setLimits(5, 90, 5).setValue(plugin.settings.pomodoro.workMinutes).setDynamicTooltip().onChange((v) => {
        plugin.settings.pomodoro.workMinutes = v;
        save();
      })
    );
    new import_obsidian19.Setting(c).setName("休息时长（分钟）").addSlider(
      (s) => s.setLimits(1, 30, 1).setValue(plugin.settings.pomodoro.breakMinutes).setDynamicTooltip().onChange((v) => {
        plugin.settings.pomodoro.breakMinutes = v;
        save();
      })
    );
  },
  // ---------------- 最近编辑 ----------------
  recentNotes: (c, plugin, save) => {
    excludeSetting(c, plugin, save);
    new import_obsidian19.Setting(c).setName("显示条数").addSlider(
      (s) => s.setLimits(3, 15, 1).setValue(plugin.settings.recentCount).setDynamicTooltip().onChange((v) => {
        plugin.settings.recentCount = v;
        save();
      })
    );
  },
  // ---------------- 手气不错 ----------------
  randomNote: (c, plugin, save) => {
    excludeSetting(c, plugin, save);
  },
  // ---------------- 天气 ----------------
  weather: (c, plugin, save) => {
    const w = plugin.settings.weather;
    const citySetting = new import_obsidian19.Setting(c).setName("城市").setDesc("输入城市名搜索，点击结果自动定位（Open-Meteo 地理编码，免费无 Key）").addText((t) => {
      t.setValue(w.city).setPlaceholder("如：上海");
      const search = debounce(async () => {
        results.empty();
        const q = t.inputEl.value.trim();
        if (q.length < 1 || q === w.city) return;
        const loading = results.createEl("div", { cls: "nh-empty-hint", text: "搜索中…" });
        try {
          const list = await geocodeCity(q);
          loading.remove();
          for (const r of list) {
            const row = results.createEl("div", { cls: "nh-city-row" });
            row.createEl("span", { text: r.name });
            row.createEl("span", { cls: "nh-city-meta", text: [r.admin1, r.country].filter(Boolean).join(" · ") });
            row.addEventListener("click", () => {
              w.city = r.name;
              w.lat = r.lat;
              w.lon = r.lon;
              t.setValue(r.name);
              results.empty();
              new import_obsidian19.Notice(`已定位：${[r.name, r.admin1, r.country].filter(Boolean).join(" · ")}`);
              save();
            });
          }
          if (!list.length) results.createEl("div", { cls: "nh-empty-hint", text: "没有匹配的城市" });
        } catch (e) {
          loading.textContent = `搜索失败：${e.message}`;
        }
      }, 500);
      t.inputEl.addEventListener("input", search);
      return t;
    });
    const results = citySetting.settingEl.createDiv({ cls: "nh-city-results" });
    new import_obsidian19.Setting(c).setName("刷新间隔（分钟）").addSlider(
      (s) => s.setLimits(15, 240, 15).setValue(w.refreshMinutes || 60).setDynamicTooltip().onChange((v) => {
        w.refreshMinutes = v;
        save();
      })
    );
  },
  // ---------------- 外部数据 ----------------
  apicards: (c, plugin, save, rerender) => {
    const desc = c.createEl("p", {
      text: "每一张卡片 = 一个 JSON 接口 + 一条展示规则。例：URL 填 https://api.github.com/repos/obsidianmd/obsidian-releases，取值路径 stargazers_count，即显示 Star 数。默认的示例卡可直接编辑改造。"
    });
    desc.addClass("setting-item-description");
    plugin.settings.apiCards.forEach((card, idx) => {
      new import_obsidian19.Setting(c).setName(card.name || "未命名卡片").setDesc(card.url).addButton(
        (b) => b.setButtonText("编辑").onClick(() => {
          new ApiCardEditModal(plugin, card, false, rerender).open();
        })
      ).addExtraButton(
        (b) => b.setIcon("arrow-up").setTooltip("上移").onClick(async () => {
          if (idx > 0) {
            const list = plugin.settings.apiCards;
            [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
            await plugin.saveSettings();
            rerender();
          }
        })
      ).addExtraButton(
        (b) => b.setIcon("trash-2").setTooltip("删除").onClick(async () => {
          plugin.settings.apiCards.splice(idx, 1);
          await plugin.saveSettings();
          rerender();
        })
      );
    });
    new import_obsidian19.Setting(c).addButton(
      (b) => b.setButtonText("添加卡片").setCta().onClick(() => {
        const card = {
          id: uid(),
          name: "",
          icon: "lucide-braces",
          url: "",
          headers: {},
          jsonPath: "",
          template: "",
          listMode: false,
          itemTemplate: "",
          listLimit: 5,
          refreshMinutes: 30
        };
        new ApiCardEditModal(plugin, card, true, rerender).open();
      })
    );
  }
};
function excludeSetting(c, plugin, save) {
  new import_obsidian19.Setting(c).setName("排除目录").setDesc("逗号分隔；这些目录不参与该模块").addText(
    (t) => t.setValue(plugin.settings.recentExcludeFolders.join(", ")).setPlaceholder("Dashboard, templates").onChange((v) => {
      plugin.settings.recentExcludeFolders = v.split(",").map((x) => x.trim()).filter(Boolean);
      save();
    })
  );
}
function openModuleSettings(plugin, id) {
  var _a, _b;
  const builder = BUILDERS[id];
  if (!builder) {
    new import_obsidian19.Notice("该模块没有独立设置");
    return;
  }
  const title = (_b = (_a = allWidgets().find((m) => m.id === id)) == null ? void 0 : _a.title) != null ? _b : id;
  const modal = new import_obsidian19.Modal(plugin.app);
  modal.contentEl.addClass("nh-modal");
  const build = () => {
    modal.contentEl.empty();
    modal.contentEl.createEl("h3", { text: `${title} 设置` });
    const container = modal.contentEl.createDiv("nh-module-settings");
    const save = debounce(() => void plugin.saveSettings(), 400);
    builder(container, plugin, save, build);
  };
  build();
  modal.open();
}
var ApiCardEditModal = class extends import_obsidian19.Modal {
  constructor(plugin, card, isNew, onDone) {
    super(plugin.app);
    this.plugin = plugin;
    this.card = card;
    this.isNew = isNew;
    this.onDone = onDone;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.addClass("nh-modal");
    const card = this.card;
    new import_obsidian19.Setting(contentEl).setName("名称").addText((t) => t.setValue(card.name).onChange((v) => card.name = v.trim()));
    new import_obsidian19.Setting(contentEl).setName("图标 (lucide)").setDesc("如 lucide-cloud-sun").addText((t) => t.setValue(card.icon).onChange((v) => card.icon = v.trim()));
    new import_obsidian19.Setting(contentEl).setName("接口 URL").addText((t) => t.setValue(card.url).onChange((v) => card.url = v.trim()));
    new import_obsidian19.Setting(contentEl).setName("请求头 (JSON)").setDesc('如 {"Authorization":"Bearer xxx"}，留空则不带').addTextArea((t) => {
      t.setValue(Object.keys(card.headers).length ? JSON.stringify(card.headers, null, 1) : "");
      t.onChange((v) => {
        try {
          card.headers = v.trim() ? JSON.parse(v) : {};
        } catch (e) {
        }
      });
      return t;
    });
    new import_obsidian19.Setting(contentEl).setName("启用列表模式").addToggle((t) => t.setValue(card.listMode).onChange((v) => card.listMode = v));
    new import_obsidian19.Setting(contentEl).setName("取值路径").setDesc("点号路径；列表模式应指向数组，普通模式指向要展示的值，留空取整个响应").addText((t) => t.setValue(card.jsonPath).onChange((v) => card.jsonPath = v.trim()));
    new import_obsidian19.Setting(contentEl).setName(card.listMode ? "单条模板" : "展示模板").setDesc("用 {{路径}} 取值，如 {{current.temperature_2m}}°C / ⭐ {{stargazers_count}}").addText(
      (t) => t.setValue(card.listMode ? card.itemTemplate : card.template).onChange((v) => {
        if (card.listMode) card.itemTemplate = v;
        else card.template = v;
      })
    );
    new import_obsidian19.Setting(contentEl).setName("列表最多条数").addSlider(
      (s) => s.setLimits(1, 20, 1).setValue(card.listLimit).setDynamicTooltip().onChange((v) => card.listLimit = v)
    );
    new import_obsidian19.Setting(contentEl).setName("自动刷新间隔（分钟）").addSlider(
      (s) => s.setLimits(1, 240, 1).setValue(card.refreshMinutes).setDynamicTooltip().onChange((v) => card.refreshMinutes = v)
    );
    new import_obsidian19.Setting(contentEl).addButton(
      (b) => b.setButtonText("保存").setCta().onClick(async () => {
        if (!card.name) card.name = "未命名卡片";
        if (!card.url) {
          new import_obsidian19.Notice("请填写接口 URL");
          return;
        }
        if (this.isNew) this.plugin.settings.apiCards.push(card);
        await this.plugin.saveSettings();
        this.close();
      })
    );
  }
  onClose() {
    this.contentEl.empty();
    this.onDone();
  }
};

// src/settings.ts
var ModuleHomepageSettingTab = class extends import_obsidian20.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    var _a;
    const { containerEl } = this;
    containerEl.empty();
    try {
      this.render(containerEl);
    } catch (e) {
      containerEl.empty();
      containerEl.createEl("h3", { text: "Module Homepage 设置渲染出错" });
      const pre = containerEl.createEl("pre");
      pre.setText(String((_a = e == null ? void 0 : e.stack) != null ? _a : e));
      pre.style.whiteSpace = "pre-wrap";
    }
  }
  render(c) {
    this.renderAppearance(c);
    this.renderModules(c);
    this.renderMisc(c);
  }
  // ---------------- 外观 ----------------
  renderAppearance(c) {
    c.createEl("h3", { text: "接管与背景" });
    new import_obsidian20.Setting(c).setName("接管新标签页").setDesc("关闭后主页只作为命令/侧栏打开的视图，新标签页恢复原生样式").addToggle(
      (t) => t.setValue(this.plugin.settings.takeoverNewTab).onChange(async (v) => {
        this.plugin.settings.takeoverNewTab = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian20.Setting(c).setName("隐藏原生新标签页元素").setDesc("接管后隐藏原生标题和按钮；关闭则与主页内容并列显示").addToggle(
      (t) => t.setValue(this.plugin.settings.hideNativeActions).onChange(async (v) => {
        this.plugin.settings.hideNativeActions = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian20.Setting(c).setName("背景图片").setDesc("vault 内路径（如 pictures/bg.jpg）或 http(s) 图片链接，留空则无背景").addText((t) => {
      const commit = debounce(async () => {
        await this.plugin.saveSettings();
      }, 600);
      t.setValue(this.plugin.settings.bgImage).onChange((v) => {
        this.plugin.settings.bgImage = v.trim();
        commit();
      });
      return t;
    });
    new import_obsidian20.Setting(c).setName("背景压暗").addSlider(
      (s) => s.setLimits(0, 100, 5).setValue(this.plugin.settings.bgDim).setDynamicTooltip().onChange(async (v) => {
        this.plugin.settings.bgDim = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian20.Setting(c).setName("背景模糊 (px)").addSlider(
      (s) => s.setLimits(0, 30, 1).setValue(this.plugin.settings.bgBlur).setDynamicTooltip().onChange(async (v) => {
        this.plugin.settings.bgBlur = v;
        await this.plugin.saveSettings();
      })
    );
    c.createEl("h3", { text: "卡片与配色" });
    new import_obsidian20.Setting(c).setName("强调色").setDesc("留空跟随当前主题；图表、链接、高亮都会使用它").addText((t) => {
      t.setValue(this.plugin.settings.accentColor || "#6c5ce7");
      t.inputEl.type = "color";
      t.inputEl.addEventListener("change", async () => {
        this.plugin.settings.accentColor = t.inputEl.value;
        await this.plugin.saveSettings();
      });
      return t;
    }).addExtraButton(
      (b) => b.setIcon("eraser").setTooltip("恢复跟随主题").onClick(async () => {
        this.plugin.settings.accentColor = "";
        await this.plugin.saveSettings();
        this.display();
      })
    );
    new import_obsidian20.Setting(c).setName("卡片不透明度 %").addSlider(
      (s) => s.setLimits(0, 100, 5).setValue(this.plugin.settings.surfaceOpacity).setDynamicTooltip().onChange(async (v) => {
        this.plugin.settings.surfaceOpacity = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian20.Setting(c).setName("毛玻璃效果").setDesc("卡片背景模糊，适合搭配背景图片").addToggle(
      (t) => t.setValue(this.plugin.settings.glassEnabled).onChange(async (v) => {
        this.plugin.settings.glassEnabled = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian20.Setting(c).setName("圆角缩放").addSlider(
      (s) => s.setLimits(0.4, 2, 0.1).setValue(this.plugin.settings.radiusScale).setDynamicTooltip().onChange(async (v) => {
        this.plugin.settings.radiusScale = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian20.Setting(c).setName("整体缩放").addSlider(
      (s) => s.setLimits(0.8, 1.4, 0.05).setValue(this.plugin.settings.fontScale).setDynamicTooltip().onChange(async (v) => {
        this.plugin.settings.fontScale = v;
        await this.plugin.saveSettings();
      })
    );
  }
  // ---------------- 模块布局 ----------------
  renderModules(c) {
    c.createEl("h3", { text: "模块布局" });
    const layout = this.plugin.settings.layout;
    const meta = new Map(allWidgets().map((m) => [m.id, m]));
    c.createEl("h4", { text: "固定区域（顶部）" });
    const fixedDesc = c.createEl("p", {
      text: "固定在顶部居中位置，按固定顺序排列；点齿轮调整细节，胶囊开关控制显隐。"
    });
    fixedDesc.addClass("setting-item-description");
    for (const item of layout) {
      const mod = meta.get(item.id);
      if (!(mod == null ? void 0 : mod.fixed)) continue;
      const setting = new import_obsidian20.Setting(c).setName(mod.title);
      if (MODULE_HAS_SETTINGS.includes(item.id)) {
        setting.addExtraButton(
          (b) => b.setIcon("settings-2").setTooltip("模块设置").onClick(() => openModuleSettings(this.plugin, item.id))
        );
      }
      setting.addToggle(
        (t) => t.setValue(item.enabled).onChange(async (v) => {
          item.enabled = v;
          await this.plugin.saveSettings();
        })
      );
    }
    c.createEl("h4", { text: "卡片区域" });
    const cardDesc = c.createEl("p", {
      text: "拖动手柄排序；半宽并排、全宽独占一行；所有卡片点击标题可收缩/展开，收起时标题旁显示核心信息。点齿轮配置模块细节。"
    });
    cardDesc.addClass("setting-item-description");
    const cards = layout.filter((item) => {
      var _a;
      return !((_a = meta.get(item.id)) == null ? void 0 : _a.fixed);
    });
    let dragIdx = -1;
    const listEl = c.createEl("div", { cls: "nh-module-list" });
    cards.forEach((item, idx) => {
      var _a;
      const mod = meta.get(item.id);
      const row = listEl.createEl("div", { cls: "nh-module-row" });
      row.draggable = true;
      row.classList.toggle("is-off", !item.enabled);
      row.createEl("span", { cls: "nh-module-handle", text: "⠿" });
      const info = row.createEl("div", { cls: "nh-module-info" });
      info.createEl("div", { cls: "nh-module-name", text: (_a = mod == null ? void 0 : mod.title) != null ? _a : item.id });
      info.createEl("div", { cls: "nh-module-desc", text: item.span <= 1 ? "半宽 · 与相邻半宽并排" : "全宽 · 独占一行" });
      const controls = row.createEl("div", { cls: "nh-module-controls" });
      if (MODULE_HAS_SETTINGS.includes(item.id)) {
        const gear = controls.createEl("button", { cls: "nh-icon-btn nh-module-gear" });
        (0, import_obsidian20.setIcon)(gear, "lucide-settings-2");
        gear.addEventListener("click", () => openModuleSettings(this.plugin, item.id));
      }
      const spanSel = controls.createEl("select", { cls: "dropdown" });
      spanSel.createEl("option", { value: "1", text: "半宽" });
      spanSel.createEl("option", { value: "3", text: "全宽" });
      spanSel.value = item.span <= 1 ? "1" : "3";
      spanSel.addEventListener("change", async () => {
        item.span = Number(spanSel.value);
        await this.plugin.saveSettings();
        this.display();
      });
      const toggle = new import_obsidian20.ToggleComponent(controls);
      toggle.setValue(item.enabled);
      toggle.onChange(async (v) => {
        item.enabled = v;
        row.classList.toggle("is-off", !v);
        await this.plugin.saveSettings();
      });
      row.addEventListener("dragstart", () => {
        dragIdx = idx;
      });
      row.addEventListener("dragover", (e) => e.preventDefault());
      row.addEventListener("drop", async (e) => {
        e.preventDefault();
        if (dragIdx < 0 || dragIdx === idx) return;
        const from = layout.indexOf(cards[dragIdx]);
        const to = layout.indexOf(cards[idx]);
        const moved = layout.splice(from, 1)[0];
        layout.splice(to, 0, moved);
        dragIdx = -1;
        await this.plugin.saveSettings();
        this.display();
      });
    });
    new import_obsidian20.Setting(c).setName("重置布局").setDesc("恢复为默认布局（双栏卡片网格）").addButton(
      (b) => b.setButtonText("重置").onClick(async () => {
        const { DEFAULT_SETTINGS: DEFAULT_SETTINGS2 } = await Promise.resolve().then(() => (init_types(), types_exports));
        this.plugin.settings.layout = JSON.parse(JSON.stringify(DEFAULT_SETTINGS2.layout));
        await this.plugin.saveSettings();
        this.display();
      })
    );
  }
  // ---------------- 通用 ----------------
  renderMisc(c) {
    c.createEl("h3", { text: "通用" });
    new import_obsidian20.Setting(c).setName("写入前备份份数").setDesc("备忘/待办每次写入前在同级 .backup 目录保留的快照数，0 为关闭").addSlider(
      (s) => s.setLimits(0, 10, 1).setValue(this.plugin.settings.backupCount).setDynamicTooltip().onChange(async (v) => {
        this.plugin.settings.backupCount = v;
        await this.plugin.saveSettings();
      })
    );
  }
};

// src/main.ts
var ModuleHomepagePlugin = class extends import_obsidian21.Plugin {
  constructor() {
    super(...arguments);
    this.store = new Store();
  }
  async onload() {
    await this.loadSettings();
    this.noteStore = new NoteStore(this.app, () => this.settings);
    this.apiCache = new ApiCache(this.app, this.manifest.id);
    await this.apiCache.load();
    this.registerView(VIEW_TYPE_MODULE_HOMEPAGE, (leaf) => new HomepageView(leaf, this));
    this.addRibbonIcon("lucide-house", "打开主页", () => this.openHomepage());
    this.addCommand({
      id: "open-homepage",
      name: "打开主页（新标签页）",
      callback: () => this.openHomepage()
    });
    this.emptyState = new EmptyStateManager(this);
    this.emptyState.activate();
    this.addSettingTab(new ModuleHomepageSettingTab(this.app, this));
  }
  onunload() {
    var _a;
    this.emptyState.deactivate();
    void ((_a = this.apiCache) == null ? void 0 : _a.flush());
  }
  async loadSettings() {
    const defaults = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    const stored = await this.loadData();
    this.settings = Object.assign(defaults, stored != null ? stored : {});
    this.migrateLayout();
  }
  /** 旧版本 data.json 补齐新增模块的布局项 */
  migrateLayout() {
    var _a, _b, _c;
    for (const item of this.settings.layout) {
      if (item.id === "logo") item.id = "motto";
    }
    const have = new Set(this.settings.layout.map((l) => l.id));
    for (const mod of allWidgets()) {
      if (have.has(mod.id)) continue;
      this.settings.layout.push({
        id: mod.id,
        enabled: mod.id === "calendar" || mod.id === "weather",
        span: mod.defaultSpan,
        zone: mod.zone
      });
    }
    for (const item of this.settings.layout) {
      if (!item.zone) {
        item.zone = (_b = (_a = allWidgets().find((m) => m.id === item.id)) == null ? void 0 : _a.zone) != null ? _b : "grid";
      }
      if (item.span === 2) item.span = 3;
    }
    if (!this.settings.pomodoro) {
      this.settings.pomodoro = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.pomodoro));
    }
    if (!this.settings.weread) {
      this.settings.weread = JSON.parse(JSON.stringify(DEFAULT_SETTINGS.weread));
    }
    if (!((_c = this.settings.apiCards) == null ? void 0 : _c.length)) {
      this.settings.apiCards.push(JSON.parse(JSON.stringify(DEFAULT_SETTINGS.apiCards[0])));
    }
  }
  async saveSettings(silent = false) {
    await this.saveData(this.settings);
    if (!silent) this.store.emit("settings");
  }
  openHomepage() {
    try {
      this.app.workspace.getLeaf("tab").setViewState({ type: VIEW_TYPE_MODULE_HOMEPAGE, active: true });
    } catch (e) {
      console.error(e);
      new import_obsidian21.Notice("打开主页失败，请查看控制台");
    }
  }
};
var main_default = ModuleHomepagePlugin;
