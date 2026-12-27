# 3D 模型、图片画廊与音频声波高规格展示规范

无论是游戏资产库（GLB/FBX）、手工立体书/CAD 几何工作台（Three.js），还是插画/贴纸/摄影作品集，展示层都必须做到**「展品是绝对主角、控件全横向无下拉、切主题画布同步换底色且零黑屏闪烁」**。

---

## 一、3D 模型与立体结构展示（双引擎规范）

### 1. 通用展台结构（三段式舱体 + 右侧参数档案栏）
- **顶栏工具条（`.viewer-toolbar`）**：
  - 左侧：引擎与渲染模式徽标（如 `THREE.JS · PBR` 或 `BABYLON.JS · GLB`），或模型多版本横向切换条（`SegmentedRadio`：白模 / 带贴图 / 不同 LOD，**绝不用下拉框**）。
  - 右侧：高频检视胶囊按钮（`适应视图`、`线框`、`自动旋转`、`剖切/展开`、`Inspector ↗`），使用 `aria-pressed={active}` 高亮当前激活态。
- **画布舞台（`.viewer-engine`）**：
  - 设 `touch-action: none` 并捕获画布内滚轮事件，防止缩放 3D 模型时连带滚动外层网页或弹窗。
  - 加载态与错误态使用半透明毛玻璃浮层叠在画布上方，**切换参数、重播动作或切换界面主题时，严禁销毁重建 `WebGLRenderer` / `Engine`**（原地更新材质、`scene.background` 或调用 `replay()`，避免重建画布造成的黑屏）。
- **底部动作/时间轴控制舱（`.animation-controls`）**：
  - **动作列表**：横向可滚动胶囊单选条（`.animation-clip-strip`），切换动作前先还原初始骨骼/几何姿态（防止不同动作通道残留变形）。
  - **播放与倍速**：`播放/暂停` 主按钮 + `回到开头` + 循环开关（`SegmentedRadio`: `循环` / `单次`）+ 倍速开关（`SegmentedRadio`: `0.25×` / `0.5×` / `1×` / `1.5×` / `2×`）+ 进度/开合角 `<input type="range">` 与等宽数字 `<output>`（如 `110° 开合` 或 `1.24 / 3.50 秒`）。
- **右侧模型档案栏（`.detail-info`）**：
  - 等宽对齐 `<dl>` 展示核心几何指标（三角面、顶点、网格/零件数、材质、纹理、包围盒尺寸 `X × Y × Z`、文件体积或安全校验状态）。
  - 超高面数或碰撞越界时直接用琥珀/朱红提示框醒目预警；底部配「一键复制规范路径 / 导出图纸」按钮 + `sonner` 吐司反馈。

### 2. Three.js 工作桌与主题联动（适用于立体书、CAD、场景实验台）
- **随主题实时换桌色**：从 `getThemeMeta(themeId)` 读取 `threeDeskBg`、`threeMatPrimary`、`threeMatGrid`，在 `useEffect([themeId])` 中原地调用：
  ```ts
  scene.background = new THREE.Color(meta.threeDeskBg);
  if (scene.fog instanceof THREE.Fog) scene.fog.color.set(meta.threeDeskBg);
  ```
  之后触发一次按需 `render()`，既让 3D 工作桌与外框毛玻璃浑然一体，又省电不掉帧。
- **薄片/纸艺防闪烁细节**：双面零厚度纸片或贴花叠加在同一平面时，底面材质开启 `polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4`，阴影主光设置合理 `shadow.bias` 与 `normalBias` 消除摩尔纹（shadow acne）。
- 完整现成模板见 [../templates/ModelShowcaseThree.tsx](../templates/ModelShowcaseThree.tsx)。

### 3. Babylon.js 专属（适用于标准 GLB/glTF 资产库与骨骼动作审阅）
- 使用 `FramingBehavior` 自动计算可见网格的 `getWorldExtends` 包围盒，动态设置 `minZ = radius / 1000`、`lowerRadiusLimit = radius * 0.05` 与平移灵敏度 `5000 / camera.radius`，确保从 2 厘米小道具到 50 米大型建筑都能一键满框居中且不穿模裁剪。
- **切动作防串骨骼姿态（`restorePose` 必做！）**：不同动作片段往往只驱动部分骨骼子集；初始化时必须遍历全部 `targetedAnimations` 快照并 `.clone()` 原始属性，每次切换动作前先停止旧动作并调用 `restorePose()` 还原初始骨骼姿态，同时监听 `onAnimationGroupEndObservable` 处理单次播放结束，模板停在末帧。若业务要求播完回到初始姿态，在结束回调中另行恢复。
- `babylonjs-inspector` 使用 `await import('babylonjs-inspector')` 动态懒加载（`embedMode: true`），避免拖慢首屏体积。
- 完整现成模板见 [../templates/ModelShowcaseBabylon.tsx](../templates/ModelShowcaseBabylon.tsx)。

---

## 二、图片、插画、贴纸与参考图展示规范

1. **网格缩略图卡片（`MediaCard`）**
   - 图片容器固定比例或统一高度（如 `204px` 或 `13:18` 竖版画幅），底色使用主题专属径向柔光展台 `background: var(--thumb-stage)`——即便展示带白边的异形透明 PNG 贴纸或暗色模型渲染图，边缘层次都清晰干净！
   - 左上角贴半透明毛玻璃格式/系列角标（`.image-corner`，如 `WEBP`、`GLB`、`异形模切`）；右下角在卡片悬停或键盘聚焦时平滑浮现操作胶囊（`.preview-hint`，如 `放大预览 ↗` 或 `选用模板`）。
   - 全量加 `loading="lazy"` 与 `decoding="async"`，首屏主视觉图直连预热不走多余 Base64 往返。

2. **多图配套参考画廊（`ReferenceCarousel`）**
   - 严禁把十几张参考图竖着堆满整屏，也不要做每次只能硬翻一格的死板轮播。
   - 统一采用 `embla-carousel-react`（`dragFree: true` 鼠标/手指自由惯性横拖 + 左右翻页按钮），每张幻灯片包裹 `react-medium-image-zoom` 的 `<Zoom>`，**点一下原地丝滑放大看笔触/UV 细节，再点或滚轮即收回**，卡片底栏保留文件名与新标签页打开原图图标。

3. **多系列手牌扇形展开 / 悬浮放大镜（Fan Decks & Loupe）**
   - 当模板按系列分组（如 4 组主题手牌）时：桌面端悬停平滑扇形展开、紧凑侧栏悬停可在旁侧 Portal 弹出高清放大镜预览（Loupe），触屏端点击锁定展开，按 `Escape` 收拢归位，且边缘卡片上浮与横向偏移需收紧，避免斜压邻卡。

4. **100% 缩放单屏免滚动看全图 & 百级条目「10 个一组」两级分批**
   - **单屏看全大图（`SingleScreenViewportStage`）**：做多图同屏对比或高清大图审阅时，用户在 100% 浏览器分辨率下若还要上下拉滚动条才能看全画面边缘会严重打断审阅。必须将子视角/机位胶囊条直接塞进标题行中部空白区（`inlineToolbar`，零额外行高），并将画框高度锁为 `calc(100dvh - chromeOffsetPx)` + `object-fit: contain`，一屏完整呈现 16:9 / 4:3 全图。
   - **百级条目「10 个一组」分批（`ChunkedGroupSwitcher`）**：当场景、分镜或画集有几十上百项时，平铺会撑爆顶栏，下拉框又难找；统一使用两级 `SegmentedRadio`（第一级选 `01–10` / `11–20` 区间，第二级选组内 10 项）。

5. **图片上传与取色交互**
   - 上传入口使用圆角虚线/实心胶囊按钮（或 `react-dropzone` 拖入区），上传处理中锁定 `disabled` 并显示旋转加载图标；异步缩图完成后**必须用函数式状态更新（`setState(prev => ...)`）**合并，防止覆盖用户在缩图期间刚输入的文字。
   - 完整现成模板见 [../templates/ImageShowcase.tsx](../templates/ImageShowcase.tsx)。

---

## 三、音频声波、点选即播与多变体强同步规范

- **全局单 `<audio>` 实例 + `data-token` 令牌围栏防串音（`useAudioAudition.ts`）**：
  - 列表切歌复用同一个 `<audio>` 元素，音频 URL 附带 `?v=<sha256前8位>` 防旧缓存；切歌赋值 `el.src = nextSrc` 前先 `el.pause()`，赋值后**严禁再额外调用 `el.load()`**。
  - 每次触发播放递增 `playTokenRef` 并写入 `el.setAttribute('data-token', token)`：所有 `<audio>` 事件（`onPlaying` / `onTimeUpdate` / `onLoadedMetadata` / `onEnded` / `onError`）与多变体自动连放定时器必须核对当前令牌，彻底根治快速连点或短音效连放时“标题改了却播了上一条声音/跳错变体”的竞态！对当前活跃令牌偶发的瞬态 `AbortError` 在 `canplay` 自动重试一次，绝不静默吞掉导致漏播。
  - **切筛选 / 翻页 / 点中无音频条目必须立即 `stopPlayback()`**：一旦切换分类、批次、页码，或点选/方向键跳到暂无音频文件的条目，立刻暂停并移除 `<audio src>`、取消连放队列并清空波形，严禁让上一条声音和旧波形继续留在顶栏误导试听。
- **第 0 帧锁源原生采样率声波 + 全变体并行预解码（`WaveformPlayer.tsx`）**：
  - **严禁让 `WaveSurfer.create({ media: audioEl })` 直接拉取音频或改写 `audioEl.src`**（默认 `fetchBlob` 后覆写 `blob:` URL 会打断首次 `play()`，且默认 `sampleRate: 8000` 软件重采样长音频极慢）。
  - 使用单例原生硬件采样率 `AudioContext` 提取 384 桶归一化峰值 + 内存与 `localStorage` 双级 LRU 缓存；渲染期同步校验 `peakState?.src === src`（第 0 帧立刻清空旧波形，解析中显式展示脉冲胶囊 `正在解析「…」波形…`）；点击含多变体的音效时并行调用 `prefetchWaveformPeaks` 预解码该条目的全部变体，切换变体时优先复用已缓存的波形。
- **批次/版本按真实时间倒序 & 避免碎批次**：
  - 批次筛选栏严禁对批次名做字典序 `.sort()`；必须按清单 `updated_at` 或文件修改时间动态排为 **新 → 旧**（`sortBatchesNewestFirst`）并为榜首自动标 `最新`；仅含 2–4 条的调音小样建议直接挂载为同动作末尾对比变体，避免顶栏堆满碎批次。
- **循环接缝与零下拉 A/B 对照**：支持循环的曲目在波形对应百分比画琥珀色 `循环点 Xs` 竖线并提供「听接缝」（跳至曲尾前 8 秒循环）按钮；A/B 对照用横向 `SegmentedRadio` + 即时筛选胶囊条并自动计算 LUFS 响度差。
- 完整现成模板见 [../templates/WaveformPlayer.tsx](../templates/WaveformPlayer.tsx) 与 [../templates/useAudioAudition.ts](../templates/useAudioAudition.ts)。
