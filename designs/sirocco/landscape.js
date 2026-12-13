(() => {
  const skies = {
    dusk:['#08182f','#506F99','#ff7664','#ffcc99','#f76c58','#573451','#06182b','#335783'],
    red:['#0b2138','#345575','#436380','#ff9b82','#f64132','#871a32','#260f24','#1b3b56'],
    stars:['#03040e','#131f34','#41526d','#fff4df','#b97452','#442e33','#070917','#6586ab'],
    gold:['#020307','#111722','#394652','#ffce8d','#b47241','#432c29','#040408','#503835']
  };
  function draw(canvas) {
    const w = canvas.width = Math.min(2400, Math.round(canvas.clientWidth * 2));
    const h = canvas.height = Math.round(canvas.clientHeight * w / canvas.clientWidth);
    if (!w || !h) return;
    const ctx = canvas.getContext('2d');
    const mode = document.body.dataset.scene;
    const [night,sky,haze,rim,light,shade,black,blue] = skies[mode];
    let seed = 193;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    ctx.scale(w/1200,h/800);
    function gradient(g, stops) {
      stops.forEach(([at,color]) => g.addColorStop(at,color));
      return g;
    }
    const linear = (x,y,u,v,...stops) => gradient(ctx.createLinearGradient(x,y,u,v),stops);
    function fill(path, paint) {
      ctx.fillStyle = paint;
      ctx.fill(new Path2D(path));
    }
    const frame = 'M0 0H1200V800H0Z';
    fill(frame,linear(320,0,1080,500,[0,night],[1,sky]));
    fill(frame,gradient(ctx.createRadialGradient(1100,518,0,1100,518,540),
      [[0,rim],[.28,haze],[1,haze+'00']]));
    ctx.save();
    ctx.scale(1200/w,800/h);
    for (let i=0;i<(mode==='stars'?2400:300);i++) {
      ctx.fillStyle = 'rgba(255,243,225,'+random()*.6+')';
      ctx.fillRect(random()*w,random()*h*.68,random()*2,1.4);
    }
    const r = Math.min(w*.16,h*.205);
    ctx.translate(w*.716,h*.31);
    ctx.strokeStyle = '#fff4df66';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(0,0,r,2.52,5.1);
    ctx.stroke();
    for (const angle of [2.52,3.33,4.4,5.1]) {
      ctx.fillStyle = rim;
      ctx.shadowBlur = 14;
      ctx.shadowColor = rim;
      ctx.beginPath();
      ctx.arc(r*Math.cos(angle),r*Math.sin(angle),angle===5.1?5:2,0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
    fill('M0 460Q240 552 470 495T900 489L1200 510V800H0Z',
      linear(0,456,0,590,[0,light],[.23,shade],[1,black]));
    fill('M0 482C310 632 520 502 756 422C818 401 1040 496 1200 490V800H0Z',
      linear(640,453,700,648,[0,black],[.55,night],[1,blue]));
    fill('M756 422C818 401 1040 496 1200 490V800H290C320 636 1028 592 820 484C773 460 727 432 756 422',
      linear(943,446,881,668,[0,rim],[.25,light],[.59,shade],[1,black]));
    fill('M0 668C330 710 550 530 720 570S1040 687 1200 612V800H0Z',
      linear(540,560,580,770,[0,blue],[.18,night],[1,black]));
    fill('M690 565C800 577 1000 698 1200 612V800H1070C1120 673 737 664 690 565',
      linear(960,568,912,726,[0,rim],[.46,blue],[1,black]));
    fill('M0 630Q175 588 441 691T1200 716V800H0Z',
      linear(0,603,0,800,[0,blue],[.18,night],[1,black]));
    fill(frame,linear(0,0,670,0,[0,night+'bd'],[1,night+'00']));
    const pixels = ctx.getImageData(0,0,w,h);
    const data = pixels.data;
    for (let i=0;i<data.length;i+=4) {
      const grain = (random()-.5)*14;
      for (let j=i;j<i+3;j++) data[j]+=grain;
    }
    ctx.putImageData(pixels,0,0);
  }
  const canvases = document.querySelectorAll('.scene canvas,#clock canvas');
  const observer = new ResizeObserver(entries => entries.forEach(entry => draw(entry.target)));
  canvases.forEach(canvas => observer.observe(canvas));
  document.addEventListener('scenechange', () => canvases.forEach(draw));
})();
