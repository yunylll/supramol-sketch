// 取景：在视角参数和相机之间换算。缩放相对于“刚好适应画面”来记，所以构图不随窗口大小改变。
import * as THREE from 'three';
import type { ViewParams } from './params';

const FOV = 24;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const MARGIN = 1.08;

export type Camera = THREE.OrthographicCamera | THREE.PerspectiveCamera;

export const createCamera = (projection: ViewParams['projection']): Camera =>
  projection === 'perspective' ? new THREE.PerspectiveCamera(FOV) : new THREE.OrthographicCamera();

/** 从给定角度看，把包围盒完整放进画面需要的尺寸。 */
function measure(box: THREE.Box3, view: ViewParams, aspect: number) {
  const center = box.getCenter(new THREE.Vector3());
  const azimuth = THREE.MathUtils.degToRad(view.azimuth);
  const elevation = THREE.MathUtils.degToRad(THREE.MathUtils.clamp(view.elevation, -89.9, 89.9));
  const direction = new THREE.Vector3(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.cos(azimuth) * Math.cos(elevation),
  );
  const right = new THREE.Vector3(0, 1, 0).cross(direction).normalize();
  const up = direction.clone().cross(right);

  const corners = Array.from({ length: 8 }, (_, i) => {
    const corner = new THREE.Vector3(
      i & 1 ? box.max.x : box.min.x,
      i & 2 ? box.max.y : box.min.y,
      i & 4 ? box.max.z : box.min.z,
    ).sub(center);
    const x = Math.abs(corner.dot(right)) * MARGIN;
    const y = Math.abs(corner.dot(up)) * MARGIN;
    return { depth: corner.dot(direction), square: Math.max(x, y), extent: Math.max(y, x / aspect) };
  });
  return {
    center,
    direction,
    /** 平行投影：画面的半高。 */
    halfHeight: Math.max(...corners.map((c) => c.extent)),
    /** 透视：相机的标准距离。按正方形画面计算，远近感就不随窗口形状改变。 */
    distance: Math.max(...corners.map((c) => c.depth + c.square / TAN)),
    /** 透视：相机在 distance 处时，镜头要放大多少倍。相机离得太近时按最小深度算，避免除以零。 */
    lens: (distance: number) =>
      Math.min(...corners.map((c) => (Math.max(distance - c.depth, distance * 0.05) * TAN) / c.extent)),
  };
}

/** 按 view 摆好相机，返回相机对准的点和透视的标准距离。 */
export function applyView(camera: Camera, view: ViewParams, box: THREE.Box3, aspect: number) {
  const { center, direction, halfHeight, distance: standard, lens } = measure(box, view, aspect);
  const target = center.add(new THREE.Vector3(view.panX, view.panY, view.panZ));
  let distance: number;
  if (camera instanceof THREE.PerspectiveCamera) {
    distance = standard * view.distance;
    camera.aspect = aspect;
    camera.zoom = lens(distance) * view.zoom;
    camera.near = standard / 100;
    camera.far = standard * 20;
  } else {
    distance = box.getSize(new THREE.Vector3()).length() * 2;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.right = halfHeight * aspect;
    camera.left = -camera.right;
    camera.zoom = view.zoom;
    camera.near = distance / 100;
    camera.far = distance * 20;
  }
  camera.position.copy(target).addScaledVector(direction, distance);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  return { target, standard };
}

/** applyView 的反过程：用户转动、缩放或平移后，把相机的状态写回 view。 */
export function readView(camera: Camera, target: THREE.Vector3, view: ViewParams, box: THREE.Box3) {
  const offset = camera.position.clone().sub(target);
  const distance = offset.length();
  view.azimuth = THREE.MathUtils.radToDeg(Math.atan2(offset.x, offset.z));
  view.elevation = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(offset.y / distance, -1, 1)));
  if (camera instanceof THREE.PerspectiveCamera) {
    const fit = measure(box, view, camera.aspect);
    view.distance = distance / fit.distance;
    view.zoom = camera.zoom / fit.lens(distance);
  } else {
    view.zoom = (camera.zoom * measure(box, view, camera.right / camera.top).halfHeight) / camera.top;
  }
  const pan = target.clone().sub(box.getCenter(new THREE.Vector3()));
  [view.panX, view.panY, view.panZ] = [pan.x, pan.y, pan.z];
}
