const one = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const frames = [
  ['dusk', '18:42', '夕日と川沿いのビル群'],
  ['night', '21:08', '月明かりに浮かぶ街と川面'],
  ['dawn', '05:36', '朝霧の向こうの街並み']
];
const icon = name => '<svg aria-hidden="true"><use href="icons.svg#' + name + '"/></svg>';
for (const [name, label] of Object.entries({frame:'表示', add:'追加', pick:'選択済み', strip:'掲載順'})) {
  one('#icons .row').insertAdjacentHTML('beforeend', '<div class="line">' + icon(name) + label + '</div>');
}

let current = 0;
const order = [0, 1];
for (const group of all('.switch')) {
  frames.forEach(([file, time, desc], index) => {
    const button = document.createElement('button');
    button.innerHTML = '<img alt="" src="' + file + '.jpg">' + time;
    button.setAttribute('aria-label', time + ' ' + desc);
    button.onclick = () => select(index);
    group.append(button);
  });
}

function select(index) {
  current = index;
  for (const image of all('.scene')) {
    image.src = frames[index][0] + '.jpg';
    image.alt = frames[index][2];
  }
  for (const group of all('.switch')) {
    [...group.children].forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  }
  update();
}

function update(message = '') {
  const pos = order.indexOf(current);
  for (const button of all('.pick')) {
    button.innerHTML = pos < 0 ? icon('add') + '掲載順に追加' : icon('pick') + '掲載順から外す';
  }
  one('#earlier').disabled = pos <= 0;
  one('#later').disabled = pos < 0 || pos === order.length - 1;
  for (const button of all('.clear')) button.disabled = !order.length;
  one('meter').value = order.length;
  one('#data span').textContent = order.length + ' / 3 枚を選択';
  for (const output of all('output')) output.textContent = message || frames[current][1] +
    (pos < 0 ? ' 未選択' : ' 掲載順 ' + (pos + 1) + ' 枚目');
  const list = one('ol');
  if (!order.length) list.textContent = '写真を追加してください';
  else if (list.children.length !== order.length) list.replaceChildren();
  order.forEach((index, i) => {
    let item = list.children[i];
    if (!item) {
      item = document.createElement('li');
      item.append(document.createElement('button'));
      list.append(item);
    }
    const button = item.firstChild;
    button.innerHTML = icon('pick') + (i + 1) + '　' + frames[index][1];
    button.setAttribute('aria-pressed', index === current);
    button.onclick = () => select(index);
  });
}

for (const button of all('.pick')) button.onclick = () => {
  const pos = order.indexOf(current);
  if (pos < 0) order.push(current);
  else order.splice(pos, 1);
  update();
};
function move(delta) {
  const pos = order.indexOf(current);
  order.splice(pos, 1);
  order.splice(pos + delta, 0, current);
  update();
  if (document.activeElement === document.body || document.activeElement.disabled) {
    one(delta > 0 ? '#earlier' : '#later').focus();
  }
}
one('#earlier').onclick = () => move(-1);
one('#later').onclick = () => move(1);
const dialog = one('dialog');
for (const button of all('.clear')) button.onclick = () => dialog.showModal();
one('#cancel').onclick = () => dialog.close();
one('#confirm').onclick = () => {
  dialog.close();
  const group = document.activeElement.closest('.editor') || one('#components');
  order.length = 0;
  update('選択を解除しました');
  group.querySelector('.pick').focus();
};
one('form').onsubmit = event => {
  event.preventDefault();
  const field = one('input');
  const title = field.value.trim();
  const invalid = !title || [...title].length > 20;
  field.setAttribute('aria-invalid', invalid);
  one('#error').textContent = invalid ? '1〜20文字で入力してください。' : '画面例のシリーズ名を変更しました。';
  if (invalid) field.focus();
  else one('.editor strong').textContent = title;
};
select(0);
window.addEventListener('message', event => {
  if (event.source !== parent || event.origin !== location.origin) return;
  if (['dark','light'].includes(event.data?.boardTheme)) document.body.className = event.data.boardTheme;
});
if (parent !== window) parent.postMessage({boardReady:true}, location.protocol === 'file:' ? '*' : location.origin);
