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

test('the Thai bouquet follows every score milestone and shrinks on decreases', async()=>{
  const { bouquetSvg, flowerGrowth }=await import('../src/bouquet.js')
  const ids=['orchid','siam-tulip','torch-ginger','crown-flower','thai-lotus']
  assert.deepEqual(flowerGrowth(0).map(flower=>flower.id),ids)
  const scores=[0,10,20,30,40,50,60,67,70,80,90,100]
  for (const score of scores){
    const result=flowerGrowth(score)
    assert.equal(result.filter(flower=>flower.bloom===1).length,Math.floor(score/20))
    assert.equal(result.filter(flower=>flower.stem>0).length,Math.ceil(score/20))
    assert.equal((bouquetSvg(score).match(/data-stage="bloom"/g)||[]).length,Math.floor(score/20))
    if(score%20===10)assert.deepEqual(result[Math.floor(score/20)],{id:ids[Math.floor(score/20)],stem:1,bloom:0})
  }
  assert.deepEqual(flowerGrowth(67)[3],{id:'crown-flower',stem:.7,bloom:0})
  assert.deepEqual(flowerGrowth(35)[1],{id:'siam-tulip',stem:1,bloom:.5})
  const rendered=[100,67,10,0,null].map(bouquetSvg)
  assert.equal(rendered[0].includes('data-stage="bloom"'),true)
  assert.equal(rendered[3].includes('data-stage="bloom"'),false)
  assert.deepEqual(flowerGrowth(null),flowerGrowth(0))
})

test('share cards can display the bouquet and status independently of the number',()=>{
  const source={score:67,status:'Provisional',water:400}
  const card=shareModel(source,{template:'daily',format:'story',fields:['bouquet']})
  assert.deepEqual(card.bouquet,{value:67,status:'Provisional'})
  assert.equal(card.score,null)
  assert.equal(card.water,null)
  assert.equal(shareModel(source,{template:'daily',format:'story',fields:[]}).bouquet,null)
})
