import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tickets,review} from '../src/report.mjs'
const order=[['sample','chart','call'],['onset','fail','pass'],['fail','call','other']]
const correct=['chart','pass','other'],follow=['probe','watch','repeat']
test('Report claims and owners must follow each independently scoped observation',()=>{
 for(const [i,t] of tickets.entries()){
  for(const start of ['reported','unknown','first',''])for(const state of [...correct,'timed',''])for(const action of [...follow,'credit','']){
   const result=review(i,order[i],start,state,action)
   const allowed=start===(i===1?'first':'unknown') && state===correct[i] && action===follow[i]
   assert.equal(!!result.text,allowed)
   if(!allowed)assert.ok(result.hint)
  }
 }
})
test('No skipped, reordered, duplicate or borrowed event permits a handoff',()=>{
 for(const [i,t] of tickets.entries()){
  const ids=order[i]
  for(const trial of [[],ids.slice(0,2),ids.toReversed(),[...ids,'extra'],[ids[0],ids[0],ids[2]],order[(i+1)%3]]){
   const result=review(i,trial,i===1?'first':'unknown',correct[i],follow[i])
   assert.equal(result.text,'')
   assert.ok(result.hint)
  }
 }
})
test('Retain the observation times, uncertainty, owner and deadline in the handoff',()=>{
 const reports=order.map((ids,i)=>review(i,ids,i===1?'first':'unknown',correct[i],follow[i]).text)
 for(const [i,text] of reports.entries()){
  if(i===1)assert.match(text,/Onset verified at 12:04 UTC/)
  else assert.match(text,/Onset unknown/)
  assert.match(text,/duration unknown/)
  assert.match(text,/by \d\d:\d\d UTC/)
  assert.match(text,/Cause unverified/)
  assert.match(text,/simulation/i)
 }
 assert.match(reports[0],/11:59:35.*12:00.*12:02/s)
 assert.match(reports[1],/12:06.*server-17.*failed.*12:10.*server-17.*passed/s)
 assert.match(reports[2],/server-26.*passed.*server-17.*open/s)
})

test('A pass must follow the failure on the same tenant, worker, service and shift',async()=>{
 const {matchingRetest}=await import('../src/report.mjs')
 const [pass,,fail]=tickets[1].entries
 assert.equal(matchingRetest(fail,pass),true)
 for(const changed of [{tenant:'Cedar'},{worker:'server-26'},{service:'batch API'},{day:'Jan 5'},{time:'12:05'},{result:'failed'}]){
  assert.equal(matchingRetest(fail,{...pass,...changed}),false)
 }
})
