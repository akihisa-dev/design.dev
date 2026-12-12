(() => {
  const icon = window.boardIcon;
  const find = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  // Distances in metres along the fictional town's street grid.
  const stops = {
    station: { name: '青谷駅', x: 0, y: 0 },
    market: { name: '朝市通り', stay: 20, x: 240, y: 160 },
    tower: { name: '時計塔', stay: 15, x: 480, y: 320 },
    pier: { name: '湖畔の桟橋', stay: 25, x: 960, y: 240 },
    hill: { name: '丘の展望台', stay: 20, x: 720, y: 1040 },
    museum: { name: '青谷美術館', stay: 40, x: 240, y: 800 },
    cafe: { name: '湖畔の喫茶室', stay: 30, x: 1040, y: 560 },
  };
  const order = ['market', 'tower', 'pier'];
  const visited = new Set();
  const speed = { 60: 'ゆっくり', 80: 'ふつう', 100: '早歩き' };
  const pad = n => String(n).padStart(2, '0');
  const duration = n => (n >= 60 ? Math.floor(n / 60) + '時間' : '') + (n % 60 || !n ? n % 60 + '分' : '');
  const clock = n => n === null ? '—:—' :
    (n >= 1440 ? '翌 ' : '') + pad(Math.floor(n / 60) % 24) + ':' + pad(n % 60);
  const distance = n => (n / 1000).toFixed(2) + ' km';
  const cuts = {
    market: 'M6 47h84M16 47V24l8-10h48l8 10v23M16 24h64M20 28h56M30 14l-5 10m14-10-3 10m12-10v10m9-10 3 10m6-10 5 10M22 47V32h15v15m4 0V32h12v15m7-10h14v10M15 40h22M25 32v8m5-8v8M49 13V7h9l-3 3 3 3zM5 43V25m-4 6 4-10 4 10m76 15V28m-4 7 4-10 4 10',
    tower: 'M3 47h90M32 47h32M37 47V20h22v27M33 20l15-15 15 15zM48 5V1m-9 18 9-14 3 14M42 29a6 6 0 1 1 12 0 6 6 0 0 1-12 0m6-4v4l3 1M37 37h22M43 47v-6m5 6v-6m5 6v-6M12 47V35h15v12M6 35l13-9 13 9zM17 40v3m5-3v3M68 47V33h15v14m-20-14 12-8 14 8zM73 37v5m5-5v5M10 16l4 1 4-3m53-1 5 2 4-2',
    pier: 'M1 30h94M2 34h31m35 0h26M8 38h17m50 0h14M2 43h17m60 0h14M2 28l16-10 14 11m-10-8 12-9 14 11 16-13 26 19m-40-7 12-7 10 6M40 30 22 50h52L56 30M36 34h24m-28 5h32m-38 6h44M30 30v15m36-15v15M17 35v15m62-15v15M42 6l4 2 5-3',
    hill: 'M4 47h88M1 40l18-13 6 4L48 6l20 22 7-6 19 18M28 29l12-10 3 3 6-6 7 8 2-3 7 8M48 7l-3 8m3-9 4 8M6 47c18-5 22-11 37-11s19 7 45 11M35 36v-6h22v7m-16-7v5m9-5v6M22 45V31l-5 9h10l-5-9m50 13V30l-6 9h11l-5-9M80 14a5 5 0 1 0-10 0 5 5 0 0 0 10 0M44 40l-8 6m12-5-3 5',
    museum: 'M6 47h84M14 44h68m-63-3h58M18 22h60M15 19 48 6l33 13H15m12-3 21-8 21 8M23 40V25h4v15m8 0V25h4v15m7 0V25h4v15m7 0V25h4v15m8 0V25h4v15M10 47V29m0-6c-9 13-3 20 0 16 4 4 9-3 0-16M86 47V29m0-6c-9 13-3 20 0 16 4 4 9-3 0-16',
    cafe: 'M2 47h92M18 43h56m-45 4-11-4m48 4 8-4M22 20Q24 43 46 43T70 20zM26 25h40M25 29h42M28 33h35M67 35q15-2 15-9t-12-2M35 16Q31 13 35 10t0-6M46 15Q42 12 46 9t0-6M57 16Q53 13 57 10t0-6M6 44V18m-4 6 4-11 4 11m1 20V26m76 18V18m-4 6 4-11 4 11',
  };
  function stamp(id, i) {
    return `<button class="walk-stamp" data-stop="${id}" aria-label="${stops[id].name}">
      <span class="walk-face">
        <small aria-hidden="true">AOYA　${pad(i + 1)}</small>
        <svg viewBox="0 0 96 54" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round">
          <path d="${cuts[id]}"/>
          <path d="M5 50h86M12 52h54" opacity=".55"/>
        </svg>
        <b>${stops[id].name}</b>
      </span>
      <span class="walk-choice"></span>
    </button>`;
  }
  function action(id, cmd, label, glyph) {
    const text = stops[id].name + label;
    return `<button data-do="${cmd}" title="${text}" aria-label="${text}">${icon(glyph)}</button>`;
  }
  function row(id) {
    return `<li data-waypoint="${id}">
      <div class="walk-place"><b>${stops[id].name}</b><span></span></div>
      <div class="walk-stay">
        ${action(id, 'less', 'の滞在を5分短くする', 'minus')}
        <span></span>
        ${action(id, 'more', 'の滞在を5分延ばす', 'plus')}
      </div>
      <div class="walk-tools">
        ${action(id, 'up', 'を一つ前に移動', 'arrow-up')}
        ${action(id, 'down', 'を一つ後に移動', 'arrow-down')}
        ${action(id, 'remove', 'を旅程から外す', 'close')}
      </div>
    </li>`;
  }
  const ids = Object.keys(cuts);
  find('#controls').innerHTML = `
    <div class="group" id="actions">
      <h3>立ち寄り先</h3>
      <div class="walk-catalog">${ids.map(stamp).join('')}</div>
      <p class="walk-total" role="status"></p>
    </div>
    <div class="group" id="inputs">
      <h3>出発時刻と歩き方</h3>
      <div class="walk-ticket">
        <div class="walk-at">
          <label for="walk-time">${icon('station')}青谷駅 発</label>
          <input id="walk-time" type="time" value="09:00" required aria-describedby="walk-error">
        </div>
        <fieldset class="walk-speed"><legend>歩く速さ</legend>
          ${Object.entries(speed).map(([rate, label]) => `<label><input type="radio" name="walk-speed" value="${rate}" ${rate === '80' ? 'checked' : ''}>${label}<small>分速${rate} m</small></label>`).join('')}
        </fieldset>
        <div class="walk-arrival"><span>青谷駅 着</span><strong></strong></div>
      </div>
      <p id="walk-error" role="alert"></p>
    </div>
    <div class="group" id="navigation">
      <h3>巡る順番と滞在時間</h3>
      <div class="walk-timetable">
        <div class="walk-end"><span>青谷駅 発</span><b></b></div>
        <ol></ol>
        <div class="walk-end"><span>青谷駅 着</span><b></b><small></small></div>
      </div>
      <p class="walk-empty">立ち寄り先がありません。</p>
      <a class="walk-link" href="#actions">${icon('plus')}立ち寄り先を選ぶ</a>
    </div>
    <div class="group" id="feedback">
      <h3>しおりの保存</h3>
      <div class="walk-export">
        <a class="walk-link" href="#example">${icon('book')}しおりを見る</a>
        <button class="walk-save" aria-haspopup="dialog">${icon('download')}テキストで保存</button>
      </div>
      <p class="walk-note" role="status"></p>
      <dialog id="walk-dialog" aria-labelledby="walk-title">
        <form novalidate>
          <h4 id="walk-title">しおりを保存</h4>
          <p></p>
          <label for="walk-name">しおりの名前</label>
          <input id="walk-name" class="field" type="text" value="青谷の散策" autocomplete="off" required aria-describedby="walk-name-error">
          <div role="alert" id="walk-name-error"></div>
          <div class="walk-export">
            <button type="button" class="walk-cancel">キャンセル</button>
            <button class="walk-save" type="submit">${icon('download')}保存する</button>
          </div>
        </form>
      </dialog>
    </div>`;
  find('#records').innerHTML = `
    <div class="group" id="data">
      <h3>所要時間</h3>
      <dl class="walk-facts">
        <div><dt>合計</dt><dd></dd></div>
        <div><dt>徒歩</dt><dd></dd></div>
        <div><dt>滞在</dt><dd></dd></div>
        <div><dt>歩く距離</dt><dd></dd></div>
      </dl>
      <div class="walk-measure" aria-hidden="true"></div>
    </div>`;
  find('#walk-preview').innerHTML = `
    <div class="walk-book">
      <div class="walk-cover">
        <img src="town.png" alt="">
        <div><span lang="en">Aoya</span><h3>青谷 散策のしおり</h3></div>
      </div>
      <div class="walk-page">
        <h4>訪問スタンプ<span></span></h4>
        <p></p>
        <div class="walk-stamps"></div>
        <div class="walk-export">
          <a class="walk-link" href="#navigation">${icon('edit')}旅程を編集</a>
          <button class="walk-save" aria-haspopup="dialog">${icon('download')}保存</button>
        </div>
      </div>
    </div>
    <p class="walk-foot">架空の町の散策例です。旅程と訪問スタンプは再読み込みで初期状態に戻ります。</p>`;

  const time = find('#walk-time');
  const list = find('.walk-timetable ol');
  const stamps = find('.walk-stamps');
  const rows = {};
  const visits = {};
  for (const id of ids) {
    list.insertAdjacentHTML('beforeend', row(id));
    rows[id] = list.lastElementChild;
    stamps.insertAdjacentHTML('beforeend', `<button data-visit="${id}">
      <span></span><b>${stops[id].name}</b><i>${icon('stamp')}<em></em></i>
    </button>`);
    visits[id] = stamps.lastElementChild;
    visits[id].onclick = () => {
      if (!visited.delete(id)) visited.add(id);
      updateStamps();
    };
  }
  function updateStamps() {
    find('.walk-page h4 span').textContent = visited.size + ' / ' + order.length;
    for (const id of order) {
      visits[id].setAttribute('aria-pressed', visited.has(id));
      visits[id].querySelector('em').textContent = visited.has(id) ? '訪問済' : '押す';
    }
  }
  function plan() {
    const rate = find('[name=walk-speed]:checked').value;
    let metres = 0, walking = 0, staying = 0;
    let from = stops.station;
    const start = time.validity.valid ? time.valueAsNumber / 60000 : null;
    const legs = [...order, 'station'].map(id => {
      const to = stops[id];
      const length = Math.abs(from.x - to.x) + Math.abs(from.y - to.y);
      const minutes = Math.ceil(length / rate);
      metres += length;
      walking += minutes;
      const arrival = start === null ? null : start + walking + staying;
      staying += to.stay || 0;
      from = to;
      return { id, minutes, arrival: clock(arrival), depart: clock(arrival === null ? null : arrival + (to.stay || 0)) };
    });
    return { rate, metres, walking, staying, depart: clock(start), end: legs.at(-1).arrival, legs };
  }

  function refresh() {
    const { walking, staying, metres, end, depart, legs } = plan();
    const empty = !order.length;
    const invalid = !time.validity.valid;
    time.setAttribute('aria-invalid', invalid);
    find('#walk-error').textContent = invalid ? '青谷駅の出発時刻を入力してください。' : '';
    find('.walk-note').textContent = empty ? '立ち寄り先を選ぶと保存できます。' : invalid ? '出発時刻を入力すると保存できます。' : '';
    for (const save of all('.walk-save[aria-haspopup]')) save.disabled = empty || invalid;
    find('.walk-empty').hidden = !empty;
    find('.walk-timetable').hidden = empty;
    find('.walk-arrival strong').textContent = empty ? '—:—' : end;
    find('.walk-total').textContent = `${order.length}か所　徒歩 ${walking}分　滞在 ${duration(staying)}`;
    for (const button of all('[data-stop]')) {
      const number = order.indexOf(button.dataset.stop);
      button.setAttribute('aria-pressed', number >= 0);
      button.querySelector('.walk-choice').innerHTML = number >= 0 ? icon('check') + (number + 1) + '番目' : icon('plus') + '追加';
    }
    find('.walk-end b').textContent = depart;
    find('.walk-end:last-child b').textContent = end;
    find('.walk-end small').textContent = '徒歩 ' + legs.at(-1).minutes + '分';
    for (const id of ids) {
      rows[id].hidden = visits[id].hidden = !order.includes(id);
    }
    for (const [i, leg] of legs.slice(0, -1).entries()) {
      const { id, minutes, arrival, depart } = leg;
      const row = rows[id];
      row.querySelector('.walk-place span').textContent = `徒歩 ${minutes}分　${arrival} – ${depart}`;
      row.querySelector('.walk-stay span').textContent = stops[id].stay + '分';
      row.querySelector('[data-do=less]').disabled = stops[id].stay <= 5;
      row.querySelector('[data-do=more]').disabled = stops[id].stay >= 120;
      row.querySelector('[data-do=up]').disabled = i === 0;
      row.querySelector('[data-do=down]').disabled = i === order.length - 1;
      visits[id].querySelector('span').textContent = arrival;
      if (list.children[i] !== row) list.insertBefore(row, list.children[i]);
      if (stamps.children[i] !== visits[id]) stamps.insertBefore(visits[id], stamps.children[i]);
    }
    const figures = [duration(walking + staying), duration(walking), duration(staying), distance(metres)];
    all('.walk-facts dd').forEach((dd, i) => { dd.textContent = figures[i]; });
    find('.walk-measure').style.setProperty('--walk-share', (walking / (walking + staying || 1)) * 100 + '%');
    find('.walk-measure').hidden = empty;
    find('.walk-page p').textContent = empty ? '立ち寄り先を選んでください。' : invalid ? '出発時刻を入力してください。' :
      `青谷駅　${depart} 発　${end} 着`;
    updateStamps();
    document.dispatchEvent(new Event('walkchange'));
  }
  function toggle(id) {
    if (!ids.includes(id)) return;
    const i = order.indexOf(id);
    if (i >= 0) {
      order.splice(i, 1);
      visited.delete(id);
    } else order.push(id);
    refresh();
  }
  window.aoyaWalk = { has: id => order.includes(id), stay: id => stops[id].stay, toggle };
  for (const button of all('[data-stop]')) button.onclick = () => toggle(button.dataset.stop);
  time.oninput = refresh;
  for (const input of all('[name=walk-speed]')) input.onchange = refresh;
  list.onclick = event => {
    const target = event.target.closest('[data-do]');
    if (!target || target.disabled) return;
    const cmd = target.dataset.do;
    const id = target.closest('li').dataset.waypoint;
    const i = order.indexOf(id);
    let next = target;
    if (cmd === 'remove') {
      toggle(id);
      const adjacent = order[i] || order[i - 1];
      next = adjacent ? rows[adjacent].querySelector('[data-do=remove]') : find('#navigation a');
    } else if (cmd === 'more' || cmd === 'less') {
      stops[id].stay += cmd === 'more' ? 5 : -5;
      refresh();
    } else {
      const j = i + (cmd === 'up' ? -1 : 1);
      const other = order[j];
      const before = [id, other].map(key => rows[key].getBoundingClientRect().top);
      [order[i], order[j]] = [other, id];
      refresh();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        [id, other].forEach((key, k) => {
          const dy = before[k] - rows[key].getBoundingClientRect().top;
          rows[key].animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
        });
      }
    }
    if (next.disabled) {
      const reverse = { less: 'more', more: 'less', up: 'down', down: 'up' };
      next = rows[id].querySelector('[data-do=' + reverse[cmd] + ']');
    }
    next.focus({ preventScroll: true });
    next.scrollIntoView({ block: 'nearest' });
  };

  const dialog = find('#walk-dialog');
  const title = find('#walk-name');
  const error = find('#walk-name-error');
  function clearError() {
    title.removeAttribute('aria-invalid');
    error.textContent = '';
  }
  for (const save of all('.walk-save[aria-haspopup]')) {
    save.onclick = () => {
      clearError();
      const { depart, end, walking, staying } = plan();
      find('#walk-dialog p').textContent = `${depart} 発　${end} 着　${duration(walking + staying)}`;
      dialog.showModal();
      title.focus();
      title.select();
    };
  }
  title.oninput = clearError;
  find('.walk-cancel').onclick = () => dialog.close();
  find('#walk-dialog form').onsubmit = event => {
    event.preventDefault();
    const name = title.value.trim();
    if (!name || [...name].length > 24 || /[\\/:*?"<>|]/.test(name)) {
      error.textContent = '名前は1〜24文字で、記号（\\ / : * ? " < > |）は使わずに入力してください。';
      title.setAttribute('aria-invalid', 'true');
      title.focus();
      return;
    }
    const { depart, rate, walking, staying, metres, legs } = plan();
    const lines = [
      name, '青谷 散策のしおり（架空の町）', '',
      `合計 ${duration(walking + staying)}　徒歩 ${walking}分　滞在 ${duration(staying)}`,
      `歩く距離 ${distance(metres)}　分速 ${rate} m`, '', depart + ' 青谷駅 発',
    ];
    for (const { id, minutes, arrival, depart } of legs) {
      lines.push('　徒歩 ' + minutes + '分');
      if (id === 'station') lines.push(arrival + ' 青谷駅 着');
      else lines.push(`${arrival} – ${depart}　${stops[id].name}　${stops[id].stay}分　${visited.has(id) ? '訪問済' : '未訪問'}`);
    }
    const file = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.download = name + '.txt';
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    dialog.close();
    find('.walk-note').textContent = `「${link.download}」のダウンロードを開始しました。`;
  };
  refresh();
})();
