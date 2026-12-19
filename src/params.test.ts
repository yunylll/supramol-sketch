import { expect, test } from 'vitest';
import { figureFrom, parseFigure, PRESETS, type Figure } from './params';

const reopen = (figure: Figure) => parseFigure(JSON.parse(JSON.stringify(figure)));

test.each(Object.entries(PRESETS))('%s 保存后重新打开不变', (_, preset) => {
  const figure = figureFrom(preset);
  expect(reopen(figure)).toEqual(figure);
});

test('改过的颜色和选项保存后重新打开不变', () => {
  const figure = figureFrom(PRESETS['cop-flexible']);
  const { roughness, shadow, ...colors } = figure.style;
  Object.keys(colors).forEach((key, i) => Object.assign(figure.style, { [key]: `#cc770${i}` }));
  figure.cop.plate = 'hexagon';
  figure.rotaxane.chirality = 'alternate';
  figure.rotaxane.cutLine = true;
  figure.view = { projection: 'perspective', azimuth: 12.5, elevation: -30, zoom: 1.7, distance: 0.6, panX: 1, panY: -2, panZ: 0.5 };
  expect(reopen(figure)).toEqual(figure);
});

test.each([null, [], 'hello', 42, {}, { name: 'package' }, { template: 'catenane' }, { template: ['cop'] }])(
  '拒绝打开不是本工具保存的内容：%j',
  (data) => {
    expect(parseFigure(data)).toBeNull();
  },
);

test('存档里缺少、越界或类型错误的值会被修正', () => {
  const figure = parseFigure({ template: 'cop', cop: { sides: 99, twist: 'x', linker: '#ffffff' }, style: { linker: 'rigid' } })!;
  const defaults = figureFrom({ template: 'cop' });
  expect(figure).toEqual({ ...defaults, cop: { ...defaults.cop, sides: 8 } });
});
