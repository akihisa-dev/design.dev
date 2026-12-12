(() => {
  // All profiles are in picture coordinates. The same drawing can be laid out
  // for a wide desktop, a phone or a square without trimming either edge.
  const paper = '#F6F4EF', gold = '#D3BA75', wood = '#AA8344';
  const fern = '#47553C', moss = '#2C3830', ink = '#1B1E1E';
  const ramps = [
    [paper, gold], [gold, wood], [gold, wood, fern, moss], [fern, moss], [moss, ink],
  ];
  function random(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const mix = (a, b, t) => {
    const rgb = [1, 3, 5].map(i => Math.round(
      parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t
    ));
    return '#' + rgb.map(c => c.toString(16).padStart(2, '0')).join('');
  };
  const compose = {
    lake: [
      [.56,.52,.55,.5,.47,.41,.35,.39,.31,.36,.46,.5,.47,.49,.42,.37,.38,.31,.23,.28,.2],
      [.66,.63,.54,.56,.53,.55,.52,.49,.46,.44,.4,.45,.52,.6,.59,.54,.52,.48,.39,.36,.32],
      [.71,.68,.63,.58,.59,.62,.6,.54,.5,.55,.59,.61,.65,.68,.61,.63,.57,.52,.49,.48,.42],
      [.83,.79,.77,.74,.73,.71,.68,.66,.62,.61,.65,.68,.7,.75,.74,.71,.69,.66,.6,.55,.53],
    ],
    cloud: [
      [.54,.59,.54,.49,.56,.53,.49,.42,.45,.38,.3,.23,.29,.4,.42,.48,.43,.4,.45,.4,.33],
      [.51,.47,.51,.54,.56,.59,.54,.48,.51,.47,.44,.5,.57,.54,.5,.45,.35,.37,.4,.38,.34],
      [.59,.6,.57,.54,.55,.6,.65,.68,.66,.63,.56,.59,.62,.68,.67,.61,.57,.47,.54,.53,.5],
      [.76,.71,.69,.61,.62,.68,.73,.78,.74,.68,.72,.79,.77,.81,.76,.7,.62,.65,.71,.7,.67],
    ],
    gorge: [
      [.45,.4,.36,.4,.43,.5,.52,.49,.44,.41,.48,.54,.55,.48,.45,.35,.31,.36,.23,.2,.14],
      [.49,.46,.45,.4,.44,.51,.56,.61,.56,.58,.62,.65,.62,.57,.5,.45,.4,.31,.29,.28,.26],
      [.59,.6,.53,.52,.54,.6,.66,.65,.62,.65,.68,.71,.7,.64,.6,.57,.54,.51,.48,.38,.35],
      [.68,.65,.6,.58,.61,.68,.7,.72,.71,.75,.77,.76,.74,.72,.7,.68,.64,.6,.53,.52,.48],
    ],
  };
  // A shared translucent grain plate keeps the image still while controls move.
  let grain;
  function paperGrain(ctx, w, h) {
    if (!grain) {
      grain = document.createElement('canvas');
      grain.width = grain.height = 373;
      const g = grain.getContext('2d');
      const im = g.createImageData(373, 373);
      const rng = random(817);
      for (let i = 0; i < im.data.length; i += 4) {
        const v = rng();
        im.data[i] = im.data[i + 1] = im.data[i + 2] = v < .5 ? 10 : 255;
        im.data[i + 3] = Math.abs(v - .5) * 33;
      }
      g.putImageData(im, 0, 0);
    }
    ctx.fillStyle = ctx.createPattern(grain, 'repeat');
    ctx.fillRect(0, 0, w, h);
  }

  function draw(canvas, state, header = false) {
    const c = canvas.getContext('2d', { alpha: false });
    const w = canvas.width, h = canvas.height, m = Math.min(w, h);
    if (!w || !h) return;
    const { scene, seed, tint, ridge, mist, pivot } = state;
    const lake = scene === 'lake', clouds = scene === 'cloud';
    const dark = tint >= 3;
    const xSun = state.x * w / 100, ySun = state.y * h / 100;
    const radius = m * (w < h ? .112 : .119);
    const shift = (50 - ridge) * .0029;
    const layers = compose[scene];
    const dim = dark ? .44 : 1;
    const fog = mist / 100;
    const sky = ramps[tint];
    const rng = random(9601 + seed * 19);
    function gradient(y0, y1, colors, stops) {
      const g = c.createLinearGradient(0, y0 * h, 0, y1 * h);
      colors.forEach((color, i) => g.addColorStop(stops ? stops[i] : i / (colors.length - 1), color));
      return g;
    }
    function glow(x, y, rx, ry, color, opacity) {
      c.save();
      c.translate(x, y);
      c.scale(rx, ry);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, color);
      g.addColorStop(1, color + '00');
      c.fillStyle = g;
      c.globalAlpha = opacity;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }

    // The custom middle point bends the sky gradient; only the top part of the
    // sky is visible above the horizon. Night tones keep a low, warmer horizon.
    const mid = pivot / 100;
    const skyColors = tint === 2 ? sky.slice().reverse() : dark ? [sky[1], sky[0], mix(fern, wood, .38)] : sky;
    const wash = gradient(0, .71, skyColors.length === 2
      ? [skyColors[0], mix(skyColors[0], skyColors[1], .5), skyColors[1]] : skyColors,
      skyColors.length === 4 ? [0, mid * .72, mid + (1 - mid) * .32, 1] : [0, mid, 1]);
    c.fillStyle = wash;
    c.fillRect(0, 0, w, h);
    const horizon = dark ? gold : paper;
    glow(xSun, ySun + .07*h, .66*w, .56*h, horizon, dark ? .26 : .72);
    if (header) glow(.09*w, .18*h, .53*w, .72*h, dark || tint === 2 ? ink : paper, .77);

    const disk = gradient((ySun-radius)/h, (ySun+radius)/h,
      tint === 0 ? ['#E3C37B','#B58338'] : [paper, mix(paper, gold, .6)]);
    c.fillStyle = disk;
    c.beginPath();
    c.arc(xSun, ySun, radius, 0, Math.PI * 2);
    c.fill();
    for (let j = 0; j < 36; j++) {
      const x = rng() * w, y = (.18 + rng() * .39) * h;
      glow(x, y, (.06 + rng() * .18) * w, (.001 + rng() ** 3 * .021) * h, horizon, (.08 + .2 * rng()) * dim);
    }
    if (state.birds) {
      const side = state.x > 48 ? -1 : 1;
      c.strokeStyle = dark ? paper : moss;
      c.lineCap = 'round';
      for (const [dx, dy, size] of [[.23, -.04, .013],[.29, -.018, .010],[.34, -.076, .016],[.39, -.065, .008]]) {
        const x = xSun + m * side * dx, y = ySun + m * dy, s = size * m;
        c.lineWidth = s * .16;
        c.beginPath();
        c.moveTo(x-s, y-.44*s);
        c.quadraticCurveTo(x-.3*s, y-.45*s, x, y);
        c.quadraticCurveTo(x+.17*s, y-.58*s, x+s, y-.67*s);
        c.stroke();
      }
    }

    // Interpolate a hand-set skyline, then add seeded relief at seven scales.
    function profile(points, n, roughness, offset) {
      const noise = random(7307 + seed * 461 + n * 731);
      const count = 1400;
      const line = new Float32Array(count + 1);
      for (let i = 0; i <= count; i++) {
        const pos = i / count * (points.length - 1), index = Math.floor(pos);
        line[i] = points[index] + ((points[index + 1] ?? points[index]) - points[index]) * (pos-index) + offset;
      }
      for (let f = 0; f < 7; f++) {
        const step = 2 ** (7-f), amplitude = roughness * .61 ** f;
        let next = noise() - .5;
        for (let i = 0; i < count; i += step) {
          const previous = next;
          next = noise() - .5;
          for (let k = 0; k < step && i+k <= count; k++) line[i+k] += amplitude * (previous + (next - previous) * k/step);
        }
      }
      return t => line[Math.min(count, Math.max(0, Math.round(t * count)))] * h;
    }

    function fillLand(heightAt, paint) {
      c.beginPath();
      c.moveTo(0, h);
      for (let i = 0; i <= 1400; i++) c.lineTo(i / 1400 * w, heightAt(i / 1400));
      c.lineTo(w, h);
      c.closePath();
      c.fillStyle = paint;
      c.fill();
    }

    function pines(heightAt, height, color, n) {
      const trees = random(seed * 503 + 319 * n);
      const count = Math.min(2000, Math.round(w / (height * .115)));
      c.fillStyle = color;
      c.beginPath();
      for (let i = 0; i < count; i++) {
        const t = (i + trees()) / count, x = t * w, y = heightAt(t) + .004 * h;
        const s = height * (.22 + trees() ** 2 * .85), width = s * (.085 + .08 * trees());
        c.moveTo(x, y-s);
        for (const side of [-1, 1]) {
          for (let j = 1; j <= 7; j++) {
            const v = j / 7;
            c.lineTo(x + width * side * v, y-s+s*v);
            c.lineTo(x + width * side * v * .4, y-s+s*v*.91);
          }
          c.lineTo(x, y + .003 * h);
          c.moveTo(x, y-s);
        }
      }
      c.fill();
    }

    const mistColor = dark ? '#A69D73' : tint === 1 ? '#EBD5A0' : '#F5E7BC';
    const dye = dark ? [fern, '#3A4737', moss, '#25312E'] :
      ['#BAA266', '#8F8C5C', '#66704C', fern];
    layers.forEach((points, i) => {
      const hill = profile(points, i, [.093, .08, .064, .043][i], shift * (1 - i * .21));
      const pigment = mix(dye[i], dark ? ink : paper, (3-i) * (dark ? .07 : .115));
      const veil = mix(pigment, mistColor, Math.min(.94, fog * (clouds ? 1.08 : .87)));
      const top = Math.min(...points) + shift * (1 - i*.21);
      fillLand(hill, gradient(top, Math.max(...points) + .04, [pigment, veil]));
      if (i > 1 && state.forest) pines(hill, (.013 + (i-2)*.018) * m, pigment, i);
      for (let j = 0; j < (clouds ? 22 : 10); j++) {
        const x = rng();
        glow(x*w, hill(x) + (.04 + rng()*.11)*h, (.1 + .24*rng())*w, (.009 + .046*rng())*h, mistColor, fog * (clouds ? .72 : .43));
      }
    });

    if (lake) {
      const shore = .739;
      const light = dark ? '#BBA46A' : '#F2E0A6';
      c.fillStyle = gradient(shore, 1, [light, mix(fern, gold, .32), moss]);
      c.fillRect(0, h*shore, w, h*(1-shore));
      c.save();
      c.translate(0, 2*shore*h);
      c.scale(1, -1);
      c.globalAlpha = .36;
      c.drawImage(canvas, 0, 0, w, h*shore, 0, 0, w, h*shore);
      c.restore();
      for (let i = 0; i < 630; i++) {
        const t = rng(), reflection = i < 230;
        c.fillStyle = reflection || rng() < .42 ? paper : moss;
        c.globalAlpha = reflection ? .25 + .48*rng() : rng()*.25;
        const x = reflection ? xSun+(rng()-.5)*radius*(.25+t*1.9) : w*rng();
        c.fillRect(x, h*(shore + .25*t), (.003 + .048*rng()) * m, (.00055 + t*.0014)*h);
      }
      c.globalAlpha = 1;
    }
    if (!clouds && !lake) {
      c.fillStyle = gradient(.74,1,[paper,gold]);
      c.beginPath();
      c.moveTo(w*.61,h*.715);
      c.bezierCurveTo(.69*w,.78*h,.32*w,.79*h,.55*w,.86*h);
      c.bezierCurveTo(.77*w,.92*h,.59*w,.95*h,.49*w,h);
      c.lineTo(.33*w,h);
      c.bezierCurveTo(.57*w,.935*h,.69*w,.925*h,.49*w,.87*h);
      c.bezierCurveTo(.25*w,.794*h,.68*w,.774*h,.61*w,.715*h);
      c.fill();
    }

    const left = lake ? [.54,.62,.71,.75,.8,.9,.99,1.05,1.1,1.2] :
      clouds ? [.77,.72,.78,.82,.87,.89,.98] : [.48,.58,.67,.72,.81,.93,1.1,1.15,1.2,1.4];
    const right = lake ? [1.28,1.14,1.12,1.08,1.02,.978,.924,.82,.68,.58] :
      clouds ? [1.15,1.07,1,.96,.88,.85,.79,.71,.62,.65] : [1.5,1.29,1.14,1.09,1.06,1,.93,.72,.51,.34];
    const opening = Math.max(0, 1-w/h) * (clouds ? 0 : .14);
    const bank = profile(left, 6, .054, shift * .19 + opening);
    fillLand(bank, gradient(.52,1,[fern, ink]));
    if (state.forest) pines(bank, .062*m, moss, 6);
    const near = profile(right, 7, .05, shift * .18 + opening);
    fillLand(near, gradient(.47,1,[moss,ink]));
    if (state.forest) pines(near, .093*m, '#232E28', 7);
    if (lake || clouds) {
      const toe = profile([.69,.78,.85,.86,.92,.97,1.04,1.15,1.25], 9, .034, .025);
      fillLand(toe, gradient(.67,1,[moss, ink]));
      if (state.forest) pines(toe, .094*m, '#212B26', 9);
    }
    if (state.grain) paperGrain(c, w, h);
  }

  window.strataArt = { draw, ramps };
})();
