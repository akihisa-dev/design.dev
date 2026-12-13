const $ = selector => document.querySelector(selector);
const editor = $('.editor');
const article = $('article');
const narrow = matchMedia('(max-width:950px)');
const folders = ['01_INBOX','02_IDEA','03_WRITING','04_ARCHIVE','TEMPLATE'];
const documents = [
  ['プロダクト企画',1,`# プロダクト企画書

## 1. プロジェクト概要
このプロジェクトは、知的生産を支援する次世代のテキストエディタアプリケーションを開発することを目的としています。
ユーザーが思考を整理し、効率的にアウトプットできる環境を提供します。

## 2. 背景と課題
・既存のツールは機能過多で、シンプルさに欠けるものが多い
・情報の整理と管理が煩雑
・デバイス間でのシームレスな体験が不足している

## 3. 解決したいこと
[x] 直感的なドキュメント管理
[x] 集中を妨げない執筆環境
[ ] マルチデバイス対応
[ ] 拡張可能なエコシステム

## 4. 提供価値
> 「書くこと」に集中できる。思考を止めない快適な執筆体験。

## 5. 機能一覧
文書の編集、目次への移動、ファイルの書き出し。

## 6. 今後のスケジュール
試作版を使って執筆し、操作の流れを確認する。`],
  ['ユーザーリサーチ',1,'# ユーザーリサーチ\n\n## 質問\n長い原稿の中で、書きかけの段落をどう探しますか？'],
  ['アイデアスケッチ',1,'# アイデアスケッチ\n\n## 目次\n見出しを選ぶと本文の同じ位置に移動する。'],
  ['メモ',0,'# メモ\n'],
  ['下書き',2,'# 下書き\n'],
  ['初稿',3,'# 初稿\n'],
  ['議事録',4,'# 議事録\n\n## 議題\n\n## 決定事項\n']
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
  location.hash='overview';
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
for(const [name,code] of Object.entries({主色:'3261A1',補助色:'6C8BB7',背景:'F2F1EE',パネル:'E7E7E7',選択面:'DDDEDF',罫線:'C3C8CE',境界:'A4AEBD',本文:'232B36',補助文字:'89909A'})){
  const el=document.createElement('span');
  el.style.setProperty('--swatch','#'+code);
  el.textContent=name+' #'+code;
  $('.colors').append(el);
}
if(parent!==window){
  const origin=location.protocol==='file:'?'*':location.origin;
  addEventListener('message',e=>{
    if(e.source===parent && (origin==='*'||e.origin===origin)) document.documentElement.classList.toggle('dark',e.data?.boardTheme==='dark');
  });
  parent.postMessage({boardReady:true},origin);
}
