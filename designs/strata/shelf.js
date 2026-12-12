(() => {
  const { strata, boardIcon: icon, boardTheme: { scenes } } = window;
  const limit = 6;
  const records = document.getElementById('records');
  records.innerHTML = `
    <div class="group" id="data">
      <h3>保存した風景</h3>
      <div class="shelf-info">
        <span class="shelf-count"></span>
        <span class="shelf-hint"></span>
        <a href="#actions">編集に戻る ${icon('arrow-up')}</a>
      </div>
      <div class="shelf-grid">
        <button class="shelf-add" data-file-scene>
          ${icon('plus')}現在の風景を保存
        </button>
      </div>
      <div class="shelf-notice" role="status"></div>
      <dialog class="shelf-dialog" aria-labelledby="shelf-title" aria-describedby="shelf-description">
        <form novalidate>
          <h4 id="shelf-title"></h4>
          <canvas width="720" height="216" aria-hidden="true"></canvas>
          <p id="shelf-description"></p>
          <div class="shelf-name">
            <label for="shelf-input">名前 <small>20文字以内</small></label>
            <input class="field" id="shelf-input" type="text" required autocomplete="off" aria-describedby="shelf-error">
            <p id="shelf-error" role="alert"></p>
          </div>
          <div class="shelf-buttons">
            <button type="button" class="btn secondary">キャンセル</button>
            <button type="submit" class="btn"></button>
          </div>
        </form>
      </dialog>
    </div>`;

  const find = selector => records.querySelector(selector);
  const grid = find('.shelf-grid');
  const add = find('.shelf-add');
  const notice = find('.shelf-notice');
  const dialog = find('dialog');
  const cancel = find('[type=button]');
  const submit = find('[type=submit]');
  const input = find('#shelf-input');
  const entries = [];
  let selected, timer;

  function announce(message) {
    clearTimeout(timer);
    notice.textContent = message;
    timer = setTimeout(() => { notice.textContent = ''; }, 3000);
  }

  function sync() {
    const current = JSON.stringify(strata.get());
    const matches = entry => JSON.stringify(entry.snapshot) === current;
    if (!entries.includes(selected) || !matches(selected)) selected = entries.find(matches);
    for (const entry of entries) {
      if (selected === entry) entry.apply.setAttribute('aria-current', 'true');
      else entry.apply.removeAttribute('aria-current');
    }
  }
  document.addEventListener('stratachange', sync);

  function updateCount() {
    add.hidden = entries.length === limit;
    find('.shelf-count').textContent = `${entries.length} / ${limit} 件`;
    find('.shelf-hint').textContent = add.hidden ? '1件削除すると追加できます。' : '再読み込みで初期状態に戻ります。';
    sync();
  }

  function file(name, snapshot) {
    const card = document.createElement('div');
    card.className = 'shelf-print';
    card.innerHTML = `
      <button class="shelf-apply">
        <canvas width="720" height="320" aria-hidden="true"></canvas>
        <span class="shelf-caption"><b></b><small></small></span>
        <span class="shelf-picked">${icon('check')}適用中</span>
      </button>
      <button class="shelf-remove" aria-haspopup="dialog">${icon('trash')}</button>`;
    const apply = card.querySelector('.shelf-apply');
    const remove = card.querySelector('.shelf-remove');
    const details = `${scenes[snapshot.scene]}　霧の濃さ ${snapshot.mist}%`;
    card.querySelector('b').textContent = name;
    card.querySelector('small').textContent = details;
    apply.setAttribute('aria-label', `${name}を適用、${details}`);
    remove.setAttribute('aria-label', `${name}を削除`);
    strata.draw(card.querySelector('canvas'), snapshot);
    const entry = { name, snapshot, apply, card };
    entries.push(entry);
    grid.insertBefore(card, add);
    apply.onclick = () => {
      selected = entry;
      strata.load({ ...snapshot });
      sync();
      announce(`「${name}」を適用しました`);
    };
    remove.onclick = () => openDialog(remove, entry);
    return entry;
  }

  function removeEntry(entry) {
    const index = entries.indexOf(entry);
    entries.splice(index, 1);
    entry.card.remove();
    updateCount();
    (entries[index]?.apply ?? entries.at(-1)?.apply ?? add).focus();
    announce(`「${entry.name}」を削除しました`);
  }

  function error(message) {
    find('#shelf-error').textContent = message;
    if (message) {
      input.setAttribute('aria-invalid', 'true');
      input.focus();
    } else input.removeAttribute('aria-invalid');
  }

  function openDialog(opener, entry) {
    clearTimeout(timer);
    notice.textContent = '';
    const full = !entry && entries.length === limit;
    const saving = !entry && !full;
    const snapshot = entry?.snapshot ?? strata.get();
    const preview = dialog.querySelector('canvas');
    preview.hidden = full;
    if (!full) strata.draw(preview, snapshot);
    find('#shelf-title').textContent = entry ? '風景を削除' : full ? '保存件数の上限です' : '風景を保存';
    find('#shelf-description').textContent = entry ? `「${entry.name}」を削除しますか？`
      : full ? `保存は${limit}件までです。1件削除すると追加できます。`
        : 'このページ内に保存します。再読み込みで初期状態に戻ります。';
    submit.textContent = entry ? '削除する' : full ? '一覧を開く' : '保存する';
    submit.classList.toggle('danger', Boolean(entry));
    find('.shelf-name').hidden = !saving;
    error('');
    if (saving) {
      let number = 1;
      do { input.value = `${scenes[snapshot.scene]} ${number++}`; }
      while (entries.some(item => item.name === input.value));
    }
    dialog.showModal();
    if (saving) {
      input.focus();
      input.select();
    } else cancel.focus();

    find('form').onsubmit = event => {
      event.preventDefault();
      const name = input.value.trim();
      if (saving) {
        if (!name) return error('名前を入力してください。');
        if ([...name].length > 20) return error('20文字以内で入力してください。');
        if (entries.some(item => item.name === name)) return error('同じ名前があります。別の名前を入力してください。');
      }
      dialog.close();
      if (full) {
        entries[0].apply.focus();
        find('#data').scrollIntoView();
      } else if (entry) removeEntry(entry);
      else {
        selected = file(name, snapshot);
        updateCount();
        if (opener === add) selected.apply.focus();
        announce(`「${name}」を保存しました`);
      }
    };
  }
  input.oninput = () => error('');
  cancel.onclick = () => dialog.close();
  for (const button of document.querySelectorAll('[data-file-scene]')) {
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => openDialog(button));
  }
  file('朝の雲海', { ...strata.get(), scene: 'cloud', tint: 1, x: 24, y: 28, mist: 78 });
  file('夕方の峡谷', { ...strata.get(), scene: 'gorge', tint: 2, x: 74, y: 26, mist: 21 });
  updateCount();
})();
