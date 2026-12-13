const $ = selector => document.querySelector(selector);
const lights = ['昼', '夕暮れ', '月夜'];
const icons = [
  'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M19 19l-1.4-1.4M5 19l1.4-1.4M19 5l-1.4 1.4',
  'M2 16h20M6 20h12M6 16a6 6 0 0 1 12 0M12 4v2M4 8l1.5 1.5M20 8l-1.5 1.5',
  'M15 3a9 9 0 1 0 6 13A10 10 0 0 1 15 3Z'
].map((path,i) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'+lights[i]);
$('#icons .row').innerHTML = icons.map(icon => '<span>'+icon+'</span>').join('');

function choices(parent, start, change) {
  const group = $(parent+' .choices');
  function select(index) {
    for (const button of group.children) button.setAttribute('aria-pressed', button.value == index);
    change(index);
  }
  icons.forEach((icon,i) => {
    if (i < start) return;
    const button = document.createElement('button');
    button.value = i;
    button.innerHTML = icon;
    button.onclick = () => select(i);
    group.append(button);
  });
  select(1);
  return select;
}

const skies = [...$('#sky').children];
choices('header',0,index => skies.forEach((image,i) => {
  image.classList.toggle('on',i === index);
  image.hidden = false;
  image.setAttribute('aria-hidden',i !== index);
}));
const direction = choices('#navigation',0,i => {
  $('#direction').textContent = ['右上からの直射光','右奥からの夕日','左奥からの月光'][i];
});

function swap(reversed) {
  $('#order').textContent = reversed ? '夕暮れ ／ 昼' : '昼 ／ 夕暮れ';
  $('#undo').disabled = !reversed;
}
$('#flip').onclick = () => swap($('#undo').disabled);
$('#undo').onclick = () => swap(false);
const width = $('#inputs input');
width.setAttribute('aria-describedby','error');
function applyWidth() {
  const valid = width.validity.valid;
  width.setAttribute('aria-invalid',!valid);
  $('#error').textContent = valid ? '' : '0〜100の整数で指定してください。';
  if (valid) $('.meter div').style.width = width.valueAsNumber+'%';
  else width.focus();
}
$('#inputs form').onsubmit = event => {
  event.preventDefault();
  applyWidth();
};
$('#reset').onclick = () => {
  $('#notice').textContent = '';
  $('dialog').returnValue = '';
  $('dialog').showModal();
};
$('dialog').onclose = () => {
  if ($('dialog').returnValue !== 'ok') return;
  width.value = 50;
  applyWidth();
  direction(1);
  swap(false);
  $('#notice').textContent = '初期値に戻しました';
};

const slider = $('.compare input');
let light;
function compare() {
  const left = slider.valueAsNumber;
  $('.compare').style.setProperty('--split',left+'%');
  $('output').textContent = '昼 '+left+'% ／ '+light+' '+(100-left)+'%';
  slider.setAttribute('aria-valuetext',$('output').textContent);
  $('#center').disabled = left === 50;
}
choices('#example',1,i => {
  light = lights[i];
  $('#right').src = skies[i].src;
  $('#right').alt = skies[i].alt;
  compare();
});
slider.oninput = compare;
$('#center').onclick = () => {
  slider.value = 50;
  compare();
  slider.focus();
};
window.addEventListener('message',event => {
  if (event.source === parent && event.data?.boardTheme) {
    document.documentElement.classList.toggle('dark',event.data.boardTheme === 'dark');
  }
});
if (parent !== window) parent.postMessage({boardReady:true},'*');
