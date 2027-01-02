// Editorial checks only. No execution, account, lab or credential authority.
import assert from 'node:assert/strict'
const expected = [
  'welcome','how-it-works','mastering-interfaces','foundations-recap',
  'vpc-provisioning','vpc-attachments','connectivity-validation','decommission-cleanup',
  'telemetry-overview','dashboard-interpretation','events-status','pre-support-diagnostics',
  'troubleshooting-framework','diagnosis-lab','rollback-recovery','post-incident-review'
]
export function reviewPlan(plan){
  assert.equal(plan.status,'proposal')
  const sources=new Set()
  const moduleBadges=[]
  let totalMinutes=0,labMinutes=0,liveRequired=0
  for(const m of plan.modules){
    assert.match(m.id,/^[a-z][a-z0-9-]+$/)
    assert.ok(!Object.hasOwn(m,'available') && !Object.hasOwn(m,'xp'))
    assert.ok(m.work.trim() && m.proof.trim() && m.sources.length)
    for(const slug of m.sources)sources.add(slug)
    assert.ok(['brief','read','test','change','assessment'].includes(m.mode))
    assert.ok(Number.isInteger(m.minutes) && m.minutes>0)
    assert.ok(Number.isInteger(m.labMinutes) && m.labMinutes>=0 && m.labMinutes<=m.minutes)
    assert.equal(m.mode==='brief',m.labMinutes===0)
    if(['assessment','change'].includes(m.mode))assert.ok(m.reset?.trim())
    if(m.id==='independent-shift')assert.equal(m.mode,'assessment')
    if(m.labMinutes)liveRequired++
    totalMinutes+=m.minutes
    labMinutes+=m.labMinutes
    moduleBadges.push('module/'+m.id)
  }
  assert.deepEqual(sources,new Set(expected))
  assert.ok(plan.modules.some(m=>m.id==='independent-shift'))
  assert.equal(new Set(moduleBadges).size,moduleBadges.length)
  assert.ok(liveRequired/moduleBadges.length>=.8 && labMinutes/totalMinutes>=.6)
  return {sources:sources.size,modules:moduleBadges.length,liveRequired,availableLive:0,
    totalMinutes,labMinutes,moduleBadges,pathBadge:'path/'+plan.id}
}

// This fixture compares projected values only. A real observer must independently
// bind the learner, session, target, timestamps and raw evidence to the task.
function utcSeconds(value){
  const time=Date.parse(value)
  return Number.isFinite(time) && new Date(time).toISOString().replace('.000Z','Z')===value ? time : NaN
}
export function inspectTicket(t){
  assert.equal(t.mode,'synthetic')
  const age=utcSeconds(t.observedAt)-utcSeconds(t.heartbeat)
  let decision='continue inspection'
  if(!t.agent || !t.port || t.agent+'/'+t.port!==t.planned)decision='match endpoint'
  else if(!Number.isFinite(age)||age<0||age>180000)decision='refresh agent'
  else if(!Number.isSafeInteger(t.desired)||t.desired<1||t.desired!==t.applied)decision='check reconciliation'
  else if(t.oper!=='up')decision='check port'
  return {decision,port:t.planned,service:'untested',credential:false}
}

// Synthetic counterexample for authors only. The affected set must come from
// the original exercise assignment, never a list filtered after deletion.
export function retirementReady(sample){
  assert.equal(sample.mode,'synthetic')
  return sample.apiAbsent===true && sample.otherTenantIntact===true &&
    sample.detachedAndConverged===true && sample.affected.length>0 &&
    sample.affected.every(name=>{
      const leaf=sample.afterDelete?.[name]
      return leaf?.vpcPresent===false && Number.isSafeInteger(leaf.desired) &&
        leaf.desired>0 && leaf.applied===leaf.desired
    })
}
