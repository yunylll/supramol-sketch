import GUI from 'lil-gui';
import { figureFrom, PRESETS, RANGES, type Figure } from './params';
import { Stage } from './stage';
import { buildFigure } from './templates';

const stage = new Stage(document.querySelector<HTMLCanvasElement>('#canvas')!);
const statusLine = document.querySelector<HTMLElement>('#status')!;
const panel = document.querySelector<HTMLElement>('#panel')!;

let figure: Figure;
let gui: GUI | null = null;
const output = { preset: '', longSide: 4200 };

function load(next: Figure, preset = '') {
  figure = next;
  output.preset = preset;
  stage.setView(figure.view);
  buildGui();
  rebuild();
}

const loadPreset = (key: string) => load(figureFrom(PRESETS[key].set), key);

function rebuild() {
  stage.setShadow(figure.style.shadow);
  stage.setModel(buildFigure(figure));
  stage.frame();
  describe();
}

/** 左下角：当前结构的名称，或参数不合理时的提醒。 */
function describe() {
  let text: string;
  let warning = '';
  if (figure.template === 'rotaxane') {
    const p = figure.rotaxane;
    text = `[${p.ringCount + 1}]轮烷`;
    if (p.ringInner > p.ringOuter - 0.08) warning = '环内径过大，已按最薄的环壁绘制';
    else if (p.axleRadius >= p.ringInner) warning = '轴比环的内孔粗，穿不过去';
    else if (p.stopperRadius <= p.ringInner) warning = '封端球比环的内孔小，环会滑脱';
  } else {
    const p = figure.cop;
    const name = { rigid: '刚性 COP', flexible: '柔性 COP', precursor: '醛基大环前体' }[p.linker];
    text = `${name}，${p.sides} 重对称`;
    if (p.linker === 'rigid' && p.plateLength > p.cavityLength - 0.8) warning = '两环距离太短，连接片已自动缩短';
  }
  statusLine.textContent = warning || text;
  statusLine.classList.toggle('warn', warning !== '');
}

function buildGui() {
  gui?.destroy();
  gui = new GUI({ container: panel, title: 'supramol-sketch' });
  gui
    .add(output, 'preset', { 自定义: '', ...Object.fromEntries(Object.entries(PRESETS).map(([k, v]) => [v.label, k])) })
    .name('预设')
    .onChange((key: string) => key && loadPreset(key));

  const slider = <T extends object>(folder: GUI, target: T, key: keyof T & string, name: string) =>
    folder.add(target, key, ...RANGES[key]).name(name).onChange(rebuild);

  if (figure.template === 'rotaxane') {
    const p = figure.rotaxane;
    const rings = gui.addFolder('大环');
    slider(rings, p, 'ringCount', '数量');
    rings.add(p, 'chirality', { '全部 M': 'M', '全部 P': 'P', 'M/P 交替': 'alternate' }).name('手性').onChange(rebuild);
    slider(rings, p, 'ringLength', '长度');
    slider(rings, p, 'ringOuter', '外径');
    slider(rings, p, 'ringInner', '内径');
    slider(rings, p, 'gap', '间距');
    rings.add(p, 'cutLine').name('剪切虚线').onChange(rebuild);
    const axle = gui.addFolder('轴与封端');
    slider(axle, p, 'axleRadius', '轴粗细');
    slider(axle, p, 'axleMargin', '两端余量');
    slider(axle, p, 'stopperRadius', '封端球大小');
  } else {
    const p = figure.cop;
    const pillars = gui.addFolder('棱柱环');
    slider(pillars, p, 'sides', '边数');
    slider(pillars, p, 'pillarRadius', '半径');
    slider(pillars, p, 'pillarWall', '壁厚');
    slider(pillars, p, 'pillarHeight', '高度');
    slider(pillars, p, 'cavityLength', '两环距离');
    const linkers = gui.addFolder('连接臂');
    linkers
      .add(p, 'linker', { 刚性: 'rigid', 柔性: 'flexible', '未连接（前体）': 'precursor' })
      .name('类型')
      .onChange(() => {
        buildGui();
        rebuild();
      });
    if (p.linker === 'rigid') {
      linkers.add(p, 'plate', { 长方形: 'box', 六边形: 'hexagon' }).name('连接片').onChange(rebuild);
      slider(linkers, p, 'plateLength', '连接片长');
      slider(linkers, p, 'plateWidth', '连接片宽');
    }
    slider(linkers, p, 'twist', '扭转角');
    slider(linkers, p, 'waviness', '弯曲程度');
    slider(linkers, p, 'linkerRadius', '粗细');
    slider(linkers, p, 'nodeRadius', '节点大小');
  }

  const s = figure.style;
  const style = gui.addFolder('颜色与质感');
  const color = (key: keyof Figure['style'], name: string) => style.addColor(s, key).name(name).onChange(rebuild);
  if (figure.template === 'rotaxane') {
    color('ringM', 'M 环');
    color('ringP', 'P 环');
    color('axle', '轴');
    color('stopper', '封端球');
  } else {
    color('pillar', '棱柱环');
    color('linker', '连接臂');
    if (figure.cop.linker === 'precursor') color('aldehyde', '醛基');
    else color('node', '亚胺节点');
  }
  slider(style, s, 'roughness', '粗糙度');
  slider(style, s, 'shadow', '阴影');

  const view = gui.addFolder('视角');
  view
    .add(figure.view, 'projection', { 平行投影: 'orthographic', 透视: 'perspective' })
    .name('投影')
    .onChange(() => {
      stage.setView(figure.view);
      stage.frame();
    });
  view.add({ fit: () => stage.frame() }, 'fit').name('居中并适应画面');

  const file = gui.addFolder('导出与保存');
  file.add(output, 'longSide', { '2000 px': 2000, '4200 px': 4200 }).name('图片长边');
  file.add({ png: savePng }, 'png').name('导出透明 PNG');
  file.add({ save: saveJson }, 'save').name('保存参数 JSON');
  file.add({ open: openJson }, 'open').name('打开参数 JSON');
}

async function savePng() {
  const blob = await stage.exportPng(output.longSide);
  if (blob) download(blob, `${figure.template}.png`);
  else report('导出失败：画面里没有内容，或图片超出了显卡的限制');
}

function saveJson() {
  download(new Blob([JSON.stringify(figure, null, 2)], { type: 'application/json' }), `${figure.template}.json`);
}

function openJson() {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    let data: unknown;
    try {
      data = JSON.parse(await file.text());
    } catch {
      report('打开失败：这不是有效的 JSON 文件');
      return;
    }
    load(figureFrom(data));
  };
  input.click();
}

function report(message: string) {
  statusLine.textContent = message;
  statusLine.classList.add('warn');
}

function download(blob: Blob, name: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// 可以用 #cop-rigid 这样的网址直接打开某个预设
const fromHash = () => {
  const key = location.hash.slice(1);
  loadPreset(Object.hasOwn(PRESETS, key) ? key : 'rotaxane-3');
};
addEventListener('hashchange', fromHash);
fromHash();
