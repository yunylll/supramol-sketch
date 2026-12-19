# supramol-sketch

![supramol-sketch で描いた [5]ロタキサン](docs/images/hero.png)

[English](README.md) | [简体中文](README.zh-CN.md) | 日本語

ブラウザ上でパラメーターを調整するだけで、超分子の 3D カートゥーン模式図（ロタキサン、共有結合性有機ピラー［covalent organic pillar, COP］）を作成できるツールです。Blender の操作は必要ありません。

**オンラインで試す**：<https://yunylll.github.io/supramol-sketch/?lang=ja>

> 初期プロトタイプです。

## セットアップと実行

動作要件：

- Node.js `^20.19.0 || >=22.12.0`（Vite 8 の要件）
- pnpm

```bash
git clone https://github.com/yunylll/supramol-sketch.git
cd supramol-sketch
pnpm install
pnpm dev      # 開発サーバーを起動し、端末に表示された URL を開く
pnpm build    # 型チェックと dist/ へのビルド
pnpm preview  # dist/ のビルド結果をローカルでプレビュー
pnpm test     # テストを実行
```

## 主な機能

- **2 種類のテンプレート**：`[n]`ロタキサン（大環状分子 1〜6 個、すなわち `[2]`〜`[7]`ロタキサン）、および剛直型・柔軟型・未連結型（アルデヒド前駆体）の COP（3〜8 回対称）に対応しています。
- **パラメーター調整**：環の数、辺の数、寸法、間隔、キラリティ配色と切断破線、リンカープレート形状、リンカーのうねりとねじれ、色、粗さ、影の強さ、平行投影・透視投影を調整できます。
- **PNG 書き出し**：余白を自動トリミングした透過背景 PNG を出力します（長辺 `2000 px` または `4200 px`）。
- **JSON 保存・読み込み**：視点、投影方式、拡大率、平行移動を含む全パラメーターを JSON として保存し、後から開き直して編集を続けられます。ウィンドウの大きさが違っても構図は変わりません。

左ドラッグで回転、ホイールで拡大・縮小、右ドラッグで平行移動できます。書き出し対象は現在の表示範囲そのままとなるため、画面外にはみ出した部分は切り取られます。複数の図で視点をそろえるには、「視点」に角度を直接入力します。パラメーターを変更しても角度、拡大率、平行移動は保たれます。モデル全体を表示し直すには「中央に合わせて表示」をクリックしてください。

## プリセット

URL の末尾に `#<プリセット名>`（例：`#cop-rigid`）を付けると、対応する図を直接開けます。ハッシュがない場合や未定義の名前が指定された場合は、デフォルトで `#rotaxane-3` が読み込まれます。プリセットは `src/params.ts` の `PRESETS` に定義されています。

| ハッシュ | 描画される構造 | 図 |
|---|---|:---:|
| `#rotaxane-3` | ホモキラル MM の大環状分子をもつ `[3]`ロタキサン（デフォルト） | <img src="docs/images/rotaxane-3.png" width="240" alt="rotaxane-3"> |
| `#rotaxane-2` | 切断破線付きの長い連結リングをもつ `[2]`ロタキサン | <img src="docs/images/rotaxane-2.png" width="240" alt="rotaxane-2"> |
| `#rotaxane-mixed` | M/P 交互の大環状分子をもつ `[3]`ロタキサン | <img src="docs/images/rotaxane-mixed.png" width="240" alt="rotaxane-mixed"> |
| `#cop-rigid` | 剛直型 COP（五角柱リング、長方形リンカープレート） | <img src="docs/images/cop-rigid.png" height="150" alt="cop-rigid"> |
| `#cop-flexible` | 柔軟型 COP（五角柱リング、波打つリンカー） | <img src="docs/images/cop-flexible.png" height="150" alt="cop-flexible"> |
| `#cop-hexagon` | 剛直型 COP（五角柱リング、六角形リンカープレート、24° ねじれ） | <img src="docs/images/cop-hexagon.png" height="150" alt="cop-hexagon"> |
| `#cop-precursor` | COP 前駆体（アルデヒド末端リンカーをもつ未連結の五角柱リング 2 つ） | <img src="docs/images/cop-precursor.png" height="150" alt="cop-precursor"> |

## インターフェース

![アプリの画面。左に cop-hexagon プリセットの図、右にパラメーターパネル](docs/images/app-ja.png)

UI は英語、簡体字中国語、日本語に対応しています。初回はブラウザの言語に従い、パネル上部の `Language` メニューで切り替えられます。選択した言語は次回以降も保持されます。特定の言語で開くリンクを共有する場合は、URL のプリセット名の前に `?lang=en`、`?lang=zh`、`?lang=ja` のいずれかを付けてください（例：`?lang=ja#cop-rigid`）。

## コード構成

| ファイル | 役割 |
|---|---|
| `src/params.ts` | パラメーター定義、値の範囲、デフォルト値、プリセット |
| `src/parts.ts` | 基本パーツのジオメトリ |
| `src/templates.ts` | パーツからのロタキサンおよび COP の組み立て |
| `src/framing.ts` | 視点パラメーターとカメラの相互変換 |
| `src/stage.ts` | 照明、操作、PNG 書き出し |
| `src/i18n.ts` | 3 言語の UI テキスト |
| `src/main.ts` | パラメーターパネル、ステータス表示、ファイル入出力 |
| `docs/promo.html` | `src/` のコードで `docs/images/` のバナー、ポスター、サムネイルを生成するページ |

新しい構造を追加する場合は、`src/params.ts` にパラメーター（および範囲・デフォルト値・プリセット）を追加し、`src/templates.ts` に組み立て関数を実装したうえで、`src/main.ts` に対応するパネルとステータス表示を追加し、UI テキストを `src/i18n.ts` に 3 言語分記述します。

## 位置づけと今後の展開

- 結晶構造のレンダリングには成熟したツール（xyzrender、PyMOL、Mol*）がすでにあるため、本プロジェクトでは重複を避け、「超分子のカートゥーン模式図」のみを対象としています。
- 視覚的リファレンス：Wang ら 2026（anie.4543318）の Fig. 1、および Acc. Chem. Res. 2026, 59, 3721 のグラフィカルアブストラクトと Fig. 1。
- 超分子化学に携わる研究者の皆さまからのフィードバックを歓迎します。実際に作図で試してみて、使いやすい点や不足している機能、普段のワークフローに合うかどうかをお知らせいただければ、今後の開発の優先度を決める参考にします。
- 候補機能：1 枚の図への複数構造の配置、ゲスト分子、カテナン、CIF ファイルから実寸比に基づいたカートゥーン図を自動生成する機能。

## 制限事項

- 本プロジェクトは初期プロトタイプです。
- 描画される図は模式的なものであり、実際の分子の寸法や比率には対応していません。
- COP のねじれ角が正のときリンカーは左巻きらせん（M）、負のときは右巻きらせん（P）として描画されます。これは図の形状だけを表すため、キラリティを表記する前に実際の分子の立体表示と照合してください。

## ライセンス

[MIT](LICENSE)
