// 一张图的全部参数。界面、JSON 存取和建模都只依赖这里的定义。

export interface RotaxaneParams {
  ringCount: number;
  ringLength: number;
  ringOuter: number;
  ringInner: number;
  gap: number;
  chirality: 'M' | 'P' | 'alternate';
  cutLine: boolean;
  axleRadius: number;
  axleMargin: number;
  stopperRadius: number;
}

export interface CopParams {
  sides: number;
  pillarRadius: number;
  pillarWall: number;
  pillarHeight: number;
  cavityLength: number;
  linker: 'flexible' | 'rigid' | 'precursor';
  plate: 'box' | 'hexagon';
  plateLength: number;
  plateWidth: number;
  linkerRadius: number;
  nodeRadius: number;
  waviness: number;
  twist: number;
}

export interface StyleParams {
  roughness: number;
  shadow: number;
  ringM: string;
  ringP: string;
  axle: string;
  stopper: string;
  pillar: string;
  linker: string;
  node: string;
  aldehyde: string;
}

export interface ViewParams {
  projection: 'orthographic' | 'perspective';
  azimuth: number;
  elevation: number;
  /** 图形的大小，1 为刚好适应画面 */
  zoom: number;
  /** 透视相机的远近，1 为标准距离；越近，近大远小越明显 */
  distance: number;
  /** 画面中心相对模型中心的位移 */
  panX: number;
  panY: number;
  panZ: number;
}

export interface Figure {
  template: 'rotaxane' | 'cop';
  rotaxane: RotaxaneParams;
  cop: CopParams;
  style: StyleParams;
  view: ViewParams;
}

/** [最小值, 最大值, 步长] */
export const RANGES: Record<string, [number, number, number]> = {
  ringCount: [1, 6, 1],
  ringLength: [0.4, 6, 0.05],
  ringOuter: [0.6, 2, 0.01],
  ringInner: [0.2, 1.8, 0.01],
  gap: [0.05, 3, 0.05],
  axleRadius: [0.04, 0.4, 0.01],
  axleMargin: [0, 3, 0.05],
  stopperRadius: [0.2, 2, 0.01],
  sides: [3, 8, 1],
  pillarRadius: [0.8, 3, 0.05],
  pillarWall: [0.15, 1, 0.01],
  pillarHeight: [0.3, 2.5, 0.05],
  cavityLength: [1.5, 9, 0.1],
  plateLength: [0.4, 5, 0.05],
  plateWidth: [0.3, 1.6, 0.05],
  linkerRadius: [0.04, 0.25, 0.01],
  nodeRadius: [0.08, 0.4, 0.01],
  waviness: [0, 0.6, 0.01],
  twist: [-72, 72, 1],
  roughness: [0.1, 1, 0.01],
  shadow: [0, 1, 0.01],
  azimuth: [-180, 180, 0.1],
  elevation: [-90, 90, 0.1],
  zoom: [0.05, 20, 0.01],
  distance: [0.1, 5, 0.01],
  panX: [-100, 100, 0.01],
  panY: [-100, 100, 0.01],
  panZ: [-100, 100, 0.01],
};

const CHOICES: Record<string, readonly string[]> = {
  template: ['rotaxane', 'cop'],
  chirality: ['M', 'P', 'alternate'],
  linker: ['flexible', 'rigid', 'precursor'],
  plate: ['box', 'hexagon'],
  projection: ['orthographic', 'perspective'],
};

const DEFAULTS: Figure = {
  template: 'rotaxane',
  rotaxane: {
    ringCount: 2,
    ringLength: 1.35,
    ringOuter: 1,
    ringInner: 0.64,
    gap: 1.1,
    chirality: 'M',
    cutLine: false,
    axleRadius: 0.12,
    axleMargin: 0.7,
    stopperRadius: 0.72,
  },
  cop: {
    sides: 5,
    pillarRadius: 1.6,
    pillarWall: 0.42,
    pillarHeight: 1,
    cavityLength: 3.8,
    linker: 'rigid',
    plate: 'box',
    plateLength: 1.45,
    plateWidth: 0.7,
    linkerRadius: 0.11,
    nodeRadius: 0.19,
    waviness: 0.16,
    twist: 0,
  },
  style: {
    roughness: 0.42,
    shadow: 0.45,
    ringM: '#f58f8f',
    ringP: '#a3a3dc',
    axle: '#93a9bf',
    stopper: '#5c5c5c',
    pillar: '#9c9c9c',
    linker: '#a6a6a6',
    node: '#5a2aa0',
    aldehyde: '#c24a48',
  },
  view: { projection: 'orthographic', azimuth: -18, elevation: 0, zoom: 1, distance: 1, panX: 0, panY: 0, panZ: 0 },
};

const COP_VIEW: Partial<ViewParams> = { projection: 'perspective', azimuth: 5, elevation: 14 };

type Overrides = {
  [K in keyof Figure]?: Figure[K] extends object ? Partial<Figure[K]> : Figure[K];
};

export const PRESETS = {
  'rotaxane-3': {},
  'rotaxane-2': { rotaxane: { ringCount: 1, ringLength: 2.85, cutLine: true } },
  'rotaxane-mixed': { rotaxane: { chirality: 'alternate' } },
  'cop-rigid': { template: 'cop', view: COP_VIEW },
  'cop-flexible': { template: 'cop', cop: { linker: 'flexible', waviness: 0.22 }, view: COP_VIEW },
  'cop-hexagon': { template: 'cop', cop: { plate: 'hexagon', plateWidth: 1, twist: 24 }, view: COP_VIEW },
  'cop-precursor': { template: 'cop', cop: { linker: 'precursor' }, view: COP_VIEW },
} satisfies Record<string, Overrides>;

export type PresetName = keyof typeof PRESETS;
export const isPreset = (name: string): name is PresetName => Object.hasOwn(PRESETS, name);

/** 用 source 中合法的值覆盖默认值；忽略未知字段和类型错误的值，越界的数值收回到范围内。 */
function merge<T extends object>(base: T, source: unknown): T {
  const out = { ...base } as Record<string, unknown>;
  const given = (typeof source === 'object' && source !== null ? source : {}) as Record<string, unknown>;
  for (const [key, fallback] of Object.entries(base)) {
    const value = given[key];
    if (typeof fallback === 'object') {
      out[key] = merge(fallback as object, value);
    } else if (typeof fallback === 'number' && typeof value === 'number' && Number.isFinite(value)) {
      const [min, max, step] = RANGES[key];
      const clamped = Math.min(max, Math.max(min, value));
      out[key] = step === 1 ? Math.round(clamped) : clamped;
    } else if (typeof fallback === 'boolean' && typeof value === 'boolean') {
      out[key] = value;
    } else if (typeof fallback === 'string' && typeof value === 'string') {
      // 按默认值区分颜色和选项：style.linker 与 cop.linker 同名，不能只看字段名
      const valid = fallback.startsWith('#') ? /^#[0-9a-f]{6}$/i.test(value) : CHOICES[key].includes(value);
      if (valid) out[key] = value;
    }
  }
  return out as T;
}

export const figureFrom = (source: unknown): Figure => merge(DEFAULTS, source);

/** 读取用户打开的存档；不是本工具保存的参数时返回 null，避免悄悄换成默认图。 */
export function parseFigure(data: unknown): Figure | null {
  const template = typeof data === 'object' && data !== null && 'template' in data ? data.template : undefined;
  return typeof template === 'string' && CHOICES.template.includes(template) ? figureFrom(data) : null;
}
