// Deterministic lunar terrain. Coordinates use the 1600 × 900 instrument plate.
function landscape(canvas) {
  const c = canvas.getContext('2d')
  let seed = 407
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  function box(x,y,w,h,color) {
    c.fillStyle = color
    c.fillRect(x,y,w,h)
  }
  function line(x,y,u,v,color,width=1) {
    c.strokeStyle = color
    c.lineWidth = width
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(u,v)
    c.stroke()
  }
  function oval(x,y,w,h,color) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x,y,w,h,0,0,Math.PI*2)
    c.fill()
  }
  const sky = c.createLinearGradient(0,0,0,720)
  ;['#020c22','#08255d','#104fb2','#819aff','#fff1fc'].forEach((color,i)=>sky.addColorStop(i/4,color))
  box(0,0,1600,900,sky)
  for(let i=0;i<1500;i++) {
    const r = random() ** 6 * 1.8 + .35
    box(random()*1600,random()*600,r,r,'#d9fcffa6')
  }
  c.save()
  c.translate(840,464)
  c.rotate(-.145)
  c.shadowColor='#9bcfff'
  c.shadowBlur=48
  oval(0,3700,3700,3700,'#fefaff')
  c.shadowBlur=12
  oval(0,3708,3700,3700,'#7184f5')
  c.restore()

  for(let layer=0;layer<5;layer++) {
    let noise = 0
    for(let x=0;x<1600;x++) {
      noise = noise*.98 + (random()-.5)*5
      const y = Math.floor(551+layer*50+noise+40*Math.sin(x/165+layer)+15*Math.sin(x/52)-x*.034)
      box(x,y,1,900-y,['#6169cb','#394da2','#1b337a','#102658','#06132e'][layer])
      for(let j=0;j<46;j++) {
        const depth=random()**2*180
        box(x,y+depth,random()*depth*.06+1,random()*2,random()>.65?'#acbaff38':'#04133240')
      }
    }
  }
  function station(x,y,s) {
    c.save()
    c.translate(x,y)
    c.scale(s,s)
    const ink='#050d25', glow='#ff40ab', rim='#b7cfff'
    for(let i=0;i<12;i++) {
      const h=random()*60+20, a=random()*230-115
      box(a,-h,42,h,ink)
      box(a,-h,4,h,rim)
      box(a+7,-h+7,17,3,glow)
    }
    for(let level=0;level<10;level++) {
      const w=42-level*3, t=-level*40
      for(const side of [-1,1]) {
        line(w*side,t,(w-3)*side,t-40,ink,6)
        line(w*side,t,(3-w)*side,t-40,ink,3)
        line(w*side-2,t,(w-3)*side-2,t-40,side===1?glow:rim)
      }
      box(-w-6,t-6,2*w+12,6,ink)
      box(-w-6,t-7,2*w+12,1,rim)
    }
    line(0,-400,0,-500,ink,4)
    for(const h of [-500,-398,-280,-66]) {
      c.shadowColor=glow
      c.shadowBlur=14
      box(-4,h,8,7,glow)
      c.shadowBlur=0
    }
    for(let i=0;i<3;i++) line(0,-380+i*30,190+i*48,0,'#05112c99')
    c.translate(-39,-226)
    c.rotate(.68)
    const silver=c.createLinearGradient(-154,0,150,0)
    silver.addColorStop(0,'#eefbff')
    silver.addColorStop(.48,'#5277cb')
    silver.addColorStop(.7,'#122455')
    silver.addColorStop(1,'#ff74dd')
    oval(0,0,155,78,silver)
    for(let x=-145;x<=145;x+=10) line(x,0,0,79,'#091641a8',2)
    oval(0,-12,155,62,ink)
    oval(0,-14,155,60,silver)
    oval(0,-21,133,48,'#11235c80')
    for(const x of [-140,0,140]) line(x,0,0,-142,ink,4)
    box(-9,-160,18,27,ink)
    box(-9,-160,4,27,glow)
    c.restore()
  }
  station(610,654,.37)
  station(1420,637,.48)
  station(1060,735,1.18)
  for(let i=0;i<9000;i++) {
    const x=random()*1600,y=730+random()*170
    box(x,y,random()**5*36+1,random()*3,random()>.93?'#808bf88c':'#030e2760')
  }
  const grain=c.getImageData(0,0,1600,900)
  for(let i=0;i<grain.data.length;i+=4) {
    const n=(random()-.5)*23
    for(let j=0;j<3;j++) grain.data[i+j]+=n
  }
  c.putImageData(grain,0,0)
}
