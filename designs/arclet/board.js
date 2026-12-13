(() => {
  const paths = {
    arc: 'M2 22A20 20 0 0 1 22 2V9A13 13 0 0 0 9 22Z',
    tile: 'M2 2H22V22H2ZM2 22A20 20 0 0 1 22 2M12 22A10 10 0 0 1 22 12',
    rotate: 'M4 12A8 8 0 1 0 12 4H6M10 1L6 4L10 8',
    undo: 'M8 3L2 9L8 15M2 9H15A6 6 0 0 1 15 21H9',
    repeat: 'M2 2H10V10H2ZM14 2H22V10H14ZM2 14H10V22H2ZM14 14H22V22H14Z',
    download: 'M12 2V16M6 10L12 16L18 10M3 15V21H21V15',
    copy: 'M8 8H21V21H8ZM16 5V3H3V16H5',
    'arrow-down': 'M12 2V22M4 14L12 22L20 14',
    'arrow-up': 'M12 22V2M4 10L12 2L20 10'
  };
  window.boardIcons = Object.keys(paths);
  window.boardIcon = (key, file) =>
    `<svg xmlns="http://www.w3.org/2000/svg" class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${file ? '#253D6A' : 'currentColor'}" stroke-width="2" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
  const palettes = {
    'Lotus Paper': ['Lotus','Lagoon','Coral','Mint','Sand'],
    'Harbour Ink': ['Harbour','Bay','Brass','Clay']
  };
  window.boardTheme = {
    name: 'Arclet', display: 'Helvetica Neue', sample: '模様を作る', example: 'タイル',
    scenes: { lotus: 'Lotus Paper', harbour: 'Harbour Ink' }, sceneLabel: '模様の配色',
    imageLabel: { lotus: '青緑と珊瑚色の円弧模様', harbour: '紺と赤土色の円弧模様' },
    extraTokens: Object.values(palettes).flat().map(name => name.toLowerCase()),
    paletteMarkup() {
      const styles = getComputedStyle(document.documentElement);
      return Object.entries(palettes).map(([label, names]) =>
        `<h3>${label}</h3><div class="strips">${names.map(name => {
          const hex = styles.getPropertyValue('--' + name.toLowerCase()).trim();
          return `<button data-color="${hex}" aria-label="${name} ${hex} をコピー"><i style="background:${hex}"></i>${name}<code>${hex}</code></button>`;
        }).join('')}</div>`).join('');
    },
    groupLabels: ['回転','配色','繰り返し','書き出し','作品情報'],
    exampleMarkup: '<figure id="sheet"><figcaption>包装紙のプレビュー</figcaption><div></div></figure>',
    rules: [
      ['配色','下地は Lotus または Harbour。広い弧には青系を使い、暖色は小さな弧に集める。'],
      ['回転','タイルを押すたびに右へ90°回す。タイルの位置と色は固定する。'],
      ['繰り返し','横と縦に同じ回数だけ並べる。包装紙のプレビューには書き出す範囲全体を表示する。'],
      ['保存','SVG には模様だけを含め、操作部やタイルの境界線は含めない。']
    ]
  };
})();
