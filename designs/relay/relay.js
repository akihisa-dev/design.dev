const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);

// Tilt the latitude rings and vary their brightness across the surface.
function globe() {
  const ctx = $('canvas').getContext('2d');
  ctx.translate(600,450);
  ctx.rotate(-.39);
  const glow = ctx.createRadialGradient(-180,-190,0,0,0,375);
  glow.addColorStop(0,'#106268');
  glow.addColorStop(1,'#06171b');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0,0,375,0,Math.PI*2);
  ctx.fill();
  for(let row=-62;row<=62;row++){
    const a = row*Math.PI/126;
    for(let col=0;col<252;col++){
      const b = col*Math.PI/126;
      const x = Math.cos(a)*Math.cos(b);
      const y = Math.sin(a);
      const z = Math.cos(a)*Math.sin(b);
      const depth = z*.94-y*.34;
      if(depth<0) continue;
      const wave = Math.sin(12*x+6*Math.sin(4*y)+3*z);
      ctx.fillStyle = 'rgba(31,245,236,'+(.53+.36*wave-.12*y)+')';
      ctx.beginPath();
      ctx.arc(x*375,(y*.94+z*.34)*375,1.55+.74*wave,0,Math.PI*2);
      ctx.fill();
    }
  }
  for(const [angle,t] of [[0,4.2],[.76,5.23],[-.47,1.26]]){
    ctx.save();
    ctx.rotate(angle);
    ctx.strokeStyle='#78f8faaa';
    ctx.lineWidth=1.6;
    ctx.beginPath();
    ctx.ellipse(0,0,470,158,0,-.71,Math.PI+.71);
    ctx.stroke();
    ctx.translate(470*Math.cos(t),158*Math.sin(t));
    ctx.shadowBlur=30;
    ctx.shadowColor='#00fffc';
    ctx.fillStyle='#dfffff';
    ctx.beginPath();
    ctx.arc(0,0,9,0,Math.PI*2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0,0,19,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
  }
}
globe();

const paths = {
  測定:'M2 12h5l3-8 4 16 3-8h5',
  警告:'M12 3 2 21h20Z M12 10v4m0 3v1',
  正常:'M3 12l6 6L21 5',
  設定:'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z'
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
$('#icons .row').innerHTML=Object.keys(paths).map(k=>`<span>${icon(k)} ${k}</span>`).join('');

function theme(dark) {
  const root=document.documentElement;
  root.classList.toggle('dark',dark);
  $('#mode').textContent=dark?'ライトに切替':'ダークに切替';
  const colors={base:'背景',paper:'パネル',ink:'本文',wash:'選択面',accent:'測定線',alert:'警告'};
  $('.swatches').innerHTML=Object.entries(colors).map(([key,name])=>{
    const color=getComputedStyle(root).getPropertyValue('--'+key).trim();
    return `<div><span style="background:${color}"></span>${name}<br><small>${color.toUpperCase()}</small></div>`;
  }).join('');
}
theme(false);
const origin=location.protocol==='file:'?'*':location.origin;
$('#mode').onclick=()=>{
  const dark=!document.documentElement.classList.contains('dark');
  theme(dark);
  if(parent!==window) parent.postMessage({boardTheme:dark?'dark':'light'},origin);
};
if(parent!==window){
  addEventListener('message',e=>{
    if(e.source===parent && (origin==='*'||e.origin===origin) && e.data?.boardTheme)
      theme(e.data.boardTheme==='dark');
  });
  parent.postMessage({boardReady:true},origin);
}

const cities=['東京','大阪','札幌'];
const samples=[24,38,57].map((base,j)=>Array.from({length:61},(_,i)=>{
  const k=60-i;
  return Math.round(base+6*Math.sin(k*.53+j)+4*Math.sin(k*2.3)+34*Math.exp(-(((k-21-j*6)/4)**2)));
}));
let city=0, limit=50;
const slider=$('[type=range]');
const dialog=$('dialog');
const clock=i=>i===60?'12:00':'11:'+String(i).padStart(2,'0');
all('.tabs').forEach(node=>{
  node.setAttribute('role','group');
  node.setAttribute('aria-label','測定拠点');
  cities.forEach((name,j)=>{
    const button=document.createElement('button');
    button.textContent=name;
    button.onclick=()=>{city=j;render()};
    node.append(button);
  });
});
all('.settings').forEach((node,j)=>{
  node.innerHTML=`<form novalidate><div class="flex"><label>警告値 <input type="number" min="1" max="100" required aria-describedby="hint${j}"> ms</label><button class="primary">適用</button></div><div id="hint${j}" role="status"></div></form>`;
  const input=node.querySelector('input');
  const submit=node.querySelector('button');
  const hint=node.querySelector('[role=status]');
  input.oninput=()=>{
    const ok=input.validity.valid;
    input.setAttribute('aria-invalid',!ok);
    hint.className=ok?'':'warn';
    hint.textContent=ok?'':'1〜100 の整数を入力してください';
    submit.disabled=!ok||input.valueAsNumber===limit;
  };
  node.firstChild.onsubmit=e=>{
    e.preventDefault();
    if(!input.validity.valid) return;
    limit=input.valueAsNumber;
    resetInputs();
    render();
    if(dialog.open) dialog.close();
  };
});
function resetInputs(){
  all('.settings input').forEach(input=>{input.value=limit;input.oninput()});
}
all('.edit').forEach(button=>button.onclick=()=>{
  const field=dialog.querySelector('input');
  field.value=limit;
  field.oninput();
  dialog.showModal();
  field.select();
});
$('#cancel').onclick=()=>dialog.close();
function render(){
  const i=slider.valueAsNumber;
  const values=samples[city];
  const value=values[i];
  const status=value>=limit?'警告':'正常';
  slider.setAttribute('aria-valuetext',clock(i));
  all('.tabs').forEach(group=>Array.from(group.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===city)));
  $('article .edit').innerHTML=icon('設定')+' 警告値 '+limit+' ms';
  $('.readout').innerHTML=`${cities[city]} · ${clock(i)} JST<br><b class="large">${value} ms</b>`;
  all('.notice').forEach(node=>{
    node.classList.toggle('warn',value>=limit);
    node.innerHTML=icon(status)+`${status}　${cities[city]} ${clock(i)}　${value} ms（警告値 ${limit} ms）`;
  });
  $('.meters').innerHTML=cities.map((name,j)=>{
    const v=samples[j][i];
    return `<div class="${v>=limit?'warn':''}">${name}<span><b style="width:${v}%"></b></span>${v} ms ${v>=limit?'警告':'正常'}</div>`;
  }).join('');
  const points=values.map((v,k)=>k*10+','+(100-v)).join(' ');
  $('.chart').innerHTML=`<small>100 ms</small>
    <svg viewBox="0 0 600 100" preserveAspectRatio="none" role="img" aria-label="11時から12時の遅延、最小 ${Math.min(...values)} ms、最大 ${Math.max(...values)} ms">
      <defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".36"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
      <path d="M0 0H600M0 25H600M0 50H600M0 75H600M0 100H600" stroke="var(--line)" stroke-width=".5"/>
      <polygon points="0,100 ${points} 600,100" fill="url(#fill)"/>
      <polyline points="${points}" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"/>
      <path d="M0 ${100-limit}H600" stroke="var(--alert)" stroke-dasharray="5 4"/>
      <path d="M${i*10} 0v100" stroke="var(--ink)"/>
    </svg><div class="row"><small>11:00</small><small>11:30</small><small>12:00</small></div>`;
}
slider.oninput=render;
resetInputs();
render();
