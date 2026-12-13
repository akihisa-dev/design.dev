const icons = {
  減らす:'M4 12H20', 増やす:'M4 12H20M12 4V20',
  開始:'M6 4L19 12 6 20Z', 一時停止:'M8 4V20M16 4V20'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
document.querySelector('#icons .grid').innerHTML = Object.keys(icons).map(name =>
  `<div>${icon(name)}${name}</div>`).join('');
document.querySelector('.colors').innerHTML = [
  ['白磁','パネル','FDFDFC'],['霧','背景','E6E6E4'],['灰','補足','626260'],
  ['墨','数字・本文','141413'],['朱','目盛り','FF5026']
].map(([name,use,hex]) => `<div><span style="background:#${hex}"></span>${name} · ${use}<br>#${hex}</div>`).join('');

const digits = ['0E11131519110E','040C040404040E','0E11010204081F','1E01010E01011E','02060A121F0202',
  '1F10101E01011E','0E10101E11110E','1F010204080808','0E11110E11110E','0E11110F01010E','0000001F000000'];
function dot(ctx,x,y,r,color){
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.arc(x,y,r,0,2*Math.PI);
  ctx.fill();
}
function matrix(canvas,value,ink){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,384,144);
  [...value].forEach((n,k)=>{
    const glyph=digits[n==='-'?10:Number(n)];
    for(let row=0;row<7;row++){
      const bits=parseInt(glyph.slice(2*row,2*row+2),16);
      for(let col=0;col<5;col++){
        dot(ctx,12+k*130+col*22,12+row*20,8.6,bits&(16>>col)?ink:'#8882');
      }
    }
  });
}
function dial(canvas,seconds,ink){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,420,420);
  ctx.save();
  ctx.translate(210,210);
  for(let ring=0;ring<11;ring++){
    const count=30+ring*6;
    const radius=68+ring*11;
    for(let i=0;i<count;i++){
      const a=2*Math.PI*(i/count+ring*.005+seconds/60);
      dot(ctx,radius*Math.sin(a),-radius*Math.cos(a),2+ring*.29,ink);
    }
  }
  for(let i=0;i<60;i++){
    dot(ctx,0,-198,i%5?4:7,i<=seconds%60?'#ff5026':'#9996');
    ctx.rotate(Math.PI/30);
  }
  ctx.rotate(Math.PI*seconds/30);
  ctx.fillStyle='#ff5026';
  ctx.fillRect(-5,-198,10,190);
  ctx.restore();
}
const pad=n=>String(n).padStart(2,'0');
const time=s=>pad(Math.floor(s/60))+':'+pad(s%60);
const dialog=document.querySelector('dialog');
function setup(stage){
  stage.append(document.querySelector('template').content.cloneNode(true));
  const get=s=>stage.querySelector(s);
  const input=get('input'), start=get('.primary'), end=get('.end');
  const [minus,plus]=stage.querySelectorAll('.steps button');
  const ratios=[...stage.querySelectorAll('.ratios button')];
  for(const button of [minus,plus]) button.innerHTML=icon(button.dataset.icon);
  let ratio=16, elapsed=0, since=null, interval, active=false, lastSecond;
  const running=()=>since!==null;
  const seconds=()=>Math.floor((elapsed+(running()?performance.now()-since:0))/1000);
  const ink=()=>getComputedStyle(stage).color;
  function tick(force=false){
    const s=seconds();
    if(!force && lastSecond===s) return;
    lastSecond=s;
    get('.mono').textContent=time(s);
    dial(get('.dial canvas'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:s,ink());
  }
  let hasRecord=false;
  function render(){
    const valid=input.validity.valid;
    const grams=input.valueAsNumber;
    const value=valid?String(grams*ratio):'---';
    get('.error').textContent=valid?'':'10〜30の整数を入力してください';
    input.setAttribute('aria-invalid',String(!valid));
    input.disabled=active;
    minus.disabled=active || (valid && grams===10);
    plus.disabled=active || (valid && grams===30);
    ratios.forEach((button,i)=>{
      button.disabled=active;
      button.setAttribute('aria-pressed',String(i+15===ratio));
    });
    get('output').textContent=value;
    if(!hasRecord) receipt(false);
    matrix(get('.display canvas'),value,ink());
    get('[role=status]').textContent=running()?'抽出中':active?'一時停止中':elapsed?'抽出完了':'準備中';
    start.innerHTML=running()?icon('一時停止')+'一時停止':icon('開始')+(active?'再開':'抽出開始');
    start.disabled=!valid;
    end.disabled=!active;
    tick(true);
  }
  function receipt(saved){
    const paper=get('.paper');
    paper.classList.remove('print');
    hasRecord=saved;
    paper.innerHTML=input.validity.valid?`<h3>Dripdesk.</h3>${saved?'抽出結果':'抽出予定'}<div>豆<b>${input.valueAsNumber} g</b></div>
      <div>比率<b>1:${ratio}</b></div><div>湯量<b>${input.valueAsNumber*ratio} g</b></div>
      <div>時間<b>${saved?time(seconds()):'--:--'}</b></div>`:'分量を確認';
    if(saved) requestAnimationFrame(()=>paper.classList.add('print'));
  }
  input.oninput=()=>{elapsed=0;render()};
  for(const button of [minus,plus]) button.onclick=()=>{
    if(button===plus) input.stepUp(); else input.stepDown();
    input.oninput();
  };
  ratios.forEach((button,i)=>button.onclick=()=>{ratio=15+i;input.oninput()});
  function pause(){
    elapsed+=performance.now()-since;
    since=null;
    clearInterval(interval);
  }
  start.onclick=()=>{
    if(running()) pause();
    else {
      if(!active) elapsed=0;
      active=true;
      since=performance.now();
      interval=setInterval(tick,200);
    }
    render();
  };
  end.onclick=()=>{
    const resume=running();
    if(resume) pause();
    render();
    dialog.returnValue='';
    dialog.onclose=()=>{
      if(dialog.returnValue==='save'){
        active=false;
        receipt(true);
        render();
        start.focus();
      }else if(resume) start.click();
    };
    dialog.showModal();
  };
  if(stage.id==='sample') elapsed=204000;
  receipt(stage.id==='sample');
  render();
  return render;
}
const panels=[...document.querySelectorAll('.stage')].map(setup);
const mode=document.querySelector('#mode');
function setTheme(dark){
  document.body.classList.toggle('dark',dark);
  mode.setAttribute('aria-pressed',String(dark));
  panels.forEach(render=>render());
}
mode.onclick=()=>{
  const dark=!document.body.classList.contains('dark');
  setTheme(dark);
  if(parent!==window) parent.postMessage({boardTheme:dark?'dark':'light'},'*');
};
window.addEventListener('message',e=>{
  if(e.source===parent && ['light','dark'].includes(e.data?.boardTheme)) setTheme(e.data.boardTheme==='dark');
});
if(parent!==window) parent.postMessage({boardReady:true},'*');
