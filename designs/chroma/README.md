# Chroma

UI の配色とコントラストを検討するデザインボードです。色見本とコンポーネントを同じ配色で表示し、文字と背景の組み合わせをグラフで試せます。

[デザインボード](index.html) を JavaScript が有効なブラウザーで開きます。インストールやビルドは不要です。全体は [ダーク](board.png) と [ライト](board-light.png) の画像でも確認できます。

## 配色

Neutral は各モードに13段階あります。100 を背景、400 を選択面、600 を区切り線、900 を入力欄の枠、1100 を補足、1300 を本文に使います。残りの4系統は各5段階で、100 が最も明るく 500 が最も暗い色です。全33色の値と用途別の CSS 変数は [テーマ CSS](board.css) にあります。

| 用途 | 変数 | ダーク | ライト |
| --- | --- | --- | --- |
| 背景 | `--surface` | `#08090B` | `#F6F7F9` |
| 本文 | `--ink` | `#F6F7F9` | `#08090B` |
| Brand / 主要操作・情報 | `--primary`・`--accent` | `#19D3D3` | `#006D73` |
| Success / 完了 | `--success` | `#50D67B` | `#007335` |
| Warning / 注意 | `--warning` | `#FFBB4E` | `#934F00` |
| Danger / エラー | `--danger` | `#FF8276` | `#BF1321` |
| 削除ボタンの背景 | `--destructive` | `#BF1321` | `#BF1321` |

- 表紙のボタンか目次の太陽・月で配色を切り替えます。「画像の変換」は同じデータの明暗比較です。
- 配色欄の色見本を選ぶとカラーコードをコピーできます。「CSSをコピー」は現在のモードの33色と用途別の変数をまとめてコピーします。
- コントラスト比のリンクで、その組み合わせを画面例に反映します。文字色か背景色を選んで色見本を押すか、6桁の16進数を入力します。変更済みの色はモードを切り替えても維持されます。「リセット」で現在のモードの初期値に戻ります。
- 画面例の「CSSをコピー」は確認した文字色と背景色の指定をコピーします。クリップボードを使えない場合はテキスト欄からコピーできます。

本文は 4.5 対 1 以上、大きな文字は 3 対 1 以上を基準にします。判定には sRGB の相対輝度から求めた値をそのまま使い、画面では小数第2位まで切り捨てて表示します。判定の対象は指定した不透明な2色の組み合わせです。[W3C の文字コントラストの解説](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) に基づいています。

## 書体と部品

英字は Manrope の4ウェイト、数値とコードは JetBrains Mono、日本語は端末のヒラギノ角ゴシック、游ゴシックの順で使います。書体欄には7段階のサイズ、行の高さ、字間を記載しています。狭い画面では大見出しの見本を縮小します。

[基本部品](../../board/base.css) と [共通ボード](../../board/board.js) に、[アイコン40点](../../board/icons.js)、[カラー操作のスタイル](components.css) と [編集・保存の処理](components.js) を組み合わせています。ボタンは色見本の厚みを残し、押すと影の位置まで沈みます。

1. カラーピッカーで彩度と明度をドラッグします。キーボードでは色相・彩度・明度のスライダー、または HEX・RGB の入力欄を使います。階調からの選択もできます。
2. HEX・RGB・HSL を選び、大きな色見本で値をコピーします。「配色の判定」では、選んだ色を明暗の背景で比較し、クリックして画面例に反映できます。
3. 「色を保存」で名前を付けます。保存色から読み込み、削除の確認、CSS の一括コピーができます。保存色は再読み込みで初期化されます。

## 素材と利用条件

- [シンボル](mark.svg)、[一覧の表紙](cover.png)、[ボードの構成とデータ](board.js)、[配色チェック](checker.js)、[配色チェックのスタイル](checker.css) は [MITライセンス](../../LICENSE) です。参考資料の画像やロゴは収録していません。
- 欧文書体は [Google Fonts の配布 CSS](https://fonts.googleapis.com/css2?family=Manrope:wght@400..700&family=JetBrains+Mono:wght@400&display=swap) にある Latin 版を同梱しています。どちらも SIL Open Font License 1.1 です。再配布時は対応するライセンス文を添えてください。
- [Manrope](manrope.woff2) は Copyright 2018 The Manrope Project Authors（フォント内の表記は Copyright 2019）。[配布元](https://github.com/google/fonts/tree/main/ofl/manrope)・[ライセンス](manrope-OFL.txt)
- [JetBrains Mono](jetbrains-mono.woff2) は Copyright 2020 The JetBrains Mono Project Authors。[配布元](https://github.com/google/fonts/tree/main/ofl/jetbrainsmono)・[ライセンス](jetbrains-mono-OFL.txt)
