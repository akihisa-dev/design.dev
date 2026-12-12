(() => {
  const host = document.getElementById('controls');
  const find = id => document.getElementById('snd-' + id);
  const icon = window.boardIcon;
  const shapes = ['正弦波', '三角波', '矩形波'];
  const patterns = {
    'アクセント': [3, 1, 2, 1, 3, 0, 2, 1],
    '裏拍': [1, 3, 0, 3, 1, 3, 0, 2],
    '等間隔': [2, 2, 2, 2, 2, 2, 2, 2],
  };
  const notes = ['C4', 'C♯4', 'D4', 'D♯4', 'E4', 'F4', 'F♯4', 'G4', 'G♯4', 'A4', 'A♯4', 'B4', 'C5'];
  const levels = ['休符', '弱', '中', '強'];
  const duration = 4;
  let steps = [...patterns['アクセント']];
  let shape = 0;
  let saved;
  let context, source, buffer, gain, startTime, frame;
  let playbackRequest = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function tone(phase, type = shape) {
    const sine = Math.sin(phase);
    if (type === 1) return 2 * Math.asin(sine) / Math.PI;
    return type === 2 ? Math.sign(sine) : sine;
  }
  function wave(cycles, type = 0) {
    const path = Array.from({ length: 201 }, (_, i) =>
      (i ? 'L' : 'M') + i + ' ' + (20 - 16 * tone(i * Math.PI * cycles / 100, type)).toFixed(1));
    return `<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="${path.join('')}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
  }
  host.innerHTML = `
    <section class="group" id="actions">
      <h3>フレーズの試聴</h3>
      <div class="snd-player">
        <div class="snd-now"><b id="snd-note"></b><span id="snd-voice"></span><span id="snd-state" role="status">停止中</span></div>
        <div class="snd-track">
          <svg viewBox="0 0 960 120" preserveAspectRatio="none" id="snd-envelope" aria-hidden="true"></svg>
          <input type="range" id="snd-position" min="0" max="4" step="0.01" value="0" aria-label="再生位置（秒）">
        </div>
        <div class="snd-position"><span id="snd-time">0.00</span><span>4.00 s</span></div>
        <div class="snd-transport">
          <button id="snd-rewind" aria-label="先頭に戻す" title="先頭に戻す"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h2v16H5zM19 4 8 12l11 8Z"/></svg></button>
          <button id="snd-play" aria-label="音を再生" title="音を再生"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v18l15-9Z"/><path d="M5 3h5v18H5zm9 0h5v18h-5z"/></svg></button>
          <button id="snd-stop" aria-label="停止" title="停止"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg></button>
          <label>音量<input id="snd-volume" type="range" min="0" max="100" value="25"><output for="snd-volume" id="snd-gain">25%</output></label>
        </div>
      </div>
    </section>
    <section class="group" id="inputs">
      <h3>音色と鍵盤</h3>
      <div class="snd-instrument">
        <div>
          <div class="snd-shapes" role="group" aria-label="波形の種類">${shapes.map((name, i) => {
            return `<button data-shape="${i}">${wave(2, i)}${name}</button>`;
          }).join('')}</div>
          <label class="snd-tune">周波数<input type="number" id="snd-frequency" class="field" value="440" min="55" max="2093" required aria-describedby="snd-error"> Hz</label>
          <p id="snd-error" role="alert"></p>
        </div>
        <div class="snd-keys" role="group" aria-label="音の高さ">${notes.map((note, i) => {
          const hz = Math.round(440 * 2 ** ((i - 9) / 12));
          const black = note.includes('♯');
          const style = black ? `class="snd-sharp" style="left:${(i - notes.slice(0, i).filter(n => n.includes('♯')).length) * 12.5}%"` : '';
          return `<button ${style} data-hz="${hz}" aria-label="${note} ${hz} Hz" title="${note} · ${hz} Hz">${black ? '' : note}</button>`;
        }).join('')}</div>
      </div>
    </section>
    <section class="group" id="navigation">
      <h3>リズム</h3>
      <div class="snd-patterns" role="group" aria-label="リズムの選択">
        ${Object.keys(patterns).map(name => `<button>${name}</button>`).join('')}
      </div>
      <div class="snd-steps" role="group" aria-label="各拍の強さ">
        ${steps.map((_, i) => `<button data-step="${i}"><small>0${i+1}</small><i></i><span></span></button>`).join('')}
      </div>
    </section>
    <section class="group" id="feedback">
      <h3>フレーズ保存</h3>
      <div class="snd-memory">
        <form id="snd-form" novalidate>
          <label for="snd-name">フレーズ名</label>
          <div><input class="field" id="snd-name" required maxlength="24" value="フレーズ 01" aria-describedby="snd-message">
            <button class="btn" id="snd-save">${icon('bookmark')}保存</button></div>
          <p id="snd-message" role="status">このページで1件保持します。</p>
        </form>
        <div class="snd-slot">
          ${icon('wave')}<div><b id="snd-title">保存なし</b><small id="snd-meta"></small></div>
          <button id="snd-restore" class="btn secondary" disabled>読み込む</button>
          <button id="snd-delete" aria-label="保存したフレーズを削除" disabled>${icon('trash')}</button>
        </div>
      </div>
      <dialog id="snd-dialog" aria-labelledby="snd-question"><form method="dialog">
        <h4 id="snd-question"></h4>
        <button class="btn secondary" value="cancel">キャンセル</button>
        <button class="btn danger" value="delete">削除</button>
      </form></dialog>
    </section>`;
  const hz = find('frequency');
  const position = find('position');
  const play = find('play');
  const stepButtons = [...host.querySelectorAll('[data-step]')];

  // Each beat has a short attack and an exponential decay. The seek bar uses the same envelope.
  function envelope(time) {
    const beat = time * 2;
    const local = beat % 1;
    return (steps[Math.floor(beat)] || 0) / 3 * Math.min(1, local * 40, (1 - local) * 20) * Math.exp(-3 * local);
  }
  function seek(time) {
    position.value = time;
    find('time').textContent = Number(position.value).toFixed(2);
    find('track-progress').setAttribute('width', time * 960 / duration);
    stepButtons.forEach((button, i) => button.classList.toggle('playing', !!source && Math.floor(time * 2) === i));
  }
  function stop(time = 0) {
    playbackRequest++;
    cancelAnimationFrame(frame);
    if (source) {
      source.onended = null;
      gain.gain.setTargetAtTime(0, context.currentTime, .003);
      source.stop(context.currentTime + .02);
      source = null;
    }
    seek(time);
    play.classList.remove('playing');
    play.title = time && time < duration ? '再開' : '音を再生';
    play.setAttribute('aria-label', play.title);
    find('state').textContent = time === duration ? '再生終了' : time ? '一時停止' : '停止中';
  }
  function render() {
    buffer = null;
    const key = host.querySelector(`[data-hz="${hz.valueAsNumber}"]`);
    const valid = hz.validity.valid;
    find('note').textContent = valid ? (key ? key.title : hz.value + ' Hz') : '— Hz';
    find('voice').textContent = shapes[shape];
    hz.setAttribute('aria-invalid', !valid);
    find('error').textContent = valid ? '' : '55〜2093 Hz の整数を入力してください。';
    play.disabled = !valid || !steps.some(Boolean);
    find('save').disabled = !valid;
    if (valid && play.disabled) find('state').textContent = '全拍が休符です';
    host.querySelectorAll('[data-hz]').forEach(button => button.setAttribute('aria-pressed', button === key));
    host.querySelectorAll('[data-shape]').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.shape) === shape));
    host.querySelectorAll('.snd-patterns button').forEach(button =>
      button.setAttribute('aria-pressed', steps.every((v, i) => patterns[button.textContent][i] === v)));
    stepButtons.forEach((button, i) => {
      button.style.setProperty('--level', steps[i]);
      button.querySelector('span').textContent = levels[steps[i]];
      button.setAttribute('aria-label', `${i + 1}拍目、${levels[steps[i]]}。強さを変更`);
    });
    const bars = Array.from({length: 160}, (_, i) => {
      const h = 1 + 59 * envelope((i + .5) / 40);
      return `M${i * 6 + 3} ${60 - h}v${h * 2}`;
    }).join('');
    find('envelope').innerHTML = `<defs><clipPath id="snd-cut"><rect id="snd-track-progress" width="0" height="120"/></clipPath></defs>
      <g stroke-width="3.5" stroke-linecap="round"><path stroke="currentColor" d="${bars}"/><path stroke="white" clip-path="url(#snd-cut)" d="${bars}"/></g>`;
    seek(Number(position.value));
  }
  function tick() {
    const time = context.currentTime - startTime;
    if (time >= duration) return stop(duration);
    if (!reduced.matches || time - Number(position.value) >= .2) seek(time);
    frame = requestAnimationFrame(tick);
  }
  function synthesize() {
    const audio = context.createBuffer(1, duration * context.sampleRate, context.sampleRate);
    const channel = audio.getChannelData(0);
    const frequency = hz.valueAsNumber;
    for (let i = 0; i < channel.length; i++) {
      const t = i / context.sampleRate;
      channel[i] = envelope(t) * tone(t * frequency * 2 * Math.PI);
    }
    return audio;
  }
  function start(offset) {
    buffer ??= synthesize();
    gain = context.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(find('volume').value * .0006, context.currentTime, .005);
    source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(gain).connect(context.destination);
    source.onended = event => { if (event.target === source) stop(duration); };
    startTime = context.currentTime - offset;
    source.start(0, offset);
    play.classList.add('playing');
    play.title = '一時停止';
    play.setAttribute('aria-label', play.title);
    find('state').textContent = '再生中';
    tick();
  }
  play.onclick = async () => {
    if (source) return stop(Number(position.value));
    const request = ++playbackRequest;
    try {
      context ??= new AudioContext();
      await context.resume();
      if (request === playbackRequest && !document.hidden && !play.disabled) start(Number(position.value) % duration);
    } catch {
      if (request !== playbackRequest) return;
      stop();
      find('state').textContent = '再生できません';
    }
  };
  position.oninput = () => {
    const running = !!source;
    const time = Number(position.value);
    stop(time);
    if (running && time < duration) start(time);
  };
  find('volume').oninput = event => {
    find('gain').textContent = event.target.value + '%';
    if (source) gain.gain.setTargetAtTime(event.target.value * .0006, context.currentTime, .01);
  };
  find('rewind').onclick = () => {
    const running = !!source;
    stop();
    if (running) start(0);
  };
  find('stop').onclick = () => stop();
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(Number(position.value)); });
  window.addEventListener('pagehide', () => {
    stop();
    context?.close();
    context = null;
    buffer = null;
  });
  hz.oninput = () => { stop(); render(); };
  for (const button of host.querySelectorAll('[data-hz], [data-shape], [data-step], .snd-patterns button')) {
    button.onclick = () => {
      stop();
      const data = button.dataset;
      if ('hz' in data) hz.value = data.hz;
      else if ('shape' in data) shape = Number(data.shape);
      else if ('step' in data) steps[data.step] = (steps[data.step] + 1) % levels.length;
      else steps = [...patterns[button.textContent]];
      render();
    };
  }

  const name = find('name');
  const dialog = find('dialog');
  function showSaved(message) {
    host.querySelector('.snd-slot').classList.toggle('saved', !!saved);
    find('title').textContent = saved ? saved.name : '保存なし';
    find('meta').textContent = saved ? `${saved.hz} Hz · ${shapes[saved.shape]}` : '';
    find('restore').disabled = find('delete').disabled = !saved;
    find('message').textContent = message;
    find('save').lastChild.textContent = saved ? '上書き' : '保存';
  }
  name.oninput = () => {
    name.removeAttribute('aria-invalid');
    find('message').textContent = saved ? '保存済みのフレーズを上書きします。' : 'このページで1件保持します。';
  };
  find('form').onsubmit = event => {
    event.preventDefault();
    if (!name.value.trim()) {
      name.setAttribute('aria-invalid', true);
      find('message').textContent = 'フレーズ名を入力してください。';
      name.focus();
      return;
    }
    saved = { name: name.value.trim(), hz: hz.value, shape, steps: [...steps] };
    showSaved('フレーズを保存しました。');
  };
  find('restore').onclick = () => {
    stop();
    name.value = saved.name;
    name.removeAttribute('aria-invalid');
    hz.value = saved.hz;
    shape = saved.shape;
    steps = [...saved.steps];
    render();
    showSaved('保存したフレーズを読み込みました。');
  };
  find('delete').onclick = () => {
    find('question').textContent = `「${saved.name}」を削除しますか？`;
    dialog.returnValue = '';
    dialog.showModal();
  };
  dialog.onclose = () => {
    if (dialog.returnValue !== 'delete') return;
    saved = null;
    showSaved('保存したフレーズを削除しました。');
    name.focus();
  };
  render();

  // Keep frequency previews in sync with search, sorting, filtering and paging.
  window.boardTheme.onRecordsRender = body => {
    body.querySelectorAll('.rec-name').forEach(row => {
      const frequency = parseFloat(row.querySelector('small').textContent);
      const sample = row.querySelector('span');
      sample.innerHTML = wave(1 + Math.log2(frequency / 55));
      sample.title = frequency + ' Hz';
    });
  };
  document.addEventListener('DOMContentLoaded', () => {
    const drawer = document.querySelector('#records .rec-drawer');
    const load = document.createElement('button');
    load.className = 'btn';
    load.textContent = 'この周波数を鍵盤に反映';
    load.onclick = () => {
      stop();
      hz.value = parseFloat(drawer.querySelectorAll('dd')[1].textContent);
      render();
      drawer.close();
      hz.focus({preventScroll:true});
      document.querySelector('#inputs').scrollIntoView();
    };
    drawer.append(load);
  });
})();
