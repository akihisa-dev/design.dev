(() => {
  const { boardIcon: icon, boardTheme: theme, aoyaWalk: walk } = window;
  const places = {
    pier: ['bridge', '遊覧船が発着する木の桟橋。対岸まで見渡せます。'],
    tower: ['tower', '商店街の広場に立つ石造りの時計塔。毎正時に鐘が鳴ります。'],
    hill: ['mountain', '石段を上った先にある展望台。湖と屋根の連なりを一望できます。'],
  };
  const find = sel => document.querySelector(sel);
  const pins = [...document.querySelectorAll('[data-mode]')];
  const place = find('#place');
  const action = find('#place .choose');
  const close = find('#place .dismiss');
  let openPin;
  find('.start span').innerHTML = icon('arrow-down');
  close.innerHTML = icon('close');
  for (const pin of pins) {
    const key = pin.dataset.mode;
    pin.innerHTML = icon(places[key][0]) + '<span>' + theme.scenes[key] + '</span>';
    pin.setAttribute('aria-controls', 'place');
    pin.addEventListener('click', () => show(openPin === pin ? null : pin));
  }

  function refresh() {
    for (const pin of pins) {
      const key = pin.dataset.mode;
      const included = walk.has(key);
      pin.removeAttribute('aria-pressed');
      pin.setAttribute('aria-expanded', pin === openPin);
      pin.setAttribute('aria-label', theme.scenes[key] + (included ? '、旅程に追加済み' : '、未選択'));
      pin.classList.toggle('included', included);
    }
    if (!openPin) return;
    const chosen = walk.has(openPin.dataset.mode);
    action.innerHTML = chosen ? icon('minus') + '旅程から外す' : icon('plus') + '旅程に追加';
  }

  function show(pin) {
    openPin = pin;
    refresh();
    place.hidden = !pin;
    if (!pin) return;
    const key = pin.dataset.mode;
    find('#place-title').textContent = theme.scenes[key];
    find('#place small').textContent = '滞在 ' + walk.stay(key) + '分';
    find('#place p').textContent = places[key][1];
    action.focus({ preventScroll: true });
  }
  function dismiss() {
    const pin = openPin;
    show(null);
    pin?.focus({ preventScroll: true });
  }
  action.onclick = () => walk.toggle(openPin.dataset.mode);
  close.onclick = dismiss;
  find('#place a').onclick = () => show(null);
  document.addEventListener('walkchange', refresh);
  document.addEventListener('keydown', event => {
    if (openPin && event.key === 'Escape') dismiss();
  });
  document.addEventListener('click', event => {
    if (openPin && !event.composedPath().includes(place) && !event.target.closest('[data-mode]')) show(null);
  });
  document.addEventListener('focusin', event => {
    if (openPin && !event.target.closest('#place, [data-mode]')) show(null);
  });
  refresh();
})();
