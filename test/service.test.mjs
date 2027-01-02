import {test} from 'node:test'
import assert from 'node:assert/strict'
import {example,sets,assess} from '../src/service.mjs'

test('a reply requires the assigned host, current lease and observed client source',()=>{
  assert.deepEqual(assess(example),{worker:'verified',guest:'blocked',action:'pass'})
  for(const field of ['address','source','sourceHost','lease','leaseHost','host','reply']){
    assert.equal(assess({...example,[field]:null}).action,'hold',field)
  }
  assert.equal(assess({...example,source:'10.10.20.129'}).worker,'source')
})
test('a same-second denial of a different request leaves the guest result open',()=>{
  for(const change of [{event:'Q16'},{event:null},{decision:'allow'},{request:null,event:null}]){
    const result=assess({...example,...change})
    assert.equal(result.guest,'unknown')
    assert.equal(result.action,'hold')
  }
  assert.equal(assess({...example,outside:'Kite ready',source:null}).action,'escalate')
})
test('new hosts in each set include controls and independent reasons to hold',()=>{
  const hosts=new Set([example.host])
  for(const set of sets){
    assert.deepEqual(set.map(t=>Object.values(assess(t)).join('/')).sort(),[
      'lease/blocked/hold','source/blocked/hold','verified/blocked/pass','verified/exposed/escalate','verified/unknown/hold'
    ])
    for(const t of set){
      assert.ok(!hosts.has(t.host))
      hosts.add(t.host)
    }
  }
})

test('continued tickets refer to the same switch as in readiness',async()=>{
  const {cases}=await import('../src/readiness.mjs')
  const handovers=cases.flat()
  assert.equal(example.leaf,'leaf-02')
  for(const t of sets.flat()){
    const previous=handovers.find(row=>row.host===t.host)
    if(previous)assert.equal(t.leaf,previous.leaf)
  }
  assert.equal(sets[1].at(-1).leaf,'leaf-03')
})
