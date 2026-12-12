(() => {
  // Single-stroke icons share a 24 unit grid. Copying exports a standalone SVG.
  const paths = {
    'arrow-right': 'M4 12h16m-7-7 7 7-7 7',
    'arrow-left': 'M20 12H4m7-7-7 7 7 7',
    'arrow-up': 'M12 20V4m-7 7 7-7 7 7',
    'arrow-down': 'M12 4v16m-7-7 7 7 7-7',
    'chevron-left': 'm15 5-7 7 7 7',
    'chevron-right': 'm9 5 7 7-7 7',
    'chevron-down': 'm5 9 7 7 7-7',
    'chevron-up': 'm5 15 7-7 7 7',
    plus: 'M4 12h16M12 4v16',
    minus: 'M4 12h16',
    close: 'M5 5l14 14M5 19 19 5',
    check: 'm4 12 5 5L20 6',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
    filter: 'M3 6h5m4 0h9M3 18h9m4 0h5M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM16 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    menu: 'M3 6h18M3 12h18M3 18h18',
    more: 'M4 11a1 1 0 1 0 .01 0M12 11a1 1 0 1 0 .01 0M20 11a1 1 0 1 0 .01 0',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    list: 'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
    layers: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    copy: 'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM4 16q-1 0-1-2V5q0-2 2-2h9q2 0 2 2',
    edit: 'M4 15 16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1ZM14 5l5 5',
    trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    download: 'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',
    refresh: 'M20 10a8.3 8.3 0 1 0-.8 6M20 4v6h-6',
    bell: 'M4 17q2-3 2-8a6 6 0 0 1 12 0q0 5 2 8ZM10 20a2.5 2.5 0 0 0 4 0',
    mail: 'M5 5h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 7l9 7 9-7',
    info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v5m0-9v.5',
    alert: 'M10.4 4q1.6-2.8 3.2 0l8 14q1.2 2.5-1.7 2.5H4.1q-2.9 0-1.7-2.5ZM12 9v5m0 3v.2',
    user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21q0-6.5 8-6.5t8 6.5',
    settings: 'M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM10 2h4l.6 2.5 2.3 1.3 2.5-.7 2 3.6-2 2v2.6l2 2-2 3.6-2.5-.7-2.3 1.3L14 22h-4l-.6-2.5-2.3-1.3-2.5.7-2-3.6 2-2v-2.6l-2-2 2-3.6 2.5.7 2.3-1.3Z',
    eye: 'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    'eye-off': 'M3 3l18 18M9 5q7-2 13 7l-3 4M5 8l-3 4q6 9 13 7M10 10q-2 5 4 4',
    heart: 'M12 21 3.5 12C-1.8 5.2 7 0 12 7c5-7 13.8-1.8 8.5 5Z',
    star: 'm12 2 3 6.5 7 .9-5.2 5 .9 7-5.7-3.5-5.7 3.5.9-7-5.2-5 7-.9Z',
    bookmark: 'M5 3h14v18l-7-5-7 5Z',
    calendar: 'M4 5h16v16H4ZM4 10h16M8 3v4m8-4v4M8 14h1m3 0h1m-5 3h1',
    clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
    monitor: 'M3 4h18v13H3ZM12 17v4m-4 0h8',
    shield: 'm12 2 8 3v6q0 6-8 11-8-5-8-11V5ZM8 11l3 3 5-5',
    wave: 'M2 11v2m4-6v10m4-14v18m4-15v12m4-9v6m4-4v2',
  };
  // Use the same stroke treatment in the controls and the copied SVG.
  const [weight, cap, join] = {
    axis: [1.6, 'square', 'miter'],
    umbra: [1.5, 'round', 'round'],
    chroma: [2, 'round', 'round'],
    sound: [2.25, 'round', 'round'],
  }[document.body.dataset.theme] ?? [1.75, 'round', 'round'];
  window.boardIcons = Object.keys(paths);
  window.boardIcon = (name, standalone = false) =>
    '<svg ' + (standalone ? 'xmlns="http://www.w3.org/2000/svg" width="24" height="24"' : 'class="icon" aria-hidden="true"') +
    ` viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${weight}" stroke-linecap="${cap}" stroke-linejoin="${join}"><path d="${paths[name]}"/></svg>`;
})();
