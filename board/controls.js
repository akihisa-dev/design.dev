(() => {
  const root = document.querySelector('#controls');
  const icon = window.boardIcon;
  const defaults = window.boardTheme.controls ?? (document.body.dataset.theme === 'sound'
    ? { name: '波形の表示設定', description: '音の高さを波の間隔で表示' }
    : { name: 'ログイン通知', description: '新しい端末からのログインを通知' });
  const get = id => root.querySelector('#ctl-' + id);

  root.innerHTML = `
    <section class="group" id="actions">
      <h3>ボタン</h3>
      <div class="ctl-grid">
        <div>
          <h4 class="sample-label">設定の操作</h4>
          <div class="ctl-row">
            <button type="submit" form="ctl-form" class="btn" id="ctl-save">${icon('check')}保存</button>
            <button class="btn secondary" id="ctl-preview">${icon('eye')}プレビュー</button>
            <button class="btn ghost" id="ctl-revert">元に戻す</button>
            <button class="btn danger" id="ctl-delete">${icon('trash')}削除</button>
          </div>
        </div>
        <div>
          <h4 class="sample-label">サイズ・選択・無効</h4>
          <div class="ctl-row">
            <button class="btn secondary ctl-small" id="ctl-favorite" aria-pressed="false">${icon('star')}お気に入り</button>
            <button class="btn secondary icon-only" id="ctl-bookmark" aria-pressed="false" aria-label="ブックマーク">${icon('bookmark')}</button>
            <button class="btn ctl-large" disabled>変更不可</button>
            <a class="ctl-link" href="#inputs">入力欄へ${icon('arrow-right')}</a>
          </div>
        </div>
      </div>
    </section>

    <section class="group" id="inputs">
      <h3>入力と選択</h3>
      <form class="ctl-grid" id="ctl-form" novalidate>
        <div class="ctl-stack">
          <div>
            <label for="ctl-name" class="sample-label">設定名（必須）</label>
            <input class="field" id="ctl-name" name="title" maxlength="32" required placeholder="設定名を入力" aria-describedby="ctl-error">
            <p id="ctl-error" role="alert"></p>
          </div>
          <div>
            <label class="sample-label" for="ctl-description">説明</label>
            <textarea class="field" id="ctl-description" name="description" maxlength="80" rows="3" placeholder="補足を入力" aria-describedby="ctl-counter"></textarea>
            <div id="ctl-counter"></div>
          </div>
          <div class="ctl-split">
            <label><span class="sample-label">保存期間</span>
              <select class="field" name="duration">
                <option>7日</option><option selected>30日</option><option>90日</option>
              </select>
            </label>
            <label><span class="sample-label">開始日（任意）</span>
              <input class="field" type="date" name="start">
            </label>
          </div>
        </div>
        <div class="ctl-stack">
          <fieldset>
            <legend class="sample-label">共有範囲</legend>
            <div class="ctl-row">
              <label class="ctl-option"><input type="radio" name="scope" value="自分のみ" checked>自分のみ</label>
              <label class="ctl-option"><input type="radio" name="scope" value="チーム">チーム</label>
            </div>
          </fieldset>
          <fieldset>
            <legend class="sample-label">通知方法</legend>
            <div class="ctl-row">
              <label class="ctl-option"><input type="checkbox" name="via" value="アプリ" checked>アプリ</label>
              <label class="ctl-option"><input type="checkbox" name="via" value="メール">メール</label>
            </div>
          </fieldset>
          <label class="ctl-switch">
            自動更新<input type="checkbox" role="switch" name="automatic" checked>
          </label>
          <div class="ctl-range">
            <label for="ctl-opacity" class="sample-label">プレビュー背景の不透明度</label>
            <output for="ctl-opacity" id="ctl-percent"></output>
            <input id="ctl-opacity" type="range" name="opacity" value="75" min="10" max="100" step="5">
          </div>
          <div class="ctl-row">
            <button type="submit" class="btn" id="ctl-apply">設定を保存</button>
            <button type="reset" class="btn secondary">初期値に戻す</button>
          </div>
        </div>
      </form>
    </section>

    <section class="group" id="navigation">
      <h3>ナビゲーション</h3>
      <div class="ctl-grid">
        <div>
          <h4 class="sample-label">パンくず・メニュー</h4>
          <div class="ctl-between">
            <nav aria-label="現在の階層" class="ctl-crumbs">
              <a href="#controls">部品</a>${icon('chevron-right')}<a href="#navigation">ナビ</a>${icon('chevron-right')}
              <span aria-current="location" id="ctl-current">概要</span>
            </nav>
            <div class="ctl-anchor">
              <button class="btn secondary icon-only" aria-label="設定メニュー" id="ctl-options" aria-haspopup="menu" aria-controls="ctl-menu" aria-expanded="false">${icon('more')}</button>
              <div class="ctl-popover" id="ctl-menu" role="menu" aria-label="設定メニュー" hidden>
                <button role="menuitem" tabindex="-1" data-action="edit">${icon('edit')}編集</button>
                <button role="menuitem" tabindex="-1" data-action="preview">${icon('eye')}プレビュー</button>
                <button role="menuitem" tabindex="-1" data-action="delete">${icon('trash')}削除</button>
              </div>
            </div>
          </div>
          <div class="ctl-tabs" role="tablist" aria-label="設定情報">
            ${['概要', '設定値', '履歴'].map((text, i) => `<button role="tab" id="ctl-tab-${i}" aria-controls="ctl-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${text}</button>`).join('')}
          </div>
          <div class="ctl-panel" role="tabpanel" id="ctl-panel-0" aria-labelledby="ctl-tab-0" tabindex="0">
            <strong id="ctl-title"></strong><p id="ctl-notes"></p>
          </div>
          <div class="ctl-panel" role="tabpanel" id="ctl-panel-1" aria-labelledby="ctl-tab-1" tabindex="0" hidden></div>
          <div class="ctl-panel" role="tabpanel" id="ctl-panel-2" aria-labelledby="ctl-tab-2" tabindex="0" hidden>
            <ol id="ctl-history"><li>初期設定を読み込みました</li></ol>
          </div>
        </div>
        <div>
          <h4 class="sample-label">アコーディオン</h4>
          <details open>
            <summary>設定の保存先${icon('chevron-down')}</summary>
            <p>保存はこの画面を開いている間だけ有効です。入力内容の送信や通知の配信は行いません。</p>
          </details>
          <details>
            <summary>保存した値に戻す方法${icon('chevron-down')}</summary>
            <p>「元に戻す」で最後に保存した値に戻ります。「初期値に戻す」で見本の値を入力できます。</p>
          </details>
          <details>
            <summary>操作履歴の確認${icon('chevron-down')}</summary>
            <p>「履歴」タブに保存や削除などの操作を新しい順に5件まで表示します。</p>
          </details>
        </div>
      </div>
    </section>

    <section class="group" id="feedback">
      <h3>通知とダイアログ</h3>
      <div class="ctl-grid">
        <div>
          <h4 class="sample-label">メッセージの種類</h4>
          <div class="ctl-message">${icon('info')}お知らせ<span>設定はこの画面でのみ有効です。</span></div>
          <div class="ctl-message ctl-success">${icon('check')}完了<span>設定を保存しました。</span></div>
          <div class="ctl-message ctl-warning">${icon('alert')}注意<span>未保存の変更があります。</span></div>
          <div class="ctl-message ctl-danger">${icon('close')}エラー<span>設定名を入力してください。</span></div>
        </div>
        <div class="ctl-stack">
          <div>
            <h4 class="sample-label">トースト・確認ダイアログ・ツールチップ</h4>
            <div class="ctl-row">
              <button class="btn secondary" id="ctl-notify">${icon('bell')}通知を表示</button>
              <button class="btn secondary" id="ctl-confirm">削除の確認</button>
              <div class="ctl-anchor">
                <button id="ctl-help" class="btn ghost icon-only" aria-label="削除の対象" aria-describedby="ctl-tip">${icon('info')}</button>
                <span class="ctl-popover" id="ctl-tip" role="tooltip" hidden>削除するのは、この画面で保存した設定だけです。</span>
              </div>
            </div>
          </div>
          <div>
            <div class="ctl-between">
              <label class="sample-label" for="ctl-progress">処理の進捗</label>
              <output id="ctl-rate" for="ctl-progress" aria-live="off">0%</output>
            </div>
            <progress id="ctl-progress" value="0" max="100"></progress>
            <button class="btn" id="ctl-run">開始</button>
          </div>
        </div>
      </div>
    </section>

    <dialog id="ctl-dialog" aria-labelledby="ctl-heading">
      <h4 id="ctl-heading"></h4>
      <div id="ctl-content"></div>
      <div class="ctl-row">
        <button class="btn secondary" id="ctl-cancel" autofocus>閉じる</button>
        <button class="btn danger" id="ctl-accept">削除する</button>
      </div>
    </dialog>
    <div id="ctl-toast" role="status"></div>
  `;

  let dismiss;
  function notify(text) {
    clearTimeout(dismiss);
    get('toast').textContent = text;
    dismiss = setTimeout(() => { get('toast').textContent = ''; }, 2600);
  }

  for (const key of ['favorite', 'bookmark']) {
    const button = get(key);
    button.addEventListener('click', () => {
      const active = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', active);
      notify((button.getAttribute('aria-label') || button.textContent) + (active ? 'に追加しました' : 'を解除しました'));
    });
  }

  const form = get('form');
  const title = get('name');
  const notes = get('description');
  title.defaultValue = defaults.name;
  notes.defaultValue = defaults.description;
  let saved = new FormData(form);
  function log(text) {
    const history = get('history');
    const item = document.createElement('li');
    item.textContent = text;
    history.prepend(item);
    if (history.children.length > 5) history.lastElementChild.remove();
    notify(text);
  }
  function fieldValues(values) {
    const rows = [
      ['保存期間', values.get('duration')], ['開始日', values.get('start') || '指定なし'],
      ['共有範囲', values.get('scope')], ['通知方法', values.getAll('via').join('、') || 'なし'],
      ['自動更新', values.has('automatic') ? '有効' : '無効'], ['不透明度', values.get('opacity') + '%'],
    ];
    const list = document.createElement('dl');
    for (const [label, value] of rows) {
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = value;
      list.append(term, detail);
    }
    return list;
  }
  function renderFields() {
    get('counter').textContent = notes.value.length + ' / 80';
    get('percent').value = get('opacity').value + '%';
    get('opacity').setAttribute('aria-valuetext', get('percent').value);
    get('title').textContent = title.value.trim() || '設定名なし';
    get('notes').textContent = notes.value.trim() || '説明なし';
    get('panel-1').replaceChildren(fieldValues(new FormData(form)));
    get('revert').disabled = !saved;
    get('delete').disabled = get('confirm').disabled = !saved;
    get('menu').querySelector('[data-action=delete]').disabled = !saved;
  }
  function validate() {
    const valid = Boolean(title.value.trim());
    get('error').textContent = valid ? '' : '設定名を入力してください。';
    title.setAttribute('aria-invalid', !valid);
    return valid;
  }
  title.addEventListener('blur', validate);
  title.addEventListener('input', validate);
  form.addEventListener('input', renderFields);
  form.addEventListener('reset', () => queueMicrotask(() => {
    validate();
    renderFields();
    log('初期値に戻しました');
  }));
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!validate()) {
      title.focus();
      return;
    }
    saved = new FormData(form);
    renderFields();
    log('設定を保存しました');
  });
  get('revert').addEventListener('click', () => {
    for (const field of form.elements) {
      if (!field.name) continue;
      if (field.type === 'checkbox' || field.type === 'radio') {
        field.checked = saved.getAll(field.name).includes(field.value);
      } else {
        field.value = saved.get(field.name);
      }
    }
    validate();
    renderFields();
    log('保存済みの設定に戻しました');
  });
  renderFields();

  const dialog = get('dialog');
  let returnTo;
  function openDialog(deleting, trigger) {
    returnTo = trigger;
    get('heading').textContent = deleting ? '保存した設定を削除しますか？' : '設定のプレビュー';
    get('accept').hidden = !deleting;
    get('cancel').textContent = deleting ? 'キャンセル' : '閉じる';
    if (deleting) {
      get('content').textContent = '「' + saved.get('title') + '」の保存内容を削除します。入力欄の値は残ります。';
    } else {
      const preview = document.createElement('div');
      preview.className = 'ctl-preview';
      preview.style.setProperty('--preview-opacity', get('opacity').value + '%');
      preview.textContent = get('title').textContent;
      const text = document.createElement('p');
      text.textContent = get('notes').textContent;
      preview.append(text);
      get('content').replaceChildren(preview, fieldValues(new FormData(form)));
    }
    dialog.showModal();
  }
  get('preview').addEventListener('click', () => openDialog(false, get('preview')));
  get('delete').addEventListener('click', () => openDialog(true, get('preview')));
  get('confirm').addEventListener('click', () => openDialog(true, get('notify')));
  get('cancel').addEventListener('click', () => dialog.close());
  get('accept').addEventListener('click', () => {
    saved = null;
    dialog.close();
    renderFields();
    returnTo.focus();
    log('保存した設定を削除しました');
  });

  const tabs = [...root.querySelectorAll('[role=tab]')];
  function selectTab(index) {
    tabs.forEach((tab, i) => {
      tab.tabIndex = i === index ? 0 : -1;
      tab.setAttribute('aria-selected', i === index);
      get('panel-' + i).hidden = i !== index;
    });
    tabs[index].focus();
    get('current').textContent = tabs[index].textContent;
  }
  function move(event, items, next, previous, select) {
    const count = items.length;
    const index = items.indexOf(event.target);
    const positions = { [next]: (index + 1) % count, [previous]: (index + count - 1) % count, Home: 0, End: count - 1 };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    select(positions[event.key]);
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(index));
    tab.addEventListener('keydown', event => move(event, tabs, 'ArrowRight', 'ArrowLeft', selectTab));
  });

  const menu = get('menu');
  const options = get('options');
  const choices = () => [...menu.querySelectorAll('button:enabled')];
  function openMenu(open, index = 0) {
    menu.hidden = !open;
    options.setAttribute('aria-expanded', open);
    if (open) choices().at(index).focus();
  }
  options.addEventListener('click', () => openMenu(menu.hidden));
  options.addEventListener('keydown', event => {
    if (event.key === 'Escape') openMenu(false);
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    openMenu(true, event.key === 'ArrowUp' ? -1 : 0);
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      openMenu(false);
      options.focus();
    } else {
      const buttons = choices();
      move(event, buttons, 'ArrowDown', 'ArrowUp', i => buttons[i].focus());
    }
  });
  menu.addEventListener('click', event => {
    const action = event.target.closest('button:enabled')?.dataset.action;
    if (!action) return;
    openMenu(false);
    options.focus();
    if (action === 'edit') title.focus();
    else openDialog(action === 'delete', options);
  });
  const help = get('help');
  const tip = get('tip');
  for (const type of ['pointerdown', 'focusin']) {
    document.addEventListener(type, event => {
      if (!menu.hidden && !options.parentElement.contains(event.target)) openMenu(false);
      if (!help.parentElement.contains(event.target)) tip.hidden = true;
    });
  }

  get('notify').addEventListener('click', () => notify('通知のプレビューです'));
  help.addEventListener('focus', () => { tip.hidden = false; });
  help.addEventListener('click', () => { tip.hidden = false; });
  help.addEventListener('blur', () => { tip.hidden = true; });
  help.parentElement.addEventListener('pointerenter', () => { tip.hidden = false; });
  help.parentElement.addEventListener('pointerleave', () => { tip.hidden = true; });
  help.addEventListener('keydown', event => { if (event.key === 'Escape') tip.hidden = true; });

  const run = get('run');
  const progress = get('progress');
  let timer;
  function updateProgress(value) {
    progress.value = value;
    get('rate').value = value + '%';
  }
  run.addEventListener('click', () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      run.textContent = '再開';
      return;
    }
    if (progress.value === progress.max) updateProgress(0);
    run.innerHTML = '<span class="ctl-spinner" aria-hidden="true"></span>一時停止';
    timer = setInterval(() => {
      updateProgress(progress.value + 2);
      if (progress.value < progress.max) return;
      clearInterval(timer);
      timer = null;
      run.textContent = 'もう一度';
      notify('処理が完了しました');
    }, 100);
  });
})();
