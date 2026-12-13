// Sample a twisted band as fine filaments. A shared gradient keeps neighboring filaments continuous.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
let state = 0;
const colors = ['#448aff','#294eff','#48baff','#19c994','#34be58','#ffdc18','#ff8c15','#ff372e','#ec366d','#855bff','#448aff'];
const tau = Math.PI * 2;
function draw(time) {
  ctx.clearRect(0,0,900,900);
  ctx.globalCompositeOperation = 'lighter';
  function point(t, u) {
    if (state === 2) return [450+345*Math.cos(t),450+u*20+Math.sin(t)*8+42*Math.cos(5*t+time*5)*Math.sin(t)**4];
    if (state === 1) return [450+(180+u*55)*Math.cos(t),450+(180+u*55)*Math.sin(t)+26*Math.sin(5*t+time*3)];
    const wave = Math.sin(3*t + time);
    const twist = t*2.5 + time*.5;
    const r = 266 + 58*wave + 94*u*Math.cos(twist);
    return [450 + r*Math.cos(t) + 42*Math.sin(2*t+time),
      450 + r*Math.sin(t)*.87 + 81*u*Math.sin(twist) - 24*Math.cos(2*t)];
  }
  const gradient = ctx.createConicGradient(0,450,450);
  colors.forEach((c,i)=>gradient.addColorStop(i/10,c));
  ctx.strokeStyle = gradient;
  if(state===2){
    const line = ctx.createLinearGradient(100,0,800,0);
    colors.forEach((c,i)=>line.addColorStop(i/10,c));
    ctx.strokeStyle=line;
  }
  for(let i=0; i<=100; i++){
      const u=i/50-1;
      ctx.lineWidth = i%10===0 ? 2.2 : 1.55;
      ctx.globalAlpha = .28 + .44*Math.pow(Math.abs(u),4);
      ctx.beginPath();
      for(let j=0; j<=240; j++) ctx.lineTo(...point(j*tau/240,u));
      ctx.stroke();
    }
  ctx.globalAlpha = .55;
  ctx.filter='blur(16px)';
  ctx.drawImage(canvas,0,0);
  ctx.filter='none';
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const play = document.querySelector('#play');
let playing = !reduced.matches, visible = false, phase = .55, last = 0, frame;
function tick(now) {
  if(now-last >= 50){
    phase += Math.min(100,now-last)*.00035;
    draw(phase);
    last=now;
  }
  frame=requestAnimationFrame(tick);
}
function sync(){
  cancelAnimationFrame(frame);
  play.setAttribute('aria-label', playing ? '光の動きを止める' : '光を動かす');
  play.textContent=playing?'Ⅱ':'▶';
  if(visible && playing) frame=requestAnimationFrame(tick);
}
play.onclick=()=>{playing=!playing;sync()};
reduced.onchange=()=>{playing=!reduced.matches;sync()};
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
sync();
const states = [...document.querySelectorAll('#states button')];
function showState(i){
  state=i;
  states.forEach((button,n)=>button.setAttribute('aria-pressed',n===i));
  canvas.setAttribute('aria-label',['聞き取りで膨らむ四色の帯','処理中に集まる小さな輪','応答時に細くなる波形'][i]);
  draw(phase);
}
states.forEach((button,i)=>button.onclick=()=>showState(i));
showState(0);
