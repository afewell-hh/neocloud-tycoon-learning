import {appendFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'

export function summary(items){
 const rows=items.filter(i=>!i.pull_request).map(i=>{
   const labels=i.labels.map(l=>l.name)
   const states=labels.filter(l=>l.startsWith('state:'))
   const areas=labels.filter(l=>l.startsWith('area:'))
   const state=states.length===1 && /^state:(active|ready|review|blocked)$/.test(states[0])?states[0]:null
   const area=areas.length===1 && /^area:(tooling|review|curriculum)$/.test(areas[0])?areas[0]:null
   const keys=[...(i.body||'').matchAll(/^### Work key[ \t]*\r?\n(?:[ \t]*\r?\n)*([a-z0-9-]{1,60})[ \t]*\r?$/gm)]
   return {number:i.number,state,area,key:keys.length===1?keys[0][1]:null,active:states.includes('state:active')}
 })
 const lines=['## Studio lead review','Read docs/lead.md. Verify grants, PRs and shared files manually before claiming work.']
 if(!rows.length)lines.push('No open issues.')
 if(rows.filter(i=>i.active).length>1)lines.push('Multiple active claims. Check for overlapping writers and serialize shared changes.')
 for(const r of rows){
   const duplicates=rows.filter(i=>r.key&&r.key===i.key&&i.number!==r.number)
   const status=r.state&&r.area?r.state+' · '+r.area:'needs triage'
   const key=r.key?'':' · missing or ambiguous work key, inspect manually'
   lines.push('- #'+r.number+' · '+status+key+(duplicates.length?' · same key as '+duplicates.map(d=>'#'+d.number).join(', '):''))
 }
 return lines.join('\n')+'\n'
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const raw=execFileSync('gh',['api','--paginate','--slurp','repos/afewell-hh/neocloud-tycoon-learning/issues?state=open&per_page=100'],{encoding:'utf8',maxBuffer:16*1024*1024})
 const report=summary(JSON.parse(raw).flat())
 if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,report)
 else process.stdout.write(report)
}
