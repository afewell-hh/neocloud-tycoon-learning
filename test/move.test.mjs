import test from 'node:test'
import assert from 'node:assert/strict'
import {report,shifts} from '../src/move.mjs'

test('Keep the current check and replace only the missing one',()=>{
  const [[worker,updated],[guest,matched]]=shifts
  assert.equal(report(worker),'worker')
  assert.equal(report(guest),'guest')
  assert.equal(report(updated),'pass')
  assert.equal(report(matched),'pass')
  assert.deepEqual(updated.guest,worker.guest)
  assert.deepEqual(matched.worker,guest.worker)
  assert.equal(report({...guest,guest:{...guest.guest,event:guest.guest.request}}),'pass')
})

test('A fresh time cannot turn the former client into the spare',()=>{
  const [[old,current]]=shifts
  for(const change of [{time:'11:58'}, {sourceHost:old.worker.sourceHost},
    {source:old.worker.source},{leaseHost:'04'},{lease:old.worker.source},{reply:'timeout'}]){
    assert.equal(report({...current,worker:{...current.worker,...change}}),'worker')
  }
  for(const change of [{time:'11:58'},{decision:'allow'},{event:'Q987'}]){
    assert.equal(report({...current,guest:{...current.guest,...change}}),'guest')
  }
})

test('The move exercise cannot offer a routine retest for guest access',()=>{
  for(const row of shifts.flat()){
    assert.throws(()=>report({...row,guest:{...row.guest,outside:'Kite ready'}}),/requires escalation/)
  }
})

test('Only a well-formed time after the noon move counts for either observation',()=>{
  const [,valid]=shifts[0]
  for(const role of ['worker','guest']){
    for(const time of [undefined,null,1201,'12:00','11:59','9:30','24:00','12:60','later']){
      assert.equal(report({...valid,[role]:{...valid[role],time}}),role)
    }
    assert.equal(report({...valid,[role]:{...valid[role],time:'12:01'}}),'pass')
  }
})
