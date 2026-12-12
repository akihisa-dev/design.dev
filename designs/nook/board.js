window.boardTheme = {
  name: 'Nook',
  display: 'Avenir Next',
  colors: [
    ['Depth', '背景'], ['Lagoon', '操作面'], ['Mist', '補足'],
    ['Linen', '本文'], ['Honey', '光の反射'], ['Amber', '点灯・主要操作'],
  ],
  scenes: { read: '読書', relax: 'くつろぎ', night: '就寝前' },
  sceneLabel: '照明のシーン',
  imageLabel: { read: '読書灯の明かり', relax: '暖色の間接照明', night: '低い照度の常夜灯' },
  sample: '読書灯の明るさ',
  example: '照明',
  exampleMarkup: document.querySelector('#example-template').innerHTML,
  groupLabels: ['電源と明るさ', '光の色', 'シーン切り替え', '消灯タイマー', 'マイシーン'],
  rules: [
    ['電源', '点灯中は光の色に合わせて電源の記号を照らし、点灯・消灯を文字でも示す。再点灯では直前の明るさと色温度に戻す。'],
    ['調光', '明るさは 1〜100% を 1% 刻み、色温度は 1,800〜5,000 K を 100 K 刻みで調整する。K は光の色を表すケルビン。'],
    ['シーン', '明るさと色温度が一致するシーンにチェックを付ける。手動で調整した値は「マイシーン」に名前を付けて保存できる。'],
    ['タイマー', '残り時間と解除ボタンを同時に表示する。消灯時にタイマーを解除し、次の点灯には引き継がない。'],
  ],
};
