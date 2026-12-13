(() => {
  const {scenes,imageLabel} = window.boardTheme;
  const icon = window.boardIcon;
  const find = selector => document.querySelector(selector);
  const mode = () => document.body.dataset.scene;
  const canvas = find('.scene canvas');
  const controls = find('#controls');
  controls.innerHTML = `<canvas width="1200" height="1500" role="img"></canvas><div class="press"></div>
    <dialog aria-labelledby="save-title"><h3 id="save-title">壁紙を保存</h3><p></p>
      <form method="dialog"><button value="cancel">キャンセル</button><button value="save">保存</button></form>
    </dialog>`;
  const editors = document.querySelectorAll('.press');
  const dialog = find('#controls dialog');
  const settings = {pitch:11,density:100};
  let source, scene, active;
  editors.forEach((editor,i) => {
    const id = key => i ? '' : 'id="'+key+'"';
    editor.innerHTML = `<section ${id('navigation')}><h3>風景</h3>
      <div class="choices">${Object.entries(scenes).map(([key,name]) =>
        `<button data-view="${key}">${icon(key)}${name}</button>`).join('')}</div></section>
      <section ${id('inputs')}>
        <label>網点の間隔 <output></output><input type="range" data-key="pitch" min="5" max="24"></label>
        <label>インクの濃さ <output></output><input type="range" data-key="density" min="50" max="130" step="5"></label>
      </section>
      <div ${id('actions')}><button class="reset">${icon('reset')}調整を戻す</button></div>
      <p ${id('data')}>PNG　1,200 × 1,500 px</p>
      <div ${id('feedback')}><button class="export" aria-haspopup="dialog">${icon('download')}PNG を保存</button><output></output></div>`;
    for (const button of editor.querySelectorAll('[data-view]'))
      button.onclick = () => find('[data-mode="'+button.dataset.view+'"]').click();
    for (const input of editor.querySelectorAll('input'))
      input.oninput = () => {
        settings[input.dataset.key] = input.valueAsNumber;
        render();
      };
    editor.querySelector('.reset').onclick = () => {
      Object.assign(settings,{pitch:11,density:100});
      render();
    };
    editor.querySelector('.export').onclick = () => {
      active = editor;
      dialog.querySelector('p').textContent = scenes[mode()]+' · 1,200 × 1,500 px';
      dialog.showModal();
    };
  });
  dialog.querySelector('form').onsubmit = event => {
    if (event.submitter.value !== 'save') return;
    const output = active.querySelector('.export + output');
    const link = document.createElement('a');
    link.download = 'dotto-'+mode()+'.png';
    link.href = canvas.toDataURL();
    if (link.href === 'data:,') {
      output.textContent = '画像を作成できませんでした。もう一度保存してください。';
      return;
    }
    link.click();
    output.textContent = link.download+' の保存を開始しました';
  };
  function render() {
    if (scene !== mode()) {
      scene = mode();
      source = landscape(scene);
    }
    printDots(source,canvas,settings.pitch,settings.density);
    for (const editor of editors) {
      const preview = editor.previousElementSibling;
      preview.getContext('2d').drawImage(canvas,0,0);
      preview.setAttribute('aria-label',imageLabel[scene]);
      for (const button of editor.querySelectorAll('[data-view]'))
        button.setAttribute('aria-pressed',button.dataset.view === scene);
      for (const input of editor.querySelectorAll('input')) {
        const key = input.dataset.key;
        input.value = settings[key];
        const value = input.value + (key === 'pitch' ? ' px' : ' %');
        input.previousElementSibling.value = value;
        input.setAttribute('aria-valuetext',value);
      }
      editor.querySelector('.reset').disabled = settings.pitch === 11 && settings.density === 100;
      editor.querySelector('.export + output').textContent = '';
    }
  }
  document.addEventListener('scenechange',render);
  render();
})();
