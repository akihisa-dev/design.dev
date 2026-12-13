const icons = {
  計測:'M9 2h6M12 2v3M18 7l2-2M12 9v5l3 1M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
  心拍:'M2 12h5l3-9 4 18 3-9h5',
  距離:'M5 16C-4 3 28 20 18 7M8 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  目標:'M5 22V3q4-2 8 0t7 0v10q-3 2-7 0t-8 0',
  ペース:'M3 18a10 10 0 1 1 18 0M12 14l5-6',
  ピッチ:'M2 9v6m5-10v14m5-17v20m5-17v14m5-10v6',
  標高:'M1 20 10 4l5 9 3-5 5 12ZM7 10l3 2 3-2',
  ラップ:'M3 8h16l-4-4M21 16H5l4 4',
  再開:'M6 3v18l14-9Z',一時停止:'M8 4v16M16 4v16',リセット:'M4 10a9 9 0 1 1 1 7M4 4v6h6'
};
const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[key]}"/></svg>`;
document.querySelector('#icons .row').innerHTML = Object.keys(icons).map(k=>`<div>${icon(k)}${k}</div>`).join('');
const walls = [...document.querySelectorAll('.wall')];
const dialog = document.querySelector('dialog');
const form = document.querySelector('#components form');
const input = form.querySelector('input');
const statusLine = document.querySelector('[role=status]');
const hot = '#ff601d', track = '#303030';
const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const chart = (h,body,edge=false)=>`<svg aria-hidden="true" class="chart ${edge?'bleed':''}" viewBox="0 0 200 ${h}" stroke="none" style="stroke:none">${body}</svg>`;
const dot = (x,y,r,color)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const metric = (n,unit='')=>`<strong>${n}<small>${unit}</small></strong>`;
const tile = (key,html)=>`<div class="tile"><div class="title">${icon(key)}${key}</div>${html}</div>`;
const clock = t=>[Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':');
let seconds = 768, target = 5, started = null;
for(const wall of walls){
  wall.innerHTML = tile('計測',`<strong></strong><span class="note"></span><div class="actions">
    <button class="primary"></button><button aria-label="リセット" title="リセット">${icon('リセット')}</button></div>`) + '<div style="display:contents"></div>';
  wall.querySelector('.primary').onclick = ()=>{
    if(started===null) started = performance.now()-seconds*1000;
    else { tick(); started = null; }
    render();
  };
  wall.querySelector('[aria-label="リセット"]').onclick = ()=>dialog.showModal();
}
dialog.onclose = ()=>{
  if(dialog.returnValue==='reset'){seconds=0;render();}
  dialog.returnValue='';
};
function setGoal(k){
  target = k;
  input.value=k;
  statusLine.textContent = '目標を '+k+' km に設定しました。';
  render();
}
form.onsubmit = e=>{e.preventDefault();setGoal(input.valueAsNumber)};
for(const b of form.querySelectorAll('[type=button]')) b.onclick=()=>setGoal(parseInt(b.textContent));
function render(){
  const active = started!==null;
  const km = seconds/320, progress = Math.min(1,km/target);
  const wave = Math.sin(seconds*.4);
  const bpm = Math.round(158+wave*6);
  const pace = 320+Math.round(6*Math.cos(seconds*.5));
  const pulse = repeat(23,i=>{
    const h=14+Math.abs(Math.sin(i*.39+seconds*.3))*48+Math.sin(i*4)*10;
    return `<rect x="${i*8.8}" y="${78-h}" width="5" height="${h}" rx="2.5" fill="${i<17?hot:track}"/>`;
  });
  const route = 'M26 83Q5 66 32 48L78 14Q90 5 103 17L119 32Q125 39 133 34L151 24Q163 17 174 31Q193 50 169 66L107 103Q94 110 80 99L65 87Q60 81 52 85Q37 92 26 83Z';
  const path = document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',route);
  const pt = path.getPointAtLength(path.getTotalLength()*progress);
  const circuit = `<path d="${route}" stroke="${track}" stroke-width="7"/><path d="${route}" pathLength="1" stroke-dasharray="${progress} 1" stroke="${hot}" stroke-width="7"/>`+dot(26,83,5,'white')+dot(pt.x,pt.y,12,'#ff601d55')+dot(pt.x,pt.y,6,'white');
  const bars = repeat(5,i=>`<rect x="${i*41}" y="${[65,44,19,5,33][i]}" width="36" height="120" rx="8" fill="${i===3?hot:track}"/><text x="${i*41+18}" y="${[65,44,19,5,33][i]+20}" text-anchor="middle" fill="${i===3?'black':'white'}" font-size="14" font-weight="bold">${i+1}</text>`);
  const dial = repeat(3,j=>repeat(36,i=>{
    const a=i*Math.PI/18,r=49+j*14;
    return dot(100+Math.sin(a)*r,81-Math.cos(a)*r,4-j*.55,(i+seconds)%36<27?[hot,'white','#813817'][j]:track);
  }));
  const hills = repeat(40,i=>{
    const y=67-26*Math.sin(i*.2-2)-12*Math.sin(i*.5)-i*.7;
    return `<path d="M${i*5} ${y}V110" stroke="${i<Math.round(40*progress)?hot:track}" stroke-width="3"/>`;
  });
  const completed = Math.floor(km);
  const widgets =
    tile('心拍',metric(seconds?bpm:'—','bpm')+'<span class="note">ゾーン <em>'+(seconds?'4':'—')+'</em></span>'+chart(83,seconds?pulse:''))+
    tile('距離',metric(km.toFixed(2),'km')+chart(115,circuit))+
    tile('目標',metric(target,'km')+`<span class="note">${progress===1?'達成':'残り '+(target-km).toFixed(2)+' km'}</span>`+chart(72,repeat(28,i=>dot(i%7*29+12,9+18*Math.floor(i/7),7,i<Math.round(progress*28)?hot:track))))+
    tile('ペース',metric(seconds?clock(pace):'—','/km')+chart(101,seconds?bars:'',true))+
    tile('ピッチ',chart(164,dial+`<text x="100" y="92" text-anchor="middle" font-size="35" font-weight="bold" fill="white">${seconds?Math.round(174+4*wave):'—'}</text>`)+`<span class="note" style="text-align:center"><span class="sr">${seconds?Math.round(174+4*wave)+' ':''}</span>歩/分</span>`)+
    tile('標高',metric(Math.round(84+8*Math.sin(km)),'m')+chart(108,hills,true))+
    tile('ラップ',metric(String(completed+1).padStart(2,'0'))+`<span class="note">区間 ${clock(seconds%320)}</span>`+chart(52,repeat(20,i=>`<rect x="${10*i}" y="5" width="7" height="40" rx="3.5" fill="${i<Math.floor(seconds%320/16)?hot:track}"/>`)));
  for(const wall of walls){
    const timer=wall.firstElementChild;
    timer.querySelector('strong').textContent=clock(seconds);
    timer.querySelector('.note').textContent=active?'計測中':seconds?'一時停止中':'準備完了';
    const action=active?'一時停止':seconds?'再開':'開始';
    const button=timer.querySelector('.primary');
    if(button.textContent!==action) button.innerHTML=icon(active?action:'再開')+action;
    timer.querySelector('[aria-label]').disabled=active;
    wall.lastElementChild.innerHTML=widgets;
  }
  for(const el of form.elements){
    el.disabled=active;
    if(el.type==='button') el.setAttribute('aria-pressed',parseInt(el.textContent)===target);
  }
}
function tick(){
  if(started===null)return;
  const elapsed=Math.floor((performance.now()-started)/1000);
  if(seconds!==elapsed){seconds=elapsed;render();}
}
setInterval(tick,250);
render();
window.addEventListener('message',e=>{
  if(e.source===parent && e.data?.boardTheme) document.documentElement.classList.toggle('dark',e.data.boardTheme==='dark');
});
