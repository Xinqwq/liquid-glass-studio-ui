---
name: liquid-glass-studio-ui
description: >-
  Build or refactor Liquid Glass interfaces, black-and-pink feature grids, animated product cards, studio dashboards, media viewers, Markdown readers and human review workbenches. Use for 液态玻璃、Y2K 黑粉主题、功能卡微动效、交互式作品集、3D/图片/音频展台、数字滚动、图表动画、列表重排 and the seven-theme React UI kit. Includes accessible SVG motion, theme-aware CSS and component templates. For a single card or theme request, integrate only that part.
---

# Liquid Glass Studio UI v2 · 界面与动效技能

先确认宿主的组件体系、路由、设计变量和用户要改的页面。局部请求保留外围布局、数据与交互，整站重构再依次检查下列六个方面。使用已有的业务文案与品牌，不把演示数据带入生产页面。

- **功能卡片与动效**直接看下方「功能卡片」和 [FeatureMotion.tsx](./templates/FeatureMotion.tsx)。仅需 React、基础变量和动效 CSS。局部黑粉区块用 `<section data-theme="rose">` 并设置 `background: var(--bg-base)`，保留原有导航配色。
- **配色或黑粉主题**先看 [themes.ts](./templates/themes.ts) 与 [tokens-and-glass.css](./templates/tokens-and-glass.css)。主页默认浅樱粉，原有组件默认瓷白。已有偏好优先。
- **主页封面**用纯色底和纯色标题，斜体的 Glass 与凤蝶插画跟随主题强调色。保留细翅脉和透光翼面，避免渐变字与厚重的金属描边。两翼以身体为轴轻轻开合，跟随全局暂停，离屏时停播。系统减少动态效果时，保持展翅姿态。
- **媒体与审阅**按需读取对应专题，不为一张卡片安装 3D、音频或编辑器依赖。
- **示例与完整接入**见 [README](./README.md)，直接在浏览器打开 [演示页](./assets/studio.html) 可试七套主题、六个交互展台与九种功能卡微动效。按 `Ctrl / ⌘ + K` 搜索展台与主题。共 15 个模板和 3 份专题指南。示例以 React 18 / 19 + TypeScript 为主，其他框架可复用 CSS 和 SVG 结构。

---

## 一、六条不可妥协的设计铁律

1. **严禁脏深蓝/藏青底色（Zero Muddy Navy Blue）**
   - 严禁使用 `#090d12`、`#0f172a`、`#131b26`、`#1e293b` 等发闷深蓝灰作为主背景或面板色。
   - 标配 **7 套主题**（4 浅色 + 3 深色）：
     - `apple`（**瓷白极简** · 默认）：浅瓷灰 `#F5F5F7` + 纯白面板 `#FFFFFF` + 悬浮毛玻璃 + 钴蓝 `#0071E3`
     - `celadon`（**汝窑天青**）：宋瓷清透玉青 `#F2F6F5` + 黛青 `#0F766E`
     - `ming`（**宣纸朱砂**）：暖宣纸 `#FAF6EE` + 朱砂印色 `#B9382C`（适配东方美学、纸艺、文博与叙事工程）
     - `sage`（**青林护眼**）：低饱和抹茶 `#F2F5EF` + 松林绿 `#2F6F4E`（长时间阅读/编辑首选）
     - `linear`（**暮紫星夜**）：纯中性炭黑 `#0C0C0E` + `#17171B` + 星紫 `#9580FF`
     - `obsidian`（**黑金曜石**）：真纯黑 `#09090A` + `#161618` + 香槟鎏金 `#E4BE78`
     - **Y2K 黑粉 · Y2K Pink** 共用纯黑 `#000000`、中性黑面板 `#101010` 和冷银 `#D8DAE2`。在黑粉主题内展示两个色钮，默认浅樱粉 `rose`（`#FFBFF8`），另一个是千禧粉 `rose-pop`（`#F54299`）。`THEMES` 保持七个入口，`PINK_TONES` 提供两种粉色。用 `isThemeId` 校验存储值，用 `getThemeMeta` 取当前色的元数据。主按钮、选中态和光点直接使用 `--accent`，避免荧光晕染。粉底配黑字，深底小字用 `--accent-strong`。
   - **首屏主题与组件联动**：先确认 `<html data-theme>`、`useStudioTheme(undefined, 默认主题)` 与存储键一致。在 `index.html` 的 `<head>` 读取已保存的主题并同步写入根元素的 `data-theme`。切换主题时必须同步更新 **3D 画布桌面底色、Shiki 代码主题、Mermaid 流程图变量、Canvas 声波色、Sonner 吐司亮暗模式与 Confetti 彩带色**（使用 [templates/themes.ts](./templates/themes.ts)）。CSS 从根节点继承变量，把 `themeId` 显式传给媒体组件。

2. **悬浮液态玻璃架构（Floating Liquid Glass Layout）**
   - 侧边栏与顶栏不贴死屏幕边缘，留出 `12px` 悬浮边距，大圆角（`16px–20px`），采用 `background: var(--bg-glass); backdrop-filter: blur(24px–26px) saturate(180%)` + 细描边 `1px solid var(--border-subtle)` + 双层环境柔影 `var(--shadow-card)`。
   - 顶栏右侧内置 **横向 7 主题双拼色卡切换条**（[templates/ThemeStrip.tsx](./templates/ThemeStrip.tsx)）、**紧凑语言切换条 `<LocaleStrip />`** 与 **`Ctrl+K` 全局检索触发钮**，一眼可见、一键秒切。

3. **全站彻底清零原生 `<select>` / `<option>`（含伪装外壳的隐形 `<select>`！）**
   - **严禁在业务代码中保留任何原生 `<select>` 与 `<option>`**——特别警惕给 `<select>` 写 `appearance: none; border-radius: 99px` 或 `opacity: 0` 盖在按钮上的做法（如顶栏 `🌐 中 ∨` 语言切换），因为在 Windows/浏览器下点开依然会弹出极丑的系统黑白直角菜单！
   - **首选（<= 8 项，如语言切换 `🌐 自动 | 中 | 日 | EN`、筛选、倍速、视图切换、审阅拍板）**：使用平铺横向物理弹簧分段单选 [templates/SegmentedRadio.tsx](./templates/SegmentedRadio.tsx)（`@react-spring/web` 滑块跟随，支持语义色、角标 `badge`、悬停 `title`、自动折行 `wrap` 与空字符串 `value === ''`）。语言切换直接用 `<LocaleStrip mode="inline" />`。
   - **次选（8–30 项或顶栏极窄空间确实需要下拉弹层）**：必须使用自定义液态玻璃浮层 [templates/GlassPopoverSelect.tsx](./templates/GlassPopoverSelect.tsx)（基于 `@floating-ui/react` Portal 渲染圆角毛玻璃弹层与选中勾号，支持完整键盘导航）。
   - **百级条目（30–500+ 项，如大量场景/关卡/画集）**：使用「每 10 个一组」两级弹簧分段切换 `<ChunkedGroupSwitcher />`（第一级选 `01–10` / `11–20`，第二级选组内 10 项）或即时筛选胶囊条 + `cmdk` 搜索面板。

4. **按钮与卡片物理手感（Tactile Physics & Micro-Interactions）**
   - 所有可点击按钮统一带微缩按压回弹：`button:active:not(:disabled) { transform: scale(0.975); }`，分段胶囊 `:active { transform: scale(0.97); }`。
   - 可点击的展示卡片悬停缓出抬升：`transform: translateY(-4px)` + `box-shadow: var(--shadow-lift)`，内部缩略图微放大 `scale(1.04)`。
   - 动态筛选网格/列表挂载 `@formkit/auto-animate`（`duration: 160–180ms`）；核心统计数字使用 `@number-flow/react` 滚动过渡；操作反馈可用 `sonner` 吐司；整组审阅完成时触发主题配色的 `canvas-confetti`。
   - 保留 `:focus-visible` 清晰焦点环与 `@media (prefers-reduced-motion: reduce)` 无障碍降级。

   **交互工作台**
   - 主页展台可见时自动轮播统计周期、海报或 A/B 分界线、审阅示例和完成彩带。用户操作时只暂停当前展台，空闲约 7.5 秒后续播。顶栏暂停、离屏、后台或系统减少动态效果时停止自动演示，手动操作仍可用。保留用户备注，声音由用户手动开启。只有明确标识的示例可以自动演示审阅过程，实际业务确认一律由用户触发。
   - 在 [主页](./assets/studio.html) 的「工作台」查看模型旋转、波形试听、统计数字滚动与曲线、扇形画廊和 A/B 对比、审阅重排与彩带、文档和流程图。需要操作说明时见 [六个交互展台](./README.md#六个交互展台)。
   - 主页用浏览器原生能力演示交互。接入真实媒体时用对应的 React 模板。统计数字以真实值为准，快速切换时终止旧过渡，读屏直接读出最新结果。波形展台默认以音频实际峰值绘制静音扫光，禁止为预览自动启动声音。点播放后按真实时间显示进度。顶栏暂停时停止波形与试听，恢复动效仍保持静音。系统减少动态效果时跳过预览、滚动和彩带。

   **功能卡片 · 微动效**
   - 用 [FeatureMotion.tsx](./templates/FeatureMotion.tsx) 与 [feature-motion.css](./templates/feature-motion.css)。先引入 `tokens-and-glass.css`，再导入组件。新建卡片用 `<FeatureCard scene="network" title="连接素材" description="将资源汇入工作台。" index={1} paused={paused} />`。已有卡片只插入 `<FeatureMotion scene="network" paused={paused} />`。用 `.lgm-grid` 包裹多卡，按需求覆盖列数。
   - 每张卡只讲一件事。固定标题、说明、细描边、编号和舞台尺寸，动画限于内部插图。介绍接入或问答时，优先选 `network` 六路汇流、`compose` 逐段写入、`reply` 气泡回弹、`activity` 记录滚动。工具区可选 `lint` 波浪线校对、`audit` 逐行评分、`terminal` 终端逐字回显。版本同步用 `sync`，参数演示用 `tune`。按实际场景挑选，避免把九张卡默认塞进每个页面。
   - 主循环 4.8 秒，光点、星芒与输入点分别采用 2.4 或 1.2 秒的子周期。错开相位，留出读数停顿。避免标题跳位或整卡反复弹跳。颜色来自 `--accent`、`--bg-panel`、`--text-secondary` 等变量。替换终端文案要一起校准字符数、文本长度、光标位移和 `steps()`。
   - 插图已设 `aria-hidden`。用 HTML 表达真正的状态，实际日志、终端与得分不可用循环示例代替。提供可聚焦的暂停/继续按钮，把同一个布尔值传给 `paused`。组件离屏暂停，`prefers-reduced-motion: reduce` 下保持静态可读。测试滚出再回到视口、暂停中换主题和小屏长标题。

5. **3D 模型、单屏大图、强同步音频与富文档全模态规范**
   - **3D 模型展示**：
     - **Babylon.js** → 用 [templates/ModelShowcaseBabylon.tsx](./templates/ModelShowcaseBabylon.tsx)（自动包围盒对焦 `frameBabylonModel`、**切动作前通过 `restorePose` 快照还原初始骨骼姿态防止手脚扭曲串动作**、`onAnimationGroupEndObservable` 单次播完显示末帧、Inspector 按需懒加载、`0.25×–2×` 弹簧倍速条）。
     - **Three.js** → 用 [templates/ModelShowcaseThree.tsx](./templates/ModelShowcaseThree.tsx)（随 7 套主题 原地换色的工作桌背景/远雾/切割垫板、防钻底 `OrbitControls`、按需渲染省电、**绝不销毁重建 WebGL 上下文**）。
   - **图片画廊与 100% 单屏免滚屏对比台** → 用 [templates/ImageShowcase.tsx](./templates/ImageShowcase.tsx)（径向柔光展台 `--thumb-stage`、`embla-carousel-react` 自由惯性轮播 + `react-medium-image-zoom` 毛玻璃放大灯箱、百级条目 10 个一组 `<ChunkedGroupSwitcher />`、以及将子工具条塞入标题空白区并锁高 `calc(100dvh - offset)` 的 `<SingleScreenViewportStage />`，确保 100% 缩放无需拉垂直滚动条即可看清全图）。
   - **音频与多变体声波试听（防 `AbortError` · 防串音 · 秒出波形）** → 用 [templates/WaveformPlayer.tsx](./templates/WaveformPlayer.tsx) + [templates/useAudioAudition.ts](./templates/useAudioAudition.ts)：
     - 严禁让第三方波形库直接接管并覆写 `audioEl.src` 或跑 `8000Hz` 慢速软重采样；采用单例原生采样率 `AudioContext` 提取 384 桶峰值 + 内存/`localStorage` 双级缓存（遇到带签名的私有 URL 改用非敏感键或停用持久化） + 第 0 帧 `src` 强锁源清旧波形 + 显式 `正在解析「…」波形…` 脉冲胶囊；
     - 控制器内置 `data-token` 令牌围栏、多变体并行预解码、切筛选/点无音频条目立即 `stopPlayback()` 停旧声清旧波形，以及 `sortBatchesNewestFirst` 按真实时间戳倒序排列批次并自动标 `最新`。
   - **富文本文档与知识库** → 用 [templates/RichMarkdown.tsx](./templates/RichMarkdown.tsx)（`react-markdown` + `remark-gfm` + 随主题切换 `github-light` / `vitesse-dark` 的 `shiki` 代码高亮与复制钮 + 随主题配色的 `mermaid` 流程图 + 点击放大插图 + 通过 `extractHeadings` 提取目录数据，吸顶目录另行渲染）。
   - 详细多模态规范见 [references/showcase-3d-image-media.md](./references/showcase-3d-image-media.md)。

6. **人类拍板审阅台与双视图数据规范**
   - 每张审阅卡由 **「横向分段单选拍板 + 单条改动意见输入框（支持自定义值）+ 状态徽标」** 组成，实时原子落盘并支持 SHA-256 内容变更过期检测。
   - **聚合粒度铁律**：层级化集合（如角色整份台词表、多面立体结构、多变体音效事件）**严禁拆成上万张碎卡片**，必须按「1 个主体 = 1 张聚合审阅单 + 内部分组折叠抽查」组织；少量对比小样直接折叠为同主体末尾备选变体，避免制造 3–4 条一个的碎批次。
   - 列表提供 **「卡片网格 / `@tanstack/react-table` 排序表格」** 横向单选双视图切换，并接入 `cmdk`（[templates/CommandPalette.tsx](./templates/CommandPalette.tsx)）全局 `Ctrl+K` 秒跳。详见 [references/review-and-data-workbenches.md](./references/review-and-data-workbenches.md)。

---

## 二、接入与重构工作流

根据改动范围选用以下步骤。只接入动效时直接复制三份文件，见 [README 的最小示例](./README.md#开始使用)。

### 第 1 步：盘点宿主工程与隔离边界
1. 检查 `package.json` 的 React 版本（React 18 / 19）、打包器、3D 图形库（Three.js / Babylon.js）与多语言（`i18n`）机制。
2. **识别体积敏感产物边界**：若宿主项目存在「导出离线单文件 HTML / 嵌入式轻量播放器」，**严禁把重型编辑器 UI 库打进离线导出运行时**，重 UI 库仅挂在主工作台壳层。
3. 全局搜索 `<select`、`<option`、硬编码深蓝背景色、无按压反馈按钮与旧媒体容器，列出完整替换清单（注意抓出 `appearance: none` 或 `opacity: 0` 的隐形 `<select>`！）。

### 第 2 步：按需安装精选开源依赖（不手搓粗糙轮子）
先读 [references/open-source-library-matrix.md](./references/open-source-library-matrix.md) 核对版本兼容表。只安装选用的模板实际导入的包，精确对应关系见 [工作台](./README.md#工作台)。

```bash
# 完整主题切换条及其本地依赖
npm install @react-spring/web @floating-ui/react lucide-react sonner

# 按需选装以下模块
npm install @formkit/auto-animate @number-flow/react cmdk embla-carousel-react react-medium-image-zoom canvas-confetti
npm install -D @types/canvas-confetti

# 按需选装：无头交互原语 / 排序表格 / 文档高亮与流程图
npm install @base-ui/react @tanstack/react-table react-markdown remark-gfm shiki mermaid
```

### 第 3 步：植入 7 主题引擎与液态玻璃 CSS 基建
1. 将 [templates/themes.ts](./templates/themes.ts) 拷入项目，按需自定义 `DEFAULT_THEME_STORAGE_KEY`。
2. 在 `index.html` 的 `<html>` 设默认 `data-theme="apple"`（黑粉首开设 `rose`，纸艺可设 `ming`，同步调整 Hook 的默认参数），并在 `<head>` 放入同步防闪烁脚本（见 [templates/ThemeStrip.tsx](./templates/ThemeStrip.tsx) 顶部注释）。
3. 引入 [templates/tokens-and-glass.css](./templates/tokens-and-glass.css) 的 7 套主题变量与基础样式，在顶栏挂载 `<ThemeStrip themeId={themeId} onChange={setThemeId} />`、受控的 `<LocaleStrip value={locale} onChange={setLocale} />` 与 `<Toaster theme={themeMeta.mode} position="bottom-right" richColors />`。

### 第 4 步：全面清零 `<select>`（弹簧分段单选 + 毛玻璃浮层 + 10 项分批）
- 常规选项与语言切换一律用 `<SegmentedRadio />` / `<LocaleStrip />`；
- 极窄空间下拉菜单用 `<GlassPopoverSelect />`；
- 几十上百项场景/列表用 `<ChunkedGroupSwitcher groupSize={10} />`。

### 第 5 步：升级 3D 模型、单屏大图、强同步音频、文档与 `Ctrl+K` 检索
- **3D 视图**：套用 `ModelShowcaseThree.tsx` 或 `ModelShowcaseBabylon.tsx`（含 `restorePose` 骨骼还原与原地换桌色）。
- **图片与对比台**：套用 `ImageShowcase.tsx`（`MediaCard`、`ReferenceCarousel`、`SingleScreenViewportStage`）。
- **音频试听台**：套用 `WaveformPlayer.tsx` + `useAudioAudition.ts`（令牌防串音、全变体预解码、批次真实时间倒序）。
- **全局快捷键**：接入 `CommandPalette.tsx`（`Ctrl+K` / `Cmd+K`）。

### 第 6 步：全链路构建与多主题视觉回归验证
1. 运行宿主项目的类型检查、测试与构建。Babylon Inspector 类型解析遇到 TS7016 时参考 [README 的 3D 说明](./README.md#页面怎么拼)。
2. **硬性清零校验**：确认全仓业务 UI 中 `<select` 与 `<option` 残留数为 **0**，脏深蓝硬编码残留数为 **0**。
3. 按已接入模块检查。在浏览器中依次点击顶栏 7 颗主题色卡、黑粉的两个色钮与语言切换器，核验文字对比度、自定义毛玻璃弹层、弹簧滑块（含空字符串「全部」项）、3D 切动作姿态还原、音频快速连点同步、100% 缩放单屏看全图及多视口响应式表现。

---

## 三、目录索引（按需阅读）

- **开源组件全矩阵与版本踩坑手册**：[references/open-source-library-matrix.md](./references/open-source-library-matrix.md)
- **3D 模型、单屏大图/分批画廊与强同步音频展示规范**：[references/showcase-3d-image-media.md](./references/showcase-3d-image-media.md)
- **审阅拍板工作台、TanStack 表格与 Ctrl+K 检索规范**：[references/review-and-data-workbenches.md](./references/review-and-data-workbenches.md)
- **即插即用去业务化源码模板（`templates/`）**：
  - [templates/themes.ts](./templates/themes.ts) — 7 套零脏深蓝主题元数据（联动 CSS / 3D / 代码 / 流程图 / 声波 / 礼花）
  - [templates/tokens-and-glass.css](./templates/tokens-and-glass.css) — 7 主题 CSS 变量、物理按钮、弹簧单选、毛玻璃下拉与单屏画框样式
  - [templates/FeatureMotion.tsx](./templates/FeatureMotion.tsx) 和 [templates/feature-motion.css](./templates/feature-motion.css) — 功能卡片、九种装饰性微动效、离屏暂停和静态降级
  - [templates/ThemeStrip.tsx](./templates/ThemeStrip.tsx) — 顶栏双拼色卡切换条 + `LocaleStrip` 无原生下拉语言切换器
  - [templates/SegmentedRadio.tsx](./templates/SegmentedRadio.tsx) — 横向物理弹簧分段单选（React 18/19 通用，支持空值与 `title` 提示）
  - [templates/GlassPopoverSelect.tsx](./templates/GlassPopoverSelect.tsx) — 液态玻璃自定义浮层选择器（彻底终结系统原生黑白下拉框）
  - [templates/Tooltip.tsx](./templates/Tooltip.tsx) — Floating UI 智能防出屏气泡提示
  - [templates/ImageShowcase.tsx](./templates/ImageShowcase.tsx) — 柔光展台卡、Embla 放大轮播、10 个一组分批器、100% 单屏锁高展台
  - [templates/ModelShowcaseBabylon.tsx](./templates/ModelShowcaseBabylon.tsx) — Babylon.js 展台（自动对焦、`restorePose` 防串骨骼、Inspector 懒加载）
  - [templates/ModelShowcaseThree.tsx](./templates/ModelShowcaseThree.tsx) — Three.js 展台（零重建换桌面色与切割垫、按需渲染）
  - [templates/WaveformPlayer.tsx](./templates/WaveformPlayer.tsx) — 原生采样率峰值解码 + 双级缓存 + 第 0 帧锁源高分屏 Canvas 声波条
  - [templates/useAudioAudition.ts](./templates/useAudioAudition.ts) — 令牌防串音音频试听 Hook、多变体预解码连放与批次时间倒序工具
  - [templates/RichMarkdown.tsx](./templates/RichMarkdown.tsx) — Shiki 双主题代码高亮 + Mermaid 换肤流程图 + 插图点击放大阅读器
  - [templates/CommandPalette.tsx](./templates/CommandPalette.tsx) — `cmdk` 全局 `Ctrl+K` 液态玻璃命令搜索面板
