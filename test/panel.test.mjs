import test from 'node:test'
import assert from 'node:assert/strict'
import {cases,lookup,decide} from '../src/panel.mjs'

const answers=['sample','gap','failure','access']
const matching=c=>({device:'leaf-01',port:c.target,window:'ticket'})
test('A different interface, switch or time cannot satisfy the ticket',()=>{
 for(const [i,c] of cases.entries()){
  const scope=matching(c)
  for(const change of [{device:'leaf-02'},{port:'E1/7'},{window:'earlier'}]){
   for(const choice of answers)assert.equal(decide(i,{...scope,...change},true,true,choice).ok,false)
  }
  assert.equal(decide(i,scope,false,true,answers[i]).ok,false)
  assert.equal(decide(i,scope,true,false,answers[i]).ok,false)
  for(const a of [...answers,'dispatch',''])assert.equal(decide(i,scope,true,true,a).ok,a===answers[i])
 }
})
test('An empty chart can conceal an incorrect port or time',()=>{
 assert.equal(lookup(0,cases[0].start).status,'empty')
 assert.equal(lookup(0,matching(cases[0])).value,0)
 assert.equal(lookup(0,matching(cases[0])).time,'11:59:35')
 assert.equal(lookup(1,cases[1].start).status,'empty')
 assert.equal(lookup(1,matching(cases[1])).status,'empty')
 assert.equal(lookup(1,{...matching(cases[1]),port:'E1/7'}).value,42)
 assert.equal(lookup(2,matching(cases[2])).status,'error')
 assert.equal(lookup(3,matching(cases[3])).status,'denied')
 assert.equal(lookup(3,matching(cases[3]),true).value,0)
})
test('Results and recommendations preserve uncertainty',()=>{
 for(const [i,c] of cases.entries()){
  const outcome=decide(i,matching(c),true,true,answers[i])
  assert.ok(outcome.note.includes(c.target))
  assert.match(outcome.note,/service.*unverified/i)
  if(i===0)assert.match(outcome.note,/11:59:35/)
  if(i===1)assert.match(outcome.note,/unknown/)
 }
})
