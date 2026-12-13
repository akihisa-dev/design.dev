const $ = selector => document.querySelector(selector);
const programs = [
  ['SATURN','土星の環をくぐる','13:30','14:10','saturn',8],
  ['MARS','火星の峡谷を飛ぶ','15:00','15:30','mars',2],
  ['COMET','彗星を追いかける','17:30','18:15','comet',0]
];
const paths = [
  'M12 3a9 9 0 1 0 .01 0M12 7v6l4 2',
  'M3 18v-6h18v6H3Zm3-6V5h12v7M6 18v3m12-3v3',
  'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4ZM15 6v3m0 2v2m0 2v3'
];
function icon(i) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[i]}"/></svg>`;
}
$('.symbols').innerHTML = ['時刻','座席','見本券'].map((name,i)=>`<span>${icon(i)}${name}</span>`).join('');
$('.inks').innerHTML = [
  ['F8E4C3','紙・背景'],['191814','墨・本文'],['ED4015','朱・天体'],
  ['007670','青緑・衛星'],['EFA816','黄・光']
].map(([hex,name])=>`<div><div style="background:#${hex}"></div>${name}<br>#${hex}</div>`).join('');

const dialog = $('dialog');
let current = 0;
const orders = [...document.querySelectorAll('.order')];
orders.forEach((order,i)=>{
  order.innerHTML = `<label>人数 <input type="number" value="1" min="1" required aria-describedby="note${i}"> 名</label>
    <button class="action">${icon(2)}見本券を確認</button>
    <div id="note${i}" role="status"></div>`;
  const input = order.querySelector('input');
  const note = order.querySelector('[role=status]');
  function validate() {
    const valid = input.validity.valid;
    input.setAttribute('aria-invalid', !valid);
    note.textContent = valid ? '' : `1〜${input.max}名の整数で入力してください。`;
    return valid;
  }
  input.oninput = validate;
  order.querySelector('button').onclick = ()=>{
    if (!validate()) return input.focus();
    const [,name,start,end] = programs[current];
    const details = `12月20日　${name}　${start}–${end}　${input.valueAsNumber}名`;
    dialog.querySelector('p').textContent = details;
    dialog.returnValue = '';
    dialog.onclose = ()=>{
      if (dialog.returnValue === 'issue') note.textContent = '見本券 ｜ ' + details;
    };
    dialog.showModal();
  };
});

const groups = document.querySelectorAll('.shows,.slots');
for (const group of groups) {
  programs.forEach(([en,name,start,,key,seats],i)=>{
    const button = document.createElement('button');
    button.innerHTML = group.matches('.shows') ?
      `<img src="${key}.svg" alt=""><span>${en}<small>${name}</small></span>` :
      `<time>${start}</time> ${name}<small>${seats ? '残り'+seats+'席' : '満席'}</small>`;
    button.disabled = !seats && group.matches('.slots');
    button.onclick = ()=>select(i);
    group.append(button);
  });
}
function select(i) {
  current = i;
  const [en,name,start,end,key,seats] = programs[i];
  $('#title').textContent = name;
  $('#time').innerHTML = `${icon(0)}<time>${start} – ${end}</time> ${icon(1)}${seats ? '残り'+seats+'席' : '満席'}`;
  $('#art').src = $('.print img').src = key+'.svg';
  $('.print b').textContent = en;
  groups.forEach(group=>[...group.children].forEach((button,j)=>button.setAttribute('aria-pressed',i===j)));
  for (const order of orders) {
    order.hidden = !seats;
    if (order.previousElementSibling.matches("h3")) order.previousElementSibling.hidden = !seats;
    const input = order.querySelector('input');
    input.max = seats;
    input.removeAttribute('aria-invalid');
    order.querySelector('[role=status]').textContent = '';
    if (seats && !input.validity.valid) input.oninput();
  }
}
select(0);
if (parent !== window) {
  window.addEventListener('message',event=>{
    if (event.source === parent && event.data?.boardTheme)
      document.body.classList.toggle('dark',event.data.boardTheme === 'dark');
  });
  parent.postMessage({boardReady:true},location.protocol === 'file:' ? '*' : location.origin);
}
