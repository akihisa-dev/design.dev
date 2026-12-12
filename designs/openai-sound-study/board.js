window.boardTheme = {
  name: 'Sound',
  display: 'Helvetica Neue',
  colors: [
    ['Snow', '背景・反転文字'], ['Ice', '区切り・選択面'],
    ['Iris', '波形の補助線'], ['Midnight', '見出し・本文'],
    ['Cobalt', '波形・主要ボタン'],
  ],
  scenes: { low: '低音', mid: '中音', high: '高音' },
  sceneLabel: '音の高さ',
  imageLabel: { low: '低音の波形', mid: '中音の波形', high: '高音の波形' },
  example: '波形の保存',
  sample: '波形をプレビュー',
  groupLabels: ['試聴', '音色と鍵盤', 'リズム', 'フレーズ保存', 'ライブラリ'],
  rules: [
    ['音の高さ', '低音・中音・高音を同じ幅で描き、音が高いほど波の間隔を狭くする。'],
    ['選択状態', '選択中の音域を文字と背景色で示し、波形と詳細表示を同時に更新する。'],
    ['文字色', '明るい背景の本文には Midnight、暗い背景の本文には Snow を使う。'],
  ],
};
