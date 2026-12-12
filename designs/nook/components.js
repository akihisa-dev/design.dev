(() => {
  const { boardTheme: theme, boardIcon: icon } = window;
  const find = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const root = document.body;
  const presets = {
    read: { brightness: 88, kelvin: 2700, glyph: 'book' },
    relax: { brightness: 54, kelvin: 2300, glyph: 'sofa' },
    night: { brightness: 12, kelvin: 1800, glyph: 'moon' },
  };
  const state = { on: true, brightness: 88, kelvin: 2700, scene: 'read' };
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const format = n => n.toLocaleString('ja-JP');
  // Approximate screen colors for the labelled temperatures, not a device calibration.
  const stops = [[1800, '#FF712B'], [2700, '#FF964E'], [3500, '#FFD191'], [5000, '#EDF6FF']];
  function color(k) {
    const i = Math.max(1, stops.findIndex(([at]) => at >= k));
    const [a, left] = stops[i - 1], [b, right] = stops[i];
    const mix = (k - a) / (b - a);
    return '#' + [1, 3, 5].map(n => {
      const start = parseInt(left.slice(n, n + 2), 16);
      const end = parseInt(right.slice(n, n + 2), 16);
      return Math.round(start + (end - start) * mix).toString(16).padStart(2, '0');
    }).join('');
  }

  find('#controls').append(find('#controls-template').content.cloneNode(true));
  const dial = find('#dial');
  for (const el of all('[data-glyph]')) el.innerHTML = icon(el.dataset.glyph);
  for (const room of all('.room:empty')) room.innerHTML = find('.scene').innerHTML;
  for (const button of all('#modes button')) {
    button.insertAdjacentHTML('afterbegin', icon(presets[button.dataset.mode].glyph));
    const compact = button.cloneNode(true);
    compact.dataset.preset = button.dataset.mode;
    delete compact.dataset.mode;
    find('.remote .scene-switch').append(compact);
  }
  find('.presets').innerHTML = Object.entries(presets).map(([id, setting]) =>
    `<button data-preset="${id}" style="--preset-color:${color(setting.kelvin)};--intensity:${setting.brightness / 100}">
      <span class="preset-icon">${icon(setting.glyph)}</span>
      <span>${theme.scenes[id]}<small>${setting.brightness}%　${format(setting.kelvin)} K</small></span>
      <span class="chosen">${icon('check')}</span>
    </button>`).join('');
  find('#ticks').innerHTML = Array.from({ length: 55 }, (_, i) =>
    `<line x1="140" x2="140" y1="4" y2="${i % 3 === 0 ? 14 : 9}" transform="rotate(${i * 5 - 135} 140 140)"/>`
  ).join('');
  const ticks = all('#ticks line');
  const modeButtons = all('[data-mode],[data-preset]');
  const lights = all('[data-light-label]');
  const powers = all('.power');
  const temperatures = all('[data-temp]');
  const level = find('[data-level]');
  const tone = find('#tone');
  let previousKelvin;
  function paintRoom() {
    const { on, brightness, kelvin } = state;
    // Crossfade the room, including the reflected light, without fading the unlit furniture.
    root.style.setProperty('--output', on ? Math.pow(brightness / 100, .74) : 0);
    if (kelvin === previousKelvin) return;
    previousKelvin = kelvin;
    root.style.setProperty('--glow', color(kelvin));
    const t = (kelvin - 2700) / (kelvin < 2700 ? 900 : 2300);
    // Move the green and blue highlights toward the red channel as the lamp gets cooler.
    const g = t * (t < 0 ? .21 : .9), b = t * (t < 0 ? .26 : .86);
    tone.setAttribute('values', `1 0 0 0 0  ${g} ${1-g} 0 0 0  ${b} 0 ${1-b} 0 0  0 0 0 1 0`);
  }

  function render() {
    const { on, brightness, kelvin } = state;
    state.scene = Object.keys(presets).find(id =>
      presets[id].brightness === brightness && presets[id].kelvin === kelvin) ?? 'custom';
    root.dataset.scene = state.scene;
    root.dataset.power = on ? 'on' : 'off';
    paintRoom();
    const name = theme.scenes[state.scene] ?? '手動';
    const detail = on ? `点灯中 ・ ${name}` : '消灯中';
    for (const label of lights) label.textContent = detail;
    find('.scene').setAttribute('aria-label', '青緑の室内に置いたガラスの読書灯、' +
      (on ? `${name}、明るさ${brightness}%、色温度${kelvin}ケルビン` : '消灯中'));
    for (const button of powers) {
      button.setAttribute('aria-pressed', on);
      button.title = on ? '消灯する' : '点灯する';
    }
    for (const button of modeButtons) {
      button.setAttribute('aria-pressed', on && state.scene === (button.dataset.mode ?? button.dataset.preset));
    }
    for (const button of all('[data-k]')) {
      button.disabled = !on;
      button.setAttribute('aria-pressed', +button.dataset.k === kelvin);
    }
    for (const el of all('[data-brightness]')) el.textContent = brightness;
    for (const el of all('[data-kelvin]')) el.textContent = format(kelvin);
    for (const input of temperatures) {
      input.disabled = !on;
      input.value = kelvin;
      input.setAttribute('aria-valuetext', kelvin + 'ケルビン');
    }
    level.disabled = !on;
    level.value = brightness;
    level.setAttribute('aria-valuetext', brightness + '%');
    const progress = (brightness - 1) / 99;
    root.style.setProperty('--level', progress * 100 + '%');
    root.style.setProperty('--turn', 270 * progress - 135 + 'deg');
    dial.setAttribute('aria-disabled', !on);
    dial.tabIndex = on ? 0 : -1;
    dial.setAttribute('aria-valuenow', brightness);
    dial.setAttribute('aria-valuetext', brightness + '%');
    find('#scale').setAttribute('stroke-dasharray', progress * 100 + ' 100');
    ticks.forEach((tick, i) => tick.classList.toggle('on', i <= progress * (ticks.length - 1)));
    find('#dial-help').textContent = on ? 'ドラッグまたは矢印キーで調整' : '電源を入れると調整できます';
    for (const button of all('[data-step]')) {
      button.disabled = !on || (+button.dataset.step > 0 ? brightness === 100 : brightness === 1);
    }
    document.dispatchEvent(new Event('nookchange'));
  }

  function apply({ brightness, kelvin }) {
    Object.assign(state, { on: true, brightness, kelvin });
    render();
  }
  function off() { state.on = false; render(); }
  window.nook = { get: () => ({ ...state }), apply, off, color };
  document.addEventListener('scenechange', () => apply(presets[root.dataset.scene]));
  for (const button of powers) button.onclick = () => state.on ? off() : apply(state);
  for (const button of all('[data-preset]')) button.onclick = () => apply(presets[button.dataset.preset]);
  for (const button of all('[data-k]')) button.onclick = () => apply({ ...state, kelvin: +button.dataset.k });
  for (const input of temperatures) input.oninput = () => apply({ ...state, kelvin: +input.value });
  function setLevel(value) {
    if (state.on) apply({ ...state, brightness: clamp(Math.round(value), 1, 100) });
  }
  level.oninput = () => setLevel(+level.value);
  for (const button of all('[data-step]')) button.onclick = () => setLevel(state.brightness + +button.dataset.step);
  dial.onkeydown = event => {
    if (!state.on) return;
    const n = state.brightness;
    const keys = { Home: 1, End: 100, ArrowUp: n + 1, ArrowRight: n + 1,
      ArrowDown: n - 1, ArrowLeft: n - 1, PageUp: n + 10, PageDown: n - 10 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    setLevel(keys[event.key]);
  };

  // Follow the arc at the rim. A vertical drag from the centre is the fine adjustment.
  const wheel = find('.rotary');
  let drag;
  function turn(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const { x, y, originY, originLevel, linear, radius } = drag;
    if (linear) return setLevel(originLevel + (originY - event.clientY) * 50 / radius);
    const dx = event.clientX - x, dy = event.clientY - y;
    if (Math.hypot(dx, dy) < radius * .24) return;
    const angle = Math.atan2(dx, -dy) * 180 / Math.PI;
    // Keep a drag at the nearer endpoint when it crosses the gap below the dial.
    if (Math.abs(angle) > 135 && drag.moved) return setLevel(state.brightness > 50 ? 100 : 1);
    setLevel(1 + (angle + 135) * 99 / 270);
    drag.moved = true;
  }
  wheel.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0 || !state.on || event.target.closest('.stepper')) return;
    const box = wheel.getBoundingClientRect();
    const radius = box.width / 2, x = box.left + radius, y = box.top + radius;
    drag = { x, y, radius, id: event.pointerId, originY: event.clientY, originLevel: state.brightness,
      linear: Math.hypot(event.clientX - x, event.clientY - y) < radius * .56 };
    dial.focus({ preventScroll: true });
    wheel.setPointerCapture(event.pointerId);
    wheel.classList.add('turning');
    turn(event);
  };
  wheel.onpointermove = turn;
  wheel.onlostpointercapture = () => { drag = null; wheel.classList.remove('turning'); };
  render();
})();
