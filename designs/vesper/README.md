# Vesper

街を定点撮影する写真家が、時刻の異なるカットを選び、組写真の掲載順を編集するデザインセット。

ルートで `python3 -m http.server 8080 --bind 127.0.0.1` を実行し、[作品一覧](http://127.0.0.1:8080/index.html) から Vesper を開く。時刻を選び、画面例で追加・解除・並べ替えを試せる。変更は再読み込みまで保持する。

- [デザインボードと配色](index.html#palette)・[スタイル](style.css)・[編集操作](editor.js)
- [ロゴ](mark.svg)・[アイコン原稿](icons.svg)・[一覧画像](cover.png)
- [夕景](dusk.jpg)・[夜景](night.jpg)・[朝景](dawn.jpg)

Ray H. Mercado「Solitude in New York」の霧の濃淡と点光源を参考に、架空の街並みを図形とノイズで描画。元写真は収録していない。コードと素材は [MIT ライセンス](../../LICENSE)。
