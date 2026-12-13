# Google Design — Independent study

[ボード](index.html) を直接開くか、[作品一覧](../../index.html) から Google Design を選びます。ビルド不要。公開された設計判断を、編集者やデザイナーが手を動かして検討するための非公式研究です。記事は原文へのリンクと独自の日本語解説を収録しています。保存した記事は再読み込みで消えます。

## 参照した設計と試し方

- [編集方針](https://design.google/about) に沿って、仕上がりに至る過程に焦点を当てました。記事の形式を角丸の長方形、話題をカプセルで示し、どちらからも関連記事を絞れます。
- [Google in the AI Era](https://design.google/library/google-ai-era-visual-identity) と [Gemini の図版設計](https://design.google/library/gemini-ai-visual-design) を参照。表紙では会話の段階で光の面積を変え、配色では白への補間と明るい隣接色への変化を比較します。色値や動きは試作です。音声入力や AI 通信はありません。
- [Google Sans Flex の制作過程](https://design.google/library/google-sans-flex-font) と [書体見本の設計](https://design.google/library/reimagining-google-fonts) を参照。光学サイズを変えて小さな本文と大きな字形を比較します。記事には grade を含む6軸が登場しますが、使用した配布版の fvar テーブルにある5軸を実装しました。
- [絵文字の縮小試験](https://design.google/library/noto-3d-emoji-design)、[移動の見せ方](https://design.google/library/making-motion-meaningful)、[視線と操作性の研究](https://design.google/library/expressive-material-design-google-research) は、それぞれ記事中で縮小、削除、強調を試せます。比較用の独自見本であり、元の調査結果を再測定したものではありません。
- [アイコンの塗り](https://developers.google.com/fonts/docs/material_symbols)、[タッチ領域](https://developer.android.com/develop/ui/compose/accessibility/api-defaults)、[言語と図の併用](https://design.google/library/designing-global-accessibility-part-1) を参考に、保存の塗りと通知、24px の図形と原則48px の操作領域を組み合わせました。

## アイコンの動き

[アイコン](index.html#icons) は Google Design の短編映像で観察した文書の出現（約0.4〜1秒）と電球の発光（約1.5〜2.2秒）を、独自の図形と3.2秒の比較用ループに再構成しています。映像や切り出した画像は同梱していません。

[15個のマークと動き](marks.js) のうち、中央のマークを選ぶと左上の見本が切り替わります。「細部を拡大」で輪郭を確認でき、選択したマークを静止 SVG としてコピーできます。再生位置を動かすと一時停止します。動きを減らす設定では停止状態から始まります。

## 素材

[表紙](cover.png)・[ロゴ](mark.svg)・[光の静止画](light.png)・[描画](light.js)・[スタイル](style.css)・[記事と操作](board.js) は本作で制作。オリジナル部分は [MIT](../../LICENSE) です。

[Google Sans Flex](GoogleSansFlex.ttf) は [Google Fonts の配布原本](https://github.com/google/fonts/tree/main/ofl/googlesansflex) をファイル名のみ変えて同梱。[SIL Open Font License 1.1](OFL.txt) が適用されます。Google、Google Sans、Google Sans Flex は Google LLC の商標です。Google による公式制作物ではありません。
