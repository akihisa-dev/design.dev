window.axisArt = {};

(() => {
  const scenes = {
    orbit: '軌道', layers: '積層', contour: '等高線',
    wave: '波形', symmetry: '対称', network: '接続',
  };
  const editor = document.querySelector('#editor').content;
  editor.querySelector('#designs').innerHTML = Object.entries(scenes).map(([mode, label]) =>
    `<button data-mode="${mode}"><canvas width="288" height="400" aria-hidden="true"></canvas>${label}</button>`
  ).join('');
  editor.querySelector('#download').insertAdjacentHTML('afterbegin', window.boardIcon('download'));

  window.boardTheme = {
    name: 'Axis',
    display: 'Helvetica Neue',
    colors: [
      ['Paper', '背景・反転文字'], ['Alloy', '境界・選択面'],
      ['Silver', '図の補助線'], ['Slate', '補足・フォーカス枠'],
      ['Carbon', '主要ボタン'], ['Ink', '見出し・本文'],
    ],
    scenes,
    sceneLabel: '図案',
    imageLabel: {
      orbit: '同心円と楕円を重ねた軌道図', layers: '黒と半透明の四角い板を重ねた立体図',
      contour: '銀色の曲線と点で描いた起伏', wave: '立体を横切る細い波形',
      symmetry: '円の中心から放射状に広がる対称図形', network: '円周上の点を線で結んだ接続図',
    },
    example: 'ポスター',
    exampleMarkup: document.querySelector('#editor').innerHTML,
    sample: 'ポスターを編集',
    rules: [
      ['見出し', '英字と日本語は左揃えで最大2行。行が長いときは両方の文字を同じ比率で縮める。'],
      ['線の太さ', '図形の輪郭を太く、方眼や補助線を細く描く。方眼を消しても図形の目盛りは残す。'],
      ['選択状態', '選択中の図案は、上部の切り替えボタンを白黒反転し、編集画面では図案名の下に線を引く。'],
    ],
  };
})();
