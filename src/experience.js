import { bouquetSvg } from './bouquet.js'
import { referenceKinds } from './reference-kinds.js'
import { bangkokDay } from './rules.js'
import { dayData, displayNutrients, units } from './experience-data.js'
import { elephant, lotus, boat, heart } from './art.js'
import { dailyHeart, hydration, lotusProgress, shareButton, wellnessCopy } from './wellness-ui.js'

const en = {
  home:'Home', food:'Food', health:'Health', rewards:'Rewards', settings:'Appearance', mode:'Interface', theme:'Theme',
  classic:'Classic', playful:'Playful', garden:'Lotus Garden', market:'Floating Market', welcome:'A little better, one meal at a time',
  guide:'Explore familiar Thai food and see what you’ve logged.', log:'Log a meal', score:'Daily nutrition score', provisional:'Provisional',
  incomplete:'Incomplete', completed:'Completed', noScore:'No score yet', logForBouquet:'Log a meal to grow your bouquet.', bouquetInfo:'Flower growth reflects the app score. It is not a clinical assessment.', scoringInfo:'How scoring works', period:'Seven nutrients from confirmed meals · default Thai references',
  focus:'Nutrition focus', full:'All nutrients', unavailable:'Unavailable', estimate:'Estimated nutrition', confirmed:'Confirmed meals',
  noMeals:'No confirmed meals for this date.', noTime:'Time unavailable', source:'Source', ref:'Thai reference', limit:'Upper reference', target:'Intake target', history:'Score history', yesterday:'Yesterday', week:'Last 7 days', lastMonth:'Last 30 days', included:'days with scores', unscored:'Unscored entry',
  featured:'A familiar swap', explore:'Explore food swaps', itemGain:'Item-score gain', price:'Equivalent-serving estimated price', noSwap:'Log a meal to see eligible alternatives.',
  meals:'Prepared meals', drinks:'Drinks', desserts:'Snacks & desserts', packaged:'Packaged products', swaps:'Food swaps', all:'All foods',
  marketHelp:'Choose a boat to explore the catalogue.', date:'Selected date', previous:'Previous month', next:'Next month', today:'Today', month:'Month', year:'Year',
  legend:'Red fill shows the daily nutrition score. A neutral outline means no score. A dotted border marks a provisional score.',
  noHistory:'Movement and engagement history are unavailable.', demo:'Demo rewards', heart:'Daily engagement heart', lotus:'Weekly lotus',
  activities:'2 of 3 sample activities', hearts:'3 of 7 sample hearts', growing:'Growing', cosmetics:'Cosmetics preview', engagementWeek:'Sample engagement history', done:'Completed', remaining:'Remaining',
  accessory:'Elephant accessory', colour:'Lotus colour', boat:'Market decoration', rewardNote:'Sample progress only. This screen does not grant rewards.',
  diary:'Open food diary', profile:'Profile', profileUnavailable:'Profile registration is awaiting the shared profile service.',
  sodium:'Sodium', sugarNote:'The catalogue reports total sugar. Added and free sugar are unavailable.', added_sugar:'Added sugar', free_sugar:'Free sugar', total_sugar:'Total sugar', protein:'Protein', dietary_fibre:'Fibre', carbohydrate:'Carbohydrates', total_fat:'Total fat',
  saturated_fat:'Saturated fat', cholesterol:'Cholesterol', energy:'Energy', potassium:'Potassium',
}
const th = {
  home:'หน้าหลัก', food:'อาหาร', health:'สุขภาพ', rewards:'รางวัล', settings:'รูปแบบการแสดงผล', mode:'โหมด', theme:'ธีม',
  classic:'คลาสสิก', playful:'สดใส', garden:'สวนบัว', market:'ตลาดน้ำ', welcome:'ค่อย ๆ ดีขึ้น ทีละมื้อ',
  guide:'สำรวจอาหารไทยที่คุ้นเคยและดูมื้อที่คุณบันทึก', log:'บันทึกมื้ออาหาร', score:'คะแนนโภชนาการรายวัน', provisional:'เบื้องต้น',
  incomplete:'ข้อมูลไม่ครบ', completed:'เสร็จสมบูรณ์', noScore:'ยังไม่มีคะแนน', logForBouquet:'บันทึกมื้ออาหารเพื่อให้ช่อดอกไม้เติบโต', bouquetInfo:'การเติบโตของดอกไม้แสดงคะแนนของแอป ไม่ใช่การประเมินทางการแพทย์', scoringInfo:'วิธีคำนวณคะแนน', period:'สารอาหาร 7 ชนิดจากมื้อที่ยืนยันแล้ว · ค่าอ้างอิงไทยทั่วไป',
  focus:'สารอาหารที่ควรติดตาม', full:'สารอาหารทั้งหมด', unavailable:'ไม่มีข้อมูล', estimate:'ค่าประมาณทางโภชนาการ', confirmed:'มื้ออาหารที่ยืนยันแล้ว',
  noMeals:'ไม่มีมื้ออาหารที่ยืนยันในวันนี้', noTime:'ไม่มีข้อมูลเวลา', source:'ที่มา', ref:'ค่าอ้างอิงไทย', limit:'ค่าอ้างอิงสูงสุด', target:'เป้าหมายการบริโภค', history:'ประวัติคะแนน', yesterday:'เมื่อวาน', week:'7 วันที่ผ่านมา', lastMonth:'30 วันที่ผ่านมา', included:'วันที่มีคะแนน', unscored:'รายการไม่มีคะแนน',
  featured:'เมนูทางเลือกที่คุ้นเคย', explore:'สำรวจเมนูทางเลือก', itemGain:'คะแนนอาหารที่เพิ่มขึ้น', price:'ราคาโดยประมาณสำหรับปริมาณเท่ากัน', noSwap:'บันทึกมื้ออาหารเพื่อดูเมนูทางเลือก',
  meals:'อาหารปรุงสำเร็จ', drinks:'เครื่องดื่ม', desserts:'ขนมและของหวาน', packaged:'อาหารบรรจุห่อ', swaps:'เมนูทางเลือก', all:'อาหารทั้งหมด',
  marketHelp:'เลือกเรือเพื่อค้นหาอาหารในหมวดนั้น', date:'วันที่เลือก', previous:'เดือนก่อน', next:'เดือนถัดไป', today:'วันนี้', month:'เดือน', year:'ปี',
  legend:'สีแดงแสดงคะแนนโภชนาการ หัวใจขอบสีเทาหมายถึงไม่มีคะแนน ขอบเส้นประคือคะแนนเบื้องต้น',
  noHistory:'ไม่มีประวัติการเคลื่อนไหวและกิจกรรม', demo:'รางวัลตัวอย่าง', heart:'หัวใจกิจกรรมประจำวัน', lotus:'ดอกบัวประจำสัปดาห์',
  activities:'กิจกรรมตัวอย่าง 2 จาก 3', hearts:'หัวใจตัวอย่าง 3 จาก 7', growing:'กำลังเติบโต', cosmetics:'ตัวอย่างของตกแต่ง', engagementWeek:'ประวัติกิจกรรมตัวอย่าง', done:'ทำแล้ว', remaining:'ยังเหลือ',
  accessory:'เครื่องประดับช้าง', colour:'สีดอกบัว', boat:'ของตกแต่งตลาด', rewardNote:'ข้อมูลความคืบหน้าตัวอย่าง หน้านี้ไม่มีการมอบรางวัล',
  diary:'เปิดสมุดบันทึกอาหาร', profile:'โปรไฟล์', profileUnavailable:'กำลังรอระบบโปรไฟล์สำหรับการสมัครสมาชิก',
  sodium:'โซเดียม', sugarNote:'ฐานข้อมูลระบุน้ำตาลทั้งหมด ไม่มีข้อมูลน้ำตาลเติมและน้ำตาลอิสระ', added_sugar:'น้ำตาลเติม', free_sugar:'น้ำตาลอิสระ', total_sugar:'น้ำตาลทั้งหมด', protein:'โปรตีน', dietary_fibre:'ใยอาหาร', carbohydrate:'คาร์โบไฮเดรต', total_fat:'ไขมันทั้งหมด',
  saturated_fat:'ไขมันอิ่มตัว', cholesterol:'คอเลสเตอรอล', energy:'พลังงาน', potassium:'โพแทสเซียม',
}
export const categories = ['meals','drinks','desserts','packaged','swaps']
export const copy = thai => thai ? th : en
export const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))
const number = (value, locale) => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)
const dayISO = date => date.toISOString().slice(0,10)
function shiftDay(day, delta) {
  const date = dateOf(day)
  date.setUTCDate(date.getUTCDate() + delta)
  return dayISO(date)
}
function dateOf(day) { return new Date(day + 'T00:00:00Z') }

export function shell(content, view, thai) {
  const t = copy(thai)
  return `<header class="shell-head"><a class="logo" href="#home">Kin<i>Dee</i> <span lang="th">กินดี</span></a>
  <div class="row"><button id="language" type="button">${thai ? 'English' : 'ไทย'}</button><button id="appearance" type="button">${t.settings}</button></div></header>
  <nav class="site-nav" aria-label="${thai ? 'เมนูหลัก' : 'Main navigation'}">${['home','food','health','rewards'].map(key => `<a href="#${key}" ${view === key ? 'aria-current="page"' : ''}>${key==='rewards'?wellnessCopy(thai).garden:t[key]}</a>`).join('')}</nav>
  <main id="content">${content}</main>`
}

export function appearance(thai, mode, theme, profileName, showProfile = true) {
  const t = copy(thai)
  return `<h2>${t.settings}</h2>
    <fieldset class="appearance-options"><legend>${t.mode}</legend>
    ${['classic','playful'].map(value=>`<button type="button" data-interface="${value}" aria-pressed="${value===mode}">${value==='playful'?elephant():heart(0.66)}<strong>${t[value]}</strong></button>`).join('')}</fieldset>
    <fieldset class="appearance-options"><legend>${t.theme}</legend>
    ${['garden','market'].map(value=>`<button type="button" data-theme-choice="${value}" aria-pressed="${value===theme}">${value==='market'?boat(0):lotus()}<strong>${t[value]}</strong></button>`).join('')}</fieldset>
    ${showProfile?`<h3>${t.profile}</h3><p>${profileName ? escape(profileName) : t.profileUnavailable}</p>`:''}`
}

export function marketScene(thai, selected) {
  const t = copy(thai)
  return `<section class="market card"><svg class="market-water" viewBox="0 0 460 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 104q115-20 230 0t230 0v46H0Z" fill="#8ec1b9"/><path d="M0 122q115-17 230 0t230 0M75 141q38-9 102-4m81 4q44-9 120-4" fill="none" stroke="#5b9a90" stroke-width="2"/><path d="M32 102Q58 69 42 37m0 13Q22 20 7 42m36 4q25-34 43-14m342 70q-28-33-11-65m-2 11q18-37 40-15m-40 10q-20-31-39-12" fill="none" stroke="#477951" stroke-width="5" stroke-linecap="round"/></svg><div class="market-intro"><div><h2>${t.market}</h2><p>${t.marketHelp}</p></div>${elephant()}</div><div class="boats">${categories.map((category, index) =>
    `<button type="button" data-market="${category}" aria-pressed="${category === selected}">${boat(index)}${t[category]}</button>`).join('')}</div>
    ${selected ? `<button type="button" data-market="">${t.all}</button>` : ''}</section>`
}

function scoreCard(data, t, locale, period, home = false) {
  const value = data.points
  const status = value === null || data.incomplete ? t.incomplete : data.completed ? t.completed : t.provisional
  if(home)return `<section class="card score-card home-score"><div><small>${period} · ${status}</small><h2>${t.score}</h2></div>
    <div class="bouquet-display" ${value===null?'':`data-bouquet-score="${value}" role="meter" aria-label="${t.score}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"`}>
      ${bouquetSvg(value)}<div class="bouquet-score" aria-hidden="true">${value===null?'—':number(value,locale)}<small>/100</small></div>
    </div>${value===null?`<p><a href="#food">${t.logForBouquet}</a></p>`:''}</section>`
  const shown = value === null ? '—' : number(Math.round(value),locale)
  return `<section class="card score-card"><div><small>${period} · ${status}</small><h2>${t.score}</h2></div>
    <div class="watch-score" ${value === null ? 'aria-hidden="true"' : `role="meter" aria-label="${t.score}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"`}>
    <svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="101" pathLength="100"/>
    ${value>0?`<circle class="watch-arc" cx="120" cy="120" r="101" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100-value}" data-value="${value}"/>`:''} </svg>
    <span>${shown}<small>/100</small></span></div><p>${value === null ? t.noScore : t.period}</p></section>`
}

export function nutrition(data, targets, t, locale, profile = {}, day) {
  const priorities = Array.isArray(profile.priorities) ? profile.priorities.filter(key => displayNutrients.includes(key)) : ['sodium','total_sugar','protein']
  const refs = !['unsupported','child'].includes(profile.ageSupport)
  const row = key => {
    const value = data.totals[key]
    const reference = refs ? targets[key] : undefined
    const unit = units[key] || 'g'
    const type = referenceKinds[key] || 'reference'
    const kind = type === 'reference' ? t.ref : t[type]
    return `<div class="entry"><div class="row between"><b>${t[key]}</b><span>${value == null ? t.unavailable : number(value,locale) + ' ' + unit}</span></div>
      ${reference ? `<small>${kind} · ${number(reference,locale)} ${unit}</small>${value == null ? '' : `<progress data-reference="${type}" data-over="${type==='limit'&&value>reference}" aria-label="${t[key]}" max="${reference}" value="${Math.min(value,reference)}"></progress>`}` : ''}</div>`
  }
  return `<section class="card"><h2>${t.focus}</h2>${priorities.map(row).join('')}<details ${day?`data-review-nutrition="${day}"`:' ' }><summary>${t.full}</summary>${displayNutrients.map(row).join('')}<p><small>${t.estimate} · ${t.sugarNote}</small></p><details class="score-info"><summary>${t.scoringInfo}</summary><p>${t.period}. ${t.bouquetInfo}</p></details></details></section>`
}

function meals(data, byId, t, locale, thai) {
  const time = new Intl.DateTimeFormat(locale, { timeStyle:'short', timeZone:'Asia/Bangkok' })
  return `<section class="card"><h2>${t.confirmed}</h2>${data.rows.length ? data.rows.map(record => {
    const item = byId.get(record.id)
    return `<div class="entry"><b>${escape(item ? thai ? item.thai_name : item.name : record.name || record.id)}</b><br><small>${number(record.qty,locale)} × ${escape(item?.serving || t.unscored)} · ${record.at ? time.format(new Date(record.at)) : t.noTime}</small>
      ${item ? `<details><summary>${t.source}</summary>${escape(item.data_status)} · ${escape(item.source_notes)}</details>` : ''}</div>`
  }).join('') : `<p>${t.noMeals}</p><a class="action" href="#food">${t.log}</a>`}</section>`
}

function history(records, byId, targets, t, locale, profile) {
  const today = bangkokDay()
  const values = Array.from({length:30},(_,index)=>dayData(records,shiftDay(today,-index-1),byId,targets,profile.ageSupport,profile.weights).points)
  const row = (label, scores) => {
    const present = scores.filter(value=>value !== null)
    const average = present.length ? Math.round(present.reduce((sum,value)=>sum+value,0)/present.length) : null
    return `<div><dt>${label}</dt><dd>${average === null ? '—' : number(average,locale)}</dd><small>${present.length} ${t.included}</small></div>`
  }
  return `<section class="card"><h2>${t.history}</h2><dl class="history-grid">${row(t.yesterday,values.slice(0,1))}${row(t.week,values.slice(0,7))}${row(t.lastMonth,values)}</dl></section>`
}

export function dashboard({records,byId,targets,thai,profile={},water,garden,day}) {
  const t=copy(thai)
  const locale=thai?'th-TH':'en-GB'
  const today=dayData(records,day,byId,targets,profile.ageSupport,profile.weights)
  const greeting=profile.name?(thai?'สวัสดี ':'Hello, ')+escape(profile.name):t.welcome
  return `<section class="banner home-welcome"><div><h1>${greeting}</h1><p>${t.guide}</p><div class="row">
    <a class="action primary" href="#food">${t.log}</a>${shareButton(thai)}</div></div>${elephant(Boolean(garden.equipped.crown))}</section>
    <div class="home-hero">${scoreCard(today,t,locale,t.today,true)}${history(records,byId,targets,t,locale,profile)}
      <div id="home-water">${hydration(water,day,thai,true)}</div></div>
    <div class="dashboard-grid"><div>${nutrition(today,targets,t,locale,profile,day)}${meals(today,byId,t,locale,thai)}</div>
    <div id="home-garden">${dailyHeart(garden,day,thai)}${lotusProgress(garden,day,thai)}<a class="action" href="#rewards">${wellnessCopy(thai).garden}</a></div></div>`
}

export function health({ records, byId, targets, thai, selection, month, profile = {}, water, garden }) {
  const t = copy(thai)
  const locale = thai ? 'th-TH' : 'en-GB'
  const now = bangkokDay()
  const selected = selection || now
  const first = dateOf((month || now.slice(0,7)) + '-01')
  const year = first.getUTCFullYear(), index = first.getUTCMonth()
  const months = new Intl.DateTimeFormat(locale,{month:'long',timeZone:'UTC'})
  const full = new Intl.DateTimeFormat(locale,{dateStyle:'full',timeZone:'UTC'})
  const short = new Intl.DateTimeFormat(locale,{weekday:'short',timeZone:'UTC'})
  const years = new Intl.DateTimeFormat(locale,{year:'numeric',timeZone:'UTC'})
  const offset = (first.getUTCDay()+6)%7
  const count = new Date(Date.UTC(year,index+1,0)).getUTCDate()
  const data = dayData(records,selected,byId,targets,profile.ageSupport,profile.weights)
  const yearNow = Number(now.slice(0,4))
  const range = Array.from({length:yearNow-1890}, (_,i) => 1900+i).reverse()
  return `<h1>${t.health}</h1><section class="card calendar"><div class="row calendar-controls"><button data-month="-1" ${year === 1900 && index === 0 ? 'disabled' : ''}>${t.previous}</button>
    <label>${t.month}<select id="calendar-month">${Array.from({length:12},(_,i)=>`<option value="${i}" ${i===index?'selected':''}>${months.format(new Date(Date.UTC(year,i,1)))}</option>`).join('')}</select></label>
    <label>${t.year}<select id="calendar-year">${range.map(y=>`<option value="${y}" ${y===year?'selected':''}>${years.format(new Date(Date.UTC(y,0,1)))}</option>`).join('')}</select></label>
    <button data-month="1" ${year === range[0] && index === 11 ? 'disabled' : ''}>${t.next}</button><button id="calendar-today">${t.today}</button></div>
    <p><small>${t.legend}</small></p><div class="calendar-grid">${Array.from({length:7},(_,i)=>`<span>${short.format(new Date(Date.UTC(2024,0,i+1)))}</span>`).join('')}${'<span aria-hidden="true"></span>'.repeat(offset)}
    ${Array.from({length:count},(_,i)=>{
      const date = new Date(Date.UTC(year,index,i+1)), day = dayISO(date)
      const {points,incomplete} = dayData(records,day,byId,targets,profile.ageSupport,profile.weights)
      const description = points === null ? t.noScore : t.score + ' ' + number(Math.round(points),locale) + '/100 · ' + t.provisional
      return `<button type="button" data-day="${day}" data-status="${points === null?'missing':incomplete?'incomplete':'provisional'}" data-zero="${points===0}" aria-pressed="${day===selected}" ${day===now?'aria-current="date"':''} aria-label="${escape(full.format(date) + ' · ' + description)}"><span>${i+1}</span>${heart(points === null ? null : points/100,'score',day)}</button>`
    }).join('')}</div></section><section aria-label="${t.date}"><h2>${full.format(dateOf(selected))}</h2><div class="dashboard-grid">
    <div>${scoreCard(data,t,locale,full.format(dateOf(selected)))}${meals(data,byId,t,locale,thai)}</div>${nutrition(data,targets,t,locale,profile,selected)}</div><div class="dashboard-grid">${hydration(water,selected,thai)}${dailyHeart(garden,selected,thai,true)}</div><p><small>${thai?'ไม่มีข้อมูลการเคลื่อนไหว':'Movement data is unavailable.'}</small></p></section>`
}
