(() => {
  const marks = [
    ['雲','00bc83','91eaff','<path d="M30 82a24 24 0 0 1-4-48 29 29 0 0 1 56 7 21 21 0 0 1-4 41Z"/><path fill="#fff9" d="M29 68a10 10 0 1 1 0-20h34a10 10 0 1 1 0 20Z"/>'],
    ['動画','664cff','92dfff','<rect x="6" y="17" width="88" height="66" rx="23"/><path fill="white" d="M41 32q0-4 4-2l26 17q4 3 0 6L45 70q-4 2-4-2Z"/>'],
    ['ひらめき','ff9900','ffec39','<g class="bloom"><circle cx="50" cy="40" r="35"/><circle cx="50" cy="40" r="35" fill="url(#glow)"/></g><path class="socket" fill="#ff9d00" d="M34 71h32v8a16 16 0 0 1-32 0Z"/><rect class="spark" fill="white" x="41" y="57" width="18" height="14" rx="7"/>'],
    ['文書','2766fe','42bfff','<g class="paper"><path d="M20 16Q20 6 30 6H57L82 31V84Q82 94 72 94H30Q20 94 20 84Z"/><path fill="#bfdeff" class="fold" d="M57 6v19q0 6 6 6h19Z"/><path d="M20 36h62v48q0 10-10 10H30q-10 0-10-10Z" fill="url(#glow)" opacity=".6"/></g><g fill="white" class="lines"><rect x="36" y="56" width="31" height="6" rx="3"/><rect x="36" y="70" width="21" height="6" rx="3"/></g>'],
    ['音声','f12356','ff94cc','<rect x="34" y="4" width="32" height="57" rx="16"/><path fill="none" stroke="#ff729f" stroke-width="10" stroke-linecap="round" d="M20 46a30 30 0 0 0 60 0M50 77v15"/>'],
    ['しおり','ff332d','ff75c1','<path fill="#ff3b32" d="M12 24a13 13 0 0 1 26 0v65l-13-9-13 9Z"/><path d="M16 33a13 13 0 1 1 17-20l55 46v33Z"/>'],
    ['写真','00ac66','9afc8c','<rect x="7" y="10" width="86" height="80" rx="18"/><circle fill="#fff" cx="66" cy="34" r="11"/><path fill="#006bde" d="M7 72 36 42l47 46H24Q7 88 7 72"/>'],
    ['本','2a6aff','98cfff','<path d="M8 13q25-6 42 10 17-16 42-10v66Q67 76 50 90 33 76 8 79Z"/><path fill="#fff7" d="M50 23q17-16 42-10v66Q67 76 50 90Z"/>'],
    ['時計','5554ff','cbafff','<circle cx="50" cy="50" r="43"/><path d="M50 23v27l19 12" fill="none" stroke="white" stroke-width="9" stroke-linecap="round"/>'],
    ['お気に入り','ef1841','ffad51','<path d="M50 91 12 53C-11 26 24-7 50 21 76-7 111 26 88 53Z"/><path fill="#ffd889" d="M50 21Q75-6 91 20L31 72 19 60Z"/>'],
    ['波形','0873ff','78efff','<rect x="6" y="34" width="16" height="32" rx="8"/><rect x="30" y="6" width="16" height="88" rx="8"/><rect x="54" y="21" width="16" height="58" rx="8"/><rect x="78" y="37" width="16" height="26" rx="8"/>'],
    ['メモ','ff8400','fff054','<path d="M7 25Q7 8 24 8h52q17 0 17 17v36L62 92H24Q7 92 7 75Z"/><path fill="#fff9" d="M62 92V72q0-11 11-11h20Z"/>'],
    ['対話','00a95a','62ffe1','<path d="M5 42q0-32 36-32h18q36 0 36 32v6q0 30-36 30H45L22 94V74Q5 68 5 48Z"/><path fill="none" stroke="white" stroke-width="7" stroke-linecap="round" d="M33 45q17 18 34 0"/>'],
    ['花','ff9020','fff838','<path d="M34 27a16 20 0 1 1 32 0c26-14 44 23 16 30 22 20-11 45-32 22-21 23-54-2-32-22-28-7-10-44 16-30"/><circle fill="white" cx="50" cy="50" r="14"/>'],
    ['場所','0078e8','22f5bd','<path fill-rule="evenodd" d="M50 96C42 81 14 61 14 39a36 36 0 0 1 72 0C86 61 58 81 50 96M50 24a15 15 0 1 0 .1 0Z"/>']
  ];
  function svg(i,id){
    const [name,base,light,paths]=marks[i];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="${name}">
      <defs>
        <linearGradient id="${id}" x1=".3" y1="1" x2=".7" y2="0">
          <stop stop-color="#${base}"/><stop offset="1" stop-color="#${light}"/>
        </linearGradient>
        <radialGradient id="${id}-glow" cx=".5" cy="1" r=".84">
          <stop stop-color="white"/><stop offset=".36" stop-color="#ffc1ed"/>
          <stop offset="1" stop-color="#fff0"/>
        </radialGradient>
      </defs>
      <g fill="url(#${id})">${paths.replace('#glow','#'+id+'-glow')}</g>
    </svg>`;
  }
  $('#page').innerHTML=svg(3,'blue-page');
  $('#idea').innerHTML=svg(2,'gold-light');
  $('#ribbon').innerHTML=svg(5,'rose-ribbon');
  let selected=0;
  function select(i){
    selected=i;
    $('#detail .focus').innerHTML=svg(i,'detail-color');
    $('#selectedMark').textContent=marks[i][0];
    all('#collection button').forEach((button,n)=>button.setAttribute('aria-pressed',i===n));
  }
  marks.forEach(([name],i)=>{
    const button=document.createElement('button');
    button.setAttribute('aria-label',name);
    button.innerHTML=svg(i,'mark-'+i);
    button.onclick=()=>{
      $('#detail').classList.remove('zoom');
      $('#scaleMark').setAttribute('aria-pressed',false);
      select(i);
    };
    $('#collection').append(button);
  });
  select(0);
  $('#scaleMark').onclick=()=>$('#scaleMark').setAttribute('aria-pressed',$('#detail').classList.toggle('zoom'));
  $('#copyMark').onclick=()=>copy(svg(selected,'editorial-'+selected));

  // One clock drives all layers, including when the timeline is scrubbed backwards.
  const track=$('#scrub');
  const transport=$('#transport');
  const duration=3200;
  const layers=[];
  function layer(selector,origin,frames){
    const el=$(selector);
    el.style.transformOrigin=origin;
    const animation=el.animate(frames.map(([at,opacity,scale,blur])=>({
      offset:at/duration,opacity,transform:'scale('+scale+')',filter:'blur('+blur+'px)'
    })),{duration,fill:'both'});
    animation.pause();
    layers.push(animation);
  }
  layer('#detail .focus','50% 50%',[[0,1,1,0],[1500,1,1.08,5],[2800,1,1,0],[3200,1,1,0]]);
  layer('#page .paper','50% 92%',[[0,1,1,0],[180,0,.8,5],[440,0,.65,8],[650,.9,.96,4],[980,1,1,0],[3200,1,1,0]]);
  layer('#page .lines','42% 75%',[[0,1,1,0],[120,0,1,0],[460,0,.3,4],[650,1,1,0],[3200,1,1,0]]);
  layer('#page .fold','58% 30%',[[0,1,1,0],[180,0,0,3],[660,0,0,3],[970,1,1,0],[3200,1,1,0]]);
  layer('#idea .socket','50% 75%',[[0,1,1,0],[1100,1,1,0],[1320,0,.75,0],[1460,0,.75,0],[1590,1,1,0],[3200,1,1,0]]);
  layer('#idea .spark','50% 65%',[[0,1,1,0],[1100,1,1,0],[1270,0,0,0],[1490,0,0,6],[1660,1,1.4,3],[2070,1,1,0],[3200,1,1,0]]);
  layer('#idea .bloom','50% 69%',[[0,1,1,0],[1100,1,1,0],[1280,0,1,3],[1550,0,.06,6],[1810,.94,.87,8],[2080,1,1.035,4],[2390,1,1,0],[3200,1,1,0]]);
  let position=0,frame,start;
  function seek(ms){
    position=ms;
    layers.forEach(animation=>animation.currentTime=ms);
    track.value=Math.round(ms/10);
    $('#stamp').textContent=(ms/1000).toFixed(2)+' / 3.20 s';
    track.setAttribute('aria-valuetext',(ms/1000).toFixed(2)+' 秒');
  }
  function tick(now){
    seek(Math.max(0,now-start)%duration);
    frame=requestAnimationFrame(tick);
  }
  let running=!reduced.matches,visible=false;
  function sync(){
    cancelAnimationFrame(frame);
    transport.textContent=running?'停止':'再生';
    if(running && visible){
      start=performance.now()-position;
      frame=requestAnimationFrame(tick);
    }
  }
  transport.onclick=()=>{running=!running;sync()};
  track.oninput=()=>{running=false;sync();seek(Number(track.value)*10)};
  reduced.addEventListener('change',()=>{if(reduced.matches){running=false;sync();seek(0)}});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe($('.marks'));
  seek(0);
  sync();
})();
