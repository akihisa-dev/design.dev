// Draw in height units so the pigment keeps its proportions on every display.
function paint(canvas, offset = 50, variant = 0) {
  const ctx = canvas.getContext('2d');
  const scale = canvas.height / 1000;
  const width = canvas.width / scale;
  const span = Math.min(1, width / 950);
  let seed = 93 + variant * 705;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const paper = ctx.createLinearGradient(0, 0, width * .55, 1000);
  paper.addColorStop(0, '#bdb6c8');
  paper.addColorStop(.47, '#f4e9e9');
  paper.addColorStop(1, '#b2aec4');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, 1000);
  ctx.translate(width * offset / 100, 0);
  ctx.scale(span, 1);
  const wave = y => 165 * Math.sin(y * .0064 + 2.41 + variant * .77) + 44 * Math.cos(y * .011 + variant);
  const edge = (y, t) => wave(y) + t * (208 + 103 * Math.cos(y * .008 + t * 2)) +
    Math.sin(y * .012 + 6 * t) * 32 + 4 * Math.sin(y * .044 + t * 15);
  function layer(t, stops, shadow = 0, lip = 0) {
    ctx.beginPath();
    ctx.moveTo(width / span, -10);
    for (let y = -10; y <= 1010; y += 2) {
      const ripple = Math.pow(Math.max(0, Math.sin(y * .081 + Math.sin(y * .043))), 7);
      ctx.lineTo(edge(y,t) + lip * ripple * Math.sin(y * .021), y);
    }
    ctx.lineTo(width / span, 1010);
    const g = ctx.createLinearGradient(0, 0, 0, 1000);
    stops.split(' ').forEach((hex,i,list) => g.addColorStop(i/(list.length-1), '#' + hex));
    ctx.fillStyle = g;
    ctx.shadowColor = '#100822ae';
    ctx.shadowBlur = scale * shadow;
    ctx.shadowOffsetX = -scale * shadow * .46;
    ctx.fill();
  }
  layer(0, '090618 3b3458 060415 10081e 251b48', 66, -24);
  layer(.024, '4d477e 110923 070418 6b5aa3 03020e', 7);
  layer(.067, '050317 221442 09051a 040312 171333');
  layer(.15, '49368a 070312 7773b9 210d34 050318 66548e', 14);
  layer(.18, '080417 151035 060415 251337 09061c', 4);
  layer(.31, 'ed0037 640022 271349 08051a 920027 310425', 18);
  layer(.34, '430022 e40037 101036 594590 08041b 130c2c 080314');
  layer(.48, '0f0926 1b123d 030214 600020 090413', 10);
  layer(.55, '080614 39376a 767cc9 120624 b80830 02020c');
  layer(.58, '070415 1d1a42 0a061b 360522 1c0838', 5);
  layer(.68, '151029 120d25 080415 830023 fe002f 660014 170b21', 12);
  layer(.76, '282147 635b96 0e0921 ff1746 ff95a2 d50023 270720', 6, 9);
  layer(.8, '10091f 15102e 100622 870013 ff0033 ff244e 790018', 5, 18);
  layer(.94, '0e0a1c 140e24 140d25 170e25 160c23', 9, 36);
  ctx.shadowOffsetX = 0;
  for (let i = 0; i < 190; i++) {
    const red = i % 2;
    const y = red ? 362 + random() * 610 : random() * 1000;
    const x = edge(y, red ? .94 : 0) + (red ? 1 : -1) * (7 + random() ** 2 * 137);
    const r = 1.1 + random() ** 5 * 12;
    const g = ctx.createRadialGradient(x-r*.35,y-r*.54,0,x,y,r);
    const colors = red ? ['#ffd3db','#ff123d','#85001c','#27031a'] : ['#aca1da','#30254b','#090419','#030110'];
    colors.forEach((color,j) => g.addColorStop([0,.24,.72,1][j],color));
    ctx.shadowBlur = r * scale;
    ctx.shadowOffsetY = r * scale * .7;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  }
  ctx.shadowColor = 'transparent';
  ctx.shadowOffsetY = 0;
}
