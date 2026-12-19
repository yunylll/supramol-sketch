# supramol-sketch

English | [简体中文](README.zh-CN.md) | [日本語](README.ja.md)

Draw 3D cartoon schematics of supramolecular structures (rotaxanes and covalent organic pillars, COPs) in the browser by adjusting parameters, without needing Blender.

**Try it online**: <https://yunylll.github.io/supramol-sketch/> (interface in Chinese)

> Early prototype.

## Getting Started

Requirements:

- Node.js `^20.19.0 || >=22.12.0` (required by Vite 8)
- pnpm

```bash
git clone https://github.com/yunylll/supramol-sketch.git
cd supramol-sketch
pnpm install
pnpm dev      # start the dev server and open the URL shown in the terminal
pnpm build    # type-check and build to dist/
pnpm preview  # preview the built dist/ locally
```

## Features

- **Two templates**: `[n]`rotaxanes (1 to 6 macrocycles, i.e. `[2]`–`[7]`rotaxanes); rigid, flexible, and unconnected (aldehyde precursor) COPs with 3- to 8-fold symmetry.
- **Parametric controls**: ring count, symmetry (sides), dimensions, spacing, chirality colors and dashed cut line, linker plate shape, linker waviness and twist, colors, roughness, shadow intensity, and orthographic or perspective projection.
- **PNG export**: transparent-background PNG cropped automatically to the rendered content (long side `2000 px` or `4200 px`).
- **JSON save/load**: save all parameters (including camera angle and projection) to JSON and reopen later to keep editing.

Drag with the left mouse button to rotate, scroll to zoom, and drag with the right mouse button to pan. PNG export captures the current viewport, so anything moved outside the canvas is cropped. Changing a parameter automatically re-centers and fits the model in view while keeping the viewing angle.

## Presets

Append `#<preset-name>` (for example `#cop-rigid`) to the URL to open a preset directly. If no hash or an unrecognized hash is provided, `#rotaxane-3` loads by default. All presets are defined in `PRESETS` in `src/params.ts`.

| Hash | Description |
|---|---|
| `#rotaxane-3` | `[3]`rotaxane with homochiral MM macrocycles (default) |
| `#rotaxane-2` | `[2]`rotaxane with an elongated double ring and a dashed cut line |
| `#rotaxane-mixed` | `[3]`rotaxane with alternating M/P macrocycles |
| `#cop-rigid` | Rigid COP (5-sided pillar rings, rectangular linker plates) |
| `#cop-flexible` | Flexible COP (5-sided pillar rings, wavy linkers) |
| `#cop-hexagon` | Rigid COP (5-sided pillar rings, hexagonal linker plates, 24° twist) |
| `#cop-precursor` | COP precursor (two unconnected 5-sided pillar rings with aldehyde-tipped arms) |

## Interface

The application interface (parameter panel and bottom-left status messages) is currently in Chinese only. The table below maps the main panel labels from `src/main.ts`:

| Panel label | Meaning |
|---|---|
| `预设` | Preset (`自定义` = custom) |
| `大环` | Macrocycles: `数量` (count), `手性` (chirality: `全部 M` / `全部 P` / `M/P 交替`), `长度` (length), `外径` (outer radius), `内径` (inner radius), `间距` (gap), `剪切虚线` (dashed cut line) |
| `轴与封端` | Axle & stoppers: `轴粗细` (axle radius), `两端余量` (end margin), `封端球大小` (stopper size) |
| `棱柱环` | Pillar rings: `边数` (sides), `半径` (radius), `壁厚` (wall thickness), `高度` (height), `两环距离` (distance between rings) |
| `连接臂` | Linkers: `类型` (`刚性` rigid / `柔性` flexible / `未连接（前体）` precursor), `连接片` (`长方形` rectangle / `六边形` hexagon), `连接片长` / `连接片宽` (plate length / width), `扭转角` (twist angle), `弯曲程度` (waviness), `粗细` (thickness), `节点大小` (node size) |
| `颜色与质感` | Color & material: `M 环` / `P 环` (M / P ring), `轴` (axle), `封端球` (stopper), `棱柱环` (pillar ring), `连接臂` (linker), `亚胺节点` (imine node), `醛基` (aldehyde), `粗糙度` (roughness), `阴影` (shadow) |
| `视角` | View: `投影` (`平行投影` orthographic / `透视` perspective), `居中并适应画面` (center and fit to view) |
| `导出与保存` | Export & save: `图片长边` (image long side), `导出透明 PNG` (export transparent PNG), `保存参数 JSON` (save parameters JSON), `打开参数 JSON` (open parameters JSON) |

## Code Structure

| File | Responsibility |
|---|---|
| `src/params.ts` | Parameter definitions, ranges, defaults, and presets |
| `src/parts.ts` | Geometry of basic building blocks |
| `src/templates.ts` | Assembly of parts into rotaxanes and COPs |
| `src/stage.ts` | Lighting, camera, interaction, and PNG export |
| `src/main.ts` | Parameter panel, status display, and file save/load |

To add a new structure: define its parameters (and ranges, defaults, presets) in `src/params.ts`, write an assembly function in `src/templates.ts`, and add the corresponding controls and status text in `src/main.ts`.

## Scope and Roadmap

- Mature tools already exist for crystal structure rendering (xyzrender, PyMOL, Mol*). This project does not duplicate them and focuses solely on 3D cartoon schematics of supramolecular assemblies.
- Visual references: Wang et al. 2026 (anie.4543318), Fig. 1; Acc. Chem. Res. 2026, 59, 3721, graphical abstract and Fig. 1.
- Feedback from supramolecular chemists is welcome. If you try the tool for your own figures, let us know what works, what is missing, and whether it fits your workflow so future work can be prioritized accordingly.
- Candidate features: multiple structures in a single figure, guest molecules, catenanes, and automatic generation of proportion-accurate cartoon schematics from CIF files.

## Limitations

- This is an early prototype.
- Figures are schematic and do not correspond to real molecular dimensions or proportions.
- The sign of the twist angle does not currently correspond to P/M stereochemical nomenclature; check it yourself before labelling chirality.

## License

[MIT](LICENSE)
