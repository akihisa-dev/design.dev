(() => {
  const checker = document.getElementById('checker');
  const { contrast, palette, formatRatio } = window.chroma;
  const icon = window.boardIcon;
  const find = selector => checker.querySelector(selector);
  const fields = { fg: '文字色', bg: '背景色' };
  const curve = 'M0 64 14 66 29 57 46 63 62 48 79 59 96 52 110 74 125 66 140 71 157 55 174 59 187 40 202 48 218 12 235 41 251 33 264 61 281 53 295 70 312 67 328 75 346 59 360 65 378 43 395 50 411 33 426 44 440 31 453 35';

  function field(id) {
    return `<div class="ch-color">
      <button type="button" data-target="${id}" aria-controls="ch-palette">
        <span></span>${fields[id]}${icon('check')}
      </button>
      <input id="ch-${id}" class="field" type="text" aria-label="${fields[id]}のHEX値" aria-errormessage="ch-error"
        spellcheck="false" autocomplete="off" autocapitalize="characters">
    </div>`;
  }

  checker.innerHTML = `
    <div class="ch-sample">
      <figure class="ch-preview" aria-label="配色プレビュー">
        <figcaption>サーバーの応答時間</figcaption>
        <div class="ch-reading">128.4 <span>ms</span></div>
        <svg class="ch-graph" viewBox="0 0 460 108" preserveAspectRatio="none" role="img" aria-label="過去1時間の応答時間の推移">
          <defs>
            <linearGradient id="ch-fill" x1="0" y1="0" x2="0" y2="1">
              <stop stop-color="currentColor" stop-opacity=".24"/>
              <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <path d="M0 12H460M0 54H460M0 96H460" stroke="currentColor" stroke-opacity=".2" stroke-dasharray="3 5"/>
          <path d="${curve}V108H0Z" fill="url(#ch-fill)"/>
          <path d="${curve}" stroke="currentColor" stroke-linejoin="round" stroke-width="2" fill="none"/>
          <circle cx="453" cy="35" r="5" fill="currentColor"/>
        </svg>
        <div class="ch-times"><span>12:00</span><span>12:30</span><span>13:00</span></div>
      </figure>
      <div class="ch-results" role="status" aria-atomic="true">
        <div>コントラスト比<strong class="ch-ratio"></strong></div>
        <dl>
          <div><dt>本文 <small>4.5 以上</small></dt><dd data-min="4.5"></dd></div>
          <div><dt>大きな文字 <small>3 以上</small></dt><dd data-min="3"></dd></div>
        </dl>
      </div>
    </div>
    <div class="ch-editor">
      <div class="ch-fields">
        ${field('fg')}
        <button type="button" class="ch-swap" aria-label="文字色と背景色を入れ替える" title="文字色と背景色を入れ替える">
          ${icon('arrow-right')}${icon('arrow-left')}
        </button>
        ${field('bg')}
      </div>
      <p id="ch-error" role="alert" hidden>HEX値を6桁で入力してください（例 #19D3D3）。</p>
      <div id="ch-palette" role="group"></div>
      <div class="ch-actions">
        <button type="button" class="btn secondary ch-reset">${icon('refresh')}リセット</button>
        <button type="button" class="btn ch-copy">${icon('copy')}CSSをコピー</button>
      </div>
    </div>`;

  const inputs = { fg: find('#ch-fg'), bg: find('#ch-bg') };
  const chips = find('#ch-palette');
  const preview = find('.ch-preview');
  const copy = find('.ch-copy');
  const swap = find('.ch-swap');
  const edited = new Set();
  let target = 'fg';

  function hex(input) {
    const value = input.value.trim().toUpperCase();
    return /^#?[0-9A-F]{6}$/.test(value) ? '#' + value.slice(-6) : '';
  }

  function update() {
    const fg = hex(inputs.fg);
    const bg = hex(inputs.bg);
    const ratio = fg && bg ? contrast(fg, bg) : null;
    copy.disabled = swap.disabled = ratio === null;
    find('#ch-error').hidden = ratio !== null;
    for (const [id, input] of Object.entries(inputs)) {
      const button = find(`[data-target="${id}"]`);
      button.setAttribute('aria-pressed', id === target);
      button.querySelector('span').style.background = hex(input);
      input.setAttribute('aria-invalid', !hex(input));
    }
    chips.setAttribute('aria-label', fields[target] + 'の選択');
    const selected = hex(inputs[target]);
    for (const chip of chips.querySelectorAll('input')) chip.checked = chip.value === selected;
    if (ratio !== null) {
      preview.style.color = fg;
      preview.style.backgroundColor = bg;
    }
    find('.ch-ratio').textContent = ratio === null ? '—' : formatRatio(ratio) + ' : 1';
    for (const result of checker.querySelectorAll('[data-min]')) {
      const pass = ratio >= Number(result.dataset.min);
      result.dataset.pass = pass;
      result.innerHTML = ratio === null ? '—' : pass ? icon('check') + '適合' : icon('close') + '不足';
    }
  }

  function loadPalette() {
    const names = { neutral: '無彩色', brand: 'ブランド', success: '成功', warning: '注意', danger: 'エラー' };
    chips.innerHTML = Object.entries(palette()).map(([key, colors]) =>
      `<div class="ch-shades ch-${key}">${colors.map(color => {
        const value = color.toUpperCase();
        const ink = contrast(value, '#000000') >= 4.5 ? '#000' : '#FFF';
        return `<label style="background:${value};color:${ink}" title="${names[key]} ${value}">
          <input type="radio" name="ch-color" aria-label="${names[key]} ${value}" value="${value}">${icon('check')}
        </label>`;
      }).join('')}</div>`
    ).join('');
    const style = getComputedStyle(checker);
    if (!edited.has('fg')) inputs.fg.value = style.getPropertyValue('--accent').trim().toUpperCase();
    if (!edited.has('bg')) inputs.bg.value = style.getPropertyValue('--surface').trim().toUpperCase();
    update();
  }

  for (const [id, input] of Object.entries(inputs)) {
    // Tab でほかの入力欄を通過しても、パレットの適用先を変えない。
    input.onclick = find(`[data-target="${id}"]`).onclick = () => {
      target = id;
      update();
    };
    input.oninput = () => {
      target = id;
      edited.add(id);
      update();
    };
    input.onblur = () => { if (hex(input)) input.value = hex(input); };
  }
  chips.onchange = event => {
    inputs[target].value = event.target.value;
    edited.add(target);
    update();
  };
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-fg][data-bg]');
    if (!link) return;
    target = 'fg';
    for (const id of Object.keys(inputs)) {
      inputs[id].value = link.dataset[id];
      edited.add(id);
    }
    update();
  });
  swap.onclick = () => {
    [inputs.fg.value, inputs.bg.value] = [inputs.bg.value, inputs.fg.value];
    edited.add('fg');
    edited.add('bg');
    update();
  };
  find('.ch-reset').onclick = () => {
    edited.clear();
    target = 'fg';
    loadPalette();
  };
  copy.onclick = () => window.boardCopy(`color: ${hex(inputs.fg)};\nbackground-color: ${hex(inputs.bg)};`, '配色のCSS');
  document.addEventListener('scenechange', loadPalette);
  loadPalette();
})();
