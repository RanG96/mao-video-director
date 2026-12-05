---
name: mao-video-director
description: 端到端导演并制作《读毛选悟人生》《用毛选》《专题特辑》9:16 竖屏动态图解短视频与单集/系列封面，内置抖音社区公约、zz脱敏、版权防误判与广泛传播安全合规体系。覆盖选题雷达与25分筛选闸门、0-5秒强钩子、层层剥笋递进逻辑、三大视觉风格约束、五大表现形式与一镜到底镜头语法、六级字幕系统、口播/纯字幕双模式声音设计、Remotion 单源时间轴代码实现、原文与史实核对闸门及成片质检。当用户想找选题、评估选题、改写冷门切口、写稿、出分镜、做封面、排查限流敏感词或用 Remotion 制作毛选/历史/人物/社会热点图解短视频时使用。
---

# 毛选竖屏视频端到端导演体系（`mao-video-director`）

本 Skill 是一套**完全自包含、可跨目录移植**的竖屏图解短视频与封面生产体系（基于 9 条 250+ 赞爆款与 5 条对照样本提炼）。全线锁定 **9:16 竖屏（1080×1920 @ 30fps）**、**Remotion 单源时间轴工作流**与**抖音社区公约安全红线**。

---

## 一、系列路由表与内置资源

收到需求时，按阶段加载 Skill 内置参考与模板：

| 阶段 / 系列 | 适用场景 | 必读内置文档 / 模板 |
| :--- | :--- | :--- |
| **Phase 0：选题生成与筛选** | 找下一期选题、判断选题值不值得拍、把党史冷题改写成爆款切口 | [topic-selection.md](references/topic-selection.md) |
| **抖音社区公约与防限流红线** | **全流程必查**：zz 脱敏、全片 `《》` ≤ 2 次与直引 ≤ 20%、广泛传播与无对立 | [douyin-compliance.md](references/douyin-compliance.md) |
| **《读毛选悟人生》** | 原著、概念、历史调查或典故深挖 → 落回当代人的认知校准与具体行动 | [series-du-maoxuan.md](references/series-du-maoxuan.md) |
| **《用毛选》** | 职场/人际痛点或社会热点/数据争议 → 用毛选方法论一刀拆透本质 | [series-yong-maoxuan.md](references/series-yong-maoxuan.md) |
| **《专题特辑》** | 宏大人物传记、重大历史节点、地缘或长跨度空间演变 | [series-special.md](references/series-special.md) |
| **风格约束、表现形式与一镜到底** | 3 套视觉风格红线、5 大表现形式选型、一镜到底三大流派、防 PPT 质感 | [visual-forms-and-onetake.md](references/visual-forms-and-onetake.md) |
| **一镜到底版画长卷黄金规范** | 6 大锁死版式选型、4 条数字红线、2 条反面清单、`Main.tsx` 长卷架构 | [neon-golden-standard.md](references/neon-golden-standard.md) |
| **高级感微工艺手册** | 三档线条粗细、版画硬投影与留白率、角色字体与 `tabular-nums`、动效语义词典 | [craft-design-system.md](references/craft-design-system.md) |
| **钩子与母题设计库** | 设计 0–5s 钩子、Match Cut 母题变形、回收升华、避雷红线 | [viral-playbook.md](references/viral-playbook.md) |
| **单集与系列封面制作** | 3:4 / 9:16 / 16:9 封面五段式构图、三系列主页统一识别规范、一键出图 | [cover-design.md](references/cover-design.md)<br>[templates/cover.tsx](templates/cover.tsx) |
| **Remotion 工程与脚本模板** | 1080×1920 安全区、单源 `script.py`、长卷 6 大版式与 SVG 器物库、场景代码体检 | [engineering-remotion.md](references/engineering-remotion.md)<br>[templates/script.py](templates/script.py)<br>[templates/volc_tts.py](templates/volc_tts.py)<br>[templates/kit.tsx](templates/kit.tsx)<br>[templates/scroll_base.tsx](templates/scroll_base.tsx)<br>[templates/motifs.tsx](templates/motifs.tsx)<br>[templates/lint_scenes.py](templates/lint_scenes.py) |

> **环境自适应规则（保证零依赖可移植）**：
> - **组件与封面底座**：新工程默认直接复制本 Skill 内置的 [templates/script.py](templates/script.py)、[templates/kit.tsx](templates/kit.tsx) 与 [templates/cover.tsx](templates/cover.tsx) 起步；若当前工作区恰好存在更丰富的本地组件库（如 `通用组件/`），可按需叠加引用。
> - **原文核对来源**：若当前工作区存在本地毛选语料库（如 `MaoZeDongAnthology-master/src/`），优先本地逐字 grep 核对；若在新目录/跨机器环境下没有本地语料库，则通过联网搜索权威公开原文（人民网/马克思主义文库等）或请用户确认原文后入库 `CHECK`。

---

## 二、硬性制作铁律（所有系列通用）

1. **先过选题闸门，再动笔**：立项前用 5 维打分卡过筛（总分 `< 18/25` 或触发合规一票否决线不立项，先用切口改写器降维）。
2. **抖音社区公约与「内严外轻」红线**（见 [douyin-compliance.md](references/douyin-compliance.md)）：
   - **zz 脱敏**：历史弯路只述极简中性事实+留白，不点人名不做定性，严禁借古讽今影射当下；毛泽东可以称作教员。
   - **防版权/搬运误判**：完整出处全部内收进 `script.py` 的 `CHECK` 核对表；对外全片字幕/画面/封面中 **`《》` 书名号总出现次数 ≤ 2 次**（推荐 0–1 次，不每句挂 `@《篇名》·卷次`），单条直引 `≤ 35 字`，全片直引总字数占比 **`≤ 20%`**；
   - **广泛传播安全**：零男女/代际/地域/劳资群体对立，禁用标题党恐慌词，结尾必须落到正向建设性方法或理性底气。
1. **锁定视觉风格，严禁廉价混搭**：默认只选宣纸朱砂这套视觉风格，严守单屏 `≤ 3 色`、全片 `≤ 2 字体`、禁用霓虹渐变/3D 塑料字/综艺花字。
2. **画幅统一 9:16 竖屏（1080×1920）**：严格遵守抖音/视频号安全区（`x: 60–930`，`y: 160–1500`，避开右侧互动栏与底部文案栏）。
3. **声音双模式策略**：
   - **默认模式**：**口播配音（默认火山引擎豆包语音 `seed-tts-2.0` · 刘飞 2.0 `zh_male_liufei_uranus_bigtts`，见 [templates/volc_tts.py](templates/volc_tts.py)）+ 动态字幕 + 克制配乐（Ducking `-14dB ~ -18dB`）/拟音**；多音字用 `say=` 独立标注，并以 `dur.json` 真实音频时长回写时间轴。
   - **可选模式**：《专题特辑》或极简高精图解片可切换为 **纯字幕 + 强情绪配乐（`MOODS_PLAN`）+ 密集拟音**。
   - **绝对禁止**：“无口播 + 无配乐”干推。
6. **单一视觉母题 + 优先一镜到底**：每部片只选 **1 个核心视觉物体/空间**，优先采用“世界大画布漫游 / 母题连续变形 / 穿镜缩放”一镜到底语法，消除生硬切屏导致的流失。
7. **0–5 秒必须有未闭环悬念或动作**：严禁从“某年某月某日某地召开会议”平铺直叙；`hook` 句在第 0 帧即须完整可读并兼作首帧封面。
8. **把升华“挣出来”**：高潮金句前必须经过“事实/代价/矛盾推演”并设 **0.6s–1.6s 静音/停顿留白**；结尾必须**回收开场悬念或完成未闭环动作**。
9. **画面演器物，字幕讲道理（4 条数字红线）**：图形与字绝对不能重叠，默认一镜到底；正文版面**优先选用 [templates/scroll_base.tsx](templates/scroll_base.tsx) 中的 6 大锁死版式与 [templates/motifs.tsx](templates/motifs.tsx) 器物库**（详见 [neon-golden-standard.md](references/neon-golden-standard.md)），并严格遵守：① 单卡内标签总字数 `≤ 18 字`（锚点 `2–6` 字）；② 卡片内所有字号 `≥ 22px`（HUD 次要文字 `≥ 20px`）；③ 单卡子块 `≤ 3` 个且边框嵌套 `≤ 2` 层；④ 1 卡 1 主器物（占舞台 50%–65%），严禁堆砌思维导图式多框+小字+多箭头，且必须按幕拆分到 `src/scenes/*Station.tsx`。
10. **口播与字幕严禁脱节**：`say=` 仅用于多音字/数字读音标注（如 `001→零零一`），不得出现第一幕只挂短标题、漏显口播全文或两者字数/内容脱节的情况。
11. **去除 AI 味**：不要说“这本账”、“账不对”这种 AI 味表达，多用“同志，”等贴近语境的口语开篇。

---

## 三、端到端 7 阶段导演工作流（Phase 0 – Phase 6）

严格按顺序推进（不要跳过 Phase 0–3 直接写代码）：

### Phase 0：选题雷达、合规排雷与 25 分闸门（见 [topic-selection.md](references/topic-selection.md)）
1. 若用户尚未定题，按三系列雷达输出 3–4 个带 **5 维评分、0–5s 钩子雏形、单一视觉母题、核心原文锚点、合规风险提示** 的候选方案。
2. 若用户已给主题，先跑 5 维打分并检查是否触碰“强 zz 敏感 / 群体对立 / 负能量绝望 / 纯原著摘抄”一票否决线；`< 18 分` 或有风险时先用「冷题转热题切口改写器」重切角度。

### Phase 1：系列定调、视觉风格与 0–5 秒钩子定稿
1. 锁定归属系列（《读毛选悟人生》/《用毛选》/《专题特辑》）、声音模式（默认口播 / 纯字幕配乐）与视觉风格（宣纸 / 玄墨 / 瑞士冷白）。
2. 给出 2–3 个备选开头钩子（0–5 秒），至少命中“纪年/常识矛盾”“未闭环当代动作”“毛细血管级具象发问”之一（见 [viral-playbook.md](references/viral-playbook.md)），并确认无恐慌标题党词。

### Phase 2：递进骨架与升华设计
1. 控制体量：建议 **90 秒 – 240 秒**（《专题特辑》不超过 5 分钟），拒绝 10 分钟长篇串讲与平行报菜名。
2. 写出**因果剥笋提纲**，确保 80%+ 篇幅为原创拆解与生活化映射（原著直引 `≤ 20%`），并锁定高潮前 `0.6s–1.6s` 静音留白点与建设性正向收尾动作。

### Phase 3：表现形式选型、一镜到底分镜与单源脚本
1. 从 [visual-forms-and-onetake.md](references/visual-forms-and-onetake.md) 选定 **1 主 + 1 辅表现形式**（优先采用一镜到底漫游 / 母题连续变形 / 穿镜缩放）。
2. 基于 [templates/script.py](templates/script.py) 编写单源脚本 `script/script.py`，填全 `hook/cap/big/quote/climax/pause`、`hero=1`、`say=`、`sfx`、`MOODS_PLAN` 与 `CHECK`，并保证画面/字幕中 `《》` ≤ 2 次。

### Phase 4：竖屏构图、封面规划与声音细化
1. 按 [engineering-remotion.md](references/engineering-remotion.md) 分配三段竖屏区域（顶栏 `y: 160–310` / 中央母题舞台 `y: 340–1220` / 字幕带 `y: 1260–1500`），舞台留白率保持 `45%+`，避免“既读复杂地图又读长句子”。
2. 按 [craft-design-system.md](references/craft-design-system.md) 锁定细节规格：三档线条粗细、角色字体分工（标题明朝 / 原文宋体 / 诗句楷体 / 数字 `tabular-nums`）与动效语义（禁止 `linear` 入退场与单帧多主角乱动）。
3. 同步确定封面方案（见 [cover-design.md](references/cover-design.md)）：主标题 `≤ 14 字`、高亮关键词、水印符号与系列统一徽章，**封面默认不使用 `《》` 书名号**。
4. 口播模式下完成 TTS 多音字 `say=` 校对与实际音频时长回写。

### Phase 5：Remotion 工程与封面实现
1. 复制 [templates/script.py](templates/script.py)、[templates/kit.tsx](templates/kit.tsx)、[templates/scroll_base.tsx](templates/scroll_base.tsx)、[templates/motifs.tsx](templates/motifs.tsx)、[templates/cover.tsx](templates/cover.tsx) 与 [templates/lint_scenes.py](templates/lint_scenes.py) 到新工程，运行 `python3 script/script.py` 通过自动合规 `compliance_lint` 检查。
2. 严格按幕拆分 `src/scenes/*Station.tsx`（≥ 3 个独立站文件），在 [templates/scroll_base.tsx](templates/scroll_base.tsx) 的 6 大版式（`TriptychCard` / `SplitCompare` / `StampNotice` / `MatrixGrid` / `DiagramStage` / `ClimaxStation`）与 `WorldSpine` 上填空实现，搭配 `<Camera>` + 视口裁剪（`inView`）、`<Draw>`、`<Count>` 与 `<Backdrop />`。
3. 严守单字 `blur` 禁令、汇文明朝体 `HWfix`、首帧可读与地图审图红线，并在抽帧前先运行 **`python3 script/lint_scenes.py`** 确保场景拆分、字号（`>= 20px`）与边框密度全通过。
4. 全量渲染前先输出 **抽帧接触表（12–16 帧）+ 抖音 UI 遮挡预检图**，并一键导出 `Cover34`（主封面）与 `Cover916`。

### Phase 6：三道审校与成片质检闸门（交付前必过）

| 闸门 | 核查内容 | 通过标准 |
| :--- | :--- | :--- |
| **闸门 A：对内原文与史实核对（`CHECK`）** | 优先核对本地语料库；无本地语料时联网核对权威原文或由用户确认 | 凡 `「」` 内毛选引文必须**逐字一致**；保留原文括注；不混用常住/户籍或不同年份数据 |
| **闸门 B：抖音社区公约、zz 脱敏与版权红线** | 核查 [douyin-compliance.md](references/douyin-compliance.md) + `compliance_lint` 输出 + 封面 OCR | 无 zz 敏感点名与影射；全片 `《》` ≤ 2 次（推荐 0–1 次）、单条直引 ≤ 35 字、直引占比 ≤ 20%；无群体对立/绝望收尾；地图完整且不冒用审图号 |
| **闸门 C：抽帧、封面与声画终检** | 读取 `contact-sheet.png` + 抖音 UI 遮挡图 + 封面缩略图 + 音频混音，**必须逐条回答 4 问**：<br>1. 任意一帧卡片字是否比字幕小或塞满 >3 个子框？<br>2. 印章/文字/箭头是否压边框或重叠？<br>3. 连续 3 帧是否几乎静止或全片元素过于单一？<br>4. 高潮前是否有干净留白帧、高潮帧是否有居中视觉锤？ | 4 问必须全部通过（任一不通过须先改代码重出接触表）；0 帧与 `3:4` 封面小屏一眼可读；无单字 blur 崩溃/字体发糊；无内容入遮挡区；`hero=1` 无重复；配乐 Ducking 干净且高潮前彻底静音 |
