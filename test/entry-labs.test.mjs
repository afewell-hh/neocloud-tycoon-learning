import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {reviewPlan, inspectTicket} from '../scripts/entry-labs.mjs'
const load=name=>JSON.parse(readFileSync(new URL('../docs/entry/'+name+'.json',import.meta.url)))
const plan=load('path')
const example=load('handover')
test('map every original objective and reserve different module and path badges',()=>{
  const result=reviewPlan(plan)
  assert.equal(result.sources,16)
  assert.equal(result.modules,12)
  assert.equal(result.liveRequired,10)
  assert.equal(result.availableLive,0)
  assert.ok(result.labMinutes >= result.totalMinutes * .6)
  assert.equal(new Set(result.moduleBadges).size,12)
  assert.ok(!result.moduleBadges.includes(result.pathBadge))
})
test('reject missing work, inflated lab time and duplicate awards',()=>{
  for(const breakPlan of [
    p=>p.modules[1].sources=[],
    p=>p.modules[3].id=p.modules[2].id,
    p=>p.modules[1].labMinutes=90,
    p=>p.modules.forEach(m=>{if(m.labMinutes)m.labMinutes=1}),
    p=>p.modules[1].mode='video',
    p=>p.modules[4].reset='',
    p=>p.modules[10].mode='read',
    p=>p.modules[2].available=true,
    p=>p.modules[2].xp=1000
  ]){
    const edited=structuredClone(plan)
    breakPlan(edited)
    assert.throws(()=>reviewPlan(edited))
  }
})
test('an applied generation, a live link and an observation from another switch each have limits',()=>{
  const ok=inspectTicket(example)
  assert.deepEqual(ok,{decision:'continue inspection',port:'leaf-01/E1/7',service:'untested',credential:false})
  for(const [field,value,reason] of [
    ['heartbeat','2026-12-30T10:05:59Z','refresh agent'],
    ['heartbeat','2026-12-30T10:10:00Z','refresh agent'],
    ['heartbeat',null,'refresh agent'],
    ['applied',40,'check reconciliation'],
    ['applied',null,'check reconciliation'],
    ['agent','leaf-02','match endpoint'],
    ['port','E1/8','match endpoint'],
    ['oper','down','check port'],
    ['oper',null,'check port']
  ]){
    const sample={...example,[field]:value}
    assert.equal(inspectTicket(sample).decision,reason)
    assert.equal(inspectTicket(sample).credential,false)
  }
})
