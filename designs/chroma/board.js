(() => {
  const root = document.documentElement;
  const styles = getComputedStyle(root);
  const icon = window.boardIcon;
  const families = {
    neutral: ['Neutral', '背景・境界線・文字', 13],
    brand: ['Brand', '操作・情報', 5],
    success: ['Success', '完了・正常', 5],
    warning: ['Warning', '注意・要確認', 5],
    danger: ['Danger', 'エラー・削除', 5],
  };
  const scales = Object.entries(families).map(([key, [, , count]]) => [
    key, Array.from({ length: count }, (_, i) => key + '-' + (i + 1) * 100),
  ]);
  function palette() {
    return Object.fromEntries(scales.map(([key, names]) =>
      [key, names.map(name => styles.getPropertyValue('--' + name).trim())]
    ));
  }
  const contrast = (fg, bg) => window.boardContrast(fg, bg);
  // Don't round a result below 4.5 or 3 up to the threshold.
  const formatRatio = ratio => (Math.floor(ratio * 100) / 100).toFixed(2);
  window.chroma = { palette, contrast, formatRatio };

  function drawTiles() {
    const neutral = root.dataset.scheme === 'dark' ? [13, 11, 9, 7, 5] : [1, 5, 7, 10, 13];
    document.querySelector('.scene').innerHTML = '<div class="tiles">' +
      Array.from({ length: 5 }, (_, i) => Object.keys(families).map(key =>
        `<i style="--tile:var(--${key}-${key === 'neutral' ? neutral[i] : i + 1}00)"></i>`
      ).join('')).join('') + '</div>';
  }

  // Keep the samples in both schemes while the rest of the board changes.
  function comparison(scheme, label) {
    const states = [
      ['success', 'check', '完了', 64], ['accent', 'clock', '処理中', 16],
      ['warning', 'alert', '要確認', 12], ['danger', 'close', '失敗', 8],
    ];
    return `<figure class="report" data-scheme="${scheme}">
      <figcaption>画像の変換 <small>${label}</small></figcaption>
      <div class="segments" aria-hidden="true">${states.map(([role, , , count]) =>
        `<i style="flex:${count};background:var(--${role})"></i>`).join('')}</div>
      <dl>${states.map(([role, symbol, text, count]) =>
        `<div><dt style="color:var(--${role})">${icon(symbol)}${text}</dt><dd>${count} 件</dd></div>`).join('')}</dl>
    </figure>`;
  }

  function paletteMarkup() {
    const ramps = Object.entries(palette()).map(([key, colors]) => {
      const [name, use] = families[key];
      return `<div class="ramp ${key}">
        <h3><span lang="en">${name}</span><small>${use}</small></h3>
        <div>${colors.map((color, index) => {
          const ink = contrast(color, '#08090B') >= 4.5 ? '#08090B' : '#FFFFFF';
          const step = (index + 1) * 100;
          return `<button data-color="${color}" style="background:${color};color:${ink}"
            aria-label="${name} ${step} ${color} をコピー"><b>${step}</b><code>${color}</code></button>`;
        }).join('')}</div>
      </div>`;
    }).join('');
    return ramps + `<div class="comparison">${comparison('dark', 'ダーク')}${comparison('light', 'ライト')}</div>`;
  }

  const typeSizes = [
    ['Display', 48, 56, '-.04', 700], ['Title', 36, 44, '-.03', 700],
    ['Heading', 24, 32, '-.02', 600], ['Section', 20, 30, '-.01', 600],
    ['Body', 16, 24, '0', 400], ['Label', 14, 20, '.01', 500],
    ['Caption', 12, 18, '.02', 400],
  ];
  const typeMarkup = `<div class="type-grid">
    <div>
      <div class="faces">
        <div><span>Aa</span><b>Manrope</b><small>欧文</small></div>
        <div><span>あ</span><b>ヒラギノ角ゴ</b><small>日本語</small></div>
        <div><span>08</span><b>JetBrains Mono</b><small>数値・コード</small></div>
      </div>
      <div class="weights" lang="en">${['Regular', 'Medium', 'Semibold', 'Bold'].map((name, i) =>
        `<span style="font-weight:${i + 4}00">${name}<code>${i + 4}00</code></span>`).join('')}</div>
    </div>
    <div class="specimen">
      <div class="sample-label"><span>用途</span><span>サイズ / 行高 (px)</span><span>字間 (em)</span></div>
      ${typeSizes.map(([label, size, line, space, weight]) =>
        `<div><span lang="en" style="font:${weight} ${size}px/${line}px var(--display);letter-spacing:${space}em">${label}</span>
          <code>${size} / ${line}</code><code>${Number(space)}</code></div>`).join('')}
    </div>
  </div>`;

  window.boardTheme = {
    name: 'Chroma',
    scenes: { dark: 'ダーク', light: 'ライト' },
    sceneLabel: '配色モード',
    imageLabel: {
      dark: '暗い背景に並ぶグレー、青緑、緑、オレンジ、赤の色見本',
      light: '明るい背景に並ぶグレー、青緑、緑、オレンジ、赤の色見本',
    },
    paletteMarkup, typeMarkup,
    ratioMarkup: ({ fg, bg, ratio, label }) =>
      `<a href="#example" data-fg="${fg}" data-bg="${bg}" aria-label="${label}の配色を試す、コントラスト比 ${formatRatio(ratio)} 対 1">${formatRatio(ratio)}:1${icon('arrow-down')}</a>`,
    extraTokens: [...scales.flatMap(([, names]) => names), 'border', 'primary-hover', 'primary-pressed', 'destructive'],
    example: '配色チェック',
    exampleMarkup: '<div id="checker"></div>',
    groupLabels: ['カラー操作', 'カラーピッカー', '階調', '配色の判定', '保存色'],
    rules: [
      ['色の割り当て', '背景は Neutral 100、本文は 1300。モードを切り替えても同じ番号を使う。'],
      ['主要な操作', '保存や確定は青緑、取り消せない削除は赤。削除前に対象を示して確認を求める。'],
      ['状態の表示', '完了、注意、エラーにはそれぞれ異なるアイコンと状態名を添える。'],
      ['文字と背景', 'コントラスト比は本文で 4.5 以上、24 px 以上の文字または 19 px 以上の太字で 3 以上を確保する。'],
      ['キーボード操作', 'フォーカスは 3 px の枠で表示し、要素との間に 3 px の余白を取る。'],
    ],
  };

  const toggle = document.querySelector('#mode-toggle').content.querySelector('button');
  function syncScheme() {
    root.dataset.scheme = document.body.dataset.scene;
    const dark = root.dataset.scheme === 'dark';
    toggle.title = dark ? 'ライトに切り替え' : 'ダークに切り替え';
    toggle.setAttribute('aria-label', toggle.title);
    drawTiles();
  }
  syncScheme();
  document.addEventListener('scenechange', syncScheme);
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('.index-nav').append(toggle);
    toggle.onclick = () => document.querySelector('#modes [aria-pressed="false"]').click();
    for (const [mode, symbol] of [['dark', '.moon'], ['light', '.sun']]) {
      document.querySelector(`#modes [data-mode="${mode}"]`).prepend(toggle.querySelector(symbol).cloneNode(true));
    }
  });
})();
