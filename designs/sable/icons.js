(() => {
  // The holes in a solid glyph are transparent, including on a dark print.
  const cut = d => `<path fill-rule="evenodd" d="${d}"/>`;
  const disc = (x, y, r) => `M${x-r} ${y}a${r} ${r} 0 1 1 ${r*2} 0a${r} ${r} 0 1 1 ${-r*2} 0Z`;
  const turn = (glyph, angle) => `<g transform="rotate(${angle} 12 12)">${glyph}</g>`;
  const arrow = cut('M2 10.6h13.9l-5.7-6.1H14l7.5 7.5-7.5 7.5h-3.8l5.7-6.1H2Z');
  const glass = cut(disc(10,10,8.5) + disc(10,10,6)) + cut('M14 16.5l2.5-2.5 6.3 6.3-2.5 2.5Z');
  const blade = cut('M6.1 3.94A10 10 0 0 1 14.4 2.29v6.44Z');
  const symbols = {
    camera: cut('M1.5 6.5h5L8.5 3h7l2 3.5h5v14h-21ZM18.5 8v1.5H21V8Z' + disc(12,13,5.5) + disc(12,13,3.6)),
    lens: cut(disc(12,12,10.5) + disc(12,12,7.6) + disc(12,12,6) + disc(10.3,10.2,1.5)),
    aperture: Array.from({ length: 6 }, (_, i) => turn(blade, i*60)).join(''),
    film: cut('M1 3h22v18H1ZM5 7v10h14V7Z'
      + [4,18.5].map(y => [3,7,11,15,19].map(x => `M${x} ${y}h2v1.5h-2Z`).join('')).join('')),
    frame: cut('M1 3h22v18H1ZM4 6v12h16V6Z') + cut('M5 17l4-5 2.5 2 4-5 3.5 5v3Z' + disc(8,9,1.6)),
    focus: cut('M2 9V2h7v2.5H4.5V9ZM15 2h7v7h-2.5V4.5H15ZM2 15h2.5v4.5H9V22H2ZM22 15v7h-7v-2.5h4.5V15Z' + disc(12,12,4)),
    exposure: cut('M2 2h20v20H2ZM4.5 4.5v13L17.5 4.5ZM13 16v2h6v-2Z') + cut('M8 6h1.7v2h2v1.7h-2v2H8v-2H6V8h2Z'),
    contrast: cut(disc(12,12,10.5) + 'M12 4V20a8 8 0 0 0 0-16Z'),
    crop: cut('M1 5h3V1h3v4h12v12h4v2h-4v4h-3v-4H4V8H1ZM7 8v8h9V8Z'),
    eye: cut('M1 12Q12 -4 23 12Q12 28 1 12Z' + disc(12,12,5.3) + disc(12,12,3.1)),

    search: glass,
    'zoom-in': glass + cut('M9 6h2v3h3v2h-3v3H9v-3H6V9h3Z'),
    'zoom-out': glass + cut('M6 9h8v2H6Z'),
    expand: cut('M13 2h9v9l-3-3-4.5 4.5-3-3L16 5ZM2 13l3 3 4.5-4.5 3 3L8 19l3 3H2Z'),
    shrink: cut('M13 2l3 3 4-4 3 3-4 4 3 3h-9ZM2 13h9v9l-3-3-4 4-3-3 4-4Z'),
    compare: cut('M1 4h10v16H1ZM13 4h10v16H13ZM15 6v12h6V6Z'),
    split: cut('M11 1h2v22h-2ZM1 5h8v14H1ZM15 5h8v14h-8v-2l5-5-5-5Z'),
    grid: cut('M2 2h9v9H2ZM13 2h9v9h-9ZM2 13h9v9H2ZM13 13h9v9h-9Z'),
    list: cut('M2 3h4v4H2ZM2 10h4v4H2ZM2 17h4v4H2ZM8 4h14v2H8ZM8 11h14v2H8ZM8 18h14v2H8Z'),
    filter: cut('M1 3h22l-9 10v6l-4 3v-9Z'),

    star: cut('M12 1l3 7 7.9.6-6 5.3 1.9 7.8-6.8-4.1-6.8 4.1 1.9-7.8-6-5.3L9 8Z'),
    flag: cut('M3 2h3v1h8l1 2h7l-3.5 5 3.5 5h-9l-1-2H6v9H3Z'),
    reject: cut(disc(12,12,10.5) + 'M9 7l3 3 3-3 2 2-3 3 3 3-2 2-3-3-3 3-2-2 3-3-3-3Z'),
    info: cut(disc(12,12,10.5) + disc(12,7.5,1.6) + 'M9 10.5h4.5V16H15v2H9v-2h1.5v-3.5H9Z'),
    save: cut('M4 2h16v20l-8-5-8 5ZM8 5v2h8V5Z'),
    edit: cut('M2 22l1-5.5L15 4.5 19.5 9l-12 12ZM16.5 3 19 1l4 4-2 2.5Z'),
    trash: cut('M2 4h6l1-2h6l1 2h6v3H2ZM4 8.5h16L18.5 22h-13ZM8 11l.5 8h2L10 11ZM14 11l-.5 8h2l.5-8Z'),
    reset: cut('M2 2l3.2 3.2A9.5 9.5 0 1 1 3 16h3.4a6.5 6.5 0 1 0 1-8.6L11 11H2Z'),
    copy: cut('M2 2h14v3H5v11H2ZM7 7h15v15H7ZM10 10v9h9v-9Z'),
    print: cut('M5 2h14v4H5ZM1 7.5h22V18h-4v4H5v-4H1ZM7.5 14v6h9v-6ZM18 9.5v2h2v-2Z'),

    share: cut('M5 6h3v3H6v10h12v-3h3v6H3V6ZM11 2h11v11l-4-4-7 7-3-3 7-7Z'),
    download: cut('M10.5 2h3v8H19l-7 7-7-7h5.5ZM2 16h3v3h14v-3h3v6H2Z'),
    plus: cut('M10.5 3h3v7.5H21v3h-7.5V21h-3v-7.5H3v-3h7.5Z'),
    minus: cut('M3 10.5h18v3H3Z'),
    close: cut('M3 5l2-2 7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7Z'),
    check: cut('M1.5 12.5l2.3-2.3 5.2 5.2L20.2 4l2.3 2.3L9 20Z'),
    'arrow-up': turn(arrow, -90),
    'arrow-down': turn(arrow, 90),
    'arrow-left': turn(arrow, 180),
    'arrow-right': arrow,
  };

  window.boardIcons = Object.keys(symbols);
  window.boardIcon = (name, standalone = false) => {
    const attrs = standalone ? 'xmlns="http://www.w3.org/2000/svg" width="24" height="24"' : 'class="icon" aria-hidden="true"';
    return `<svg ${attrs} viewBox="0 0 24 24" fill="currentColor">${symbols[name]}</svg>`;
  };
})();
