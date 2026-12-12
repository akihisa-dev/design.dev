(() => {
  function paint(canvas, pitch, narrow, cover = false) {
    const { width, height } = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cx = width * (cover || narrow ? .5 : .725);
    const cy = height * (cover ? .60 : narrow ? .575 : .50);
    const rx = width * (cover || narrow ? .61 : .345);
    const ry = height * (cover ? .30 : narrow ? .198 : .405);
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#F5F8FF');
    sky.addColorStop(.50, '#E6EFFF');
    sky.addColorStop(1, '#B4CAFF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const light = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
    light.addColorStop(0, '#FFFFFFF7');
    light.addColorStop(.56, '#FFFFFF88');
    light.addColorStop(1, '#FFFFFF00');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);

    // Project phase-shifted oscillations along a common spatial axis.
    const speed = { low: 4.4, mid: 7.6, high: 12 }[pitch] ?? 7.6;
    const count = 153;
    const steps = 380;
    const pixel = width / (narrow ? 400 : cover ? 760 : 1180);
    for (let i = 0; i <= count; i++) {
      const d = i / count;
      const ink = ctx.createLinearGradient(cx - rx, cy, cx + rx, cy);
      const shade = `hsl(${219 + 10 * d}, ${90 - 18 * d}%, ${85 - 70 * d}%)`;
      ink.addColorStop(.08, '#7896DB00');
      ink.addColorStop(.18, '#7896DB66');
      ink.addColorStop(.36, shade);
      ink.addColorStop(.51, '#315DF5');
      ink.addColorStop(.56, '#4374FF');
      ink.addColorStop(.65, '#1B46DD');
      ink.addColorStop(.78, shade);
      ink.addColorStop(.96, '#7896DB66');
      ink.addColorStop(1, '#7896DB00');

      ctx.beginPath();
      for (let j = 0; j <= steps; j++) {
        const t = 2 * j / steps - 1;
        const envelope = Math.exp(-3.36 * t * t) * (1 - t ** 6);
        const angle = t * speed - 1.31 + 3.62 * d - d * d * .32;
        const x = t + .085 * envelope * Math.sin(angle + 3.3 * d);
        const twist = .25 * Math.cos(d * 5.2 + t * 2) + .38 * (d - .5);
        const y = envelope * (-.70 * Math.cos(angle) + twist);
        ctx.lineTo(cx + x * rx, cy + y * ry);
      }
      ctx.strokeStyle = ink;
      ctx.lineWidth = .94 * pixel;
      ctx.globalAlpha = i % 9 === 0 ? .08 : .52 + .45 * d;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  window.drawSoundCover = canvas => paint(canvas, 'mid', false, true);
  const scene = document.getElementById('sound-sky');
  if (!scene) return;
  const canvas = scene.querySelector('canvas');
  let frame;
  function redraw() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const { width, height } = scene.getBoundingClientRect();
      if (!width || !height) return;
      const scale = Math.min(2, 2560 / width, 1280 / height);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      paint(canvas, document.body.dataset.scene, width < 600);
      document.dispatchEvent(new Event('scenepaint'));
    });
  }
  new ResizeObserver(redraw).observe(scene);
  document.addEventListener('scenechange', redraw);
})();
