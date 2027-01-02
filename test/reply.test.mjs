import test from 'node:test'
import assert from 'node:assert/strict'
import {checks,review} from '../src/reply.mjs'

const [ready]=checks

test('a fresh matching attempt answers only the readiness question',()=>{
  assert.deepEqual(checks.map(c=>review(c).call),['ready','timeout','repeat','repeat','repeat','repeat','repeat'])
  for(const time of ['12:10:00','12:10:10','12:10:30']){
    for(const [reply,call] of [['Kite ready','ready'],['timeout','timeout'],['unknown','repeat']])
      assert.equal(review({...ready,time,reply}).call,call)
  }
})

test('earlier, future and malformed times cannot settle the new request',()=>{
  for(const time of ['12:06:00','12:09:59','12:10:31','12:10:2','12:10:10Z',null,['12:10:10']])
    assert.equal(review({...ready,time}).call,'repeat')
})

test('verify the assignment, lease, request origin and full destination before using either outcome',()=>{
  assert.equal(review(null).call,'repeat')
  for(const reply of ['Kite ready','timeout']){
    const attempt={...ready,reply}
    for(const key of Object.keys(attempt))
      assert.equal(review({...attempt,[key]:undefined}).call,'repeat',key)
    for(const change of [
      {host:'04',sourceHost:'04',leaseHost:'04'}, {iface:'enp2s2'}, {leaseIface:'enp2s2'},
      {sourceIface:'enp2s2'}, {leaseHost:'04'}, {sourceHost:'04'}, {lease:'10.10.20.11'},
      {source:'10.10.20.11'}, {address:'10.10.20.11',lease:'10.10.20.11',source:'10.10.20.11'},
      {destination:'https://10.10.10.20:8443/health'}
    ]) assert.equal(review({...attempt,...change}).call,'repeat',JSON.stringify(change))
  }
})
