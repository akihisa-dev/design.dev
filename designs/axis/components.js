(() => {
  const { scenes, groupLabels, records } = window.boardTheme;
  const { placement, move, sample, download } = window.axisPoster;
  const icon = window.boardIcon;
  const poster = document.querySelector('#poster');
  const host = document.querySelector('#controls');
  const get = selector => host.querySelector(selector);
  const modes = Object.keys(scenes);
  const mode = () => document.body.dataset.scene;
  const layers = ['grid', 'signature'];
  const paths = {
    undo: 'M9 5 3 11l6 6M4 11h11a6 6 0 0 1 6 6v2',
    redo: 'M15 5l6 6-6 6M20 11H9a6 6 0 0 0-6 6v2',
    center: 'M2 12h20M12 2v20M5 5h14v14H5z',
    flip: 'M12 1v22M3 5l6 14H3zM21 5l-6 14h6z',
    rotate: 'M4 8a9 9 0 0 1 16 0m0-6v6h-6M5 12h8v8H5z',
  };
  const tools = { undo: '取り消す', redo: 'やり直す', center: '中央揃え', flip: '左右反転', rotate: '90° 回転' };
  const sliders = [['zoom', '倍率', 40, 160, '%'], ['angle', '回転', -180, 180, '°']];
  const group = (id, index, content) => `<section id="${id}" class="group"><h3>${groupLabels[index]}</h3>${content}</section>`;

  host.innerHTML = `
    <div class="ax-bench">
      <div class="ax-stage">
        <canvas width="576" height="800" tabindex="0" aria-label="図形の位置をドラッグまたは矢印キーで変更" aria-describedby="ax-position"></canvas>
      </div>
      <div class="ax-strip"><b></b><output id="ax-position"></output></div>
    </div>
    ${group('actions', 0, `
      <div class="ax-tools">${Object.entries(tools).map(([id, label]) => `
        <button id="ax-${id}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>${label}
        </button>`).join('')}</div>
      <p class="sample-label">図形はドラッグか矢印キーで移動できます。</p>`)}
    ${group('inputs', 1, `
      ${sliders.map(([key, label, min, max, unit]) => `
        <div class="ax-scale">
          <label for="ax-${key}">${label}</label>
          <input type="range" id="ax-${key}" min="${min}" max="${max}">
          <label class="ax-value"><input type="number" min="${min}" max="${max}" required
            aria-label="${label}の数値" aria-describedby="ax-error" id="ax-${key}-value">${unit}</label>
        </div>`).join('')}
      <p id="ax-error" role="alert"></p>
      <div class="ax-layers">
        ${layers.map((id, i) => `<button data-layer="${id}">${icon(i ? 'layers' : 'grid')}${i ? 'ロゴ' : '方眼'}<span></span></button>`).join('')}
      </div>`)}
    ${group('navigation', 2, `
      <div class="ax-strip-frames">${modes.map((key, i) => `
        <button data-frame="${key}" aria-label="図案 ${scenes[key]}"><canvas width="144" height="200" aria-hidden="true"></canvas>
          <small>0${i + 1}</small>${scenes[key]}</button>`).join('')}
      </div>`)}
    ${group('feedback', 3, `
      <div class="ax-proof">
        <span></span><button class="btn" id="ax-review">仕上がりを確認${icon('arrow-right')}</button>
      </div>
      <div id="ax-status" role="status"></div>
      <dialog id="ax-dialog" aria-labelledby="ax-proof-title">
        <h4 id="ax-proof-title"></h4>
        <canvas width="720" height="1000" aria-label="保存するポスター"></canvas>
        <form method="dialog"><button class="btn secondary">戻る</button>
        <button class="btn" id="ax-export">${icon('download')}PNGを保存</button></form>
      </dialog>`)}
  `;
  const stage = get('.ax-stage canvas');
  const dialog = get('dialog');
  const history = new Map(modes.map(key => [key, { undo: [], redo: [] }]));
  const clamp = n => Math.min(.95, Math.max(.05, n));
  const position = (x, y) => ({ x: clamp(x), y: clamp(y) });
  function change(values, before = placement()) {
    const stack = history.get(mode());
    stack.undo.push(before);
    if (stack.undo.length > 50) stack.undo.shift();
    stack.redo.length = 0;
    move({ ...placement(), ...values });
  }
  function step(from, to) {
    const stack = history.get(mode());
    if (!stack[from].length) return;
    stack[to].push(placement());
    move(stack[from].pop());
  }
  function redraw(target) {
    target.height = poster.height * target.width / poster.width;
    target.getContext('2d').drawImage(poster, 0, 0, target.width, target.height);
  }
  const dimensions = () => poster.width + ' × ' + poster.height + ' px';
  function render() {
    redraw(stage);
    const pose = placement();
    const stack = history.get(mode());
    get('.ax-strip b').textContent = '0' + (modes.indexOf(mode()) + 1) + ' / ' + scenes[mode()];
    get('#ax-position').textContent = 'X ' + Math.round(pose.x * 100) + '%   Y ' + Math.round(pose.y * 100) + '%';
    get('#ax-undo').disabled = !stack.undo.length;
    get('#ax-redo').disabled = !stack.redo.length;
    get('#ax-flip').setAttribute('aria-pressed', pose.flip);
    for (const [key] of sliders) {
      get('#ax-' + key).value = pose[key];
      const input = get('#ax-' + key + '-value');
      input.value = pose[key];
      input.removeAttribute('aria-invalid');
    }
    for (const id of layers) {
      const visible = document.getElementById(id).checked;
      const button = get('[data-layer="' + id + '"]');
      button.setAttribute('aria-pressed', visible);
      button.querySelector('span').innerHTML = icon(visible ? 'eye' : 'eye-off');
    }
    for (const button of host.querySelectorAll('[data-frame]')) {
      button.setAttribute('aria-pressed', button.dataset.frame === mode());
    }
    get('.ax-proof span').textContent = dimensions();
    get('#ax-error').textContent = get('#ax-status').textContent = '';
  }
  get('#ax-undo').onclick = () => step('undo', 'redo');
  get('#ax-redo').onclick = () => step('redo', 'undo');
  get('#ax-center').onclick = () => change(position(.5, .5));
  get('#ax-flip').onclick = () => change({ flip: !placement().flip });
  get('#ax-rotate').onclick = () => {
    const pose = placement();
    const next = pose.angle + (pose.flip ? -90 : 90);
    change({ angle: next > 180 ? next - 360 : next < -180 ? next + 360 : next });
  };
  stage.onkeydown = event => {
    const dir = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!dir) return;
    event.preventDefault();
    const { x, y } = placement();
    const delta = event.shiftKey ? .05 : .01;
    change(position(x + dir[0] * delta, y + dir[1] * delta));
  };
  let drag;
  stage.onpointerdown = event => {
    if (event.button !== 0 || drag) return;
    stage.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, pose: placement(), key: mode() };
  };
  stage.onpointermove = event => {
    if (!drag || event.pointerId !== drag.id || mode() !== drag.key) return;
    const x = drag.pose.x + (event.clientX - drag.x) / stage.clientWidth;
    const y = drag.pose.y + (event.clientY - drag.y) / stage.clientHeight;
    move({ ...drag.pose, ...position(x, y) });
  };
  stage.onlostpointercapture = event => {
    if (!drag || event.pointerId !== drag.id) return;
    if (mode() === drag.key && (drag.pose.x !== placement().x || drag.pose.y !== placement().y)) {
      change({}, drag.pose);
    }
    drag = null;
  };

  for (const [key, label, min, max] of sliders) {
    const slider = get('#ax-' + key);
    const number = get('#ax-' + key + '-value');
    let start;
    slider.oninput = () => {
      start ??= placement();
      move({ ...placement(), [key]: slider.valueAsNumber });
    };
    slider.onchange = () => {
      if (start) change({}, start);
      start = null;
    };
    number.oninput = () => {
      number.setAttribute('aria-invalid', !number.validity.valid);
      get('#ax-error').textContent = number.validity.valid ? '' : label + 'は ' + min + '〜' + max + ' の整数で指定してください。';
    };
    number.onchange = () => {
      if (number.validity.valid) change({ [key]: number.valueAsNumber });
    };
    number.onkeydown = event => {
      if (event.key === 'Enter') number.blur();
      if (event.key === 'Escape') render();
    };
  }
  for (const button of host.querySelectorAll('[data-layer]')) {
    button.onclick = () => document.getElementById(button.dataset.layer).click();
  }
  for (const button of host.querySelectorAll('[data-frame]')) {
    const source = document.querySelector('#designs [data-mode="' + button.dataset.frame + '"]');
    const target = button.querySelector('canvas');
    target.getContext('2d').drawImage(source.querySelector('canvas'), 0, 0, target.width, target.height);
    button.onclick = () => source.click();
  }
  get('#ax-review').onclick = () => {
    const invalid = get('input:invalid');
    if (invalid) return invalid.focus();
    get('#ax-proof-title').textContent = scenes[mode()] + ' / ' + dimensions();
    redraw(dialog.querySelector('canvas'));
    dialog.showModal();
  };
  get('#ax-export').onclick = () => download(get('#ax-status'));
  document.querySelector('#reset').addEventListener('click', () => {
    history.set(mode(), { undo: [], redo: [] });
    render();
  });
  poster.addEventListener('posterchange', render);
  render();

  // The contact sheet always shows the original compositions, not edited drafts.
  const cache = new Map();
  records.onRender = body => {
    for (const button of body.querySelectorAll('[data-row]')) {
      const id = +button.dataset.row;
      if (!cache.has(id)) {
        const canvas = document.createElement('canvas');
        canvas.width = 288;
        canvas.height = records.rows[id][2] === 1 ? 400 : 288;
        canvas.setAttribute('aria-hidden', 'true');
        sample(canvas, modes[Math.floor(id / 2)]);
        cache.set(id, canvas);
      }
      button.closest('tr').querySelector('.rec-name > span').replaceChildren(cache.get(id));
    }
  };
})();
