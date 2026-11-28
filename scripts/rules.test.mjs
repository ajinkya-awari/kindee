import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {swaps,score,bangkokDay,nutrients} from '../src/rules.js'
const {items,targets}=JSON.parse(fs.readFileSync(new URL('../src/catalogue.json',import.meta.url)))
const original=items[0]
const candidate={...original,id:'TH990',nutrition:{...original.nutrition,sodium:0},price_thb:66}
test('inclusive 10% price cap at equivalent servings',()=>{
 assert.equal(swaps(original,[candidate],targets).length,1)
 assert.equal(swaps(original,[{...candidate,price_thb:66.01}],targets).length,0)
 assert.equal(swaps(original,[{...candidate,price_thb:66,size:candidate.size/2}],targets).length,0)
})
test('price breaks a tie in health gain',()=>{
 const cheap={...candidate,id:'TH991',price_thb:45}
 assert.equal(swaps(original,[candidate,cheap],targets)[0].item.id,cheap.id)
})
test('unknown nutrients remain unscored',()=>assert.equal(score({},targets),null))
test('catalogue and references loaded',()=>{assert.equal(items.length,286);assert.ok(nutrients.every(k=>targets[k]>0))})
test('Bangkok midnight',()=>assert.equal(bangkokDay(new Date('2026-11-28T17:00:00Z')),'2026-11-29'))
