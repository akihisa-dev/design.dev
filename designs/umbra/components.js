(() => {
  const host = document.getElementById('controls');
  const theme = window.boardTheme;
  const icon = window.boardIcon;
  const get = id => document.getElementById('u-' + id);
  const devices = [
    ['MacBook Pro', 'macOS', '東京', '12/09 02:14'],
    ['iPhone', 'iOS', '横浜', '12/08 19:32'],
    ['Windows PC', 'Windows', '大阪', '12/08 13:06'],
    ['iPad', 'iPadOS', '京都', '12/07 10:52'],
    ['MacBook Air', 'macOS', '仙台', '12/06 21:00'],
  ];
  function deviceIcon(name) {
    if (!name.startsWith('i')) return icon('monitor');
    const w = name === 'iPad' ? 17 : 12;
    return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
      <rect x="${12 - w / 2}" y="2" width="${w}" height="20" rx="2.5"/><path d="M10 18.5h4"/></svg>`;
  }

  host.innerHTML = `
    <section class="group" id="actions">
      <h3>新しい端末の確認</h3>
      <div class="u-event" id="u-event">
        <div>
          <p id="u-state" role="status"></p>
          <h4>MacBook Pro</h4>
          <p>東京　12月9日 02:14 JST</p>
          <a class="u-link" href="#data" id="u-history">この端末の履歴${icon('arrow-down')}</a>
        </div>
        <div class="u-rings">
          <button id="u-review" aria-haspopup="dialog"></button>
        </div>
      </div>
      <dialog id="u-dialog" aria-labelledby="u-question" aria-describedby="u-meta">
        <form method="dialog">
          <h4 id="u-question"></h4>
          <p id="u-meta">MacBook Pro ・ 東京<br>12月9日 02:14 JST</p>
          <div class="u-row">
            <button class="btn secondary">キャンセル</button>
            <button class="btn" id="u-confirm"></button>
          </div>
        </form>
      </dialog>
    </section>

    <section class="group" id="inputs">
      <h3>ログイン通知の設定</h3>
      <form id="u-form" novalidate>
        <div class="u-split">
          <div>
            <label class="sample-label" for="u-name">通知の件名（必須）</label>
            <input class="field" id="u-name" name="subject" value="新しい端末でログイン" required maxlength="32" aria-describedby="u-name-error">
            <p class="u-error" id="u-name-error" role="alert"></p>
            <fieldset>
              <legend class="sample-label">通知の頻度</legend>
              <div class="u-frequency">${['その都度', '1時間ごと', '1日ごと'].map((time, i) =>
                `<label><input type="radio" name="when" value="${time}" ${i ? '' : 'checked'}>${time}</label>`).join('')}</div>
            </fieldset>
          </div>
          <fieldset aria-describedby="u-route-error">
            <legend class="sample-label">通知先（1つ以上）</legend>
            ${[['bell', 'アプリ'], ['mail', 'メール']].map(([symbol, channel], i) =>
              `<label class="u-route">${icon(symbol)}${channel}<input role="switch" type="checkbox" name="route" value="${channel}" ${i ? '' : 'checked'}></label>`).join('')}
            <p class="u-error" id="u-route-error" role="alert"></p>
          </fieldset>
        </div>
        <div class="u-row">
          <button class="btn">${icon('check')}設定を保存</button>
          <button class="u-link" type="reset">変更を取り消す</button>
          <small role="status" id="u-saved"></small>
        </div>
      </form>
    </section>

    <section class="group" id="navigation">
      <h3>端末別のログイン</h3>
      <div class="u-devices">
        <div id="u-list" role="group" aria-label="端末を選択">
          ${devices.map(([name], i) =>
            `<button data-device="${i}" aria-controls="u-selected">${deviceIcon(name)}${name}${icon('chevron-right')}</button>`).join('')}
        </div>
        <div id="u-selected">
          <div role="status">
            <p id="u-os"></p>
            <h4 id="u-device"></h4>
            <p id="u-last"></p>
          </div>
          <a class="u-link" href="#data" id="u-filter">履歴を絞り込む${icon('arrow-down')}</a>
        </div>
      </div>
    </section>

    <section class="group" id="feedback">
      <h3>通知テスト</h3>
      <div class="u-split">
        <div class="u-test">
          <p class="sample-label">保存済みの通知先と頻度</p>
          <p id="u-receivers"></p>
          <button id="u-notify" class="btn">${icon('bell')}テスト通知を表示</button>
          <small class="sample-label">この画面でのみ表示します。</small>
        </div>
        <div class="u-backdrop">
          <div class="u-banner" id="u-banner">
            <img src="mark.svg" width="32" height="32" alt="">
            <div><small>Umbra</small><h4 id="u-subject"></h4><p>MacBook Pro ・ 東京</p></div>
            <button id="u-dismiss" aria-label="テスト通知を閉じる">${icon('close')}</button>
          </div>
          <span class="u-live" role="status" id="u-live"></span>
        </div>
      </div>
    </section>`;

  // The first history entry, this card and the signal example share one receipt.
  let confirmed = false;
  let updateRecord;
  theme.bindStatus = setStatus => { updateRecord = setStatus; };
  function showReceipt() {
    get('event').classList.toggle('is-read', confirmed);
    get('state').textContent = confirmed ? '確認済み' : '未確認のログイン';
    get('review').innerHTML = confirmed ? icon('check') + '未確認に戻す' : icon('shield') + '確認する';
    get('question').textContent = confirmed ? 'このログインを未確認に戻しますか？' : 'このログインを確認済みにしますか？';
    get('confirm').textContent = confirmed ? '未確認に戻す' : '確認済みにする';
  }
  get('review').onclick = () => get('dialog').showModal();
  get('confirm').onclick = () => {
    if (document.body.dataset.scene !== 'signal') document.querySelector('#modes [data-mode="signal"]').click();
    document.getElementById('ack').click();
  };
  document.addEventListener('examplechange', () => {
    if (document.body.dataset.scene !== 'signal') return;
    const next = document.querySelector('.example-card').classList.contains('is-acknowledged');
    if (next === confirmed) return;
    confirmed = next;
    showReceipt();
    updateRecord(0, confirmed ? 2 : 1);
  });
  showReceipt();

  let active = 0;
  const list = get('list').querySelectorAll('button');
  function select(index) {
    active = index;
    list.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
    const [name, os, region, time] = devices[index];
    get('os').textContent = os;
    get('device').textContent = name;
    get('last').textContent = `最終ログイン　${region} ・ ${time} JST`;
  }
  list.forEach((button, i) => { button.onclick = () => select(i); });
  select(active);
  function filterDevice(index) {
    const search = document.querySelector('.rec-search input');
    search.value = devices[index][0];
    document.querySelector('.rec-filters button').click();
  }
  get('history').onclick = () => { select(0); filterDevice(0); };
  get('filter').onclick = () => filterDevice(active);
  theme.onRecordsRender = tbody => {
    for (const line of tbody.querySelectorAll('.rec-name')) {
      line.firstElementChild.innerHTML = deviceIcon(line.lastElementChild.firstChild.textContent);
    }
  };

  const form = get('form');
  const routes = [...form.querySelectorAll('[name="route"]')];
  function options() {
    const data = new FormData(form);
    return { subject: data.get('subject').trim(), when: data.get('when'), channels: data.getAll('route') };
  }
  let saved = options();
  function showSettings() {
    get('receivers').textContent = saved.channels.join('、') + ' ・ ' + saved.when;
    get('subject').textContent = saved.subject;
  }
  function validate() {
    const { subject, channels } = options();
    get('name-error').textContent = subject ? '' : '件名を入力してください。';
    get('name').setAttribute('aria-invalid', !subject);
    get('route-error').textContent = channels.length ? '' : '通知先を選んでください。';
    for (const route of routes) route.setAttribute('aria-invalid', !channels.length);
    return !subject ? get('name') : !channels.length ? routes[0] : null;
  }
  form.oninput = () => {
    get('saved').textContent = '未保存';
    validate();
  };
  form.onsubmit = event => {
    event.preventDefault();
    const invalid = validate();
    if (invalid) return invalid.focus();
    saved = options();
    get('name').value = saved.subject;
    get('saved').textContent = '設定を保存しました';
    showSettings();
  };
  form.onreset = event => {
    event.preventDefault();
    get('name').value = saved.subject;
    form.elements.when.value = saved.when;
    for (const route of routes) route.checked = saved.channels.includes(route.value);
    validate();
    get('saved').textContent = '保存済みの設定に戻しました';
  };
  showSettings();

  const banner = get('banner');
  get('notify').onclick = () => {
    banner.hidden = false;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      banner.animate([{ opacity: 0, transform: 'translateY(-42px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 420, easing: 'cubic-bezier(.17,.84,.33,1)' });
    }
    get('live').textContent = 'テスト通知　' + saved.subject + '　MacBook Pro、東京';
  };
  get('dismiss').onclick = () => {
    banner.hidden = true;
    get('live').textContent = 'テスト通知を閉じました';
    get('notify').focus();
  };
})();
