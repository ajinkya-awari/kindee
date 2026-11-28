import { nutrients, score } from './rules.js'
import { referenceUnits } from './reference-kinds.js'
import { recordDay } from './diary.js'

export const displayNutrients = [...nutrients, 'carbohydrate', 'energy', 'potassium', 'added_sugar', 'free_sugar']
export const units = referenceUnits

export function dayData(records, day, catalogue, targets, ageSupport = 'unknown', weights = {}) {
  const rows = records.filter(row => row.mode === 'meal' && recordDay(row) === day)
  const totals = Object.fromEntries(displayNutrients.map(key => {
    if (!rows.length) return [key, null]
    let amount = 0
    for (const row of rows) {
      const value = catalogue.get(row.id)?.nutrition[key]
      if (!Number.isFinite(value)) return [key, null]
      amount += value * row.qty
    }
    return [key, amount]
  }))
  const matched = rows.filter(row => catalogue.has(row.id))
  const scoringTotals = Object.fromEntries(nutrients.map(key => {
    if (!matched.length || matched.some(row => !Number.isFinite(catalogue.get(row.id).nutrition[key]))) return [key, null]
    return [key, matched.reduce((sum,row) => sum + catalogue.get(row.id).nutrition[key] * row.qty, 0)]
  }))
  const points = ['unsupported', 'child'].includes(ageSupport) ? null : score(scoringTotals, targets, weights)
  return { rows, totals, scoringTotals, points, incomplete: matched.length < rows.length }
}

export function marketMatch(item, category) {
  if (!category || category === 'swaps') return true
  const kind = item.category.toLowerCase()
  if (category === 'packaged') return item.id.startsWith('SP')
  if (category === 'drinks') return /drink|beverage/.test(kind)
  if (category === 'desserts') return /dessert|snack|sweet/.test(kind)
  return item.id.startsWith('TH') && !/drink|beverage|dessert|snack|sweet/.test(kind)
}
