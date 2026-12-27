/**
 * Three.js 3D 模型与立体结构展台模板（特别适配纸艺立体书、CAD 结构、场景实验台等 Three.js 工程）
 * - WebGLRenderer 只在挂载时创建一次；切换主题、调整开合角度或点击「重置」全部原地更新，0ms 零黑屏闪烁！
 * - 自动将当前主题的 threeDeskBg / threeMatPrimary / threeMatGrid 同步到 3D 工作桌背景、远雾与切割垫板网格
 * - 默认按需渲染（OrbitControls 交互或参数变更时才绘制，自动旋转开启时才走 rAF），手机端省电不发热
 */
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { getThemeMeta, type ThemeId, type ThemeMeta } from './themes';

/** 生成随主题换色的 3D 手工切割垫板网格纹理 */
export function createThemedCuttingMatTexture(meta: ThemeMeta): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = meta.threeMatPrimary;
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = meta.threeMatGrid;
  ctx.lineWidth = 1;
  for (let i = 0; i <= S; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, S);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(S, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 12);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export type ThreeStageContext = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  rootGroup: THREE.Group;
  requestRender: () => void;
};

export function ModelShowcaseThree({
  themeId = 'apple',
  title = 'THREE.JS · 3D WORKBENCH',
  angleDeg,
  onAngleChange,
  onMountScene,
}: {
  themeId?: ThemeId;
  title?: string;
  /** 可选：立体开合角或展开进度（如 0°–180°） */
  angleDeg?: number;
  onAngleChange?: (deg: number) => void;
  /** 业务侧在此把自定义 Three.js 网格挂入 ctx.rootGroup */
  onMountScene?: (ctx: ThreeStageContext) => (() => void) | void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    matMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
    rootGroup: THREE.Group;
    requestRender: () => void;
    fitCamera: () => void;
  } | null>(null);

  const [wire, setWire] = useState(false);
  const [spin, setSpin] = useState(false);
  const [noGL, setNoGL] = useState(false);

  // 1. 仅在挂载时初始化一次 WebGLRenderer
  useEffect(() => {
    const el = hostRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setNoGL(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.prepend(renderer.domElement);

    const meta = getThemeMeta(themeId);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(meta.threeDeskBg);
    scene.fog = new THREE.Fog(meta.threeDeskBg, 600, 2200);

    const camera = new THREE.PerspectiveCamera(36, 1, 1, 5000);
    camera.position.set(220, 190, 220);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.492; // 防止相机钻到桌面以下

    scene.add(new THREE.HemisphereLight('#fff8ee', '#3a342e', 2.1));
    const keyLight = new THREE.DirectionalLight('#fff3e0', 2.0);
    keyLight.position.set(180, 320, 160);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.bias = -0.0012;
    keyLight.shadow.normalBias = 1.2;
    scene.add(keyLight);

    const matTex = createThemedCuttingMatTexture(meta);
    const matMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(900, 900),
      new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.92 })
    );
    matMesh.rotation.x = -Math.PI / 2;
    matMesh.receiveShadow = true;
    scene.add(matMesh);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    let raf = 0;
    const requestRender = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        controls.update();
        renderer.render(scene, camera);
      });
    };

    const fitCamera = () => {
      const box = new THREE.Box3().setFromObject(rootGroup);
      if (box.isEmpty()) {
        controls.target.set(0, 24, 0);
        camera.position.set(220, 190, 220);
      } else {
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3()).length();
        const dist = Math.max(80, size * 1.35);
        controls.target.copy(center);
        camera.position.set(center.x + dist * 0.72, center.y + dist * 0.62, center.z + dist * 0.72);
      }
      controls.update();
      requestRender();
    };

    controls.addEventListener('change', requestRender);

    const ro = new ResizeObserver(() => {
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    });
    ro.observe(el);

    stageRef.current = { renderer, scene, camera, controls, matMesh, rootGroup, requestRender, fitCamera };
    const cleanupCustom = onMountScene?.({ scene, camera, controls, rootGroup, requestRender });
    fitCamera();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      cleanupCustom?.();
      ro.disconnect();
      controls.dispose();
      matMesh.material.map?.dispose();
      matMesh.material.dispose();
      matMesh.geometry.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      stageRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 2. 切换主题时：0ms 原地换桌面色、雾色与切割垫纹理，绝不重建 WebGL
  useEffect(() => {
    const st = stageRef.current;
    if (!st) return;
    const meta = getThemeMeta(themeId);
    st.scene.background = new THREE.Color(meta.threeDeskBg);
    if (st.scene.fog instanceof THREE.Fog) st.scene.fog.color.set(meta.threeDeskBg);
    const prevTex = st.matMesh.material.map;
    st.matMesh.material.map = createThemedCuttingMatTexture(meta);
    st.matMesh.material.needsUpdate = true;
    prevTex?.dispose();
    st.requestRender();
  }, [themeId]);

  // 3. 线框切换
  useEffect(() => {
    const st = stageRef.current;
    if (!st) return;
    st.rootGroup.traverse(obj => {
      if (obj instanceof THREE.Mesh) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach(m => {
          if ('wireframe' in m) (m as THREE.MeshStandardMaterial).wireframe = wire;
        });
      }
    });
    st.requestRender();
  }, [wire]);

  // 4. 自动旋转开启时才挂载连续帧循环
  useEffect(() => {
    const st = stageRef.current;
    if (!st) return;
    st.controls.autoRotate = spin;
    st.controls.autoRotateSpeed = 1.6;
    if (!spin) return;
    let id = 0;
    const loop = () => {
      st.controls.update();
      st.renderer.render(st.scene, st.camera);
      id = window.requestAnimationFrame(loop);
    };
    id = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(id);
  }, [spin]);

  return (
    <section className="viewer" aria-label="Three.js 3D 交互展台">
      <div className="viewer-toolbar">
        <span className="engine-tag">{title}</span>
        <div className="toolbar-actions">
          <button type="button" onClick={() => stageRef.current?.fitCamera()}>适应视图</button>
          <button type="button" aria-pressed={wire} onClick={() => setWire(w => !w)}>线框</button>
          <button type="button" aria-pressed={spin} onClick={() => setSpin(s => !s)}>自动旋转</button>
        </div>
      </div>

      <div className="viewer-engine" ref={hostRef}>
        {noGL && <div className="viewer-message error" role="alert">当前浏览器环境未启用 WebGL 渲染支持。</div>}
      </div>

      {angleDeg !== undefined && onAngleChange && (
        <div className="animation-controls">
          <div className="animation-timeline">
            <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>开合角度</span>
            <input
              type="range"
              min={0}
              max={180}
              step={1}
              value={angleDeg}
              onChange={e => {
                onAngleChange(Number(e.target.value));
                stageRef.current?.requestRender();
              }}
              aria-label="结构开合角度"
            />
            <output>{Math.round(angleDeg)}°</output>
          </div>
        </div>
      )}

      <div className="viewer-footer">
        <span>桌面色彩随当前主题实时同步</span>
        <span>左键旋转 · 滚轮缩放 · 右键平移</span>
      </div>
    </section>
  );
}
