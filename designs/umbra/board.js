window.boardTheme = {
  name: 'Umbra',
  display: 'Times New Roman',
  colors: [
    ['Frost', '背景・反転文字'], ['Mist', '境界・確認済み'],
    ['Slate', 'フォーカス枠'], ['Stratus', '主要ボタン'],
    ['Umbra', '見出し・本文'], ['Signal', '未確認の通知'],
  ],
  scenes: { quiet: '平常時', signal: '検知時' },
  sceneLabel: 'ログインの状態',
  imageLabel: { quiet: '平常時のドーム、赤い光は消灯', signal: 'ログイン検知を示す赤い光が点灯したドーム' },
  example: 'ログイン通知',
  sample: '新しい端末でログイン',
  rules: [
    ['通知の強調', '未確認のときに赤い光を点灯し、状態名と端末の登録状況を併記する。'],
    ['確認操作', '確認済みにしても、発生時刻や端末の情報は残す。'],
    ['文字色', '明るい背景の本文には Umbra、暗い背景の本文には Frost を使う。'],
  ],
};
