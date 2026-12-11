# SEER UI KIT

[English](README.en.md) · **中文**

深色仪表盘风格的零依赖静态 UI 层：暗底、低亮度霓虹光晕、等宽数字读数。
拆成 **令牌 → 组件 → 动效 → 运行时** 四层，新页面按需引入即可复刻同一套视觉语言。

**在线预览**：[样式手册](https://hwk1984.github.io/seer-ui/seer-kit-demo.html) · [入口页](https://hwk1984.github.io/seer-ui/) · [Release](https://github.com/hwk1984/seer-ui/releases)

```
seer-ui/
├── seer-tokens.css     设计令牌（颜色 / 字体 / 圆角 / 间距 / 光晕 / 动效曲线）
├── seer-ui.css         组件结构层（布局、标题、表格、徽章、面板、控件…）
├── seer-motion.css     动效层（发光、悬停虚化环、翻卡、呼吸灯、入场、降级）
├── seer-ui.js          交互运行时（canvas DPR、单位高亮、翻卡、清单、联动、提示框）
├── seer-ui.all.css     一行引入（@import 上面三个 CSS）
├── seer-kit-demo.html  样式手册 / 自检页 —— 打开它就能看到每个组件与动效
├── README.en.md        English version
└── README.md           本文件
```

全部为**零依赖静态文件**：在线看[样式手册](https://hwk1984.github.io/seer-ui/seer-kit-demo.html)，或下载后双击 `seer-kit-demo.html` 离线预览（全部相对路径，不需要起本地服务器）。

---

## 快速开始

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <link rel="stylesheet" href="seer-ui/seer-tokens.css">
  <link rel="stylesheet" href="seer-ui/seer-ui.css">
  <link rel="stylesheet" href="seer-ui/seer-motion.css">
</head>
<body class="seer-body">

  <div class="seer-topbar" data-seer="nav">
    <div class="seer-brand"><b>SEER</b><span>子标题</span></div>
    <nav class="seer-nav">
      <a href="#s1">第一节</a>
      <a href="#s2">第二节</a>
    </nav>
  </div>

  <main class="seer-main">
    <section class="seer-section" id="s1">
      <div class="seer-sec-head">
        <span class="seer-sec-num">01</span>
        <h2 class="seer-h2">标题</h2>
      </div>
      <p class="seer-sec-sub">副标题，正文里的 ms / % 等量纲会被自动着色。</p>
    </section>
  </main>

  <script src="seer-ui/seer-ui.js"></script>
</body>
</html>
```

`seer-ui.js` 会在 DOMContentLoaded 自动执行 `SeerUI.autoInit()`：
扫描 `data-seer="nav|flip|check|seg|highlight"`、绑定翻卡与清单、做单位高亮、接管 resize 重绘。
不想让整页被单位高亮扫描时，给 `<body>` 加 `data-no-unit`。

---

## 一、令牌（seer-tokens.css）

### 语义色

| 令牌 | 值 | 用途 |
|---|---|---|
| `--seer-green` | `#3dffa2` | 主强调色：通过 / 正常 / 主数据 |
| `--seer-cyan` | `#57d6ff` | 次强调色：公式 / 结构 / 辅助高亮 |
| `--seer-amber` | `#ffc45e` | 提示色：留意 / 待确认 |
| `--seer-red` | `#ff6b8a` | 警示色：异常 / 需处理 |
| `--seer-violet` | `#a78bfa` | 单位标签色 01 |
| `--seer-pink` | `#f472b6` | 单位标签色 02 |
| `--seer-coral` | `#ff8f6b` | 单位标签色 03 |
| `--seer-blue` | `#8ab4ff` | 单位标签色 04 |
| `--seer-slate` | `#9fb8b2` | 单位标签色 05 |

> 后五个是**单位标签色**：只用来区分不同的量纲标签，不携带语义。徽章共 8 个色槽（`.seer-unit--dbfs … --ms`），槽位名只是占位，标号与颜色的对应关系固定，换掉标签文字不影响配色。

### 底色与文字

`--seer-bg` `#05080a` · `--seer-panel` `#0b1417` · `--seer-panel-2` `#091013` ·
`--seer-canvas-bg` `#060b0d` · `--seer-line` `#16262b` ·
`--seer-text` `#d9e8e4` · `--seer-muted` `#7c948e` · `--seer-faint` `#5f7f77`

### 动效节奏

`--seer-dur-fast` 150ms · `--seer-dur` 220ms · `--seer-dur-slow` 550ms
`--seer-ease` `cubic-bezier(.2,.7,.2,1)` · `--seer-lift` `-3px` · `--seer-pulse-dur` 2.6s

### RGB 分量

需要「同色不同透明度」时用分量令牌：

```css
background: rgba(var(--seer-green-rgb), .07);   /* → rgba(61,255,162,.07) */
```

### 旧名兼容

文件末尾保留了一组短名别名（`--green` `--line` `--mono` `--sans` …），
方便沿用旧写法（含内联 `style="color:var(--green)"`）时无需改字即可工作。
**新代码请用 `--seer-*`。**

---

## 二、组件（seer-ui.css）

| 类名 | 说明 |
|---|---|
| `.seer-body` | 页面根：三束径向辉光背景 + 基础排版 |
| `.seer-topbar` `.seer-brand` `.seer-nav` | 吸顶导航（毛玻璃 + 胶囊链接 + 滚动高亮） |
| `.seer-main` `.seer-section` `.seer-hero` | 内容容器 / 分节 / 首屏 |
| `.seer-eyebrow` | 眉标胶囊，内含呼吸指示灯 `i` |
| `.seer-h1` `.seer-h2` `.seer-sec-num` | 标题体系，`<em>` 自动上绿光 |
| `.seer-lead` `.seer-sec-sub` `.seer-note` | 导语 / 节副标题 / 注脚 |
| `.seer-panel` `.seer-panel--tight` | 面板卡片（悬停极淡绿晕） |
| `.seer-table-wrap` `.seer-table` | 表格容器 + 表格本体 |
| `.seer-chip--g/c/a/r` | 四档判定徽章 |
| `.seer-canvas` | 画布：高度用 `--seer-canvas-h` 覆盖（默认 260px） |
| `.seer-legend` `.lg/.lc/.la/.lr` | 图例，四种颜色各对应一条线 |
| `.seer-lab-grid` `--even` `--wide` | 左图右控两栏，880px 以下自动单列 |
| `.seer-ctrl` `.seer-seg` `.seer-range` | 控件块 / 分段按钮组 / 滑杆 |
| `.seer-readout` + `.row.good/.warn/.bad/.cy` | 等宽读数框，四种状态色 |
| `.seer-status-grid` `.seer-mock` `.seer-mrow` `.seer-detail` | 状态面板复刻 + 详情区 |
| `.seer-verdict-grid` `.seer-verdict` `.formula` | 结论卡 + 公式条 |
| `.seer-flip` `-inner` `-front` `-back` | 3D 翻卡（高度用 `--seer-flip-h` 覆盖） |
| `.seer-checklist` `.box` `.txt` | 可勾选清单 |
| `.seer-flow-svg` | SVG 流程图（自动给绿描边加 drop-shadow） |
| `.seer-unit--dbfs/dbtp/db/lufs/pct/rho/hz/ms` | 单位色标徽章 |
| `.seer-unit-table` `.seer-unit-cell` `.seer-unit-desc` | 单位图例网格（表格语义 + grid 布局） |
| `.seer-lissa-guide` `.seer-lg-item` `.seer-lissa-rules` | 轨迹图形（五档参数） |
| `.seer-fig-cell` | 表格内的图像单元格 |
| `.seer-pop-wrap` `.seer-pop` | 悬浮提示框（30% 透明 + 毛玻璃） |
| `.seer-footer` | 页脚 |
| `.seer-stack` `.seer-row-flex` `.seer-mono` `.seer-muted` `.seer-mt` `.seer-mb` | 工具类 |

### 状态类

| 类 | 作用 |
|---|---|
| `.is-on` | 选中态（面板行 / 表格行 / 分段按钮） |
| `.is-done` | 清单已勾选 |
| `.is-flipped` | 翻卡已翻面 |
| `.is-active` | 导航当前节 |
| `.is-pending` / `.is-in` | 入场动画前 / 后 |
| `.is-show` | 提示框显示 |

> `.seer-unit` 同时接受短别名 `.u`（`.seer-unit, .u { … }`），但修饰类必须写成 `--seer-unit--dbfs`。

### 设计约定

1. **只用类选择器**：不依赖页面私有 id，同一套样式可在多个页面、多个位置复用。
2. **写死尺寸变量化**：翻卡高度 `--seer-flip-h`、画布高度 `--seer-canvas-h`、图例卡宽度都可被页面覆盖。
3. **类名统一 `seer-` 前缀**：避免与宿主页面冲突。

---

## 三、动效（seer-motion.css）

| # | 名称 | 实现 |
|---|---|---|
| 1 | 呼吸指示灯 | `@keyframes seer-pulse` 2.6s，6px → 16px+32px 双层光晕 |
| 2 | 悬停抬升 + 虚化描边环 | `translateY(-3px)` + `::before` 粗线大模糊 / `::after` 细线小模糊 |
| 3 | 三层光晕 | `box-shadow` 近 / 中 / 远三档叠加，颜色取 `--uc` |
| 4 | 3D 翻卡 | `rotateY(180deg)`，550ms，`preserve-3d` + `backface-visibility` |
| 5 | 面板 / 卡片光晕过渡 | `box-shadow` 220ms |
| 6 | 选中行内发光 | `inset` 光 + 左侧 2px 绿边 |
| 7 | 徽章 / 按钮 / 读数文字光晕 | 同色 `text-shadow` |
| 8 | 入场上浮 | `@keyframes seer-rise`，`[data-seer-reveal]` + `data-seer-delay="1..6"` |
| 9 | 扫光条 | `@keyframes seer-sweep`，`.seer-sweeping`（加载中 / 处理中） |
| 10 | 降级 | `@media (prefers-reduced-motion: reduce)`：位移与扫光关闭，过渡时长归零，只呈现终态 |

虚化描边环的用法——颜色靠元素上的 `--uc`（`"r,g,b"` 三元组）：

```html
<div class="seer-unit-cell" style="--uc:87,214,255"> … </div>
```

---

## 四、运行时（seer-ui.js）

全部挂在 `window.SeerUI`，无依赖、ES5 语法、可直接 `<script src>`。

### 画布

```js
const { ctx, w, h } = SeerUI.fit(canvas);      // DPR 校正 + 尺寸缓存（同尺寸不重设）
SeerUI.glow(ctx, '#3dffa2', 10);               // 开灯
SeerUI.noGlow(ctx);
SeerUI.hLine(ctx, x0, x1, y, color, dash, width);
SeerUI.polyline(ctx, [{x,y}, …], color, width, dash);
SeerUI.dot(ctx, x, y, r, color, blur);
SeerUI.lissajousPoints(rho, cx, cy, R, steps);   // rho 取 −1 ~ +1，越接近 ±1 越像直线
SeerUI.onRedraw(drawFn);                       // 注册重绘，resize 时自动调用（120ms 节流）
SeerUI.redrawAll();
```

### 数值 / 令牌

```js
SeerUI.fmtDb(-2.43);        // "−2.43"（真减号，非 ASCII 连字符）
SeerUI.fmtDb(-Infinity);    // "−∞"
SeerUI.fmtSigned(0.66);     // "+0.66"
SeerUI.token('--seer-green', '#3dffa2');   // 把 CSS 令牌读进 JS
```

### 单位高亮

```js
SeerUI.highlight(document.body);
// 自定义：只认自己关心的量纲，换 class 前缀
SeerUI.highlight(el, {
  regex: /\b(ms|%)\b/g,
  classFor: m => (m === 'ms' ? 'ms' : 'pct'),
  baseClass: 'seer-unit'
});
```

自动跳过：`script/style/title/pre/code/textarea/input`、SVG 文本、已有 `.seer-unit`、
`.seer-unit-table` 内部、以及任何带 `data-no-unit` 的容器。**幂等**，重复调用不会嵌套。

### 组件

```js
SeerUI.initNav(scope);                     // 滚动高亮导航（IntersectionObserver）
SeerUI.initFlip(scope);                    // 3D 翻卡，支持键盘
SeerUI.initChecklist(scope);               // 清单勾选
SeerUI.initSeg(scope);                     // 分段组，派发 seer:seg 事件
SeerUI.setSeg(group, value);               // 手动同步选中态（不触发事件）
SeerUI.bindRange(input, (v, raw) => {});   // 滑杆绑定，立即回调一次
SeerUI.initTableRows('#table', row => {}); // 表格行联动
SeerUI.setTableRow(table, key, 'data-key');// 按 key 选中行
SeerUI.hoverBand(canvas, popEl, (x, y) => ({ y, text }) || null, { tolerance: 10 });
SeerUI.reveal(scope);                      // 入场动画
```

### 状态面板一行渲染

```js
SeerUI.initMock(mockEl, detailEl, [
  { key: '指标 B', value: '−2.13', tone: '',
    title: '指标 B', meaning: '按 4 倍重采样估计出的峰值。',
    judge: '上限通常取 −1.0。' }
], { defaultIndex: 1 });
```

`tone` 取 `''` / `'is-red'` / `'is-amber'`。

### data-\* 自动初始化

| 属性 | 等价调用 |
|---|---|
| `data-seer="nav"` | `initNav` |
| `data-seer="flip"` | `initFlip` |
| `data-seer="check"` | `initChecklist` |
| `data-seer="seg"` | `initSeg` |
| `data-seer="highlight"` | `highlight` |
| `data-seer-reveal` | `reveal`（`data-seer-reveal="fade"` 用纯淡入） |
| `data-seer-delay="1..6"` | 入场错峰延迟 |

---

## 五、注意事项

1. **顺序固定**：tokens → ui → motion。`seer-ui.all.css` 已按此顺序 `@import`，但它会串行请求，生产页面建议直接写三个 `<link>`。
2. **画布尺寸由 CSS 决定**：`.seer-canvas` 用 `width:100%` + `--seer-canvas-h`；`SeerUI.fit()` 只负责 DPR 换算，不要给 canvas 写 `width/height` 属性。
3. **`prefers-reduced-motion` 下**：呼吸灯与扫光关闭，翻卡直接跳到背面，`SeerUI.reducedMotion` 为 `true`——rAF 动画应据此自行停止（demo 里有示例）。
4. **单位高亮是破坏性 DOM 操作**：会包裹文本节点。需要保留原始文本的容器加 `data-no-unit`，或在 `autoInit` 之前给 `<body>` 打上该属性后自行调用 `highlight` 到指定区域。
5. **无构建、无 CDN、无网络请求**：全部离线可用，字体走系统栈（Inter / PingFang SC / Microsoft YaHei 有则用，无则回退 system-ui）。