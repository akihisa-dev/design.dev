const scenes = [
  ['光環', 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M1 17Q11 16 23 7'],
  ['夕映', 'M2 15h20M5 15a7 7 0 0 1 14 0M7 19h10M12 2v3'],
  ['白夜', 'M12 2v20M2 12h20M5 5l14 14M5 19 19 5']
];
function symbol([name, path]) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${name}`;
}
document.querySelector('nav').innerHTML = [...document.querySelectorAll('section')].map(section =>
  `<a href="#${section.id}">${section.querySelector('h2').textContent}</a>`).join('');
document.querySelector('.symbols').innerHTML = scenes.map(scene => `<span>${symbol(scene)}</span>`).join('');
const colors = {背景:'#101214', 操作面:'#1C2024', 本文:'#F4F6FA', 選択:'#B6D4F2', 確定:'#FF684B'};
document.querySelector('.colors').innerHTML = Object.entries(colors).map(([name, color]) =>
  `<div><i style="background:${color}"></i>${name}<small>${color}</small></div>`).join('');

function setup(editor) {
  editor.append(document.querySelector('template').content.cloneNode(true));
  const find = selector => editor.querySelector(selector);
  const preview = editor.parentElement.querySelector(':scope > .projection');
  const [angle, light] = editor.querySelectorAll('input');
  const [degrees, percent] = editor.querySelectorAll('output');
  const dialog = find('dialog');
  let scene = 0;
  let applied;
  const description = () => scenes[scene][0] + ' ' + degrees.value + ' / ' + percent.value;
  function render() {
    editor.querySelectorAll('.choices button').forEach((button, i) => button.setAttribute('aria-pressed', i === scene));
    degrees.value = angle.value.replace('-', '−') + '°';
    percent.value = light.value + '%';
    angle.setAttribute('aria-valuetext', degrees.value);
    light.setAttribute('aria-valuetext', percent.value);
    if (preview) {
      preview.style.setProperty('--angle', angle.value + 'deg');
      preview.style.setProperty('--light', light.value / 80);
      preview.style.setProperty('--tone', ['saturate(1)','sepia(.85) saturate(2.6) hue-rotate(-30deg)','grayscale(1)'][scene]);
      preview.querySelector('span').textContent = scenes[scene][0];
    }
    applied ??= description();
    find('.save').disabled = applied === description();
    find('[role=status]').textContent = (find('.save').disabled ? '適用済み' : '未適用') + ' · ' + description();
  }
  scenes.forEach((item, i) => {
    const button = document.createElement('button');
    button.innerHTML = symbol(item);
    button.onclick = () => { scene = i; render(); };
    find('.choices').append(button);
  });
  editor.oninput = render;
  find('.reset').onclick = () => {
    scene = 0;
    angle.value = angle.defaultValue;
    light.value = light.defaultValue;
    render();
  };
  find('.save').onclick = () => {
    dialog.returnValue = '';
    find('dialog p').textContent = description();
    dialog.showModal();
  };
  dialog.onclose = () => {
    if (dialog.returnValue === 'ok') {
      applied = description();
      render();
      find('.choices [aria-pressed=true]').focus({preventScroll:true});
    }
  };
  render();
}
document.querySelectorAll('.editor').forEach(setup);
