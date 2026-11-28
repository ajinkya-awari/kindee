import { elephant } from './art.js'
import { appearance, copy, escape } from './experience.js'

const fields = {
  name: ['Name','ชื่อ','text'],
  dietaryPreferences: ['Dietary preferences','ความชอบด้านอาหาร','text'],
  allergies: ['Allergies','อาหารที่แพ้','text'],
  budget: ['Budget','งบประมาณ','text'],
  wellnessGoals: ['Wellness goals','เป้าหมายสุขภาวะ','text'],
  optionalHealth: ['Health information (optional)','ข้อมูลสุขภาพ (ไม่บังคับ)','text'],
}

export function onboardingWelcome(title, description) {
  return `<section class="banner"><div><h2>${escape(title)}</h2><p>${escape(description)}</p></div>${elephant()}</section>`
}

export function profileField(key, thai, value = '') {
  if (!Object.hasOwn(fields,key)) return ''
  const [en,th,type] = fields[key]
  return `<label class="onboarding-field">${thai?th:en}<input type="${type}" name="${key}" value="${escape(value)}"></label>`
}

export function onboardingLanguage(thai) {
  return `<label class="onboarding-field">${thai?'ภาษา':'Language'}<select name="language"><option value="en" ${!thai?'selected':''}>English</option><option value="th" ${thai?'selected':''}>ไทย</option></select></label>`
}

export function onboardingAppearance(thai, mode, theme) {
  return appearance(thai,mode,theme,'',false)
}

export function onboardingComplete(thai) {
  return onboardingWelcome(thai?'พร้อมเริ่มต้นแล้ว':'You’re ready',copy(thai).guide)
}
