(() => {
  const all = selector => document.querySelectorAll(selector);
  const icon = window.boardIcon;
  const initial = {yaw:35, pitch:28, key:80, fill:15};
  const state = {...initial};
  function slider(key,label,min,max) {
    return `<label>${label}<output></output><input aria-label="${label}" type="range" min="${min}" max="${max}" data-key="${key}"></label>`;
  }
  const view = slider('yaw','水平角',-180,180) + slider('pitch','仰角',-90,90);
  const light = slider('key','主光',0,100) + slider('fill','補助光',0,100);
  const reset = `<button class="reset">${icon('reset')}初期化</button>`;
  const save = `${icon('download')}PNG 保存`;
  const choices = `<div class="choices">${Object.entries(window.boardTheme.scenes).map(([key,name]) =>
    `<button data-style="${key}">${icon(key === 'mesh' ? 'mesh' : 'cube')}${name}</button>`).join('')}</div>`;
  function panel(title,symbol,content,id) {
    return `<div class="tool" ${id ? 'id="' + id + '"' : ''}><h3>${icon(symbol)}${title}</h3>${content}</div>`;
  }
  const angle = '<span class="angle"></span>';
  document.querySelector('.save').innerHTML = save;
  for (const studio of all('.studio')) {
    const canvas = studio.querySelector('canvas') || document.createElement('canvas');
    canvas.className = 'scene';
    canvas.setAttribute('role','img');
    studio.innerHTML = panel('視点','rotate',view+reset) +
      `<div class="viewport">${angle}<small>ドラッグで回転</small></div>` +
      panel('照明','sun',light+(studio.closest('#example') ? choices+`<button class="save">${save}</button>` : ''));
    studio.querySelector('.viewport').prepend(canvas);
  }
  document.querySelector('#controls').innerHTML =
    panel('視点','rotate',view,'actions') + panel('照明','sun',light,'inputs') +
    panel('表示','cube',choices,'navigation') + panel('初期化','reset',reset,'feedback') +
    panel('水平角 / 仰角','tilt',angle,'data');

  // Orthographic projection. Each face is defined by its fixed coordinate and sign.
  function draw(canvas, exportOnly=false) {
    const ctx = canvas.getContext('2d');
    const dark = document.documentElement.dataset.appearance === 'dark';
    const mesh = document.body.dataset.scene === 'mesh';
    const rad = Math.PI/180, a = state.yaw*rad, b = state.pitch*rad;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    function rotate([x,y,z]) {
      const depth = z*ca-x*sa;
      return [x*ca+z*sa, y*cb+depth*sb, depth*cb-y*sb];
    }
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0,0,w,h);
    const scale = h/(exportOnly ? 3.7 : 5);
    ctx.setTransform(scale,0,0,scale,w/2,h/2);
    ctx.lineJoin = 'round';
    const ray = dark ? '#75CFFF' : '#214FC1';
    if (!exportOnly) {
      ctx.save();
      ctx.scale(1,.28);
      const shade = ctx.createRadialGradient(0,6,0,0,6,1.8);
      shade.addColorStop(0,dark ? '#0084ff44' : '#28478045');
      shade.addColorStop(1,'transparent');
      ctx.fillStyle = shade;
      ctx.fillRect(-2,4,4,4);
      ctx.restore();
      ctx.strokeStyle = ray;
      ctx.lineWidth = .008;
      ctx.globalAlpha = .55;
      ctx.beginPath();
      ctx.ellipse(0,0,2.16,.62,0,0,Math.PI*2);
      ctx.stroke();
      for (let i=0;i<120;i++) {
        const t=i*3*rad, r=i%10 ? 1.02 : 1.07;
        ctx.beginPath();
        ctx.moveTo(2.16*Math.cos(t),.62*Math.sin(t));
        ctx.lineTo(r*2.16*Math.cos(t),r*.62*Math.sin(t));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    for (let axis=0;axis<3;axis++) for (const sign of [-1,1]) {
      const normal = [0,0,0];
      normal[axis] = sign;
      const [x,y,z] = rotate(normal);
      if (z<1e-8) continue;
      function point(u,v) {
        const p = [...normal];
        p[(axis+1)%3]=u;
        p[(axis+2)%3]=v;
        return rotate(p).slice(0,2);
      }
      const brightness = (Math.max(0,-.65*x-.68*y+.34*z)*state.key +
        Math.max(0,.88*x-.12*y+.45*z)*state.fill)/100;
      const face = new Path2D();
      face.moveTo(...point(-1,-1));
      face.lineTo(...point(1,-1));
      face.lineTo(...point(1,1));
      face.lineTo(...point(-1,1));
      face.closePath();
      ctx.fillStyle = dark ? `hsl(216 77% ${9+brightness*32}%)` : `hsl(219 85% ${57+brightness*42}%)`;
      ctx.fill(face);
      ctx.strokeStyle = ray;
      if (mesh) {
        ctx.lineWidth = .006;
        ctx.globalAlpha = .72;
        ctx.beginPath();
        for (let i=1;i<8;i++) {
          const u = i/4-1;
          ctx.moveTo(...point(u,-1));
          ctx.lineTo(...point(u,1));
          ctx.moveTo(...point(-1,u));
          ctx.lineTo(...point(1,u));
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.shadowColor = ray;
      ctx.shadowBlur = dark ? scale*.08 : 0;
      ctx.lineWidth = .015;
      ctx.stroke(face);
      ctx.shadowBlur = 0;
    }
    if (!exportOnly) {
      ctx.strokeStyle = dark ? '#E0F8FF' : '#FFFFFF';
      ctx.lineWidth = .012;
      ctx.beginPath();
      ctx.ellipse(0,0,2.16,.62,0,0,Math.PI);
      ctx.stroke();
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.arc(2.16*sa,.62*ca,.05,0,Math.PI*2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.resetTransform();
  }

  function render() {
    const mode = document.body.dataset.scene;
    const angles = state.yaw+'° / '+state.pitch+'°';
    for (const input of all('[data-key]')) {
      input.value = state[input.dataset.key];
      const value = input.value + (input.min < 0 ? '°' : '%');
      input.previousElementSibling.value = value;
      input.setAttribute('aria-valuetext',value);
    }
    for (const label of all('.angle')) label.textContent = angles;
    for (const button of all('[data-style]')) button.setAttribute('aria-pressed',button.dataset.style===mode);
    for (const button of all('.reset')) {
      button.disabled = mode==='mesh' && Object.keys(initial).every(k => state[k]===initial[k]);
    }
    for (const canvas of all('.scene')) {
      canvas.setAttribute('aria-label',window.boardTheme.imageLabel[mode]+' '+angles);
      draw(canvas);
    }
  }
  for (const canvas of all('.scene')) {
    canvas.width=1392;
    canvas.height=1200;
    let start;
    canvas.onpointerdown = event => {
      if (!event.isPrimary || event.button!==0) return;
      canvas.setPointerCapture(event.pointerId);
      start = {x:event.clientX,y:event.clientY,...state};
    };
    canvas.onpointermove = event => {
      if (!start || !canvas.hasPointerCapture(event.pointerId)) return;
      const rate = 270/canvas.clientWidth;
      state.yaw = Math.round(start.yaw+(event.clientX-start.x)*rate);
      if (Math.abs(state.yaw)>180) state.yaw = ((state.yaw+180)%360+360)%360-180;
      state.pitch = Math.max(-90,Math.min(90,Math.round(start.pitch+(event.clientY-start.y)*rate)));
      render();
    };
    canvas.onlostpointercapture = () => { start=null; };
  }
  for (const input of all('[data-key]')) input.oninput = () => {
    state[input.dataset.key] = input.valueAsNumber;
    render();
  };
  function select(mode) {
    document.querySelector('[data-mode="'+mode+'"]').click();
  }
  for (const button of all('[data-style]')) button.onclick = () => select(button.dataset.style);
  for (const button of all('.reset')) button.onclick = () => {
    Object.assign(state,initial);
    select('mesh');
  };
  for (const button of all('.save')) button.onclick = () => {
    const canvas = document.createElement('canvas');
    canvas.width=canvas.height=1200;
    draw(canvas,true);
    const link = document.createElement('a');
    link.download = 'Orbit.png';
    link.href = canvas.toDataURL();
    link.click();
  };
  document.addEventListener('scenechange',render);
  new MutationObserver(render).observe(document.documentElement,{attributeFilter:['data-appearance']});
  render();
})();
