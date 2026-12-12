(() => {
  const { contrast, formatRatio, palette } = window.chroma;
  const { groupLabels } = window.boardTheme;
  const icon = window.boardIcon;
  const host = document.getElementById('components');
  const get = id => document.getElementById('mix-' + id);
  const group = (id, i, content) => `<section class="group" id="${id}"><h3>${groupLabels[i]}</h3>${content}</section>`;
  const modes = ['HEX', 'RGB', 'HSL'];
  const families = { brand: 'Brand', success: 'Success', warning: 'Warning', danger: 'Danger' };
  const surfaces = ['#08090B', '#F6F7F9'];
  const rgb = hex => hex.slice(1).match(/../g).map(n => parseInt(n, 16));
  const hex = values => '#' + values.map(n => n.toString(16).padStart(2, '0')).join('').toUpperCase();
  const ink = color => contrast(color, '#000000') > contrast(color, '#FFFFFF') ? '#000000' : '#FFFFFF';
  let family = 'brand', mode = 'HEX';
  let color = palette().brand[1];
  let hue, sat, val;

  document.getElementById('controls').innerHTML =
    group('actions', 0, `
      <div class="mix-tools">
        <button id="mix-chip" aria-label="選んだ色をコピー">
          <span id="mix-code"></span>${icon('copy')}
        </button>
        <div class="mix-commands">
          <div class="mix-tabs" id="mix-format" role="group" aria-label="コピーする色の形式">
            ${modes.map(m => `<button data-format="${m}">${m}</button>`).join('')}
          </div>
          <div class="mix-buttons">
            <button id="mix-save" class="btn" aria-haspopup="dialog">${icon('plus')}色を保存</button>
            <button id="mix-reset" class="btn secondary">${icon('refresh')}初期色に戻す</button>
          </div>
        </div>
      </div>`) +
    group('inputs', 1, `
      <div class="mix-picker">
        <div>
          <div id="mix-map" aria-hidden="true"><span></span></div>
          <input id="mix-hue" type="range" min="0" max="359" step="1" aria-label="色相">
        </div>
        <div class="mix-fields">
          <label class="mix-input"><span>HEX</span><input id="mix-hex" maxlength="7" spellcheck="false" aria-describedby="mix-error"></label>
          <div class="mix-numbers">
            ${['R', 'G', 'B'].map(label => `<label class="mix-input"><span>${label}</span>
              <input id="mix-${label}" type="number" min="0" max="255" required aria-describedby="mix-error"></label>`).join('')}
          </div>
          <p id="mix-error" role="alert"></p>
          ${[['sat','彩度'],['val','明度']].map(([key,label]) => `
            <label class="mix-level">${label}<input type="range" min="0" max="100" id="mix-${key}"><output for="mix-${key}"></output></label>`).join('')}
        </div>
      </div>`) +
    group('navigation', 2, `
      <div class="mix-tabs" id="mix-families" role="group" aria-label="色の系統">
        ${Object.entries(families).map(([key,label]) => `<button data-family="${key}"><i style="background:var(--${key}-200)"></i>${label}</button>`).join('')}
      </div>
      <div id="mix-steps" role="group" aria-label="階調を選択">
        ${[100,200,300,400,500].map((value,i) => `<button data-step="${i}">${value}${icon('check')}</button>`).join('')}
      </div>`) +
    group('feedback', 3, `
      <div class="mix-verdict" aria-live="polite">
        ${surfaces.map((bg,i) => `<a href="#example" data-bg="${bg}">
          <span aria-hidden="true">Aa</span>
          <div>${i === 0 ? 'ダーク' : 'ライト'}背景 <code></code><strong></strong></div>${icon('arrow-down')}
        </a>`).join('')}
      </div>`);

  document.getElementById('records').innerHTML = group('data', 4, `
    <div class="mix-store">
      <div id="mix-saved"></div>
      <div class="mix-export">
        <span role="status" id="mix-message"></span>
        <button id="mix-css" class="btn secondary">${icon('copy')}保存色のCSSをコピー</button>
      </div>
    </div>
    <dialog id="mix-dialog" aria-labelledby="mix-title">
      <form id="mix-form">
        <h4 id="mix-title"></h4>
        <div id="mix-sample"></div>
        <label>色の名前<input class="field" id="mix-name" maxlength="24" required pattern=".*\\S.*"></label>
        <div class="mix-buttons">
          <button type="button" class="btn secondary" id="mix-cancel">キャンセル</button>
          <button class="btn" id="mix-confirm"></button>
        </div>
      </form>
    </dialog>`);

  const inputs = ['hex','R','G','B'].map(get);
  const map = get('map');
  const steps = [...get('steps').children];
  const verdicts = host.querySelectorAll('.mix-verdict a');
  function readHSV() {
    const [r,g,b] = rgb(color).map(n => n / 255);
    val = Math.max(r,g,b);
    const d = val - Math.min(r,g,b);
    sat = val ? d / val : 0;
    if (d) {
      const offset = val === r ? (g-b)/d : val === g ? 2 + (b-r)/d : 4 + (r-g)/d;
      hue = (360 + offset * 60) % 360;
    }
  }
  function applyHSV() {
    color = hex([5,3,1].map(n => {
      const k = (n + hue / 60) % 6;
      return Math.round(255 * val * (1 - sat * Math.max(0, Math.min(1, k, 4 - k))));
    }));
    draw();
  }
  function formatted() {
    if (mode === 'HEX') return color;
    if (mode === 'RGB') return 'rgb(' + rgb(color).join(' ') + ')';
    const l = val * (1 - sat / 2);
    const s = l === 0 || l === 1 ? 0 : (val - l) / Math.min(l, 1 - l);
    const round = n => +n.toFixed(2);
    return `hsl(${round(hue)} ${round(s*100)}% ${round(l*100)}%)`;
  }
  function draw(keep) {
    host.style.setProperty('--mix', color);
    host.style.setProperty('--mix-ink', ink(color));
    host.style.setProperty('--hue', hue);
    get('code').textContent = formatted();
    get('chip').setAttribute('aria-label', formatted() + ' をコピー');
    get('error').textContent = '';
    get('save').disabled = get('chip').disabled = false;
    const values = [color,...rgb(color)];
    inputs.forEach((input, i) => {
      input.removeAttribute('aria-invalid');
      if (input !== keep) input.value = values[i];
    });
    get('hue').value = Math.round(hue) % 360;
    map.firstElementChild.style.left = sat * 100 + '%';
    map.firstElementChild.style.top = (1-val) * 100 + '%';
    for (const [id, value] of [['sat',sat],['val',val]]) {
      get(id).value = Math.round(value * 100);
      get(id).nextElementSibling.value = get(id).value + '%';
    }
    for (const button of get('format').children) button.setAttribute('aria-pressed', button.dataset.format === mode);
    const ramp = palette()[family];
    for (const button of get('families').children) button.setAttribute('aria-pressed', button.dataset.family === family);
    steps.forEach((button,i) => {
      button.style.backgroundColor = ramp[i];
      button.style.color = ink(ramp[i]);
      button.setAttribute('aria-label', families[family] + ' ' + (i+1)*100 + ' ' + ramp[i]);
      button.setAttribute('aria-pressed', ramp[i] === color);
    });
    verdicts.forEach(link => {
      const ratio = contrast(color,link.dataset.bg);
      link.dataset.fg = color;
      link.querySelector('code').textContent = formatRatio(ratio) + ':1';
      link.querySelector('strong').textContent = ratio >= 4.5 ? '本文に使用可' : ratio >= 3 ? '大きな文字のみ' : 'コントラスト不足';
    });
  }
  function select(value) {
    color = value;
    readHSV();
    draw();
  }

  inputs.forEach((input, i) => {
    input.oninput = () => {
      const value = input.value.toUpperCase();
      const valid = i ? input.validity.valid : /^#?[0-9A-F]{6}$/.test(value);
      if (!valid) {
        input.setAttribute('aria-invalid','true');
        get('save').disabled = get('chip').disabled = true;
        get('error').textContent = i ? '0〜255の整数を入力してください。' : '6桁のカラーコードを入力してください。';
        return;
      }
      if (i) {
        const channels = rgb(color);
        channels[i-1] = Number(value);
        color = hex(channels);
      } else color = '#' + value.slice(-6);
      readHSV();
      draw(input);
    };
    input.onblur = () => {
      if (!input.hasAttribute('aria-invalid')) input.value = [color,...rgb(color)][i];
    };
    input.onkeydown = e => { if (e.key === 'Escape') draw(); };
  });
  function point(e) {
    const rect = map.getBoundingClientRect();
    const clamp = n => Math.max(0, Math.min(1,n));
    sat = clamp((e.clientX-rect.left)/rect.width);
    val = 1 - clamp((e.clientY-rect.top)/rect.height);
    applyHSV();
  }
  map.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return;
    map.setPointerCapture(e.pointerId);
    point(e);
  };
  map.onpointermove = e => { if (map.hasPointerCapture(e.pointerId)) point(e); };
  get('hue').oninput = e => { hue = +e.target.value; applyHSV(); };
  get('sat').oninput = e => { sat = e.target.value / 100; applyHSV(); };
  get('val').oninput = e => { val = e.target.value / 100; applyHSV(); };
  get('reset').onclick = () => { family = 'brand'; select(palette().brand[1]); };
  get('chip').onclick = () => window.boardCopy(formatted(), mode);
  for (const button of get('format').children) button.onclick = () => { mode = button.dataset.format; draw(); };
  for (const button of get('families').children) button.onclick = () => {
    family = button.dataset.family;
    select(palette()[family][1]);
  };
  steps.forEach((button,i) => { button.onclick = () => select(palette()[family][i]); });

  const saved = [
    { name: '情報', color: '#19D3D3' }, { name: '完了', color: '#50D67B' },
    { name: '注意', color: '#FFBB4E' }, { name: 'エラー', color: '#FF8276' },
  ];
  const dialog = get('dialog');
  let removing;
  function confirm(index) {
    removing = index;
    const item = saved[index];
    const value = item?.color ?? color;
    get('sample').style.backgroundColor = value;
    get('sample').style.color = ink(value);
    get('sample').textContent = item ? item.name + '  ' + value : value;
    get('name').disabled = !!item;
    get('name').parentElement.hidden = !!item;
    get('name').value = '';
    get('title').textContent = item ? '保存色を削除しますか？' : '色を保存';
    get('confirm').classList.toggle('danger', !!item);
    get('confirm').textContent = item ? '削除' : '保存';
    dialog.showModal();
  }
  function showSaved() {
    const list = get('saved');
    list.replaceChildren();
    saved.forEach((item,i) => {
      const tile = document.createElement('div');
      tile.style.backgroundColor = item.color;
      tile.style.color = ink(item.color);
      tile.innerHTML = `<button><b></b><small>${item.color}</small></button><button>${icon('trash')}</button>`;
      const [load, remove] = tile.children;
      load.querySelector('b').textContent = item.name;
      load.setAttribute('aria-label', item.name + ' ' + item.color + ' を読み込む');
      load.onclick = () => {
        select(item.color);
        get('chip').focus();
        document.querySelector('#actions').scrollIntoView();
      };
      remove.setAttribute('aria-label', item.name + ' を削除');
      remove.onclick = () => confirm(i);
      list.append(tile);
    });
    get('css').disabled = !saved.length;
    get('message').textContent = saved.length ? 'このページの保存色　' + saved.length + ' 色' : '保存色はありません';
  }
  get('save').onclick = () => confirm();
  get('cancel').onclick = () => dialog.close();
  get('form').onsubmit = e => {
    e.preventDefault();
    dialog.close();
    if (removing !== undefined) {
      saved.splice(removing,1);
      showSaved();
      const children = get('saved').children;
      (children[Math.min(removing,children.length-1)]?.firstElementChild ?? get('save')).focus();
    } else {
      const name = get('name').value.trim();
      saved.push({ name, color });
      showSaved();
      get('message').textContent = name + ' を保存しました　' + saved.length + ' 色';
      get('saved').lastElementChild.firstElementChild.focus();
    }
  };
  get('css').onclick = () => {
    const css = saved.map(({color},i) => '  --color-' + (i+1) + ': ' + color + ';').join('\n');
    window.boardCopy(':root {\n' + css + '\n}', '保存色のCSS');
  };
  select(color);
  showSaved();
})();
