/**
 * Babylon.js 3D 模型（GLB / glTF）高规格展台模板
 * - 自动计算可见网格包围盒对焦（frameBabylonModel），兼容微小道具与巨型建筑/船只
 * - 切主题时原地平滑更新 scene.clearColor，绝不销毁重建 WebGL 上下文
 * - 内置零下拉框横向动作胶囊切换（切换前自动还原初始骨骼姿态）与 0.25×–2× 弹簧倍速条
 */
import { useEffect, useRef, useState } from 'react';
import {
  ArcRotateCamera,
  Color4,
  Engine,
  HemisphericLight,
  Scene,
  SceneLoader,
  Vector3,
  type AnimationGroup,
  type FramingBehavior,
} from 'babylonjs';
import 'babylonjs-loaders';
import { Pause, Play, Repeat, RotateCcw } from 'lucide-react';
import { SegmentedRadio } from './SegmentedRadio';
import { getThemeMeta, type ThemeId } from './themes';

export function frameBabylonModel(scene: Scene) {
  if (!scene.activeCamera) scene.createDefaultCamera(true);
  const camera = scene.activeCamera as ArcRotateCamera;
  camera.useFramingBehavior = true;
  const framing = camera.getBehaviorByName('Framing') as FramingBehavior;
  framing.framingTime = 0;
  framing.elevationReturnTime = -1;
  camera.lowerRadiusLimit = null;
  const bounds = scene.getWorldExtends(m => m.isVisible && m.isEnabled() && m.getTotalVertices() > 0);
  framing.zoomOnBoundingInfo(bounds.min, bounds.max);
  camera.alpha = Math.PI / 4;
  camera.beta = Math.PI / 2.5;
  camera.minZ = Math.max(camera.radius / 1000, 0.0001);
  camera.maxZ = Math.max(camera.radius * 1000, 100);
  camera.lowerRadiusLimit = camera.radius * 0.05;
  camera.upperRadiusLimit = camera.radius * 20;
  camera.wheelDeltaPercentage = 0.01;
  camera.attachControl(false);
  return bounds.max.subtract(bounds.min);
}

export function ModelShowcaseBabylon({
  glbUrl,
  themeId = 'apple',
  enableInspector = true,
}: {
  glbUrl: string;
  themeId?: ThemeId;
  enableInspector?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const inspectorRef = useRef<{ Hide: () => void } | null>(null);
  const spinningRef = useRef(false);

  const [spin, setSpin] = useState(false);
  const [wire, setWire] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [loading, setLoading] = useState('正在读取模型…');
  const [error, setError] = useState('');
  const [summary, setSummary] = useState('');
  const [boundsText, setBoundsText] = useState('');
  const [animations, setAnimations] = useState<AnimationGroup[]>([]);

  // 切主题原地更新清屏色，零闪烁
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const [r, g, b, a] = getThemeMeta(themeId).babylonClearRgba;
    scene.clearColor = new Color4(r, g, b, a);
  }, [themeId]);

  useEffect(() => {
    let disposed = false;
    let engine: Engine;
    let scene: Scene;
    setError('');
    setSummary('');
    setBoundsText('');
    setLoading('正在读取模型…');
    setAnimations([]);
    setInspectorOpen(false);
    setWire(false);
    setSpin(false);
    spinningRef.current = false;

    try {
      engine = new Engine(canvasRef.current!, true, { preserveDrawingBuffer: true, stencil: true });
      engine.setHardwareScalingLevel(Math.max(1, window.devicePixelRatio / 1.5));
      scene = new Scene(engine);
      const [r, g, b, a] = getThemeMeta(themeId).babylonClearRgba;
      scene.clearColor = new Color4(r, g, b, a);
      new HemisphericLight('PreviewLight', new Vector3(0.5, 1, 0.5), scene).intensity = 1.25;
      sceneRef.current = scene;
    } catch (e) {
      setError(`无法启动 WebGL：${String(e)}`);
      setLoading('');
      return;
    }

    const resize = new ResizeObserver(() => engine.resize());
    resize.observe(hostRef.current!);

    SceneLoader.LoadAssetContainerAsync(
      '',
      glbUrl,
      scene,
      ev => {
        if (!disposed && ev.lengthComputable && ev.total) {
          setLoading(`正在读取模型 · ${Math.round((ev.loaded / ev.total) * 100)}%`);
        }
      },
      '.glb'
    )
      .then(container => {
        if (disposed) {
          container.dispose();
          return;
        }
        container.addAllToScene();
        container.animationGroups.forEach(g => g.stop());
        setAnimations(container.animationGroups.filter(g => g.targetedAnimations.length > 0));
        const extent = frameBabylonModel(scene);
        setBoundsText([extent.x, extent.y, extent.z].map(n => n.toFixed(3)).join(' × '));
        const meshes = container.meshes.filter(m => m.getTotalVertices() > 0);
        const verts = meshes.reduce((s, m) => s + m.getTotalVertices(), 0);
        setSummary(`已加载 ${meshes.length} 个网格 · ${verts.toLocaleString('zh-CN')} 顶点`);
        setLoading('');
        engine.resize();
        engine.runRenderLoop(() => {
          const cam = scene.activeCamera as ArcRotateCamera;
          if (cam) {
            cam.panningSensibility = 5000 / cam.radius;
            cam.speed = cam.radius * 0.2;
            if (spinningRef.current) cam.alpha += engine.getDeltaTime() / 8000;
          }
          scene.render();
        });
      })
      .catch(e => {
        if (!disposed) {
          setError(`模型加载失败：${e instanceof Error ? e.message : String(e)}`);
          setLoading('');
        }
      });

    return () => {
      disposed = true;
      inspectorRef.current?.Hide();
      inspectorRef.current = null;
      resize.disconnect();
      sceneRef.current = null;
      engine.stopRenderLoop();
      scene.dispose();
      engine.dispose();
    };
  }, [glbUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  async function toggleInspector() {
    const scene = sceneRef.current;
    if (!scene || loading) return;
    if (inspectorOpen) {
      inspectorRef.current?.Hide();
      setInspectorOpen(false);
      return;
    }
    try {
      const mod = (await import('babylonjs-inspector')) as unknown as {
        Inspector: { Show: (s: Scene, opts: object) => void; Hide: () => void };
      };
      if (sceneRef.current !== scene || scene.isDisposed) return;
      mod.Inspector.Show(scene, { embedMode: true, globalRoot: hostRef.current!, overlay: false });
      inspectorRef.current = mod.Inspector;
      setInspectorOpen(true);
    } catch (e) {
      setError(`Inspector 按需加载失败：${String(e)}`);
    }
  }

  return (
    <section className="viewer" aria-label="3D 模型预览">
      <div className="viewer-toolbar">
        <span className="engine-tag">BABYLON.JS · 3D STAGE</span>
        <div className="toolbar-actions">
          <button
            type="button"
            disabled={!!loading || !summary}
            onClick={() => sceneRef.current && frameBabylonModel(sceneRef.current)}
          >
            适应视图
          </button>
          <button
            type="button"
            disabled={!!loading || !summary}
            aria-pressed={wire}
            onClick={() => {
              const next = !wire;
              setWire(next);
              if (sceneRef.current) sceneRef.current.forceWireframe = next;
            }}
          >
            线框
          </button>
          <button
            type="button"
            disabled={!!loading || !summary}
            aria-pressed={spin}
            onClick={() => {
              spinningRef.current = !spin;
              setSpin(!spin);
            }}
          >
            自动旋转
          </button>
          {enableInspector && (
            <button
              type="button"
              disabled={!!loading || !summary}
              aria-pressed={inspectorOpen}
              onClick={() => void toggleInspector()}
            >
              Inspector ↗
            </button>
          )}
        </div>
      </div>

      <div className="viewer-engine" ref={hostRef}>
        <canvas ref={canvasRef} aria-label="拖动旋转模型，滚轮缩放，右键平移" tabIndex={0} />
        {loading && <div className="viewer-message" role="status">{loading}</div>}
        {error && <div className="viewer-message error" role="alert">{error}</div>}
      </div>

      {!loading && summary && (
        animations.length > 0 ? (
          <BabylonAnimationBar groups={animations} />
        ) : (
          <p style={{ margin: 0, padding: '10px 14px', fontSize: 11.5, color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-elevated)' }}>
            此模型未包含内置动画片段
          </p>
        )
      )}

      <div className="viewer-footer">
        <span>{summary || 'GLB 实时预览'}{boundsText ? ` · 包围盒 ${boundsText}` : ''}</span>
        <span>拖动旋转 · 滚轮缩放 · 右键平移</span>
      </div>
    </section>
  );
}

function BabylonAnimationBar({ groups }: { groups: AnimationGroup[] }) {
  const active = useRef(groups[0]);
  const restorePose = useRef<() => void>(() => {});
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [frame, setFrame] = useState(groups[0].from);
  const group = groups[selected];
  const fps = group.targetedAnimations[0]?.animation.framePerSecond || 30;
  const duration = Math.max(0, (group.to - group.from) / fps);
  const elapsed = Math.max(0, Math.min(duration, (frame - group.from) / fps));

  useEffect(() => {
    // 不同动作可能只驱动部分骨骼；初始化时快照所有目标属性的初始姿态，切动作前先还原以避免手脚扭曲串姿势
    const originals = new Map<object, Map<string, unknown>>();
    const cloneVal = (v: unknown) =>
      v && typeof v === 'object' && 'clone' in v && typeof (v as { clone: unknown }).clone === 'function'
        ? (v as { clone: () => unknown }).clone()
        : v;

    for (const clip of groups) {
      for (const { animation, target } of clip.targetedAnimations) {
        const path = animation.targetPropertyPath;
        if (!path?.length) continue;
        const owner = path
          .slice(0, -1)
          .reduce(
            (cur: Record<string, unknown> | undefined, key: string) =>
              cur?.[key] as Record<string, unknown> | undefined,
            target as Record<string, unknown> | undefined,
          );
        if (!owner) continue;
        if (!originals.has(owner)) originals.set(owner, new Map());
        const propMap = originals.get(owner)!;
        const leafKey = path[path.length - 1];
        if (!propMap.has(leafKey)) propMap.set(leafKey, cloneVal(owner[leafKey]));
      }
    }

    restorePose.current = () => {
      for (const [owner, propMap] of originals) {
        for (const [k, val] of propMap) {
          (owner as Record<string, unknown>)[k] = cloneVal(val);
        }
      }
    };

    active.current = groups[0];
    active.current.start(true, 1).pause().goToFrame(active.current.from);

    const endObservers = groups.map(clip =>
      clip.onAnimationGroupEndObservable.add(() => {
        if (active.current === clip) {
          setPlaying(false);
          setFrame(clip.to);
        }
      }),
    );

    const timer = window.setInterval(() => {
      const clip = active.current;
      if (clip.getScene().isDisposed) return;
      setPlaying(clip.isPlaying);
      if (clip.isStarted) setFrame(clip.getCurrentFrame());
    }, 100);
    return () => {
      window.clearInterval(timer);
      groups.forEach((c, idx) => {
        c.onAnimationGroupEndObservable.remove(endObservers[idx]);
        if (!c.getScene().isDisposed) c.stop(true);
      });
      if (!groups[0].getScene().isDisposed) restorePose.current();
    };
  }, [groups]);

  const selectClip = (idx: number) => {
    groups.forEach(c => c.stop(true));
    restorePose.current();
    const next = groups[idx];
    active.current = next;
    next.start(loop, speed).goToFrame(next.from);
    setSelected(idx);
    setFrame(next.from);
    setPlaying(true);
  };

  const toggle = () => {
    if (group.isPlaying) {
      group.pause();
      setPlaying(false);
    } else {
      group.play(loop);
      group.speedRatio = speed;
      if (frame >= group.to) group.goToFrame(group.from);
      setPlaying(true);
    }
  };

  const seek = (nextFrame: number) => {
    if (!group.isStarted) group.start(loop, speed);
    group.pause().goToFrame(nextFrame);
    setFrame(nextFrame);
    setPlaying(false);
  };

  return (
    <div className="animation-controls">
      <div className="animation-clip-strip" role="radiogroup" aria-label="选择模型动作">
        {groups.map((clip, i) => (
          <button
            key={clip.uniqueId}
            type="button"
            className={`anim-clip-pill${selected === i ? ' is-active' : ''}`}
            onClick={() => selectClip(i)}
          >
            {clip.name || `动作 ${i + 1}`}
          </button>
        ))}
      </div>

      <div className="animation-actions">
        <button type="button" className="primary" onClick={toggle} disabled={duration <= 0}>
          {playing ? <Pause size={13} /> : <Play size={13} />}
          {playing ? '暂停' : '播放'}
        </button>
        <button type="button" className="ghost-btn" onClick={() => seek(group.from)}>
          <RotateCcw size={13} /> 开头
        </button>
        <SegmentedRadio
          size="sm"
          ariaLabel="循环模式"
          value={loop ? 'loop' : 'once'}
          onChange={v => {
            const next = v === 'loop';
            group.loopAnimation = next;
            setLoop(next);
          }}
          options={[
            { value: 'loop', label: <><Repeat size={12} /> 循环</> },
            { value: 'once', label: '单次' },
          ]}
        />
        <SegmentedRadio
          size="sm"
          ariaLabel="动作倍速"
          value={String(speed)}
          onChange={v => {
            const val = Number(v);
            group.speedRatio = val;
            setSpeed(val);
          }}
          options={[
            { value: '0.25', label: '0.25×' },
            { value: '0.5', label: '0.5×' },
            { value: '1', label: '1×' },
            { value: '1.5', label: '1.5×' },
            { value: '2', label: '2×' },
          ]}
        />
      </div>

      <div className="animation-timeline">
        <input
          type="range"
          min={group.from}
          max={group.to}
          step="any"
          value={frame}
          onChange={e => seek(Number(e.target.value))}
          aria-label="动作进度"
        />
        <output>{elapsed.toFixed(2)} / {duration.toFixed(2)}s</output>
      </div>
    </div>
  );
}
