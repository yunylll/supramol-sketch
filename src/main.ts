import GUI from 'lil-gui';
import { language, LANGUAGES, setLanguage, t, type Language } from './i18n';
import { figureFrom, isPreset, parseFigure, PRESETS, RANGES, type Figure, type PresetName } from './params';
import { Stage } from './stage';
import { buildFigure, helicity } from './templates';

const stage = new Stage(document.querySelector<HTMLCanvasElement>('#canvas')!, () => showView());
const statusLine = document.querySelector<HTMLElement>('#status')!;
const panel = document.querySelector<HTMLElement>('#panel')!;

let figure: Figure;
let gui: GUI | null = null;
/** 用鼠标改变画面后，更新面板上的角度和预设。 */
let showView = () => {};
const output = { preset: '', longSide: 4200 };

function load(next: Figure, preset = '') {
  figure = next;
  output.preset = preset;
  stage.setView(figure.view);
  buildGui();
  rebuild();
}

const loadPreset = (key: PresetName) => load(figureFrom(PRESETS[key]), key);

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
    text = t.rotaxaneName(p.ringCount + 1);
    if (p.ringInner > p.ringOuter - 0.08) warning = t.warnRingInner;
    else if (p.axleRadius >= p.ringInner) warning = t.warnAxle;
    else if (p.stopperRadius <= p.ringInner) warning = t.warnStopper;
  } else {
    const p = figure.cop;
    const hand = helicity(p);
    text = t.copStatus(t.copNames[p.linker], p.sides, hand && t.helix[hand]);
    if (p.linker === 'rigid' && p.plateLength > p.cavityLength - 0.8) warning = t.warnPlate;
  }
  statusLine.textContent = warning || text;
  statusLine.classList.toggle('warn', warning !== '');
}

function buildGui() {
  gui?.destroy();
  gui = new GUI({ container: panel, title: 'supramol-sketch' });
  gui
    .add({ language }, 'language', LANGUAGES)
    .name('Language')
    .onChange((next: Language) => {
      setLanguage(next);
      buildGui();
      describe();
    });
  const preset = gui
    .add(output, 'preset', { [t.custom]: '', ...Object.fromEntries(Object.entries(t.presets).map(([k, v]) => [v, k])) })
    .name(t.preset)
    .onChange((key: string) => isPreset(key) && loadPreset(key));
  // 改过参数就不再是原来的预设；菜单回到“自定义”后，也能重新选它来还原
  const parameters: object[] = [figure.rotaxane, figure.cop, figure.style, figure.view];
  const markCustom = () => {
    output.preset = '';
    preset.updateDisplay();
  };
  gui.onChange(({ object }) => {
    if (parameters.includes(object)) markCustom();
  });

  const slider = <T extends object>(folder: GUI, target: T, key: keyof T & string, name: string) =>
    folder.add(target, key, ...RANGES[key]).name(name).onChange(rebuild);

  if (figure.template === 'rotaxane') {
    const p = figure.rotaxane;
    const rings = gui.addFolder(t.rings);
    slider(rings, p, 'ringCount', t.ringCount);
    rings.add(p, 'chirality', { [t.allM]: 'M', [t.allP]: 'P', [t.alternate]: 'alternate' }).name(t.chirality).onChange(rebuild);
    slider(rings, p, 'ringLength', t.ringLength);
    slider(rings, p, 'ringOuter', t.ringOuter);
    slider(rings, p, 'ringInner', t.ringInner);
    slider(rings, p, 'gap', t.gap);
    rings.add(p, 'cutLine').name(t.cutLine).onChange(rebuild);
    const axle = gui.addFolder(t.axleAndStoppers);
    slider(axle, p, 'axleRadius', t.axleRadius);
    slider(axle, p, 'axleMargin', t.axleMargin);
    slider(axle, p, 'stopperRadius', t.stopperRadius);
  } else {
    const p = figure.cop;
    const pillars = gui.addFolder(t.pillars);
    slider(pillars, p, 'sides', t.sides);
    slider(pillars, p, 'pillarRadius', t.pillarRadius);
    slider(pillars, p, 'pillarWall', t.pillarWall);
    slider(pillars, p, 'pillarHeight', t.pillarHeight);
    slider(pillars, p, 'cavityLength', t.cavityLength);
    const linkers = gui.addFolder(t.linkers);
    linkers
      .add(p, 'linker', { [t.rigid]: 'rigid', [t.flexible]: 'flexible', [t.precursor]: 'precursor' })
      .name(t.linkerType)
      .onChange(() => {
        buildGui();
        rebuild();
      });
    if (p.linker === 'rigid') {
      linkers.add(p, 'plate', { [t.box]: 'box', [t.hexagon]: 'hexagon' }).name(t.plate).onChange(rebuild);
      slider(linkers, p, 'plateLength', t.plateLength);
      slider(linkers, p, 'plateWidth', t.plateWidth);
    }
    slider(linkers, p, 'twist', t.twist);
    slider(linkers, p, 'waviness', t.waviness);
    slider(linkers, p, 'linkerRadius', t.linkerRadius);
    slider(linkers, p, 'nodeRadius', t.nodeRadius);
  }

  const s = figure.style;
  const style = gui.addFolder(t.style);
  const color = (key: keyof Figure['style'], name: string) => style.addColor(s, key).name(name).onChange(rebuild);
  if (figure.template === 'rotaxane') {
    color('ringM', t.colorRingM);
    color('ringP', t.colorRingP);
    color('axle', t.colorAxle);
    color('stopper', t.colorStopper);
  } else {
    color('pillar', t.colorPillar);
    color('linker', t.colorLinker);
    if (figure.cop.linker === 'precursor') color('aldehyde', t.colorAldehyde);
    else color('node', t.colorNode);
  }
  slider(style, s, 'roughness', t.roughness);
  slider(style, s, 'shadow', t.shadow);

  const view = gui.addFolder(t.view);
  view
    .add(figure.view, 'projection', { [t.orthographic]: 'orthographic', [t.perspective]: 'perspective' })
    .name(t.projection)
    .onChange(() => {
      stage.setView(figure.view);
      stage.frame();
    });
  const angles = (['azimuth', 'elevation'] as const).map((key) =>
    view.add(figure.view, key, ...RANGES[key]).decimals(1).name(t[key]).onChange(() => stage.frame()),
  );
  showView = () => {
    markCustom();
    angles.forEach((angle) => angle.updateDisplay());
  };
  view.add({ fit: () => stage.fit() }, 'fit').name(t.fit);

  const file = gui.addFolder(t.file);
  file.add(output, 'longSide', { '2000 px': 2000, '4200 px': 4200 }).name(t.longSide);
  file.add({ png: savePng }, 'png').name(t.exportPng);
  file.add({ save: saveJson }, 'save').name(t.saveJson);
  file.add({ open: openJson }, 'open').name(t.openJson);
}

async function savePng() {
  const blob = await stage.exportPng(output.longSide);
  if (blob) download(blob, `${figure.template}.png`);
  else report(t.exportFailed);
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
    let opened: Figure | null = null;
    try {
      opened = parseFigure(JSON.parse(await file.text()));
    } catch {
      // 不是 JSON，和内容不对的文件一样提示
    }
    if (opened) load(opened);
    else report(t.openFailed);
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
  loadPreset(isPreset(key) ? key : 'rotaxane-3');
};
addEventListener('hashchange', fromHash);
fromHash();
