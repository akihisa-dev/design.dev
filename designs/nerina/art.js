// Each plate has its own paint servers, so plates can be viewed side by side.
function plate(number, id) {
  const [rim, mid, root, silk] = [
    ['#fff6dd','#ff9e80','#821c23','#a5e5f1'],
    ['#fffcec','#93cbda','#123355','#ff7043'],
    ['#ffeac3','#f34329','#58051b','#ffc57d']
  ][number];
  let seed = number + 27;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const repeat = (n, f) => Array.from({length:n}, (_,i) => f(i)).join('');
  const fill = name => 'url(#'+id+name+')';
  const gradient = (name, colors) => `<linearGradient id="${id+name}" x2="0" y2="1">
    ${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}
  </linearGradient>`;
  const flower = (x,y,size,angle) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size} ${size*.78})">
    ${repeat(13,i=>`<use href="#${id}petal" transform="rotate(${i*137}) scale(${1-random()*.22} ${1.14-i*.039})"/>`)}
    <circle r="14" fill="#251423"/>
    ${repeat(55,i=>`<circle cy="${-random()*22}" transform="rotate(${137*i})" r="${random()*1.9}" fill="${i%3?'#ffcb82':'#fff7ed'}"/>`)}
  </g>`;
  const fin = (x,y,angle,size) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
    <path fill="${fill('silk')}" d="M0 0 Q25 -68 80 -74 T159 -119 Q162 -89 140 -70 L148 -71 Q115 -24 66 -27 T0 0"/>
    ${repeat(20,i=>`<path d="M0 0 C50 ${-33-i*2} 100 ${-2-i*4} ${116+2*i} ${-44-i*3.6}" stroke="#fff" stroke-width=".6" fill="none" opacity=".47"/>`)}
  </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 720" aria-hidden="true">
    <defs>
      ${gradient('tint',[rim,mid,root,'#220d1b'])}
      ${gradient('silk',['#fffdf2',silk,'#213545'])}
      ${gradient('leaf',['#b2ad73','#35605a','#0f2020'])}
      <linearGradient id="${id}glass">
        ${['#add7ce','#0d181f','#44707a','#071216','#17252c','#faf2da','#0c191c'].map((c,i)=>`<stop offset="${[0,.04,.12,.34,.9,.96,1][i]}" stop-color="${c}"/>`).join('')}
      </linearGradient>
      <g id="${id}petal">
        <path fill="${fill('tint')}" stroke="${rim}" stroke-width=".45" d="M0 0 C-8 -21 -59 -57 -25 -80 Q-19 -90 -8 -87 L-4 -84 Q13 -97 22 -85 C59 -86 33 -29 0 0"/>
        ${repeat(18,i=>`<path d="M0 0 Q${(i-9)*6} -61 ${(i-9)*3} ${-76-random()*11}" fill="none" stroke="${i%3?rim:root}" opacity=".32" stroke-width=".8"/>`)}
      </g>
    </defs>
    ${repeat(165,()=>`<circle cx="${40+random()*440}" cy="${random()*665}" r="${random()**4*3+.3}" fill="none" stroke="${rim}" opacity="${random()*.72}" stroke-width=".8"/>`)}
    ${repeat(36,i=>`<ellipse cx="${260+random()*230-115}" cy="${643+random()*42}" rx="${random()*109}" ry="${random()*2}" fill="${i%4?silk:rim}" opacity="${random()*.38}"/>`)}
    <ellipse cx="253" cy="657" rx="65" ry="10" fill="#05090c"/>
    <g transform="translate(260 0) scale(${number===1?-1:1} 1) translate(-260 0)">
    <path d="M238 648 Q316 300 204 122 M280 645 Q207 315 345 238 M245 654 Q284 535 134 404 M274 646 Q212 469 337 469" fill="none" stroke="#81835b" stroke-width="4"/>
    ${repeat(12,i=>`<path transform="translate(${248+random()*32} ${225+random()*290}) rotate(${(i%2?1:-1)*(34+random()*57)}) scale(${.5+random()*.8})" d="M0 0 Q-40 -36 4 -102 Q34 -31 0 0" fill="${fill('leaf')}"/>`)}
    ${flower(201,129,.94,-19)}
    ${flower(348,220,1.1,29)}
    ${flower(142,414,.88,-26)}
    ${flower(338,457,.61,24)}
    <g transform="translate(145 323) rotate(9)">
      ${fin(98,0,-22,.96)}${fin(93,-5,18,1.07)}${fin(94,0,51,1.04)}${fin(94,0,78,.74)}
      ${fin(28,-12,-7,.51)}${fin(22,6,93,.55)}
      <path d="M-9 4 Q23 -50 80 -18 L112 -6 L109 6 Q33 42 -9 4" fill="${fill('silk')}"/>
      <circle cx="13" cy="-3" r="6" fill="#09131a" stroke="#ffe3a5" stroke-width="2"/>
      <circle cx="11" cy="-5" r="1.8" fill="white"/>
      ${fin(32,1,70,.38)}
    </g>
    <path d="M211 508 H309 V654 Q260 668 211 654Z" fill="${fill('glass')}" fill-opacity=".58" stroke="#a0bfbd"/>
    ${[508,535,648,654].map(y=>`<ellipse cx="260" cy="${y}" rx="49" ry="6" fill="none" stroke="${rim}" opacity=".76"/>`).join('')}
    </g>
  </svg>`;
}
