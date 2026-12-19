// 界面文字。以中文为准，其他语言缺少或多出条目时类型检查会报错。
import type { PresetName } from './params';

const zh = {
  preset: '预设',
  custom: '自定义',
  presets: {
    'rotaxane-3': '[3]轮烷（同手性 MM）',
    'rotaxane-2': '[2]轮烷（双联环，待剪切）',
    'rotaxane-mixed': '[3]轮烷（M/P 交替）',
    'cop-rigid': '刚性 COP',
    'cop-flexible': '柔性 COP',
    'cop-hexagon': '刚性 COP（六边形，扭转）',
    'cop-precursor': 'COP 前体（醛基大环）',
  } as Record<PresetName, string>,

  rings: '大环',
  ringCount: '数量',
  chirality: '手性',
  allM: '全部 M',
  allP: '全部 P',
  alternate: 'M/P 交替',
  ringLength: '长度',
  ringOuter: '外半径',
  ringInner: '内半径',
  gap: '间距',
  cutLine: '剪切虚线',
  axleAndStoppers: '轴与封端',
  axleRadius: '轴粗细',
  axleMargin: '两端余量',
  stopperRadius: '封端球大小',

  pillars: '棱柱环',
  sides: '边数',
  pillarRadius: '半径',
  pillarWall: '壁厚',
  pillarHeight: '高度',
  cavityLength: '两环距离',
  linkers: '连接臂',
  linkerType: '类型',
  rigid: '刚性',
  flexible: '柔性',
  precursor: '未连接（前体）',
  plate: '连接片',
  box: '长方形',
  hexagon: '六边形',
  plateLength: '连接片长',
  plateWidth: '连接片宽',
  twist: '扭转角',
  waviness: '弯曲程度',
  linkerRadius: '粗细',
  nodeRadius: '节点大小',

  style: '颜色与质感',
  colorRingM: 'M 环',
  colorRingP: 'P 环',
  colorAxle: '轴',
  colorStopper: '封端球',
  colorPillar: '棱柱环',
  colorLinker: '连接臂',
  colorAldehyde: '醛基',
  colorNode: '亚胺节点',
  roughness: '粗糙度',
  shadow: '阴影',

  view: '视角',
  projection: '投影',
  orthographic: '平行投影',
  perspective: '透视',
  azimuth: '水平角度',
  elevation: '俯仰角度',
  fit: '居中并适应画面',

  file: '导出与保存',
  longSide: '图片长边',
  exportPng: '导出透明 PNG',
  saveJson: '保存参数 JSON',
  openJson: '打开参数 JSON',

  rotaxaneName: (n: number) => `[${n}]轮烷`,
  copNames: { rigid: '刚性 COP', flexible: '柔性 COP', precursor: '醛基大环前体' },
  helix: { M: '左手螺旋（M）', P: '右手螺旋（P）' },
  copStatus: (name: string, sides: number, helix: string | null) =>
    `${name}，${sides} 重对称${helix ? `，连接臂为${helix}` : ''}`,
  warnRingInner: '环的内半径过大，已按最薄的环壁绘制',
  warnAxle: '轴比环的内孔粗，穿不过去',
  warnStopper: '封端球比环的内孔小，环会滑脱',
  warnPlate: '两环距离太短，连接片已自动缩短',
  exportFailed: '导出失败：画面里没有内容，或图片超出了显卡的限制',
  openFailed: '打开失败：这不是 supramol-sketch 保存的参数文件',
};

type Messages = typeof zh;

const en: Messages = {
  preset: 'Preset',
  custom: 'Custom',
  presets: {
    'rotaxane-3': '[3]Rotaxane (homochiral MM)',
    'rotaxane-2': '[2]Rotaxane (double ring, to be cut)',
    'rotaxane-mixed': '[3]Rotaxane (alternating M/P)',
    'cop-rigid': 'Rigid COP',
    'cop-flexible': 'Flexible COP',
    'cop-hexagon': 'Rigid COP (hexagonal plates, twisted)',
    'cop-precursor': 'COP precursor (aldehyde macrocycles)',
  },

  rings: 'Macrocycles',
  ringCount: 'Count',
  chirality: 'Chirality',
  allM: 'All M',
  allP: 'All P',
  alternate: 'Alternating M/P',
  ringLength: 'Length',
  ringOuter: 'Outer radius',
  ringInner: 'Inner radius',
  gap: 'Gap',
  cutLine: 'Dashed cut line',
  axleAndStoppers: 'Axle and stoppers',
  axleRadius: 'Axle thickness',
  axleMargin: 'End margin',
  stopperRadius: 'Stopper size',

  pillars: 'Pillar rings',
  sides: 'Sides',
  pillarRadius: 'Radius',
  pillarWall: 'Wall thickness',
  pillarHeight: 'Height',
  cavityLength: 'Ring distance',
  linkers: 'Linkers',
  linkerType: 'Type',
  rigid: 'Rigid',
  flexible: 'Flexible',
  precursor: 'Unconnected (precursor)',
  plate: 'Plate shape',
  box: 'Rectangle',
  hexagon: 'Hexagon',
  plateLength: 'Plate length',
  plateWidth: 'Plate width',
  twist: 'Twist angle',
  waviness: 'Waviness',
  linkerRadius: 'Thickness',
  nodeRadius: 'Node size',

  style: 'Colors and material',
  colorRingM: 'M ring',
  colorRingP: 'P ring',
  colorAxle: 'Axle',
  colorStopper: 'Stoppers',
  colorPillar: 'Pillar rings',
  colorLinker: 'Linkers',
  colorAldehyde: 'Aldehydes',
  colorNode: 'Imine nodes',
  roughness: 'Roughness',
  shadow: 'Shadow',

  view: 'View',
  projection: 'Projection',
  orthographic: 'Orthographic',
  perspective: 'Perspective',
  azimuth: 'Horizontal angle',
  elevation: 'Vertical angle',
  fit: 'Center and fit to view',

  file: 'Export and save',
  longSide: 'Image long side',
  exportPng: 'Export transparent PNG',
  saveJson: 'Save parameters (JSON)',
  openJson: 'Open parameters (JSON)',

  rotaxaneName: (n) => `[${n}]Rotaxane`,
  copNames: { rigid: 'Rigid COP', flexible: 'Flexible COP', precursor: 'Aldehyde macrocycle precursor' },
  helix: { M: 'left-handed (M)', P: 'right-handed (P)' },
  copStatus: (name, sides, helix) => `${name}, ${sides}-fold symmetry${helix ? `, ${helix} linker helix` : ''}`,
  warnRingInner: 'Inner radius too large; drawn with the thinnest possible wall',
  warnAxle: 'The axle is too thick to pass through the rings',
  warnStopper: 'The stoppers are smaller than the ring openings; the rings would slip off',
  warnPlate: 'The rings are too close together; the plates were shortened',
  exportFailed: 'Export failed: the view is empty, or the image exceeds the limits of your graphics card',
  openFailed: 'Could not open the file: it was not saved by supramol-sketch',
};

const ja: Messages = {
  preset: 'プリセット',
  custom: 'カスタム',
  presets: {
    'rotaxane-3': '[3]ロタキサン（ホモキラル MM）',
    'rotaxane-2': '[2]ロタキサン（連結リング、切断前）',
    'rotaxane-mixed': '[3]ロタキサン（M/P 交互）',
    'cop-rigid': '剛直型 COP',
    'cop-flexible': '柔軟型 COP',
    'cop-hexagon': '剛直型 COP（六角形、ねじれ）',
    'cop-precursor': 'COP 前駆体（アルデヒド大環状分子）',
  },

  rings: '大環状分子',
  ringCount: '数',
  chirality: 'キラリティ',
  allM: 'すべて M',
  allP: 'すべて P',
  alternate: 'M/P 交互',
  ringLength: '長さ',
  ringOuter: '外半径',
  ringInner: '内半径',
  gap: '間隔',
  cutLine: '切断破線',
  axleAndStoppers: '軸とストッパー',
  axleRadius: '軸の太さ',
  axleMargin: '両端の余白',
  stopperRadius: 'ストッパー径',

  pillars: '角柱リング',
  sides: '辺の数',
  pillarRadius: '半径',
  pillarWall: '壁の厚さ',
  pillarHeight: '高さ',
  cavityLength: 'リング間距離',
  linkers: 'リンカー',
  linkerType: '種類',
  rigid: '剛直',
  flexible: '柔軟',
  precursor: '未連結（前駆体）',
  plate: 'プレート形状',
  box: '長方形',
  hexagon: '六角形',
  plateLength: 'プレート長さ',
  plateWidth: 'プレート幅',
  twist: 'ねじれ角',
  waviness: 'うねり',
  linkerRadius: '太さ',
  nodeRadius: 'ノード径',

  style: '色と質感',
  colorRingM: 'M 環',
  colorRingP: 'P 環',
  colorAxle: '軸',
  colorStopper: 'ストッパー',
  colorPillar: '角柱リング',
  colorLinker: 'リンカー',
  colorAldehyde: 'アルデヒド基',
  colorNode: 'イミンノード',
  roughness: '粗さ',
  shadow: '影',

  view: '視点',
  projection: '投影',
  orthographic: '平行投影',
  perspective: '透視投影',
  azimuth: '水平角度',
  elevation: '上下角度',
  fit: '中央に合わせて表示',

  file: '書き出しと保存',
  longSide: '画像の長辺',
  exportPng: '透過 PNG を書き出す',
  saveJson: 'パラメーターを保存（JSON）',
  openJson: 'パラメーターを開く（JSON）',

  rotaxaneName: (n) => `[${n}]ロタキサン`,
  copNames: { rigid: '剛直型 COP', flexible: '柔軟型 COP', precursor: 'アルデヒド大環状前駆体' },
  helix: { M: '左巻き（M）', P: '右巻き（P）' },
  copStatus: (name, sides, helix) => `${name}、${sides} 回対称${helix ? `、リンカーは${helix}` : ''}`,
  warnRingInner: '内半径が大きすぎるため、最も薄い壁で描画しています',
  warnAxle: '軸が環の内孔より太く、通りません',
  warnStopper: 'ストッパーが環の内孔より小さく、環が抜け落ちます',
  warnPlate: 'リング間距離が短いため、プレートを自動で短くしました',
  exportFailed: '書き出しに失敗しました：画面に何も表示されていないか、画像がグラフィックスの上限を超えています',
  openFailed: 'ファイルを開けません：supramol-sketch で保存したファイルではありません',
};

const MESSAGES = { en, zh, ja };
export type Language = keyof typeof MESSAGES;
export const LANGUAGES: Record<string, Language> = { English: 'en', 简体中文: 'zh', 日本語: 'ja' };

const STORAGE_KEY = 'supramol-sketch-language';
const isLanguage = (value: unknown): value is Language => typeof value === 'string' && Object.hasOwn(MESSAGES, value);

/** 依次采用：网址中的 ?lang=、上次的选择、浏览器语言；都不支持时用英文。 */
function detect(): Language {
  const asked = new URLSearchParams(location.search).get('lang');
  const candidates = [asked, stored(), ...navigator.languages.map((tag) => tag.slice(0, 2).toLowerCase())];
  return candidates.find(isLanguage) ?? 'en';
}

// 浏览器禁用存储时 localStorage 会抛错，此时只是不记住选择
function stored() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export let language: Language;
export let t: Messages;

function apply(next: Language) {
  language = next;
  t = MESSAGES[next];
  document.documentElement.lang = next === 'zh' ? 'zh-CN' : next;
}

/** 用户主动切换语言：记住选择，并去掉网址中的 ?lang=，以免刷新后又变回去。 */
export function setLanguage(next: Language) {
  apply(next);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // 同上
  }
  const url = new URL(location.href);
  url.searchParams.delete('lang');
  history.replaceState(null, '', url);
}

apply(detect());
