import { bangkokDay } from './rules.js'

const oldKey = 'kindee.diary.v1'
const key = 'kindee.sanky.diary.v2'
const dayPattern = /^\d{4}-\d{2}-\d{2}$/

export function recordDay(record) {
  if (record.at && Number.isFinite(Date.parse(record.at))) return bangkokDay(new Date(record.at))
  if (dayPattern.test(record.day || '')) return record.day
  return null
}

export function normalizeDiary(input) {
  if (!Array.isArray(input)) return []
  const result = new Map()
  for (const record of input) {
    if (!record || record.sample) continue
    if (typeof record.uid === 'string' && ['meal', 'grocery'].includes(record.mode) &&
      Number.isFinite(record.qty) && record.qty > 0 && recordDay(record)) {
      result.set(record.uid, record)
    } else if (typeof record.id === 'string' && dayPattern.test(record.date || '') && Array.isArray(record.items)) {
      record.items.forEach((item, index) => {
        if (typeof item?.foodId !== 'string' || !Number.isFinite(item.servings) || item.servings <= 0) return
        const uid = 'legacy:' + record.id + ':' + index
        result.set(uid, { uid, id: item.foodId, qty: item.servings, mode: 'meal', day: record.date })
      })
    }
  }
  return [...result.values()]
}

export function readDiary(storage) {
  try {
    const current = storage.getItem(key)
    return normalizeDiary(JSON.parse(current ?? storage.getItem(oldKey) ?? '[]'))
  } catch { return [] }
}

export function writeDiary(storage, records) {
  storage.setItem(key, JSON.stringify(records))
}
