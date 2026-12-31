import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cases, assess} from '../src/readiness.mjs'

test('a fresh match permits only testing and any single failed check blocks it',()=>{
  const example=cases[0][0]
  assert.equal(assess(example).action,'test')
  for(const change of [{heartbeat:'10:05:59'},{heartbeat:'10:09:01'},{applied:40},{oper:'down'},{admin:'down'}]){
    assert.equal(assess({...example,...change}).action,'hold')
  }
  assert.equal(assess({...example,heartbeat:'10:06:00'}).action,'test')
})
test('each replay changes host and tests every reason to hold separately',()=>{
  const hosts=new Set()
  for(const set of cases){
    const failures=[]
    for(const ticket of set.slice(1)){
      assert.equal(hosts.has(ticket.host),false)
      hosts.add(ticket.host)
      const {fresh,matched,up,action}=assess(ticket)
      const failed=Object.entries({fresh,matched,up}).filter(([,ok])=>!ok)
      assert(failed.length<=1)
      assert.equal(action,failed.length?'hold':'test')
      failures.push(failed[0]?.[0]??'test')
    }
    assert.deepEqual(failures.sort(),['fresh','matched','test','up'])
  }
})
