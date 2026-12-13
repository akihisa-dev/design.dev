(() => {
  const t = window.boardTheme;
  const icon = window.boardIcon;
  const root = document.body;
  const sound = root.dataset.theme === 'sound';
  const find = selector => document.querySelector(selector);
  const styles = getComputedStyle(document.documentElement);
  const value = name => styles.getPropertyValue('--' + name).trim();
  const colors = (t.colors ?? []).map(([name, use]) => ({ name, use, hex: value(name.toLowerCase()) }));
  const roles = [
    ['ink', '本文'], ['muted', '補足'], ['on-primary', '主要ボタン', 'primary'],
    ['ink', '選択面', 'soft'], ['accent', '強調'], ['success', '完了'],
    ['warning', '注意'], ['danger', 'エラー'],
  ];
  // Relative luminance of the actual sRGB colors used by each text/background pair.
  function luminance(hex) {
    const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
      const c = parseInt(pair, 16) / 255;
      return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
    });
    return .2126 * r + .7152 * g + .0722 * b;
  }
  function contrast(fg, bg) {
    const a = luminance(fg), b = luminance(bg);
    return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  }
  window.boardContrast = contrast;
  function pair([token, label, background = 'surface']) {
    const fg = value(token), bg = value(background);
    const ratio = contrast(fg, bg);
    return `<div class="pair">
      <span aria-hidden="true" style="color:${fg};background:${bg}">Aa</span>
      <b>${label}</b><div>
        <button data-color="${fg}" aria-label="${label}の文字色 ${fg} をコピー">${fg}</button> /
        <button data-color="${bg}" aria-label="${label}の背景色 ${bg} をコピー">${bg}</button>
      </div><code>${t.ratioMarkup ? t.ratioMarkup({ fg, bg, ratio, label }) : ratio.toFixed(2) + ':1'}</code>
    </div>`;
  }
  const sections = [
    ['palette', '配色', 'Color palette'], ['type', '書体', 'Typography'],
    ['layout', '寸法', 'Layout'], ['logo', 'ロゴ', 'Logo'], ['icons', 'アイコン', 'Icons'],
    ['components', 'コンポーネント', 'Components'], ['example', '画面例', 'Example'],
    ['usage', '使用ルール', 'Guidelines'],
  ];
  const groups = [
    ['actions', 'ボタン'], ['inputs', '入力と選択'], ['navigation', 'ナビゲーション'],
    ['feedback', '通知とダイアログ'], ['data', 'データ表示'],
  ];

  function section(id, body, action = '') {
    const i = sections.findIndex(row => row[0] === id);
    return `<section class="spec" id="${id}" aria-labelledby="${id}-title">
      <div class="section-title"><h2 id="${id}-title" lang="en"><span>0${i + 1}</span>${sections[i][2]}</h2>${action}</div>
      ${body}
    </section>`;
  }

  const modes = `<div class="scene-switch" role="group" aria-label="${t.sceneLabel}">
    ${Object.entries(t.scenes).map(([key, name]) => `<button data-mode="${key}">${name}</button>`).join('')}
  </div>`;
  const nav = sections.map(([id, name]) => `<a href="#${id}">${name}</a>`).join('');
  const swatches = t.paletteMarkup ? `<div class="scales">${t.paletteMarkup()}</div>` : `<div class="swatches" style="--swatches:${colors.length}">
    ${colors.map(c => `<button class="swatch" data-color="${c.hex}" aria-label="${c.name} ${c.hex} をコピー">
      <span style="background:${c.hex}"></span><b>${c.name}</b><code>${c.hex}</code><small>${c.use}</small>
    </button>`).join('')}
  </div>`;
  const palette = swatches + `<div class="contrast">
    <h3>コントラスト比</h3>
    <span class="sample-label">文字色 / 背景色</span>
  </div>
  <div class="pairs">${roles.map(pair).join('')}</div>`;
  const type = t.typeMarkup ?? `<div class="type-grid">
    <div class="faces">
      <div><span>Aa</span><b>${t.display}</b><small>英字見出し</small></div>
      <div><span>あ</span><b>ヒラギノ角ゴ</b><small>本文・操作</small></div>
    </div>
    <div class="type-scale">
      <div><span>${t.name}</span><code>48 / 52</code></div>
      <div><span>${t.sample}</span><code>20 / 30</code></div>
      <div><span>${t.example}の設定</span><code>16 / 24</code></div>
      <div><span>最終更新 14:32</span><code>12 / 18</code></div>
      <small>文字サイズ / 行の高さ（px）</small>
    </div>
  </div>`;
  const layout = `<div class="sizing">
    <div><h3 class="sample-label">余白（px）</h3><div class="ruler">
      ${[4, 8, 12, 16, 24, 32, 48, 64].map(n => `<code><i style="height:${n}px"></i>${n}</code>`).join('')}
    </div></div>
    <div><h3 class="sample-label">角丸（px）</h3><div class="corners">
      ${[[value('field-radius'), '入力欄'], [value('radius'), 'カード'], [value('button-radius'), 'ボタン']].map(([n, label]) =>
        `<div><i style="border-radius:${n}"></i>${label} <code>${n.slice(0,-2)}</code></div>`).join('')}
    </div></div>
    <dl class="metrics">
      <div><dt>標準ボタンの高さ</dt><dd>44 px</dd></div>
      <div><dt>本文の最大幅</dt><dd>1,200 px</dd></div>
      <div><dt>ボタンの色変化</dt><dd>${value('transition').replace('ms', ' ms')}</dd></div>
    </dl>
  </div>`;
  const icons = `<div class="symbols">${window.boardIcons.map(name =>
    `<button data-icon="${name}" aria-label="${name} のSVGをコピー" title="${name}">${icon(name)}<small>${name}</small></button>`).join('')}</div>`;
  const components = `<nav class="component-links" aria-label="コンポーネントの種類">
    ${groups.map(([id,name], i) => `<a href="#${id}">${t.groupLabels?.[i] ?? name}${icon('arrow-down')}</a>`).join('')}
  </nav><div id="controls"></div><div id="records"></div>`;
  const example = t.exampleMarkup ?? `<div class="example-panel"><h3>${t.example}</h3>${modes}</div>
  <div class="example-screen">
    <canvas class="example-image" width="960" height="520" aria-hidden="true"></canvas>
    <article class="example-card" aria-label="${t.example}カード">
      <div class="summary" role="status"><i aria-hidden="true"></i><div><small></small><h4></h4></div></div>
      <div class="example-actions">
        <button class="btn" id="detail" aria-expanded="false" aria-controls="example-info">詳細を見る${icon('chevron-down')}</button>
        <button class="btn" id="ack"></button>
      </div>
      <dl id="example-info" hidden></dl>
    </article>
  </div><p class="example-note">${sound ? '波形はページを開いている間だけ保存されます。この画面例では音は再生されません。' : '履歴は架空のデータです。確認済みにしても履歴は残ります。'}</p>`;
  const usage = `<dl class="guidance">${t.rules.map(([term, text]) =>
    `<div><dt>${term}</dt><dd>${text}</dd></div>`).join('')}</dl>
    <div class="resources">
      <a class="btn secondary" href="mark.svg" download="${t.name}-mark.svg">${icon('download')}シンボル SVG</a>
      <a class="btn secondary" href="${sound ? 'study' : 'board'}.css" download="${t.name}.css">${icon('download')}テーマ CSS</a>
      <a class="btn secondary" href="../../board/base.css" download>${icon('download')}基本部品 CSS</a>
      <a class="btn secondary" href="components.css" download="${t.name}-components.css">${icon('download')}専用部品 CSS</a>
    </div>`;

  find('#modes').innerHTML = modes;
  find('#board').innerHTML = `
    <div class="index-bar"><nav class="wrap index-nav" aria-label="ボードの目次">
      <a href="#overview" aria-label="先頭へ戻る"><img src="mark.svg" width="26" height="26" alt=""></a>${nav}
    </nav></div>
    <div class="wrap sheet">
      ${section('palette', palette, `<button id="copy-all">${icon('copy')}CSSをコピー</button>`)}
      ${section('type', type)}
      ${section('layout', layout)}
      ${section('logo', `<div class="logo-samples">
      <div><img src="mark.svg" alt="${t.name}のシンボル"></div>
      <div><img src="mark.svg" alt="">${t.name}</div>
    </div>
    <a class="logo-file" href="mark.svg" download="${t.name}-mark.svg">シンボルを保存（SVG）</a>`)}
      ${section('icons', icons, '<small>24 px ・ 選択で SVG をコピー</small>')}
      ${section('components', components)}
      ${section('example', example)}
      ${section('usage', usage)}
      <footer class="board-foot">
        <strong><img src="mark.svg" width="28" height="28" alt="">${t.name}</strong>
        <a href="#overview">先頭へ戻る ${icon('arrow-up')}</a>
      </footer>
    </div>
    <div class="copy-notice" role="status"></div>
    <dialog id="manual"><form method="dialog">
      <label>選択した内容をコピーしてください<textarea class="field" readonly rows="6"></textarea></label>
      <button class="btn">閉じる</button>
    </form></dialog>`;

  // Both switch groups control the same preview without moving the reading position.
  const done = new Set();
  const card = find('.example-card');
  const ack = find('#ack');
  const details = find('#detail');
  const info = find('#example-info');
  // Reuse the rendered scene for the compact preview, including its active state.
  const thumbnail = find('.example-image');
  function preview() {
    const canvas = find(root.dataset.scene === 'signal' ? '.scene canvas:last-child' : '.scene canvas');
    const ctx = thumbnail.getContext('2d');
    if (!ctx || !canvas.width || !canvas.height) return;
    const ratio = thumbnail.width / thumbnail.height;
    const w = Math.min(canvas.width, canvas.height * ratio);
    const h = w / ratio;
    const x = Math.max(0, Math.min(canvas.width - w, canvas.width * .71 - w / 2));
    const y = Math.max(0, Math.min(canvas.height - h, canvas.height * .59 - h / 2));
    ctx.drawImage(canvas, x, y, w, h, 0, 0, thumbnail.width, thumbnail.height);
  }
  if (thumbnail) document.addEventListener('scenepaint', preview);
  function updateScene() {
    const mode = root.dataset.scene;
    const quiet = mode === 'quiet';
    const changed = done.has(mode);
    for (const button of document.querySelectorAll('[data-mode]')) {
      button.setAttribute('aria-pressed', mode === button.dataset.mode);
    }
    find('.scene').setAttribute('aria-label', t.imageLabel[mode]);
    // Custom examples share the switches and render on scenechange.
    if (!card) return;
    card.classList.toggle('is-acknowledged', changed);
    find('.summary small').textContent = sound ? (changed ? '保存済み' : '未保存')
      : quiet ? '平常' : changed ? '検知・確認済み' : '検知・未確認';
    find('.summary h4').textContent = sound ? t.imageLabel[mode] : quiet ? '登録済み端末でログイン' : t.sample;
    ack.hidden = quiet;
    ack.textContent = sound ? (changed ? '保存を取り消す' : '波形を保存') : (changed ? '未確認に戻す' : '確認済みにする');
    const items = sound
      ? [['音域', t.scenes[mode]], ['保存先', 'このページ内'], ['保存数', done.size + ' 件']]
      : [['時刻', '02:14 JST'], ['地域', '東京'], ['端末', quiet ? '登録済み' : '未登録']];
    info.innerHTML = items.map(([term, text]) => `<div><dt>${term}</dt><dd>${text}</dd></div>`).join('');
  }
  for (const button of document.querySelectorAll('[data-mode]')) {
    button.addEventListener('click', () => {
      root.dataset.scene = button.dataset.mode;
      updateScene();
      if (thumbnail && !sound) preview();
      document.dispatchEvent(new Event('scenechange'));
    });
  }
  details?.addEventListener('click', () => {
    info.hidden = !info.hidden;
    details.setAttribute('aria-expanded', !info.hidden);
    details.firstChild.textContent = info.hidden ? '詳細を見る' : '詳細を閉じる';
  });
  ack?.addEventListener('click', () => {
    const mode = root.dataset.scene;
    if (!done.delete(mode)) done.add(mode);
    updateScene();
    document.dispatchEvent(new Event('examplechange'));
  });
  updateScene();

  const notice = find('.copy-notice');
  const manual = find('#manual');
  const field = manual.querySelector('textarea');
  let timer, request = 0;
  async function copy(text, label) {
    const id = ++request;
    clearTimeout(timer);
    notice.textContent = '';
    try {
      await navigator.clipboard.writeText(text);
      if (id !== request) return;
      notice.textContent = label + 'をコピーしました';
      timer = setTimeout(() => { notice.textContent = ''; }, 2000);
    } catch {
      if (id !== request) return;
      field.value = text;
      manual.showModal();
      field.focus();
      field.select();
    }
  }
  window.boardCopy = copy;
  const names = [...colors.map(c => c.name.toLowerCase()), ...(t.extraTokens ?? []),
    'surface', 'soft', 'primary', 'line', 'focus', ...roles.map(([name]) => name)];
  find('#copy-all').onclick = () => {
    const css = [...new Set(names)].map(name => '  --' + name + ': ' + value(name) + ';').join('\n');
    copy(':root {\n' + css + '\n}', 'CSS');
  };
  const html = document.documentElement;
  const chroma = root.dataset.theme === 'chroma';
  const embedded = window.parent !== window;
  const initial = root.dataset.theme === 'nook' || chroma ? 'dark' : 'light';
  const modeButton = document.createElement('button');
  if (!embedded && !chroma) {
    modeButton.className = 'board-mode';
    modeButton.setAttribute('aria-label', 'ダークモード');
    modeButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/></svg>' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/></svg>';
    find('.index-nav').append(modeButton);
    modeButton.onclick = () => setMode(html.dataset.appearance === 'dark' ? 'light' : 'dark');
  }
  function setMode(mode) {
    if (chroma && root.dataset.scene !== mode) {
      find('#modes [data-mode="' + mode + '"]').click();
      return;
    }
    html.dataset.appearance = mode;
    modeButton.setAttribute('aria-pressed', mode === 'dark');
    modeButton.title = mode === 'dark' ? 'ライトに切り替え' : 'ダークに切り替え';
    find('.pairs').innerHTML = roles.map(pair).join('');
  }
  if (chroma) {
    document.addEventListener('scenechange', () => {
      find('.scales').innerHTML = t.paletteMarkup();
      setMode(root.dataset.scene);
      if (embedded) parent.postMessage({ boardTheme: root.dataset.scene }, '*');
    });
  }
  setMode(initial);
  if (embedded) {
    window.addEventListener('message', event => {
      const mode = event.data?.boardTheme;
      if (event.source === parent && (mode === 'light' || mode === 'dark')) setMode(mode);
    });
    parent.postMessage({ boardReady: true }, '*');
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-color]');
    if (button) copy(button.dataset.color, button.dataset.color);
  });
  for (const button of document.querySelectorAll('[data-icon]')) {
    button.onclick = () => copy(icon(button.dataset.icon, true), 'SVG');
  }

  const links = [...document.querySelectorAll('.index-nav a')];
  const anchors = links.map(link => document.getElementById(link.hash.slice(1)));
  let current, scheduled;
  function followScroll() {
    scheduled = false;
    const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const i = bottom ? anchors.length - 1 : anchors.findLastIndex(el => el.getBoundingClientRect().top <= 98);
    if (i === current) return;
    links[current]?.removeAttribute('aria-current');
    current = i;
    links[i]?.setAttribute('aria-current', 'location');
  }
  window.addEventListener('scroll', () => {
    if (!scheduled) requestAnimationFrame(followScroll);
    scheduled = true;
  }, { passive: true });
  window.addEventListener('resize', followScroll);
  followScroll();
  // Map the original single-board links to the common section names.
  const legacy = { '#umbra': 'overview', '#umbra-palette': 'palette', '#umbra-type': 'type', '#umbra-components': 'components' };
  if (legacy[location.hash]) document.getElementById(legacy[location.hash]).scrollIntoView();
})();
