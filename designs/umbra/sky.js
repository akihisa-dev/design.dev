// Two exposures share the same atmosphere, so switching states never moves the clouds.
(() => {
  const scene = document.getElementById('umbra-sky');
  const [night, signal] = scene.querySelectorAll('canvas');
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const fade = (a, b, x) => smooth(clamp((x - a) / (b - a)));
  const bell = x => Math.exp(-x * x);

  // Repeatable turbulence for the mist, patina and distant ridges.
  let seed = 718;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const grain = Float32Array.from({ length: 256 * 256 }, () => random() - .5);
  function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const x0 = ix & 255, x1 = (ix + 1) & 255;
    const y0 = (iy & 255) << 8, y1 = ((iy + 1) & 255) << 8;
    const t = smooth(x - ix);
    return mix(mix(grain[y0 + x0], grain[y0 + x1], t),
               mix(grain[y1 + x0], grain[y1 + x1], t), smooth(y - iy));
  }
  function turbulence(x, y) {
    let sum = 0, amp = .56;
    for (let i = 0; i < 7; i++) {
      sum += noise(x, y) * amp;
      [x, y] = [1.74 * x + 1.16 * y, -1.16 * x + 1.74 * y];
      amp *= .55;
    }
    return sum;
  }

  // The two interleaved rows of a hexagonal lattice. Project it onto
  // the sphere by measuring distance along the curved surface.
  const root3 = Math.sqrt(3);
  function panel(x, y, depth, light, roughness) {
    const scale = 23 * Math.acos(depth) / Math.max(.001, Math.hypot(x, y));
    const u = x * scale, v = y * scale / root3;
    let dx = u - Math.round(u), dy = (v - Math.round(v)) * root3;
    const ax = u - Math.floor(u) - .5, ay = (v - Math.floor(v) - .5) * root3;
    if (ax * ax + ay * ay < dx * dx + dy * dy) {
      dx = ax;
      dy = ay;
    }
    const cell = noise(Math.round((u - dx) * 2), Math.round((v - dy / root3) * 2));
    const edge = .5 - Math.max(Math.abs(dx), .5 * Math.abs(dx) + .5 * root3 * Math.abs(dy));
    const top = clamp(.45 - dy - .6 * dx);
    const rim = (1 - depth) ** 2;
    const reflection = Math.max(.1, .5 + .6 * x - .28 * y);
    const steel = (9 + 185 * rim * reflection + roughness * 12) * (1 + .3 * cell);
    const bevel = bell((edge - .051) * 42) * top * (10 + 120 * rim);
    const shade = steel * (.22 + .78 * fade(.012, .065, edge)) + bevel;
    const seam = bell(edge * 25) * (1.1 - top) * (1 + 1.6 * cell);
    const glow = light * (16 + 600 * seam + 26 * cell + 42 * roughness);
    return [shade, glow];
  }

  function paint(width, height, narrow) {
    seed = 843;
    const base = night.getContext('2d'), lit = signal.getContext('2d');
    night.width = signal.width = width;
    night.height = signal.height = height;
    const normal = base.createImageData(width, height);
    const alert = lit.createImageData(width, height);
    const cx = width * (narrow ? .63 : .709);
    const radius = Math.min(width * (narrow ? .46 : .279), height * .76);
    const apex = height * (narrow ? .408 : .174);
    const cy = apex + radius;
    const heat = narrow ? .71 : .656;
    const cloudLine = heat + .026;

    for (let col = 0; col < width; col++) {
      const u = col / height, x = (col - cx) / radius;
      const ridge = turbulence(u * 6, 13) * .073 + turbulence(u * 35, 17) * .014;
      const streak = noise(u * 3, 28);
      for (let row = 0; row < height; row++) {
        const v = row / height, y = (row - cy) / radius;
        const haze = turbulence(u * 1.7 + 10, v * 7);
        const film = (random() - .5) * 5;
        const sky = fade(.25, cloudLine + .04, v + .09 * haze + .08 * streak);
        const vapor = haze * (17 + 22 * sky) + 29 * bell((v - cloudLine + .13) * 14);
        let r = 235 - 139 * sky + vapor;
        let g = 242 - 119 * sky + vapor;
        let b = 249 - 102 * sky + vapor;
        if (v > cloudLine - .045 + ridge) {
          const mountain = fade(cloudLine - .045 + ridge, cloudLine + .08, v) * .6;
          r *= 1 - mountain;
          g *= 1 - mountain;
          b *= 1 - mountain;
        }

        const light = bell((x - .25) * 1.65) * bell((v - heat - .014 + haze * .08) * 8.8);
        let glow = light * 22;
        const z2 = 1 - x * x - y * y;
        if (z2 > 0 && v < cloudLine + .23) {
          const [shade, sparks] = panel(x, y, Math.sqrt(z2), light, haze + film * .025);
          const cover = clamp(z2 * radius * .44);
          r = mix(r, .65 * shade, cover);
          g = mix(g, shade + 6, cover);
          b = mix(b, shade * 1.26 + 12, cover);
          glow += sparks;
        }

        // Several scales of backlit fog, with the signal diffusing into the front bank.
        if (v > cloudLine - .22) {
          const wisp = turbulence(u * 7 + 5, v * 19 + haze);
          const mist = turbulence(u * 12 - wisp, v * 26 + wisp);
          const altitude = v - cloudLine + .15 * haze + .12 * wisp + .048 * mist;
          const density = fade(-.062, .052, altitude);
          const silver = (74 + 75 * haze + 70 * mist) * (1 - fade(-.07, .145, altitude));
          const front = fade(.04, .24, altitude + wisp * .13);
          r = mix(r, 9 + silver * .65 - 6 * front, density);
          g = mix(g, 33 + silver * .87 - 17 * front, density);
          b = mix(b, 49 + silver - 23 * front, density);
          glow = glow * (1 - density) + light * (50 + 186 * density + 110 * wisp);
          glow *= 1 - fade(.008, .115, altitude);
        }

        const i = 4 * (row * width + col);
        const tint = film * (.52 + .48 * sky);
        normal.data[i] = r + tint;
        normal.data[i + 1] = g + tint;
        normal.data[i + 2] = b + tint;
        alert.data[i] = r + tint + glow;
        alert.data[i + 1] = g + tint + glow * .038 + Math.max(0, glow - 212) * .34;
        alert.data[i + 2] = b + tint + glow * .04 + Math.max(0, glow - 212) * .19;
        normal.data[i + 3] = alert.data[i + 3] = 255;
      }
    }
    base.putImageData(normal, 0, 0);
    lit.putImageData(alert, 0, 0);
    for (let i = 0; i < 1150; i++) {
      const x = random() * 2.4 - 1.2, y = random() ** 2 * .33;
      const intensity = random() ** 2 * Math.exp(-y * 5.6);
      lit.fillStyle = 'rgba(255,60,48,' + intensity + ')';
      lit.beginPath();
      lit.arc(cx + x * radius, (heat - y) * height, (.35 + random() ** 3) * height / 520, 0, Math.PI * 2);
      lit.fill();
    }
    for (const ctx of [base, lit]) {
      seed = 221;
      skyline(ctx, width, height, narrow);
    }
  }

  function skyline(ctx, width, height, narrow) {
    const unit = height / 520;
    ctx.scale(unit, unit);
    const span = width / unit;
    // Small silhouettes against the open sky give the dome a sense of scale.
    ctx.save();
    ctx.translate(span * (narrow ? .16 : .4), narrow ? 277 : 211);
    ctx.fillStyle = '#0f2532b0';
    for (const [x, y, size] of [[0, 0, .92], [13, -16, .55], [-36, 22, .38], [47, -23, .31]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      ctx.rotate(size - .65);
      ctx.beginPath();
      ctx.moveTo(-9, -3);
      ctx.quadraticCurveTo(-4, -3, 0, 0);
      ctx.quadraticCurveTo(5, -6, 10, -5);
      ctx.quadraticCurveTo(5, -4, 0, 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    for (let layer = 0; layer < 3; layer++) {
      for (let x = 0; x < span; x += 1 + random() * 5) {
        const y = 482 + layer * 19 - random() * 12 - 22 * random() ** 12 + 14 * noise(x / 130, 5);
        const w = 2 + random() * 9;
        ctx.fillStyle = ['#0b1a28a1', '#091723c2', '#050f18'][layer];
        ctx.fillRect(x, y, w, 520 - y);
        for (let j = 0; j < w; j += 2) {
          ctx.fillStyle = random() > .32 ? '#ff7950' : '#ffdfae';
          ctx.globalAlpha = random() ** 4 * .8;
          ctx.fillRect(x + j, y + random() * 18, .6 + random() * 1.4, .65);
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  let frame;
  new ResizeObserver(([entry]) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      const scale = Math.min(2, 2160 / width, 960 / height);
      paint(Math.round(width * scale), Math.round(height * scale), width < 600);
      document.dispatchEvent(new Event('scenepaint'));
    });
  }).observe(scene);
})();
