(() => {
  const paths = {
    cube: 'M12 1 22 7V17L12 23 2 17V7ZM2 7 12 13 22 7M12 13V23',
    mesh: 'M2 2H22V22H2ZM2 9H22M2 15H22M9 2V22M15 2V22',
    rotate: 'M4 16A10 5 0 1 1 12 17H5M8 13 4 17 8 21M12 2V22',
    tilt: 'M16 4A5 10 0 1 1 17 12V5M13 8 17 4 21 8M2 12H22',
    sun: 'M7 12A5 5 0 1 0 17 12A5 5 0 1 0 7 12M12 1V4M12 20V23M1 12H4M20 12H23M4 4 6 6M18 18 20 20M4 20 6 18M18 6 20 4',
    reset: 'M3 4V10H9M3 10A9 9 0 1 1 4 17',
    download: 'M12 2V16M6 10L12 16L18 10M3 15V21H21V15',
    copy: 'M8 8H21V21H8ZM16 5V3H3V16H5',
    'arrow-down': 'M12 2V22M4 14L12 22L20 14',
    'arrow-up': 'M12 22V2M4 10L12 2L20 10'
  };
  window.boardIcons = Object.keys(paths);
  window.boardIcon = (key, file) =>
    `<svg xmlns="http://www.w3.org/2000/svg" class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${file ? '#214FC1' : 'currentColor'}" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
  window.boardTheme = {
    name: 'Orbit', display: 'Helvetica Neue', sample: '立方体を回す', example: '照明',
    scenes: {mesh:'メッシュ', solid:'ソリッド'}, sceneLabel:'立方体の表示',
    imageLabel:{mesh:'格子を重ねた立方体', solid:'面で構成した立方体'},
    colors:[['Mist','作業面'],['Frost','パネル'],['Cobalt','選択・輪郭'],['Ice','暗所の発光'],['Night','暗い作業面']],
    groupLabels:['視点','照明','表示','初期化','回転角'],
    exampleMarkup:'<div class="studio"></div>',
    rules:[
      ['視点','左右のドラッグで水平角、上下で仰角を変える。角度を正確に合わせるときはスライダーを使う。'],
      ['表示','分割を数えるときはメッシュ、面の明暗を比べるときはソリッドを使う。'],
      ['照明','主光で左上からの光を調整し、補助光で右側の暗い面を起こす。輪郭は消さない。'],
      ['保存','現在の表示と配色で立方体だけを透明な背景に描き、1200 × 1200 px の PNG に保存する。']
    ]
  };
})();
