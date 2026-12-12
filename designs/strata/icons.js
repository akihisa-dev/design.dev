(() => {
  const line = d => `<path d="${d}"/>`;
  const dot = (x, y, r = 1.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;

  const symbols = {
    mountain: line('M2 18 9 6l5 8 3-4 5 8M6 18h6m2 0h4M6.5 10.5l2.5 1 2.5-1') + dot(16.5, 5.5, 1.8),
    mist: line('M2 12h6l3-4 2 2 3-4 4 6h2M5 15.5h9m2 0h4M3 19h5m2 0h7'),
    water: line('M2 8q2.5 2.5 5 0t5 0 5 0 5 0M2 12.5q2.5 2.5 5 0t5 0 5 0 5 0M6 17.5q3-2.5 6 0t6 0'),
    sun: line('M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2') + dot(12, 12),
    moon: line('M12.5 3a9 9 0 1 0 8.5 12 8 8 0 0 1-8.5-12Z') + dot(18, 7, 1.6),
    trees: line('M2 12 8 3l6 9m-9-1-3 5h12l-3-5M8 16v5m7-11 2-3 5 9h-5m0 0v5M4 21h16'),
    hills: line('M2 9c5-4 11-4 17 0M2 14c6-4 10-4 15-2M4 19c7 0 10-6 18-6M14 19q4-3 8-2'),
    cloud: line('M7 17a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.7 1 3.5 3.5 0 0 1 .3 7h-8M7 9q2 0 3 2'),
    birds: line('M2 8q4.5 0 7 4 2-5 8-7M11 15q3.5 0 5 3 1.5-4 6-5'),
    horizon: line('M2 14h20M6 14a6 6 0 0 1 12 0M5 17.5h8m2 0h4M9 21h6M12 3v2M4 6l2 2m12 0 2-2'),

    grain: dot(5, 5) + dot(12, 5, 1.8) + dot(19, 5) + dot(8.5, 12, 2) + dot(15.5, 12, 2)
      + dot(5, 19) + dot(12, 19, 1.8) + dot(19, 19),
    layers: line('m2 8 10-5 10 5-10 5Zm0 4 10 5 10-5M2 16l10 5 10-5'),
    palette: line('M12 3a9 9 0 1 0 0 18c3 0 4-2.5 2-4.5s-1-4 1-4h3c5 0 3-9.5-6-9.5Z')
      + dot(7.5, 15) + dot(7.5, 10) + dot(11.5, 7) + dot(16, 8.5),
    swap: line('M3 8h17l-4-4m5 12H4l4 4'),
    shuffle: line('M2 7h3c6 0 7 10 13 10h3l-3 3M2 17h3q2 0 4-2M14.5 9Q16 7 18 7h3l-3-3'),
    reset: line('M4 4v6h6M4 10a8.5 8.5 0 1 1 .5 6') + dot(12.5, 12.5, 1.5),
    undo: line('M8 5 3 10l5 5M3 10h12a6 6 0 0 1 6 6v3'),
    redo: line('M16 5l5 5-5 5m5-5H9a6 6 0 0 0-6 6v3'),
    edit: line('m4 15 12-12 5 5L9 20l-6 1ZM13 6l5 5M4 15l5 5M13 21h8'),
    sliders: line('M3 6h18M3 12h18M3 18h18') + dot(8, 6, 2.25) + dot(16, 12, 2.25) + dot(10, 18, 2.25),

    desktop: line('M2.5 4.5h19v13h-19Zm9.5 13V21m-5 0h10M5.5 14.5h13'),
    phone: line('M7 2.5h10q1.5 0 1.5 1.5v16q0 1.5-1.5 1.5H7q-1.5 0-1.5-1.5V4Q5.5 2.5 7 2.5Z') + dot(12, 18),
    square: line('M4 4h16v16H4Z'),
    expand: line('M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'),
    crop: line('M6 2v16h16M2 6h16v16M10 14l4-4m4-4 4-4'),
    eye: line('M2 12c5-9 15-9 20 0-5 9-15 9-20 0Z') + dot(12, 12, 3.2),
    copy: line('M8 8h13v13H8ZM4.5 16H3V3h13v1.5'),
    download: line('M12 2v13m-5-5 5 5 5-5M3 15v5h18v-5'),
    save: line('M5 3h14v18l-7-5-7 5Z') + dot(12, 8, 1.5),
    share: line('M6 12 18 5m-12 7 12 7') + dot(6, 12, 2.7) + dot(18, 5, 2.7) + dot(18, 19, 2.7),

    plus: line('M4 12h16M12 4v16'),
    minus: line('M4 12h16'),
    check: line('m3 12 6 6L21 5'),
    close: line('M5 5l14 14M5 19 19 5'),
    trash: line('M2.5 6h19M9 6V3h6v3M5 6l1 15h12l1-15m-9.5 4 .5 7m4.5-7-.5 7'),
    info: line('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 11h2v6m-2 0h4') + dot(12, 7.5),
    'arrow-up': line('M12 21V3m-7 7 7-7 7 7'),
    'arrow-down': line('M12 3v18m-7-7 7 7 7-7'),
    'arrow-left': line('M21 12H3m7-7-7 7 7 7'),
    'arrow-right': line('M3 12h18m-7-7 7 7-7 7'),
  };

  window.boardIcons = Object.keys(symbols);
  window.boardIcon = (name, standalone = false) => {
    const attrs = standalone ? 'xmlns="http://www.w3.org/2000/svg" width="24" height="24"' : 'class="icon" aria-hidden="true"';
    return `<svg ${attrs} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
  };
})();
