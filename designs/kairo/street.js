// Perspective drawing in a 1440 × 960 print area.
const ctx = document.querySelector('canvas').getContext('2d');
ctx.scale(2, 2);
const ink = '#141714', paper = '#f5efd3', red = '#ff5019', blue = '#255f84', gold = '#ffad40';
let seed = 142;
function random(n) {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647 * n;
}
function line(x,y,u,v,w=1,c=ink) {
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.lineTo(u,v);
  ctx.lineWidth=w;
  ctx.strokeStyle=c;
  ctx.stroke();
}
function box(x,y,w,h,c,b=0) {
  ctx.fillStyle=c;
  ctx.fillRect(x,y,w,h);
  if (b) {
    ctx.lineWidth=b;
    ctx.strokeStyle=ink;
    ctx.strokeRect(x,y,w,h);
  }
}
function dot(x,y,r,c) {
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fillStyle=c;
  ctx.fill();
}
function cable(x,y,u,v,d) {
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.quadraticCurveTo((x+u)/2,(y+v)/2+d,u,v);
  ctx.lineWidth=.6+random(1.3);
  ctx.strokeStyle=ink;
  ctx.stroke();
}
function unit(x,y,w) {
  const dark=random(1)<.4, base=dark?ink:paper, key=dark?paper:ink;
  box(x,y,w,w,base,1.9);
  for(let i=0;i<4;i++) dot(x+w*(i%2?.94:.06),y+w*(i<2?.06:.94),1.2,key);
  if(random(1)<.52) {
    const color=random(1)<.22?red:key;
    for(let i=9;i>0;i--) dot(x+w/2,y+w/2,w*i*.045,i%2?color:base);
    dot(x+w/2,y+w/2,w*.18,color);
    dot(x+w/2,y+w/2,w*.07,base);
  } else {
    for(let j=0;j<4;j++) {
      for(let i=0;i<5;i++) {
        const a=x+w*(.14+i*.18), b=y+w*(.16+j*.17);
        dot(a,b,w*.055,key);
        dot(a,b,w*.03,random(1)<.23?red:base);
      }
    }
    box(x+w*.12,y+w*.8,w*.76,w*.11,key);
    for(let i=0;i<14;i++) box(x+w*(.15+i*.05),y+w*.8,1,w*random(.1),base);
  }
}
box(0,0,1440,960,paper);
for(let i=1;i<26;i++) {
  const k=(i/25)**3;
  box(720-22*k,650+294*k,44*k,21*k,gold);
}
for(const side of [-1,1]) {
  ctx.save();
  ctx.translate(720,650);
  ctx.scale(side,1);
  for(let n=0;n<29;n++) {
    const k=.046*Math.pow(1.12,n);
    ctx.save();
    ctx.scale(k,k);
    const x=570+random(135), top=-330-random(390);
    for(let j=0;j<3;j++) cable(x+j*5,top+140+j*44,x*.68,top*.52+j*30,100+random(130));
    if(n%4===0) cable(x,Math.min(-190,top+410),-640,Math.min(-140,top+475),110+random(100));
    for(let y=top;y<100;y+=24) {
      line(x,y,x+21,y+24,2);
      line(x+21,y,x,y+24,2);
      line(x-3,y,x+24,y,3);
    }
    for(const a of [x,x+21]) line(a,top,a,130,4);
    line(x+10,top,x+10,top-59,4);
    dot(x+10,top-60,10,red);
    for(let j=0;j<3;j++) {
      const y=top+70*j;
      line(x-60,y,x+62,y,5);
      for(let i=-2;i<=2;i++) {
        line(x+i*25,y,x+i*25,y-18,3);
        dot(x+i*25,y-13,5,ink);
      }
    }
    for(let j=0;j<5;j++) {
      const w=47+random(60), a=466+j*80+random(42);
      let y=142+j*20;
      for(let i=0;i<2+j+random(2);i++) {
        y-=w;
        unit(a,y,w);
      }
      if(j===0 && n%3===1) {
        line(a,y,a,y-124,4);
        box(a-53,y-124,133,87,blue,2);
        for(const [u,v] of [[0,-26],[-14,-12],[14,-12]]) line(a+12,y-80,a+12+u,y-80+v,5,paper);
        line(a+12,y-106,a-2,y-92,5,paper);
        line(a+12,y-106,a+26,y-92,5,paper);
        line(a+12,y-80,a+12,y-54,5,paper);
        line(a-21,y-80,a+45,y-80,5,paper);
      }
    }
    ctx.restore();
  }
  for(let i=0;i<5;i++) {
    const x=116+i*110;
    ctx.fillStyle=ink;
    ctx.beginPath();
    ctx.moveTo(x,275);
    ctx.lineTo(x+68,275);
    ctx.lineTo((x+68)*.8,220);
    ctx.lineTo(x*.8,220);
    ctx.fill();
  }
  ctx.restore();
}
// Fine ink and paper grain.
const print=ctx.getImageData(0,0,2880,1920);
for(let i=0;i<print.data.length;i+=4) {
  const grain=random(18)-9;
  for(let j=0;j<3;j++) print.data[i+j]+=grain;
}
ctx.putImageData(print,0,0);
