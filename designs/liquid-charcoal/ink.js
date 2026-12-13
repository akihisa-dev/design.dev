const get = selector => document.querySelector(selector);
window.addEventListener('message', e => {
  if (e.source === parent && e.origin === location.origin && e.data?.boardTheme)
    document.documentElement.classList.toggle('dark', e.data.boardTheme === 'dark');
});
const ring = get('#overview canvas').getContext('2d');
const tools = get('#tools');
tools.append(...get('.controls').cloneNode(true).children);
let dry = false, density = 98, size = 24;

// Keep the bristle positions fixed when comparing ink densities.
function preview() {
  let seed = 42;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const c = ring;
  c.clearRect(0,0,1000,1000);
  c.save();
  c.translate(485,445);
  c.strokeStyle = '#101012';
  c.fillStyle = '#0c0c0e';
  for (let i=0; i<(dry ? 95 : 310); i++) {
    const offset = (random()-.5)*200;
    const start = -.12+random()*.86;
    const end = 3.88+random()**2*1.18;
    c.globalAlpha = .14+random()*.69;
    c.lineWidth = random()*(dry ? 3 : 5)+.55;
    c.beginPath();
    for (let t=start;t<end;t+=.013) {
      const pressure = Math.pow(Math.max(0,Math.sin(t*.57)),.82);
      const r = 308+offset*pressure+Math.sin(t*5+i*.02)*7+random()*4;
      c.lineTo(r*Math.cos(t),-r*Math.sin(t)+12*Math.sin(t*3));
    }
    c.stroke();
    if(i%5===0){
      c.strokeStyle='#fff';
      c.globalAlpha=.03+random()*.08;
      c.lineWidth=1+random()*2;
      c.stroke();
      c.strokeStyle='#101012';
    }
  }
  for(let i=0;i<165;i++){
    const x = (random()-.5)*310, y = (random()-.5)*240;
    c.globalAlpha = random();
    c.beginPath();
    c.arc(-246+x,263+y,Math.pow(random(),6)*10+.8,0,Math.PI*2);
    c.fill();
  }
  c.globalAlpha=1;
  const gloss = c.createRadialGradient(246,329,1,289,333,119);
  gloss.addColorStop(0,'#515155');
  gloss.addColorStop(.55,'#0a0a0b');
  gloss.addColorStop(1,'#17171a');
  c.fillStyle=gloss;
  c.fill(new Path2D('M302 -37 C330 127 196 212 196 331 A104 106 0 0 0 404 331 C404 226 312 163 314 -20Z'));
  c.fillStyle='white';
  c.fill(new Path2D('M251 254Q212 320 231 326Q241 332 251 254'));
  c.restore();
  c.canvas.style.opacity=density/100;
}
function sync() {
  for(const group of document.querySelectorAll('.choices')){
    [...group.children].forEach((button,i)=>button.setAttribute('aria-pressed',i===Number(dry)));
  }
  for(const input of document.querySelectorAll('[type=range]')){
    input.value=density;
    input.nextElementSibling.value=density+'%';
  }
  preview();
}
for(const group of document.querySelectorAll('.choices')){
  [...group.children].forEach((button,i)=>button.onclick=()=>{dry=!!i;sync()});
}
for(const input of document.querySelectorAll('[type=range]')){
  input.oninput=()=>{density=input.valueAsNumber;sync()};
}
sync();
const widthField=get('[type=number]');
const hint=get('#hint');
widthField.oninvalid=()=>{
  widthField.setAttribute('aria-invalid','true');
  hint.textContent='入力エラー　1〜80 の整数を入力してください。';
};
get('#components form').onsubmit=e=>{
  e.preventDefault();
  size=widthField.valueAsNumber;
  widthField.removeAttribute('aria-invalid');
  get('.sample').style.height=size+'px';
  hint.textContent='試し描きに '+size+' px を適用しました。';
};

const paper=get('.studio canvas');
const ctx=paper.getContext('2d');
const grain=document.createElement('canvas');
grain.width=grain.height=192;
const grit=grain.getContext('2d');
grit.fillStyle='#111113';
for(let i=0;i<5000;i++){
  grit.globalAlpha=Math.random();
  grit.fillRect(Math.random()*192,Math.random()*192,2,4);
}
const texture=ctx.createPattern(grain,'repeat');
const strokes=[];
let pointer=null, drawing=false, cursor=[600,350];
function render(){
  ctx.clearRect(0,0,paper.width,paper.height);
  ctx.lineCap='round';
  ctx.lineJoin='round';
  for(const stroke of strokes){
    ctx.globalAlpha=stroke.opacity;
    ctx.strokeStyle=stroke.dry?texture:'#111113';
    ctx.lineWidth=stroke.width;
    ctx.stroke(stroke.path);
  }
  ctx.globalAlpha=1;
  if(paper.matches(':focus-visible')){
    ctx.strokeStyle='#808080';
    ctx.lineWidth=3;
    ctx.strokeRect(cursor[0]-12,cursor[1]-12,24,24);
  }
}
function report(){
  get('#back').disabled=get('#erase').disabled=!strokes.length;
  get('#status').textContent=drawing?'描画中':strokes.length ? strokes.length+' 筆' : '白紙';
}
function begin([x,y]){
  const path=new Path2D();
  path.moveTo(x,y);
  path.lineTo(x+.01,y);
  strokes.push({path,width:size,opacity:density/100,dry});
  report();
  render();
}
function extend([x,y]){
  const stroke=strokes.at(-1);
  if(!stroke)return;
  stroke.path.lineTo(x,y);
  render();
}
function point(e){
  const box=paper.getBoundingClientRect();
  return [(e.clientX-box.left)*1200/box.width,(e.clientY-box.top)*700/box.height];
}
paper.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  drawing=false;
  pointer=e.pointerId;
  paper.setPointerCapture(pointer);
  begin(point(e));
};
paper.onpointermove=e=>{if(pointer===e.pointerId)extend(point(e))};
paper.onlostpointercapture=()=>{pointer=null};
paper.onfocus=render;
paper.onblur=()=>{drawing=false;report();render()};
paper.onkeydown=e=>{
  if(pointer!==null)return;
  if(e.key===' '){
    e.preventDefault();
    if(e.repeat)return;
    drawing=!drawing;
    if(drawing)begin(cursor);
    report();
    return;
  }
  const step={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[e.key];
  if(!step)return;
  e.preventDefault();
  cursor=cursor.map((v,i)=>Math.max(0,Math.min(i?700:1200,v+step[i])));
  if(drawing)extend(cursor);
  else render();
};
get('#back').onclick=()=>{strokes.pop();render();report()};
const dialog=get('dialog');
get('#erase').onclick=()=>{dialog.returnValue='';dialog.showModal()};
dialog.onclose=()=>{
  if(dialog.returnValue==='clear'){strokes.length=0;render();report()}
};
