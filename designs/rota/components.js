(() => {
  const $ = s => document.querySelector(s);
  const all = s => document.querySelectorAll(s);
  const icon = window.boardIcon;
  const voices = ['Kick','Snare','Hat','Bass'];
  const names = ['Break','House','Half-time'];
  const patterns = [
    [112,'1000001010010000','0000100000001000','1010101010111010','1001000010100010'],
    [124,'1000100010001000','0000100000001000','0010001000100011','0010011000100110'],
    [86,'1001000100100000','0000000010000001','1011010110101011','1000001100100100']
  ].map(([tempo,...rows]) => ({tempo, rows:rows.map(row=>[...row].map(Number))}));
  let bank = 0, voice = 0, position = 0;
  let pattern = patterns[bank];
  const gain = [85,65,48,72], muted = [false,false,false,false];
  const steps = Array.from({length:16},(_,i)=>i);
  const number = n => String(n).padStart(2,'0');
  const pads = steps.map(i=>`<button class="key pad" data-pad="${i}">${number(i+1)}</button>`).join('');
  const tracks = voices.map((v,i)=>`<button class="key track" data-track="${i}">${icon(v.toLowerCase())}${v}</button>`).join('');
  const transport = '<button class="key start" aria-label="再生" title="再生">▶</button><button class="key stop" aria-label="停止して先頭へ" title="停止して先頭へ">■</button>';
  const screen = '<div class="lcd"><div><small>BPM</small><b class="tempo"></b></div><div><small>STEP</small><b class="step"></b></div><i></i></div>';
  $('.scene').innerHTML = `<div class="unit">
    <div class="plate"><span>Rota–16</span><em>リズム</em><i></i></div>
    <div class="wheel" role="slider" tabindex="0" aria-label="再生位置" aria-valuemin="1" aria-valuemax="16">
      <div class="record"><strong>R</strong><small>16 STEP<br>MONO</small><i></i></div>
      <div class="hub"></div>
    </div>
    <div class="panel">${screen}<div class="rack">${tracks}${transport}</div></div>
    <div class="rack pads">${pads}</div>
  </div>`;
  // Both views address the same pattern and audio clock.
  $('#controls').innerHTML = `
    <div class="group" id="actions"><h3>打ち込み</h3>
      <div class="desk"><div class="rack selector">${tracks}${transport}</div><div class="rack pads">${pads}</div></div>
      <p>音を選び、鳴らす番号を押します。▶ でループ再生、■ で先頭に戻ります。</p>
    </div>
    <div class="group" id="inputs"><h3>テンポと音量</h3>
      <div class="mixer">
        <label class="clock">Tempo <output></output><input type="range" min="60" max="180" aria-label="テンポ BPM"></label>
        <div class="channels">${voices.map((v,i)=>`<div>
          <label>${v}<input type="range" min="0" max="100" value="${gain[i]}" aria-label="${v} 音量"><output></output></label>
          <button class="key" data-mute="${i}" aria-label="${v} 消音">Mute</button>
        </div>`).join('')}</div>
      </div>
    </div>
    <div class="group" id="navigation"><h3>パターン切り替え</h3>
      <div class="banks">${names.map((n,i)=>`<button data-bank="${i}">${number(i+1)}　${n}<span></span></button>`).join('')}</div>
      <p>テンポと打ち込みはパターンごとに保持します。再読み込みで初期設定に戻ります。</p>
    </div>
    <div class="group" id="feedback"><h3>書き出し</h3>
      <button class="btn save">${icon('download')} WAVを保存</button>
      <p role="status" id="result"></p>
    </div>`;
  $('#records').innerHTML = '<div class="group" id="data"><h3>演奏データ</h3><div class="stats"></div></div>';
  $('#studio').innerHTML = `<div class="summary-bar"><strong></strong>${screen}<div class="rack">${transport}</div></div>
    <div class="score">${voices.map((v,j)=>`<div><span>${v}</span>${steps.map(i=>`<button data-row="${j}" data-pad="${i}" aria-label="${v} ${i+1}"></button>`).join('')}</div>`).join('')}</div>
    <div class="summary-bar"><a href="#inputs">テンポと音量 ↑</a><button class="btn save">WAVを保存</button></div>`;
  const wheel = $('.wheel');
  const rate = 44100;
  // Render one bar of PCM. Wrap release tails across the loop boundary.
  function render() {
    const samples = new Float32Array(Math.round(rate*240/pattern.tempo));
    const notes = [55,55,82.41,65.41,55,55,49,49,55,82.41,65.41,65.41,55,49,41.2,49];
    pattern.rows.forEach((row,j)=>{
      if (muted[j] || !gain[j]) return;
      row.forEach((on,i)=>{
        if (!on) return;
        let seed = i+11, last = 0;
        const offset = Math.round(samples.length*i/16);
        const length = Math.floor(rate*[.38,.22,.09,.29][j]);
        for(let k=0;k<length;k++){
          const t=k/rate, tau=2*Math.PI;
          seed = seed*16807%2147483647;
          const noise = seed/1073741824-1;
          const phase = tau*notes[i]*t;
          let y;
          if(j===0) y=.47*Math.sin(tau*(48*t+2.4*(1-Math.exp(-65*t))))*Math.exp(-13*t);
          if(j===1) y=(.26*noise+.16*Math.sin(tau*185*t))*Math.exp(-22*t);
          if(j===2) y=.14*(noise-last)*Math.exp(-55*t);
          if(j===3) y=(.24*Math.sin(phase)+.1*Math.sin(2*phase)+.05*Math.sin(3*phase))*Math.exp(-8*t);
          last=noise;
          samples[(offset+k)%samples.length]+=y*gain[j]/100*Math.min(1,(length-k)/440,k/24);
        }
      });
    });
    return samples;
  }

  let context, source, origin, frame, pending=false;
  const phase = () => source ? ((context.currentTime-origin)/source.buffer.duration+1)%1 : position;
  function showPosition(){
    const p=phase(), step=Math.floor(p*16);
    $('.record').style.transform='rotate('+p*360+'deg)';
    if(wheel.getAttribute('aria-valuenow')!==String(step+1)){
      wheel.setAttribute('aria-valuenow',step+1);
      all('.step').forEach(el=>el.textContent=number(step+1));
      all('[data-pad]').forEach(el=>el.classList.toggle('cursor',+el.dataset.pad===step));
    }
    if(source) frame=requestAnimationFrame(showPosition);
  }
  function refresh(p=phase(), playing=!!source, reuse=false){
    cancelAnimationFrame(frame);
    position=p;
    if(playing){
      const next=context.createBufferSource();
      if(reuse && source) next.buffer=source.buffer;
      else {
        const pcm=render();
        next.buffer=context.createBuffer(1,pcm.length,rate);
        next.buffer.copyToChannel(pcm,0);
      }
      next.loop=true;
      next.connect(context.destination);
      source?.stop();
      origin=context.currentTime-p*next.buffer.duration;
      next.start(0,p*next.buffer.duration);
      source=next;
    }
    showPosition();
  }
  function stop(p=0){
    pending=false;
    if(source) source.stop();
    source=null;
    refresh(p);
    paint();
  }
  async function play(){
    if(source) return stop(phase());
    if(pending) return;
    pending=true;
    try {
      context ||= new AudioContext();
      await context.resume();
      if(!pending) return;
      refresh(position,true);
      paint();
    } catch {
      source=null;
      alert('音を再生できません。ブラウザーの音声設定をご確認ください。');
    } finally { pending=false }
  }
  function paint(){
    all('.start').forEach(el=>{
      el.textContent=source?'Ⅱ':'▶';
      el.title=source?'一時停止':'再生';
      el.setAttribute('aria-label',el.title);
    });
    document.body.classList.toggle('playing',!!source);
    all('.tempo').forEach(el=>el.textContent=pattern.tempo);
    $('.clock input').value=pattern.tempo;
    $('.clock output').textContent=pattern.tempo+' BPM';
    all('[data-track]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.track===voice));
    all('[data-pad]').forEach(el=>{
      const row=+(el.dataset.row??voice), i=+el.dataset.pad;
      el.setAttribute('aria-pressed',!!pattern.rows[row][i]);
      el.setAttribute('aria-label',voices[row]+' '+number(i+1));
    });
    all('[data-bank]').forEach((el,i)=>{
      el.setAttribute('aria-pressed',bank===i);
      el.querySelector('span').textContent=patterns[i].tempo+' BPM';
    });
    all('[data-mute]').forEach((el,i)=>el.setAttribute('aria-pressed',muted[i]));
    all('.channels output').forEach((el,i)=>el.textContent=gain[i]+'%');
    $('.summary-bar strong').textContent=names[bank];
    $('.stats').innerHTML=voices.map((v,i)=>{
      const count=pattern.rows[i].reduce((a,b)=>a+b);
      return `<div><b>${icon(v.toLowerCase())} ${v}</b><meter min="0" max="16" value="${count}" aria-label="${v} の打数"></meter>${count} / 16<span>${muted[i]?'消音':gain[i]+'%'}</span></div>`;
    }).join('');
    $('#result').textContent=names[bank]+' ・ 1小節（'+(240/pattern.tempo).toFixed(2)+'秒）・ 44.1 kHz / 16 bit / モノラル';
  }
  function save(){
    const pcm=render();
    if(!pcm.some(Boolean)){
      $('#result').textContent='鳴る音がありません。打ち込み、音量、消音を確認してください。';
      $('#result').scrollIntoView({block:'center'});
      return;
    }
    const bytes=new ArrayBuffer(44+pcm.length*2), view=new DataView(bytes);
    function tag(offset,s){ [...s].forEach((c,i)=>view.setUint8(offset+i,c.charCodeAt(0))) }
    tag(0,'RIFF'); tag(8,'WAVEfmt '); tag(36,'data');
    for(const [offset,n] of [[4,bytes.byteLength-8],[16,16],[24,rate],[28,rate*2],[40,pcm.length*2]]) view.setUint32(offset,n,true);
    for(const [offset,n] of [[20,1],[22,1],[32,2],[34,16]]) view.setUint16(offset,n,true);
    pcm.forEach((s,i)=>view.setInt16(44+i*2,Math.round(32767*Math.max(-1,Math.min(1,s))),true));
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
    link.download='Rota-'+names[bank]+'-'+pattern.tempo+'.wav';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    $('#result').textContent=link.download+' のダウンロードを開始しました。';
  }
  document.addEventListener('click',event=>{
    const el=event.target.closest('button');
    if(!el) return;
    const {track,pad,row,bank:index,mute}=el.dataset;
    if(el.matches('.start')) return play();
    if(el.matches('.stop')) return stop();
    if(el.matches('.save')) return save();
    if(track!=null) voice=+track;
    else if(pad!=null) pattern.rows[row??voice][pad]^=1;
    else if(mute!=null) muted[mute]=!muted[mute];
    else if(index!=null){bank=+index; pattern=patterns[bank]}
    else return;
    if(track==null) refresh();
    paint();
  });
  all('.mixer input').forEach((el,i)=>el.oninput=()=>{
    if(i) gain[i-1]=+el.value;
    else pattern.tempo=+el.value;
    refresh();
    paint();
  });
  function seek(e){
    const box=wheel.getBoundingClientRect();
    const x=e.clientX-box.left-box.width/2, y=e.clientY-box.top-box.height/2;
    if(Math.hypot(x,y)>box.width*.1) refresh((Math.atan2(x,-y)/(2*Math.PI)+1)%1,!!source,true);
  }
  wheel.onpointerdown=e=>{wheel.setPointerCapture(e.pointerId);seek(e)};
  wheel.onpointermove=e=>{if(wheel.hasPointerCapture(e.pointerId)) seek(e)};
  wheel.onkeydown=e=>{
    const i=Math.floor(phase()*16);
    const target={Home:0,End:15,ArrowUp:i+1,ArrowRight:i+1,ArrowDown:i-1,ArrowLeft:i-1}[e.key];
    if(target!=null){ e.preventDefault();refresh(Math.min(15,Math.max(0,target))/16) }
  };
  window.addEventListener('pagehide',()=>stop());
  paint();
  showPosition();
})();
