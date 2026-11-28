import fs from 'node:fs'
import { swaps, nutrients } from '../src/rules.js'

const {items, targets} = JSON.parse(fs.readFileSync(new URL('../src/catalogue.json',import.meta.url),'utf8'))
const tools = [
  ['search_catalogue','Search for a specific dish or product by English or Thai name. Search each dish separately.',{query:{type:'string'}}],
  ['compare_swaps','Calculate the best equivalent-serving swaps for a matched catalogue ID.',{id:{type:'string'}}],
  ['daily_intake','Read today’s confirmed nutrient totals and reference targets.',{}],
  ['prepare_draft','Prepare a reviewable draft when the user wants to log food. Include all foods in one call. Use an empty id for unsupported items.',{entries:{type:'array',items:{type:'object',properties:{id:{type:'string'},name:{type:'string'},qty:{type:'number'}},required:['id','name','qty']}}}]
].map(([name,description,properties])=>({type:'function',function:{name,description,parameters:{type:'object',properties,required:Object.keys(properties),additionalProperties:false}}}))

const requests = new Map()
function limited(ip) {
  const now = Date.now()
  for(const [key,r] of requests) if(r.until<=now)requests.delete(key)
  const bucket=requests.get(ip)||{count:0,until:now+60000}
  requests.set(ip,bucket)
  return ++bucket.count>10
}
export default async function handler(req,res) {
  if(req.method!=='POST')return res.status(405).end()
  const {message,mode,history,totals}=req.body||{}
  if(typeof message!=='string'||!message.trim()||message.length>600)return res.status(400).end()
  if(!process.env.OPENAI_API_KEY)return res.status(503).json({error:'Agent unavailable'})
  if(limited(req.headers['x-vercel-forwarded-for']||req.socket?.remoteAddress))return res.status(429).json({error:'Please retry shortly'})
  const catalogue=mode==='grocery'?items.filter(i=>i.id.startsWith('SP')):items
  const matched=new Map()
  const messages=[{role:'system',content:'You are KinDee, a Thai/English nutrition diary assistant. Reply briefly in the user’s language. Use tools for catalogue facts, daily totals, prices and swap recommendations. Only use compare_swaps for ranked alternatives. Mention MSG listed for flagged products. The flag indicates ingredient evidence only. Do not infer a dose or MSG-free status. Explain estimates. For explicit logging, or a bare specific food in this entry form, search each item and prepare a draft. For general grocery names ask for a brand or variant. For questions, reply without preparing a draft. Never claim an entry was saved. User confirmation in the UI is required. When following up on previous items, search for them again. Mode: '+(mode==='grocery'?'shopping':'meal')},
    ...(Array.isArray(history)?history.slice(-6):[]).filter(m=>['user','assistant'].includes(m?.role)&&typeof m.content==='string').map(m=>({role:m.role,content:m.content.slice(0,700)})),
    {role:'user',content:message}]
  const signal=AbortSignal.timeout(45000)
  const execute=(name,args)=>{
    if(name==='search_catalogue'){
      const q=String(args.query||'').trim().toLowerCase()
      if(!q)return []
      const tokens=q.split(/\s+/)
      const hits=catalogue.map(i=>{
        const names=[i.id,i.name,i.thai_name,...i.aliases.split(';')].map(n=>n.trim().toLowerCase()).filter(Boolean)
        const relevance=Math.max(...names.map(n=>n===q?10:n.includes(q)?6:tokens.filter(w=>n.includes(w)).length/tokens.length))
        return {i,relevance}
      }).filter(r=>r.relevance>0).sort((a,b)=>b.relevance-a.relevance).slice(0,5)
      return hits.map(({i})=>{matched.set(i.id,i);return {id:i.id,name:i.name,thai:i.thai_name,serving:i.serving,averageTHB:i.price_thb,nutrition:i.nutrition,status:i.data_status,msg_flag:i.msg_flag}})
    }
    if(name==='daily_intake')return {intake:Object.fromEntries(nutrients.map(k=>[k,Number.isFinite(totals?.[k])?totals[k]:null])),targets}
    if(name==='compare_swaps'){
      const i=matched.get(args.id)
      if(!i)return {error:'Search for the original item first'}
      return swaps(i,catalogue,targets).slice(0,3).map(s=>{matched.set(s.item.id,s.item);return {id:s.item.id,name:s.item.name,thai:s.item.thai_name,equivalentPriceTHB:s.price,itemScoreGain:s.gain,perEquivalentServing:s.intake,msg_flag:s.item.msg_flag}})
    }
    return {error:'Unsupported tool'}
  }
  try{
    for(let round=0;round<6;round++){
      const response=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',signal,headers:{Authorization:'Bearer '+process.env.OPENAI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-4o-mini',messages,tools,temperature:0,max_tokens:550})})
      if(!response.ok)throw Error('Provider unavailable')
      const output=(await response.json()).choices[0].message
      if(!output.tool_calls?.length)return res.json({reply:output.content||'',entries:[]})
      messages.push(output)
      for(const call of output.tool_calls){
        const args=JSON.parse(call.function.arguments)
        let result
        if(call.function.name==='prepare_draft'){
          const entries=args.entries
          if(Array.isArray(entries)&&entries.length>0&&entries.length<=20&&entries.every(e=>typeof e.name==='string'&&e.name.trim()&&(e.id===''||matched.has(e.id))&&Number.isFinite(e.qty)&&e.qty>0&&e.qty<=100)){
            return res.json({reply:output.content||'',entries:entries.map(e=>({id:e.id,name:e.name.slice(0,120),qty:e.qty}))})
          }
          result={error:'Use matched IDs from search or empty id, a food name, and positive servings up to 100.'}
        }else result=execute(call.function.name,args)
        messages.push({role:'tool',tool_call_id:call.id,content:JSON.stringify(result)})
      }
    }
    return res.status(503).json({error:'Unable to finish lookup'})
  }catch{return res.status(503).json({error:'Agent unavailable'})}
}
