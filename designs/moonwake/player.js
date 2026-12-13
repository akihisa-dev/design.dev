const one = s => document.querySelector(s);
const all = s => document.querySelectorAll(s);
const paths = {
  波:'M2 9q4-5 10 0t10 0M2 15q4-5 10 0t10 0',
  雨:'M5 14a4 4 0 0 1 1-8 6 6 0 0 1 12 1 4 4 0 0 1 1 7M9 13l-2 5m7-5-3 8m7-5-1 3',
  風:'M2 9h11a3 3 0 1 0-3-3M2 13h17a3 3 0 1 1-3 3M2 17h6q4 0 2 4',
  再生:'M7 4l13 8-13 8Z',
  一時停止:'M8 5v14m8-14v14',
  停止:'M5 5h14v14H5Z',
  タイマー:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 1h4m-2 7v5l4 2'
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
one('.brand i').innerHTML = icon('波');
one('#icons .row').innerHTML = Object.keys(paths).map(name => '<span>'+icon(name)+name+'</span>').join('');
one('.grid').innerHTML = [
  ['06122F','深夜','本文・夜間背景'],['123578','沖','操作の強調'],['3564DC','青波','区切り線の原色'],
  ['96CCFF','反射','夜間の選択'],['EFF8FF','月光','背景・夜間本文']
].map(([hex,name,use]) => '<div><b style="background:#'+hex+'"></b>'+name+'　#'+hex+'<small>'+use+'</small></div>').join('');

const sounds = ['波','雨','風'];
const controls = {
  play:'<button class="play"></button>',
  stop:'<button class="stop">'+icon('停止')+'停止</button>',
  sounds:sounds.map(s => '<button class="sound" data-sound="'+s+'">'+icon(s)+s+'</button>').join(''),
  timer:'<button class="timer" aria-haspopup="dialog">'+icon('タイマー')+'タイマー</button><span class="setting" role="status"></span>',
  volume:'<label>音量<input type="range" value="25"><output>25%</output></label>',
  display:'<div class="display"><span class="wave" aria-hidden="true">'+
    Array.from({length:30},(_,i)=>'<i style="height:'+(6+35*Math.sin(i*.44)**2*Math.cos(i*.13)**2)+'px;animation-delay:-'+i*.09+'s"></i>').join('')+
    '</span><span role="status"></span><time aria-label="残り時間"></time></div>'
};
one('#listen').dataset.controls = 'play display';
all('[data-controls]').forEach(el => {
  el.innerHTML = el.dataset.controls.split(' ').map(key => controls[key]).join('');
});

let context, filter, level, swell, depth, gate;
let sound = '波', volume = 25, minutes = 30, remaining = 1800, playing = false, end = 0;
function tune() {
  if (!context) return;
  const [frequency, rate, amplitude] = {波:[680,.11,.75],雨:[6500,1.4,.08],風:[330,.29,.44]}[sound];
  const now = context.currentTime;
  filter.frequency.setTargetAtTime(frequency,now,.12);
  swell.frequency.setTargetAtTime(rate,now,.12);
  depth.gain.setTargetAtTime(amplitude,now,.12);
  level.gain.setTargetAtTime(volume * (sound === '雨' ? .001 : .003),now,.06);
}
function init() {
  context = new AudioContext();
  const buffer = context.createBuffer(1,context.sampleRate*8,context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i=0;i<samples.length;i++) samples[i] = Math.random()*2-1;
  const noise = context.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  filter = context.createBiquadFilter();
  level = context.createGain();
  level.gain.value = 0;
  gate = context.createGain();
  gate.gain.value = 0;
  const ripple = context.createGain();
  swell = context.createOscillator();
  depth = context.createGain();
  swell.connect(depth).connect(ripple.gain);
  noise.connect(filter).connect(ripple).connect(level).connect(gate).connect(context.destination);
  tune();
  swell.start();
  noise.start();
}
function startTimer() {
  const now = context.currentTime;
  end = now + remaining;
  gate.gain.cancelScheduledValues(now);
  gate.gain.setValueAtTime(1,now);
  gate.gain.setValueAtTime(1,Math.max(now,end-.5));
  gate.gain.linearRampToValueAtTime(0,end);
}
function pause(reset) {
  if (playing) {
    const now = context.currentTime;
    remaining = Math.max(0,end-now);
    gate.gain.cancelScheduledValues(now);
    gate.gain.setValueAtTime(0,now);
    playing = false;
    context.suspend();
  }
  if (reset || !remaining) remaining = minutes*60;
  render();
}
function clock() {
  const seconds = Math.ceil(playing ? end-context.currentTime : remaining);
  if (seconds<=0) return pause(true);
  all('time').forEach(el => el.textContent = [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':'));
}
function render() {
  const verb = playing ? '一時停止' : '再生';
  all('.play').forEach(b=>b.innerHTML=icon(verb)+verb);
  all('.stop').forEach(b=>b.disabled=!playing && remaining===minutes*60);
  all('.sound').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sound===sound));
  all('.setting').forEach(el=>el.textContent=minutes+'分');
  all('.display').forEach(el=>{
    el.classList.toggle('playing',playing);
    el.querySelector('[role=status]').textContent=sound+' · '+(playing?'再生中':remaining===minutes*60?'停止中':'一時停止中');
  });
  clock();
}
all('.play').forEach(b=>b.onclick=async()=>{
  if (playing) return pause(false);
  try {
    if (!context) init();
    await context.resume();
    playing=true;
    startTimer();
    render();
    one('#failure').textContent='';
  } catch {
    one('#failure').textContent='音を再生できません。ブラウザーの音声設定を確認してください。';
  }
});
all('.stop').forEach(b=>b.onclick=()=>pause(true));
all('.sound').forEach(b=>b.onclick=()=>{sound=b.dataset.sound; tune(); render()});
all('[type=range]').forEach(input=>input.oninput=()=>{
  volume=Number(input.value);
  all('[type=range]').forEach(el=>{
    el.value=volume;
    el.nextElementSibling.value=volume+'%';
  });
  tune();
});
const dialog = one('dialog'), field = dialog.querySelector('input');
all('.timer').forEach(b=>b.onclick=()=>{
  field.value=minutes;
  field.removeAttribute('aria-invalid');
  one('#error').textContent='';
  dialog.showModal();
});
one('form button').onclick=()=>dialog.close();
one('form').onsubmit=e=>{
  e.preventDefault();
  if (!field.validity.valid) {
    one('#error').textContent='1〜120の整数を入力してください。';
    field.setAttribute('aria-invalid','true');
    return field.focus();
  }
  minutes=field.valueAsNumber;
  remaining=minutes*60;
  if (playing) startTimer();
  dialog.close();
  render();
};
window.addEventListener('message',e=>{
  if (e.source===parent && e.data?.boardTheme) document.documentElement.classList.toggle('dark',e.data.boardTheme==='dark');
});
if (parent!==window) parent.postMessage({boardReady:true},location.protocol==='file:'?'*':location.origin);
window.addEventListener('pagehide',()=>pause(true));
setInterval(()=>{if(playing) clock()},250);
render();
