// 舞台：灯光、相机、交互和导出。画面只在变化时重绘。
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { applyView, createCamera, readView, type Camera } from './framing';
import { RANGES, type ViewParams } from './params';

export class Stage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private key = new THREE.DirectionalLight('#ffffff', 2.1);
  private camera: Camera = createCamera('orthographic');
  private controls: OrbitControls;
  private model: THREE.Group | null = null;
  private box = new THREE.Box3();
  private view: ViewParams | null = null;
  private framing = false;

  /** onViewChange 在用户用鼠标转动、缩放或平移后调用。 */
  constructor(private canvas: HTMLCanvasElement, onViewChange = () => {}) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setClearColor(0xffffff, 0);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(studio(), 0.03).texture;
    this.scene.environmentIntensity = 0.75;
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.radius = 5;
    this.key.shadow.normalBias = 0.03;
    this.scene.add(this.key, this.key.target);

    this.controls = new OrbitControls(this.camera, canvas);
    [this.controls.minZoom, this.controls.maxZoom] = RANGES.zoom;
    this.controls.addEventListener('change', () => {
      if (this.framing || !this.view) return;
      readView(this.camera, this.controls.target, this.view, this.box);
      onViewChange();
      this.render();
    });
    new ResizeObserver(() => this.frame()).observe(canvas.parentElement!);
  }

  setModel(model: THREE.Group) {
    if (this.model) {
      this.scene.remove(this.model);
      this.model.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
    }
    this.model = model;
    this.scene.add(model);
    this.box.setFromObject(model);
  }

  /** 采用 view 描述的视角和构图；之后用户用鼠标改动时会写回同一个对象。 */
  setView(view: ViewParams) {
    this.view = view;
    this.camera = createCamera(view.projection);
    this.controls.object = this.camera;
  }

  setShadow(intensity: number) {
    this.key.shadow.intensity = intensity;
  }

  /** 取消缩放和平移，保持视角方向，把模型完整放进画面。 */
  fit() {
    if (this.view) Object.assign(this.view, { zoom: 1, distance: 1, panX: 0, panY: 0, panZ: 0 });
    this.frame();
  }

  /** 按 view 重新取景；模型、窗口大小或 view 改变后调用。 */
  frame() {
    const { clientWidth: width, clientHeight: height } = this.canvas.parentElement!;
    if (!this.model || !this.view || !width || !height) return;
    const { camera, controls } = this;
    const { target, standard } = applyView(camera, this.view, this.box, width / height);
    const center = this.box.getCenter(new THREE.Vector3());
    const size = this.box.getSize(new THREE.Vector3()).length();

    // 主光从上方偏前打来，阴影范围跟随模型大小
    this.key.target.position.copy(center);
    this.key.position.copy(center).add(new THREE.Vector3(-0.25, 1, 0.75).setLength(size));
    const shadow = this.key.shadow.camera;
    shadow.left = shadow.bottom = -size / 2;
    shadow.right = shadow.top = size / 2;
    shadow.near = 0.01;
    shadow.far = size * 2;
    shadow.updateProjectionMatrix();

    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(width, height, false);
    controls.target.copy(target);
    const perspective = camera instanceof THREE.PerspectiveCamera;
    [controls.minDistance, controls.maxDistance] = perspective
      ? [standard * RANGES.distance[0], standard * RANGES.distance[1]]
      : [0, Infinity];
    // OrbitControls 平移时没有计入透视镜头的放大倍数
    controls.panSpeed = perspective ? 1 / camera.zoom : 1;
    this.framing = true;
    controls.update();
    this.framing = false;
    this.render();
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  /** 按当前画面导出透明背景 PNG，裁掉空白，长边为 longSide 像素。画面为空时返回 null。 */
  async exportPng(longSide: number): Promise<Blob | null> {
    const { clientWidth: width, clientHeight: height } = this.canvas.parentElement!;
    const { renderer, camera } = this;
    try {
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      this.render();
      const crop = opaqueBounds(this.canvas);
      if (!crop) return null;
      const scale = longSide / Math.max(crop.w, crop.h);
      renderer.setSize(Math.round(crop.w * scale), Math.round(crop.h * scale), false);
      camera.setViewOffset(width, height, crop.x, crop.y, crop.w, crop.h);
      this.render();
      return await new Promise((resolve) => this.canvas.toBlob(resolve, 'image/png'));
    } finally {
      camera.clearViewOffset();
      renderer.setPixelRatio(window.devicePixelRatio);
      renderer.setSize(width, height, false);
      this.render();
    }
  }
}

/** 摄影棚环境：头顶大柔光箱、左右补光、较暗的地面，让圆柱出现上亮下暗的渐变。 */
function studio() {
  const scene = new THREE.Scene();
  const panel = (color: string, strength: number, size: [number, number], position: [number, number, number]) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide }),
    );
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  scene.background = new THREE.Color('#8c8c8c');
  panel('#ffffff', 6, [9, 5], [0, 6, 4]);
  panel('#ffffff', 3.2, [8, 9], [-8, 1, 3]);
  panel('#ffffff', 1.6, [5, 8], [8, 1, 3]);
  panel('#8a8a8a', 1, [30, 30], [0, -5, 0.01]);
  return scene;
}

/** 画布上有内容的区域，四周留 3 像素。 */
function opaqueBounds(source: HTMLCanvasElement) {
  const { width, height } = source;
  const copy = document.createElement('canvas');
  copy.width = width;
  copy.height = height;
  const context = copy.getContext('2d', { willReadFrequently: true })!;
  context.drawImage(source, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);
  let [x0, y0, x1, y1] = [width, height, -1, -1];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] === 0) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  if (x1 < 0) return null;
  const pad = 3;
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  return { x: x0, y: y0, w: Math.min(width, x1 + 1 + pad) - x0, h: Math.min(height, y1 + 1 + pad) - y0 };
}
