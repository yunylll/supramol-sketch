import * as THREE from 'three';
import { expect, test } from 'vitest';
import { figureFrom, PRESETS, RANGES, type CopParams, type Figure } from './params';
import { buildFigure, helicity } from './templates';

const cop = (params: Partial<CopParams>) => figureFrom({ template: 'cop', cop: params });

/** 各连接臂的中心线。 */
const curves = (figure: Figure) =>
  buildFigure(figure).children.flatMap((o) =>
    o instanceof THREE.Mesh && o.geometry instanceof THREE.TubeGeometry ? [o.geometry.parameters.path] : [],
  );

test.each([24, -24, 72, -72])('扭转角 %i° 标注的螺旋方向与画出的一致', (twist) => {
  const figure = cop({ linker: 'flexible', waviness: 0, twist });
  for (const curve of curves(figure)) {
    const middle = curve.getPoint(0.5);
    const step = curve.getPoint(0.51).sub(curve.getPoint(0.49));
    // 沿轴上升时绕轴逆时针转动（从 +y 往下看）就是右手螺旋
    const turn = new THREE.Vector3().crossVectors(middle, step).y * Math.sign(step.y);
    expect(helicity(figure.cop)).toBe(turn > 0 ? 'P' : 'M');
  }
});

test('没有扭转或上下未连接时不标螺旋方向', () => {
  expect(helicity(cop({ twist: 0 }).cop)).toBeNull();
  expect(helicity(cop({ linker: 'precursor', twist: 24 }).cop)).toBeNull();
});

test.each([0, 24, -72])('前体的连接臂在扭转角 %i° 时仍朝所在边的正外侧弯', (twist) => {
  const arms = curves(cop({ linker: 'precursor', waviness: 0.3, twist }));
  expect(arms).toHaveLength(10);
  for (const curve of arms) {
    const root = curve.getPoint(0).setY(0);
    const lean = curve.getPoint(1).setY(0).sub(root);
    expect(lean.length()).toBeCloseTo(0.3);
    expect(root.angleTo(lean)).toBeCloseTo(0);
  }
});

const isSound = (figure: Figure) => {
  let sound = true;
  buildFigure(figure).traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const { position, normal } = o.geometry.attributes;
    sound &&= [...position.array, ...normal.array, ...o.position.toArray()].every(Number.isFinite);
  });
  return sound;
};

test.each(Object.entries(PRESETS))('%s 能正常建模', (_, preset) => {
  expect(isSound(figureFrom(preset))).toBe(true);
});

// 每个数值参数单独取到最小和最大
const extremes = (['rotaxane', 'cop'] as const).flatMap((template) =>
  Object.entries(figureFrom({})[template])
    .filter(([, value]) => typeof value === 'number')
    .flatMap(([key]) => RANGES[key].slice(0, 2).map((value) => ({ template, key, value }))),
);
test.each(extremes)('$template 的 $key = $value 能正常建模', ({ template, key, value }) => {
  const linkers = template === 'cop' ? ['rigid', 'flexible', 'precursor'] : [undefined];
  for (const linker of linkers) expect(isSound(figureFrom({ template, [template]: { linker, [key]: value } }))).toBe(true);
});
