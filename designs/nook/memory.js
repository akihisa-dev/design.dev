(() => {
  const { nook, boardIcon: icon } = window;
  const records = document.querySelector('#records');
  const find = selector => records.querySelector(selector);
  const scenes = [
    { name: 'ベッドサイド', brightness: 18, kelvin: 2000 },
    { name: '朝の支度', brightness: 85, kelvin: 4200 },
  ];
  const limit = 6;

  document.querySelector('.resources').insertAdjacentHTML('beforeend',
    `<a class="btn secondary" href="memory.css" download="Nook-memory.css">${icon('download')}タイマー・保存 CSS</a>`);
  records.innerHTML = `
    <div class="group" id="feedback">
      <h3>消灯タイマー</h3>
      <form id="nm-timer" novalidate>
        <div class="nm-clock">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="56" pathLength="100"/>
          </svg>
          <small id="nm-caption">設定時間</small>
          <span id="nm-time" role="timer"></span>
        </div>
        <div>
          <div class="nm-options" role="group" aria-label="消灯までの時間">
            ${[5, 15, 30, 60].map(m => `<button type="button" data-minutes="${m}">${m}分</button>`).join('')}
          </div>
          <div class="nm-entry">
            <label for="nm-minutes">時間</label>
            <input class="field" type="number" min="1" max="180" value="30" id="nm-minutes"
              inputmode="numeric" aria-describedby="nm-unit nm-error" required>
            <span id="nm-unit">分</span>
            <button class="btn" id="nm-start" type="submit">${icon('timer')}<span></span></button>
          </div>
          <p id="nm-error" role="alert"></p>
          <p id="nm-status" role="status"></p>
        </div>
      </form>
    </div>
    <div class="group" id="data">
      <h3>マイシーン</h3>
      <div class="nm-shelf">
        <form id="nm-save" novalidate>
          <label for="nm-name">シーン名 <small id="nm-current"></small></label>
          <div class="nm-entry">
            <input class="field" id="nm-name" type="text" placeholder="例　夜の読書" autocomplete="off"
              aria-describedby="nm-name-error nm-note" required>
            <button type="submit" class="btn">${icon('save')}保存</button>
          </div>
          <p id="nm-name-error" role="alert"></p>
          <p id="nm-note"><span></span>このページを開いている間のみ保存</p>
          <p id="nm-message" role="status"></p>
        </form>
        <ul id="nm-scenes" aria-label="保存済みのシーン"></ul>
      </div>
      <dialog id="nm-remove" aria-labelledby="nm-title">
        <form method="dialog">
          <h4 id="nm-title">「<bdi></bdi>」を削除しますか？</h4>
          <div class="nm-entry">
            <button class="btn secondary" type="button" autofocus>キャンセル</button>
            <button class="btn danger" type="submit">削除する</button>
          </div>
        </form>
      </dialog>
    </div>`;

  function validate(field, alert, error = '') {
    field.setAttribute('aria-invalid', Boolean(error));
    alert.textContent = error;
    if (error) field.focus();
    return !error;
  }

  const minutes = find('#nm-minutes');
  const start = find('#nm-start');
  const presets = records.querySelectorAll('[data-minutes]');
  const countdowns = document.querySelectorAll('[data-countdown]');
  const time = find('#nm-time');
  const clock = find('.nm-clock');
  const timerStatus = find('#nm-status');
  let deadline = 0, duration, tick;

  function setMinutes() {
    validate(minutes, find('#nm-error'));
    const value = minutes.validity.valid ? minutes.valueAsNumber : null;
    for (const button of presets) button.setAttribute('aria-pressed', value === +button.dataset.minutes);
    time.textContent = value ? value + '分' : '—';
    clock.style.setProperty('--remaining', value ? ((value - 1) % 60 + 1) / 60 : 0);
  }
  minutes.oninput = setMinutes;
  for (const button of presets) {
    button.onclick = () => {
      minutes.value = button.dataset.minutes;
      setMinutes();
    };
  }

  function setRunning(running) {
    minutes.disabled = running;
    for (const button of presets) button.disabled = running;
    start.classList.toggle('secondary', running);
    start.querySelector('span').textContent = running ? '解除する' : '開始する';
    find('#nm-caption').textContent = running ? '消灯まで' : '設定時間';
    for (const label of countdowns) {
      label.hidden = !running;
      label.textContent = '';
    }
    if (!running) {
      clearTimeout(tick);
      deadline = 0;
      setMinutes();
    }
  }

  // Recompute from the deadline after background tabs or sleep delay a tick.
  function countDown() {
    if (!deadline) return;
    clearTimeout(tick);
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      setRunning(false);
      nook.off();
      timerStatus.textContent = 'タイマーで消灯しました。';
      return;
    }
    const seconds = Math.ceil(remaining / 1000);
    time.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    clock.style.setProperty('--remaining', remaining / duration);
    for (const label of countdowns) label.textContent = '消灯まで ' + time.textContent;
    tick = setTimeout(countDown, remaining - (seconds - 1) * 1000);
  }
  document.addEventListener('visibilitychange', countDown);
  find('#nm-timer').onsubmit = event => {
    event.preventDefault();
    if (deadline) {
      setRunning(false);
      timerStatus.textContent = 'タイマーを解除しました。';
      return;
    }
    if (!nook.get().on) return;
    if (!validate(minutes, find('#nm-error'), minutes.validity.valid ? '' : '1〜180の整数を入力してください。')) return;
    duration = minutes.valueAsNumber * 60000;
    deadline = Date.now() + duration;
    setRunning(true);
    countDown();
    const end = new Date(deadline).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', hour12: false });
    timerStatus.textContent = `消灯予定　${end}`;
  };

  const list = find('#nm-scenes');
  const name = find('#nm-name');
  const message = find('#nm-message');
  const remove = find('#nm-remove');
  const describe = scene => `${scene.brightness}% · ${scene.kelvin.toLocaleString('ja-JP')} K`;
  let selected;
  function sync() {
    const state = nook.get();
    if (!state.on && deadline) setRunning(false);
    if (start.disabled === state.on) {
      timerStatus.textContent = state.on ? '' : '点灯するとタイマーを使えます。';
      start.disabled = !state.on;
    }
    find('#nm-current').textContent = state.on ? describe(state) : '消灯中';
    const full = scenes.length >= limit;
    find('#nm-save button').disabled = full || !state.on;
    find('#nm-note span').textContent = `${scenes.length} / ${limit} 件`;
    message.textContent = full ? '追加するには1件削除してください。' : !state.on ? '点灯すると保存できます。' : '';
    const matches = scene => state.on && scene.brightness === state.brightness && scene.kelvin === state.kelvin;
    if (!scenes.includes(selected) || !matches(selected)) selected = scenes.find(matches);
    scenes.forEach((scene, index) => {
      list.children[index].querySelector('button').setAttribute('aria-pressed', scene === selected);
    });
  }

  function render() {
    list.replaceChildren();
    scenes.forEach((scene, index) => {
      const item = document.createElement('li');
      item.innerHTML = `
        <button class="nm-apply">
          <span class="nm-light" aria-hidden="true"></span>
          <span><bdi></bdi><small>${describe(scene)}</small></span>${icon('check')}
        </button>
        <button class="nm-trash" aria-haspopup="dialog">${icon('trash')}</button>`;
      item.querySelector('bdi').textContent = scene.name;
      item.style.setProperty('--lit', nook.color(scene.kelvin));
      item.style.setProperty('--intensity', scene.brightness / 100);
      const apply = item.querySelector('.nm-apply');
      apply.setAttribute('aria-label', `${scene.name}を適用　${describe(scene)}`);
      apply.onclick = () => {
        selected = scene;
        nook.apply({ brightness: scene.brightness, kelvin: scene.kelvin });
        message.textContent = `「${scene.name}」を適用しました。`;
      };
      const trash = item.querySelector('.nm-trash');
      trash.setAttribute('aria-label', scene.name + 'を削除');
      trash.onclick = () => {
        remove.querySelector('bdi').textContent = scene.name;
        remove.querySelector('form').onsubmit = event => {
          event.preventDefault();
          remove.close();
          scenes.splice(index, 1);
          validate(name, find('#nm-name-error'));
          render();
          message.textContent = `「${scene.name}」を削除しました。`;
          (list.children[index]?.firstElementChild ?? list.lastElementChild?.firstElementChild ?? name).focus();
        };
        remove.showModal();
      };
      list.append(item);
    });
    sync();
  }
  remove.querySelector('button').onclick = () => remove.close();
  name.oninput = () => validate(name, find('#nm-name-error'));
  find('#nm-save').onsubmit = event => {
    event.preventDefault();
    const state = nook.get();
    if (!state.on || scenes.length >= limit) return;
    const title = name.value.trim();
    const error = !title || [...title].length > 16 ? 'シーン名は1〜16文字で入力してください。'
      : scenes.some(scene => scene.name === title) ? '同じ名前が使われています。別の名前を入力してください。' : '';
    if (!validate(name, find('#nm-name-error'), error)) return;
    selected = { name: title, brightness: state.brightness, kelvin: state.kelvin };
    scenes.unshift(selected);
    name.value = '';
    render();
    message.textContent = `「${title}」を保存しました。` + (scenes.length === limit ? `上限の${limit}件です。` : '');
  };
  setRunning(false);
  render();
  document.addEventListener('nookchange', sync);
})();
