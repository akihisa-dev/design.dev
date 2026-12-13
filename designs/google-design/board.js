const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const embedded = parent !== window;
$('#mode').hidden = embedded;
function theme(dark){
  document.documentElement.classList.toggle('dark',dark);
  $('#mode').setAttribute('aria-pressed',dark);
}
$('#mode').onclick=()=>theme(!document.documentElement.classList.contains('dark'));
if(embedded){
  window.addEventListener('message',e=>{
    if(e.source===parent && ['dark','light'].includes(e.data?.boardTheme)) theme(e.data.boardTheme==='dark');
  });
  parent.postMessage({boardReady:true},location.protocol==='file:'?'*':location.origin);
}
function headerColor(){
  $('header').classList.toggle('night',$('#overview').getBoundingClientRect().bottom>45);
}
headerColor();
addEventListener('scroll',headerColor,{passive:true});
const toc=all('.spec').map(s=>'<a href="#'+s.id+'">'+s.querySelector('h2').textContent+'</a>').join('');
$('nav').innerHTML=toc;
const dialog=$('dialog');
const body=$('#body');
let timer;
function tell(text){
  clearTimeout(timer);
  const toast=$('#toast');
  (dialog.open?dialog:document.body).append(toast);
  toast.textContent=text;
  timer=setTimeout(()=>toast.textContent='',2400);
}
async function copy(text){
  try{
    await navigator.clipboard.writeText(text);
    tell('コピーしました');
  }catch{
    window.prompt('選択してコピーしてください',text);
  }
}
const icons={
  search:['検索','M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0'],
  saved:['保存','M6 21V5q0-2 2-2h8q2 0 2 2v16l-6-4z'],
  menu:['目次','M3 9h18M3 15h18'],
  close:['閉じる','M5 5l14 14M5 19L19 5'],
  check:['選択','M4 12l5 5L20 6'],
  pause:['停止','M9 5v14M15 5v14'],
  play:['再生','M7 4l12 8-12 8z'],
  book:['記事','M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14']
};
function icon(key,fill=false){
  return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[key][1]+'"/></svg>';
}
for(const key in icons){
  const button=document.createElement('button');
  button.innerHTML=icon(key)+icons[key][0]+' · SVG コピー';
  button.onclick=()=>copy(icon(key));
  $('#symbols').append(button);
  all('[data-open="'+key+'"]').forEach(b=>b.innerHTML=icon(key));
}
$('#close').innerHTML=icon('close');
$('#close').onclick=()=>dialog.close();
const palette={Blue:'#4285F4',Red:'#EA4335',Yellow:'#FBBC04',Green:'#34A853',Cyan:'#53DBFF',Rose:'#FF8CB9',Peach:'#FFD3AE',Mint:'#64FAD2',Ink:'#10100E',Paper:'#FCFCF5',Lime:'#E1FA43',Black:'#000000'};
const values=Object.values(palette);
function bands(shift){
  $('#bands').innerHTML=values.slice(0,4).map((v,i)=>'<div style="background:linear-gradient('+v+','+(shift?values[i+4]:'#fff')+')"></div>').join('');
  all('#mix button').forEach((b,i)=>b.setAttribute('aria-pressed',i===shift));
}
all('#mix button').forEach((b,i)=>b.onclick=()=>bands(i));
bands(1);
for(const [name,hex] of Object.entries(palette)){
  const linear=hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  const l=linear[0]*.2126+linear[1]*.7152+linear[2]*.0722;
  const ratio=(l+.05)/.05;
  const button=document.createElement('button');
  button.style.cssText='--swatch:'+hex+';--ink:'+(ratio>4.58?'black':'white')+';background:var(--swatch);color:var(--ink)';
  button.innerHTML=name+'<strong>'+hex+'</strong><small>'+Math.max(ratio,21/ratio).toFixed(2)+' : 1　コピー</small>';
  button.onclick=()=>copy(hex);
  $('#colors').append(button);
}
$('#variables').onclick=()=>copy(':root {\n'+Object.entries(palette).map(([k,v])=>'  --'+k.toLowerCase()+': '+v+';').join('\n')+'\n}');
const axes=[['wght','太さ',1,1000,720],['wdth','幅',25,151,100],['opsz','光学サイズ',1,144,72],['ROND','丸み',0,100,15],['slnt','傾き',-10,0,0]];
$('#axes').innerHTML=axes.map(([key,label,min,max,val])=>'<label>'+label+' · '+key+'<output></output><input type="range" min="'+min+'" max="'+max+'" value="'+val+'"></label>').join('');
const proof=$('#proof span');
function type(){
  const setting=all('#axes input').map((input,i)=>{
    input.previousElementSibling.value=input.value;
    return '"'+axes[i][0]+'" '+input.value;
  }).join(', ');
  proof.textContent=$('#sample').value.trim()||'Aa';
  proof.style.fontVariationSettings=$('#reading').style.fontVariationSettings=setting;
  proof.style.fontSize='54cqw';
  const size=54*Math.min(1,$('#proof').clientWidth*.9/proof.offsetWidth);
  proof.style.fontSize=size+'cqw';
  $('#fontCopy').onclick=()=>copy('font-family: "Google Sans Flex", sans-serif;\nfont-variation-settings: '+setting+';');
}
$('#type').oninput=type;
$('#reset').onclick=()=>{
  all('#type input').forEach(input=>input.value=input.defaultValue);
  type();
};
document.fonts.ready.then(type);
new ResizeObserver(type).observe($('#proof'));

const stories=[
  ['Google in the AI era','Spotlight','Branding','google-ai-era-visual-identity',
    '四色の光は、AI が応答する瞬間をどう伝えるか。',
    '画面のない会話でも、相手が息を吸えば次の言葉を待てます。音声アシスタントの場合、黙っている相手がまだ聞いているのか、答えを作っているのかは分かりません。',
    'Google のチームは話し声に合わせて光を集め、処理中は小さく動かし、回答が届いたら光を引くリズムを設計しました。この表紙では、その変化を帯、輪、波形の三つに描き分けています。',
    '<img src="light.png" alt="">','<a href="#overview">表紙で三つの状態を試す</a>　<a href="#palette">光の混ざり方を比べる</a>'],
  ['Making Google Sans Flex','Spotlight','Typography','google-sans-flex-font',
    'ロゴに似合う文字を、そのまま小さくしたらどうなる？',
    'ロゴのそばでは美しく見えた幾何学的な文字も、検索結果の小さな本文では読みづらい。Google は見出し用の書体から、小さな表示に合わせた Google Sans Text を開発しました。',
    '可変書体では、表示の大きさに応じた字形の調整を光学サイズと呼びます。試し書きでこの値だけを動かすと、文字の高さを変えずに、文字の間隔や線の太さを観察できます。',
    '<b style="color:#16160e">Aa</b>','<a href="#type">同じ字形を大小で比べる</a>'],
  ['Emoji at 18 pixels','Spotlight','UX','noto-3d-emoji-design',
    '立体にした絵文字を、チャットの大きさに戻してみる。',
    '毛並みや小道具は、拡大して見ると楽しいものです。ところが Google の絵文字チームがチャットの中に戻すと、作り込んだ細部が表情を隠してしまいました。',
    'この顔は目と口の間に明るい面を残しています。18px に縮めて、影が消えても笑顔が残るか見てください。',
    '<i class="face"></i>','<button id="shrink" aria-pressed="false">18px で見る</button>'],
  ['Illustrating Gemini','Spotlight','Branding','gemini-ai-visual-design',
    '光の先端と余韻で、視線の行き先を変える。',
    'Gemini のイラストでは動き始める側に輪郭を残し、後ろ側をぼかします。同じ色でも片側の境界だけを強めると、静止した画にも方向が生まれます。',
    '図の上下を反転して、白く細い縁と、奥に溶ける青のどちらを先に見るか比べてください。',
    '','<button id="flip" aria-pressed="false">上下を反転</button>'],
  ['Making Motion Meaningful','Perspectives','Motion','making-motion-meaningful',
    '写真を一枚消したとき、何枚の動きを追えますか。',
    'Google Photos の設計者は、削除後にすべての写真を次の位置まで動かすと、移動の軌跡が交差して目で追いにくくなることに気づきました。',
    'そこで列をまたぐ部分を短く重ねて切り替え、一方向の移動として見せました。ここでは先頭の一枚を外し、残った並びをひとまとまりで見せます。',
    '<i></i>'.repeat(4),'<button id="remove">先頭を外す</button><div class="test" id="strip" aria-live="polite"></div>'],
  ['Better, Easier, Emotional UX','Perspectives','UX','expressive-material-design-google-research',
    '送信ボタンを探す目は、どこで止まるか。',
    'Google のメールアプリの実験では、送信を上端の小さなアイコン群からキーボードのすぐ上に移し、色と大きさも変えました。視線が届くまでの時間が短くなりました。',
    '一方、曲の一覧を自由に散らした実験では、見た目の評価が高くても探しにくくなりました。下の見本では、操作の順番を固定して送信の強調だけを変えます。',
    '<i></i>','<button id="emphasize" aria-pressed="false">送信を強調</button><div class="test"><span>添付</span><span>下書き</span><span>送信</span></div>']
];
function art(i){
  const cls=['light','type-art','emoji','signal','motion','emphasis'][i];
  return '<div aria-hidden="true" class="art '+cls+'">'+stories[i][7]+'</div>';
}
const saved=new Set();
function saveButton(i){return '<button data-save="'+i+'"></button>'}
function refresh(){
  all('[data-save]').forEach(b=>{
    const i=Number(b.dataset.save);
    const on=saved.has(i);
    b.setAttribute('aria-label',stories[i][0]+' を保存');
    b.setAttribute('aria-pressed',on);
    b.innerHTML=icon('saved',on);
  });
  $('#clear').disabled=!saved.size;
  $('#count').value=saved.size+' / '+stories.length+' 件を保存';
  $('meter').max=stories.length;
  $('meter').value=saved.size;
}
const filters=['すべて',...new Set(stories.flatMap(s=>s.slice(1,3)))];
function tag(label){
  return '<button class="tag '+(label==='Spotlight'||label==='Perspectives'?'kind':'')+'" data-filter="'+label+'">'+label+'</button>';
}
$('#filters').innerHTML=filters.map(tag).join('');
function library(selected){
  all('#filters button').forEach(b=>{
    const on=b.dataset.filter===selected;
    b.setAttribute('aria-pressed',on);
    b.innerHTML=(on?icon('check'):'')+b.dataset.filter;
  });
  $('#stories').innerHTML=stories.map(([name,kind,topic,,intro],i)=>{
    if(selected!=='すべて' && selected!==kind && selected!==topic)return '';
    return '<article><button class="story" data-read="'+i+'">'+art(i)+'<strong lang="en">'+name+'</strong><p>'+intro+'</p></button><div class="row">'+tag(kind)+tag(topic)+saveButton(i)+'</div></article>';
  }).join('');
  refresh();
}
library('すべて');
function openPanel(title,html){
  $('#title').textContent=title;
  body.innerHTML=html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('#close').focus();
}
function read(i){
  const [name,kind,topic,url,intro,first,second,,experiment]=stories[i];
  openPanel(kind+' / '+topic,'<h3 lang="en">'+name+'</h3><p>'+intro+'</p>'+art(i)+'<p>'+first+'</p><p>'+second+'</p><div class="experiment">'+experiment+'</div><div class="row"><a target="_blank" rel="noopener" href="https://design.google/library/'+url+'">Google Design で原文を読む</a>'+saveButton(i)+'</div>');
  refresh();
  const toggle=(selector,fn)=>{
    $(selector).onclick=e=>{
      const b=e.currentTarget;
      const on=b.getAttribute('aria-pressed')!=='true';
      b.setAttribute('aria-pressed',on);
      fn(on);
    };
  };
  if(i===2)toggle('#shrink',on=>{
    $('#body .face').classList.toggle('mini',on);
    $('#shrink').textContent=on?'大きく見る':'18px で見る';
  });
  if(i===3)toggle('#flip',on=>$('#body .signal').style.transform=on?'scaleY(-1)':'');
  if(i===4){
    let removed=false;
    const strip=()=>{
      $('#strip').innerHTML=(removed?['B','C','D']:['A','B','C','D']).map(c=>'<span>'+c+'</span>').join('');
      $('#remove').textContent=removed?'元に戻す':'先頭を外す';
      if(!reduced.matches)$('#strip').animate([{opacity:.3,transform:'translateX(12px)'},{opacity:1,transform:'none'}],250);
    };
    $('#remove').onclick=()=>{removed=!removed;strip()};
    strip();
  }
  if(i===5)toggle('#emphasize',on=>$('#body .test span:last-child').classList.toggle('prominent',on));
}
function results(list,empty){
  $('#results').innerHTML=list.map(i=>'<button class="result" data-read="'+i+'">'+art(i)+stories[i][0]+'</button>').join('')||empty;
}
function search(query=''){
  openPanel('記事を検索','<input id="query" type="search" aria-label="記事を検索" placeholder="記事名、分類、キーワード"><output id="hits"></output><div id="results"></div>');
  const input=$('#query');
  input.value=query;
  input.oninput=()=>{
    const q=input.value.toLowerCase().trim();
    const indices=stories.map((_,i)=>i).filter(i=>stories[i].slice(0,7).join(' ').toLowerCase().includes(q));
    $('#hits').value=indices.length+' 件';
    results(indices,'別の言葉で検索してください。');
  };
  input.oninput();
  input.focus();
}
$('#find').onsubmit=e=>{
  e.preventDefault();
  const input=$('#find input');
  if(!input.value.trim()){
    $('#error').value='検索する言葉を入力してください。';
    input.setAttribute('aria-invalid','true');
    input.focus();
  }else search(input.value);
};
$('#find input').oninput=e=>{
  e.target.removeAttribute('aria-invalid');
  $('#error').value='';
};
$('#clear').onclick=()=>{
  openPanel('保存をすべて解除しますか？','<p>'+saved.size+' 件のしおりを外します。</p><div class="row"><button id="cancel">キャンセル</button><button class="primary" id="confirm">解除する</button></div>');
  $('#cancel').onclick=()=>dialog.close();
  $('#confirm').onclick=()=>{saved.clear();refresh();dialog.close();tell('保存を解除しました')};
};
document.addEventListener('click',e=>{
  if(e.target.closest('dialog a[href^="#"]'))dialog.close();
  const b=e.target.closest('button');
  if(!b)return;
  const {open,save,filter,read:article}=b.dataset;
  if(open==='menu')openPanel('目次','<nav><a href="#overview">特集</a>'+toc+'</nav>');
  if(open==='search')search();
  if(open==='saved'){
    openPanel('保存した記事','<div id="results"></div><p>再読み込みで保存は解除されます。</p>');
    results([...saved],'しおりを押すとここに記事が並びます。');
  }
  if(article!==undefined)read(Number(article));
  if(save!==undefined){
    const i=Number(save);
    if(saved.has(i))saved.delete(i);else saved.add(i);
    refresh();
    tell(saved.has(i)?'記事を保存しました':'保存を解除しました');
  }
  if(filter){
    library(filter);
    if(!b.isConnected)$('#filters [data-filter="'+filter+'"]').focus();
  }
});
