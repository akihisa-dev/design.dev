(() => {
  const glyphs = {
    play: 'M6 3L20 12 6 21Z', stop: 'M5 5H19V19H5Z',
    kick: 'M2 12H5Q7 1 10 12T15 12H22',
    snare: 'M2 12H5L7 5 10 20 13 3 16 16 18 12H22',
    hat: 'M3 18L8 6V18L14 6V18L20 6V18',
    bass: 'M2 16H6V8H12V16H18V8H22',
    disc: 'M22 12A10 10 0 1 0 12 22A10 10 0 0 0 22 12M15 12A3 3 0 1 0 9 12A3 3 0 1 0 15 12M15 9L19 5',
    tempo: 'M5 21L11 3H13L19 21ZM12 16L20 5M7 16H17',
    mixer: 'M5 2V7M5 11V22M2 9H8M12 2V14M12 18V22M9 16H15M19 2V5M19 9V22M16 7H22',
    loop: 'M3 11V6H20L16 2M21 13V18H4L8 22',
    copy: 'M8 8H21V21H8ZM16 5V3H3V16H5',
    download: 'M12 2V15M6 9L12 15 18 9M3 16V21H21V16',
    'arrow-down': 'M12 2V21M4 13L12 21 20 13',
    'arrow-up': 'M12 22V3M4 11L12 3 20 11',
    reset: 'M3 11A9 9 0 1 1 5 18M3 4V11H10',
    mute: 'M3 9H7L13 4V20L7 15H3ZM16 9L22 15M22 9L16 15'
  };
  window.boardIcons = Object.keys(glyphs);
  window.boardIcon = (name, standalone = false) =>
    `<svg xmlns="http://www.w3.org/2000/svg" class="icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="${standalone ? '#191A1E' : 'currentColor'}" stroke-width="1.7"><path d="${glyphs[name]}"/></svg>`;
  window.boardTheme = {
    name: 'Rota–16', display: 'Helvetica Neue', sample: 'リズムを編集', example: 'テンポ',
    scenes: { silver: 'Silver', black: 'Black' }, sceneLabel: '本体の仕上げ',
    imageLabel: { silver: 'シルバーのリズムマシン', black: 'ブラックのリズムマシン' },
    colors: [['Paper','背景'],['Alloy','本体・円盤'],['Ivory','キー'],['Ink','文字・表示窓'],['Graphite','選択・メーター'],['Signal','再生キー']],
    groupLabels: ['打ち込み','ミキサー','パターン','書き出し','演奏データ'],
    exampleMarkup: '<div id="studio"></div>',
    rules: [
      ['音の選択','波形と音の名前を並べ、選んだ音のキーを一段低くする。'],
      ['ステップ','左上から順に並べ、各拍の先頭を太字にする。点灯した番号で音が鳴る。'],
      ['再生位置','円盤が1小節で1周する。再生中の番号には下線を付け、音の有無と区別する。'],
      ['音量','フェーダーの位置と数値を揃える。消音しても音量と打ち込みを保持する。']
    ]
  };
})();
