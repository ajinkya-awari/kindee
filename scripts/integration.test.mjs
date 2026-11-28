import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeDiary, readDiary, recordDay, writeDiary } from '../src/diary.js'
import { dayData, marketMatch } from '../src/experience-data.js'
import { readFileSync } from 'node:fs'
import handler from '../api/interpret.js'

const { items, targets } = JSON.parse(readFileSync(new URL('../src/catalogue.json', import.meta.url)))
const catalogue = new Map(items.map(item => [item.id, item]))
const date = '2026-11-28'
const native = { uid:'confirmed', id:'TH001', qty:1, mode:'meal', at:date+'T04:00:00.000Z' }
const legacy = { id:'legacy', date, items:[{ foodId:'TH005', servings:2 }] }

test('migration handles both formats without duplicating entries or discarding the original store', () => {
  const entries = [native, native, legacy, legacy, { ...legacy, id:'fixture', sample:true }]
  const saved = new Map([['kindee.diary.v1',JSON.stringify(entries)]])
  const storage = { getItem:key=>saved.get(key) ?? null, setItem:(key,value)=>saved.set(key,value) }
  const migrated = readDiary(storage)
  assert.equal(migrated.length,2)
  assert.equal(recordDay(migrated[1]),date)
  assert.equal(migrated[1].at,undefined)
  writeDiary(storage,[migrated[0]])
  assert.equal(readDiary(storage).length,1)
  assert.equal(JSON.parse(saved.get('kindee.diary.v1')).length,5)
  assert.deepEqual(normalizeDiary({ malformed:true }),[])
})

test('historical nutrition preserves unknowns and excludes groceries', () => {
  const data = dayData([native,{ ...native, uid:'purchase', mode:'grocery', qty:100 }],date,catalogue,targets)
  assert.equal(data.rows.length,1)
  assert.equal(data.totals.protein,catalogue.get(native.id).nutrition.protein)
  assert.equal(data.totals.potassium,null)
  assert.ok(Number.isFinite(data.points))
  assert.equal(dayData([native],date,catalogue,targets,'child').points,null)
  const mixed = dayData([native,{...native,id:'unknown'}],date,catalogue,targets)
  assert.equal(mixed.points,data.points)
  assert.equal(mixed.totals.sodium,null)
  assert.equal(mixed.incomplete,true)
  assert.equal(dayData([],date,catalogue,targets).points,null)
})

test('market uses the prototype catalogue and keeps packaged and drink listings discoverable', () => {
  assert.ok(items.some(item=>marketMatch(item,'packaged')))
  assert.ok(items.some(item=>marketMatch(item,'drinks')))
  assert.ok(items.some(item=>marketMatch(item,'desserts')))
  assert.equal(items.filter(item=>marketMatch(item,'swaps')).length,items.length)
})

test('server function rejects an invalid request and reports unavailable without a key', async () => {
  const saved = process.env.OPENAI_API_KEY
  delete process.env.OPENAI_API_KEY
  try {
    const response = { statusCode:200, status(code){this.statusCode=code;return this}, end(){return this}, json(body){this.body=body;return this} }
    await handler({method:'GET'},response)
    assert.equal(response.statusCode,405)
    await handler({method:'POST',body:{message:'Thai tea'}},response)
    assert.equal(response.statusCode,503)
    assert.equal(response.body.error,'Agent unavailable')
  } finally { if(saved !== undefined) process.env.OPENAI_API_KEY=saved }
})

test('interpretation returns a review draft for a catalogue match with a mocked provider', async () => {
  const priorKey = process.env.OPENAI_API_KEY
  const priorFetch = globalThis.fetch
  process.env.OPENAI_API_KEY = 'test-fixture'
  const responses = [
    { tool_calls:[{ id:'lookup', function:{ name:'search_catalogue', arguments:JSON.stringify({query:'Thai tea'}) } }] },
    { content:'Review your tea.', tool_calls:[{ id:'draft', function:{ name:'prepare_draft', arguments:JSON.stringify({entries:[{id:'TH005',name:'Thai tea',qty:1.5}]}) } }] },
  ]
  globalThis.fetch = async (_url, options) => {
    const payload = JSON.parse(options.body)
    if (responses.length === 1) {
      assert.ok(payload.messages.some(message => message.role === 'tool' && message.content.includes('TH005')))
    }
    return { ok:true, json:async()=>({choices:[{message:responses.shift()}]}) }
  }
  try {
    const response = { statusCode:200, status(code){this.statusCode=code;return this}, json(body){this.body=body;return this} }
    await handler({ method:'POST', headers:{}, body:{message:'Thai tea',mode:'meal'} },response)
    assert.equal(response.statusCode,200)
    assert.deepEqual(response.body.entries,[{id:'TH005',name:'Thai tea',qty:1.5}])
  } finally {
    globalThis.fetch = priorFetch
    if (priorKey === undefined) delete process.env.OPENAI_API_KEY
    else process.env.OPENAI_API_KEY = priorKey
  }
})
