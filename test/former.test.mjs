import test from 'node:test'
import assert from 'node:assert/strict'
import {example,sets,decision} from '../src/former.mjs'

test('Each set needs all three reports on independent versions of the move',()=>{
  assert.equal(decision(example),'recheck')
  assert.deepEqual(sets.map(set=>set.map(decision)),[
    ['escalate','pass','recheck'],['pass','recheck','escalate']
  ])
})

test('Only a matching denial explains a current timeout',()=>{
  const [exposed,pass,miss]=sets[0]
  assert.equal(decision({...miss,event:miss.request}),'pass')
  for(const change of [{event:'R1'},{request:' ',event:' '},{time:'12:11'},{time:'13:07'},{request:'',event:''},{decision:'allow'},{reply:undefined}]){
    assert.equal(decision({...pass,...change}),'recheck')
  }
  assert.equal(decision({...exposed,event:undefined,decision:undefined}),'escalate')
  for(const time of ['11:58','12:00','24:00','9:00',undefined,null]){
    for(const row of [exposed,pass])assert.equal(decision({...row,time}),'recheck')
  }
})
