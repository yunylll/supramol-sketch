import * as THREE from 'three';
import { expect, test } from 'vitest';
import { applyView, createCamera, readView } from './framing';
import { figureFrom, parseFigure, PRESETS, type Figure, type ViewParams } from './params';
import { buildFigure } from './templates';

const projections = ['orthographic', 'perspective'] as const;
const boxOf = (figure: Figure) => new THREE.Box3().setFromObject(buildFigure(figure));
const box = boxOf(figureFrom(PRESETS['cop-hexagon']));
const wide = boxOf(figureFrom(PRESETS['rotaxane-3']));

const viewOf = (view: Partial<ViewParams>) => figureFrom({ view }).view;

function shoot(view: ViewParams, aspect: number, subject = box) {
  const camera = createCamera(view.projection);
  const { target } = applyView(camera, view, subject, aspect);
  camera.updateMatrixWorld();
  return { camera, target };
}

/** 包围盒各角在画面上的位置，以画面高度为单位，所以不同形状的窗口可以直接比较。 */
const picture = (view: ViewParams, aspect: number, subject = box) => {
  const { camera } = shoot(view, aspect, subject);
  return Array.from({ length: 8 }, (_, i) => {
    const point = new THREE.Vector3(
      i & 1 ? subject.max.x : subject.min.x,
      i & 2 ? subject.max.y : subject.min.y,
      i & 4 ? subject.max.z : subject.min.z,
    ).project(camera);
    return [point.x * aspect, point.y];
  });
};

const expectSame = (a: number[][], b: number[][]) =>
  a.flat().forEach((value, i) => expect(value).toBeCloseTo(b.flat()[i], 6));

/** 模仿用户用鼠标转动、缩放、平移。 */
function drag(view: ViewParams, aspect: number, subject = box) {
  const { camera, target } = shoot(view, aspect, subject);
  const offset = camera.position.clone().sub(target).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.7);
  offset.y += 2;
  if (camera instanceof THREE.PerspectiveCamera) offset.multiplyScalar(0.6);
  else camera.zoom *= 1.7;
  target.add(new THREE.Vector3(0.4, -0.3, 0.2));
  camera.position.copy(target).add(offset);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  readView(camera, target, view, subject);
  return camera;
}

const corners = [...projections].flatMap((projection) => [0.5, 1, 2].map((aspect) => ({ projection, aspect })));

test.each(corners)('$projection、宽高比 $aspect：默认构图刚好放下整个模型', ({ projection, aspect }) => {
  for (const subject of [box, wide]) {
    const reach = picture(viewOf({ projection, azimuth: 20, elevation: 15 }), aspect, subject).map(([x, y]) =>
      Math.max(Math.abs(x) / aspect, Math.abs(y)),
    );
    expect(Math.max(...reach)).toBeCloseTo(1 / 1.08);
  }
});

test.each(corners)('$projection、宽高比 $aspect：鼠标改过的构图重新取景后不变', ({ projection, aspect }) => {
  const view = viewOf({ projection, azimuth: -18, elevation: 5 });
  const moved = drag(view, aspect);
  const { camera } = shoot(view, aspect);
  moved.updateMatrixWorld();
  for (const point of [new THREE.Vector3(), new THREE.Vector3(1, 2, 0.5), new THREE.Vector3(-1, -2, 1)]) {
    const [before, after] = [moved, camera].map((c) => point.clone().project(c));
    expect(after.x).toBeCloseTo(before.x, 6);
    expect(after.y).toBeCloseTo(before.y, 6);
  }
});

test.each(projections)('%s：构图随 JSON 保存，重新打开后不变', (projection) => {
  const figure = figureFrom({ template: 'cop', view: { projection } });
  drag(figure.view, 1.5);
  const reopened = parseFigure(JSON.parse(JSON.stringify(figure)))!;
  expect(reopened.view).toEqual(figure.view);
});

test.each(projections)('%s：换一个窗口打开时只整体缩放，图形本身不变', (projection) => {
  for (const subject of [box, wide]) {
    const view = viewOf({ projection });
    drag(view, 1.5, subject);
    const [a, b] = [picture(view, 1.5, subject), picture(view, 0.6, subject)];
    const size = (points: number[][]) => Math.hypot(points[0][0] - points[7][0], points[0][1] - points[7][1]);
    const scale = size(a) / size(b);
    expectSame(a, b.map(([x, y]) => [x * scale, y * scale]));
  }
});

test('没有构图信息的旧存档按默认构图打开', () => {
  const { view } = parseFigure({ template: 'cop', view: { projection: 'perspective', azimuth: 5, elevation: 14 } })!;
  expect(view).toEqual(viewOf({ projection: 'perspective', azimuth: 5, elevation: 14 }));
  expect(view).toMatchObject({ zoom: 1, distance: 1, panX: 0, panY: 0, panZ: 0 });
});
