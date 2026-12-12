(() => {
  const turn = Math.PI * 2;

  function ramp(gradient, stops) {
    stops.forEach((color, i) => gradient.addColorStop(i / (stops.length - 1), color));
    return gradient;
  }

  function dot(ctx, x, y, r) {
    ctx.moveTo(x + r, y);
    ctx.arc(x, y, r, 0, turn);
  }

  // Print each pattern on a square before projecting it onto the tilted plane.
  function print(ctx, level) {
    const ink = level === 2 ? '#F4F6FF' : '#0C0E15';
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const x of [-256, 256]) {
      for (const y of [-256, 256]) {
        ctx.moveTo(x - 9, y);
        ctx.lineTo(x + 9, y);
        ctx.moveTo(x, y - 9);
        ctx.lineTo(x, y + 9);
      }
    }
    ctx.stroke();
    if (level === 0) {
      // A family of ellipses sweeps out a ring with two interlaced envelopes.
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i < 64; i++) {
        const a = i * turn / 64;
        const x = Math.cos(a) * 146, y = Math.sin(a) * 146;
        ctx.moveTo(x - Math.sin(a) * 147, y + Math.cos(a) * 147);
        ctx.ellipse(x, y, 147, 87, a + Math.PI / 2, 0, turn);
      }
      ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 120; i++) {
        const a = i * turn / 120;
        const r = i % 10 === 0 ? 267 : 255;
        ctx.moveTo(246 * Math.cos(a), 246 * Math.sin(a));
        ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
      }
      ctx.lineWidth = 1.7;
      ctx.stroke();
      ctx.beginPath();
      dot(ctx, 0, 0, 24);
      dot(ctx, 0, 0, 6);
      ctx.fill('evenodd');
    } else if (level === 1) {
      ctx.beginPath();
      for (let x = -12; x <= 12; x++) {
        for (let y = -12; y <= 12; y++) {
          const r = Math.hypot(x, y);
          if (r <= 12) dot(ctx, x * 21, y * 21, 1.6 + 5.5 * Math.sin(.39 * r) ** 2);
        }
      }
      ctx.fill();
    } else {
      ctx.strokeStyle = level === 2 ? '#ECEFFDAA' : '#12152288';
      if (level === 2) {
        ctx.strokeRect(-254, -254, 508, 508);
        ctx.beginPath();
        for (let i = 1; i < 14; i++) dot(ctx, 0, 0, 32 + i * 15);
        ctx.stroke();
      } else {
        ctx.strokeRect(-274, -274, 548, 548);
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        dot(ctx, 0, 0, 236);
        dot(ctx, 0, 0, 175);
        ctx.stroke();
      }
    }
  }

  window.axisArt.layers = ctx => {
    const tilt = .465;
    const materials = [
      ['#FFFFFFB8', '#CBD1DE73', '#FFFFFFDB', '#DDE1EA94', '#FFFFFFD3'],
      ['#ABB0C2', '#FAFAFF', '#D2D8E5', '#ACB0C0', '#EEF0F7'],
      ['#06070C', '#343948', '#12141D', '#07080E', '#1D202B'],
      ['#E7EAF5', '#B4BAC8', '#E1E4F1', '#B1B7C6', '#E8EBF5'],
    ];
    ctx.translate(500, 0);
    ctx.save();
    ctx.translate(0, 785);
    ctx.scale(1, tilt);
    ctx.fillStyle = ramp(ctx.createRadialGradient(0, 0, 0, 0, 0, 480), ['#191C32A6', '#25283F57', '#39405400']);
    ctx.fillRect(-480, -480, 960, 960);
    ctx.restore();

    // Fine vertical register marks stay visible in the gaps between plates.
    for (const x of [-404, 404]) {
      ctx.strokeStyle = '#14172266';
      ctx.setLineDash([3, 6]);
      ctx.beginPath();
      ctx.moveTo(x, 261);
      ctx.lineTo(x, 737);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (let level = 3; level >= 0; level--) {
      const width = level === 0 ? 436 : 404;
      const depth = width * tilt;
      const thickness = [15, 17, 27, 20][level];
      const dark = level === 2;
      ctx.save();
      ctx.translate(0, 258 + level * 156);
      // Beveled glass and metal edges reflect the light from the right.
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * width, 0);
        ctx.lineTo(0, depth);
        ctx.lineTo(0, depth + thickness);
        ctx.lineTo(side * width, thickness);
        ctx.closePath();
        const edge = ctx.createLinearGradient(0, 0, side * width, 0);
        if (dark) ctx.fillStyle = side < 0 ? '#010207' : ramp(edge, ['#222732', '#080A0F', '#1C1F28']);
        else ctx.fillStyle = ramp(edge, side < 0
          ? ['#9DA4B5BF', '#727B91DD', '#B2B8C4AD', '#798194D4']
          : ['#C0C5D3E0', '#F1F4FECB', '#9199ACCD', '#C4C9D6D8']);
        ctx.fill();
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = dark ? '#313442' : '#33384966';
        ctx.stroke();
      }
      ctx.scale(1, tilt);
      ctx.rotate(Math.PI / 4);
      const s = width / Math.SQRT2;
      ctx.fillStyle = ramp(ctx.createLinearGradient(-s, s, s, -s), materials[level]);
      ctx.fillRect(-s, -s, s * 2, s * 2);
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = dark ? '#545868' : '#1F24368C';
      ctx.strokeRect(-s, -s, s * 2, s * 2);
      ctx.strokeStyle = dark ? '#FFFFFF26' : '#FFFFFFD9';
      ctx.strokeRect(3 - s, 3 - s, s * 2 - 6, s * 2 - 6);
      print(ctx, level);
      if (level !== 0) {
        ctx.fillStyle = ramp(ctx.createLinearGradient(-120, 120, 300, -300), [
          '#0A102500', dark ? '#05060D80' : '#1E243964', '#040A1C14',
        ]);
        ctx.fillRect(-s, -s, s * 2, s * 2);
      }
      ctx.restore();
    }
  };

  const bell = z => Math.exp(-z * z);
  // Offset the ridges with depth so the contours separate on shallow slopes
  // and occlude each other near the peaks.
  function height(x, t) {
    const crest = 623 - 173 * Math.sin(5 * t);
    const peak = 213 * bell((x - crest) / 215) * bell((t - .16) / .37);
    const bank = 151 * bell((x - 81 - 240 * t) / 186) * bell((t - .72) / .27);
    const shelf = 120 * bell((x - 885 + 285 * t) / 235) * bell((t - .5) / .25);
    const ripples = 21 * Math.sin(.014 * x - t * 12) + 8 * Math.cos(.029 * x + t * 19);
    return 266 + t * 680 - (peak + bank + shelf + ripples) * (1 - t ** 4);
  }

  window.axisArt.contour = ctx => {
    const lines = 36;
    const opacity = ctx.globalAlpha;
    ctx.lineJoin = 'round';
    for (let i = 0; i < lines; i++) {
      const t = i / lines;
      const x = 660 - 330 * t;
      const accent = i % 7 === 0;
      const next = (i + 1) / lines;
      const fade = Math.min(1, (1 - t) * 3.5);
      ctx.globalAlpha = opacity * fade * fade * (3 - 2 * fade);
      ctx.beginPath();
      for (let u = -600; u <= 1600; u += 5) ctx.lineTo(u, height(u, t));
      for (let u = 1600; u >= -600; u -= 5) ctx.lineTo(u, height(u, next) + 1);
      const shade = ctx.createLinearGradient(x - 230, 82 + t * 832, x + 150, 420 + t * 847);
      ctx.fillStyle = ramp(shade, ['#1B202D82', '#475061DC', '#DCE1F8CE', '#272C38D1', '#2C324155']);
      ctx.fill();
      ctx.beginPath();
      for (let u = -600; u <= 1600; u += 5) ctx.lineTo(u, height(u, t));
      ctx.lineWidth = accent ? 2.2 : 1.3;
      ctx.strokeStyle = ramp(ctx.createLinearGradient(x - 630, 0, x + 630, 0), [
        '#E0E8FF30', '#CACFE679', '#F7FBFF', '#D4DDFF73', '#C5D2F13B',
      ]);
      ctx.stroke();
      ctx.setLineDash([3, 6]);
      ctx.lineWidth = .95;
      ctx.strokeStyle = '#EBF0FF5E';
      ctx.beginPath();
      for (let k = -2; k <= 3; k++) {
        const u = 480 + k * (122 + 98 * t);
        const v = 480 + k * (122 + 98 * next);
        ctx.moveTo(u, height(u, t));
        ctx.lineTo(v, height(v, next));
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#FAFBFF';
      ctx.beginPath();
      for (let k = -17; k <= 17; k++) {
        const r = 3.45 * Math.sin(Math.PI * (k + 17) / 34) ** 2 * (1 - t);
        if (r < .45) continue;
        const u = x + k * (13 + 12 * t);
        dot(ctx, u, height(u, t), r);
      }
      ctx.fill();
    }
  };
})();
