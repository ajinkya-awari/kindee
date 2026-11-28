export const nutrients = ['sodium','total_sugar','saturated_fat','total_fat','cholesterol','protein','dietary_fibre']
const goals = new Set(['protein','dietary_fibre'])

export function points(key, amount, target) {
  const ratio = amount / target
  return 10 * (goals.has(key) ? Math.min(1,ratio) : Math.max(0, Math.min(1,2-ratio)))
}

export function score(intake, targets, weights = {}) {
  if (nutrients.some(k => !Number.isFinite(intake[k]) || !(targets[k] > 0))) return null
  const totalWeight = nutrients.reduce((sum,k) => sum + (weights[k] ?? 1), 0)
  return nutrients.reduce((sum,k) => sum + points(k,intake[k],targets[k]) * (weights[k] ?? 1),0) * 10 / totalWeight
}

export function swaps(original, catalogue, targets, weights = {}) {
  if (!(original.price_thb > 0 && original.size > 0)) return []
  const share = Math.max(.05,original.nutrition.energy / targets.energy)
  const reference = Object.fromEntries(nutrients.map(k => [k,targets[k]*share]))
  const baseline = score(original.nutrition,reference,weights)
  if (baseline === null) return []
  return catalogue.flatMap(item => {
    if (item.id === original.id || item.category !== original.category || item.id.slice(0,2) !== original.id.slice(0,2) || !(item.size > 0 && item.price_thb > 0)) return []
    const scale = original.size / item.size
    if (Math.round(item.price_thb*100)*original.size*100 > Math.round(original.price_thb*100)*item.size*110) return []
    const price = item.price_thb*scale
    const intake = Object.fromEntries(Object.entries(item.nutrition).map(([k,v])=>[k,v*scale]))
    const next = score(intake,reference,weights)
    if (next === null || next <= baseline) return []
    return [{item, price, gain:next-baseline, value:(next-baseline)/price, intake}]
  }).sort((a,b)=>b.value-a.value || a.price-b.price || a.item.id.localeCompare(b.item.id))
}

export function bangkokDay(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'}).format(date)
}
