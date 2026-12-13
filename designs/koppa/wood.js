const paints = {
  五色: ['#BD4935','#276254','#E5A332','#35769C','#E5CEAB'],
  青藍: ['#233F5B','#327498','#4F96B0','#95C0C9','#D3E4DD'],
  若葉: ['#25463E','#276254','#56937B','#93AF83','#D7D5A4'],
  白木: ['#926449','#B78961','#C89D73','#E5CEAB','#F1DFC1']
};

// Each profile meets the next one on the same inclined edge.
const profiles = [
  [[-72,0],[-121,-43],[-92,-125],[-44,-149],[56,-133],[113,-95],[99,-33],[50,0],[-56,-59],[38,-52],[49,-113]],
  [[-44,-149],[-89,-193],[-66,-254],[-11,-267],[70,-286],[126,-227],[106,-163],[56,-133],[-24,-205],[73,-193],[43,-247]],
  [[-11,-267],[-84,-302],[-101,-364],[-57,-410],[9,-398],[55,-371],[65,-329],[70,-286],[-40,-327],[22,-312],[1,-373]],
  [[-57,-410],[-88,-444],[-60,-506],[-6,-526],[47,-514],[79,-473],[54,-427],[9,-398],[-32,-454],[21,-440],[34,-496]],
  [[-6,-526],[-33,-567],[-6,-609],[38,-623],[75,-607],[95,-569],[80,-538],[47,-514],[10,-565],[51,-549],[53,-591]]
];
function block(index, color, transform) {
  const p = profiles[index];
  const faces = [[0,1,8,9,7],[1,2,8],[2,3,4,10,8],[8,10,9],[10,4,5],[5,6,9,10],[9,6,7]];
  return '<g transform="'+ transform +'" fill="'+color+'"><polygon points="'+p.slice(0,8).join(' ')+'"/>'+
    faces.map((face,i)=>{
      const points = face.map(k=>p[k]).join(' ');
      const light = [-.09,.17,.32,.04,-.15,-.37,-.48][i];
      return `<polygon points="${points}" fill="${light>0?'white':'black'}" opacity="${Math.abs(light)}"/>
        <polygon points="${points}" fill="url(#grain${(index+i)%3})"/>`;
    }).join('')+'</g>';
}
function illustration(colors, count, loose) {
  const grain = [24,-32,83].map((angle,i)=>`<pattern id="grain${i}" width="240" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})">
    ${Array.from({length:24},(_,j)=>`<path d="M0 ${j*2.7} q60 ${Math.sin(j/5)*9} 120 0 t120 0" fill="none" stroke="${j%3?'#431D0A':'white'}" stroke-width="${.4+j%4*.23}" opacity=".12"/>`).join('')}</pattern>`).join('');
  function shadow(x,y,w) {
    return `<ellipse cx="${x+30}" cy="${y}" rx="${w}" ry="13" fill="#452D17" opacity=".29" filter="url(#blur)"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 720" aria-hidden="true">
    <defs>${grain}<filter id="blur" x="-50%" width="200%" y="-150%" height="400%"><feGaussianBlur stdDeviation="9"/></filter></defs>
    ${count?shadow(368,658,142):''}
    ${colors.slice(0,count).map((color,i)=>block(i,color,'translate(368 658)')).join('')}
    ${loose?shadow(120,603,84)+block(0,colors[3],'translate(120 603) scale(.68)')+
      shadow(597,680,89)+block(1,colors[2],'translate(600 780) scale(.75) rotate(-9 0 -140)'):''}
  </svg>`;
}
