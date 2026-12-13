const $ = selector => document.querySelector(selector);
const editor = $('.editor');
const article = $('article');
const narrow = matchMedia('(max-width:950px)');
const folders = ['受信箱','観測記録','機材','過去の記録','ひな形'];
const documents = [
  ['明け方の彗星',1,`# 明け方の彗星

## 01　観測条件
12月13日　04:36 – 05:12
北側の丘　気温 −2°C　薄曇り

## 02　スケッチメモ
04:36　雲の切れ間から、淡い光の粒が見えた。
04:52　双眼鏡では、尾が北西へ扇状に広がって見える。
05:12　空が明るくなり、尾の輪郭が消えた。

## 03　次回の準備
[x] 星図に位置を書き込む
[x] スケッチに方角を入れる
[ ] 予備の電池を充電する
[ ] 前日の写真と尾の長さを比べる

## 04　申し送り
> 東の稜線に雲がかかる前に撮影を始める。`],
  ['月の稜線',1,'# 月の稜線\n\n## 19:40\n欠け際のクレーターを描く。'],
  ['流星の記録',1,'# 流星の記録\n\n## 北の空\n21:34　淡い光が西へ流れた。'],
  ['メモ',0,'# メモ\n'],
  ['持ち物',2,'# 持ち物\n[ ] 三脚\n[ ] 双眼鏡'],
  ['夏の星図',3,'# 夏の星図\n'],
  ['観測票',4,'# 観測票\n\n## 時刻と場所\n\n## 観測結果\n']
].map(([name,folder,text],i)=>({name:name+'.md',folder,text,favorite:i===1}));
let current=documents[0], filter=0, recent=[], active=0;
const expanded=new Set([1]);
function button(text,action) {
  const el=document.createElement('button');
  el.textContent=text;
  el.onclick=action;
  return el;
}
function panel(side,show) {
  editor.classList.toggle('hide-'+side,!show);
  $(side==='files'?'#menu':'#info').setAttribute('aria-expanded',show);
  if(show && narrow.matches) panel(side==='files'?'info':'files',false);
}
function resetPanels() {
  panel('files',!narrow.matches);
  panel('info',!narrow.matches);
}
narrow.addEventListener('change',resetPanels);
resetPanels();
$('#menu').onclick=()=>panel('files',editor.classList.contains('hide-files'));
$('#info').onclick=()=>panel('info',editor.classList.contains('hide-info'));
function tree() {
  const list=$('#folders');
  list.replaceChildren();
  function entry(doc) {
    const el=button(doc.name,()=>openDoc(doc));
    el.className='doc';
    el.setAttribute('aria-current',doc===current);
    list.append(el);
  }
  $('.tree b').textContent=['フォルダ','お気に入り','最近使った項目'][filter];
  if(filter) {
    (filter===1?documents.filter(d=>d.favorite):recent).forEach(entry);
    if(!list.children.length) list.textContent='登録なし';
    return;
  }
  folders.forEach((name,i)=>{
    const docs=documents.filter(d=>d.folder===i);
    const el=button(name,()=>{
      if(expanded.has(i)) expanded.delete(i); else expanded.add(i);
      tree();
      list.querySelectorAll('[aria-expanded]')[i].focus();
    });
    el.setAttribute('aria-expanded',expanded.has(i));
    el.innerHTML='<svg viewBox="0 0 24 24"><path d="M2 5h8l2 2h10v13H2z"/></svg>'+name+'<span>'+docs.length+'</span>';
    list.append(el);
    if(expanded.has(i)) docs.forEach(entry);
  });
}
document.querySelectorAll('.filters button').forEach((el,i)=>{
  el.onclick=()=>{
    filter=i;
    document.querySelectorAll('.filters button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    tree();
  };
});
function highlight(el) {
  const text=el.textContent;
  el.className=text.startsWith('# ')?'heading title':text.startsWith('## ')?'heading':text.startsWith('> ')?'quote':'';
}
function stats() {
  const rows=[...article.children];
  current.text=rows.map(row=>{
    const check=row.querySelector('input');
    return (check?(check.checked?'[x] ':'[ ] '):'')+row.lastChild.textContent;
  }).join('\n');
  const checks=article.querySelectorAll('input');
  const done=article.querySelectorAll(':checked').length;
  $('.storage').hidden=!checks.length;
  $('progress').max=checks.length||1;
  $('progress').value=done;
  $('#done').textContent=done+' / '+checks.length;
  const n=Array.from(current.text).length;
  $('#count').textContent=n.toLocaleString();
  $('#lines').textContent=rows.length;
  $('#minutes').textContent=Math.max(1,Math.ceil(n/500))+' 分';
  $('#position').textContent=(active+1)+' 行 / '+rows.length+' 行';
  const outline=$('#outline');
  outline.replaceChildren();
  rows.forEach((row,i)=>{
    const field=row.lastChild;
    if(!field.textContent.startsWith('## ')) return;
    const link=button(field.textContent.slice(3),()=>{
      if(narrow.matches) panel("info",false);
      field.focus({preventScroll:true});
      article.scrollTop=row.offsetTop-article.offsetTop-12;
    });
    link.dataset.row=i;
    outline.append(link);
  });
  const selected=[...outline.children].filter(el=>Number(el.dataset.row)<=active).pop()||outline.firstChild;
  selected?.setAttribute('aria-current','true');
}
function line(text) {
  const row=document.createElement('div');
  row.className='line';
  const field=document.createElement('div');
  field.contentEditable='plaintext-only';
  field.setAttribute('role','textbox');
  field.setAttribute('aria-label','本文の行');
  if(/^\[[x ]\] /.test(text)) {
    const check=document.createElement('input');
    check.type='checkbox';
    check.checked=text[1]==='x';
    check.setAttribute('aria-label',text.slice(4));
    check.onchange=stats;
    row.append(check);
    text=text.slice(4);
  }
  field.textContent=text;
  highlight(field);
  field.onfocus=()=>{
    active=[...article.children].indexOf(row);
    stats();
  };
  field.oninput=()=>{
    highlight(field);
    if(row.firstChild!==field) row.firstChild.setAttribute('aria-label',field.textContent);
    stats();
  };
  field.onkeydown=e=>{
    if(e.isComposing) return;
    const selection=getSelection();
    if(e.key==='Enter') {
      e.preventDefault();
      const range=selection.getRangeAt(0);
      range.deleteContents();
      range.setEnd(field,field.childNodes.length);
      const next=line(range.toString());
      if(field.lastChild) range.deleteContents();
      row.after(next);
      highlight(field);
      next.lastChild.focus();
    } else if(e.key==='Backspace' && !field.textContent && row.previousElementSibling) {
      e.preventDefault();
      const prev=row.previousElementSibling.lastChild;
      row.remove();
      prev.focus();
      selection.selectAllChildren(prev);
      selection.collapseToEnd();
    } else if(['ArrowUp','ArrowDown'].includes(e.key)) {
      const next=e.key==='ArrowUp'?row.previousElementSibling:row.nextElementSibling;
      if(next){e.preventDefault();next.lastChild.focus()}
    }
  };
  row.append(field);
  return row;
}
function openDoc(doc) {
  current=doc;
  active=0;
  recent=[doc,...recent.filter(d=>d!==doc)];
  expanded.add(doc.folder);
  $('#tab').textContent=doc.name;
  $('#favorite').setAttribute('aria-pressed',doc.favorite);
  article.replaceChildren(...doc.text.split('\n').map(line));
  article.scrollTop=0;
  tree();
  stats();
  if(narrow.matches) resetPanels();
}
$('#favorite').onclick=()=>{
  current.favorite=!current.favorite;
  $('#favorite').setAttribute('aria-pressed',current.favorite);
  tree();
};
$('#prev').onclick=()=>openDoc(documents[(documents.indexOf(current)+documents.length-1)%documents.length]);
$('#next').onclick=()=>openDoc(documents[(documents.indexOf(current)+1)%documents.length]);
$('#save').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([current.text],{type:'text/markdown'}));
  link.download=current.name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
function create(name) {
  const doc={name:name+'.md',folder:0,text:'# '+name+'\n',favorite:false};
  documents.push(doc);
  $('.filters button').click();
  openDoc(doc);
  location.hash='example';
  article.lastChild.lastChild.focus();
}
$('#add').onclick=()=>{
  let n=1;
  while(documents.some(d=>d.name==='新規文書'+n+'.md')) n++;
  create('新規文書'+n);
};
$('form').onsubmit=e=>{
  e.preventDefault();
  const name=$('form input').value.trim();
  if(!name||documents.some(d=>d.name===name+'.md')) {
    $('output').textContent='空白や既存の文書名は使えません。';
    return;
  }
  $('output').textContent='';
  e.target.reset();
  create(name);
};
openDoc(current);
const colors=[
  ['軌道','235BA4','主操作・見出し'],['夜空','153B76','設計図・表紙'],
  ['薄明','82ABDA','暗い面の強調'],['観測紙','F6F4EB','本文の背景'],
  ['霧','E6E9EA','左右のパネル'],['方眼','B9C6D3','欄の境界'],
  ['鉛筆','1A293F','本文'],['青墨','4C627A','行番号・注記']
];
for(const [name,code,role] of colors){
  const el=button('',async()=>{
    try{
      await navigator.clipboard.writeText('#'+code);
      $('#copied').textContent=name+'　#'+code+' をコピーしました。';
    } catch {
      $('#copied').textContent='コピーできません。次のコードを選択してください。 #'+code;
    }
  });
  el.innerHTML='<i style="background:#'+code+'"></i><b>'+name+'</b><code>#'+code+'</code><small>'+role+'</small>';
  $('.colors').append(el);
}
const variants=document.querySelectorAll('.variants button');
for(const item of variants) {
  item.onclick=()=>{
    variants.forEach(v=>v.setAttribute('aria-pressed',v===item));
    $('#preview').src=item.dataset.src;
    $('#preview').alt='ブルーコメットのロゴ　'+item.textContent;
    $('#vector').href=item.dataset.src;
  };
}
for(const [selector,label] of [['.filters button','文書'],['#favorite','お気に入り'],['.filters button:last-child','履歴'],['#menu','一覧'],['#info','記録情報'],['#save','保存']]){
  const item=document.createElement('span');
  item.append($(selector+' svg').cloneNode(true),label);
  $('.symbols').append(item);
}
if(parent!==window){
  const origin=location.protocol==='file:'?'*':location.origin;
  addEventListener('message',e=>{
    if(e.source===parent && (origin==='*'||e.origin===origin)) document.documentElement.classList.toggle('dark',e.data?.boardTheme==='dark');
  });
  parent.postMessage({boardReady:true},origin);
}
