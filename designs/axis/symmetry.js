(() => {
  const turn = Math.PI * 2;

  function shade(gradient, stops) {
    for (const [position, color] of stops) gradient.addColorStop(position, color);
    return gradient;
  }

  function disc(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, turn);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function ring(ctx, r, color, width = 1, start = 0, end = turn) {
    ctx.beginPath();
    ctx.arc(0, 0, r, start, end);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function sphere(ctx) {
    const radius = 260;
    // Light rolls off above the reflected horizon and returns at the lower edge.
    const sky = shade(ctx.createRadialGradient(-38, -870, 610, -38, -870, 867), [
      [0, '#F6F8FF'], [.13, '#CAD1E4'], [.43, '#677086'], [.72, '#3A4050'], [1, '#171924'],
    ]);
    const metal = shade(ctx.createLinearGradient(0, -30, 0, 260), [
      [0, '#181A23'], [.25, '#0C0E14'], [.65, '#010206'], [.9, '#10131A'], [1, '#333744'],
    ]);
    const rim = shade(ctx.createRadialGradient(0, 0, 0, 0, 0, radius), [
      [0, '#00000000'], [.72, '#090D1712'], [.9, '#090D1766'], [.985, '#CAD2FA12'], [1, '#EFF3FF66'],
    ]);
    disc(ctx, 0, 0, radius, metal);
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(-radius, -radius);
    ctx.lineTo(-radius, -26);
    ctx.quadraticCurveTo(0, 36, radius, -26);
    ctx.lineTo(radius, -radius);
    ctx.fillStyle = sky;
    ctx.fill();
    disc(ctx, 0, 0, radius, shade(ctx.createRadialGradient(-104, -175, 0, -104, -175, 225), [
      [0, '#F4F7FF63'], [1, '#ECEFFF00'],
    ]));
    const reflection = shade(ctx.createLinearGradient(-228, 0, 156, 0), [
      [0, '#D3DFF500'], [.08, '#A9B3CD29'], [.19, '#8A9CC100'], [.66, '#DFE6FE00'],
      [.75, '#DFE6FE06'], [.76, '#1A234D00'], [1, '#06143F00'],
    ]);
    disc(ctx, 0, 0, radius, reflection);
    const bounce = shade(ctx.createLinearGradient(-radius, 0, radius, 0), [
      [0, '#F4F7FF77'], [.23, '#687DB006'], [.7, '#D1DEFE00'], [1, '#EBF2FF55'],
    ]);
    for (let j = 0; j < 7; j++) {
      ctx.beginPath();
      ctx.moveTo(-radius, -16 + j * 11);
      ctx.bezierCurveTo(-92, 26 + j * 31, 174, 18 + j * 34, radius, -24 + j * 8);
      ctx.strokeStyle = bounce;
      ctx.lineWidth = j === 0 ? 2 : 1;
      ctx.stroke();
    }
    disc(ctx, 0, 0, radius, rim);
    ring(ctx, radius - 3, '#F2F5FF99', 2, 3.78, 5.59);
    ring(ctx, radius - 7, '#F2F5FF88', .8, .43, 2.63);
    ctx.restore();
    ring(ctx, radius, '#E5EAFF66');
  }

  function waveY(x, phase, direction) {
    const envelope = Math.exp(-((x / 446) ** 2));
    return (207 + phase * 55) * envelope * Math.sin(x / 114 + phase * 1.1) * direction + phase * 19;
  }

  function waves(ctx, front) {
    ctx.strokeStyle = shade(ctx.createLinearGradient(-900, 0, 900, 0), [
      [0, '#ECEFFF00'], [.28, '#B2BCCD'], [.51, '#FBFCFF'], [.72, '#CED5E5'], [1, '#ECEFFF00'],
    ]);
    const alpha = ctx.globalAlpha;
    const direction = front ? 1 : -1;
    for (let i = -10; i <= 10; i++) {
      const phase = i / 10;
      ctx.beginPath();
      for (let x = -900; x <= 900; x += 3) ctx.lineTo(x, waveY(x, phase, direction));
      ctx.globalAlpha = alpha * (front ? 1 : .65) * (i === 0 ? 1 : .54 + phase * .22);
      ctx.lineWidth = i === 0 ? 3.25 : 1.12;
      ctx.stroke();
    }
    ctx.globalAlpha = alpha;
    if (front) {
      for (let x = -432; x <= 432; x += 54) {
        disc(ctx, x, waveY(x, 0, direction), 3.2, '#FCFDFF');
      }
    }
  }

  window.axisArt.wave = ctx => {
    ctx.translate(500, 500);
    disc(ctx, 0, -65, 411, shade(ctx.createRadialGradient(0, -65, 175, 0, -65, 410), [
      [0, '#E0E6FF63'], [.62, '#E0E6FF13'], [1, '#E0E6FF00'],
    ]));
    ctx.setLineDash([4, 9]);
    ring(ctx, 366, '#CCD4EA77');
    ctx.setLineDash([]);
    for (const sign of [-1, 1]) {
      ctx.fillStyle = '#E6EAFF66';
      ctx.fillRect(-.6, sign * 368 - 54, 1.2, 108);
      disc(ctx, 0, sign * 366, 3, '#E4E8FB');
    }
    waves(ctx, false);
    sphere(ctx);
    waves(ctx, true);
  };

  window.axisArt.symmetry = ctx => {
    ctx.translate(500, 500);
    const step = turn / 8;
    disc(ctx, 0, 0, 438, shade(ctx.createRadialGradient(0, 0, 282, 0, 0, 438), [
      [0, '#00000000'], [.87, '#E9EDFF04'], [1, '#DCE2FC19'],
    ]));
    ring(ctx, 438, '#EFF3FF99', 1);
    ctx.setLineDash([4, 7]);
    ring(ctx, 369, '#F6F9FF45');
    ctx.setLineDash([]);
    // Divide each octant into four major and 28 minor intervals.
    for (let i = 0; i < 224; i++) {
      ctx.fillStyle = i % 28 === 0 ? '#F3F6FFBF' : '#E4E9FF50';
      ctx.fillRect(-.6, -438, 1.2, i % 28 === 0 ? 30 : i % 7 === 0 ? 15 : 7);
      ctx.rotate(turn / 224);
    }
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = '#EBEFFF20';
      ctx.fillRect(-.5, -482, 1, 482);
      ctx.save();
      ctx.translate(0, -168);
      disc(ctx, 0, 0, 135, '#EDF1FF05');
      ring(ctx, 135, '#EDF1FF40');
      ring(ctx, 99, '#EDF1FF38');
      ctx.restore();
      for (let row = 0; row < 4; row++) {
        for (let col = -5; col <= 5; col++) {
          disc(ctx, col * 13, -316 - row * 13, 2.4 - Math.abs(col) * .28 - row * .2, '#E9EDFF88');
        }
      }
      ring(ctx, 391, '#F7F9FF88', 1.5, -step * .29, step * .29);
      disc(ctx, 391 * Math.cos(step * .29), 391 * Math.sin(step * .29), 5, '#F5F7FF');
      ctx.rotate(step);
    }
    ctx.fillStyle = '#F5F6FA';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(-16, -72);
      ctx.lineTo(-78, -222);
      ctx.quadraticCurveTo(-97, -268, -47, -268);
      ctx.lineTo(81, -268);
      ctx.lineTo(97, -228);
      ctx.lineTo(-37, -228);
      ctx.lineTo(21, -87);
      ctx.closePath();
      ctx.fill();
      ctx.rotate(step);
    }
  };
})();
