import MarkdownIt from 'markdown-it'
import './style.css'
import database from './catalogue.json'
import {nutrients,score,swaps,bangkokDay} from './rules.js'
const {items,targets}=database
const byId=new Map(items.map(i=>[i.id,i]))
const $=id=>document.getElementById(id)
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
let thai=localStorage.kindeeLanguage==='th', mode='meal', draft=[], scanner=null, draftTime='', reviewed=false
const t=(en,th)=>thai?th:en
const title=i=>thai?i.thai_name:i.name
function msgBadge(item) {
  if (!item?.msg_flag) return ''
  return '<span class="msg-badge">'+t('MSG listed','ระบุผงชูรส')+'</span>'
}
const money=v=>'฿'+Number(v.toFixed(2))
const labels={sodium:['Sodium','โซเดียม'],total_sugar:['Total sugar','น้ำตาลทั้งหมด'],saturated_fat:['Saturated fat','ไขมันอิ่มตัว'],total_fat:['Total fat','ไขมันทั้งหมด'],cholesterol:['Cholesterol','คอเลสเตอรอล'],protein:['Protein','โปรตีน'],dietary_fibre:['Fibre','ใยอาหาร']}
const label=k=>t(...labels[k])
const unit=k=>['sodium','cholesterol'].includes(k)?'mg':'g'
const num=v=>Number(v.toFixed(1))
const key='kindee.diary.v1'
function records(){try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}
function today(){return records().filter(r=>bangkokDay(new Date(r.at))===bangkokDay())}
function totals(){
  const result=Object.fromEntries(nutrients.map(k=>[k,0]))
  const rows=today().filter(r=>r.mode==='meal' && byId.has(r.id))
  for(const r of rows)for(const k of nutrients)result[k]+=byId.get(r.id).nutrition[k]*r.qty
  return {result,points:rows.length?score(result,targets):null}
}
function modal(html){$('panel').innerHTML=html;if(!$('sheet').open)$('sheet').showModal()}
$('close').onclick=()=>$('sheet').close()
$('sheet').onclose=()=>{scanner?.stop();scanner=null}
function openBreakdown(){
  const {result}=totals()
  modal('<h2>'+t('Nutrient breakdown','สารอาหารวันนี้')+'</h2><p>'+t('Consumed today · default Thai reference profile','บริโภควันนี้ · ค่าอ้างอิงไทยทั่วไป')+'</p>'+nutrients.map(k=>'<div class="entry"><div class="row between"><b>'+label(k)+'</b><span>'+num(result[k])+' / '+targets[k]+' '+unit(k)+'</span></div><progress max="'+targets[k]+'" value="'+result[k]+'"></progress>'+(result[k]>targets[k] && !['protein','dietary_fibre'].includes(k)?'<small>'+t('Above reference limit','สูงกว่าเกณฑ์อ้างอิง')+'</small>':'')+'</div>').join(''))
}
function render(){
  const {points}=totals()
  $('app').innerHTML='<header><b class="logo">Kin<i>Dee</i> กินดี</b><button id="language">'+t('ภาษาไทย','English')+'</button></header><main><div class="hero"><div><small>'+new Intl.DateTimeFormat(thai?'th-TH':'en-GB',{timeZone:'Asia/Bangkok',dateStyle:'full'}).format(new Date())+'</small><h1>'+t('Your food diary','บันทึกอาหาร')+'</h1></div><button class="score" id="score">'+t('Wellness score','คะแนนสุขภาวะ')+'<strong>'+(points===null?'—':Math.round(points))+'</strong>'+t('Nutrients ↗','สารอาหาร ↗')+'</button></div><div class="row"><button id="meal">'+t('Meals','มื้ออาหาร')+'</button><button id="grocery">'+t('Groceries','ของชำ')+'</button></div>'+chatSection()+'<details class="card catalogue"><summary>'+t('Browse catalogue','เปิดรายการอาหาร')+'</summary><label class="label" for="search">'+t('Search the catalogue','ค้นหารายการอาหาร')+'</label><input type="search" id="search" placeholder="'+t('Dish, product or brand','ชื่ออาหาร สินค้า หรือยี่ห้อ')+'"><div id="results" class="list"></div></details><section class="card"><h2>'+t('Today’s entries','รายการวันนี้')+'</h2><div id="diary"></div></section></main>'
  $(mode).className='active';$('score').onclick=openBreakdown
  $('language').onclick=()=>{thai=!thai;localStorage.kindeeLanguage=thai?'th':'en';render()}
  for(const m of ['meal','grocery'])$(m).onclick=()=>{mode=m;render()}
  $('search').oninput=search;$('composer').onsubmit=e=>{e.preventDefault();interpret()};$('dictate').onclick=dictate;$('scan').onclick=scan
  $('message').value=unsent[mode]
  $('message').oninput=()=>{unsent[mode]=$('message').value}
  $('message').onkeydown=e=>{
    if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();interpret()}
  }
  drawThread();search();diary()
}
function diary(){
  const rows=today().filter(r=>r.mode===mode)
  $('diary').innerHTML=rows.length?rows.slice().reverse().map(r=>'<div class="entry row between"><div><b>'+esc(byId.has(r.id)?title(byId.get(r.id)):r.name)+'</b>'+msgBadge(byId.get(r.id))+'<br><small>'+r.qty+' × '+esc(byId.get(r.id)?.serving||t('unscored','ไม่มีคะแนน'))+' · '+new Intl.DateTimeFormat(thai?'th-TH':'en-GB',{timeZone:'Asia/Bangkok',timeStyle:'short'}).format(new Date(r.at))+'</small></div><button data-edit="'+esc(r.uid)+'">'+t('Edit','แก้ไข')+'</button></div>').join(''):'<p class="muted empty">'+t('Your confirmed entries appear here.','รายการที่ยืนยันจะแสดงที่นี่')+'</p>'
  $('diary').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>start([rows.find(r=>r.uid===b.dataset.edit)]))
}
const pool=()=>mode==='grocery'?items.filter(i=>i.id.startsWith('SP')):items
const names=i=>[i.name,i.thai_name,...i.aliases.split(';')].map(s=>s.trim().toLowerCase()).filter(Boolean)
function search(){
  const q=$('search').value.trim().toLowerCase()
  const matches=pool().filter(i=>!q || [i.id,...names(i)].some(s=>s.toLowerCase().includes(q))).slice(0,q?12:3)
  $('results').innerHTML=matches.map(i=>'<button class="result" data-id="'+i.id+'"><span><b>'+esc(title(i))+'</b>'+msgBadge(i)+'<small>'+esc(thai?i.name:i.thai_name)+' · '+esc(i.serving)+'</small></span><span class="price">'+money(i.price_thb)+' ＋</span></button>').join('') || '<p>'+t('No matches. Use the text entry to save an unscored item.','ไม่พบรายการ พิมพ์ชื่อเพื่อบันทึกแบบไม่มีคะแนน')+'</p>'
  $('results').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>start([{id:b.dataset.id,qty:1}]))
}
const markdown=new MarkdownIt('default',{html:false,linkify:false,breaks:true})
markdown.disable(['image','link','autolink'])
const pending=new Set()
const unsent={meal:'',grocery:''}
const conversation={meal:[],grocery:[]}
for(const context of Object.keys(conversation)){
  try{
    const saved=JSON.parse(sessionStorage.getItem('kindee.chat.'+context)||'[]')
    if(Array.isArray(saved))conversation[context]=saved.filter(m=>['user','assistant'].includes(m?.role)&&typeof m.content==='string')
  }catch{}
}
function chatSection(){
  const name=t('Chat with KinDee','แชตกับกินดี')
  return `<section class="card chat" aria-label="${name}">
    <div class="chat-head"><span class="chat-mark" aria-hidden="true">ก</span><h2>${name}</h2></div>
    <div id="thread" role="log" aria-label="${name}" tabindex="0"></div>
    <div class="chat-foot"><form id="composer">
      <textarea id="message" maxlength="600" rows="1" aria-label="${t('Message','ข้อความ')}" placeholder="${t('Message KinDee…','ส่งข้อความถึงกินดี…')}"></textarea>
      <div class="row between"><div class="row"><button type="button" id="dictate">${t('Dictate','พูดเพื่อพิมพ์')}</button><button type="button" id="scan">${t('Scan barcode','สแกนบาร์โค้ด')}</button></div>
      <button class="primary" id="interpret" type="submit">${t('Send ↑','ส่ง ↑')}</button></div></form><div id="status" role="status"></div></div>
    </section>`
}
function drawThread(){
  const thread=$('thread')
  const history=conversation[mode]
  const welcome=mode==='meal'?t('What did you eat? I can log a meal or help you find a swap.','วันนี้กินอะไรบ้าง? ให้กินดีช่วยบันทึกหรือหาตัวเลือกอื่นได้เลย'):t('What product are you considering? Tell me the brand or scan the packet.','กำลังดูสินค้าอะไรอยู่? บอกยี่ห้อหรือสแกนบาร์โค้ดได้เลย')
  const messages=history.length?history:[{role:'assistant',content:welcome}]
  const saved=new Set(records().map(r=>r.uid))
  thread.innerHTML=messages.map((m,i)=>{
    const assistant=m.role==='assistant'
    const body=assistant?markdown.render(m.content):esc(m.content)
    const flagged=assistant?items.filter(item=>item.msg_flag && (
      m.entries?.some(entry=>entry.id===item.id) ||
      [item.name,item.thai_name].some(name=>name && m.content.toLowerCase().includes(name.toLowerCase()))
    )):[]
    const notices=flagged.map(item=>'<div class="msg-notice">'+esc(title(item))+msgBadge(item)+'</div>').join('')
    const draft=m.entries?.length?m.entries.every(e=>saved.has(e.uid))?'<small>'+t('Saved to diary','บันทึกแล้ว')+'</small>':'<button data-review="'+i+'">'+t('Review entry','ตรวจสอบรายการ')+' →</button>':''
    return '<article class="turn '+(assistant?'assistant':'user')+'"><small>'+ (assistant?'KinDee':t('You','คุณ'))+'</small><div class="bubble">'+body+notices+draft+'</div></article>'
  }).join('')+(pending.has(mode)?'<div class="working">'+t('KinDee is thinking…','กินดีกำลังคิด…')+'</div>':'')
  thread.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>start(history[b.dataset.review].entries))
  $('interpret').disabled=pending.has(mode)
  thread.scrollTop=thread.scrollHeight
}
async function interpret(){
  const message=$('message').value.trim()
  const context=mode
  if(!message||pending.has(context))return
  const history=conversation[context]
  const previous=history.slice(-6).map(({role,content})=>({role,content}))
  const candidates=pool()
  history.push({role:'user',content:message})
  pending.add(context)
  unsent[context]=''
  $('message').value='';$('status').textContent='';drawThread()
  let reply='',entries=[]
  try{
    const res=await fetch('/api/interpret',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,mode:context,history:previous,totals:totals().result}),signal:AbortSignal.timeout(50000)})
    if(!res.ok)throw Error()
    const data=await res.json()
    reply=data.reply||''
    entries=data.entries||[]
  }catch{
    reply=t('The agent is offline. You can still search the catalogue.','ผู้ช่วยออฟไลน์ คุณยังค้นหาในรายการอาหารได้')
    if(!/[?？]|^(what|why|how|which|can|compare|suggest|recommend)|ไหม|แนะนำ/i.test(message)){
      const parts=message.split(/\s+and\s+|[,;+\n]|กับ|และ/i).map(s=>s.trim()).filter(Boolean)
      entries=parts.map(part=>{
        const match=candidates.flatMap(i=>names(i).filter(n=>part.toLowerCase().includes(n)).map(n=>({i,n}))).sort((a,b)=>b.n.length-a.n.length)[0]
        return {id:match?.i.id||'',name:part,qty:Number(part.match(/(?:^|\s)(\d+(?:\.\d+)?)\s*(?:servings?|จาน|แก้ว|packs?|cups?|$)/i)?.[1]||1)}
      })
      reply=t('I used local catalogue matching. Please check these items and portions.','ใช้การค้นหาในเครื่อง กรุณาตรวจสอบรายการและจำนวน')
    }
  }
  const response={role:'assistant',content:reply}
  if(entries.length){
    response.entries=entries.map(e=>({...e,uid:crypto.randomUUID()}))
    response.content+=(reply?'\n\n':'')+entries.map(e=>'• '+(byId.has(e.id)?title(byId.get(e.id)):e.name)+' × '+e.qty).join('\n')
  }
  history.push(response)
  pending.delete(context)
  try{sessionStorage.setItem('kindee.chat.'+context,JSON.stringify(history.slice(-80)))}catch{}
  if(mode===context)drawThread()
}
function dictate(){
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!Recognition){$('status').textContent=t('Use keyboard dictation or type here. This browser has no speech recognition.','เบราว์เซอร์นี้ไม่รองรับการรู้จำเสียง ใช้ไมค์บนคีย์บอร์ดได้');return}
  const r=new Recognition();r.lang=thai?'th-TH':'en-US'
  r.onresult=e=>{$('message').value+=($('message').value?' ':'')+e.results[0][0].transcript;$('message').focus()}
  r.onerror=()=>{$('status').textContent=t('Dictation unavailable. Type or try again.','ใช้ไมโครโฟนไม่ได้ กรุณาพิมพ์หรือลองอีกครั้ง')}
  r.onstart=()=>{$('status').textContent=t('Listening…','กำลังฟัง…')};r.onend=()=>{if($('status').textContent.endsWith('…'))$('status').textContent=''}
  r.start()
}
function start(entries,note=''){
  draft=entries.map(e=>({...e,uid:e.uid||crypto.randomUUID()}));reviewed=false
  const instant=new Date(entries[0]?.at||Date.now())
  draftTime=new Date(instant.getTime()-instant.getTimezoneOffset()*60000).toISOString().slice(0,16)
  review(note)
}
function review(note){
  modal('<h2>'+t('Review entry','ตรวจสอบรายการ')+'</h2>'+(note?'<p class="note">'+esc(note)+'</p>':'')+draft.map((d,index)=>{
    const i=byId.get(d.id),best=i && swaps(i,items,targets)[0]
    return '<div class="entry"><b>'+esc(i?title(i):d.name)+'</b>'+msgBadge(i)+'<p class="muted">'+esc(i?i.serving+' · '+money(i.price_thb)+' · '+i.data_status:t('Unscored entry','รายการไม่มีคะแนน'))+'</p><label>'+t('Servings','จำนวนหน่วยบริโภค')+' <input type="number" min=".01" max="100" step="any" data-qty="'+index+'" value="'+d.qty+'"></label>'+(best?'<details><summary>'+t('Compare a swap','ดูตัวเลือกอื่น')+'</summary><p><b>'+esc(title(best.item))+'</b>'+msgBadge(best.item)+' · '+money(best.price)+' · +'+num(best.gain)+' '+t('item points','คะแนนอาหาร')+'</p><small>'+t('Equivalent serving','หน่วยเท่ากัน')+' · '+label('sodium')+' '+num(best.intake.sodium-i.nutrition.sodium)+' mg · '+label('total_sugar')+' '+num(best.intake.total_sugar-i.nutrition.total_sugar)+' g</small></details>':'')+(i?'<details><summary>'+t('Source','ที่มา')+'</summary>'+esc(i.source_notes)+'</details>':'')+'</div>'
  }).join('')+'<label class="label">'+t('Time (device local)','เวลาในเครื่อง')+' <input id="when" type="datetime-local" value="'+draftTime+'"></label><p id="error" role="status"></p><div class="row"><button class="primary" id="save">'+t('Confirm and save','ยืนยันและบันทึก')+'</button>'+(records().some(r=>r.uid===draft[0].uid)?'<button id="remove">'+t('Remove entry','ลบรายการ')+'</button>':'')+'</div>')
  $('save').onclick=()=>{
    if(reviewed)return
    const at=new Date($('when').value)
    const qs=[...$('panel').querySelectorAll('[data-qty]')].map(el=>el.valueAsNumber)
    if(!Number.isFinite(at.getTime())||qs.some(q=>!(q>0&&q<=100))){$('error').textContent=t('Check the time and servings.','ตรวจสอบเวลาและจำนวน');return}
    const ids=new Set(draft.map(d=>d.uid))
    const next=records().filter(r=>!ids.has(r.uid)).concat(draft.map((d,j)=>({...d,qty:qs[j],mode,at:at.toISOString()})))
    localStorage.setItem(key,JSON.stringify(next));reviewed=true;$('sheet').close();render()
  }
  if($('remove'))$('remove').onclick=()=>{localStorage.setItem(key,JSON.stringify(records().filter(r=>r.uid!==draft[0].uid)));$('sheet').close();render()}
}
async function scan(){
  modal('<h2>'+t('Scan a product','สแกนสินค้า')+'</h2><video id="video" muted playsinline></video><p id="camera"></p><form id="lookup"><label>'+t('Barcode or catalogue ID','บาร์โค้ดหรือรหัสสินค้า')+' <input id="digits" required></label> <button>'+t('Look up','ค้นหา')+'</button></form><details><summary>'+t('Sample demo barcode','บาร์โค้ดสาธิต')+'</summary><svg id="sample"></svg><small>'+t('Catalogue demo label · MAMA Minced Pork','ป้ายสาธิต · มาม่าหมูสับ')+'</small></details>')
  const video=$('video')
  function found(raw){const i=items.find(i=>i.id.startsWith('SP')&&(i.id===raw||i.barcode===raw));if(!i){$('camera').textContent=t('Unknown code. Try catalogue search.','ไม่พบรหัส กรุณาค้นหาสินค้า');return}scanner?.stop();scanner=null;start([{id:i.id,qty:1}])}
  $('lookup').onsubmit=e=>{e.preventDefault();found($('digits').value.trim().toUpperCase())}
  const {default:barcode}=await import('jsbarcode');if(!$('sample'))return;barcode($('sample'),'SP001',{format:'CODE128',height:45,width:2})
  try{const {BrowserMultiFormatReader}=await import('@zxing/browser')
    if(!video.isConnected||!$('sheet').open)return
    const ctrl=await new BrowserMultiFormatReader().decodeFromVideoDevice(undefined,video,(result,_,control)=>{if(result&&video.isConnected&&$('sheet').open){scanner=control;found(result.getText())}})
    if(video.isConnected&&$('sheet').open)scanner=ctrl;else ctrl.stop()
  }catch{if($('camera'))$('camera').textContent=t('Camera unavailable. Enter the code below.','เปิดกล้องไม่ได้ กรุณาใส่รหัส')}
}
render()
