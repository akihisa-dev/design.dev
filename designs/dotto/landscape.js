// Paint the landscape once, then screen the three ink channels independently.
function landscape(scene) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1500;
  const ctx = canvas.getContext('2d');
  let seed = 731;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const gradient = (y, height, colors) => {
    const g = ctx.createLinearGradient(0, y, 0, y + height);
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
    return g;
  };
  function stroke(color, width, ...points) {
    ctx.beginPath();
    for (const point of points) ctx.lineTo(...point);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  ctx.fillStyle = gradient(0,520,['#9adcdc','#fff6da','#fff4d7']);
  ctx.fillRect(0,0,1200,1500);
  const { sin, cos } = Math;
  function ridge(profile, height, colors, roughness) {
    let drift = 0;
    for (let x=0; x<1200; x++) {
      drift = drift*.93 + random()-.5;
      const y = profile(x) + drift*roughness;
      ctx.fillStyle = gradient(y,height,colors);
      ctx.fillRect(x,y,1,1500-y);
    }
  }
  const cabin = scene === 'hut';
  const trail = scene === 'trail';
  for (let i=0; i<7; i++) {
    const base = (cabin ? 300 : 460) + i*83;
    const wave = cabin ? 58 : 22;
    ridge(x => base + wave*(sin(x/185+i*4)+.34*sin(x/72+i))
      + (trail ? (x-600)*.39 : 0), 280,
      [cabin ? ['#c6dfc4','#93d7c1','#51baae','#1e998f','#147a70','#09585a','#053c45'][i]
        : trail ? '#61b4c7' : '#83cdc0','#f8f1b9'],cabin ? 4 : 1.5);
  }
  const meadow = ['#eff335','#91bd0c','#1c6c29','#063529','#032b22'];
  if (cabin) {
    for (let i=0; i<5; i++) {
      ridge(x => 670+i*120+112*cos(x/240+i*1.9)+20*sin(x/93+i),308,meadow,1);
    }
    ridge(x => 918+(x-604)**2/1120,340,meadow,1);
    ctx.fillStyle='#fff0c3';
    ctx.fillRect(559,876,86,37);
    ctx.fillStyle='#352723';
    ctx.fillRect(611,889,16,26);
    stroke('#47271a',9,[542,880],[571,852],[663,880],[542,880]);
    stroke('#be4120',14,[573,862],[626,866],[646,874],[562,874]);
    stroke('#251c18',6,[552,880],[578,854],[604,882],[655,882]);
    ridge(x => 1320+93*sin(x/232),260,meadow,1);
  } else if (trail) {
    ridge(x => 1150-.43*x+23*sin(x/120),430,['#ffd440','#ee8a09','#775028','#062e2c'],4);
    for(let i=0;i<24000;i++) {
      const x=random()*1200, y=1150-.43*x+23*sin(x/120)+random()*650;
      stroke(random()>.5?'#ffce3938':'#041f3526',random()*5,[x,y],[x+random()*23,y-random()*50]);
    }
    ctx.lineCap='round';
    stroke('#1c2423',20,[609,894],[621,838],[625,794],[643,849],[640,891]);
    stroke('#242526',17,[582,816],[590,751],[644,746],[669,805]);
    stroke('#16201c',64,[618,743],[622,802]);
    stroke('#262118',34,[617,703],[617,712]);
    stroke('#b45a19',7,[590,747],[585,791],[600,797]);
    stroke('#402919',5,[667,801],[683,881]);
  } else {
    const slope = x => 1186-.18*x+16*cos(x/240);
    ridge(slope,420,['#ffdb25','#649512','#09381b','#20480f','#f8b516','#ffea39','#386d17'],2);
    function tree(x, scale) {
      const y = slope(x);
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(scale*.62,scale);
      function branch(a,b,angle,length,depth) {
        const u=a+length*sin(angle), v=b-length*cos(angle);
        stroke('#171d18',length*.147,[a,b],[u,v]);
        if (depth) {
          for (const turn of [-.54,.07,.52])
            branch(u,v,angle*.73+turn+random()*.46-.23,length*(.59+random()*.21),depth-1);
        }
        if (depth < 3) {
          for(let j=0;j<32;j++) {
            const dx=u+random()*85-42, dy=v+random()*90-45;
            const light=random()+dx/480-dy/900;
            ctx.fillStyle=light>1.59?'#ffbf09':light>1.4?'#ce4008':light>1.21?'#769613':light>.92?'#195122':'#091f18';
            ctx.fillRect(dx,dy,3+random()*9,3+random()*10);
          }
        }
      }
      branch(0,0,.02,158,6);
      ctx.restore();
    }
    tree(416,.96);
    tree(778,1.08);
  }
  return ctx.getImageData(0,0,1200,1500);
}

function printDots(source, target, pitch, density) {
  const {width,height,data} = source;
  const ctx = target.getContext('2d');
  const image = ctx.createImageData(width,height);
  const waves = [15,75,45].map(angle => {
    const k = 2*Math.PI/pitch;
    const a = k*Math.cos(angle*Math.PI/180), b = k*Math.sin(angle*Math.PI/180);
    return (x,y) => Math.cos(x*a+y*b)+Math.cos(x*b-y*a);
  });
  const paper = [255,247,220];
  let seed = 57;
  for(let y=0,i=0;y<height;y++) {
    for(let x=0;x<width;x++,i+=4) {
      seed = Math.imul(1664525,seed)+1013904223 | 0;
      const grain = seed/2147483648;
      for(let c=0;c<3;c++) {
        const ink = Math.max(0,1-data[i+c]/paper[c])*density/100;
        const dot = (waves[c](x,y)+grain*.26-2.34+ink*4.55)*1.8+.38;
        image.data[i+c] = paper[c]*(1-.22*ink-.76*Math.min(1,Math.max(0,dot)))+grain*14;
      }
      image.data[i+3]=255;
    }
  }
  ctx.putImageData(image,0,0);
}
