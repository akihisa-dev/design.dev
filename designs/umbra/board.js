(() => {
  const root = document.getElementById('umbra');
  const get = selector => root.querySelector(selector);
  const modes = root.querySelectorAll('[data-mode]');
  const card = get('.event');
  const ack = get('.ack');
  const details = get('.details');
  const data = get('#umbra-data');
  let read = false;

  function render() {
    const active = root.dataset.scene === 'signal';
    for (const button of modes) {
      button.setAttribute('aria-pressed', button.dataset.mode === root.dataset.scene);
    }
    get('#umbra-sky').setAttribute('aria-label', active
      ? '雲海から現れた紺色のドームに、赤い光が灯っている'
      : '雲海から現れた紺色のドーム。赤い光は消えている');
    get('.state').textContent = active ? (read ? '検知・確認済み' : '検知・未確認') : '平常';
    get('h3').textContent = active ? '新しい端末でログイン' : '登録済み端末でログイン';
    get('dl div:last-child dd').textContent = active ? '未登録' : '登録済み';
    card.classList.toggle('read', read);
    ack.hidden = !active;
    ack.textContent = read ? '未確認に戻す' : '確認済みにする';
    details.setAttribute('aria-expanded', !data.hidden);
    details.textContent = data.hidden ? '詳細を見る' : '詳細を閉じる';
  }

  for (const button of modes) {
    button.addEventListener('click', () => {
      root.dataset.scene = button.dataset.mode;
      render();
    });
  }
  ack.addEventListener('click', () => {
    read = !read;
    render();
  });
  details.addEventListener('click', () => {
    data.hidden = !data.hidden;
    render();
  });
  render();

  const message = get('.copy-feedback');
  const manual = get('.manual-copy');
  const field = get('textarea');
  let timer, source, request = 0;
  async function copy(button, value, label) {
    const id = ++request;
    clearTimeout(timer);
    get('.copied')?.classList.remove('copied');
    message.textContent = '';
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(value);
      if (id !== request) return;
      button.classList.add('copied');
      message.textContent = label + 'をコピーしました';
      timer = setTimeout(() => {
        button.classList.remove('copied');
        message.textContent = '';
      }, 1800);
    } catch {
      // Some embedded previews do not grant clipboard access.
      if (id !== request) return;
      source = button;
      manual.hidden = false;
      field.value = value;
      field.rows = value.split(String.fromCharCode(10)).length;
      field.focus();
      field.select();
    }
  }
  get('.manual-copy button').addEventListener('click', () => {
    manual.hidden = true;
    source.focus();
  });

  const rules = [':root {'];
  for (const button of root.querySelectorAll('[data-color]')) {
    const property = '--' + button.dataset.color;
    const hex = getComputedStyle(root).getPropertyValue(property).trim();
    const name = button.querySelector('b').textContent;
    button.style.setProperty('--sample', 'var(' + property + ')');
    button.querySelector('code').textContent = hex;
    button.setAttribute('aria-label', name + ' ' + hex + ' をコピー');
    button.addEventListener('click', () => copy(button, hex, hex));
    rules.push('  ' + property + ': ' + hex + ';');
  }
  rules.push('}');
  const all = get('.copy-all');
  all.addEventListener('click', () => copy(all, rules.join(String.fromCharCode(10)), 'CSS'));
})();
