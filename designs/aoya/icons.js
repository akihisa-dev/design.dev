(() => {
  const line = d => `<path d="${d}"/>`;
  const hatch = d => `<path d="${d}" stroke-width=".83"/>`;
  const ink = d => `<path d="${d}" fill="currentColor" stroke="none"/>`;
  const dot = (x, y, r = 1.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
  const turn = (glyph, angle) => `<g transform="rotate(${angle} 12 12)">${glyph}</g>`;
  const rim = line('M2.5 12a9.5 9.5 0 1 0 19 0 9.5 9.5 0 1 0-19 0Z');
  const arrow = line('M2.5 12h18m-6-6 6 6-6 6') + ink('M12 12l5-1 4 1-4 1Z') + hatch('M12 8l2 2m-2 6 2-2');
  const symbols = {
    mountain: line('M1.5 18q5-4 9-13h3q4 9 9 13M6 13l3-1 .5 1.5 2.5-3 2.5 3 .5-1.5 3 1M4 19.5h8m2 0h5')
      + hatch('M12 5.5l-1 3M16 14l3 3m-6-4 2 4M8 14l-2 2'),
    lake: line('M2 13h20M3 10l5-5 4 5 3-3 4 3M4 16h7m3 0h5m-12 3h8')
      + hatch('M8 8l2 2m5-1 1 1M2 18h2m14 1h3') + dot(19, 4, 1.6),
    bridge: line('M2 17Q12 4 22 17M2 11q10-10 20 0M4 10v4m4-6.5V12m4-5.5v4m4-3V12m4-2v4M2 19h7m3 0h10')
      + hatch('M5 17l3-3m11 3-3-3M9 21h7'),
    tower: line('M5 21h14M7 21l2-10h6l2 10M7 11h10V7H7Zm-1-4 6-4 6 4M12 3V1.5m0 6v3')
      + hatch('M10 13l-1 5m5-4 5 2M4 13l2-1m13-2h3M2 9h2') + ink('M11 21v-3q1-2 2 0v3Z'),
    tree: line('M12 2 6 10l3-1-5 7 4-1-2 3h12l-2-3 4 1-5-7 3 1ZM12 12v9M8 21h8')
      + hatch('M12 6l2 2m-2.5 1-2 3m4-1 2 3M9 16l1.5-2'),
    boat: line('M2 15h20l-4 4H7ZM12 2v13M10 5l-6 7h6Zm5 1 4 6h-4ZM3 21.5h8m3 0h6')
      + hatch('M6 12l3-4m1 2-1.5 2M12 4h4') + ink('M4 16l3 3h11l1-1.5Z'),
    temple: line('M12 2v3M3 9q5 0 9-4 4 4 9 4l-2 2H5ZM7 11v7m10-7v7M4 18.5h16M2 21h20m-12-3v-5h4v5')
      + hatch('M5 13v4m14-4v4M9 9l2-2m2 0 2 2'),
    cafe: line('M3 9h14v3q0 5-5 6H8q-5-1-5-6ZM17 10h2a3 3 0 1 1-2 5M2 20.5h18M8 6c2-2-2-2 0-4m5 4c2-2-2-2 0-4')
      + hatch('M5.5 11q0 4 2.5 5m0-5v2'),
    station: line('M2 9 12 2l10 7M4 10v9h16v-9M2 21h20m-13-2v-7h6v7m-3-6v5')
      + hatch('M6.5 11v3m11-3v3M2 10l3-1m14 0 3 1') + dot(12, 7.6, 1.6),
    train: line('M5 16V6q0-3 7-3t7 3v10l-2 2H7ZM5 7h14m-14 5h14m-7-5v5M8 18l-3 4m11-4 3 4m-12-1.5h10')
      + dot(8, 15) + dot(16, 15) + hatch('M8 8l-2 2m4-2-3 3'),

    walk: dot(14, 4, 2.2) + line('M4 13l3-5 5-1 4 5 4 1M10 14l5 3 2 5m-7-8-1 4-5 3')
      + ink('M10 7h3.5l-2.3 8-2.8-1Z') + hatch('M4 7 2.5 10'),
    clock: rim + line('M12 6v6l4 3')
      + hatch('M4 12h1m14 0h1m-8 7v1M7 6l1 1m8 10 1 1m-10 0 1-1m8-10 1-1') + dot(12, 12),
    calendar: line('M3 5h18v16H3ZM3 9h18M7 2v5m10-5v5M6 13h2m3 0h2m3 0h2M6 17h2m3 0h2')
      + dot(17, 17) + hatch('M10 7h4'),
    pin: line('M12 20.5Q4.5 13 4.5 9.5a7.5 7.5 0 0 1 15 0Q19.5 13 12 20.5Z')
      + dot(12, 9, 2.8) + hatch('M7 10q0 2 4 6M6 22h12'),
    compass: rim + line('M6.5 17.5 10 10l7.5-3.5L14 14Z') + ink('M10 10l7.5-3.5L14 14Z')
      + hatch('M12 3v2m0 14v2M3 12h2m14 0h2'),
    map: line('M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3ZM8 3v15m8-12v15')
      + hatch('M4 10l2-2m-2 5 2-2m4-2 4 2m-4 1 4 2m4 1 2-2m-2 5 2-2'),
    route: line('M6 6h11q4 0 4 3t-4 3H7q-4 0-4 3t4 3h10m-1-4 5 4-5 4')
      + dot(5, 6, 2.4) + hatch('M10 3.5h3M9 15h3'),
    ticket: line('M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6Z')
      + hatch('M15 5v2m0 2v2m0 2v2m0 2v2M7 9h5m-5 6h4') + line('M7 12h5'),
    stamp: line('M5 17v-4l5-2Q6 2 12 2t2 9l5 2v4ZM3 20h18M6 14h12')
      + hatch('M11 5v2m3 5 2 1M7 22h5'),
    book: line('M2 4q6-1 10 2 4-3 10-2v15q-6-1-10 2-4-3-10-2ZM12 6v15')
      + hatch('M5 9l4 1m-4 2 4 1m6-3 4-1m-4 4 4-1') + ink('M16 4h3v4l-1.5-1L16 8Z'),

    save: line('M5 3h14v19l-7-5-7 5ZM5 7h14')
      + hatch('M8 10v6m2-6v4m4-4h2'),
    edit: line('M3 21l1-5L17 3q2-2 4 0t0 4L8 20ZM14 6l4 4M4 16l4 4')
      + hatch('M7 17l8-8M12 21h9') + ink('M3 21l.5-3.5 3 3Z'),
    search: line('M2.5 10a7.5 7.5 0 1 0 15 0 7.5 7.5 0 1 0-15 0ZM15.5 15.5l6 6')
      + hatch('M5 10q0-4 4-5M5.5 12l1 1') + ink('M16 16l3.9 6.4 2.5-2.5Z'),
    print: line('M6 8V3h12v5M6 17H2V8h20v9h-4M6 13h12v8H6Z')
      + hatch('M9 16h6m-6 2h3M8 5h2') + dot(18.5, 10.5, 1),
    share: line('M7 12H3v9h18v-9h-4M12 15V2m-5 5 5-5 5 5')
      + hatch('M6 15v3h2M10 7v4'),
    swap: line('M2 8h19l-5-5m6 13H3l5 5') + hatch('M5 10.5h6m2 3h6M14 5l1 1M9 18l1 1'),
    grip: [5, 12, 19].map(y => dot(8.5, y, 1.8) + dot(15.5, y, 1.8)).join(''),
    trash: line('M2 6h20M9 6V3h6v3M5 6l1 15h12l1-15M12 9v9')
      + hatch('M8 9l.5 9M16 9l-.5 9'),
    reset: line('M3 4v6h6M3 10a9 9 0 1 1 .5 6') + hatch('M6 15q2 4 6 4m2-.5 2-1'),
    info: rim + dot(12, 7.5, 1.5) + line('M10 11h2v6m-2 0h4') + hatch('M4.8 12q0 3 2 5'),

    copy: line('M7 7h14v14H7ZM4 17H3V3h14v1M10 11h8m-8 3h8')
      + hatch('M10 17h5'),
    download: line('M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5')
      + hatch('M10 5v5m-3 8h2m6 0h2'),
    plus: line('M12 3v18M3 12h18') + hatch('M10 3h4m-4 18h4M3 10v4m18-4v4'),
    minus: line('M3 12h18') + hatch('M3 10v4m18-4v4'),
    close: line('M5 5l14 14M5 19 19 5') + hatch('M4 6l2-2m12 16 2-2M4 18l2 2M18 4l2 2'),
    check: line('M3 12l6 6L21 5') + ink('M2 11l2-1 5 8Z') + hatch('M11 12l5-5'),
    'arrow-up': turn(arrow, -90),
    'arrow-down': turn(arrow, 90),
    'arrow-left': turn(arrow, 180),
    'arrow-right': arrow,
  };

  window.boardIcons = Object.keys(symbols);
  window.boardIcon = (name, standalone = false) => {
    const attrs = standalone ? 'xmlns="http://www.w3.org/2000/svg" width="24" height="24" color="#154B9A"' : 'class="icon" aria-hidden="true"';
    return `<svg ${attrs} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round">${symbols[name]}</svg>`;
  };
})();
