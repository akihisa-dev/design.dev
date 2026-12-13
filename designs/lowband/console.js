const $ = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
landscape($('canvas'))
const colors = [
  ['#06132E','計器面'],['#104FB2','空'],['#819AFF','地平線'],
  ['#FF40AB','照準'],['#F7FAFF','表示'],['#FFE352','注意']
]
for (const [hex,name] of colors) {
  $('.colors').insertAdjacentHTML('beforeend','<div><i style="background:'+hex+'"></i>'+name+'<code>'+hex+'</code></div>')
}
const paths = {
  選択:'M3 12l6 6L21 5',
  記録:'M4 3h16v18H4z M8 8h8 M8 12h8 M8 16h4',
  消去:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7'
}
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>'
}
for (const name in paths) $('#icons div').insertAdjacentHTML('beforeend','<div>'+icon(name)+name+'</div>')
const stations = [
  {id:'A',x:38,y:60,size:10,value:'0.002'},
  {id:'B',x:65,y:43,size:25,value:'0.004'},
  {id:'C',x:88,y:55,size:12,value:'0.007'}
]
let current
function select(station) {
  current = station
  $(".plate").style.setProperty("--shift",Math.max(-69,Math.min(0,56-station.x*1.69))+"%")
  const target = $('.target')
  target.style.cssText = 'left:'+station.x+'%;top:'+station.y+'%;width:'+station.size+'%'
  target.textContent = 'RX / '+station.id
  all('.panel').forEach(panel => {
    panel.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',stations[i]===station))
    panel.querySelector('b').textContent = station.value
    panel.querySelector('meter').value = Number(station.value)
  })
}
all('.panel').forEach(panel => {
  panel.innerHTML = '<div role="group" aria-label="観測局"></div><div class="reading" aria-live="polite">受信強度 <b></b> mV</div><meter aria-label="受信強度（mV）" max="0.008"></meter>'
  stations.forEach(station => {
    const button = document.createElement('button')
    button.innerHTML = icon('選択')+station.id+' 局'
    button.onclick = () => select(station)
    panel.firstChild.append(button)
  })
})
select(stations[1])
const note = $('#note')
const logs = $('ol')
function update() {
  const count = logs.childElementCount
  $('output').textContent = count ? count+' 件を記録' : '記録なし'
  $('article .clear').disabled = !count
}
note.oninput = () => {
  $('#error').textContent = ''
  note.removeAttribute('aria-invalid')
}
$('article form').onsubmit = event => {
  event.preventDefault()
  const text = note.value.trim()
  if (!text || [...text].length>24) {
    note.setAttribute('aria-invalid','true')
    $('#error').textContent = text ? '24文字以内に短くしてください。' : '観測メモを入力してください。'
    note.focus()
    return
  }
  const entry = document.createElement('li')
  const data = document.createElement('code')
  data.textContent = current.id+' 局　'+current.value+' mV'
  entry.append(data,text)
  logs.prepend(entry)
  note.value = ''
  update()
}
$('article .save').insertAdjacentHTML('afterbegin',icon('記録'))
const dialog = $('dialog')
let demo
all('.clear').forEach(button => {
  button.insertAdjacentHTML('afterbegin',icon('消去'))
  button.onclick = () => {
    demo = !!button.closest('#components')
    dialog.returnValue = ''
    $('#question').textContent = demo ? '見本の記録 1 件を消去しますか？' : '記録 '+logs.childElementCount+' 件をすべて消去しますか？'
    dialog.showModal()
  }
})
dialog.onclose = () => {
  if (dialog.returnValue!=='delete') return
  if (demo) {
    $('#components .actions button').textContent = '見本を消去しました'
  } else {
    logs.replaceChildren()
    update()
    note.focus()
  }
}
if (parent !== window) {
  window.addEventListener('message',event=>{
    if(event.source===parent) document.body.classList.toggle('light',event.data?.boardTheme==='light')
  })
  parent.postMessage({boardReady:true},location.protocol==='file:'?'*':location.origin)
}
