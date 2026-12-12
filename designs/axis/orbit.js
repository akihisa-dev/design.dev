(() => {
  const turn = 2 * Math.PI;
  function dot(c, x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, turn);
    c.fillStyle = color;
    c.fill();
  }
  function ring(c, r, color, width = 1) {
    c.beginPath();
    c.arc(0, 0, r, 0, turn);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function halo(c, x, y, size, alpha) {
    const glow = c.createRadialGradient(x, y, 0, x, y, size);
    glow.addColorStop(0, '#FFFFFF' + alpha);
    glow.addColorStop(1, '#CDD4FF00');
    dot(c, x, y, size, glow);
  }
  function marker(c, x, y, r) {
    halo(c, x, y, 6 * r, '5C');
    c.save();
    c.translate(x, y);
    dot(c, 0, 0, r, '#10111BD9');
    ring(c, r, '#FAFBFF', 1.45);
    dot(c, 0, 0, r * .31, 'white');
    c.restore();
  }
  function plate(c, dark) {
    c.translate(500, 500);
    const fill = c.createLinearGradient(-190, -440, 40, 435);
    fill.addColorStop(0, dark ? '#06070CA0' : '#BCC0D325');
    fill.addColorStop(.24, dark ? '#1D202783' : '#D2D5E157');
    fill.addColorStop(.61, dark ? '#06070C90' : '#BABEC889');
    fill.addColorStop(1, dark ? '#282F4490' : '#30333F33');
    dot(c, 0, 0, 440, fill);
    const edge = c.createRadialGradient(0, 0, 320, 0, 0, 440);
    edge.addColorStop(0, '#B8BBD500');
    edge.addColorStop(.79, '#DBDCF407');
    edge.addColorStop(1, '#F5F8FF28');
    dot(c, 0, 0, 440, edge);
    ring(c, 440, '#F6F7FFC0', 1.25);
    c.save();
    for (let i = 0; i < 240; i++) {
      c.fillStyle = i % 10 === 0 ? '#FAFBFFB8' : '#ECEFF966';
      c.fillRect(-.67, -440, 1.34, i % 20 === 0 ? 26 : i % 5 === 0 ? 14 : 7);
      c.rotate(turn / 240);
    }
    c.restore();
  }

  // Halftone patches follow the same circles as the fine guide lines.
  function field(c, radius, start, rows, cols, step) {
    c.fillStyle = '#F7F8FFE0';
    c.beginPath();
    for (let i = -rows; i <= rows; i++) {
      const r = radius + i * step;
      for (let j = -cols; j <= cols; j++) {
        const weight = 1 - Math.hypot(i / rows, j / cols);
        if (weight <= 0) continue;
        const a = start + step / radius * j;
        const x = r * Math.cos(a), y = r * Math.sin(a);
        const size = step * (.034 + .164 * weight);
        c.moveTo(x + size, y);
        c.arc(x, y, size, 0, turn);
      }
    }
    c.fill();
  }

  window.axisArt.orbit = c => {
    plate(c, false);
    c.save();
    c.beginPath();
    c.arc(0, 0, 439, 0, turn);
    c.clip();
    halo(c, -174, -238, 297, '2D');
    halo(c, 165, -64, 308, '32');
    c.setLineDash([3, 6]);
    for (const r of [112, 213, 358, 398]) ring(c, r, '#EEF1FFA0');
    c.setLineDash([]);
    for (const r of [62, 138, 284]) ring(c, r, '#E9EDFF90');
    for (const angle of [-.48, .56, 1.13]) {
      c.save();
      c.rotate(angle);
      c.fillStyle = '#F1F5FF36';
      c.fillRect(-460, -.6, 920, 1.2);
      c.restore();
    }
    field(c, 286, -3, 7, 15, 13.3);
    field(c, 194, -1.72, 6, 10, 12.4);
    field(c, 335, -.42, 6, 14, 11.5);
    const tracks = [
      [443, 135, -.53, 3.62], [473, 171, .43, 4.83],
      [435, 265, -.87, 3.98], [311, 260, .18, 5.56],
    ];
    for (const [a, b, angle, phase] of tracks) {
      c.save();
      c.rotate(angle);
      c.beginPath();
      c.ellipse(0, 0, a, b, 0, 0, turn);
      const light = c.createLinearGradient(-a, 0, a, 0);
      light.addColorStop(0, '#E8EAFF3B');
      light.addColorStop(.44, '#F3F4FFE3');
      light.addColorStop(1, '#E1E4F678');
      c.strokeStyle = light;
      c.lineWidth = 1.15;
      c.stroke();
      const x = Math.cos(phase) * a, y = Math.sin(phase) * b;
      halo(c, x, y, 41, '76');
      dot(c, x, y, 4.8, '#FFFFFF');
      c.restore();
    }
    c.restore();
    marker(c, 0, 0, 25);
    for (const [x, y] of [[-277, -37], [-63, -180], [271, -121]]) {
      c.save();
      c.translate(x, y);
      ring(c, 14, '#FFFFFFCC', 1.2);
      for (let j = 0; j < 4; j++) {
        c.fillStyle = '#FFFFFFBB';
        c.fillRect(-.73, -23, 1.46, 14);
        c.rotate(turn / 4);
      }
      halo(c, 0, 0, 53, '54');
      dot(c, 0, 0, 4.7, 'white');
      c.restore();
    }
  };

  window.axisArt.network = c => {
    plate(c, true);
    c.setLineDash([5, 7]);
    for (const r of [112, 330, 384]) ring(c, r, '#E7E9FF61');
    c.setLineDash([]);
    ring(c, 233, '#F8F9FF5E');
    field(c, 315, -.79, 8, 13, 14);
    field(c, 324, 2.5, 6, 11, 13);
    const points = [[-261,-150],[-86,-292],[160,-174],[331,39],[128,188],[-80,262],[-235,85],[28,-21]];
    for (const [i, a] of points.entries()) {
      const b = points[(i + 1) % 7];
      for (const [j, d] of points.entries()) {
        if (i >= j) continue;
        c.beginPath();
        c.moveTo(...a);
        c.lineTo(...d);
        c.strokeStyle = '#DAE0FF52';
        c.stroke();
      }
      if (i < 7) {
        c.beginPath();
        c.moveTo(...a);
        c.quadraticCurveTo((a[0] + b[0]) * .72, (a[1] + b[1]) * .72, ...b);
        c.strokeStyle = '#F6F7FFBE';
        c.lineWidth = 1.7;
        c.stroke();
        c.lineWidth = 1;
      }
    }
    points.forEach(([x, y], i) => marker(c, x, y, i === 7 ? 29 : 16));
  };
})();
