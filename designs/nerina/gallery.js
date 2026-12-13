const get = selector => document.querySelector(selector);
const names = ['珊瑚の芍薬', '青いアネモネ', '朱のポピー'];
const fish = ['水色', '橙色', '金色'];
const icons = {
  前へ:'M21 12H3M11 4l-8 8 8 8', 次へ:'M3 12h18M13 4l8 8-8 8',
  追加:'M12 2v20M2 12h20', 選択済み:'M2 12l7 7L22 5'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
get('#icons .row').innerHTML = Object.keys(icons).map(name=>`<span>${icon(name)} ${name}</span>`).join('');
document.querySelectorAll('[data-icon]').forEach(button=>button.innerHTML=icon(button.dataset.icon));
get('#colors').innerHTML = [
  ['Depth','070F13','作品背景'],['Lagoon','183C42','本文・主要操作'],['Mist','97C5C5','暗色の補足'],
  ['Coral','FFAB91','暗色の選択'],['Pearl','F8EDDB','作品名'],['Clay','922F20','明色のエラー']
].map(([name,hex,use])=>`<div><i style="background:#${hex}"></i>${name} · ${use}<code>#${hex}</code></div>`).join('');

let current = 0;
let order = [];
let position = 0;
const input = get('input');
const choices = names.map((name,i)=>{
  const pick = document.createElement('button');
  pick.textContent = name;
  pick.onclick = () => select(i);
  get('#pick').append(pick);
  const card = document.createElement('button');
  card.innerHTML = plate(i,'card'+i)+`<span>${name}</span><b></b>`;
  card.onclick = () => {
    select(i);
    order = order.includes(i) ? order.filter(n=>n!==i) : [...order,i];
    update();
  };
  get('#works').append(card);
  return {pick,card};
});

function select(i) {
  current = (i+names.length)%names.length;
  get('#art').innerHTML = plate(current,'hero');
  get('#art').ariaLabel = names[current]+'と'+fish[current]+'の魚';
  get('#caption').textContent = '0'+(current+1)+'　/　'+names[current];
  choices.forEach(({pick},n)=>pick.ariaPressed = n===current);
  update();
}
function update(message='') {
  const empty = !order.length;
  const invalid = !input.value.trim();
  get('#notice').textContent = message;
  get('#count').textContent = names[current] + ' · ' + (order.includes(current)?'追加済み':'未選択');
  get('#add').disabled = order.includes(current);
  get('#undo').disabled = get('#clear').disabled = empty;
  get('#open').disabled = empty || invalid;
  input.setAttribute('aria-invalid',invalid);
  get('#error').textContent = invalid?'展示名を入力してください。':'';
  get('.exhibit h3').textContent = input.value.trim() || '展示名が未入力です';
  get('#hint').textContent = invalid?'「入力と選択」で展示名を入力してください。':'作品を選んだ順に展示します。もう一度押すと外れます。';
  get('ol').innerHTML = empty?'<li>作品未選択</li>':order.map(i=>`<li>${names[i]}</li>`).join('');
  choices.forEach(({card},i)=>{
    const rank = order.indexOf(i)+1;
    card.ariaPressed = !!rank;
    card.querySelector('b').innerHTML = rank?icon('選択済み')+rank+' 番目':icon('追加')+'追加';
  });
}
get('.pager button').onclick = ()=>select(current-1);
get('.pager button:last-child').onclick = ()=>select(current+1);
get('#add').onclick = ()=>choices[current].card.click();
get('#undo').onclick = ()=>{order.pop(); update()};
input.oninput = ()=>update();
get('#clear').onclick = ()=>get('#reset').showModal();
get('#reset').onclose = ()=>{
  if (get('#reset').returnValue==='yes') {
    order = [];
    update('すべて外しました');
  }
  get('#reset').returnValue = '';
};
function display(index) {
  position = (index+order.length)%order.length;
  const i = order[position];
  get('#stage').innerHTML = plate(i,'zoom');
  get('#show span').textContent = `${position+1} / ${order.length}　${names[i]}`;
  get('#show h3').textContent = input.value.trim();
  get('#show .row').querySelectorAll('button').forEach(b=>b.disabled=order.length===1);
}
get('#open').onclick = ()=>{display(0); get('#show').showModal()};
get('#show .row button').onclick = ()=>display(position-1);
get('#show .row button:last-child').onclick = ()=>display(position+1);
get('#show').onkeydown = e=>{
  if(e.key==='ArrowLeft') display(position-1);
  if(e.key==='ArrowRight') display(position+1);
};
select(0);
function theme(dark) {
  document.body.classList.toggle('dark',dark);
  get('#mode').ariaPressed = dark;
  get('#mode').textContent = dark?'☀':'☾';
}
get('#mode').onclick = ()=>theme(!document.body.classList.contains('dark'));
if(parent!==window) {
  get('#mode').hidden = true;
  window.addEventListener('message',e=>{
    if(e.source===parent && e.data?.boardTheme) theme(e.data.boardTheme==='dark');
  });
  parent.postMessage({boardReady:true},'*');
}
