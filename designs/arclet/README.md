# Arclet

包装紙をデザインする人が、大きさの違う15枚のタイルで円弧のつながりを試せるデザインセットです。Hirak さんの「Palette & Pattern」の配色と円弧を参考に、配置と操作を独自に設計しました。元画像は収録していません。

[プレビュー](index.html) をブラウザーで開き、「模様を作る」を選びます。ビルドは不要です。

- タイルをクリック、タップ、またはフォーカスして Enter / Space で右に90°回転します。「元に戻す」は直前の回転を取り消します。
- Lotus Paper と Harbour Ink で模様の配色を選びます。サイトの明暗設定とは独立しています。
- 1 × 1 から 3 × 3 までの繰り返しを「包装紙を見る」で確認し、「SVG を保存」で書き出します。1単位は600 × 400 pxです。再読み込みで編集内容は初期化されます。

## 素材

- [表紙](cover.svg)・[シンボル](mark.svg)・[ボード全体](board.png)
- [配色・書体・寸法](board.css)・[アイコンと使用ルール](board.js)
- [編集部品のスタイル](components.css)・[描画と操作](components.js)

Lotus Paper は Lotus #DFE6DF を下地に、Lagoon #61B0C3、Coral #E48C70、Mint #A0CAB8、Sand #F2CD94 を使います。

Harbour Ink は Harbour #253D6A を下地に、Bay #3F77AA、Brass #AD9169、Clay #B46A54 を使います。
