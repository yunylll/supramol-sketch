# supramol-sketch

![用 supramol-sketch 绘制的 [5]轮烷](docs/images/hero.png)

[English](README.md) | 简体中文 | [日本語](README.ja.md)

在浏览器里绘制超分子 3D 卡通示意图（轮烷、共价有机柱 COP），调参数即可出图，不需要会 Blender。

**在线试用**：<https://yunylll.github.io/supramol-sketch/?lang=zh>

> 早期原型。

## 运行

环境要求：

- Node.js `^20.19.0 || >=22.12.0`（Vite 8 要求）
- pnpm

```bash
git clone https://github.com/yunylll/supramol-sketch.git
cd supramol-sketch
pnpm install
pnpm dev      # 启动开发服务器，打开终端里显示的网址
pnpm build    # 类型检查并打包到 dist/
pnpm preview  # 本地预览 dist/ 的构建结果
pnpm test     # 运行测试
```

## 功能

- **两个模板**：`[n]`轮烷（1 至 6 个大环，即 `[2]`–`[7]`轮烷）；刚性、柔性和未连接（醛基前体）的 COP（3 至 8 重对称）。
- **参数化**：环数、边数、尺寸、间距、手性配色与剪切虚线、连接片形状、连接臂弯曲和扭转、颜色、粗糙度、阴影强度以及平行/透视投影。
- **导出 PNG**：自动裁边的透明背景 PNG（长边 `2000 px` 或 `4200 px`）。
- **JSON 存取**：将全部参数（包含视角、投影方式、缩放和平移）存成 JSON，之后可重新打开继续修改；换一个大小不同的窗口打开，构图也不变。

鼠标左键旋转，滚轮缩放，右键平移。导出的内容就是当前画面，移出画面的部分会被裁掉。想让几张图视角一致，可以在“视角”里直接输入角度。改动参数时会保持当前的角度、缩放和平移；点“居中并适应画面”可重新显示整个模型。

## 预设

在网址后加上 `#<预设名>`（如 `#cop-rigid`）可以直接打开对应的图；不带或无法识别时默认加载 `#rotaxane-3`。所有预设定义在 `src/params.ts` 的 `PRESETS` 中。

| 预设名 | 对应图形 | 效果图 |
|---|---|:---:|
| `#rotaxane-3` | `[3]`轮烷，同手性 MM 大环（默认） | <img src="docs/images/rotaxane-3.png" width="240" alt="rotaxane-3"> |
| `#rotaxane-2` | `[2]`轮烷，加长双联环，带剪切虚线 | <img src="docs/images/rotaxane-2.png" width="240" alt="rotaxane-2"> |
| `#rotaxane-mixed` | `[3]`轮烷，M/P 手性交替大环 | <img src="docs/images/rotaxane-mixed.png" width="240" alt="rotaxane-mixed"> |
| `#cop-rigid` | 刚性 COP（五边形棱柱环，长方形连接片） | <img src="docs/images/cop-rigid.png" height="150" alt="cop-rigid"> |
| `#cop-flexible` | 柔性 COP（五边形棱柱环，弯曲连接臂） | <img src="docs/images/cop-flexible.png" height="150" alt="cop-flexible"> |
| `#cop-hexagon` | 刚性 COP（五边形棱柱环，六边形连接片，扭转 24°） | <img src="docs/images/cop-hexagon.png" height="150" alt="cop-hexagon"> |
| `#cop-precursor` | COP 前体（两个未连接的五边形棱柱环，带醛基连接臂） | <img src="docs/images/cop-precursor.png" height="150" alt="cop-precursor"> |

## 界面

![应用界面：左侧是 cop-hexagon 预设的图形，右侧是参数面板](docs/images/app-zh.png)

界面支持英文、简体中文和日文。首次打开时跟随浏览器语言，可在面板顶部的 `Language` 菜单切换，选择会被记住。想分享指定语言的链接，在网址后加 `?lang=en`、`?lang=zh` 或 `?lang=ja`，放在预设名之前（如 `?lang=zh#cop-rigid`）。

## 代码结构

| 文件 | 作用 |
|---|---|
| `src/params.ts` | 参数定义、取值范围、默认值、预设 |
| `src/parts.ts` | 基础零件的几何形状 |
| `src/templates.ts` | 用零件拼出轮烷和 COP |
| `src/framing.ts` | 视角参数与相机之间的换算 |
| `src/stage.ts` | 灯光、交互和导出 |
| `src/i18n.ts` | 三种语言的界面文字 |
| `src/main.ts` | 参数面板、状态提示和文件存取 |
| `docs/promo.html` | 用 `src/` 的代码生成 `docs/images/` 里的横幅、海报和缩略图 |

加一个新结构：在 `src/params.ts` 加参数（及取值范围、默认值和预设），在 `src/templates.ts` 写拼装函数，再到 `src/main.ts` 加对应的面板和状态描述，界面文字写在 `src/i18n.ts`（三种语言都要有）。

## 定位与下一步

- 晶体结构渲染已有成熟工具（xyzrender、PyMOL、Mol*），本项目不重复做，只做“超分子卡通示意图”。
- 视觉参考：Wang 等 2026（anie.4543318）图 1；Acc. Chem. Res. 2026, 59, 3721 的摘要图和图 1。
- 欢迎从事超分子化学研究的同行试用并提出反馈：哪些功能顺手、还缺什么、是否契合你的作图流程，这些意见将用于决定后续的开发方向。
- 候选功能：一张图里放多个结构、客体分子、索烃、从 CIF 自动生成比例真实的卡通图。

## 说明

- 本项目仍处于早期原型阶段。
- 图形是示意性的，尺寸不对应真实分子的比例。
- COP 的扭转角为正时，连接臂画成左手螺旋（M）；为负时画成右手螺旋（P）。这只描述图中的形状，标注手性前请对照分子本身的手性命名。

## 许可

[MIT](LICENSE)
