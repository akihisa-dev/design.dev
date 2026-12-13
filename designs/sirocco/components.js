(() => {
  const find = selector => document.querySelector(selector);
  const icon = window.boardIcon;
  find('#controls').innerHTML = `
    <div id="actions"><div><small role="status"></small><div role="timer"></div></div><button class="toggle"></button></div>
    <fieldset id="inputs"><legend>集中時間</legend>
      <div class="choices">${[5,15,25,50].map(n => `<button data-min="${n}">${n}分</button>`).join('')}</div>
      <label><input id="minutes" type="number" min="0" max="99" value="25" required> 分</label>
      <label><input id="seconds" type="number" min="0" max="59" value="0" required> 秒</label>
      <div id="error" role="alert"></div>
    </fieldset>
    <div id="navigation"><h3>風景</h3><div class="choices">${find('#modes').innerHTML}</div></div>
    <div id="feedback"><button id="reset">${icon('reset')}リセット</button>
      <dialog><form method="dialog"><h3>計測を取り消しますか？</h3><p>今回の時間は記録に残りません。</p>
      <button value="cancel" autofocus>戻る</button><button value="reset">取り消す</button></form></dialog>
    </div>
    <div id="data"><h3>完了した集中時間</h3><output>0 回　00:00</output></div>`;
  const fields = [find('#minutes'),find('#seconds')];
  const toggles = document.querySelectorAll('.toggle');
  const presets = document.querySelectorAll('[data-min]');
  const dialog = find('#feedback dialog');
  let phase = '設定中';
  let duration, remaining, deadline, interval;
  let count = 0, total = 0;
  const format = ms => {
    const seconds = Math.ceil(ms/1000);
    return [Math.floor(seconds/60),seconds%60].map(n => String(n).padStart(2,'0')).join(':');
  };
  function display() {
    document.querySelectorAll('[role=timer]').forEach(el => el.textContent = duration ? format(remaining) : '--:--');
    const progress = duration ? 1 - remaining/duration : 0;
    find('#arc').style.strokeDasharray = progress+' 1';
    find('#star').setAttribute('transform',`rotate(${360*progress} 150 150)`);
  }
  function update() {
    const running = phase === '集中中';
    const active = running || phase === '一時停止中';
    find('#inputs').disabled = active;
    find('#reset').disabled = !active;
    find('#actions small').textContent = find('.dial small').textContent = phase;
    toggles.forEach(button => {
      button.disabled = !duration;
      button.innerHTML = icon(running?'pause':'play') + (running?'一時停止':active?'再開':phase==='完了'?'もう一度':'開始');
    });
    display();
  }
  function configure() {
    phase = '設定中';
    const [m,s] = fields.map(field => field.valueAsNumber);
    duration = remaining = fields.every(field => field.validity.valid) ? (m*60+s)*1000 : 0;
    find('#error').textContent = duration ? '' : '分は0〜99、秒は0〜59の整数で、合計1秒以上にしてください。';
    fields.forEach(field => field.setAttribute('aria-invalid', !field.validity.valid || m+s===0));
    presets.forEach(button => button.setAttribute('aria-pressed', duration === button.dataset.min*60000));
    update();
  }
  fields.forEach(field => field.addEventListener('input',configure));
  presets.forEach(button => button.onclick = () => {
    fields[0].value = button.dataset.min;
    fields[1].value = 0;
    configure();
  });
  function tick() {
    remaining = Math.max(0,deadline-Date.now());
    if (remaining) return display();
    clearInterval(interval);
    phase = '完了';
    total += duration;
    find('#data output').textContent = `${++count} 回　${format(total)}`;
    if (dialog.open) dialog.close('cancel');
    update();
  }
  toggles.forEach(button => button.onclick = () => {
    if (phase === '集中中') {
      clearInterval(interval);
      tick();
      if (!remaining) return;
      phase = '一時停止中';
    } else {
      if (!remaining) remaining = duration;
      phase = '集中中';
      deadline = Date.now()+remaining;
      interval = setInterval(tick,200);
    }
    update();
  });
  find('#reset').onclick = () => {
    dialog.returnValue = 'cancel';
    dialog.showModal();
  };
  dialog.onclose = () => {
    if (dialog.returnValue !== 'reset') return;
    clearInterval(interval);
    configure();
  };
  find('#navigation').querySelectorAll('[data-mode]').forEach(button => {
    button.onclick = () => find(`#modes [data-mode="${button.dataset.mode}"]`).click();
  });
  configure();
})();
