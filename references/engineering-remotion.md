# 工程实现规范：9:16 竖屏 Remotion + 单源时间轴 + 内置模板

所有新项目统一采用：**9:16 竖屏（1080×1920, 30fps）· Remotion（React/TS + SVG/Canvas 混排）· 单源 `script.py` 驱动时间轴**。

本 Skill 自带可独立落地的全套脚手架（零外部目录依赖）：
- 单源脚本与时间轴生成器：[templates/script.py](../templates/script.py)
- 火山引擎「刘飞 2.0」口播合成脚本：[templates/volc_tts.py](../templates/volc_tts.py)
- 竖屏安全区、一镜到底 `<Camera>`、`<Backdrop>` 与无崩溃原语：[templates/kit.tsx](../templates/kit.tsx)
- 多比例封面生成器（`3:4` / `9:16` / `16:9`）：[templates/cover.tsx](../templates/cover.tsx)

> 若当前工作区恰好包含本地扩展组件库（如 `通用组件/`），可作为额外动效参考，但新建工程默认以 Skill 自带 `templates/` 为自包含起点。

---

## 一、1080×1920 抖音/视频号安全区坐标规范

横屏构图转译到竖屏时，严禁让核心图表或字幕跌入平台遮挡区（右侧点赞头像/评论栏、底部作者名/文案/进度条）：

| 区域 | Y 轴坐标（px） | X 轴范围（px） | 承担内容 | 注意事项 |
| :--- | :--- | :--- | :--- | :--- |
| **顶部安全留白** | `0 – 150` | 全宽 | 留空 | 避开状态栏、搜索栏、顶部切屏手势 |
| **顶栏锚点带** | `160 – 310` | `60 – 920` | 年份/年龄计数器、系列 Kicker、地图图例 | 替代横屏左上角信息栏；禁止放长段说明 |
| **核心母题舞台** | `340 – 1220` | `60 – 930` | 单一视觉母题、地图、手机道具、天平/账本图解 | 宽 `870px`、高 `880px`，留足呼吸边距；横向对比改用**上下分层或前后景深缩放** |
| **字幕与引文带** | `1260 – 1500` | `60 – 920` | `cap` / `quote`（含 `@出处`）/ `big` | **关键修正**：旧版竖屏组件 `CAP_Y = 1530` 偏低易压进抖音文案栏；内置 `templates/kit.tsx` 已统一上移至 `CAP_Y = 1320` 安全区间 |
| **右侧/底部避让区** | `y > 1540` 或 `x > 940` | — | 背景纹理、暗角、等高线延展 | 绝对不放字幕、数字、按钮等关键可读元素 |

---

## 二、单源工程目录与文件契约

新项目标准结构（可直接复制 `templates/script.py`、`templates/kit.tsx`、`templates/cover.tsx` 初始化）：

```text
<episode-slug>/
├── script/
│   └── script.py         # 复制自 templates/script.py：EP、SCENES、hero=1、say=、sfx、MOODS_PLAN、CHECK
├── src/
│   ├── Root.tsx          # 注册主视频 Composition (1080x1920) 与 CoverCompositions (3:4 / 9:16 / 16:9)
│   ├── Main.tsx          # 总装配：Backdrop + Camera/Scenes + CueView 统一字幕层 + 音频轨
│   ├── kit.tsx           # 复制自 templates/kit.tsx：SAFE、三套色板、HWfix、SafeChars、CueView、Camera、shake、Backdrop
│   ├── Cover.tsx         # 复制自 templates/cover.tsx：单集/合集封面配置
│   ├── timeline.json     # 运行 `python3 script/script.py` 自动生成，禁止手改
│   └── scenes/           # 按幕拆分的独立场景组件（只读 timeline.json 锚点）
├── public/               # 音频（配音/配乐/sfx）与静态底图/GeoJSON
└── package.json
```

### `script.py` 必备字段与合规检查契约
- **字幕类型 `k`**：`hook`（**第 0 帧即完整可读，兼作首帧封面**）、`cap`（常规讲解，`「」` 自动着色）、`big`（强强调）、`quote`（原著短引，最多配简洁年份 `@1930年 · 实地记录`）、`climax`（片尾高潮）、`pause`（纯画面呼吸）。
- **`hero=1`**：该句已由当前场景画面做大字动态排版时标记 `hero=1`，`CueView` 自动跳过，杜绝同屏重复。
- **`say=`**：口播模式下，**仅用于**为 TTS 引擎标注多音字与数字读音（如 `001→零零一`、`981→九八一`），**严禁把完全不同的一段口播文案塞进 `say=` 而让 `x` 只显示短标题**（`compliance_lint` 会自动对 `say` 与 `x` 的字数差异 `> 25%` 发出告警）。
- **`CHECK`（「内严外轻」）**：完整篇名、卷次、行号与数据公报出处全部写进 `CHECK` 内部核对，**不要每条引文都在屏幕上挂 `@《篇名》 · 卷次`**。
- **`compliance_lint` 自动风控**：运行 `python3 script/script.py` 时会自动检查全片 `《》` 出现次数（建议 `<= 2`）、单条直引字数（建议 `<= 35 字`）、直引字数占比（建议 `<= 20%`）以及 `say` 与画面字幕 `x` 的同步一致性，超标即在控制台告警（详见 [douyin-compliance.md](douyin-compliance.md)）。

---

## 三、音频闭环：火山引擎「刘飞 2.0」配音、时长回写 & 配乐 Ducking

1. **默认口播音色与接口规范（[templates/volc_tts.py](../templates/volc_tts.py)）**：
   - **引擎**：火山引擎豆包语音合成 V3 HTTP 单向流式（`https://openspeech.bytedance.com/api/v3/tts/unidirectional`，`X-Api-Resource-Id: seed-tts-2.0`）；
   - **默认音色（刘飞 2.0）**：`zh_male_liufei_uranus_bigtts`（`48000 Hz` 单声道 16-bit WAV，自动裁首尾静音）；
   - **密钥管理**：从环境变量 `VOLC_TTS_KEY` 或 `~/.config/volcengine/tts_key` 读取，严禁写死进代码或提交仓库。
2. **真实口播时长回写时间轴（严禁只靠字数估算）**：
   - 预排可用 `RATE = 6.5` 估算，但跑完 `python3 script/volc_tts.py` 生成 `build/tts/<id>.wav` 与 `build/dur.json` 后，必须将真实时长 `d=` 回写到 `script.py` 并重新生成 `timeline.json`，保证字幕、动效和人声零漂移（同时检查语速 `3.0–6.5 字/秒` 异常告警）。
3. **配乐 Ducking 与高潮绝对静音**：
   - 有口播时，背景配乐在人声段自动压低至 **`-14dB ~ -18dB`**（或增益 `0.15–0.22`），仅在纯画面 `pause` 或片头/片尾无声区抬起；
   - `MOODS_PLAN` 标注为 `mute` 的高潮前留白段（`0.6s–1.6s`），配乐与环境音必须彻底归零（`0.0`），确保情绪落差。

---

## 四、渲染前必过预检：接触表 + 抖音 UI 遮挡模拟 + 封面出图

**禁止未抽帧直接跑几分钟全量视频渲染**。先用以下两步完成毫秒级预检：

1. **抽帧接触表（Contact Sheet）与抖音遮挡预检**：
   - 建议使用 `@remotion/bundler` + `@remotion/renderer`（`openBrowser` + `renderStill`）在单次浏览器会话中批量导出 `Cover34` / `Cover916` / `Cover169` 与 **16 个关键帧**（含第 `0` 帧、开场 `h1` 中后段、`hook` 末帧、一镜到底转场中段帧、`quote` 帧、高潮静音帧、片尾卡），复用本机 `chrome-headless-shell` 可通过 `--browser-executable` 零联网出图；
   - 将关键帧拼为 `contact-sheet.png`，并叠一层抖音竖屏半透明遮挡框（右 `x: 940–1080`、底 `y: 1540–1920`）生成 `douyin-safe-check.png`，确认**零文字、零关键数据被 UI 遮挡**。
2. **一键导出全套封面**：
   ```bash
   npx remotion still src/index.ts Cover34 out/cover-3x4.png
   npx remotion still src/index.ts Cover916 out/cover-9x16.png
   npx remotion still src/index.ts Cover169 out/cover-16x9.png
   ```

---

## 五、已踩过的工程硬坑清单（开发必查）

1. **禁止对单个字加 CSS `filter: blur(...)`**：
   - 单字 `blur` 会导致 Chrome 软件合成崩溃或严重卡顿；必须使用 `templates/kit.tsx` 的 `SafeChars`（`overflow: hidden` + `translateY` 遮罩升起）。
2. **汇文明朝体（`Huiwen-mincho`）字重与错码字坑**：
   - 禁止加 `fontWeight: 700/bold`（伪粗发糊）；
   - `让认论绳内蒋贰别匀钟离讲继真铁虚页题每骗→` 等字必须通过 `templates/kit.tsx` 与 `cover.tsx` 内置的 `HWfix` + `unicode-range` 用宋体顶替。
3. **一镜到底 `<Camera>` 性能护栏（视口裁剪 Culling）**：
   - 当世界画布非常大（如长征路线、上万人口光点）且使用 `<Camera>` 推拉缩放时，**不在当前视口范围内的高复杂度 SVG 节点或远景细节必须按当前 `scale` 与坐标做条件渲染/降采样**，避免每帧重绘全图导致渲染超时。
4. **`Draw` 描边遮罩 ID 冲突**：
   - 同屏多条 SVG 路径描边必须显式传入唯一 `id` 属性。
5. **首帧即封面 & `hook` 多段字幕无偏移同步**：
   - `hook` 在 `frame = 0` 不能处于 `opacity: 0` 淡入途中；`templates/kit.tsx` 已通过首段 `segStartFrame = -18` 与 `fadeIn = 1` 保证第 0 帧即刻 100% 可读。
   - **禁用全局 `t = t0 + 0.6` 时间偏移**：若开场 `h1` 拆成多段单行字幕轮显，全局 `+0.6s` 会导致后面几段全部提前 `0.6s` 切走甚至提前消失；`CueView` 必须使用真实时间 `t = f / FPS`。
6. **发光贴图缓存膨胀**：
   - Canvas 离屏发光贴图按颜色缓存时，必须先离散量化颜色再查表。
7. **数据与地图审图红线**：
   - 省际地图必须保留完整岛屿与南海线段，并附南海 inset，**严禁冒用标准地图审图号**；
   - 统计对比必须同一口径与同年数据，缺省地区置灰并标注“未纳入本页”；瑞士网格数据页坚持单页单指标、留 1–2 秒读图呼吸。
