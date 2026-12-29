[![Liquid Glass Studio UI v2 · Y2K 黑粉主题，纯色标题与轻轻振翅的浅樱粉凤蝶](./assets/cover.png)](https://xinqwq.github.io/liquid-glass-studio-ui/)

<div align="center">

# Liquid Glass Studio UI

**给编程助手的界面设计技能**　转动模型，试听波形，拖过曲线读数。用同一套玻璃界面，搭出自己的创作工作台。

[![在线预览](./assets/preview.svg)](https://xinqwq.github.io/liquid-glass-studio-ui/)

[简体中文](https://xinqwq.github.io/liquid-glass-studio-ui/?lang=zh)　·　[日本語](https://xinqwq.github.io/liquid-glass-studio-ui/?lang=ja)　·　[English](https://xinqwq.github.io/liquid-glass-studio-ui/?lang=en)

[交互展台](#六个交互展台)　·　[开始使用](#开始使用)　·　[七套主题](#七套主题)　·　[动效图鉴](#动效图鉴)　·　[工作台](#工作台)　·　[技能指令](./SKILL.md)

**React 18 / 19**　 · 　**TypeScript**　 · 　**CSS + SVG**　 · 　[**MIT**](./LICENSE)

</div>

## 六个交互展台

> **[打开演示页](https://xinqwq.github.io/liquid-glass-studio-ui/?lang=zh)**　点「24 秒导览」，看模型旋转、数字滚动、海报切换和微动效。也可以[直接进入工作台](https://xinqwq.github.io/liquid-glass-studio-ui/?lang=zh#workbench)，自己拖动模型、试听音效、切换配色。
>
> **离线体验**　下载并解压整个目录，双击 [assets/studio.html](./assets/studio.html) 即可。无需安装依赖。在线版和离线版都支持中文、日语和英语。

![在浅樱粉与千禧粉之间切换，观察星环之心、波形、数字翻滚、海报轮播、审阅彩带和流程图](./assets/workbench.webp)

**打开动效，工作台就会自己演示。** 数字自动切换周期，海报依次移到中央，审阅示例逐项确认，撒完彩带再来一轮。进入 A/B 对比后，分界线会自动来回滑动。随时可以手动操作，空闲约 7.5 秒后该展台继续播放。想停在某一帧，点顶栏「暂停动效」，所有控件仍可操作。

| 展台 | 试试这个动作 |
| --- | --- |
| **01　模型展台** | 拖动「星环之心」，滚轮缩放。切到「律动」，打开线框，用时间轴停在想看的角度。方向键也能旋转，`Home` 复位。 |
| **02　波形试听** | 切换「火焰」和「风铃」，波形会静音起伏。点播放才有声音，拖过波形跳转，也可以试听自己的音频。 |
| **03　数字动画** | 切换 7、14、30 天，看各位数字依次滚动。在浏览量、收藏和下载之间切换，沿曲线查看每日数值。 |
| **04　图像画廊** | 滑动五张海报，点击中央作品放大。点「A/B 对比」，拖动分界线看两幅作品的差异。 |
| **05　审阅反馈** | 写下备注，逐项确认，看列表重排。切到表格按名称排序，确认三项后会撒下彩带。 |
| **06　富文档** | 切换预览和 Markdown 原文，复制片段，放大流程图。更换主题时，示例代码中的主题名也会更新。 |

按 **Ctrl / ⌘ + K** 搜索展台或主题，用方向键选中、回车确认，`Esc` 关闭弹窗。顶栏「暂停动效」同时暂停波形和正在试听的声音。「继续动效」只恢复画面，需要声音时请再点播放。系统启用减少动态效果后，数字直接显示结果，模型仍可手动旋转。

主页用 Canvas 实时绘制星环之心，通过 Web Audio 在本机解码内嵌的两段环境音效。静音时的扫光是预览，实际播放进度从零或手动选定的位置开始。本地试听限 **3 分钟、10 MB 以内**，文件留在浏览器中。数字使用演示数据。审阅进度会随循环重置，备注保留到刷新为止。文档区使用预置示例和 SVG 流程图。接入 GLB、骨骼动画或任意 Markdown 内容时，使用[工作台模板](#工作台)。

## 开始使用

### 交给编程助手

把整个 `liquid-glass-studio-ui` 文件夹放到一个技能目录里，确认下一层直接能看到 `SKILL.md`。从仓库压缩包解压时，先去掉文件夹名末尾的 `-main`。

| 使用环境 | 技能入口 |
| --- | --- |
| Antigravity | `~/.gemini/config/skills/liquid-glass-studio-ui/SKILL.md` |
| Codex | `~/.codex/skills/liquid-glass-studio-ui/SKILL.md` |

在新会话中粘贴这段话。写清要动的区域，也写清要保留的行为。

> 用 liquid-glass-studio-ui 给现有首页做一个 Y2K 黑粉功能区，采用 rose 主题。只放节点汇流、流式编写、对话回声和活动记录四张卡。桌面两列，手机一列。保留现有导航、接口和正文，提供暂停按钮，系统减少动态效果时显示静态图。完成后检查键盘操作和窄屏排版。

### 直接写进 React

已有 React + TypeScript 项目时，先从 [templates](./templates/) 复制 [tokens-and-glass.css](./templates/tokens-and-glass.css)、[feature-motion.css](./templates/feature-motion.css) 和 [FeatureMotion.tsx](./templates/FeatureMotion.tsx) 到 `src/studio/`。以下示例可放入 `src/FeatureSection.tsx`，然后在原首页挂载 `<FeatureSection />`。黑粉主题只作用于这个区块，无需另外安装动画库。

```tsx
import { useState } from 'react'
import './studio/tokens-and-glass.css'
import { FeatureCard } from './studio/FeatureMotion'

export default function FeatureSection() {
  const [paused, setPaused] = useState(false)
  return (
    <section data-theme="rose" aria-label="功能演示"
      style={{ maxWidth: 840, margin: 'auto', padding: 24, background: 'var(--bg-base)' }}>
      <button type="button" className="primary" onClick={() => setPaused(!paused)}>
        {paused ? '继续动效' : '暂停动效'}
      </button>
      <div className="lgm-grid" style={{ marginTop: 20 }}>
        <FeatureCard scene="network" index={1} paused={paused}
          title="连接素材" description="把分散的资源汇入同一座工作台。" />
        <FeatureCard scene="compose" index={2} paused={paused}
          title="撰写说明" description="从第一段草稿开始整理作品信息。" />
        <FeatureCard scene="reply" index={3} paused={paused}
          title="收集反馈" description="每条建议都能回到它对应的作品。" />
        <FeatureCard scene="activity" index={4} paused={paused}
          title="查看记录" description="从时间线里找回最近的修改。" />
      </div>
    </section>
  )
}
```

已有卡片外壳时，只取 `<FeatureMotion scene="compose" paused={paused} />`。组件自动引入 `feature-motion.css`。基础样式包含 `body`、按钮和全局减弱动效规则，接入已有设计系统时可只取字体、圆角和主题变量，改用宿主按钮并保留原有全局样式。

## 七套主题

![相同的微型界面依次使用瓷白、天青、朱砂、青林、暮紫、黑金与 Y2K 黑粉配色](./assets/themes.svg)

**Y2K 黑粉 · 一套主题，两种粉色**　选中「Y2K 黑粉」后，在配色区右侧切换 **浅樱粉 `#FFBFF8`** 和 **千禧粉 `#F54299`**。也可以按 `Ctrl / ⌘ + K` 搜索色名或色号。两款共用纯黑底、黑色玻璃和冷银高光，标题、按钮、模型反光、波形、曲线和彩带跟随选色。

主页初次打开使用浅樱粉。浏览器允许本地存储时，主页会记住上次选的粉色。React 模板默认瓷白，`ThemeStrip` 选中黑粉后显示同一组色钮。局部使用时，`data-theme="rose"` 对应浅樱粉，`data-theme="rose-pop"` 对应千禧粉。

| 主题 | ID | 底色 | 强调色 | 适合的页面 |
| --- | --- | --- | --- | --- |
| 瓷白极简 | `apple` | `#F5F5F7` | `#0071E3` | 工具面板、数据视图 |
| 汝窑天青 | `celadon` | `#F2F6F5` | `#0F766E` | 图录、轻量编辑器 |
| 宣纸朱砂 | `ming` | `#FAF6EE` | `#B9382C` | 长文、档案与叙事页 |
| 青林护眼 | `sage` | `#F2F5EF` | `#2F6F4E` | 阅读、批注与审阅 |
| 暮紫星夜 | `linear` | `#0C0C0E` | `#9580FF` | 代码与夜间工作台 |
| 黑金曜石 | `obsidian` | `#09090A` | `#E4BE78` | 作品集、藏品展台 |
| **Y2K 黑粉** | `rose` / `rose-pop` | `#000000` | `#FFBFF8` / `#F54299` | 动效展示、创意工具 |

<details>
<summary><strong>接入七色切换条，记住用户上一次的选择</strong></summary>

在基础样式之外，同目录放入 [themes.ts](./templates/themes.ts)、[ThemeStrip.tsx](./templates/ThemeStrip.tsx)、[Tooltip.tsx](./templates/Tooltip.tsx)、[SegmentedRadio.tsx](./templates/SegmentedRadio.tsx) 和 [GlassPopoverSelect.tsx](./templates/GlassPopoverSelect.tsx)。使用项目已有的包管理器，以下以 npm 为例。

```bash
npm i @react-spring/web @floating-ui/react lucide-react sonner
```

```tsx
import { Toaster } from 'sonner'
import './studio/tokens-and-glass.css'
import { ThemeStrip, useStudioTheme } from './studio/ThemeStrip'

export default function StudioBar() {
  const { themeId, setThemeId, themeMeta } = useStudioTheme(undefined, 'rose')
  return (
    <header className="glass-topbar">
      <ThemeStrip themeId={themeId} onChange={setThemeId} compact />
      <Toaster theme={themeMeta.mode} />
    </header>
  )
}
```

在应用壳层调用一次 `useStudioTheme`。如果希望上面的四张卡跟随顶栏切换，移除 `<section>` 上固定的 `data-theme` 属性，让它继承根元素的主题。已保存的主题优先于第二个参数。首屏使用相同的 HTML 默认值，将 [ThemeStrip 顶部的同步脚本](./templates/ThemeStrip.tsx) 放入 `<head>`，并保持存储键 `studio_ui_theme_v2` 一致。已有存储值需通过白名单校验。

CSS 从根元素继承颜色。给 3D、声波及 Markdown 组件显式传入 `themeId`，并将 `themeMeta.mode`、`themeMeta.confettiColors` 传给使用它们的外部组件。语言条 `LocaleStrip` 只负责选择，翻译与持久化交给宿主。

</details>

## 动效图鉴

![九张卡片的实录，展示光点沿线传输、文稿生成、文件同步、气泡回复、事件滚动、滑轨调节、行内校对、逐行评分与终端输入](./assets/motion.gif)

**让标题留在原地，让插图讲清楚一个动作。** 把一个循环拆成等待、变化和结果停留三段。比如终端先留出提示符，逐字键入，最后让结果停一会儿，眼睛才跟得上。

| `scene` | 画面 | 可以用在哪里 |
| --- | --- | --- |
| `network` | 六路光点沿圆角线路汇入中心 | 插件、资源接入 |
| `compose` | 色条沿文本行展开，句尾闪过星芒 | 辅助写作、草稿生成 |
| `sync` | 文件旁依次出现确认勾 | 导出、版本合并 |
| `reply` | 上方提问轻摆，下方气泡回弹、三点起伏 | 帮助中心、问答入口 |
| `activity` | 表头固定，记录逐行上移并短暂停留 | 日志、近期动态 |
| `tune` | 三个滑块交错移动 | 参数、偏好设置 |
| `lint` | 波浪线标出片段，星芒扫过修订处 | 文本校对、格式检查 |
| `audit` | 高亮带逐行扫过分数 | 质量评估、检查清单 |
| `terminal` | 等宽字符逐个露出，光标跟随，最后回显结果 | 命令行、构建流程 |

- **组合**　`FeatureCard` 接收 `scene`、`title`、`description`，可传 `index` 和 `paused`。`.lgm-grid` 按可用宽度排版，单独使用 `FeatureMotion` 可沿用已有卡框。
- **节奏**　主循环为 4.8 秒，轨迹和星芒用 2.4 秒，气泡里的点用 1.2 秒。节点和滑块错开相位，列表复制一段数据来衔接首尾。
- **可访问性**　SVG 是装饰图。把标题、说明、真实状态放在可读的 HTML 中。离开视口时暂停，系统选择减少动态效果时显示静态图。常驻循环请提供可聚焦的暂停按钮。
- **数据边界**　终端不会执行命令，示例分数、文件和时间也不会读写项目。实际上传进度、失败提示和审阅结论应来自业务状态。

## 工作台

按页面挑组件即可。下面列出各模块直接需要的外部包，React、React DOM、TypeScript 和本地相对导入按宿主项目提供。

| 页面 | 模板与入口 | 外部包 |
| --- | --- | --- |
| 主题与玻璃外壳 | [themes.ts](./templates/themes.ts) · [tokens-and-glass.css](./templates/tokens-and-glass.css) | 无 |
| 顶栏与语言 | [ThemeStrip / LocaleStrip](./templates/ThemeStrip.tsx) · [Tooltip](./templates/Tooltip.tsx) | `lucide-react`、`sonner`，以及下面两行的依赖 |
| 少量选项 | [SegmentedRadio](./templates/SegmentedRadio.tsx) | `@react-spring/web` |
| 紧凑选择菜单 | [GlassPopoverSelect](./templates/GlassPopoverSelect.tsx) | `@floating-ui/react`、`lucide-react` |
| 功能卡与动态插图 | [FeatureMotion.tsx](./templates/FeatureMotion.tsx) · [feature-motion.css](./templates/feature-motion.css) | 无 |
| 图片对比与轮播 | [ImageShowcase](./templates/ImageShowcase.tsx) | `embla-carousel-react`、`react-medium-image-zoom`、`lucide-react`、`@react-spring/web` |
| 自定义三维场景 | [ModelShowcaseThree](./templates/ModelShowcaseThree.tsx) | `three`，开发时配套 `@types/three` |
| GLB 与骨骼动画 | [ModelShowcaseBabylon](./templates/ModelShowcaseBabylon.tsx) | `babylonjs`、`babylonjs-loaders`、`babylonjs-inspector`、`lucide-react`、`@react-spring/web` |
| 多版本试听 | [useAudioAudition](./templates/useAudioAudition.ts) · [WaveformPlayer](./templates/WaveformPlayer.tsx) | 浏览器 Web Audio 和 Canvas |
| 富文档阅读 | [RichMarkdown](./templates/RichMarkdown.tsx) | `react-markdown`、`remark-gfm`、`react-medium-image-zoom`、`shiki`、`mermaid`、`lucide-react`、`sonner` |
| 快捷检索 | [CommandPalette](./templates/CommandPalette.tsx) | `cmdk`、`lucide-react` |

### 页面怎么拼

<details>
<summary><strong>01　悬浮顶栏、选择器与键盘检索</strong></summary>

顶栏与侧栏留约 12 px 边距，给 `.glass-topbar`、`.glass-sidebar` 配置布局与圆角。小范围筛选优先用 `SegmentedRadio`，保留值为 `''` 的「全部」项，验证方向键、Home 和 End。窄栏使用 `GlassPopoverSelect`，检查弹层的遮挡、选中标记和 Esc 关闭后的焦点。

百级列表可用 `ChunkedGroupSwitcher`，默认按十项分组。`CommandPalette` 使用受控的 `open` 和 `onOpenChange`，每个 `groups` 条目包含 `heading`、`items`，由各项的 `onPick` 负责跳转。只挂载一处全局 Ctrl / ⌘ + K 监听器。

</details>

<details>
<summary><strong>02　图片画廊与单屏对比</strong></summary>

`MediaCard` 放缩略图，`ReferenceCarousel` 浏览参考图，`TactileUploadButton` 接受宿主上传逻辑。详情页用 `SingleScreenViewportStage`，把相机或分组按钮放入 `inlineToolbar`，用 `chromeOffsetPx` 扣除真实顶栏高度，默认 164 px。图片保持 `object-fit: contain`，在矮屏、长标题与浏览器放大时允许页面正常滚动。

</details>

<details>
<summary><strong>03　3D 展台如何选引擎</strong></summary>

已有 Three.js 场景时，在 `onMountScene` 把网格放进 `rootGroup`，修改后调用 `requestRender()`，卸载时释放自建资源。换主题只更新背景、雾色与切割垫。

需要直接看 GLB 动作时，给 Babylon.js 组件传 `glbUrl`。模板会按包围盒对焦，切动作前还原骨骼初始姿态，支持单次、循环和 0.25× 到 2× 倍速。单次播放结束显示末帧。Inspector 按需加载，生产界面可设 `enableInspector={false}`。

三个 Babylon 包请使用相同版本。若安装的 `babylonjs-inspector` 已含 `babylon.inspector-v2.module.d.ts`，但严格类型检查仍报 TS7016，在项目包含的 `src/env.d.ts` 中加入下行即可。

```ts
/// <reference types="babylonjs-inspector/babylon.inspector-v2.module" />
```

</details>

<details>
<summary><strong>04　音频、波形与快速切换</strong></summary>

只挂一个 `<audio {...a.audioElementProps} />`，其中 `a = useAudioAudition()`。从用户操作调用 `a.playTrack(track, 0, false)`，切分类、翻页或遇到空资源时调用 `a.stopPlayback()`。`sortBatchesNewestFirst` 按时间排列批次。

将 `a.audioEl`、`a.nowPlaying?.src ?? null`、`currentTime`、`duration` 和 `themeId` 传给 `WaveformPlayer`，在 `onSeek` 中更新音频时间。波形按原生采样率解码，提取 384 桶峰值。默认缓存使用完整 URL，私有签名地址应先改为非敏感资源键或关闭本地持久化。

</details>

<details>
<summary><strong>05　Markdown、流程图与人工审阅</strong></summary>

`RichMarkdown` 接收 `content`、`themeId` 和可选的 `resolveAssetUrl`。Shiki 高亮代码，Mermaid 绘制流程图。需要独立目录时，用 `extractHeadings` 提取二、三级标题，在页面侧栏渲染链接。

审阅页按主体聚合，每个主体一张单，子项折叠抽查。把选择、修改意见、内容指纹和更新时间一起保存。内容变化后保留旧意见并提示复核。主页演示了排序、列表重排、滚动数字和完成彩带。接入业务数据时，由宿主提供保存接口、内容指纹比对与真实统计值。

</details>

## 交付前检查

- [ ] 切换七套主题和黑粉的两种粉色并刷新，核对文字、焦点、弹层、波形和 3D 背景。确认原有数据与用户选择仍在。
- [ ] 用键盘完成主题切换、筛选和关闭弹层。小屏不横向溢出，系统减少动态效果时仍能读懂功能。
- [ ] 反复切歌、切换骨骼动作，检查残留声音和姿态。只对已接入的模块做对应验证。
- [ ] 执行宿主的类型检查、测试和构建。离线导出的播放器保持轻量，编辑器与检查器按需引入。

## 延伸阅读

[技能入口](./SKILL.md)　·　[组件选型与兼容性](./references/open-source-library-matrix.md)　·　[3D、图像与音频](./references/showcase-3d-image-media.md)　·　[审阅与数据工作台](./references/review-and-data-workbenches.md)

技能包包含 **15 个模板、3 份专题指南、6 个展示资源**，以及 `README.md`、`SKILL.md` 和 `LICENSE`。共 27 个文件。主页独立运行，不依赖项目数据、账户或远程服务。

功能卡片的节奏参考 [ReadMe AI](https://readme.com/ai)。本包使用独立绘制的 SVG、Canvas 图形、CSS 动画和通用示例，封面与动图来自本地演示。壁炉微焰与琉璃风铃由 OpenAI Sound 生成，经过电平调整和淡入淡出处理，内嵌于演示页。代码和文档采用 [MIT 许可](./LICENSE)，接入的第三方库遵循各自的许可证。
