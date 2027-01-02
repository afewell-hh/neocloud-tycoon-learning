// Fictional operator log. Source timestamps are UTC on each ticket's own day.
const call=(time)=>({id:'call',time,source:'Customer call',claim:'Kite reported delayed camera uploads from server-17. The caller gave no start time.'})
const target={tenant:'Kite',worker:'server-17',service:'camera API'}
const test=(id,day,time,worker,result)=>({
 ...target,id,day,time,worker,result,source:'Test team',
 claim:target.tenant+' · '+worker+' → '+target.service+' · upload test '+result+'.'
})
export function matchingRetest(failed,candidate){
 return failed?.result==='failed' && candidate?.result==='passed' &&
  ['day','tenant','worker','service'].every(k=>!!failed[k] && failed[k]===candidate[k]) &&
  candidate.time>failed.time
}
export const tickets=[
 {day:'Jan 3',subject:'A blank chart',prompt:'A shift lead suspects a cable failure after seeing an empty dashboard. You have the monitoring records and a call from Kite. Check whether anyone tested an upload.',
  entries:[
   call('12:02'),
   {id:'chart',time:'12:00',source:'Dashboard inspection',claim:'The saved filter selected E1/1. Selecting Kite’s port E1/5 displayed the last stored sample.'},
   {id:'sample',time:'11:59:35',source:'Traffic sample',claim:'Switch leaf-01 measured 0% inbound utilization on E1/5.'}
  ]},
 {day:'Jan 4',subject:'Two upload tests',prompt:'A new ticket arrives. The test team tried an upload twice. Compare the worker, the service and the result before deciding what to tell Kite.',
  entries:[test('pass','Jan 4','12:10','server-17','passed'),{id:'onset',time:'12:04',source:'Verified service log',claim:'Kite’s camera API recorded the start of an upload interruption for server-17 at 12:04 UTC.'},test('fail','Jan 4','12:06','server-17','failed')]},
 {day:'Jan 5',subject:'A green result',prompt:'The next day, a teammate says the latest green result means the issue is resolved. Check which upload actually succeeded. A test can also precede a customer call.',
  entries:[call('12:08'),test('other','Jan 5','12:10','server-26','passed'),test('fail','Jan 5','12:06','server-17','failed')]}
]
export const conclusions=[
 ['pass','The affected worker passed a later test. Keep monitoring.'],
 ['chart','The filter explains the blank chart. Upload status is unverified.'],
 ['timed','The service was down for the whole interval between the first and last records.'],
 ['other','The affected worker failed a test and still needs a matching retest.']
]
export const actions=[
 ['repeat','Test team · Repeat a failed upload check on the affected worker by 12:20 UTC.'],
 ['probe','Test team · Get the first upload test for this ticket by 12:15 UTC.'],
 ['credit','Finance · Issue a credit for the time between records by 12:30 UTC.'],
 ['watch','Operations · Monitor after the matching pass and confirm the result with Kite by 12:30 UTC.']
]
function revise(hint){return {hint,text:''}}
export function review(i,ids,start,state,action){
 const t=tickets[i]
 if(!t || !Array.isArray(ids))return revise('Start with a current ticket.')
 const events=t.entries.toSorted((a,b)=>a.time.localeCompare(b.time))
 if(ids.length!==events.length || !events.every((e,j)=>ids[j]===e.id))
  return revise('Include each record once, earliest first. Use the timestamp on the record, even when the customer called later.')
 const onset=events.find(e=>e.id==='onset')
 if(onset && start!=='first')return revise('The verified service log explicitly identifies when this interruption began. Which timeline entry is that?')
 if(!onset && start!=='unknown')return revise('Which record actually says when uploads first became slow? A report or a failed test can come later.')
 const failed=events.find(e=>e.result==='failed' && e.day===t.day && e.tenant===target.tenant && e.worker===target.worker && e.service===target.service)
 const matched=events.some(e=>matchingRetest(failed,e))
 const outcome=matched?'pass':failed?'other':'chart'
 if(state==='timed')return revise('The checks are snapshots. What happened between them remains unknown.')
 if(state!==outcome)return revise(failed?'Look at the worker name on both tests. Did the affected worker pass the retest?':'A traffic sample measures a port. Which record tested the camera API?')
 const next=matched?'watch':failed?'repeat':'probe'
 if(action!==next)return revise(matched?'The affected worker has now passed a test. Choose who will follow up with Kite.':failed?'The failed upload still needs a check from the same worker.':'Nobody has tested this ticket’s upload yet. Choose who will check it.')
 return {hint:'',text:[
  'Northstar Compute · Hall 01 · Shift review · Simulation',
  'Kite Robotics · server-17 → camera API · '+t.day+' · UTC',
  '',
  ...events.map(e=>e.time+' · '+e.source+' · '+e.claim),
  '',
  'Assessment · '+conclusions.find(([id])=>id===state)[1],
  (onset?'Onset verified at '+onset.time+' UTC':'Onset unknown')+' · duration unknown · Cause unverified.',
  'Next action · '+actions.find(([id])=>id===next)[1],
  'CEO brief · '+(matched?'One failed upload test and one later pass. Exact recovery time and total downtime remain unknown.':failed?'The server-17 case stays open. A different worker passed.':'A reported delay remains unverified. The display issue is explained.'),
  'No credit amount established. Review service evidence and terms separately.'
 ].join('\n')}
}
