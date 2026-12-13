(() => {
  const find = selector => document.querySelector(selector);
  const icon = window.boardIcon;
  const scenes = window.boardTheme.scenes;
  const styles = getComputedStyle(document.documentElement);
  const palettes = [
    ['lotus','lagoon','mint','coral','sand'],
    ['harbour','bay','harbour','clay','brass']
  ].map(names => names.map(name => styles.getPropertyValue('--' + name).trim()));
  // Column, row, size, quarter turns and colour indices from outside in.
  const tiles = [
    [0,0,2,2,'0120'], [2,0,1,0,'210'], [3,0,1,1,'021'],
    [4,0,2,3,'2012'], [2,1,1,3,'4343'], [3,1,1,2,'043'],
    [0,2,1,1,'343'], [1,2,1,2,'420'], [2,2,2,0,'1021'],
    [4,2,1,3,'201'], [5,2,1,0,'120'], [0,3,1,0,'430'],
    [1,3,1,3,'021'], [4,3,1,2,'0434'], [5,3,1,1,'201']
  ];
  let turns = tiles.map(tile => tile[3]);
  let repeat = 2;
  const history = [];
  const mode = () => document.body.dataset.scene;
  function pattern(count, id) {
    const dark = mode() === 'harbour';
    const palette = palettes[Number(dark)];
    const art = tiles.map(([x,y,size,,bands], i) => {
      const colors = [...bands].map(n => palette[n]);
      // A translucent inner band keeps the paper visible through the large arcs.
      const arcs = colors.slice(1).map((color,j) => {
        const radius = 100 - j * (bands.length === 4 ? 29 : 43);
        return `<path fill="${color}" opacity="${size === 2 && j === 1 ? .68 : 1}" d="M0 0H${radius}A${radius} ${radius} 0 0 1 0 ${radius}Z"/>`;
      }).join('');
      return `<g transform="translate(${100*x} ${100*y}) scale(${size}) rotate(${90*turns[i]} 50 50)"><rect width="100" height="100" fill="${colors[0]}"/>${arcs}</g>`;
    }).join('');
    const w = 600 * count, h = 400 * count;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${scenes[mode()]} ${count} × ${count}">
<defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="600" height="400">${art}</pattern></defs>
<rect width="100%" height="100%" fill="${palette[0]}"/>
<rect width="100%" height="100%" fill="url(#${id})"/>
</svg>`;
  }
  find('#controls').innerHTML = `
    <figure><div id="tiles"><div></div></div>
      <figcaption>タイルを押すと右に90°回転します。</figcaption></figure>
    <div class="tools">
      <section id="actions"><h3>回転</h3><div>
        <button id="rotate">${icon('rotate')}すべて右へ90°</button>
        <button id="undo">${icon('undo')}元に戻す</button>
      </div></section>
      <section id="inputs"><h3>配色</h3><div>${Object.entries(scenes).map(([key,name]) =>
        `<button data-palette="${key}">${name}</button>`).join('')}</div></section>
      <section id="navigation"><h3>繰り返し</h3><div>${[1,2,3].map(n =>
        `<button data-repeat="${n}">${n} × ${n}</button>`).join('')}</div></section>
      <section id="feedback"><div>
        <button id="export" aria-haspopup="dialog">${icon('download')}SVG を保存</button>
        <a href="#example">包装紙を見る ↓</a>
      </div><output></output></section>
      <section id="data"><h3>作品情報</h3><p aria-live="polite"></p></section>
    </div>
    <dialog id="save" aria-labelledby="save-title"><h3 id="save-title">SVG を保存</h3><p></p>
      <form method="dialog"><button value="cancel">キャンセル</button><button value="save">保存</button></form>
    </dialog>`;
  const buttons = tiles.map(([x,y,size],i) => {
    const button = document.createElement('button');
    button.style.cssText = `left:${x/6*100}%;top:${y*25}%;width:${size/6*100}%;height:${size*25}%`;
    button.onclick = () => rotate(i);
    find('#tiles').append(button);
    return button;
  });
  function render() {
    find('.scene').innerHTML = pattern(1,'hero-pattern').replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
    find('#tiles div').innerHTML = pattern(1,'tile-pattern');
    find('#sheet div').innerHTML = pattern(repeat,'sheet-pattern');
    buttons.forEach((button,i) => button.setAttribute('aria-label',`タイル ${i+1}、現在 ${turns[i]*90}°、右へ90°回転`));
    find('#undo').disabled = !history.length;
    for (const button of document.querySelectorAll('[data-palette]'))
      button.setAttribute('aria-pressed',button.dataset.palette === mode());
    for (const button of document.querySelectorAll('[data-repeat]'))
      button.setAttribute('aria-pressed',Number(button.dataset.repeat) === repeat);
    find('#data p').textContent = `${scenes[mode()]} · ${repeat*600} × ${repeat*400} px`;
    find('#save p').textContent = find('#data p').textContent;
    find('#feedback output').textContent = '';
  }
  function rotate(index) {
    history.push(turns);
    turns = turns.map((n,i) => index === i || index === undefined ? (n+1)%4 : n);
    render();
  }
  find('#rotate').onclick = () => rotate();
  find('#undo').onclick = () => { turns = history.pop(); render(); };
  for (const button of document.querySelectorAll('[data-palette]'))
    button.onclick = () => find(`[data-mode="${button.dataset.palette}"]`).click();
  document.addEventListener('scenechange',render);
  for (const button of document.querySelectorAll('[data-repeat]'))
    button.onclick = () => { repeat = Number(button.dataset.repeat); render(); };
  const dialog = find('#save');
  find('#export').onclick = () => dialog.showModal();
  dialog.querySelector('form').onsubmit = event => {
    if (event.submitter.value !== 'save') return;
    const link = document.createElement('a');
    link.download = `arclet-${mode()}-${repeat}.svg`;
    link.href = URL.createObjectURL(new Blob([pattern(repeat,'arclet')], {type:'image/svg+xml'}));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    find('#feedback output').textContent = link.download + ' を書き出しました';
  };
  render();
})();
