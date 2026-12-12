(() => {
  const host = document.getElementById('records');
  const icon = window.boardIcon;
  const data = window.boardTheme.records ?? (document.body.dataset.theme === 'sound' ? {
    title: '波形の保存履歴',
    columns: ['波形名', '周波数', '音域', '保存日時'],
    rowIcon: 'wave',
    groups: ['低音', '中音', '高音'].map(name => ({ name, icon: 'wave', highlight: true })),
    rows: [
      ['ピアノ A4', '440 Hz', 2, '12/09 14:32'],
      ['フルート C6', '1047 Hz', 3, '12/09 11:08'],
      ['ベース E2', '82 Hz', 1, '12/08 16:45'],
      ['ギター B3', '247 Hz', 2, '12/08 10:00'],
      ['ベル A6', '1760 Hz', 3, '12/07 17:12'],
      ['チェロ C2', '65 Hz', 1, '12/07 12:00'],
      ['ピアノ C4', '262 Hz', 2, '12/06 15:24'],
      ['ベース A1', '55 Hz', 1, '12/05 13:09'],
      ['シンセ C7', '2093 Hz', 3, '12/05 09:08'],
    ],
  } : {
    title: 'ログイン履歴',
    columns: ['端末', '地域', '状態', 'ログイン日時'],
    rowIcon: 'monitor',
    groups: [{ name: '未確認', icon: 'alert', highlight: true }, { name: '確認済み', icon: 'check' }],
    rows: [
      ['MacBook Pro', '東京', 1, '12/09 02:14'],
      ['iPhone', '横浜', 2, '12/08 19:32'],
      ['Windows PC', '大阪', 2, '12/08 13:06'],
      ['iPad', '京都', 1, '12/07 10:52'],
      ['MacBook Air', '仙台', 2, '12/06 21:00'],
      ['iPhone', '札幌', 2, '12/06 10:42'],
      ['Windows PC', '東京', 1, '12/05 16:35'],
      ['iPad', '福岡', 2, '12/05 15:11'],
      ['MacBook Pro', '大阪', 2, '12/04 14:29'],
    ],
  });
  const { title, columns, groups, rowIcon } = data;
  const onRender = data.onRender ?? window.boardTheme.onRecordsRender;
  const choices = ['すべて', ...groups.map(group => group.name)];
  const searchLabel = columns.slice(0, 2).join('・');
  const rows = data.rows.map(([name, detail, group, date], id) => ({ name, detail, group, date, id }));

  host.innerHTML = `
    <section class="group" id="data">
      <h3>${window.boardTheme.groupLabels?.[4] ?? 'データ表示'}</h3>
      <div class="rec-toolbar">
        <h4>${title}</h4>
        <label class="rec-search">${icon('search')}<input class="field" type="search" aria-label="${searchLabel}で検索" placeholder="${searchLabel}"></label>
        <button class="btn secondary icon-only rec-refresh" aria-label="${title}を再読み込み">${icon('refresh')}</button>
      </div>
      <div class="rec-summary" aria-hidden="true">
        ${choices.slice(1).map((_, i) => `<span data-series="${i + 1}"></span>`).join('')}
      </div>
      <div class="rec-filters" role="group" aria-label="${columns[2]}で絞り込み">
        ${choices.map((name, i) => `<button data-series="${i}">${name} <span></span></button>`).join('')}
      </div>
      <table class="rec-table" aria-label="${title}">
        <thead><tr>
          <th scope="col">${columns[0]}</th>
          <th scope="col">${columns[2]}</th>
          <th scope="col" class="rec-sort"><button aria-label="${columns[3]}で並べ替え"><span>${columns[3].slice(0, -2)}</span>日時${icon('arrow-up')}</button></th>
          <th scope="col" aria-label="詳細"></th>
        </tr></thead>
        <tbody></tbody>
      </table>
      <div class="rec-empty" hidden>
        ${icon('search')}<p>一致する記録がありません</p>
        <button class="btn secondary">絞り込みを解除</button>
      </div>
      <div class="rec-footer">
        <span role="status"></span>
        <div class="rec-pages" role="group" aria-label="${title}のページ送り">
          <button aria-label="前のページ">${icon('chevron-left')}</button>
          <span></span>
          <button aria-label="次のページ">${icon('chevron-right')}</button>
        </div>
      </div>
      <dialog class="rec-drawer" aria-labelledby="rec-title">
        <form method="dialog"><button class="btn secondary icon-only" aria-label="詳細を閉じる">${icon('close')}</button></form>
        <h4 id="rec-title">${title}の詳細</h4>
        <dl></dl>
      </dialog>
    </section>`;

  const get = selector => host.querySelector(selector);
  const search = get('input');
  const filters = host.querySelectorAll('.rec-filters button');
  const segments = host.querySelectorAll('.rec-summary span');
  const body = get('tbody');
  const sort = get('.rec-sort');
  const refresh = get('.rec-refresh');
  const pages = get('.rec-pages');
  const [previous, next] = pages.querySelectorAll('button');
  const drawer = get('dialog');
  const size = 4;
  let group = 0;
  let page = 0;
  let ascending = false;
  let loading = false;

  function rowView({ name, detail, date, group, id }) {
    const badge = groups[group - 1];
    const [day, time] = date.split(' ');
    return `<tr>
      <td><div class="rec-name"><span>${icon(rowIcon)}</span><div>${name}<small>${detail}</small></div></div></td>
      <td><span class="rec-badge${badge.highlight ? ' rec-highlight' : ''}">${badge.icon ? icon(badge.icon) : ''}${badge.name}</span></td>
      <td>${day} <span>${time}</span></td>
      <td><button data-row="${id}" aria-label="${name} ${date} の詳細" aria-haspopup="dialog">${icon('chevron-right')}</button></td>
    </tr>`;
  }

  function render() {
    const query = search.value.trim().toLowerCase();
    const matches = rows.filter(row => (row.name + ' ' + row.detail).toLowerCase().includes(query));
    const counts = choices.map(() => 0);
    counts[0] = matches.length;
    for (const row of matches) counts[row.group]++;
    filters.forEach((button, i) => {
      button.setAttribute('aria-pressed', group === i);
      button.querySelector('span').textContent = counts[i];
    });
    segments.forEach((segment, i) => {
      segment.hidden = !counts[i + 1];
      segment.style.flexGrow = counts[i + 1];
      segment.classList.toggle('rec-dim', group !== 0 && group !== i + 1);
    });
    const results = group ? matches.filter(row => group === row.group) : matches;
    results.sort((a, b) => (ascending ? 1 : -1) * a.date.localeCompare(b.date));
    const offset = size * page;
    const count = results.length;
    sort.setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
    const skeleton = '<tr aria-hidden="true"><td colspan="4"><div class="rec-skeleton"></div></td></tr>';
    body.setAttribute('aria-busy', loading);
    body.innerHTML = loading ? skeleton.repeat(size) : results.slice(offset, offset + size).map(rowView).join('');
    get('.rec-empty').hidden = loading || count > 0;
    const end = Math.min(offset + size, count);
    const range = end === offset + 1 ? end : `${offset + 1}–${end}`;
    get('[role="status"]').textContent = loading ? '読み込み中' : count <= size
      ? `${count}件` : `${count}件中 ${range}件目`;
    pages.hidden = count <= size;
    previous.disabled = !page;
    next.disabled = offset + size >= count;
    pages.querySelector('span').textContent = `${page + 1} / ${Math.ceil(count / size)}`;
    if (!loading) onRender?.(body);
  }

  function filter(index) {
    group = index;
    page = 0;
    render();
  }
  filters.forEach((button, i) => button.addEventListener('click', () => filter(i)));
  search.addEventListener('input', () => filter(group));
  get('.rec-empty button').addEventListener('click', () => {
    search.value = '';
    filter(0);
    search.focus();
  });
  sort.querySelector('button').addEventListener('click', () => {
    ascending = !ascending;
    filter(group);
  });
  previous.addEventListener('click', () => {
    page--;
    render();
    if (previous.disabled) next.focus();
  });
  next.addEventListener('click', () => {
    page++;
    render();
    if (next.disabled) previous.focus();
  });
  refresh.addEventListener('click', () => {
    if (loading) return;
    loading = true;
    refresh.setAttribute('aria-disabled', 'true');
    render();
    setTimeout(() => {
      loading = false;
      refresh.removeAttribute('aria-disabled');
      render();
    }, 900);
  });
  body.addEventListener('click', event => {
    const trigger = event.target.closest('[data-row]');
    if (!trigger) return;
    const { name, detail, group, date } = rows[trigger.dataset.row];
    const values = [name, detail, choices[group], '2026/' + date + ' JST'];
    drawer.querySelector('dl').innerHTML = columns.map((label, i) =>
      `<div><dt>${label}</dt><dd>${values[i]}</dd></div>`).join('');
    drawer.showModal();
  });
  render();
  window.boardTheme.bindStatus?.((id, nextGroup) => {
    if (!rows[id] || !groups[nextGroup - 1] || rows[id].group === nextGroup) return;
    rows[id].group = nextGroup;
    filter(group);
  });
})();
