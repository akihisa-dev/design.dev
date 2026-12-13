const $ = selector => document.querySelector(selector);
window.addEventListener('message', event => {
  if (event.source === parent && event.origin === location.origin && event.data?.boardTheme)
    document.body.classList.toggle('dark', event.data.boardTheme === 'dark');
});
paint($('header canvas'), 49);
const colors = ['140D25 黒紫・本文','39376A 藍・陰影','7773B9 藤・反射','FF1746 朱・選択線','F4E9E9 薄桜・背景'];
for (const item of colors) {
  const [hex,name] = item.split(' ');
  $('#colors').insertAdjacentHTML('beforeend', '<div><i style="background:#'+hex+'"></i>'+name+'<samp>#'+hex+'</samp></div>');
}
const paths = {
  スマホ:'M6 2h12v20H6zM10 19h4',
  PC:'M3 4h18v13H3zM12 17v4M7 21h10',
  ワイド:'M1 5h22v12H1zM12 17v4M7 21h10',
  保存:'M12 2v13m-6-6 6 6 6-6M3 15v6h18v-6',
  変更:'M3 8C9 -5 15 21 21 8M3 16C9 3 15 29 21 16'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
}
for (const name of Object.keys(paths))
  $('#icons .row').insertAdjacentHTML('beforeend','<span>'+icon(name)+name+'</span>');
$('#save').insertAdjacentHTML('afterbegin',icon('保存'));
$('#shift').insertAdjacentHTML('afterbegin',icon('変更'));

const sizes = {スマホ:[1080,2340], PC:[1920,1080], ワイド:[3440,1440]};
const preview = $('.stage canvas');
const range = $('input[type=range]');
const number = $('input[type=number]');
const result = $('#result');
let variant = 0;
let device = 'PC';
function draw() {
  const [w,h] = sizes[device];
  preview.height = 640;
  preview.width = Math.round(640*w/h);
  paint(preview, +range.value, variant);
  $('output').value = range.value + '%';
  result.textContent = '';
}
function select(name) {
  device = name;
  document.querySelectorAll('.formats button').forEach(button => {
    button.setAttribute('aria-pressed', button.textContent === name);
  });
  document.querySelectorAll('#data samp,.tools samp').forEach(label => {
    label.textContent = name + '　' + sizes[name].join(' × ') + ' px';
  });
  draw();
}
for (const bar of document.querySelectorAll('.formats')) {
  for (const name of Object.keys(sizes)) {
    const button = document.createElement('button');
    button.innerHTML = icon(name) + name;
    button.onclick = () => select(name);
    bar.append(button);
  }
}
function validate() {
  const valid = number.validity.valid;
  number.setAttribute('aria-invalid', !valid);
  $('#hint').textContent = valid ? '30〜70 の整数' : '30〜70 の整数を入力してください';
  if (valid) {
    range.value = number.value;
    draw();
  }
}
number.oninput = validate;
range.oninput = () => {
  number.value = range.value;
  validate();
};
$('#shift').onclick = () => {
  variant = (variant + 1) % 6;
  draw();
  result.textContent = '流れ ' + (variant + 1) + ' / 6';
};
const modal = $('dialog');
for (const button of document.querySelectorAll('.reset')) {
  button.onclick = () => {
    modal.returnValue = '';
    $('dialog p').textContent = 'PC、中心 50%、最初の流れに戻ります。';
    modal.onclose = () => {
      if (modal.returnValue !== 'yes') return;
      variant = 0;
      number.value = range.value = 50;
      select('PC');
      validate();
      (button.closest('article') ? $('#feedback span') : result).textContent = '初期値に戻しました';
    };
    modal.showModal();
  };
}
$('#save').onclick = () => {
  const file = document.createElement('canvas');
  [file.width,file.height] = sizes[device];
  paint(file,+range.value,variant);
  const save = $('#save');
  save.disabled = true;
  result.textContent = 'PNGを作成中…';
  file.toBlob(blob => {
    save.disabled = false;
    if (!blob) {
      result.textContent = '作成できませんでした。もう一度お試しください。';
      return;
    }
    const link = document.createElement('a');
    link.download = 'flux-'+file.width+'x'+file.height+'.png';
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    result.textContent = link.download + ' を作成しました';
  });
};
select(device);
