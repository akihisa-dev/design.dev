(() => {
  const paths = {
    trees: 'M7 21v-8m10 8v-9M7 4a5 6 0 1 0 .01 0M17 2a5 6 0 1 0 .01 0',
    trail: 'M2 19 10 5l5 9 3-5 5 10ZM7 11h6',
    hut: 'M2 12 12 3l10 9M5 10v11h14V10M10 21v-7h4v7',
    print: 'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6Z',
    reset: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
    download: 'M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5',
    copy: 'M8 8h13v13H8ZM4 16H3V3h13v1',
    'arrow-up': 'M12 22V2m-8 8 8-8 8 8',
    'arrow-down': 'M12 2v20m-8-8 8 8 8-8'
  };
  window.boardIcons = Object.keys(paths);
  window.boardIcon = (name, file) =>
    `<svg xmlns="http://www.w3.org/2000/svg" class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${file?'#102C24':'currentColor'}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  window.boardTheme = {
    name:'Dotto', display:'Georgia', sample:'網点を調整する', example:'壁紙',
    scenes:{trees:'二本の木',trail:'登山者',hut:'山小屋'}, sceneLabel:'風景',
    imageLabel:{trees:'草原に並ぶ二本の木',trail:'黄色い斜面を歩く登山者',hut:'緑の尾根に立つ赤い屋根の山小屋'},
    colors:[['Paper','用紙'],['Cyan','遠景'],['Sun','草原'],['Poppy','屋根'],['Pine','文字と木陰']],
    groupLabels:['初期化','網点','風景','保存','出力サイズ'],
    exampleMarkup:'<div id="poster"><canvas width="1200" height="1500" role="img"></canvas><div class="press"></div></div>',
    rules:[
      ['構図','空に余白を取り、木や人、建物を画面の中央から下に置く。'],
      ['網点','間隔は出力画像上のピクセル数。小さくすると細部が残り、大きくすると点の重なりが際立つ。'],
      ['濃度','暗い部分の点がつながって輪郭が消えるときは、濃度を下げる。'],
      ['保存','縦横の比率は横4対縦5。表紙で切れている上下の風景も含めて保存する。']
    ]
  };
})();
