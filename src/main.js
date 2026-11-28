import { flowerGrowth } from './bouquet.js'
import MarkdownIt from 'markdown-it'
import './style.css'
import './experience.css'
import './wellness.css'
import { activities, completedActivities, equip, gardenWeek, recordActivity, updateWater, waterSummary, wellnessStore } from './wellness-state.js'
import { dailyHeart, floatingGarden, hydration, lotusProgress, wellnessCopy } from './wellness-ui.js'
import { closeShare, openShare } from './share.js'
import { readDiary, recordDay, writeDiary } from './diary.js'
import { dayData, marketMatch } from './experience-data.js'
import { appearance, copy, dashboard, health, marketScene, nutrition, shell } from './experience.js'
import database from './catalogue.json'
import {nutrients,score,swaps,bangkokDay} from './rules.js'
const {items,targets}=database
const byId=new Map(items.map(i=>[i.id,i]))
const $=id=>document.getElementById(id)
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
function setting(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback } catch { return fallback }
}
function setSetting(key,value) {
  try { localStorage.setItem(key,value) } catch { /* Session state remains available. */ }
}
const [legacyLanguage,legacyMode,legacyTheme]=setting('kindee:appearance:v1','en:classic:lotus-garden').split(':')
let thai=setting('kindeeLanguage',legacyLanguage)==='th', mode='meal', draft=[], scanner=null, draftTime='', reviewed=false
let interfaceMode=setting('kindee.interface',legacyMode||'classic')==='playful'?'playful':'classic'
let theme=setting('kindee.theme',legacyTheme==='floating-market'?'market':'garden')==='market'?'market':'garden'
let selectedDate='', calendarMonth='', marketCategory='', searchText='', catalogueOpen=false
const view=()=> ['food','health','rewards'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home'
const profile={} // Shared profile owner supplies identity, eligibility and reference configuration.
const state=wellnessStore({
  getItem:key=>window.localStorage.getItem(key),
  setItem:(key,value)=>window.localStorage.setItem(key,value),
},profile.id)
let unlocked=[], lastHomeScore=null, lastDay=bangkokDay()
let storageNotice=''
function changed(activity) {
  const day=bangkokDay()
  if(completedActivities(state.garden,day).includes(activity))return
  const earned=recordActivity(state.garden,day,activity)
  unlocked=[...unlocked,...earned]
  try{state.saveGarden()}catch{storageNotice=wellnessCopy(thai).error}
  const garden=$('home-garden')
  if(garden){
    const anchor=garden.querySelector('a')
    const notice=earned.length?'<p class="garden-celebration" role="status">'+wellnessCopy(thai).celebration+'</p>':''
    garden.innerHTML=notice+dailyHeart(state.garden,day,thai)+lotusProgress(state.garden,day,thai)
    if(anchor)garden.append(anchor)
  }
  if(storageNotice&&$('save-notice'))$('save-notice').textContent=storageNotice
}
function bindWater(){
  const holder=$('home-water')
  if(!holder)return
  function refresh(focus,oldPosition,settingsOpen,announce=''){
    const oldBar=holder.querySelector('.water-progress-fill')?.style.transform
    holder.innerHTML=hydration(state.water,bangkokDay(),thai,true)
    const details=holder.querySelector('details')
    details.open=settingsOpen
    const fill=holder.querySelector('.glass-fill')
    if(oldPosition&&fill&&fill.style.transform!==oldPosition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      fill.animate([{transform:oldPosition},{transform:fill.style.transform}],{duration:480,easing:'ease-out'})
    }
    const bar=holder.querySelector('.water-progress-fill')
    if(oldBar&&bar&&bar.style.transform!==oldBar&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      bar.animate([{transform:oldBar},{transform:bar.style.transform}],{duration:480,easing:'ease-out'})
    }
    bindWater()
    if(focus){
      const next=holder.querySelector(focus)
      if(next?.disabled)holder.querySelector('[data-water="1"]')?.focus()
      else next?.focus()
    }
    $('save-notice').textContent=announce
  }
  holder.querySelectorAll('[data-water]').forEach(button=>button.onclick=()=>{
    const old=holder.querySelector('.glass-fill').style.transform
    const open=holder.querySelector('details').open
    updateWater(state.water,bangkokDay(),Number(button.dataset.water))
    let error=''
    try{state.saveWater()}catch{error=wellnessCopy(thai).error}
    refresh('[data-water="'+button.dataset.water+'"]',old,open,error)
  })
  holder.querySelector('form').onsubmit=event=>{
    event.preventDefault()
    const form=new FormData(event.currentTarget)
    const size=Number(form.get('size')), goal=form.get('goal')===''?null:Number(form.get('goal'))
    if(!Number.isSafeInteger(size)||size<1||(goal!==null&&(!Number.isSafeInteger(goal)||goal<1)))return
    state.water.size=size
    state.water.goal=goal
    let error=''
    try{state.saveWater()}catch{error=wellnessCopy(thai).error}
    refresh('summary',null,true,error)
  }
}
function scoreMotion(){
  if(view()!=='home')return
  const display=$('app').querySelector('[data-bouquet-score]')
  const value=display?Number(display.dataset.bouquetScore):null
  const previous=lastHomeScore ?? 0
  lastHomeScore=value
  if(!display||value<=previous||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const before=flowerGrowth(previous)
  const after=flowerGrowth(value)
  after.forEach(({id,stem,bloom},index)=>{
    if(stem>before[index].stem){
      const rect=display.querySelector('[data-stem="'+id+'"]')
      const distance=335-Number(rect.dataset.top)
      const frame=fraction=>({y:(335-distance*fraction)+'px',height:(distance*fraction)+'px'})
      rect.animate([frame(before[index].stem),frame(stem)],{duration:600,easing:'ease-out'})
    }
    if(bloom>before[index].bloom){
      const flower=display.querySelector('[data-bloom="'+id+'"]')
      flower.animate([{transform:'scale('+before[index].bloom+')'},{transform:'scale('+bloom+')'}],
        {duration:500,delay:stem>before[index].stem?380:0,fill:'backwards',easing:'ease-out'})
    }
  })
}

const t=(en,th)=>thai?th:en
const title=i=>thai?i.thai_name:i.name
const money=v=>'฿'+Number(v.toFixed(2))
const labels={sodium:['Sodium','โซเดียม'],total_sugar:['Total sugar','น้ำตาลทั้งหมด'],saturated_fat:['Saturated fat','ไขมันอิ่มตัว'],total_fat:['Total fat','ไขมันทั้งหมด'],cholesterol:['Cholesterol','คอเลสเตอรอล'],protein:['Protein','โปรตีน'],dietary_fibre:['Fibre','ใยอาหาร']}
const label=k=>t(...labels[k])
const unit=k=>['sodium','cholesterol'].includes(k)?'mg':'g'
const num=v=>Number(v.toFixed(1))
function records(){try{return readDiary(window.localStorage)}catch{return []}}
function today(){return records().filter(r=>recordDay(r)===bangkokDay())}
function totals(){
  const {totals:result,scoringTotals,points}=dayData(records(),bangkokDay(),byId,targets,profile.ageSupport,profile.weights)
  return {result,scoringTotals,points}
}
function alternatives(item){return ['unsupported','child'].includes(profile.ageSupport)?[]:swaps(item,items,targets,profile.weights)}
function openSwaps(id){
  const original=byId.get(id)
  if(!original)return
  const options=alternatives(original).slice(0,3)
  if(options.length)changed('swap')
  modal('<h2>'+t('Compare food swaps','เปรียบเทียบเมนูทางเลือก')+'</h2><p>'+esc(title(original))+'</p>'+
    (options.length?options.map(option=>'<div class="entry"><b>'+esc(title(option.item))+'</b><p>'+
    t('Equivalent-serving estimated price','ราคาโดยประมาณสำหรับปริมาณเท่ากัน')+' · '+money(option.price)+' · +'+num(option.gain)+' '+
    t('item points','คะแนนอาหาร')+'</p><small>'+nutrients.map(key=>label(key)+' '+num(option.intake[key]-original.nutrition[key])+' '+unit(key)).join(' · ')+
    '</small><p><small>'+esc(option.item.data_status)+' · '+esc(option.item.source_notes)+'</small></p></div>').join(''):
    '<p>'+t('No eligible alternative is available.','ไม่มีเมนูทางเลือกที่ตรงตามเงื่อนไข')+'</p>'))
}
function modal(html){$('panel').innerHTML=html;if(!$('sheet').open)$('sheet').showModal()}
$('close').onclick=()=>$('sheet').close()
$('sheet').onclose=()=>{scanner?.stop();scanner=null;if(!$('sheet').open)closeShare()}
function openBreakdown(){
  const language=thai?'th-TH':'en-GB'
  const {result,points}=totals()
  modal(nutrition({totals:result,points},targets,copy(thai),language,profile))
  $('panel').querySelector('details').open=true
  changed('nutrition')
}
function render(){
  const page=view(), ui=copy(thai)
  document.documentElement.lang=thai?'th':'en'
  document.documentElement.dataset.mode=interfaceMode
  document.documentElement.dataset.theme=theme
  $('close').setAttribute('aria-label',t('Close','ปิด'))
  const day=bangkokDay()
  lastDay=day
  const data={records:records(),byId,targets,thai,profile,day,water:state.water,garden:state.garden}
  const {points}=totals()
  const foodContent=()=>'<div class="hero"><div><h1>'+ui.food+'</h1></div><button class="score" id="score">'+ui.score+'<strong>'+
   (points===null?'—':Math.round(points))+'</strong>'+ui.full+'</button></div>'+
   (theme==='market'?marketScene(thai,marketCategory):'')+
   '<div class="row"><button id="meal">'+t('Meals','มื้ออาหาร')+'</button><button id="grocery">'+t('Groceries','ของชำ')+'</button></div>'+
   '<details class="card catalogue"'+(catalogueOpen?' open':'')+'><summary>'+t('Browse catalogue','เปิดรายการอาหาร')+'</summary><label class="label" for="search">'+t('Search the catalogue','ค้นหารายการอาหาร')+'</label><input type="search" id="search" placeholder="'+t('Dish, product or brand','ชื่ออาหาร สินค้า หรือยี่ห้อ')+'"><div id="results" class="list"></div></details>'+
   '<div class="row"><button type="button" id="browse-swaps" aria-pressed="'+(marketCategory==='swaps')+'">'+ui.swaps+'</button></div>'+chatSection()+'<section class="card"><h2>'+t('Today’s entries','รายการวันนี้')+'</h2><div id="diary"></div></section>'
  const content=page==='food'?foodContent():page==='health'?health({...data,selection:selectedDate,month:calendarMonth}):
    page==='rewards'?floatingGarden(state.garden,day,thai,unlocked):dashboard(data)
  if(page==='rewards')unlocked=[]
  $('app').innerHTML=shell(content+'<p id="save-notice" role="status"></p>',page,thai)
  bindWater();scoreMotion()
  $('language').onclick=()=>{thai=!thai;setSetting('kindeeLanguage',thai?'th':'en');render()}
  $('appearance').onclick=()=>{
    modal(appearance(thai,interfaceMode,theme,profile.name))
    $('panel').querySelectorAll('[data-interface],[data-theme-choice]').forEach(button=>button.onclick=()=>{
      const choice=button.dataset.interface || button.dataset.themeChoice
      if(button.dataset.interface){interfaceMode=choice;setSetting('kindee.interface',choice)}
      else {theme=choice;setSetting('kindee.theme',choice)}
      for(const sibling of button.parentElement.querySelectorAll('button'))sibling.setAttribute('aria-pressed',String(sibling===button))
      render()
    })
  }
  $('app').querySelectorAll('[data-open-share]').forEach(button=>button.onclick=()=>{
    const {points}=totals()
    const result=dayData(data.records,day,byId,targets,profile.ageSupport,profile.weights)
    modal('')
    openShare($('panel'),{thai,theme,template:page==='rewards'?'garden':'daily',score:points,
      status:result.incomplete?ui.incomplete:result.completed?ui.completed:ui.provisional,
      engagement:completedActivities(state.garden,day).length,
      weekly:gardenWeek(state.garden,day).filter(item=>item.count===activities.length).length,
      decorations:state.garden.equipped,water:waterSummary(state.water,day).volume})
  })
  $('app').querySelectorAll('[data-review-nutrition]').forEach(details=>details.ontoggle=()=>{
    if(details.open&&details.dataset.reviewNutrition===bangkokDay())changed('nutrition')
  })
  $('app').querySelectorAll('[data-equipped]').forEach(button=>button.onclick=()=>{
    if(equip(state.garden,button.dataset.equipped)){
      try{state.saveGarden()}catch{storageNotice=wellnessCopy(thai).error}
      render()
      $('app').querySelector('[data-equipped="'+button.dataset.equipped+'"]')?.focus()
      if(storageNotice)$('save-notice').textContent=storageNotice
    }
  })
  if(page==='health'){
    const [year,month]=(calendarMonth||bangkokDay().slice(0,7)).split('-').map(Number)
    const go=(y,m)=>{calendarMonth=new Date(Date.UTC(y,m,1)).toISOString().slice(0,7);render()}
    $('calendar-month').onchange=e=>go(year,Number(e.target.value))
    $('calendar-year').onchange=e=>go(Number(e.target.value),month-1)
    $('calendar-today').onclick=()=>{selectedDate=bangkokDay();calendarMonth=selectedDate.slice(0,7);render()}
    $('app').querySelectorAll('[data-month]').forEach(button=>button.onclick=()=>go(year,month-1+Number(button.dataset.month)))
    $('app').querySelectorAll('[data-day]').forEach(button=>button.onclick=()=>{
      selectedDate=button.dataset.day
      render()
      $('app').querySelector('[aria-pressed=true][data-day]')?.focus()
    })
  }
  if(page!=='food')return
  $(mode).className='active';$('score').onclick=openBreakdown
  $('browse-swaps').onclick=()=>{marketCategory=marketCategory==='swaps'?'':'swaps';catalogueOpen=true;render();$('search').focus()}
  $('app').querySelectorAll('[data-market]').forEach(button=>button.onclick=()=>{
    marketCategory=button.dataset.market;catalogueOpen=true
    if(marketCategory==='packaged') mode='grocery'
    else if(marketCategory!=='swaps') mode='meal'
    render()
    $('search')?.focus()
  })
  $('app').querySelector('.catalogue').ontoggle=e=>{catalogueOpen=e.currentTarget.open}
  $('search').value=searchText
  for(const m of ['meal','grocery'])$(m).onclick=()=>{mode=m;marketCategory='';render()}
  $('search').oninput=()=>{searchText=$('search').value;search()};$('composer').onsubmit=e=>{e.preventDefault();interpret()};$('dictate').onclick=dictate;$('scan').onclick=scan
  $('message').value=unsent[mode]
  $('message').oninput=()=>{unsent[mode]=$('message').value}
  $('message').onkeydown=e=>{
    if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();interpret()}
  }
  drawThread();search();diary()
}
function diary(){
  const rows=today().filter(r=>r.mode===mode)
  $('diary').innerHTML=rows.length?rows.slice().reverse().map(r=>'<div class="entry row between"><div><b>'+esc(byId.has(r.id)?title(byId.get(r.id)):r.name)+'</b><br><small>'+r.qty+' × '+esc(byId.get(r.id)?.serving||t('unscored','ไม่มีคะแนน'))+' · '+(r.at?new Intl.DateTimeFormat(thai?'th-TH':'en-GB',{timeZone:'Asia/Bangkok',timeStyle:'short'}).format(new Date(r.at)):copy(thai).noTime)+'</small></div><button data-edit="'+esc(r.uid)+'">'+t('Edit','แก้ไข')+'</button></div>').join(''):'<p class="muted empty">'+t('Your confirmed entries appear here.','รายการที่ยืนยันจะแสดงที่นี่')+'</p>'
  $('diary').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>start([rows.find(r=>r.uid===b.dataset.edit)]))
}
const pool=()=>mode==='grocery'?items.filter(i=>i.id.startsWith('SP')):items
const names=i=>[i.name,i.thai_name,...i.aliases.split(';')].map(s=>s.trim().toLowerCase()).filter(Boolean)
function search(){
  const q=$('search').value.trim().toLowerCase()
  const matches=pool().filter(i=>marketMatch(i,marketCategory) && (!q || [i.id,...names(i)].some(s=>s.toLowerCase().includes(q)))).slice(0,q?12:3)
  $('results').innerHTML=matches.map(i=>'<button class="result" data-id="'+i.id+'"><span><b>'+esc(title(i))+'</b><small>'+esc(thai?i.name:i.thai_name)+' · '+esc(i.serving)+'</small></span><span class="price">'+money(i.price_thb)+' ＋</span></button>').join('') || '<p>'+t('No matches. Use the text entry to save an unscored item.','ไม่พบรายการ พิมพ์ชื่อเพื่อบันทึกแบบไม่มีคะแนน')+'</p>'
  $('results').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>marketCategory==='swaps'?openSwaps(b.dataset.id):start([{id:b.dataset.id,qty:1}]))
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
    const draft=m.entries?.length?m.entries.every(e=>saved.has(e.uid))?'<small>'+t('Saved to diary','บันทึกแล้ว')+'</small>':'<button data-review="'+i+'">'+t('Review entry','ตรวจสอบรายการ')+' →</button>':''
    return '<article class="turn '+(assistant?'assistant':'user')+'"><small>'+ (assistant?'KinDee':t('You','คุณ'))+'</small><div class="bubble">'+body+draft+'</div></article>'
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
    const res=await fetch('/api/interpret',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message,mode:context,history:previous,totals:totals().scoringTotals}),signal:AbortSignal.timeout(50000)})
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
  if(mode===context&&view()==='food')drawThread()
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
  draftTime=entries[0]?.day&&!entries[0].at?entries[0].day:new Date(instant.getTime()-instant.getTimezoneOffset()*60000).toISOString().slice(0,16)
  review(note)
}
function review(note){
  modal('<h2>'+t('Review entry','ตรวจสอบรายการ')+'</h2>'+(note?'<p class="note">'+esc(note)+'</p>':'')+draft.map((d,index)=>{
    const i=byId.get(d.id),best=i && !['unsupported','child'].includes(profile.ageSupport) && alternatives(i)[0]
    return '<div class="entry"><b>'+esc(i?title(i):d.name)+'</b><p class="muted">'+esc(i?i.serving+' · '+money(i.price_thb)+' · '+i.data_status:t('Unscored entry','รายการไม่มีคะแนน'))+'</p><label>'+t('Servings','จำนวนหน่วยบริโภค')+' <input type="number" min=".01" max="100" step="any" data-qty="'+index+'" value="'+d.qty+'"></label>'+(best?'<details data-review-swap><summary>'+t('Compare a swap','ดูตัวเลือกอื่น')+'</summary><p><b>'+esc(title(best.item))+'</b> · '+money(best.price)+' · +'+num(best.gain)+' '+t('item points','คะแนนอาหาร')+'</p><small>'+t('Equivalent serving','หน่วยเท่ากัน')+' · '+label('sodium')+' '+num(best.intake.sodium-i.nutrition.sodium)+' mg · '+label('total_sugar')+' '+num(best.intake.total_sugar-i.nutrition.total_sugar)+' g</small></details>':'')+(i?'<details><summary>'+t('Source','ที่มา')+'</summary>'+esc(i.source_notes)+'</details>':'')+'</div>'
  }).join('')+'<label class="label">'+(draftTime.length===10?t('Consumption date','วันที่รับประทาน'):t('Time (device local)','เวลาในเครื่อง'))+' <input id="when" type="'+(draftTime.length===10?'date':'datetime-local')+'" value="'+draftTime+'"></label><p id="error" role="status"></p><div class="row"><button class="primary" id="save">'+t('Confirm and save','ยืนยันและบันทึก')+'</button>'+(records().some(r=>r.uid===draft[0].uid)?'<button id="remove">'+t('Remove entry','ลบรายการ')+'</button>':'')+'</div>')
  $('panel').querySelectorAll('[data-review-swap]').forEach(details=>details.ontoggle=()=>{if(details.open)changed('swap')})
  $('save').onclick=()=>{
    if(reviewed)return
    const requested=$('when').value
    const dateOnly=$('when').type==='date'
    const at=new Date(requested)
    const qs=[...$('panel').querySelectorAll('[data-qty]')].map(el=>el.valueAsNumber)
    if(!Number.isFinite(at.getTime())||qs.some(q=>!(q>0&&q<=100))){$('error').textContent=t('Check the time and servings.','ตรวจสอบเวลาและจำนวน');return}
    const ids=new Set(draft.map(d=>d.uid))
    const next=records().filter(r=>!ids.has(r.uid)).concat(draft.map((d,j)=>({...d,qty:qs[j],mode,...(dateOnly?{day:requested,at:undefined}:{day:undefined,at:at.toISOString()})})))
    try{writeDiary(window.localStorage,next)}catch{$('error').textContent=t('Diary storage is unavailable.','ไม่สามารถบันทึกสมุดอาหารได้');return}reviewed=true;if(mode==='meal')changed('meal');$('sheet').close();render()
  }
  if($('remove'))$('remove').onclick=()=>{try{writeDiary(window.localStorage,records().filter(r=>r.uid!==draft[0].uid))}catch{$('error').textContent=t('Diary storage is unavailable.','ไม่สามารถบันทึกสมุดอาหารได้');return}$('sheet').close();render()}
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
setInterval(()=>{if(lastDay!==bangkokDay()&&!$('sheet').open)render()},10000)
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0)})
render()
