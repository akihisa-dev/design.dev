const all = selector => document.querySelectorAll(selector);
const one = selector => document.querySelector(selector);
const palette = [...papers,'#F43832','#FFAEAE','#FFC445','#26B4CF','#347968'];
const names = ['群青','生成り','紫黒','朱赤','桃','金','空','常緑'];
palette.forEach((color,i)=>{
  one('.swatches').insertAdjacentHTML('beforeend',
    `<div><div style="background:${color}"></div>${names[i]}<br>${color}</div>`);
});
const shapes = {
  保存:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  戻す:'M4 10a8 8 0 1 1 2 8M4 4v6h6',
  選択:'M3 12l6 6L21 5',
  花柄:'M12 8C5 -3 0 12 8 12c-11 7 4 12 4 4 7 11 12-4 4-4 11-7-4-12-4-4ZM12 11v2'
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${shapes[name]}"/></svg>`;
}
for(const name in shapes) one('#icons .row').insertAdjacentHTML('beforeend',`<span>${icon(name)}${name}</span>`);
const defaults = ['Thank you','いつもありがとう'];
const values = [...defaults];
let paper = 0;
const cache = [];
function draw(canvas, index, lines) {
  const c = canvas.getContext('2d');
  cache[index] ??= bouquet(index, 1721+index);
  c.drawImage(cache[index],0,0);
  c.fillStyle = papers[index===1 ? 0 : 1];
  c.textAlign='center';
  c.textBaseline='middle';
  c.font='italic 139px Georgia, serif';
  c.fillText(lines[0],720,454,810);
  c.font='44px "Yu Mincho", serif';
  c.fillText(lines[1],720,590,780);
  canvas.setAttribute('aria-label',names[index]+'の花のカード　'+lines.join('　'));
}
draw(one('header canvas'),0,['Hanairo','花 の 便 り']);
function notice(message) {
  for(const status of all('[role=status]')) status.textContent=message;
}
function render() {
  notice('');
  const invalid = values.map((value,i)=> !value.trim() || [...value].length>[14,18][i]);
  for(const field of all('input')) {
    const i=Number(field.dataset.line);
    if(field.value!==values[i]) field.value=values[i];
    field.setAttribute('aria-invalid',invalid[i]);
    field.nextElementSibling.textContent=invalid[i] ? '1〜'+[14,18][i]+'文字で入力してください' : '';
  }
  for(const button of all('[data-save]')) button.disabled=invalid.some(Boolean);
  for(const button of all('[data-paper]')) button.setAttribute('aria-pressed',Number(button.dataset.paper)===paper);
  one('output').textContent=names[paper]+'　／　1440 × 960 px　／　PNG';
  draw(one('.editor canvas'),paper,values.map((s,i)=>[...s].slice(0,[14,18][i]).join('')));
}
for(const group of all('.patterns')) {
  group.innerHTML=papers.map((color,i)=>`<button data-paper="${i}"><i style="background:${color}">${icon('選択')}</i>${names[i]}</button>`).join('');
  group.onclick=e=>{
    const button=e.target.closest('button');
    if(button) {paper=Number(button.dataset.paper);render()}
  };
}
for(const [id,group] of [...all('.fields')].entries()) {
  group.innerHTML=['見出し（14文字まで）','ひと言（18文字まで）'].map((label,i)=>
    `<label>${label}<input data-line="${i}" aria-describedby="error${id}${i}"><span id="error${id}${i}" role="alert"></span></label>`).join('');
  group.oninput=e=>{values[e.target.dataset.line]=e.target.value;render()};
}
const dialog=one('dialog');
for(const button of all('[data-reset]')) {
  button.insertAdjacentHTML('afterbegin',icon('戻す'));
  button.onclick=()=>{dialog.returnValue='';dialog.showModal()};
}
dialog.onclose=()=>{
  if(dialog.returnValue!=='ok') return;
  paper=0;
  values.splice(0,2,...defaults);
  render();
  notice('群青のカードに戻しました。');
};
for(const button of all('[data-save]')) {
  button.insertAdjacentHTML('afterbegin',icon('保存'));
  button.onclick=()=>{
    const link=document.createElement('a');
    link.href=one('.editor canvas').toDataURL();
    link.download='hanairo.png';
    link.click();
    notice('hanairo.png のダウンロードを開始しました。');
  };
}
const mode=one('#mode');
function setDark(on) {
  document.body.classList.toggle('dark',on);
  mode.setAttribute('aria-pressed',on);
}
mode.onclick=()=>{
  setDark(!document.body.classList.contains('dark'));
  parent.postMessage({boardTheme:document.body.classList.contains('dark')?'dark':'light'},'*');
};
window.addEventListener('message',e=>{
  if(e.source===parent && e.data?.boardTheme) setDark(e.data.boardTheme==='dark');
});
parent.postMessage({boardReady:true},'*');
render();
