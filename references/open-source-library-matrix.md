# 精选开源 UI / 动效 / 多模态组件全矩阵与防坑手册

别让 AI 从零手搓粗糙轮子。以下汇总本设计系统认证的 **34+ 个高质量开源库**（涵盖 Web 通用工作台、AI 聊天与富文档界面、移动端交互动效、按钮物理手感与 3D/多媒体展示），并附带实际工程验证过的精确 npm 包名与踩坑修复。

---

## 一、Web 通用工作台组件（10 个）

| 能力场景 | GitHub 仓库 | 精确 npm 包名 | 本体系用法与规范 |
| :--- | :--- | :--- | :--- |
| **1. 消息弹窗 (Toast)** | `emilkowalski/sonner` | `sonner` | 全局操作反馈（保存、复制、切主题、报错）；`<Toaster theme={themeMeta.mode} position="bottom-right" richColors />` 随当前主题亮暗自动同步。 |
| **2. 全局命令搜索面板** | `pacocoursey/cmdk` | `cmdk` | 顶栏搜索钮 + `Ctrl+K` / `Cmd+K` 呼出液态玻璃检索框，秒跳资产、模板、草稿、文档与子工作台。 |
| **3. 验证码 / 分格口令** | `guilhermerodz/input-otp` | `input-otp` | 私密展厅口令码（passcode）、分享提取码、设备配对码输入，禁止手搓多个独立 `<input>` 拼焦点。 |
| **4. 数字平滑滚动** | `barvian/number-flow` | `@number-flow/react` | 顶部 KPI 统计卡、筛选结果计数、角度/帧率实时大字读数，数值变化自动滚轮过渡（配合 `tabular-nums`）。 |
| **5. 惯性轮播与画廊** | `davidjerleke/embla-carousel` | `embla-carousel-react` | 参考图画廊、模板横滑带、多图对比（推荐 `{ align: 'start', dragFree: true, containScroll: 'trimSnaps' }`）。 |
| **6. 拖拽排序** | `clauderic/dnd-kit` | `@dnd-kit/core` `@dnd-kit/sortable` | 图层顺序、机关/零件清单排布、播放队列与看板拖拽排序（务必同时启用 PointerSensor + KeyboardSensor）。 |
| **7. 日历与日期范围** | `gpbl/react-day-picker` | `react-day-picker` | 倒数日历开门日期、版本时间线筛选、排期选择器（用 CSS 变量覆盖其主题色，严禁混入脏蓝默认色）。 |
| **8. 拖拽上传文件** | `react-dropzone/react-dropzone` | `react-dropzone` | 上传贴纸 PNG、封面插画、GLB 模型、音频或 JSON 草稿包；搭配虚线高亮拖入态与文件类型校验提示。 |
| **9. 排序/虚拟化表格** | `TanStack/table` | `@tanstack/react-table` | 资产总表、术语总表、文件目录树排序表，与卡片网格组成「卡片 / 表格」双视图横向单选切换。 |
| **10. 智能定位气泡/弹层** | `floating-ui/floating-ui` | `@floating-ui/react` | 主题色卡说明、图标按钮提示、紧凑工具栏浮层（自动 `offset + flip + shift` 防出屏）。 |

---

## 二、AI 聊天、知识库与富文档界面（10 个）

| 能力场景 | GitHub 仓库 | 精确 npm 包名 | 本体系用法与规范 |
| :--- | :--- | :--- | :--- |
| **1. 整套 AI 对话工作台** | `assistant-ui/assistant-ui` | `@assistant-ui/react` | 项目内嵌 AI 助手、提示词工作台、多轮对话审校面板。 |
| **2. 流式 Markdown 排版** | `vercel/streamdown` | `streamdown`（静态文档亦可用 `react-markdown` + `remark-gfm`） | AI 边生成边排版不闪烁；静态 Wiki 与剧情审阅可用 `RichMarkdown.tsx` 模板。 |
| **3. 对话流自动贴底** | `samdenty/use-scroll-to-bottom` | `use-scroll-to-bottom` | 流式输出或日志控制台自动滚到最新一句，用户上翻阅读时自动暂停强拉并浮现「回到底部」胶囊。 |
| **4. 语法高亮代码块** | `shikijs/shiki` | `shiki` | 亮色主题自动配 `github-light`，暗色主题自动配 `vitesse-dark`，右上角配一键复制按钮。 |
| **5. 代码/文本差异对比** | `MrWangJustToDo/git-diff-view`（或 `react-diff-viewer-continued`） | `@git-diff-view/react` | 改名对照、文案修订前后对比、配置/JSON 变更审阅。 |
| **6. 文本转架构流程图** | `mermaid-js/mermaid` | `mermaid` | 自动识别 ` ```mermaid ` 代码块，注入当前主题的 `mermaidVars` 重绘矢量流程图。 |
| **7. 数学与几何公式** | `KaTeX/KaTeX` | `katex` `rehype-katex` | 折叠几何推导（如 V 折余弦公式）、音频响度/物理曲线公式精排渲染。 |
| **8. 真实声波与循环检视** | `katspaugh/wavesurfer.js` | `wavesurfer.js` | BGM / SFX / 语音实时波形绘制、拖拽寻轨、`loop_offset` 循环接缝竖线标记，随主题实时换色。 |
| **9. 无头无障碍交互原语** | `mui/base-ui` | `@base-ui/react` | 无头 `RadioGroup`、`Dialog`、`Popover`、`Menu`、`Tabs`（注意新包名为 `@base-ui/react`，切勿装废弃的 `@base-ui-components/react`）。 |
| **10. 图片平滑点击放大** | `rpearce/react-medium-image-zoom` | `react-medium-image-zoom` | 文档插图、参考画廊、展开刀模图纸一键平滑放大，背景遮罩覆写为毛玻璃 `var(--bg-glass-strong)`。 |

---

## 三、按钮物理手感与桌面/Web 动效库（8 个）

| 能力场景 | GitHub 仓库 | 精确 npm 包名 | 本体系用法与规范 |
| :--- | :--- | :--- | :--- |
| **1. 物理弹簧动画（核心）** | `pmndrs/react-spring` | `@react-spring/web` | `SegmentedRadio` 滑块跟随（`tension: 380, friction: 30, mass: 0.7`）、手牌展开与面板弹性过渡。 |
| **2. 列表自动增删过渡** | `formkit/auto-animate` | `@formkit/auto-animate` | `const [parentRef] = useAutoAnimate({ duration: 180 })` 一行代码消除筛选、增删卡片时的生硬跳变。 |
| **3. 礼花庆祝反馈** | `catdad/canvas-confetti` | `canvas-confetti` | 审阅批次全部拍板、贺卡拆封完成、导出成功时喷射当前主题配色的 `confettiColors` 彩带。 |
| **4. 矢量状态机交互动画** | `rive-app/rive-react` | `@rive-app/react-canvas` | 复杂可交互吉祥物、精细开关图标与引导动画。 |
| **5. 粒子爆裂微特效** | `mojs/mojs` | `@mojs/core` | 点赞、盖章确认、撕开瞬间的轻量几何粒子迸发。 |
| **6. 丝滑反馈吐司** | `emilkowalski/sonner` | `sonner` | 与按钮操作成对出现，替代原生 `alert()` / 简陋顶部红字。 |
| **7–8. React Native 端对应栈** | `software-mansion/react-native-reanimated` & `react-native-gesture-handler` | `react-native-reanimated` `react-native-gesture-handler` | 当目标项目是 React Native / Expo 手机应用时，用这两者替代 CSS transition 与 Web pointer 事件。 |

---

## 四、手机端 / React Native 专属扩展参考（6 个）

当用户的其他项目为 **React Native / Expo / iOS 端** 时直接对标采用：
- **开箱即用动效组件集**：`rit3zh/reacticx`
- **成套现代基础 UI（HeroUI）**：`heroui-inc/heroui`（Web Tailwind / React 端亦可用 `@heroui/react`）
- **弹簧动效示例集**：`amosgyamfi/open-source`（SwiftUI / 移动端物理弹簧曲线参考）
- **点赞/敲击特效**：`EmergeTools/Pow`（SwiftUI 触觉微动效标杆）
- **原生桌面小组件**：`callstackincubator/react-native-widgets`
- **AI 权限/安全护栏 UI**：`signerlabs/Shield`

---

## 五、真实踩坑与版本兼容备忘（必读！）

1. **`@base-ui/react` 包名与导入路径**：
   - 现行正式包为 `@base-ui/react`（v1.x），按子路径导入：`import { RadioGroup } from '@base-ui/react/radio-group'`、`import { Radio } from '@base-ui/react/radio'`（使用 `<Radio.Root>`）。
   - 如果宿主项目使用 **React 18** 且不想额外装无头库，`templates/SegmentedRadio.tsx` 已提供零 `@base-ui` 依赖的纯 ARIA + `@react-spring/web` 模式，键盘方向键与滑块弹簧完全一致。
2. **`@tanstack/react-table` v8 vs v9 差异**：
   - npm `latest`（v8.x，兼容 React 18/19）：直接 `import { useReactTable, getCoreRowModel, getSortedRowModel, flexRender, type ColumnDef } from '@tanstack/react-table'`。
   - 若项目锁了 v9 alpha/beta（如 `^9.3.x`）：需从 `@tanstack/react-table/legacy` 导入 `useLegacyTable` / `LegacyColumnDef`，并从 `@tanstack/react-table/flex-render` 导入 `flexRender`。动手前先看一眼 `node_modules/@tanstack/react-table/package.json` 的主版本号！
3. **`SegmentedRadio` 空字符串 `value: ''` 滑块消失坑**：
   - 很多筛选器的「全部」选项值是 `''`。测量 DOM 位置时**严禁写 `if (value)`**，必须用 `itemRefs.current.get(value)`，否则选中「全部」时弹簧白色滑块会隐身！
4. **`@formkit/auto-animate/react` TypeScript 泛型坑**：
   - 当同一个 hook 或列表容器是 `<aside>` / `<ul>` / `<section>` 而非 `<div>` 时，显式写 `useAutoAnimate<HTMLElement>({ duration: 180 })`，否则严格 TS 下 `tsc --noEmit` 会报 `RefObject<HTMLDivElement>` 类型不匹配。
5. **`shiki` v4 严格语言类型坑**：
   - 调用 `codeToHtml(code, { lang: normalized as BundledLanguage, theme })`，并对未知语言 fallback 到纯 `<pre><code>`，避免传入非内置语言名抛异常。
6. **离线单文件导出体积隔离坑**：
   - 若项目带有「导出离线单 HTML 作品」（如互动贺卡、独立报告导出），重型编辑器库（`shiki`、`mermaid`、`cmdk`、`sonner`、`@react-spring/web`）必须只留在编辑器壳层或通过 `React.lazy()` 按需分包，切勿被导出的嵌入式播放器入口静态 `import`。
7. **「伪装 `<select>` 外壳」弹出 Windows 原生黑白下拉框大坑（极易漏检！）**：
   - 很多项目（尤其是顶栏语言切换 `🌐 中 ∨`、排序框、每页条数）会给原生 `<select>` 写 `appearance: none; border-radius: 99px` 或把 `opacity: 0` 的透明 `<select>` 盖在图标按钮上。**浏览器 CSS 无法美化 `<option>` 原生系统弹窗**，在 Windows 深色主题下一点击就会弹出刺眼的系统黑白直角方框！
   - **根治方案**：全局搜索 `<select` 与 `<option` 确保业务代码残留为 **0**！优先改成平铺紧凑弹簧胶囊（如 `templates/ThemeStrip.tsx` 中的 `<LocaleStrip mode="inline" />`：`🌐 自动 | 中 | 日 | EN`）；若顶栏空间极窄必须用下拉收纳菜单，必须使用 `templates/GlassPopoverSelect.tsx`（基于 `@floating-ui/react` 渲染液态玻璃圆角浮层）。
