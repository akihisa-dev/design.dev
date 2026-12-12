(() => {
  const { boardIcon: icon, boardTheme: { scenes, imageLabel } } = window;
  const find = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  for (const [id, template] of [['controls','darkroom'], ['records','shortlist']]) {
    find('#' + id).append(find('#' + template).content.cloneNode(true));
  }
  for (const el of all('[data-glyph]')) el.innerHTML = icon(el.dataset.glyph);

  const photos = Object.keys(scenes);
  const frames = {
    lion: { title: 'Panthera leo', x: 84, y: 52, rating: 5, brightness: 3, contrast: 14 },
    elephant: { title: 'Loxodonta africana', x: 55, y: 48, rating: 0, brightness: 0, contrast: 0 },
    zebra: { title: 'Equus quagga', x: 81, y: 47, rating: 4, brightness: -5, contrast: 9 },
  };
  const picks = ['lion', 'zebra'];
  let page = 'lion';
  let current = 'lion';
  const number = key => '0' + (photos.indexOf(key) + 1);
  const format = n => n > 0 ? '+' + n : String(n);
  const tone = key => `brightness(${100 + frames[key].brightness}%) contrast(${100 + frames[key].contrast}%)`;
  const rating = key => frames[key].rating ? '★ ' + frames[key].rating : '未評価';
  const source = key => find('.scene img:nth-child(' + (photos.indexOf(key) + 1) + ')');
  const proof = find('.glass');
  const original = find('.original');
  const after = find('.adjusted');
  const lens = find('.lens');
  const detail = lens.querySelector('img');
  const divider = find('.divider');
  const flag = find('#flag');
  const reset = find('#reset-tone');
  const toolButtons = all('.toolbar [data-tool]');
  const scores = find('.rating div');
  const help = find('#tool-help');
  let zoom = 2;
  let drag;

  for (const key of photos) {
    find('.strip').insertAdjacentHTML('beforeend', `
      <button data-frame="${key}">
        <img src="${key}.png" width="1774" height="887" alt="">
        <span><b>${number(key)}</b> ${scenes[key]}</span>
        <small></small>
      </button>`);
  }
  for (let stars = 1; stars <= 5; stars++) {
    scores.insertAdjacentHTML('beforeend', `<button aria-label="星${stars}つ" data-rating="${stars}">${icon('star')}</button>`);
  }

  // Keep the same point on the negative under the centre of the glass.
  function positionLens() {
    if (proof.dataset.tool !== 'lens') return;
    const { x, y } = frames[current];
    const w = proof.clientWidth, h = proof.clientHeight, size = lens.offsetWidth;
    const center = (v, max) => Math.max(size / 2, Math.min(max - size / 2, v * max / 100));
    lens.style.left = center(x,w) + 'px';
    lens.style.top = center(y,h) + 'px';
    detail.style.width = w * zoom + 'px';
    detail.style.height = h * zoom + 'px';
    detail.style.left = (size / 2 - center(x, w * zoom)) + 'px';
    detail.style.top = (size / 2 - center(y, h * zoom)) + 'px';
    lens.setAttribute('aria-label', `拡大位置　横${Math.round(x)}%　縦${Math.round(y)}%　中央に戻す`);
  }
  new ResizeObserver(positionLens).observe(proof);
  function magnify(value) {
    zoom = value;
    find('#power').textContent = value + '×';
    find('[data-step="-1"]').disabled = zoom <= 2;
    find('[data-step="1"]').disabled = zoom >= 5;
    positionLens();
  }
  function setTool(tool) {
    proof.dataset.tool = tool;
    for (const button of toolButtons) button.setAttribute('aria-pressed', button.dataset.tool === tool);
    find('.zoom').hidden = lens.hidden = tool !== 'lens';
    divider.hidden = tool !== 'compare';
    help.textContent = {
      lens: '写真を押すか、ドラッグ・矢印キーで拡大位置を移動',
      full: '補正後の写真を全体表示しています。',
      compare: '境界をドラッグ、または左右キーで移動',
    }[tool];
    positionLens();
  }
  for (const button of toolButtons) button.onclick = () => setTool(button.dataset.tool);
  for (const button of all('[data-step]')) button.onclick = () => magnify(zoom + Number(button.dataset.step));
  divider.oninput = () => {
    proof.style.setProperty('--split', divider.value + '%');
    divider.setAttribute('aria-valuetext', '左から' + divider.value + '%');
  };
  function move(x, y) {
    frames[current].x = Math.max(0, Math.min(100, x));
    frames[current].y = Math.max(0, Math.min(100, y));
    positionLens();
  }
  function follow(event) {
    const box = proof.getBoundingClientRect();
    move((event.clientX - box.left) / box.width * 100, (event.clientY - box.top) / box.height * 100);
  }
  proof.onpointerdown = event => {
    if (proof.dataset.tool !== 'lens' || event.button !== 0 || !event.isPrimary) return;
    proof.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, click: lens.contains(event.target) };
    proof.classList.add('inspecting');
    if (!drag.click) follow(event);
  };
  proof.onpointermove = event => {
    if (drag?.id !== event.pointerId) return;
    if (drag.click && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 3) return;
    drag.click = false;
    follow(event);
  };
  proof.onpointerup = event => {
    if (drag?.id === event.pointerId && drag.click) move(50,50);
  };
  proof.onlostpointercapture = () => {
    proof.classList.remove('inspecting');
    drag = null;
  };
  lens.onclick = event => { if (!event.detail) move(50,50); };
  lens.onkeydown = event => {
    const delta = { ArrowLeft: [-2,0], ArrowRight: [2,0], ArrowUp: [0,-2], ArrowDown: [0,2] }[event.key];
    if (!delta) return;
    event.preventDefault();
    const {x,y} = frames[current];
    move(x + delta[0], y + delta[1]);
  };

  // The book uses the same selection order and per-frame corrections as the proof sheet.
  function book() {
    const count = picks.length;
    if (!picks.includes(page)) page = picks[0];
    const index = picks.indexOf(page);
    find('.paging span').textContent = '0' + (index + 1) + ' / 0' + count;
    find('[data-turn="-1"]').disabled = index <= 0;
    find('[data-turn="1"]').disabled = index + 1 >= count;
    find('.folio figure').hidden = !count;
    find('.folio p').hidden = !!count;
    if (!count) return;
    const photo = find('.folio figure img');
    if (photo.getAttribute('src') !== page + '.png') {
      photo.src = page + '.png';
      photo.alt = imageLabel[page];
      find('.folio figcaption i').textContent = frames[page].title;
      find('.folio figcaption span').textContent = scenes[page];
    }
    photo.style.filter = tone(page);
  }
  for (const button of all('[data-turn]')) {
    button.onclick = () => {
      page = picks[picks.indexOf(page) + Number(button.dataset.turn)];
      book();
      if (button.disabled) find('.paging button:enabled')?.focus({preventScroll:true});
    };
  }

  function selection() {
    flag.setAttribute('aria-pressed', picks.includes(current));
    flag.innerHTML = picks.includes(current) ? icon('check') + '選択中　写真集から外す' : icon('plus') + '写真集に選ぶ';
    find('[data-count]').textContent = '選択中 ' + picks.length + ' / 3 枚';
    find('#export').disabled = !picks.length;
    find('#result').textContent = picks.length ? '' : 'フィルムストリップから写真を選んでください。';
    for (const button of all('[data-frame]')) {
      const key = button.dataset.frame;
      const picked = picks.includes(key);
      button.classList.toggle('picked', picked);
      button.setAttribute('aria-pressed', current === key);
      button.querySelector('small').textContent = picked ? '選択中' : '未選択';
    }
    find('#prints').innerHTML = picks.length ? picks.map(key => `
      <div class="print-row" data-print="${key}">
        <a href="#actions" aria-label="${scenes[key]}を調整"><img src="${key}.png" alt="" width="1774" height="887">
          <span>${number(key)}　${scenes[key]}</span></a>
        <span class="stars"></span>
        <span class="settings"></span>
        <button aria-label="${scenes[key]}を写真集から外す">${icon('minus')}外す</button>
      </div>`).join('') : '<p>選択した写真はありません。</p>';
    for (const row of all('[data-print]')) {
      const key = row.dataset.print;
      row.querySelector('a').onclick = () => choose(key);
      row.querySelector('button').onclick = () => {
        const next = picks.indexOf(key);
        toggle(key);
        const remaining = all('[data-print] button');
        (remaining[next] || remaining[next - 1] || find('.folio a')).focus({ preventScroll: true });
      };
    }
    updateSettings();
  }
  function toggle(key) {
    if (picks.includes(key)) picks.splice(picks.indexOf(key), 1);
    else {
      picks.push(key);
      page = key;
    }
    selection();
  }
  flag.onclick = () => toggle(current);

  function updateSettings() {
    const frame = frames[current];
    for (const input of all('.tone input')) {
      input.value = frame[input.id];
      input.previousElementSibling.textContent = format(frame[input.id]);
      input.style.setProperty('--value', input.valueAsNumber / .8 + 50 + '%');
    }
    reset.disabled = !frame.brightness && !frame.contrast;
    after.style.filter = detail.style.filter = tone(current);
    find('#score').textContent = frame.rating ? frame.rating + ' / 5' : '未評価';
    find('#unrate').disabled = !frame.rating;
    for (const button of all('[data-rating]')) {
      button.setAttribute('aria-pressed', Number(button.dataset.rating) === frame.rating);
      button.classList.toggle('filled', Number(button.dataset.rating) <= frame.rating);
    }
    for (const key of photos) {
      find('[data-frame=' + key + '] img').style.filter = tone(key);
      const row = find('[data-print=' + key + ']');
      if (!row) continue;
      row.querySelector('img').style.filter = tone(key);
      row.querySelector('.stars').textContent = rating(key);
      row.querySelector('.settings').textContent = `明るさ ${format(frames[key].brightness)}　コントラスト ${format(frames[key].contrast)}`;
    }
    book();
  }
  function choose(key) {
    current = document.body.dataset.scene = key;
    for (const el of [original, after, detail]) el.src = key + '.png';
    original.alt = imageLabel[key];
    find('.frame-no span').textContent = 'No. ' + number(key);
    find('.frame-no b').textContent = scenes[key];
    for (const button of all('[data-mode]')) button.setAttribute('aria-pressed', button.dataset.mode === key);
    find('.scene').setAttribute('aria-label', imageLabel[key]);
    if (picks.includes(current)) page = current;
    selection();
    positionLens();
  }
  document.addEventListener('scenechange', () => choose(document.body.dataset.scene));
  for (const button of all('[data-frame]')) button.onclick = () => choose(button.dataset.frame);
  for (const input of all('.tone input')) {
    input.oninput = () => {
      frames[current][input.id] = input.valueAsNumber;
      updateSettings();
    };
  }
  reset.onclick = () => {
    frames[current].brightness = frames[current].contrast = 0;
    updateSettings();
  };
  function rate(value) {
    frames[current].rating = value;
    updateSettings();
  }
  for (const button of all('[data-rating]')) button.onclick = () => rate(Number(button.dataset.rating));
  find('#unrate').onclick = () => rate(0);

  const dialog = find('#sheet-dialog');
  const submit = find('#sheet-dialog [type=submit]');
  const cancel = find('#sheet-dialog [type=button]');
  const input = find('#filename');
  const fault = find('#file-error');
  const localFile = location.protocol === 'file:';
  // File URLs cannot always export pixels drawn from sibling files. Printing
  // keeps the sheet usable in browsers which isolate each local resource.
  if (localFile) {
    find('.export-row p').textContent = 'ファイルから開いた場合は、選んだ写真の一覧を印刷またはPDFで保存できます。';
    find('.filename').hidden = find('label[for=filename]').hidden = true;
    submit.textContent = '印刷する';
  }
  find('#export').onclick = () => {
    const previews = find('.proofs');
    previews.innerHTML = picks.map(key => `
      <figure><img src="${key}.png" alt="${scenes[key]}" style="filter:${tone(key)}">
      <figcaption>${number(key)}　${scenes[key]} <span>${rating(key)}</span></figcaption></figure>`).join('');
    input.removeAttribute('aria-invalid');
    fault.textContent = '';
    dialog.showModal();
    if (!localFile) input.select();
  };
  cancel.onclick = () => dialog.close();
  dialog.oncancel = event => { if (submit.disabled) event.preventDefault(); };
  input.oninput = () => {
    fault.textContent = '';
    input.removeAttribute('aria-invalid');
  };
  async function makeSheet() {
    await Promise.all(picks.map(key => source(key).decode()));
    const canvas = document.createElement('canvas');
    canvas.width = 1934;
    canvas.height = 184 + picks.length * 1010;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#F8F8F6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#151514';
    ctx.font = '74px Didot, serif';
    ctx.fillText('Sable', 80, 111);
    ctx.font = '28px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('WILDLIFE PHOTOGRAPHY', canvas.width - 80, 110);
    picks.forEach((key, i) => {
      const top = 156 + i * 1010;
      ctx.save();
      ctx.filter = tone(key);
      ctx.drawImage(source(key), 80, top, 1774, 887);
      ctx.restore();
      ctx.font = '30px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('0' + (i+1) + '   /   ' + frames[key].title, 80, top + 938);
      ctx.textAlign = 'right';
      ctx.fillText('No. ' + number(key) + '     ' + rating(key), canvas.width - 80, top + 938);
    });
    return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  }
  find('#sheet-dialog form').onsubmit = async event => {
    event.preventDefault();
    if (localFile) return window.print();
    if (submit.disabled) return;
    const name = input.value.trim().replace(/\.png$/i,'').trim();
    if (!name || /^[.]+$/.test(name) || /[\\/:*?"<>|]/.test(name) || [...name].length > 50) {
      fault.textContent = '記号（\\ / : * ? " < > |）を避け、1〜50文字のファイル名を入力してください。';
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    submit.disabled = cancel.disabled = input.disabled = true;
    submit.textContent = '作成中…';
    try {
      const blob = await makeSheet();
      if (!blob) throw new Error('PNG export failed');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name + '.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      dialog.close();
      find('#result').textContent = '「' + a.download + '」のダウンロードを開始しました。';
    } catch {
      fault.textContent = '画像を作成できませんでした。写真が読み込まれているか確認して、再度お試しください。';
    } finally {
      submit.disabled = cancel.disabled = input.disabled = false;
      submit.textContent = 'PNGを保存';
    }
  };
  choose('lion');
  magnify(2);
  setTool('lens');
  divider.oninput();
})();
