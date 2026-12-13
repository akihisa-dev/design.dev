// A fixed seed keeps the printed pattern identical in the preview and PNG.
const papers = ['#143C70', '#FFF8E9', '#291C33'];
function bouquet(paper, seed) {
  const canvas = document.createElement('canvas');
  canvas.width = 1440;
  canvas.height = 960;
  const c = canvas.getContext('2d');
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const tau = 2 * Math.PI;
  const gold = '#FFC445';
  const ink = '#301630';
  const colors = [
    ['#99132c','#F43832','#ff8652'], ['#db556b','#FFAEAE','#fff5da'],
    ['#07628c','#26b4cf','#9ce6da'], ['#ed6110',gold,'#ffeb77'],
    ['#c59783','#FFF8E9','#ffffff'], ['#14346c','#3266bf','#75cbef']
  ];
  function dot(x,y,r,color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x,y,r,0,tau);
    c.fill();
  }
  function flower(x,y,r,k) {
    const [base,mid,tip] = colors[k];
    c.save();
    c.translate(x,y);
    c.rotate(random()*tau);
    c.scale(r,r*(.78+random()*.25));
    const n = [6,7,5,9,13,6][k];
    const width = 3.85/n;
    for(let i=0;i<n;i++) {
      c.rotate(tau/n);
      c.save();
      c.scale(.87+random()*.22,width*(.88+random()*.25));
      const paint = c.createLinearGradient(0,0,1,.22);
      paint.addColorStop(0,base);
      paint.addColorStop(.66,mid);
      paint.addColorStop(1,tip);
      c.fillStyle = paint;
      c.beginPath();
      c.moveTo(0,0);
      c.bezierCurveTo(.25,-.35,.69,-1.39,.94,-.68);
      c.quadraticCurveTo(1.12,-.34,.96,-.09);
      c.bezierCurveTo(1.19,.24,.91,1.06,.65,.83);
      c.quadraticCurveTo(.29,.66,0,0);
      c.fill();
      c.strokeStyle = ink+'66';
      c.lineWidth = .012;
      c.stroke();
      c.clip();
      for(let j=0;j<52;j++) {
        const y = random()*2-1;
        c.strokeStyle = (j%3 ? tip : base)+'55';
        c.lineWidth = random()**3*.04+.003;
        c.beginPath();
        c.moveTo(random()*.46,y*.23);
        c.quadraticCurveTo(.6,y*.47,.69+random()*.55,y);
        c.stroke();
      }
      c.restore();
    }
    dot(0,0,.226,base);
    for(let i=0;i<84;i++) {
      c.rotate(tau/84);
      const radius = .18+random()*.16;
      c.fillStyle = '#ffdb7999';
      c.fillRect(.1,0,radius-.1,.009);
      dot(radius,0,.009+random()*.021,[gold,'#fff4b3',ink][i%3]);
    }
    dot(0,0,.136,ink);
    for(let i=0;i<33;i++) {
      c.rotate(2.4);
      dot(.021*Math.sqrt(i),0,.014,i%2 ? gold : '#ab7240');
    }
    c.restore();
  }
  c.fillStyle = papers[paper];
  c.fillRect(0,0,1440,960);
  c.strokeStyle = paper===1 ? '#a36c27' : '#ffe49b';
  c.lineWidth=2;
  c.strokeRect(42,42,1356,876);
  c.strokeRect(50,50,1340,860);
  for(let side=0;side<2;side++) {
    c.save();
    if(side) { c.translate(1440,960); c.rotate(Math.PI); }
    for(let i=0;i<26;i++) {
      c.save();
      c.translate(112,140);
      const angle = i%2 ? random()*.31-.22 : Math.PI/2+random()*.31-.22;
      c.rotate(angle);
      const length = 350+random()*495;
      const bend = random()*120-60;
      c.beginPath();
      c.moveTo(0,0);
      c.quadraticCurveTo(length/2,bend,length,0);
      c.strokeStyle = i%3 ? '#a2b36d' : '#ffc35c';
      c.lineWidth = 2.6;
      c.stroke();
      for(let j=2;j<=10;j++) {
        c.save();
        const t=j/10;
        c.translate(length*t,2*bend*t*(1-t));
        if(random()<.37) flower(0,0,9+random()*28,2+Math.floor(random()*4));
        else {
          c.rotate(j%2 ? -.75 : .75);
          c.fillStyle=['#347968','#6bab76','#98b295','#145251'][j%4];
          c.beginPath();
          c.moveTo(0,0);
          c.quadraticCurveTo(36,-39,92,0);
          c.quadraticCurveTo(30,29,0,0);
          c.fill();
          c.fillStyle='#fff3bd88';
          c.fillRect(0,-2,81,2);
        }
        c.restore();
      }
      c.restore();
    }
    [[25,510,104,3],[485,38,99,4],[62,303,164,1],[343,85,139,0],
     [102,58,183,side?0:3],[251,254,78,4],[180,406,55,2],[378,201,42,3],
     [568,126,54,2],[646,28,60,1],[71,640,60,0],[170,516,38,5]].forEach(a=>flower(...a));
    c.restore();
  }
  for(let i=0;i<1300;i++) {
    const x=random()*1440,y=random()*960;
    if(Math.abs((x-720)/485)**4+Math.abs((y-480)/202)**4<1) continue;
    dot(x,y,random()**6*5+.6,i%2 ? '#ffe5a4' : '#db9d42');
  }
  for (const offset of [-1,1]) {
    c.fillStyle=paper===1 ? '#996121' : '#ffda85';
    c.fillRect(720+offset*22,309,offset*102,2);
  }
  c.save();
  c.translate(720,310);
  c.rotate(Math.PI/4);
  c.fillRect(-8,-8,16,16);
  c.restore();
  const pixels=c.getImageData(0,0,1440,960);
  for(let i=0;i<pixels.data.length;i+=4) {
    const grain=(random()-.5)*20;
    for(let j=0;j<3;j++) pixels.data[i+j]+=grain;
  }
  c.putImageData(pixels,0,0);
  return canvas;
}
