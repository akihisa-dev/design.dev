const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const icons = {
  開始:'M6 4 20 12 6 20Z',
  一時停止:'M8 5v14M16 5v14',
  リセット:'M4 10a8 8 0 1 1 2 8M4 4v6h6',
};
function icon(name) {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
}
for (const name of Object.keys(icons)) {
  one('#icons .row').insertAdjacentHTML('beforeend', `<button aria-label="${name}のSVGをコピー">${icon(name)}${name}</button>`);
}
for (const [name,hex] of Object.entries({
  星空:'010204', 地色:'060B13', 境界:'42536B', 操作:'ABD5FF', 注意:'FFB59E', 文字:'F2F6FC',
})) {
  one('#colors').insertAdjacentHTML('beforeend', `<button aria-label="${name} #${hex} をコピー"><i style="background:#${hex}"></i>${name}　#${hex}</button>`);
}
for (const button of all('#icons button,#colors button')) {
  button.onclick = async () => {
    const svg = button.querySelector('svg');
    const data = svg ? svg.outerHTML : button.textContent.slice(-7);
    const output = button.closest('section').querySelector('output');
    try {
      await navigator.clipboard.writeText(data);
      output.textContent = button.textContent + ' をコピーしました';
    } catch {
      output.textContent = '選択してコピーしてください　' + data;
    }
  };
}
window.addEventListener('message', event => {
  if (event.source === parent && event.origin === location.origin && event.data?.boardTheme) {
    document.body.classList.toggle('dark', event.data.boardTheme === 'dark');
  }
});
if (parent !== window) parent.postMessage({boardReady:true}, location.protocol === 'file:' ? '*' : location.origin);

const field = one('input');
const dialog = one('dialog');
let exhale = 6;
let state = 'ready';
let elapsed = 0;
let startTime;
let frame;
const duration = () => (4 + exhale) * field.valueAsNumber;
function updateText(selector, value) {
  for (const node of all(selector)) {
    if (node.textContent !== value) node.textContent = value;
  }
}

function paint() {
  const total = duration();
  const remaining = Math.ceil(total - elapsed);
  const period = 4 + exhale;
  const within = elapsed % period;
  const inhale = within < 4;
  const amount = inhale ? within / 4 : (period - within) / exhale;
  const phase = {ready:'準備', paused:'一時停止', done:'完了', running:inhale ? '吸う' : '吐く'};
  updateText('.phase', phase[state]);
  updateText('.clock', field.validity.valid
    ? [Math.floor(remaining / 60), remaining % 60].map(n => String(n).padStart(2,'0')).join(':')
    : '–:––');
  updateText('.cycles', field.validity.valid ? Math.floor(elapsed / period) + ' / ' + field.value + ' 回' : '');
  one('progress').max = total || 1;
  one('progress').value = elapsed;
  one('.orb').style.setProperty('--scale', state === 'ready' ? 1 : .82 - .18 * Math.cos(Math.PI * amount));
}

function refresh() {
  const locked = state === 'running' || state === 'paused';
  const invalid = !field.validity.valid;
  field.disabled = locked;
  field.setAttribute('aria-invalid',invalid);
  one('#error').textContent = invalid ? '1〜12の整数を入力してください。' : '';
  one('#rounds').textContent = invalid ? '未設定' : field.value + ' 回';
  one('#minus').disabled = locked || field.valueAsNumber <= 1;
  one('#plus').disabled = locked || field.valueAsNumber >= 12;
  for (const button of all('[data-out]')) {
    button.disabled = locked;
    button.setAttribute('aria-pressed',Number(button.dataset.out) === exhale);
  }
  const action = {running:'一時停止', paused:'再開', ready:'開始', done:'もう一度'}[state];
  for (const button of all('.toggle')) {
    button.disabled = invalid;
    button.innerHTML = icon(state === 'running' ? '一時停止' : '開始') + action;
  }
  for (const button of all('.reset')) button.disabled = state === 'ready';
  one('#message').textContent = invalid ? '回数を確認してください' : {
    ready:'開始できます', running:'計測中', paused:'一時停止中', done:'すべての呼吸が終わりました',
  }[state];
  paint();
}

function reset() {
  cancelAnimationFrame(frame);
  elapsed = 0;
  state = 'ready';
  refresh();
}
function tick() {
  elapsed = Math.min(duration(), (performance.now() - startTime) / 1000);
  if (elapsed >= duration()) {
    state = 'done';
    refresh();
    return;
  }
  paint();
  frame = requestAnimationFrame(tick);
}
function toggle() {
  if (state === 'running') {
    cancelAnimationFrame(frame);
    state = 'paused';
    refresh();
  } else {
    if (state === 'done') elapsed = 0;
    state = 'running';
    startTime = performance.now() - elapsed * 1000;
    refresh();
    tick();
  }
}
function confirmReset(defaults) {
  const running = state === 'running';
  if (running) toggle();
  one('#question').textContent = defaults ? '初期設定に戻しますか？' : '計測をリセットしますか？';
  one('#detail').textContent = defaults ? '計測を消去し、吸う4秒・吐く6秒の6回に戻します。' : 'ペースと回数を残して、最初に戻ります。';
  dialog.returnValue = '';
  dialog.onclose = () => {
    if (dialog.returnValue === 'yes') {
      if (defaults) {
        field.value = 6;
        exhale = 6;
      }
      reset();
    } else if (running) toggle();
  };
  dialog.showModal();
}
for (const row of all('.controls')) {
  row.innerHTML = `<button class="toggle primary"></button><button class="reset">${icon('リセット')}リセット</button>`;
  row.firstElementChild.onclick = toggle;
  row.lastElementChild.onclick = () => confirmReset(false);
}
for (const row of all('.pace')) {
  for (const seconds of [4,6]) {
    const button = document.createElement('button');
    button.dataset.out = seconds;
    button.textContent = '吸う4秒・吐く' + seconds + '秒';
    button.onclick = () => {
      exhale = seconds;
      reset();
    };
    row.append(button);
  }
}
field.oninput = reset;
one('#clear').onclick = () => confirmReset(true);
one('#plus').onclick = () => { field.stepUp(); reset(); };
one('#minus').onclick = () => { field.stepDown(); reset(); };
refresh();
