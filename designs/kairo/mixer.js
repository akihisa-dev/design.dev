const $ = selector => document.querySelector(selector);
const presets = [[68,24,32],[18,78,41],[10,27,82]];
const buttons = [...document.querySelectorAll('#presets button')];
const gains = [];
let audio, deadline, timer;

function channel(parent, icon, name, value) {
  const label = document.createElement('label');
  label.className = 'channel';
  label.innerHTML = `<span><svg viewBox="0 0 32 32" aria-hidden="true"><use href="#${icon}"/></svg>${name}</span>
    <input type="range" aria-label="${name}の音量" value="${value}"><output></output>`;
  parent.append(label);
  const slider = label.querySelector('input');
  function render() {
    const percent = slider.value + '%';
    slider.style.setProperty('--level', percent);
    slider.setAttribute('aria-valuetext', percent);
    label.querySelector('output').value = percent;
  }
  slider.addEventListener('input', render);
  render();
  return slider;
}
channel($('#sample'),'rain','雨',50);
const sliders = ['rain','train','city'].map((icon,i) =>
  channel($('#channels'),icon,['雨','電車','街'][i],presets[0][i]));

function update() {
  const values = sliders.map(s => s.valueAsNumber);
  buttons.forEach((button,i) => button.setAttribute('aria-pressed',
    presets[i].every((v,j) => v === values[j])));
  gains.forEach((gain,i) => gain.gain.setTargetAtTime(values[i]/100, audio.currentTime, .03));
}
sliders.forEach(s => s.addEventListener('input',update));
function select(i) {
  sliders.forEach((s,j) => {
    s.value = presets[i][j];
    s.dispatchEvent(new Event('input'));
  });
}
buttons.forEach((button,i) => button.onclick = () => select(i));
const dialog = $('dialog');
$('#reset').onclick = () => dialog.showModal();
$('#keep').onclick = () => dialog.close();
$('#restore').onclick = () => { select(0); dialog.close(); };

// Synthetic loops. Periodic envelopes keep the rail rhythm and traffic swell in phase.
function synthesize() {
  audio = new AudioContext();
  const rate = audio.sampleRate;
  for (let i=0; i<3; i++) {
    const buffer = audio.createBuffer(1,rate*12,rate);
    const data = buffer.getChannelData(0);
    let low=0, previous=0;
    for (let n=0; n<data.length; n++) {
      const t=n/rate, noise=Math.random()*2-1, phase=2*Math.PI*t;
      low += .018*(noise-low);
      if (i===0) data[n]=.055*(noise+.45*previous)*(1+.16*Math.sin(phase/4));
      if (i===1) {
        const beat=t%.6;
        const rail=Math.exp(-35*beat)+.7*Math.exp(-40*((beat+.45)%.6));
        data[n]=(.32*low+.14*rail*noise+.026*Math.sin(phase*92))*(.6+.4*Math.sin(phase/12));
      }
      if (i===2) data[n]=(.54*low+.018*Math.sin(phase*61))*(.7+.3*Math.sin(phase/6));
      previous=noise;
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = audio.createGain();
    gain.gain.value = 0;
    source.connect(gain).connect(audio.destination);
    gains.push(gain);
    source.start();
  }
  update();
}
function showState() {
  const playing = audio?.state === 'running';
  $('#play').textContent = playing ? '停止' : '再生';
  $('#state').textContent = playing ? '再生中' : '停止中';
}
async function playback(start) {
  const play = $('#play');
  play.disabled = true;
  try {
    if (!audio) synthesize();
    if (start) await audio.resume();
    else await audio.suspend();
    showState();
  } catch {
    $('#state').textContent = '音声を操作できません。ブラウザーの音声設定を確認してください。';
  } finally {
    play.disabled = false;
  }
}
$('#play').onclick = () => playback(audio?.state !== 'running');
const minutes = $('#minutes'), feedback = $('#feedback');
function clearTimer(message) {
  clearTimeout(timer);
  deadline = null;
  $('#cancel').disabled = true;
  minutes.removeAttribute('aria-invalid');
  feedback.className = '';
  feedback.textContent = message;
}
$('#cancel').onclick = () => clearTimer('タイマーを解除しました。');
$('form').onsubmit = event => {
  event.preventDefault();
  if (!minutes.validity.valid) {
    minutes.setAttribute('aria-invalid','true');
    feedback.className = 'error';
    feedback.textContent = '1〜60 の整数を入力してください。' + (deadline ? deadline+' に停止予定です。' : '');
    minutes.focus();
    return;
  }
  clearTimer('');
  const delay = minutes.valueAsNumber*60000;
  deadline = new Date(Date.now()+delay).toLocaleTimeString('ja-JP');
  feedback.textContent = deadline+' に停止します。';
  $('#cancel').disabled = false;
  timer = setTimeout(() => {
    clearTimer('設定時間になりました。');
    if (audio) playback(false);
  },delay);
};
function theme(dark) {
  document.documentElement.classList.toggle('dark',dark);
  $('#mode').textContent = dark ? 'ライト' : 'ダーク';
}
const origin = location.protocol === 'file:' ? '*' : location.origin;
$('#mode').onclick = () => {
  const dark = !document.documentElement.classList.contains('dark');
  theme(dark);
  if (parent !== window) parent.postMessage({boardTheme:dark?'dark':'light'},origin);
};
window.addEventListener('message',event => {
  if (event.source === parent && (origin === '*' || event.origin === origin) && event.data?.boardTheme)
    theme(event.data.boardTheme === 'dark');
});
if (parent !== window) parent.postMessage({boardReady:true},origin);
