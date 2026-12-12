(() => {
  const { boardTheme: theme, boardIcon: icon, strataArt: { draw, ramps } } = window;
  const find = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const clamp = (v, min, max) => Math.min(max, Math.max(min, Math.round(v)));
  const names = ['生成り', '黄金', '黄昏', '深緑', '墨色'];
  const base = { scene: 'lake', tint: 0, x: 69, y: 26, ridge: 47, mist: 63, grain: true, forest: true, birds: true, seed: 7, pivot: 50 };
  const presets = {
    lake: base,
    cloud: { ...base, scene: 'cloud', tint: 1, x: 72, y: 24, mist: 86, seed: 14 },
    gorge: { ...base, scene: 'gorge', tint: 4, x: 67, y: 22, mist: 43, seed: 3 },
  };
  const formats = {
    desktop: ['PC', 2560, 1440],
    phone: ['スマホ', 1440, 2560],
    square: ['正方形', 2048, 2048],
  };
  const samples = names.map((name, i) => `
    <button data-ramp="${i}" aria-label="${name}のグラデーションをCSSでコピー">
      <i style="background:var(--gradient-${i+1})"></i><span><b>0${i+1}</b>${name}</span>
    </button>`);
  find('.swatches').insertAdjacentHTML('afterend', `
    <div class="contrast"><h3>グラデーション</h3><span class="sample-label">選択でCSSをコピー</span></div>
    <div class="samples">${samples.join('')}</div>`);
  for (const button of all('[data-ramp]')) {
    const key = theme.extraTokens[button.dataset.ramp];
    button.onclick = () => window.boardCopy(getComputedStyle(document.documentElement).getPropertyValue('--' + key).trim(), 'グラデーションのCSS');
  }
  find('#controls').append(find('#controls-template').content.cloneNode(true));
  find('#skies').innerHTML = names.map((name, i) => `
    <button data-tint="${i}" aria-label="${name}" title="${name}" style="background:var(--gradient-${i+1})">
      ${icon('check')}
    </button>`).join('');
  function slider(key, label, min = 0, max = 100) {
    return `<label class="slider">
      <span class="readout">${label}<span aria-hidden="true"></span></span>
      <input type="range" data-key="${key}" min="${min}" max="${max}">
    </label>`;
  }
  find('.adjustments').innerHTML = slider('pivot', '空の色の境目', 12, 88)
    + slider('ridge', '稜線の高さ') + slider('mist', '霧の濃さ');
  find('#axes').innerHTML = slider('x', '左からの位置', 12, 88) + slider('y', '上からの位置', 15, 46);
  find('.prints').innerHTML = Object.entries(theme.scenes).map(([key, name]) => `
    <button data-scene-key="${key}"><canvas width="360" height="240" aria-hidden="true"></canvas>
    <span>${name}${icon('check')}</span></button>`).join('');
  find('.formats').innerHTML = Object.entries(formats).map(([key, [name, w, h]]) => `
    <button data-export="${key}">${icon(key)}
      <span>${name}<small>${w} × ${h} px</small></span>${icon('download')}
    </button>`).join('');
  for (const el of all('[data-glyph]')) el.innerHTML = icon(el.dataset.glyph);
  for (const button of all('[data-scene-key]')) draw(button.querySelector('canvas'), presets[button.dataset.sceneKey]);

  // The header always shows the original composition for the selected scene.
  const header = find('.scene canvas');
  function paintHeader() {
    const scale = Math.min(2, devicePixelRatio, 2880 / header.clientWidth);
    header.width = Math.round(header.clientWidth * scale);
    header.height = Math.round(header.clientHeight * scale);
    const preset = presets[document.body.dataset.scene];
    const compact = header.clientWidth <= 650;
    draw(header, compact ? { ...preset, x: 79, y: 23, ridge: 33, birds: false } : preset, true);
  }
  new ResizeObserver(paintHeader).observe(header);

  const proof = find('.proof canvas');
  const sun = find('#sun');
  const position = find('#position');
  const axes = find('#axes');
  const undo = find('#undo'), redo = find('#redo'), reset = find('#reset');
  const history = [base];
  let cursor = 0;
  let state = base;
  let pending = 0;
  const equal = (a, b) => Object.keys(base).every(key => a[key] === b[key]);
  const describe = ({ scene, tint, mist }) => `${theme.scenes[scene]}、空は${names[tint]}、霧の濃さ${mist}%`;
  function renderProof() {
    pending = 0;
    draw(proof, state);
    proof.setAttribute('aria-label', describe(state));
    sun.style.left = state.x + '%';
    sun.style.top = state.y + '%';
    const coords = `X ${state.x}%　Y ${state.y}%`;
    sun.setAttribute('aria-label', '光源の位置を調整　' + coords);
    position.textContent = coords;
    position.setAttribute('aria-label', '光源の位置を調整　' + coords);
    for (const input of all('[data-key]')) {
      const key = input.dataset.key;
      const value = state[key];
      input.value = value;
      input.setAttribute('aria-valuetext', value + '%');
      input.previousElementSibling.firstElementChild.textContent = value + '%';
      input.style.setProperty('--amount', 100 * (value - input.min) / (input.max - input.min) + '%');
    }
  }
  function sync() {
    cancelAnimationFrame(pending);
    renderProof();
    if (header.dataset.scene !== state.scene) {
      document.body.dataset.scene = header.dataset.scene = state.scene;
      find('.scene').setAttribute('aria-label', theme.imageLabel[state.scene]);
      paintHeader();
      for (const button of all('[data-mode], [data-scene-key]')) {
        button.setAttribute('aria-pressed', (button.dataset.mode || button.dataset.sceneKey) === state.scene);
      }
    }
    for (const button of all('[data-tint]')) button.setAttribute('aria-pressed', +button.dataset.tint === state.tint);
    find('#sky-name').textContent = names[state.tint];
    const stops = ramps[state.tint];
    const colors = state.tint >= 2 ? [...stops].reverse() : stops;
    find('[data-key=pivot]').style.setProperty('--sky', 'linear-gradient(90deg,' + colors.join(',') + ')');
    for (const input of all('[data-layer]')) input.checked = state[input.dataset.layer];
    undo.disabled = cursor === 0;
    redo.disabled = cursor === history.length - 1;
    reset.disabled = equal(state, presets[state.scene]);
    find('.devices').classList.toggle('night', state.tint >= 2);
    for (const canvas of all('.screen canvas')) {
      draw(canvas, state);
      canvas.setAttribute('aria-label', (canvas.width > canvas.height ? 'PC用' : 'スマホ用') + 'の壁紙、' + describe(state));
    }
    document.dispatchEvent(new Event('stratachange'));
  }

  // While moving, draw only the working proof. Commit a whole gesture once.
  function draft(changes) {
    state = { ...state, ...changes };
    if (!pending) pending = requestAnimationFrame(renderProof);
  }
  function load(next) {
    if (!equal(next, history[cursor])) {
      history.splice(cursor + 1);
      history.push(next);
      if (history.length > 51) history.shift();
      cursor = history.length - 1;
    }
    state = history[cursor];
    sync();
  }
  window.strata = { get: () => ({ ...state }), load, draw };
  function restore(index) {
    state = history[index];
    cursor = index;
    sync();
  }
  undo.onclick = () => restore(cursor - 1);
  redo.onclick = () => restore(cursor + 1);
  reset.onclick = () => load(presets[state.scene]);
  find('#shuffle').onclick = () => load({ ...state, seed: state.seed + 1 });
  for (const input of all('[data-key]')) {
    input.oninput = () => draft({ [input.dataset.key]: input.valueAsNumber });
    input.onchange = () => load(state);
  }
  for (const input of all('[data-layer]')) input.onchange = () => load({ ...state, [input.dataset.layer]: input.checked });
  for (const button of all('[data-tint]')) button.onclick = () => load({ ...state, tint: +button.dataset.tint });
  for (const button of all('[data-scene-key]')) button.onclick = () => load(presets[button.dataset.sceneKey]);
  document.addEventListener('scenechange', () => {
    if (state.scene !== document.body.dataset.scene) load(presets[document.body.dataset.scene]);
  });

  const canvasArea = find('.proof');
  let gesture;
  function move(event) {
    if (gesture?.id !== event.pointerId) return;
    const box = canvasArea.getBoundingClientRect();
    if (!gesture.moved && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 3) return;
    gesture.moved = true;
    draft({
      x: clamp((event.clientX - box.left) / box.width * 100, 12, 88),
      y: clamp((event.clientY - box.top) / box.height * 100, 15, 46),
    });
  }
  canvasArea.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0 || gesture) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: event.target !== sun };
    canvasArea.setPointerCapture(event.pointerId);
    canvasArea.classList.add('moving');
    move(event);
  };
  canvasArea.onpointermove = move;
  canvasArea.onpointerup = event => {
    if (gesture?.id !== event.pointerId) return;
    move(event);
    if (!gesture.moved) toggleAxes();
    gesture = null;
    canvasArea.classList.remove('moving');
    load(state);
  };
  canvasArea.onlostpointercapture = () => {
    if (!gesture) return;
    gesture = null;
    canvasArea.classList.remove('moving');
    restore(cursor);
  };
  function toggleAxes() {
    axes.hidden = !axes.hidden;
    for (const button of [sun, position]) button.setAttribute('aria-expanded', !axes.hidden);
  }
  position.onclick = toggleAxes;
  sun.onclick = event => { if (!event.detail) toggleAxes(); };
  sun.onkeydown = event => {
    const delta = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowDown: [0,1], ArrowUp: [0,-1] }[event.key];
    if (!delta) return;
    event.preventDefault();
    load({ ...state, x: clamp(state.x + delta[0], 12, 88), y: clamp(state.y + delta[1], 15, 46) });
  };

  const dialog = find('#export');
  const input = find('#filename');
  const submit = find('#export [type=submit]');
  const fileError = find('#file-error');
  const status = find('#file-status');
  let format;
  for (const button of all('[data-export]')) {
    button.setAttribute('aria-haspopup', 'dialog');
    button.onclick = () => {
      format = button.dataset.export;
      const [label, w, h] = formats[format];
      const preview = find('.print-preview canvas');
      preview.width = w / 2;
      preview.height = h / 2;
      draw(preview, state);
      preview.setAttribute('aria-label', describe(state));
      find('#export-title').textContent = label + '用の画像を書き出す';
      find('#dimensions').textContent = `${w} × ${h} px　PNG`;
      input.value = `Strata-${state.scene}-${format}`;
      input.removeAttribute('aria-invalid');
      fileError.textContent = status.textContent = '';
      dialog.showModal();
      input.select();
    };
  }
  input.oninput = () => {
    input.removeAttribute('aria-invalid');
    fileError.textContent = '';
  };
  find('#export [type=button]').onclick = () => dialog.close();
  dialog.oncancel = event => { if (submit.disabled) event.preventDefault(); };
  find('#export form').onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const name = input.value.trim().replace(/\.png$/i, '').trim();
    if (!name || /^[.]+$/.test(name) || /[\\/:*?"<>|]/.test(name) || [...name].length > 64) {
      fileError.textContent = 'ファイル名には記号（\\ / : * ? " < > |）を避け、1〜64文字で入力してください。';
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    const [, w, h] = formats[format];
    const output = document.createElement('canvas');
    submit.disabled = input.disabled = find('#export [type=button]').disabled = true;
    submit.textContent = '作成中…';
    try {
      output.width = w;
      output.height = h;
      draw(output, state);
      const blob = await new Promise(resolve => output.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('PNG');
      const anchor = document.createElement('a');
      anchor.href = URL.createObjectURL(blob);
      anchor.download = name + '.png';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(anchor.href), 30000);
      dialog.close();
      status.textContent = `「${anchor.download}」のダウンロードを開始しました。`;
    } catch {
      fileError.textContent = '画像を作成できませんでした。ほかのタブを閉じて、もう一度お試しください。';
    } finally {
      output.width = output.height = 0;
      submit.textContent = 'ダウンロード';
      submit.disabled = input.disabled = find('#export [type=button]').disabled = false;
    }
  };

  find('#clock').onchange = event => {
    for (const clock of all('.screen span')) clock.hidden = !event.target.checked;
  };
  const studio = find('.studio');
  function fitPreview() {
    const height = find('#actions').offsetHeight - 90;
    studio.style.setProperty('--proof-height', height + 'px');
    studio.classList.toggle('pinned', height < innerHeight - 300);
  }
  new ResizeObserver(fitPreview).observe(find('#actions'));
  window.addEventListener('resize', fitPreview);
  sync();
  fitPreview();
})();
