/* ============================================================================
 * SEER UI KIT · 04 交互运行时 (seer-ui.js)
 * ----------------------------------------------------------------------------
 * 职责：Canvas DPR 适配与绘图助手、单位高亮、导航 / 翻卡 / 清单 / 分段组 /
 *       滑杆 / 表格行联动、悬浮提示、入场动画。
 *
 * 无依赖、无构建、ES5 语法（可直接 <script src> 引入）。
 * 全部挂在 window.SeerUI 上；页面加载完成后自动扫描 data-seer-* 属性初始化。
 *
 * ── 快速上手 ────────────────────────────────────────────────────────────
 *   <script src="seer-ui/seer-ui.js"></script>
 *   SeerUI.fit(canvas)        // 取 DPR 校正后的 2D 上下文与逻辑宽高
 *   SeerUI.glow(ctx, '#3dffa2', 10)
 *   SeerUI.highlight(document.body)   // 把正文里的 dBTP / LUFS / % 自动包成彩色徽章
 *   SeerUI.onRedraw(fn)       // 注册重绘（窗口 resize 时自动调用）
 *
 * ── 自动初始化（data-seer） ─────────────────────────────────────────────
 *   data-seer="nav"      滚动高亮导航
 *   data-seer="flip"     3D 翻卡（点击 / 回车 / 空格）
 *   data-seer="check"    可勾选清单
 *   data-seer="seg"      分段按钮组（.seer-seg，自动同步 .is-on）
 *   data-seer="highlight" 对指定容器做单位高亮
 *   data-seer-reveal     入场动画（进入视口时加 .is-in）
 * ========================================================================== */
(function (global) {
  'use strict';

  var REDUCED = !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ======================================================================
   * 1. 画布工具
   * ==================================================================== */

  /**
   * 按 devicePixelRatio 重置画布尺寸，并把坐标系缩回 CSS 像素。
   * @param {HTMLCanvasElement} cv
   * @returns {{ctx: CanvasRenderingContext2D, w: number, h: number}}
   */
  function fit(cv) {
    var r = cv.getBoundingClientRect();
    var d = global.devicePixelRatio || 1;
    var w = Math.max(1, Math.round(r.width * d));
    var h = Math.max(1, Math.round(r.height * d));
    /* 尺寸没变就不重设，避免每帧清屏造成闪烁与抖动 */
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    var ctx = cv.getContext('2d');
    ctx.setTransform(d, 0, 0, d, 0, 0);
    return { ctx: ctx, w: r.width, h: r.height };
  }

  /** 打开霓虹发光（画完记得调 noGlow） */
  function glow(ctx, color, blur) {
    ctx.shadowColor = color || 'rgba(61,255,162,.75)';
    ctx.shadowBlur = blur == null ? 10 : blur;
  }

  /** 关闭发光 */
  function noGlow(ctx) {
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
  }

  /** 数值 → 带真减号的 dB 文本（−∞ 处理） */
  function fmtDb(v, digits) {
    if (!isFinite(v)) return '−∞';
    var n = digits == null ? 2 : digits;
    return (v < 0 ? '−' : '') + Math.abs(v).toFixed(n);
  }

  /** 数值 → 带符号文本（+0.66 / −0.80） */
  function fmtSigned(v, digits) {
    var n = digits == null ? 2 : digits;
    return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(n);
  }

  /** 取元素上的 CSS 变量（用于把令牌读进 canvas 绘制） */
  function token(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name);
    return (v && v.trim()) || fallback;
  }

  /** 重绘注册表 */
  var redraws = [];
  function onRedraw(fn) {
    if (typeof fn === 'function' && redraws.indexOf(fn) === -1) redraws.push(fn);
    return fn;
  }
  function redrawAll() {
    for (var i = 0; i < redraws.length; i++) {
      try { redraws[i](); } catch (e) { /* 单个画布出错不影响其他 */ }
    }
  }

  /* ======================================================================
   * 2. 单位色标：把正文里的单位 token 自动包成彩色徽章
   * ==================================================================== */

  var UNIT_RE = /\b(dBTP|dBFS|LUFS|LU|dB|kHz|Hz|ms)\b|ρ|%/g;

  var UNIT_CLASS = {
    dBFS: 'dbfs',
    dBTP: 'dbtp',
    dB: 'db',
    LUFS: 'lufs',
    LU: 'lufs',
    Hz: 'hz',
    kHz: 'hz',
    ms: 'ms',
    '%': 'pct',
    'ρ': 'rho'
  };

  /** 不该被包裹的容器 */
  function skipParent(p) {
    if (!p || !p.nodeName) return true;
    var tag = p.nodeName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TITLE' || tag === 'PRE' ||
        tag === 'CODE' || tag === 'TEXTAREA' || tag === 'INPUT') return true;
    if (p.ownerSVGElement) return true;                       /* SVG 文本不包 HTML span */
    if (p.classList && (p.classList.contains('seer-unit') || p.classList.contains('u'))) return true;
    if (p.closest && p.closest('.seer-unit-table, [data-no-unit]')) return true;
    return false;
  }

  /**
   * 把 root 下所有文本节点中的单位 token 包成 <span class="seer-unit seer-unit--xxx">。
   * 幂等：重复调用不会嵌套。
   * @returns {number} 包裹次数
   */
  function highlight(root, opts) {
    if (!root) return 0;
    opts = opts || {};
    var re = opts.regex || UNIT_RE;
    var cls = opts.classFor || function (m) { return UNIT_CLASS[m] || 'db'; };
    var base = opts.baseClass || 'seer-unit';
    var wrapTag = opts.tag || 'span';

    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return skipParent(n.parentNode) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });

    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    var count = 0;
    nodes.forEach(function (n) {
      re.lastIndex = 0;
      var html = n.nodeValue.replace(re, function (m) {
        count++;
        return '<' + wrapTag + ' class="' + base + ' ' + base + '--' + cls(m) + '">' + m + '</' + wrapTag + '>';
      });
      if (html !== n.nodeValue) {
        var wrap = document.createElement('span');
        wrap.innerHTML = html;
        n.parentNode.replaceChild(wrap, n);
      }
    });
    return count;
  }

  /* ======================================================================
   * 3. 组件：导航滚动高亮
   * ==================================================================== */

  function initNav(scope) {
    scope = scope || document;
    var links = Array.prototype.slice.call(scope.querySelectorAll('.seer-nav a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in global)) return null;

    var byHash = {};
    links.forEach(function (a) { byHash[a.getAttribute('href').slice(1)] = a; });

    function activate(id) {
      links.forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
        a.classList.toggle('active', a.getAttribute('href') === '#' + id);
      });
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && byHash[en.target.id]) activate(en.target.id);
      });
    }, { rootMargin: '-20% 0px -70% 0px' });

    Array.prototype.forEach.call(document.querySelectorAll('section[id]'), function (s) { io.observe(s); });
    return io;
  }

  /* ======================================================================
   * 4. 组件：3D 翻卡
   * ==================================================================== */

  function initFlip(scope) {
    scope = scope || document;
    Array.prototype.forEach.call(scope.querySelectorAll('.seer-flip'), function (card) {
      if (card.dataset.seerBound) return;
      card.dataset.seerBound = '1';

      function toggle() { card.classList.toggle('is-flipped'); }

      card.addEventListener('click', toggle);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          toggle();
        }
      });
      if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '0');
      if (!card.hasAttribute('role')) card.setAttribute('role', 'button');
    });
  }

  /* ======================================================================
   * 5. 组件：可勾选清单
   * ==================================================================== */

  function initChecklist(scope) {
    scope = scope || document;
    Array.prototype.forEach.call(scope.querySelectorAll('.seer-checklist li'), function (li) {
      if (li.dataset.seerBound) return;
      li.dataset.seerBound = '1';
      li.addEventListener('click', function () { li.classList.toggle('is-done'); });
    });
  }

  /* ======================================================================
   * 6. 组件：分段按钮组（.seer-seg）
   * --------------------------------------------------------------------
   * 按钮用 data-value（或 data-seer-value）携带取值，点击后：
   *   - 组内 .is-on 互斥切换
   *   - 触发 scope 上的 seer:seg 事件，detail = { value, button }
   * ==================================================================== */

  function initSeg(scope) {
    scope = scope || document;
    Array.prototype.forEach.call(scope.querySelectorAll('.seer-seg'), function (group) {
      if (group.dataset.seerBound) return;
      group.dataset.seerBound = '1';

      group.addEventListener('click', function (e) {
        var btn = e.target.closest ? e.target.closest('button') : null;
        if (!btn || !group.contains(btn)) return;
        Array.prototype.forEach.call(group.querySelectorAll('button'), function (b) {
          b.classList.toggle('is-on', b === btn);
          b.classList.toggle('on', b === btn);
        });
        var value = btn.getAttribute('data-value');
        if (value == null) value = btn.getAttribute('data-seer-value');
        group.dispatchEvent(new CustomEvent('seer:seg', {
          bubbles: true,
          detail: { value: value, button: btn }
        }));
      });
    });
  }

  /** 手动同步分段组选中态（不触发事件） */
  function setSeg(group, value) {
    Array.prototype.forEach.call(group.querySelectorAll('button'), function (b) {
      var v = b.getAttribute('data-value');
      if (v == null) v = b.getAttribute('data-seer-value');
      var on = v === String(value);
      b.classList.toggle('is-on', on);
      b.classList.toggle('on', on);
    });
  }

  /* ======================================================================
   * 7. 组件：滑杆绑定
   * ==================================================================== */

  /**
   * 绑定 range 输入，回调拿到 { value, raw }。
   * @param {HTMLInputElement} input
   * @param {(v:number, raw:string)=>void} fn
   */
  function bindRange(input, fn) {
    if (!input) return null;
    var handler = function () { fn(parseFloat(input.value), input.value); };
    input.addEventListener('input', handler);
    input.addEventListener('change', handler);
    handler();
    return handler;
  }

  /* ======================================================================
   * 8. 组件：状态面板（.seer-mock + .seer-detail）
   * --------------------------------------------------------------------
   * rows: [{ key, value, tone:'', title, meaning, judge }]
   * ==================================================================== */

  function initMock(mockEl, detailEl, rows, opts) {
    if (!mockEl) return null;
    opts = opts || {};
    mockEl.querySelectorAll('.seer-mrow').forEach(function (n) { n.remove(); });

    var items = [];

    function select(el, row) {
      mockEl.querySelectorAll('.seer-mrow').forEach(function (n) { n.classList.remove('is-on'); });
      el.classList.add('is-on');
      if (detailEl) {
        detailEl.innerHTML =
          '<h4>' + row.title + '</h4>' +
          '<div class="val">' + row.key + ' · ' + row.value + '</div>' +
          '<p><span class="lbl">' + (opts.meaningLabel || '测什么') + '</span>' + row.meaning + '</p>' +
          '<p><span class="lbl">' + (opts.judgeLabel || '判读') + '</span>' + row.judge + '</p>';
        highlight(detailEl);
      }
      if (typeof opts.onSelect === 'function') opts.onSelect(row, el);
    }

    rows.forEach(function (row, i) {
      var el = document.createElement('div');
      el.className = 'seer-mrow';
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.innerHTML = '<span class="k">' + row.key + '</span>' +
                     '<span class="v ' + (row.tone || '') + '">' + row.value + '</span>';
      el.addEventListener('click', function () { select(el, row); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(el, row); }
      });
      mockEl.appendChild(el);
      items.push({ el: el, row: row });
    });

    var idx = opts.defaultIndex == null ? 0 : opts.defaultIndex;
    if (items[idx]) select(items[idx].el, items[idx].row);
    return items;
  }

  /* ======================================================================
   * 9. 组件：画布悬浮提示（.seer-pop-wrap + .seer-pop）
   * --------------------------------------------------------------------
   * resolve(x, y, geom) 返回 { y, text } | null
   *   y    —— 提示框应贴齐的纵向坐标（画布坐标系）
   *   text —— 提示内容
   * ==================================================================== */

  function hoverBand(canvas, popEl, resolve, opts) {
    if (!canvas || !popEl) return null;
    opts = opts || {};
    var tolerance = opts.tolerance == null ? 10 : opts.tolerance;

    function hide() { popEl.classList.remove('is-show'); popEl.classList.remove('show'); }

    function onMove(ev) {
      var rect = canvas.getBoundingClientRect();
      var x = ev.clientX - rect.left;
      var y = ev.clientY - rect.top;
      var hit = resolve(x, y);
      if (!hit || Math.abs(y - hit.y) > tolerance) { hide(); return; }

      popEl.textContent = hit.text;
      var pw = popEl.offsetWidth || 220;
      var lx = Math.min(Math.max(8, x + 14), Math.max(8, canvas.clientWidth - pw - 8));
      var ly = Math.max(6, hit.y - 42);
      popEl.style.transform = 'translate(' + lx + 'px,' + ly + 'px)';
      popEl.classList.add('is-show');
      popEl.classList.add('show');
    }

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mouseleave', hide);
    return { hide: hide };
  }

  /* ======================================================================
   * 10. 组件：表格行联动
   * ==================================================================== */

  /**
   * 点击表格行 → 选中高亮 + 回调。
   * @param {string|HTMLElement} root 表格或选择器
   * @param {(row:HTMLTableRowElement)=>void} fn
   */
  function initTableRows(root, fn) {
    var table = typeof root === 'string' ? document.querySelector(root) : root;
    if (!table) return null;
    var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));

    rows.forEach(function (r) {
      if (!r.hasAttribute('data-selectable')) r.setAttribute('data-selectable', '');
      r.addEventListener('click', function () {
        rows.forEach(function (o) { o.classList.remove('is-on'); });
        r.classList.add('is-on');
        if (typeof fn === 'function') fn(r);
      });
    });
    return rows;
  }

  /** 按 data-key 选中某一行 */
  function setTableRow(table, key, attr) {
    attr = attr || 'data-key';
    var rows = Array.prototype.slice.call(table.querySelectorAll('tbody tr'));
    rows.forEach(function (r) { r.classList.toggle('is-on', r.getAttribute(attr) === String(key)); });
  }

  /* ======================================================================
   * 11. 入场动画
   * ==================================================================== */

  function reveal(scope) {
    scope = scope || document;
    var els = Array.prototype.slice.call(scope.querySelectorAll('[data-seer-reveal]'));
    if (!els.length) return null;

    if (REDUCED || !('IntersectionObserver' in global)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return null;
    }

    els.forEach(function (el) { el.classList.add('is-pending'); });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.remove('is-pending');
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    els.forEach(function (el) { io.observe(el); });
    return io;
  }

  /* ======================================================================
   * 12. 小型绘图助手
   * ==================================================================== */

  /** 画一条水平参考线 */
  function hLine(ctx, x0, x1, y, color, dash, width) {
    ctx.save();
    ctx.strokeStyle = color || 'rgba(22,38,43,.8)';
    ctx.lineWidth = width || 1;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
    ctx.restore();
  }

  /** 折线：points = [{x,y}, ...] */
  function polyline(ctx, points, color, width, dash) {
    if (!points.length) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 1.6;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    points.forEach(function (p, i) { i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y); });
    ctx.stroke();
    ctx.restore();
  }

  /** 带发光的点 */
  function dot(ctx, x, y, r, color, blur) {
    ctx.save();
    if (blur !== 0) glow(ctx, color, blur == null ? 7 : blur);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /** Lissajous 轨迹：rho ∈ [-1,1] */
  function lissajousPoints(rho, cx, cy, R, steps) {
    var ortho = Math.sqrt(Math.max(0, 1 - rho * rho));
    var n = steps || 240;
    var pts = [];
    for (var i = 0; i <= n; i++) {
      var t = (i / n) * 2 * Math.PI;
      var L = Math.sin(t);
      var Rr = rho * Math.sin(t) + ortho * Math.cos(t);
      pts.push({ x: cx + L * R, y: cy - Rr * R });
    }
    return pts;
  }

  /* ======================================================================
   * 13. 自动初始化
   * ==================================================================== */

  function autoInit() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-seer]'), function (el) {
      var kind = el.getAttribute('data-seer');
      if (kind === 'nav') initNav(el);
      else if (kind === 'flip') initFlip(el);
      else if (kind === 'check') initChecklist(el);
      else if (kind === 'seg') initSeg(el);
      else if (kind === 'highlight') highlight(el);
    });

    /* 未标 data-seer 时也给整页补一次：常见组件默认生效 */
    if (!document.querySelector('[data-seer="flip"]')) initFlip(document);
    if (!document.querySelector('[data-seer="check"]')) initChecklist(document);
    if (!document.querySelector('[data-seer="seg"]')) initSeg(document);

    if (document.querySelector('[data-seer-reveal]')) reveal(document);

    if (document.body && !document.body.hasAttribute('data-no-unit')) highlight(document.body);

    /* resize：节流后统一重绘 */
    var t;
    global.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(redrawAll, 120);
    });

    redrawAll();
  }

  /* ======================================================================
   * 导出
   * ==================================================================== */

  var SeerUI = {
    version: '1.0.0',
    reducedMotion: REDUCED,
    /* canvas */
    fit: fit,
    glow: glow,
    noGlow: noGlow,
    hLine: hLine,
    polyline: polyline,
    dot: dot,
    lissajousPoints: lissajousPoints,
    onRedraw: onRedraw,
    redrawAll: redrawAll,
    /* 数值 */
    fmtDb: fmtDb,
    fmtSigned: fmtSigned,
    token: token,
    /* 组件 */
    highlight: highlight,
    initNav: initNav,
    initFlip: initFlip,
    initChecklist: initChecklist,
    initSeg: initSeg,
    setSeg: setSeg,
    bindRange: bindRange,
    initMock: initMock,
    hoverBand: hoverBand,
    initTableRows: initTableRows,
    setTableRow: setTableRow,
    reveal: reveal,
    autoInit: autoInit
  };

  global.SeerUI = SeerUI;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoInit);
  } else {
    autoInit();
  }
})(window);
