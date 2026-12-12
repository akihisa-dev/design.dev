(() => {
  window.boardTheme = {
    name: 'Strata',
    display: 'Baskerville',
    colors: [
      ['Paper', '背景・白抜き'], ['Gold', '光・選択線'], ['Wood', '光の陰影'],
      ['Fern', '稜線・強調'], ['Moss', '樹木・ボタン'], ['Ink', '手前の山・本文'],
    ],
    extraTokens: window.strataArt.ramps.map((_, index) => 'gradient-' + (index + 1)),
    scenes: { lake: '湖畔', cloud: '雲海', gorge: '峡谷' },
    sceneLabel: '風景の切り替え',
    imageLabel: {
      lake: '山の間に広がる湖と金色の太陽',
      cloud: '雲海からのぞく山の稜線',
      gorge: '月明かりを映す峡谷の川',
    },
    sample: '山の風景',
    example: '壁紙',
    exampleMarkup: document.getElementById('example-template').innerHTML,
    groupLabels: ['構図の調整', '空と山の調整', '風景の切り替え', 'PNG書き出し', '保存した風景'],
    rules: [
      ['色の使い分け', '生成りの背景には墨色の本文を置く。金と黄土色は光の表現や選択線に使い、選択中の項目には印も添える。'],
      ['遠近感', '遠くの山ほど霧を濃くし、手前の木の輪郭は残す。空の配色を変えても山の位置は保つ。'],
      ['操作と履歴', 'ドラッグ中は壁紙に変化を反映する。指を離すまでを1回の操作として元に戻せるようにする。'],
      ['書き出し', '出力比率に合わせて風景を描き直す。光源の位置は画面幅と高さに対する割合で保ち、時計や操作部は含めない。'],
    ],
  };
})();
