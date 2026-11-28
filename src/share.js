import { bouquetSvg } from './bouquet.js'
import { elephant, heart, lotus, boat } from './art.js'

export const formats = { story:1920, feed:1350 }
const templates = ['daily','garden','weekly']
const fields = ['brand','bouquet','score','engagement','weekly','garden','elephant','decorations','message','theme','water']
const en = { title:'Create share card', daily:'Daily Nutrition', garden:'My Floating Garden', weekly:'Weekly Journey', story:'Instagram Story · 9:16', feed:'Instagram feed · 4:5', template:'Template', format:'Format', options:'Include on the card', preview:'Exact PNG preview', download:'Download PNG', share:'Share image', fallback:'Download the PNG to share in your preferred app.', loading:'Preparing image…', error:'Could not create or share the image. Try downloading it.', brand:'KinDee branding', bouquet:'Thai bouquet and score status', score:'Numerical nutrition score', engagement:'Daily engagement heart', elephant:'Elephant', decorations:'Equipped decorations', message:'Encouraging message', theme:'Current visual theme', water:'Hydration', encouragement:'Small steps, good things grow.', missing:'No score recorded', hearts:'hearts this week', waterLabel:'Water logged', labels:'Daily engagement' }
const th = { title:'สร้างการ์ดแชร์', daily:'โภชนาการวันนี้', garden:'สวนลอยน้ำของฉัน', weekly:'เส้นทางรายสัปดาห์', story:'Instagram สตอรี่ · 9:16', feed:'Instagram โพสต์ · 4:5', template:'รูปแบบการ์ด', format:'ขนาด', options:'เลือกข้อมูลบนการ์ด', preview:'ตัวอย่างไฟล์ PNG', download:'ดาวน์โหลด PNG', share:'แชร์รูปภาพ', fallback:'ดาวน์โหลด PNG แล้วแชร์ในแอปที่ต้องการ', loading:'กำลังเตรียมรูปภาพ…', error:'สร้างหรือแชร์รูปภาพไม่ได้ ลองดาวน์โหลดดู', brand:'แบรนด์กินดี', bouquet:'ช่อดอกไม้ไทยและสถานะคะแนน', score:'ตัวเลขคะแนนโภชนาการ', engagement:'หัวใจกิจกรรมวันนี้', elephant:'ช้างน้อย', decorations:'ของตกแต่งที่แสดงในสวน', message:'ข้อความให้กำลังใจ', theme:'ธีมที่เลือกอยู่', water:'น้ำดื่ม', encouragement:'ก้าวเล็ก ๆ ทำให้สิ่งดี ๆ เติบโต', missing:'ไม่มีคะแนนที่บันทึก', hearts:'หัวใจในสัปดาห์นี้', waterLabel:'น้ำดื่มที่บันทึก', labels:'กิจกรรมวันนี้' }

export function shareModel(source, options) {
  const selected = options.fields
  return {
    template:templates.includes(options.template)?options.template:'daily',
    height:formats[options.format] || formats.story,
    thai:Boolean(source.thai),
    brand:selected.includes('brand'),
    bouquet:selected.includes('bouquet') ? { value:source.score, status:source.status } : null,
    score:selected.includes('score') ? { value:source.score, status:source.status } : null,
    engagement:selected.includes('engagement') ? source.engagement : null,
    weekly:selected.includes('weekly') ? source.weekly : null,
    garden:selected.includes('garden'),
    elephant:selected.includes('elephant'),
    decorations:selected.includes('decorations') ? ['lotus','crown','boat','bloom'].filter(id=>source.decorations?.[id]) : [],
    message:selected.includes('message'),
    theme:selected.includes('theme') && source.theme==='market'?'market':'garden',
    water:selected.includes('water') ? source.water : null,
  }
}

function image(svg) {
  return new Promise((resolve,reject)=>{
    const asset = new Image()
    asset.onload=()=>resolve(asset)
    asset.onerror=reject
    asset.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))
  })
}

export async function renderSharePng(model) {
  await document.fonts?.ready
  const t = model.thai?th:en
  const canvas = document.createElement('canvas')
  canvas.width=1080
  canvas.height=model.height
  const ctx=canvas.getContext('2d')
  if (!ctx) throw Error('Canvas unavailable')
  const panel = model.theme==='market'?'#d2e8dc':model.template==='weekly'?'#f2e4d2':'#e6edda'
  ctx.fillStyle='#f8f3e7'
  ctx.fillRect(0,0,1080,model.height)
  ctx.fillStyle=panel
  ctx.beginPath()
  ctx.roundRect(48,48,984,model.height-96,48)
  ctx.fill()
  ctx.strokeStyle='#73978255'
  ctx.lineWidth=2
  for(let y=135;y<model.height-80;y+=105){
    for(let x=106;x<980;x+=105){
      ctx.beginPath()
      ctx.moveTo(x,y-24);ctx.quadraticCurveTo(x+6,y-7,x+24,y);ctx.quadraticCurveTo(x+6,y+7,x,y+24)
      ctx.quadraticCurveTo(x-6,y+7,x-24,y);ctx.quadraticCurveTo(x-6,y-7,x,y-24);ctx.stroke()
    }
  }
  const font='"Noto Sans Thai","Leelawadee UI",Thonburi,system-ui,sans-serif'
  function text(value,y,size,weight=600,color='#20372d') {
    ctx.font=weight+' '+size+'px '+font
    ctx.textAlign='center'
    ctx.fillStyle=color
    ctx.fillText(value,540,y,880)
  }
  const scale=model.height/1350
  if(model.brand)text(model.thai?'กินดี · KinDee':'KinDee',155*scale,53,850,'#285e41')
  text(t[model.template],240*scale,65,850)
  const nutrition = model.bouquet || model.score
  const hasScore = Number.isFinite(nutrition?.value)
  if(model.score)text(hasScore?new Intl.NumberFormat(model.thai?'th-TH':'en-GB',{maximumFractionDigits:2}).format(nutrition.value)+'/100':'—',715*scale,69,850)
  if(nutrition)text(hasScore?nutrition.status:t.missing,(model.score?774:733)*scale,34,750,'#285e41')
  if(model.garden){
    ctx.fillStyle='#9bcabe'
    ctx.beginPath();ctx.ellipse(540,851*scale,395,51,0,0,Math.PI*2);ctx.fill()
    ctx.strokeStyle='#548f85';ctx.lineWidth=3
    for(let line=0;line<3;line++){
      ctx.beginPath();ctx.moveTo(242, (831+line*17)*scale);ctx.quadraticCurveTo(540,(851+line*17)*scale,838,(831+line*17)*scale);ctx.stroke()
    }
  }
  const files = []
  if(model.bouquet) {
    const width = Math.min(740,580*Math.sqrt(scale))
    files.push([bouquetSvg(model.bouquet.value,'share-bouquet'),(1080-width)/2,258*scale,width,width*430/640])
  }
  if(model.elephant) {
    const [x,y,w,h] = model.bouquet?[755,630,224,172]:[380,model.score?420:460,320,246]
    files.push([elephant(model.decorations.includes('crown')),x,y*scale,w,h])
  }
  if(model.decorations.includes('boat')) files.push([boat(0,true), 675, 768*scale, 190, 126])
  if(model.decorations.some(item=>item==='lotus'||item==='bloom')) files.push([lotus(false,model.decorations.includes('bloom')?3:1), 222, 760*scale, 130, 130])
  if(model.engagement!==null)files.push([heart(model.engagement/3), 306, 912*scale, 98, 98])
  if(model.weekly!==null)files.push([lotus(false,model.weekly>=7?3:model.weekly>=3?2:model.weekly?1:0), 674, 912*scale, 98, 98])
  await Promise.all(files.map(async ([svg,x,y,w,h])=>{const picture=await image(svg);return [picture,x,y,w,h]})).then(assets=>assets.forEach(args=>ctx.drawImage(...args)))
  if(model.engagement!==null){ctx.textAlign='center';ctx.fillStyle='#20372d';ctx.font='650 27px '+font;ctx.fillText(t.labels+' '+model.engagement+'/3',355,1035*scale,320)}
  if(model.weekly!==null){ctx.textAlign='center';ctx.fillStyle='#20372d';ctx.font='650 27px '+font;ctx.fillText(model.weekly+'/7 '+t.hearts,725,1035*scale,320)}
  if(model.water!==null)text(t.waterLabel+' · '+model.water+(model.thai?' มล.':' ml'),1118*scale,34)
  if(model.message)text(t.encouragement,1225*scale,42,750,'#285e41')
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG unavailable')),'image/png'))
}

let cleanup
export function closeShare() { cleanup?.(); cleanup=undefined }
export function openShare(panel, source) {
  closeShare()
  const t=source.thai?th:en
  panel.innerHTML=`<h2>${t.title}</h2><form class="share-form"><label>${t.template}<select name="template">${templates.map(id=>`<option value="${id}">${t[id]}</option>`).join('')}</select></label>
    <label>${t.format}<select name="format"><option value="story">${t.story}</option><option value="feed">${t.feed}</option></select></label>
    <fieldset><legend>${t.options}</legend>${fields.map(id=>`<label><input type="checkbox" name="fields" value="${id}" ${['brand','bouquet','elephant','message'].includes(id)?'checked':''}>${t[id]}</label>`).join('')}</fieldset></form>
    <p class="share-status" role="status"></p><img class="share-preview" alt="${t.preview}" hidden>
    <div class="row"><button type="button" data-download disabled>${t.download}</button><button type="button" data-native hidden>${t.share}</button></div><small>${t.fallback}</small>`
  const form=panel.querySelector('form')
  form.template.value=source.template
  if(source.template==='garden')form.querySelector('[value="garden"][type="checkbox"]').checked=true
  const preview=panel.querySelector('img'), status=panel.querySelector('.share-status')
  const download=panel.querySelector('[data-download]'), native=panel.querySelector('[data-native]')
  let revision=0, url, file
  cleanup=()=>{revision++;if(url)URL.revokeObjectURL(url)}
  function exportName() { return 'kindee-'+form.template.value+'-'+form.format.value+'.png' }
  async function refresh() {
    const current=++revision
    download.disabled=true
    native.hidden=true
    preview.hidden=true
    status.textContent=t.loading
    const options=new FormData(form)
    try {
      const blob=await renderSharePng(shareModel(source,{template:options.get('template'),format:options.get('format'),fields:options.getAll('fields')}))
      if(current!==revision)return
      if(url)URL.revokeObjectURL(url)
      url=URL.createObjectURL(blob)
      file=new File([blob],exportName(),{type:'image/png'})
      preview.src=url
      preview.hidden=false
      download.disabled=false
      if(navigator.share&&navigator.canShare?.({files:[file]}))native.hidden=false
      status.textContent=''
    } catch { if(current===revision)status.textContent=t.error }
  }
  download.onclick=()=>{
    if(!url||download.disabled)return
    const link=document.createElement('a')
    link.href=url
    link.download=file.name
    link.click()
  }
  native.onclick=async()=>{
    try { await navigator.share({files:[file]}) }
    catch(error){if(error.name!=='AbortError')status.textContent=t.error}
  }
  form.onchange=refresh
  refresh()
}
