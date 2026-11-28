export const activities = ['meal', 'nutrition', 'swap']
export const milestones = [{count:1,id:'lotus'},{count:3,id:'crown'},{count:5,id:'boat'},{count:7,id:'bloom'}]
const defaultWater = () => ({ size:250, goal:null, days:{} })
const defaultGarden = () => ({ days:{}, earned:[], equipped:{} })

export function wellnessStore(storage, profileId) {
  const prefix = 'kindee.wellness.v1:' + encodeURIComponent(profileId || 'guest')
  const read = (key, initial) => {
    try {
      const value = JSON.parse(storage.getItem(prefix+':'+key) || 'null')
      if (value && typeof value === 'object' && !Array.isArray(value) && value.days && typeof value.days === 'object') return value
    } catch { /* Keep the empty state available. */ }
    return initial()
  }
  const water = read('hydration',defaultWater)
  const garden = read('engagement',defaultGarden)
  const save = (key, value) => storage.setItem(prefix+':'+key,JSON.stringify(value))
  return { water, garden, saveWater:()=>save('hydration',water), saveGarden:()=>save('engagement',garden) }
}

export function updateWater(water, day, direction) {
  const glasses = water.days[day] || []
  if (direction < 0) {
    if (glasses.length) water.days[day] = glasses.slice(0,-1)
  } else if (direction > 0) {
    water.days[day] = [...glasses,water.size]
  }
}

export function waterSummary(water, day) {
  const glasses = water.days[day] || []
  return { count:glasses.length, volume:glasses.reduce((total,ml)=>total+ml,0), size:water.size, goal:water.goal }
}

export function shiftDay(day, delta) {
  const date = new Date(day+'T00:00:00Z')
  date.setUTCDate(date.getUTCDate()+delta)
  return date.toISOString().slice(0,10)
}

export function completedActivities(garden, day) {
  return activities.filter(activity => garden.days[day]?.includes(activity))
}

export function gardenWeek(garden, day) {
  const weekday = new Date(day+'T00:00:00Z').getUTCDay()
  const monday = shiftDay(day,-((weekday+6)%7))
  return Array.from({length:7},(_,index)=>{
    const date = shiftDay(monday,index)
    return {date, count:completedActivities(garden,date).length}
  })
}

export function recordActivity(garden, day, activity) {
  const done = completedActivities(garden,day)
  if (!activities.includes(activity) || done.includes(activity)) return []
  garden.days[day] = [...done,activity]
  const count = gardenWeek(garden,day).filter(item=>item.count===activities.length).length
  const unlocked = milestones.filter(item=>count>=item.count && !garden.earned.includes(item.id)).map(item=>item.id)
  for (const id of unlocked) {
    garden.earned.push(id)
    garden.equipped[id] = true
  }
  return unlocked
}

export function equip(garden, id) {
  if (!garden.earned.includes(id)) return false
  garden.equipped[id] = !garden.equipped[id]
  return true
}
