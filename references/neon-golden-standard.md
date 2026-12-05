# 一镜到底版画长卷黄金规范（`neon-golden-standard`）

本规范将高质量宣纸版画一镜到底工程（`puyi-1959` 标杆架构）沉淀为**填空式版式、数字红线与反面清单**。制作正文画面时，**禁止模型自由写嵌套 Flexbox 画框或手绘复杂多节点流程图**，必须从 `templates/scroll_base.tsx` 与 `templates/motifs.tsx` 选型填空。

---

## 一、6 大版式组件选型表（来自 `scroll_base.tsx`）

每幕至少拆分 1 个独立的 `src/scenes/*Station.tsx` 文件，每个镜头节点从下表 6 种版式中选 1 种组合：

| 版式组件 | 适用场景 | 核心参数（填空即用） |
| :--- | :--- | :--- |
| **`TriptychCard`** | 3 个历史人物、3 种结局、3 个关键动作并排对比 | `items: [{ title, sub?, seal, graphic }]`, `activeCount` |
| **`SplitCompare`** | 前后反差、旧路 vs 新路、错误做法 vs 正确做法 | `direction="row"\|"col"`, `headerLeft`, `leftTitle/Graphic`, `rightTitle/Graphic`, `footerTag?` |
| **`StampNotice`** | 关键年份、编号档案、通知书、开场第 0 帧强锚点 | `docTitle`, `date?`, `heroNumber`, `heroLabel`, `graphic`, `seal?` |
| **`MatrixGrid`** | 名册、群体比例、样本分布（自动排布点阵并高亮） | `title`, `total`, `highlightCount`, `seal?`, `footer?` |
| **`DiagramStage`** | 单中心隐喻舞台（天平/靶心/铁门/盆栽/卷轴） | `headerLeft`, `headerRight?`, `seal?`, `graphic`, `tags?: [{ text, highlight? }]` |
| **`ClimaxStation`** | 高潮前静音留白（`s0`）+ 木版日轮 + 居中印章视觉锤（`c1`） | `stationY`, `pauseStart/End`, `climaxStart/End`, `sealChar`, `line1`, `line2Prefix/Highlight` |

> **SVG 器物来源**：优先直接复用 `templates/motifs.tsx` 中的 12 个宣纸版画器物（`MotifBranch`, `MotifPerson`, `MotifScale`, `MotifTarget`, `MotifArchGate`, `MotifScroll`, `MotifRedCross`, `MotifCheck`, `MotifArrow`, `MotifCalendar`, `MotifPlantPot`, `MotifStampMark`）。

---

## 二、4 条不可逾越的数字红线

1. **卡片文字上限 `≤ 18 字`**：单张卡片内除核心大标题外，标签/批注总字数 `≤ 18 字`，每个锚点标签保持 `2–6 字`；长句道理一律交给底部 `CueView` 字幕讲。
2. **字号下限 `≥ 22px`**：卡片内正文、标签、SVG `<text>` 字号必须 `≥ 22px`（HUD 次要页码/副标题不得 `< 20px`）。`lint_scenes.py` 会直接拦截 `< 20px` 的字号。
3. **子块嵌套上限 `≤ 3`**：单张卡片内最多包含 `3` 个子块，禁止边框套边框超过 2 层（`WoodPlate` 自带外框+内刻线，内部不得再套多层带边框卡片）。
4. **1 卡 1 主器物（占舞台 50%–65%）**：主视觉器物必须饱满居中，禁止用多节点小方框+密集小箭头拼出“思维导图/流程图”。

---

## 三、`Main.tsx` 黄金长卷架构片段

```tsx
const CHAPTERS = [
  { id: 'hook', label: '开场悬念', year: '1959.12.04', yOffset: STATIONS.hook - 780 },
  { id: 'history', label: '历史实录', year: '1959 · 1960', yOffset: STATIONS.history - 780 },
  // ...
] as const;

// 与 timeline.json 的 boom / stamp 音效帧精确对齐
const SHAKE_HITS = [
  { at: 0, amp: 8, dur: 0.35 },
  { at: 649, amp: 8, dur: 0.35 },
];

// 驻留期微弱呼吸（1.0 -> 1.014），转场与高潮绝对稳重 1.0
const isSteadyEnd = f >= PAUSE_START && f <= CLIMAX_END;
const camScale = inTransition || isSteadyEnd ? 1.0 : 1.007 + 0.007 * Math.sin(f * 0.025);

// 视口裁剪：仅挂载镜头中心 ±1650px 内的站点
const viewCenterY = 780 + camY;
const inView = (stationY: number) => Math.abs(stationY - viewCenterY) < 1650;
```

- 顶栏 HUD（`y: 160–310`）与底栏字幕带（`y: 1230–1920`）必须加渐变遮罩隔离带，确保长卷滚动图形永不侵入文字区。
- 站间用 `WorldSpine` 连接朱砂曲线与里程标牌（`milestones`），让转场过程也有“沿历史长卷向下走”的叙事感。

---

## 四、2 条反面红线（Anti-patterns）

1. **禁止「一条线/一个框撑全场」**
   - *表现*：全片不拆 `src/scenes/`，全写在单个 `Main.tsx` 里，只靠一条折线加几个小方印章从头挪到尾，中段大片空白像数学函数图，高潮只靠背景调淡。
   - *解法*：强制按幕拆分为 `src/scenes/*Station.tsx`（至少 3 个站），每幕切换 `scroll_base.tsx` 中的不同版画容器，高潮必须用 `ClimaxStation` 做视觉锤。
2. **禁止「思维导图/PPT 式多框 + 小字 + 多箭头」**
   - *表现*：一个卡片里塞进 4–6 个带边框小盒子，用弯弯曲曲的箭头连来连去，盒子底下还挂一排极小注释字，甚至印章压住边框线。
   - *解法*：改用 `SplitCompare` / `DiagramStage` / `TriptychCard`，删掉卡片内解释性长句，只留 1 个大器物 + 2–3 个大字短标签。
