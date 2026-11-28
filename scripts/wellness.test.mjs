import test from 'node:test'
import assert from 'node:assert/strict'
import { activities, completedActivities, equip, gardenWeek, recordActivity, updateWater, waterSummary, wellnessStore } from '../src/wellness-state.js'
import { formats, shareModel } from '../src/share.js'
import { bangkokDay, score } from '../src/rules.js'
import { referenceKinds } from '../src/reference-kinds.js'
import { profileField } from '../src/onboarding-visuals.js'

const date = '2026-11-23'
function storage(){
  const values=new Map()
  return {getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)}
}

test('hydration preserves volume across size changes, Bangkok dates and reloads',()=>{
  const stored=storage(), state=wellnessStore(stored,'A')
  const before=bangkokDay(new Date('2026-11-23T16:59:59Z'))
  const after=bangkokDay(new Date('2026-11-23T17:00:00Z'))
  updateWater(state.water,before,-1)
  assert.equal(waterSummary(state.water,before).volume,0)
  state.water.goal=300
  updateWater(state.water,before,1)
  state.water.size=400
  updateWater(state.water,before,1)
  state.saveWater()
  const reopened=wellnessStore(stored,'A')
  assert.deepEqual(waterSummary(reopened.water,before),{count:2,volume:650,size:400,goal:300})
  assert.equal(waterSummary(reopened.water,after).volume,0)
  assert.equal(waterSummary(wellnessStore(stored,'B').water,before).volume,0)
  updateWater(reopened.water,before,-1)
  assert.equal(waterSummary(reopened.water,before).volume,250)
})

test('hydration writes never change nutrition scoring or engagement',()=>{
  const stored=storage(), state=wellnessStore(stored,'A')
  recordActivity(state.garden,date,'meal')
  state.saveGarden()
  const before=score({},{})
  updateWater(state.water,date,1)
  state.saveWater()
  assert.equal(score({},{}),before)
  assert.deepEqual(completedActivities(wellnessStore(stored,'A').garden,date),['meal'])
  assert.deepEqual(state.garden.earned,[])
})

test('activities deduplicate and weekly milestones stay unlocked across weeks',()=>{
  const stored=storage(), state=wellnessStore(stored,'A')
  assert.equal(equip(state.garden,'crown'),false)
  assert.deepEqual(recordActivity(state.garden,date,'water'),[])
  for(const {date:day} of gardenWeek(state.garden,date)){
    for(const activity of activities) recordActivity(state.garden,day,activity)
    assert.deepEqual(recordActivity(state.garden,day,'meal'),[])
    assert.equal(completedActivities(state.garden,day).length,3)
  }
  assert.deepEqual(state.garden.earned,['lotus','crown','boat','bloom'])
  assert.equal(equip(state.garden,'crown'),true)
  state.saveGarden()
  const reopened=wellnessStore(stored,'A')
  assert.equal(reopened.garden.equipped.crown,false)
  assert.equal(gardenWeek(reopened.garden,'2026-11-30').every(day=>day.count===0),true)
  assert.equal(reopened.garden.earned.length,4)
  assert.equal(wellnessStore(stored,'B').garden.earned.length,0)
})

test('share options whitelist public presentation fields and require hydration opt-in',()=>{
  const source={score:82,status:'Provisional',water:650,fullName:'private-name',medicalConditions:['private'],diary:['private']}
  const story=shareModel(source,{template:'daily',format:'story',fields:['brand']})
  assert.equal(story.height,formats.story)
  assert.equal(story.score,null)
  assert.equal(story.water,null)
  assert.ok(!JSON.stringify(story).includes('private'))
  const feed=shareModel(source,{template:'weekly',format:'feed',fields:['water','score']})
  assert.equal(feed.height,1350)
  assert.equal(feed.water,650)
  assert.deepEqual(feed.score,{value:82,status:'Provisional'})
})

test('reference presentation uses the catalogue classification and onboarding fields escape values',()=>{
  assert.equal(referenceKinds.sodium,'limit')
  assert.equal(referenceKinds.protein,'target')
  assert.equal(referenceKinds.potassium,'target')
  assert.ok(profileField('name',false,'"><script>').includes('&quot;&gt;&lt;script&gt;'))
  assert.equal(profileField('accountToken',false,'x'),'')
})
