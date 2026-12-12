(() => {
  const { scenes, imageLabel } = window.boardTheme;
  const names = Object.keys(scenes);
  const titles = {
    orbit: ['Orbital', 'geometry.'],
    layers: ['Surface', 'layers.'],
    contour: ['Contour', 'lines.'],
    wave: ['Wave', 'profile.'],
    symmetry: ['Radial', 'symmetry.'],
    network: ['Node', 'network.'],
  };
  const code = key => '0' + (names.indexOf(key) + 1) + ' / ' + key.toUpperCase();
  const find = selector => document.querySelector(selector);
  const hero = find('.scene canvas');
  const poster = find('#poster');
  const fields = [...document.querySelectorAll('.titles input')];
  const formats = [...document.querySelectorAll('[data-height]')];
  const grid = find('#grid');
  const signature = find('#signature');
  const message = find('#export-message');
  const font = '"Helvetica Neue", Arial, "Hiragino Sans", sans-serif';
  const mono = 'Menlo, Consolas, monospace';
  const mark = new Path2D('M0 35 17 5h6L6 35Zm10 0L25 8.5l3 5.3L16 35Zm10 0 10-17.6L40 35h-6l-4-7-4 7Z');
  let current = document.body.dataset.scene;

  function background(c, w, h, key, lines, columns, lowerTitle = false) {
    const light = key === 'layers';
    const off = key === 'wave';
    const stops = lowerTitle ? [
      [0,'#050609'], [.3,'#101117'], [.55,'#252935'], [.63,'#373C49'],
      [.73,'#C4CAD7'], [.88,'#DFE3EC'], [1,'#ECEFF6'],
    ] : light ? [[0,'#F6F7FA'], [.55,'#E5E7F0'], [1,'#BBC0CF']] : [
      [0,'#050609'], [.3,off ? '#020204' : '#101117'],
      [.57,off ? '#06070B' : '#252935'], [.75,off ? '#202431' : '#444956'],
      [.89,'#B7BDCA'], [1,'#E1E5EE'],
    ];
    const gradient = c.createLinearGradient(0, 0, 0, h);
    for (const [k, ink] of stops) gradient.addColorStop(k, ink);
    c.fillStyle = gradient;
    c.fillRect(0, 0, w, h);
    if (!lines) return;
    const u = w / columns;
    c.lineWidth = Math.max(.65, u * .007);
    c.strokeStyle = light ? '#11172718' : '#D9E1FF1C';
    c.beginPath();
    for (let x = u; x < w; x += u) { c.moveTo(x, 0); c.lineTo(x, h); }
    for (let y = u; y < h; y += u) { c.moveTo(0, y); c.lineTo(w, y); }
    c.stroke();
    for (const [col, row] of [[columns-4, 0], [columns-3, 1], [0, 5], [1, 6], [columns-1, 10]]) {
      c.save();
      c.translate(col * u, row * u);
      c.beginPath();
      for (let i = 1; i < 24; i++) {
        const v = i * u / 12;
        c.moveTo(Math.max(0, v-u), Math.min(u, v));
        c.lineTo(Math.min(u, v), Math.max(0, v-u));
      }
      c.stroke();
      c.restore();
    }
  }

  function draw(c, key, x, y, size) {
    c.save();
    c.translate(x - size / 2, y - size / 2);
    c.scale(size / 1000, size / 1000);
    window.axisArt[key](c);
    c.restore();
  }

  function drawHero() {
    const w = hero.clientWidth, h = hero.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, devicePixelRatio || 1, 3840 / w);
    hero.width = Math.round(w * dpr);
    hero.height = Math.round(h * dpr);
    const c = hero.getContext('2d');
    c.scale(hero.width / w, hero.height / h);
    const narrow = w <= 680;
    const key = current;
    background(c, w, h, key, true, narrow ? 9 : Math.max(12, Math.round(w / 80)));
    const large = key === 'orbit';
    const wide = key === 'contour' || key === 'wave';
    const x = narrow ? w * (large ? .70 : .54) : w * .5 + Math.min(w, 1450) * .224;
    const y = h * (narrow ? .61 : large ? .69 : .51);
    const size = narrow ? Math.min(w * 1.14, h * (wide || large ? .59 : .52)) : Math.min(h * 1.06, w * .56);
    if (!wide && !(narrow && large)) return draw(c, key, x, y, size * (large ? 1.31 : 1));

    // Fade only the illustration behind the title, keeping the grid continuous.
    const art = document.createElement('canvas');
    art.width = hero.width;
    art.height = hero.height;
    const a = art.getContext('2d');
    a.setTransform(c.getTransform());
    draw(a, key, x, y, size * (large ? 1.31 : 1));
    const wash = narrow ? a.createLinearGradient(0, h * .27, 0, h * .52) : a.createLinearGradient(x - size, 0, x - size * .2, 0);
    wash.addColorStop(0, 'transparent');
    wash.addColorStop(1, 'black');
    a.globalCompositeOperation = 'destination-in';
    a.fillStyle = wash;
    a.fillRect(0, 0, w, h);
    c.drawImage(art, 0, 0, w, h);
  }

  function lettering(c, key, lines, h, logo) {
    const light = key === 'layers';
    const bottom = key === 'network';
    const square = h === 1440;
    const ink = '#07080B';
    const white = '#F4F5F9';
    c.fillStyle = light ? ink : white;
    c.font = '21px ' + mono;
    c.letterSpacing = '1.5px';
    c.fillText('AXIS', 76, 78);
    c.textAlign = 'right';
    c.fillText(code(key), 1364, 78);
    c.textAlign = 'left';
    c.letterSpacing = '0px';

    const maxSize = square ? 93 : 120;
    const maxWidth = key === 'orbit' ? (square ? 550 : 675) : (square ? 820 : 1220);
    c.font = '500 ' + maxSize + 'px ' + font;
    const width = Math.max(...lines.map(line => c.measureText(line).width));
    const size = maxSize * Math.min(1, maxWidth / Math.max(1, width));
    c.font = '500 ' + size + 'px ' + font;
    c.letterSpacing = -size * .048 + 'px';
    const baseline = bottom ? h - 193 - size * 1.06 : (square ? 110 : 200) + size;
    lines.forEach((line, i) => {
      const y = baseline + size * 1.06 * i;
      const reverse = key === 'contour' && i === 1 && line;
      if (reverse) {
        c.fillStyle = white;
        c.fillRect(74, y - size * .88, c.measureText(line).width + size * .46, size * 1.04);
      }
      if (bottom) c.fillStyle = i ? '#424855' : ink;
      else if (light) c.fillStyle = i ? ink : '#585F6D';
      else c.fillStyle = reverse ? ink : i ? white : '#B9BECD';
      c.fillText(line, reverse ? 74 + size * .2 : 72, y);
    });
    if (!logo) return;
    c.fillStyle = ink;
    c.save();
    c.translate(76, h - 141);
    c.scale(1.56, 1.56);
    c.fill(mark);
    c.restore();
    c.font = '500 55px ' + font;
    c.letterSpacing = '-3px';
    c.fillText('Axis', 152, h - 89);
    for (let i = 0; i < names.length; i++) {
      c.fillRect(1194 + 30 * i, h - 94, 18, i === names.indexOf(key) ? -32 : -6);
    }
  }

  const layouts = {
    orbit:    [1040, .615, 1810, 1540],
    layers:   [790,  .552, 1310, 1000],
    contour:  [804,  .595, 1560, 1180],
    wave:     [720,  .555, 1520, 1190],
    symmetry: [720,  .555, 1290, 1010],
    network:  [720,  .38,  1320, 1000],
  };
  function initial(key) {
    const [x, y] = layouts[key];
    return { x: x / 1440, y, angle: 0, zoom: 100, flip: false };
  }
  const placements = new Map();
  const placement = () => placements.get(current) ?? initial(current);

  function paint(target, key, lines, showGrid, logo, pose = initial(key)) {
    const c = target.getContext('2d');
    const w = 1440, h = w * target.height / target.width;
    const square = h === w;
    c.save();
    c.scale(target.width / w, target.width / w);
    background(c, w, h, key, showGrid, 11, key === 'network');
    const size = layouts[key][square ? 3 : 2] * pose.zoom / 100;
    c.save();
    c.translate(pose.x * w, pose.y * h);
    c.scale(pose.flip ? -1 : 1, 1);
    c.rotate(pose.angle * Math.PI / 180);
    draw(c, key, 0, 0, size);
    c.restore();
    lettering(c, key, lines, h, logo);
    c.restore();
  }

  const drafts = new Map();
  function refresh() {
    const lines = fields.map(field => field.value);
    drafts.set(current, lines);
    paint(poster, current, lines, grid.checked, signature.checked, placement());
    poster.setAttribute('aria-label', [imageLabel[current], ...lines, '1440 × ' + poster.height + ' px'].join(' '));
    message.textContent = '';
    poster.dispatchEvent(new Event('posterchange'));
  }
  function selectScene() {
    current = document.body.dataset.scene;
    find('#series').textContent = code(current);
    const lines = drafts.get(current) ?? titles[current];
    fields.forEach((input, i) => input.value = lines[i]);
    drawHero();
    refresh();
  }
  function setSize(height) {
    poster.height = Number(height);
    for (const button of formats) button.setAttribute('aria-pressed', button.dataset.height === String(height));
  }
  for (const button of document.querySelectorAll('#designs button')) {
    const key = button.dataset.mode;
    paint(button.querySelector('canvas'), key, titles[key], true, true);
  }
  for (const field of [...fields, grid, signature]) field.addEventListener('input', refresh);
  for (const button of formats) {
    button.onclick = () => { setSize(button.dataset.height); refresh(); };
  }
  find('#reset').onclick = () => {
    drafts.delete(current);
    placements.delete(current);
    setSize(2000);
    grid.checked = signature.checked = true;
    selectScene();
  };
  function download(status) {
    const filename = 'axis-0' + (names.indexOf(current) + 1) + '-' + current + '-1440x' + poster.height + '.png';
    poster.toBlob(blob => {
      if (!blob) {
        status.textContent = 'PNGを作成できませんでした。もう一度お試しください。';
        return;
      }
      const link = document.createElement('a');
      link.download = filename;
      link.href = URL.createObjectURL(blob);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      status.textContent = filename + ' を書き出しました。';
    }, 'image/png');
  }
  find('#download').onclick = () => download(message);
  window.axisPoster = {
    placement, download,
    move(pose) {
      placements.set(current, pose);
      refresh();
    },
    sample(target, key) {
      paint(target, key, titles[key], true, true);
    },
  };
  document.addEventListener('scenechange', selectScene);
  new ResizeObserver(drawHero).observe(hero);
  selectScene();
})();
