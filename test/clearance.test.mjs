import {test} from 'node:test'
import assert from 'node:assert/strict'
import {noon, update, gaps, lostHours} from '../src/clearance.mjs'

test('eight green receipts can leave one host unverified',()=>{
  assert.deepEqual(noon.map(row=>row.host),[24,25,26,27,28,29,30,31])
  assert(noon.every(row=>row.result==='PASS'))
  assert.deepEqual(gaps(noon),[29])
  assert.equal(noon[5].receipt,noon[5].job-1)
})

test('a current pass on the same host clears the group, without reclaiming lost time',()=>{
  assert.deepEqual(update.filter(row=>row.host!==29),noon.filter(row=>row.host!==29))
  assert.deepEqual(gaps(update),[])
  assert.equal(lostHours(30),32)
  assert.equal(lostHours(0),0)
})

test('a missing, failed or mismatched receipt anywhere blocks the whole run',()=>{
  const [first,...others]=update
  for(const receipt of [null,others[0].job]){
    assert.deepEqual(gaps([{...first,receipt},...others]),[24])
  }
  assert.deepEqual(gaps([{...first,result:'FAIL'},...others]),[24])
  assert.deepEqual(gaps(others),[24])
  assert.deepEqual(gaps([others[0],...others]),[24,25])
})
