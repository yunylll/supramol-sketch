# supramol-sketch

![A [5]rotaxane drawn with supramol-sketch](docs/images/hero.png)

English | [简体中文](README.zh-CN.md) | [日本語](README.ja.md)

Draw 3D cartoon schematics of supramolecular structures (rotaxanes and covalent organic pillars, COPs) in the browser by adjusting parameters, without needing Blender.

**Try it online**: <https://yunylll.github.io/supramol-sketch/?lang=en>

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
pnpm test     # run the tests
```

## Features

- **Two templates**: `[n]`rotaxanes (1 to 6 macrocycles, i.e. `[2]`–`[7]`rotaxanes); rigid, flexible, and unconnected (aldehyde precursor) COPs with 3- to 8-fold symmetry.
- **Parametric controls**: ring count, symmetry (sides), dimensions, spacing, chirality colors and dashed cut line, linker plate shape, linker waviness and twist, colors, roughness, shadow intensity, and orthographic or perspective projection.
- **PNG export**: transparent-background PNG cropped automatically to the rendered content (long side `2000 px` or `4200 px`).
- **JSON save/load**: save all parameters (including camera angle, projection, zoom and pan) to JSON and reopen later to keep editing. The composition stays the same in a window of a different size.

Drag with the left mouse button to rotate, scroll to zoom, and drag with the right mouse button to pan. PNG export captures the current viewport, so anything moved outside the canvas is cropped. To give several figures the same viewing angle, type the angles under `View`. Changing a parameter keeps your angle, zoom and pan; click `Center and fit to view` to show the whole model again.

## Presets

Append `#<preset-name>` (for example `#cop-rigid`) to the URL to open a preset directly. If no hash or an unrecognized hash is provided, `#rotaxane-3` loads by default. All presets are defined in `PRESETS` in `src/params.ts`.

| Hash | Description | Image |
|---|---|:---:|
| `#rotaxane-3` | `[3]`rotaxane with homochiral MM macrocycles (default) | <img src="docs/images/rotaxane-3.png" width="240" alt="rotaxane-3"> |
| `#rotaxane-2` | `[2]`rotaxane with an elongated double ring and a dashed cut line | <img src="docs/images/rotaxane-2.png" width="240" alt="rotaxane-2"> |
| `#rotaxane-mixed` | `[3]`rotaxane with alternating M/P macrocycles | <img src="docs/images/rotaxane-mixed.png" width="240" alt="rotaxane-mixed"> |
| `#cop-rigid` | Rigid COP (5-sided pillar rings, rectangular linker plates) | <img src="docs/images/cop-rigid.png" height="150" alt="cop-rigid"> |
| `#cop-flexible` | Flexible COP (5-sided pillar rings, wavy linkers) | <img src="docs/images/cop-flexible.png" height="150" alt="cop-flexible"> |
| `#cop-hexagon` | Rigid COP (5-sided pillar rings, hexagonal linker plates, 24° twist) | <img src="docs/images/cop-hexagon.png" height="150" alt="cop-hexagon"> |
| `#cop-precursor` | COP precursor (two unconnected 5-sided pillar rings with aldehyde-tipped arms) | <img src="docs/images/cop-precursor.png" height="150" alt="cop-precursor"> |

## Interface

![The app with the cop-hexagon preset open and the parameter panel on the right](docs/images/app-en.png)

The interface is available in English, Simplified Chinese and Japanese. It follows your browser's language on the first visit; use the `Language` menu at the top of the panel to switch, and your choice is remembered. To link to a specific language, add `?lang=en`, `?lang=zh` or `?lang=ja` to the URL, before any preset name (for example `?lang=en#cop-rigid`).

## Code Structure

| File | Responsibility |
|---|---|
| `src/params.ts` | Parameter definitions, ranges, defaults, and presets |
| `src/parts.ts` | Geometry of basic building blocks |
| `src/templates.ts` | Assembly of parts into rotaxanes and COPs |
| `src/framing.ts` | Conversion between the view parameters and the camera |
| `src/stage.ts` | Lighting, interaction, and PNG export |
| `src/i18n.ts` | Interface text in the three languages |
| `src/main.ts` | Parameter panel, status display, and file save/load |
| `docs/promo.html` | Layout of the banner, posters and thumbnails in `docs/images/`, drawn with the code in `src/` |

To add a new structure: define its parameters (and ranges, defaults, presets) in `src/params.ts`, write an assembly function in `src/templates.ts`, add the corresponding controls and status display in `src/main.ts`, and put their text in all three languages in `src/i18n.ts`.

## Scope and Roadmap

- Mature tools already exist for crystal structure rendering (xyzrender, PyMOL, Mol*). This project does not duplicate them and focuses solely on 3D cartoon schematics of supramolecular assemblies.
- Visual references: Wang et al. 2026 (anie.4543318), Fig. 1; Acc. Chem. Res. 2026, 59, 3721, graphical abstract and Fig. 1.
- Feedback from supramolecular chemists is welcome. If you try the tool for your own figures, let us know what works, what is missing, and whether it fits your workflow so future work can be prioritized accordingly.
- Candidate features: multiple structures in a single figure, guest molecules, catenanes, and automatic generation of proportion-accurate cartoon schematics from CIF files.

## Limitations

- This is an early prototype.
- Figures are schematic and do not correspond to real molecular dimensions or proportions.
- In COPs, a positive twist angle draws the linkers as a left-handed helix (M) and a negative one as a right-handed helix (P). This describes only the drawn shape; check it against the stereochemical descriptor of your molecule before labelling chirality.

## License

[MIT](LICENSE)
