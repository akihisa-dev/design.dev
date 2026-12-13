(() => {
  const paths = {
    dune:'M1 17Q8 15 11 9C13 7 17 12 23 13M11 9C9 11 20 14 17 19',
    sun:'M3 17H21M6 14A6 6 0 0 1 18 14M12 2V5M3 6L5 8M21 6L19 8',
    play:'M7 4L20 12L7 20Z', pause:'M8 5V19M16 5V19',
    reset:'M4 11A8 8 0 1 1 6 17M4 5V11H10',
    copy:'M9 8H21V21H9ZM15 5V3H3V15H6',
    download:'M12 3V16M6 10L12 16L18 10M3 17V21H21V17',
    'arrow-down':'M12 3V21M5 14L12 21L19 14',
    'arrow-up':'M12 21V3M5 10L12 3L19 10'
  };
  window.boardIcons = Object.keys(paths);
  window.boardIcon = (key, file) =>
    `<svg xmlns="http://www.w3.org/2000/svg" class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${file ? '#101E33' : 'currentColor'}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
  window.boardTheme = {
    name:'Sirocco', display:'Georgia', sample:'集中を始める', example:'時間',
    colors:[['Night','空の影'],['Mist','遠景'],['Ember','稜線'],['Peach','光'],['Salt','時刻']],
    scenes:{dusk:'夕映え', stars:'星夜', red:'赤砂', gold:'月影'}, sceneLabel:'砂丘の風景',
    imageLabel:{dusk:'青い空に桃色の砂丘',stars:'星空の下の銀色の砂丘',red:'青空と赤い砂丘',gold:'暗い空と金色の砂丘'},
    groupLabels:['計測','時間','風景','リセット','記録'],
    exampleMarkup:'<div id="clock"><canvas aria-hidden="true"></canvas><div class="dial"><svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="144"/><circle id="arc" cx="150" cy="150" r="144" pathLength="1" transform="rotate(-90 150 150)"/><circle id="star" cx="150" cy="6" r="4"/></svg><span role="timer"></span><small></small></div><button class="toggle"></button></div>',
    rules:[
      ['時間','残り時間は分と秒で表示し、経過した分だけ円弧を伸ばす。'],
      ['計測','計測中と一時停止中は時間を固定する。風景はいつでも変更できる。'],
      ['リセット','途中の計測を破棄する前に確認する。完了した回数と合計時間は残す。'],
      ['記録','最後まで計測した時間だけを加算する。再読み込みで記録を消去する。']
    ]
  };
})();
