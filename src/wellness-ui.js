import { boat, elephant, heart, lotus } from './art.js'
import { activities, completedActivities, gardenWeek, milestones, waterSummary } from './wellness-state.js'

export const wellnessCopy = thai => thai ? {
  hydration:'บันทึกน้ำดื่ม', size:'ขนาดแก้ว (มล.)', goal:'เป้าหมาย (มล. ถ้าต้องการ)', settings:'ตั้งค่าน้ำดื่ม', save:'บันทึก', plus:'เพิ่มน้ำหนึ่งแก้ว', minus:'ลบน้ำหนึ่งแก้ว',
  glasses:'แก้ว', ml:'มล.', optional:'เว้นว่างได้', noWater:'ยังไม่ได้บันทึกน้ำดื่ม', error:'บันทึกไม่ได้ โปรดลองอีกครั้ง', garden:'สวนลอยน้ำของฉัน', heart:'หัวใจกิจกรรมวันนี้',
  weekly:'ดอกบัวประจำสัปดาห์', complete:'เสร็จแล้ว', remaining:'ยังเหลือ', meal:'ยืนยันมื้ออาหาร', nutrition:'ดูรายละเอียดสารอาหาร', swap:'สำรวจเมนูทางเลือก',
  lotus:'ดอกบัวแรก', crown:'มงกุฎช้างน้อย', boat:'เรือตลาดน้ำ', bloom:'ดอกบัวบานเต็มที่', locked:'ยังล็อก', unlocked:'ปลดล็อกแล้ว', show:'แสดงในสวน', hide:'ซ่อนจากสวน',
  next:'รางวัลถัดไป', all:'ปลดล็อกครบแล้ว', hearts:'หัวใจครบ', celebration:'ปลดล็อกรางวัลใหม่', share:'สร้างการ์ดแชร์', noEngagement:'ยังไม่มีกิจกรรมในวันนี้',
} : {
  hydration:'Water log', size:'Glass size (ml)', goal:'Personal goal (ml, optional)', settings:'Water settings', save:'Save', plus:'Add one glass', minus:'Remove one glass',
  glasses:'glasses', ml:'ml', optional:'Leave blank if you prefer', noWater:'No water logged', error:'Could not save. Please try again.', garden:'My Floating Garden', heart:'Daily engagement heart',
  weekly:'Weekly lotus', complete:'Completed', remaining:'Remaining', meal:'Confirm a meal', nutrition:'Review the nutrition breakdown', swap:'Explore a food recommendation',
  lotus:'First lotus', crown:'Elephant crown', boat:'Floating Market boat', bloom:'Full lotus bloom', locked:'Locked', unlocked:'Unlocked', show:'Show in garden', hide:'Hide from garden',
  next:'Next milestone', all:'All milestones unlocked', hearts:'completed hearts', celebration:'New garden reward unlocked', share:'Create share card', noEngagement:'No activities recorded for this date',
}

export function hydration(water, day, thai, editable = false) {
  const t = wellnessCopy(thai)
  const { count, volume, size, goal } = waterSummary(water,day)
  const fmt = new Intl.NumberFormat(thai?'th-TH':'en-GB')
  const fraction = goal ? Math.min(1,volume/goal) : count/(count+1)
  const amount = fmt.format(volume) + ' ' + t.ml
  const percentage = goal ? fmt.format(Math.round(volume/goal*100)) : null
  const comparison = goal ? amount+' / '+fmt.format(goal)+' '+t.ml+' · '+percentage+'%' : ''
  return `<section class="card water-card"><h2>${t.hydration}</h2>${editable ? `
    <div class="water-control"><button type="button" aria-label="${t.minus}" data-water="-1" ${count ? '' : 'disabled'}>−</button>
      <svg viewBox="0 0 140 140" aria-hidden="true"><defs><clipPath id="water-glass"><path d="M27 18h86l-13 107H40Z"/></clipPath></defs>
        <path d="M27 18h86l-13 107H40Z" fill="#e7f5f5"/><g clip-path="url(#water-glass)"><g class="glass-fill" style="transform:translateY(${109*(1-fraction)}px)"><path d="M25 28q22-10 45 0t47 0v103H25Z" fill="#6ac4dc"/><path d="M29 33q22-10 42 0t43 0" fill="none" stroke="#a8eff1" stroke-width="3"/></g></g>
        <path d="M27 18h86l-13 107H40Z" fill="none" stroke="#29647d" stroke-width="3" stroke-linejoin="round"/><path d="M38 30l8 60" stroke="white" opacity=".85" stroke-width="4" stroke-linecap="round"/></svg>
      <button type="button" aria-label="${t.plus}" data-water="1">+</button></div>` : ''}
    <p class="water-value" aria-live="polite"><strong>${fmt.format(count)}</strong> ${t.glasses} · ${amount}</p>
    ${!editable && !count ? `<p><small>${t.noWater}</small></p>` : ''}
    ${editable && goal ? `<div class="water-progress" role="progressbar" aria-label="${t.goal}" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(volume,goal)}" aria-valuetext="${comparison}"><span class="water-progress-fill" style="transform:scaleX(${fraction})"></span></div><small>${comparison}</small>` : ''}
    ${editable ? `<details data-water-settings><summary>${t.settings}</summary><form id="water-settings" class="water-settings"><label>${t.size}<input name="size" type="number" min="1" max="9007199254740991" step="1" value="${size}" required></label>
    <label>${t.goal}<input name="goal" type="number" min="1" max="9007199254740991" step="1" value="${goal ?? ''}" placeholder="${t.optional}"></label><button type="submit">${t.save}</button></form></details>` : ''}</section>`
}

export function shareButton(thai) {
  return `<button type="button" data-open-share>${wellnessCopy(thai).share}</button>`
}

export function dailyHeart(garden, day, thai, historical = false) {
  const t = wellnessCopy(thai)
  const done = completedActivities(garden,day)
  return `<section class="card garden-activity"><h2>${t.heart}</h2>${heart(done.length/activities.length,'engagement',day)}
    <p><strong>${done.length}/${activities.length}</strong> · ${done.length === activities.length ? t.complete : t.remaining}</p>
    ${historical && !done.length ? `<p>${t.noEngagement}</p>` : `<ul>${activities.map(key=>`<li><span>${t[key]}</span><small data-done="${done.includes(key)}">${done.includes(key)?t.complete:t.remaining}</small></li>`).join('')}</ul>`}</section>`
}

export function lotusProgress(garden,day,thai) {
  const t = wellnessCopy(thai)
  const count = gardenWeek(garden,day).filter(item=>item.count===activities.length).length
  return `<section class="card garden-activity"><h2>${t.weekly}</h2>${lotus(false,count>=7?3:count>=3?2:count>=1?1:0)}
  <p><strong>${count}/7</strong> ${t.hearts}</p></section>`
}

export function gardenScene(garden) {
  const on = garden.equipped
  return `<div class="floating-garden"><svg class="garden-water" viewBox="0 0 660 285" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <path d="M0 152q168-54 330 0t330-8v141H0Z" fill="#90c8bd"/><path d="M0 208q120-28 270-12t390-12M28 239q143-20 270 0t323-6M197 266q88-15 216-4" fill="none" stroke="#548f85" stroke-width="3"/>
    <path d="M47 170q25-90 6-125m0 15Q26 24 7 53m45 11q31-58 58-26m485 146q-32-83-12-129m-4 28q30-57 65-23m-63 6q-33-51-59-18" fill="none" stroke="#4e7854" stroke-width="9" stroke-linecap="round"/>
    <circle cx="476" cy="62" r="29" fill="#f4cd71"/></svg>
    <div class="garden-elephant">${elephant(Boolean(on.crown))}</div>${on.lotus||on.bloom?`<div class="garden-lotus">${lotus(false,on.bloom?3:1)}</div>`:''}
    ${on.boat?`<div class="garden-boat">${boat(0,true)}</div>`:''}</div>`
}

export function floatingGarden(garden, day, thai, unlocked = []) {
  const t = wellnessCopy(thai)
  const locale = thai?'th-TH':'en-GB'
  const days = gardenWeek(garden,day)
  const weekday = new Intl.DateTimeFormat(locale,{weekday:'short',timeZone:'UTC'})
  const next = milestones.find(item=>!garden.earned.includes(item.id))
  return `<div class="row between"><h1>${t.garden}</h1>${shareButton(thai)}</div>
    ${unlocked.length ? `<p class="garden-celebration" role="status">${t.celebration} · ${unlocked.map(id=>t[id]).join(' · ')}</p>` : ''}
    ${gardenScene(garden)}<div class="dashboard-grid">${dailyHeart(garden,day,thai)}${lotusProgress(garden,day,thai)}</div>
    <section class="card"><h2>${t.weekly}</h2><ol class="reward-week">${days.map(item=>{
      const name = weekday.format(new Date(item.date+'T00:00:00Z'))
      return `<li aria-label="${name} · ${item.count}/${activities.length}">${name}${heart(item.count ? item.count/activities.length : null,'engagement','week-'+item.date)}</li>`
    }).join('')}</ol><p>${next ? t.next+' · '+t[next.id]+' · '+next.count+' '+t.hearts : t.all}</p></section>
    <section class="card"><ul class="garden-collection">${milestones.map(({id,count})=>`<li><span><strong>${t[id]}</strong><small>${count} ${t.hearts} · ${garden.earned.includes(id)?t.unlocked:t.locked}</small></span>
    ${garden.earned.includes(id)?`<button type="button" data-equipped="${id}" aria-pressed="${Boolean(garden.equipped[id])}">${garden.equipped[id]?t.hide:t.show}</button>`:''}</li>`).join('')}</ul></section>`
}
