const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const icons = {
  開始: 'M6 3L21 12 6 21Z',
  一時停止: 'M8 3V21M16 3V21',
  リセット: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  追加: 'M12 3V21M3 12H21'
};
function symbol(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="'+icons[name]+'"/></svg>';
}
for (const name of Object.keys(icons)) {
  $('#symbols').insertAdjacentHTML('beforeend','<div>'+symbol(name)+name+'</div>');
}
function palette() {
  $('#colors').replaceChildren();
  for (const [key,label] of Object.entries({paper:'背景',mist:'選択面',line:'区切り',muted:'補足',ink:'本文',error:'エラー'})) {
    const hex = getComputedStyle(root).getPropertyValue('--'+key).trim();
    $('#colors').insertAdjacentHTML('beforeend','<div><i style="background:'+hex+'"></i>'+label+'<br><small>'+hex.toUpperCase()+'</small></div>');
  }
}
palette();
if (parent !== window) {
  const origin = location.protocol === 'file:' ? '*' : location.origin;
  window.addEventListener('message', event => {
    if (event.source !== parent || (origin !== '*' && event.origin !== origin)) return;
    root.classList.toggle('dark', event.data?.boardTheme === 'dark');
    palette();
  });
  parent.postMessage({boardReady:true},origin);
}
function highlight() {
  const links = [...document.querySelectorAll('nav a')];
  const current = root.scrollHeight - scrollY <= innerHeight+2 ? links.at(-1) :
    links.findLast(a => $(a.hash).getBoundingClientRect().top <= $('nav').offsetHeight+55);
  for (const a of links) {
    if (a === current) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
addEventListener('scroll',highlight);
highlight();

let duration = 25*60000;
let left = duration;
let deadline = 0;
let interval;
function display() {
  const seconds = Math.ceil(left/1000);
  $('[role=timer]').textContent = [Math.floor(seconds/60),seconds%60].map(v=>String(v).padStart(2,'0')).join(':');
  $('#clock').style.setProperty('--remaining',left/duration*100+'%');
}
function update() {
  const locked = !!deadline || (left > 0 && left < duration);
  $('#state').textContent = deadline ? '計測中' : locked ? '一時停止中' : left ? '開始前' : '完了';
  $('#start').innerHTML = deadline ? symbol('一時停止')+'一時停止' : symbol('開始')+(locked?'再開':'開始');
  $('#reset').disabled = !locked && left === duration;
  for (const button of document.querySelectorAll('.panel .times button,.task,#add')) button.disabled = locked;
  display();
}
function stop() {
  clearInterval(interval);
  deadline = 0;
  update();
}
function tick() {
  left = Math.max(0,deadline-Date.now());
  if (!left) stop();
  else display();
}
$('#start').onclick = () => {
  if (deadline) {
    tick();
    stop();
    return;
  }
  deadline = Date.now()+(left || duration);
  interval = setInterval(tick,200);
  tick();
  update();
};
$('#reset').onclick = () => {
  left = duration;
  stop();
};
$('#toggle').onclick = event => {
  event.currentTarget.textContent = event.currentTarget.textContent === '開始' ? '一時停止' : '開始';
};
function select(button) {
  for (const item of button.parentElement.children) item.setAttribute('aria-pressed',item === button);
}
for (const group of document.querySelectorAll('.times')) {
  for (const minutes of [10,25,45]) {
    const button = document.createElement('button');
    button.textContent = minutes+'分';
    button.setAttribute('aria-pressed',minutes === 25);
    button.onclick = () => {
      select(button);
      if (!group.closest('.panel')) return;
      duration = left = minutes*60000;
      update();
    };
    group.append(button);
  }
}
function task(name) {
  const button = document.createElement('button');
  button.className = 'task';
  button.textContent = name;
  button.onclick = () => {
    select(button);
    left = duration;
    update();
  };
  $('#tasks').append(button);
  select(button);
}
task('図版を整理する');
task('原稿を読み返す');
update();
const dialog = $('dialog');
const input = $('input');
$('#add').onclick = () => dialog.showModal();
$('#cancel').onclick = () => dialog.close();
$('form').onsubmit = event => {
  event.preventDefault();
  const name = input.value.trim();
  if (!name) {
    $('#error').textContent = '作業名を入力してください。';
    input.setAttribute('aria-invalid','true');
    input.focus();
    return;
  }
  task(name);
  $('#notice').textContent = '画面例に追加しました。';
  input.value = '';
  dialog.close();
  $('#example').scrollIntoView();
  $('#tasks').lastChild.focus({preventScroll:true});
};
dialog.onclose = input.oninput = () => {
  $('#error').textContent = '';
  input.removeAttribute('aria-invalid');
};
