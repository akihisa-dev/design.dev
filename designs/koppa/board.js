const $ = selector => document.querySelector(selector);
const names = {
  五色: ['朱','常磐','山吹','瑠璃','白木'],
  青藍: ['紺','藍','浅葱','水','薄氷'],
  若葉: ['深緑','常磐','青竹','若草','芽吹'],
  白木: ['栗','胡桃','楢','杉','桐']
};
const icons = {
  積む:'M3 16l9 5 9-5M3 12l9 5 9-5M12 3v10M7 8h10',
  戻す:'M9 4L3 10l6 6M3 10h11a6 6 0 010 12',
  全て外す:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  選択:'M3 12l6 6L21 5'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
$('#art').innerHTML = illustration(paints.五色,5,true);
$('#swatches').innerHTML = [...paints.五色,'#272923','#F7F4EB'].map((color,i)=>
  `<div><i style="background:${color}"></i>${[...names.五色,'墨・本文','生成・背景'][i]}<code>${color}</code></div>`).join('');
$('#sizes').innerHTML = ['間隔','アイコン','操作高','段落間'].map((name,i)=>{
  const size = [8,20,48,64][i];
  return `<div><i style="width:${size}px"></i>${name}　${size}px</div>`;
}).join('');
$('#symbols').innerHTML = Object.keys(icons).map(name=>'<div>'+icon(name)+name+'</div>').join('');
for (const button of document.querySelectorAll('button')) {
  if (icons[button.textContent]) button.insertAdjacentHTML('afterbegin',icon(button.textContent));
}
function options(id, labels, select) {
  const root = $(id);
  labels.forEach((name,i)=>{
    const button = document.createElement('button');
    button.textContent = name;
    button.onclick = ()=>select(i);
    root.append(button);
  });
  return selected => Array.from(root.children).forEach((button,i)=>button.setAttribute('aria-pressed',i===selected));
}
const dialog = $('dialog');
function confirmChange(title, apply) {
  $('dialog h3').textContent = title;
  dialog.returnValue = '';
  dialog.onclose = ()=>{ if(dialog.returnValue==='ok') apply(); };
  dialog.showModal();
}

const input = $('input');
function countDemo(value) {
  input.value = value;
  const valid = input.validity.valid;
  input.setAttribute('aria-invalid',!valid);
  $('#error').value = valid ? '' : '1〜5の整数を入力してください。';
  $('#add').disabled = !valid || value>=5;
  $('#undo').disabled = !valid || value<=1;
  $('#quantity').value = valid ? value+' 段' : '入力待ち';
  $('#meter').innerHTML = valid ? '<meter min="0" max="5" aria-label="段数" value="'+value+'"></meter> '+value+' / 5 段' : '未設定';
  $('#notice').value = '';
}
input.oninput = ()=>countDemo(input.value);
$('#add').onclick = ()=>countDemo(+input.value+1);
$('#undo').onclick = ()=>countDemo(+input.value-1);
$('#clear').onclick = ()=>confirmChange('3段に戻しますか？',()=>{
  countDemo(3);
  $('#notice').value = '3段に戻しました。';
});
countDemo(3);
const tabs = options('#tabs',['下段','中段','上段'],i=>{
  tabs(i);
  $('#position').value = ['土台の木片','中央の木片','頂上の木片'][i];
});
$('#tabs button').click();

let set = '五色', choice = 3, pieces = [0,1,2];
const sets = options('#sets',Object.keys(paints),i=>{
  set = Object.keys(paints)[i];
  sets(i);
  render();
});
const choices = options('#choices',names.五色,i=>{ choice=i; render(); });
function render() {
  choices(choice);
  Array.from($('#choices').children).forEach((button,i)=>{
    button.innerHTML = '<i style="background:'+paints[set][i]+'">'+(choice===i?icon('選択'):'')+'</i>'+names[set][i];
  });
  $('#stack').innerHTML = illustration(pieces.map(i=>paints[set][i]),pieces.length,false);
  const order = pieces.length ? '下から '+pieces.map(i=>names[set][i]).join('・') : '最初の木片を選んでください';
  $('#stack').setAttribute('aria-label',order);
  $('#order').value = pieces.length+' / 5 段　'+order;
  $('#place').disabled = pieces.length===5;
  $('#remove').disabled = $('#reset').disabled = !pieces.length;
}
$('#place').onclick = ()=>{
  pieces.push(choice);
  choice=(choice+1)%5;
  render();
};
$('#remove').onclick = ()=>{ choice=pieces.pop(); render(); };
$('#reset').onclick = ()=>confirmChange('木片を全て外しますか？',()=>{
  pieces=[]; choice=0; render();
});
sets(0);
render();
window.addEventListener('message',event=>{
  if(event.source===parent && event.data?.boardTheme)
    document.documentElement.classList.toggle('dark',event.data.boardTheme==='dark');
});
if(parent!==window) parent.postMessage({boardReady:true},location.protocol==='file:'?'*':location.origin);
