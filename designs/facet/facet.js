const $ = s => document.querySelector(s);
const studio = $('.studio');
const shapes = ['Round','Oval','Marquise'];
const lamps = ['直射','拡散'];
const paths = [
  'M16 2 26 6 30 16 26 26 16 30 6 26 2 16 6 6Z M6 6H26V26H6Z',
  'M16 2C30 2 30 30 16 30S2 2 16 2Z M16 2 24 16 16 30 8 16Z',
  'M16 2Q35 16 16 30Q-3 16 16 2Z M16 2 21 16 16 30 11 16Z',
  'M16 2V7M16 25V30M2 16H7M25 16H30M6 6L10 10M22 22L26 26M6 26L10 22M22 10L26 6M22 16A6 6 0 1 1 10 16 6 6 0 1 1 22 16',
  'M4 10H28M2 16H30M4 22H28M9 4H23M9 28H23'
];
const icons = paths.map(d => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" stroke="currentColor" aria-hidden="true"><path d="'+d+'"/></svg>');
document.querySelectorAll('.spec').forEach(el => {
  $('nav').insertAdjacentHTML('beforeend','<a href="#'+el.id+'">'+el.firstChild.textContent+'</a>');
});
let timer;
function toast(text){
  $('[role=status]').textContent=text;
  clearTimeout(timer);
  timer=setTimeout(()=> $('[role=status]').textContent='',2400);
}
function sample(id,html,value){
  const btn=document.createElement('button');
  btn.innerHTML=html;
  btn.title=value.startsWith('#')?'色コードをコピー':'SVGをコピー';
  btn.onclick=async()=>{
    try {await navigator.clipboard.writeText(value); toast('コピーしました')}
    catch {toast('コピーできません。ブラウザーの権限を確認してください')}
  };
  $('#'+id+' .row').append(btn);
}
['背景','作業面','外周','補足','選択・文字'].forEach((name,i)=>{
  const hex=['#EFF7FC','#CDDFEB','#92B9DC','#34547C','#151F38'][i];
  sample('palette','<i style="background:'+hex+'"></i>'+name+'<br>'+hex,hex);
});
[...shapes,...lamps].forEach((name,i)=>sample('icons',icons[i]+name,icons[i]));

// Staggered rings form the crown. Each triangle reflects a different strip of light.
function render(canvas,cut,soft,light,turn){
  const c=canvas.getContext('2d');
  c.clearRect(0,0,700,700);
  c.save();
  c.translate(350,350);
  const rad=Math.PI/180;
  c.rotate(turn*rad);
  c.scale([1,.76,.65][cut],1);
  const step=Math.PI/16;
  function point(i,r){
    const a=i*step, x=Math.sin(a);
    return [342*r*x*(cut===2?Math.abs(x):1),-342*r*Math.cos(a)];
  }
  const colors=['#0a1637','#122960','#204784','#4376b2','#75a4d6','#b1d8f7','#e2f6ff','#fff'];
  function facet(a,b,d,i,j){
    const angle=(turn-light)*rad+i*step;
    const intensity=Math.cos(angle*(1+j%3)+j*2.4)*.25+Math.sin(i*7.31+j*52+angle*2)*.26+.47;
    const color=v=>colors[Math.round(Math.min(1,Math.max(0,soft ? .31+v*.6 : v))*7)];
    const g=c.createLinearGradient(...a,...d);
    g.addColorStop(0,color(intensity+.16));
    g.addColorStop(1,color(intensity-.23));
    c.fillStyle=g;
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.closePath();c.fill();
    c.strokeStyle='#ddf4ffa3';c.lineWidth=1.3;c.stroke();
  }
  const rings=[0,.28,.52,.78,.965,1];
  for(let i=0;i<32;i++){
    for(let j=0;j<5;j++){
      const k=i+(j%2)*.5;
      const a=point(k,rings[j]), b=point(k+1,rings[j]);
      const d=point(k+.5,rings[j+1]), e=point(k+1.5,rings[j+1]);
      if(j) facet(a,b,d,k,j);
      facet(d,e,b,k,j+5);
    }
  }
  c.restore();
}
function mount(root){
  const find=s=>root.querySelector(s);
  const [light,turn]=root.querySelectorAll('input');
  let cut=0, soft=0, saved=[];
  const state=()=>[cut,soft,+light.value,+turn.value];
  const caption=([a,b,l,r])=>shapes[a]+' · '+lamps[b]+' '+l+'° / 回転 '+r+'°';
  function update(){
    [light,turn].forEach(input=>{
      input.previousElementSibling.value=input.value+'°';
      input.setAttribute('aria-valuetext',input.value+'度');
    });
    ['.cuts','.lights'].forEach((s,k)=>find(s).querySelectorAll('button').forEach((button,i)=>{
      button.setAttribute('aria-pressed',i===state()[k]);
    }));
    find('.dial').style.setProperty('--angle',light.value+'deg');
    find('strong').textContent=shapes[cut];
    find('.label').textContent=caption(state()).split(' · ')[1];
    find('canvas').setAttribute('aria-label',caption(state()));
    render(find('canvas'),...state());
    const duplicate=saved.some(item=>caption(item.values)===caption(state()));
    find('.save').disabled=duplicate||saved.length===2;
    find('.save').textContent=duplicate?'追加済み':saved.length===2?'比較は2件まで':'比較に追加';
    find('.reset').disabled=String(state())==='0,0,35,15';
  }
  function restore(values){
    [cut,soft,light.value,turn.value]=values;
    update();
  }
  function list(){
    const tray=find('.tray');
    tray.textContent=saved.length?'':'比較するカットを2件まで追加できます';
    saved.forEach(item=>{
      const button=document.createElement('button');
      button.innerHTML='<img alt="" src="'+item.url+'">'+caption(item.values);
      button.onclick=()=>restore(item.values);
      tray.append(button);
    });
    if(saved.length){
      const clear=document.createElement('button');
      clear.textContent='消去';
      clear.onclick=()=>{
        const dialog=$('dialog');
        dialog.returnValue='';
        dialog.onclose=()=>{
          if(dialog.returnValue==='clear'){
            saved=[];list();update();find('.save').focus();toast('比較を消去しました');
          }
        };
        dialog.showModal();
      };
      tray.append(clear);
    }
  }
  [shapes,lamps].forEach((names,k)=>names.forEach((name,i)=>{
    const btn=document.createElement('button');
    btn.innerHTML=icons[i+k*3]+name;
    btn.onclick=()=>{if(k) soft=i;else cut=i;update()};
    find(k?'.lights':'.cuts').append(btn);
  }));
  find('.save').onclick=()=>{
    saved.push({values:state(),url:find('canvas').toDataURL()});
    list();update();find('.tray button:last-of-type').previousElementSibling.focus();
  };
  find('.reset').onclick=()=>restore([0,0,35,15]);
  root.oninput=update;
  list();update();
}
const pieces=$('#components .row');
const cuts=$('.cuts').cloneNode(true);
const lights=$('.lights').cloneNode(true);
pieces.append(cuts,lights);
for(const [group,names,offset] of [[cuts,shapes,0],[lights,lamps,3]]){
  names.forEach((name,i)=>{
    const button=document.createElement('button');
    button.innerHTML=icons[i+offset]+name;
    button.setAttribute('aria-pressed',i===0);
    button.onclick=()=>Array.from(group.children).forEach(b=>b.setAttribute('aria-pressed',b===button));
    group.append(button);
  });
}
const angle=document.createElement('div');
angle.innerHTML='<label>回転角（度）<input type="number" min="0" max="359" value="15" aria-describedby="error"></label><div id="error" role="alert" class="error"></div><button>初期化</button>';
pieces.append(angle);
const field=angle.querySelector('input');
field.oninput=()=>{
  const invalid=!Number.isInteger(field.valueAsNumber)||!field.validity.valid;
  field.setAttribute('aria-invalid',invalid);
  $('#error').textContent=invalid?'0〜359の整数で入力してください':'';
  angle.querySelector('button').disabled=field.value==='15';
};
angle.querySelector('button').onclick=()=>{field.value=15;field.oninput()};
field.oninput();
mount(studio);
window.addEventListener('message',event=>{
  if(event.source===parent && (location.protocol==='file:'||event.origin===location.origin)){
    document.documentElement.classList.toggle('dark',event.data?.boardTheme==='dark');
  }
});
if(parent!==window)parent.postMessage({boardReady:true},location.protocol==='file:'?'*':location.origin);
