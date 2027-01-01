import {test} from 'node:test'
import assert from 'node:assert/strict'
import {histories, handoffHint} from '../src/start-time.mjs'

test('the same report arrival covers three different Hall 02 histories',()=>{
  assert.deepEqual(histories.map(({id,report})=>[id,report.ready_at,report.service_from,report.continuous_to,report.received_at]),[
    ['late','12:30','12:30',undefined,'12:30'],
    ['noon','12:00','12:00','12:30','12:30'],
    ['unknown','12:00',undefined,undefined,'12:30']
  ])
})

test('a supported start needs both the right time and customer evidence',()=>{
  for(const {id,report} of histories){
    for(const source of ['', 'ready','receipt','service','missing']){
      for(const decision of ['', 'late','noon','unknown']){
        const supported=source===(id==='unknown'?'missing':'service') && decision===id
        assert.equal(handoffHint(report,source,decision)==='',supported,[id,source,decision].join('/'))
      }
    }
  }
})

test('moving the report time alone cannot move service or fill missing evidence',()=>{
  for(const {id,report} of histories){
    const delayed={...report,received_at:'12:45'}
    assert.equal(handoffHint(delayed,id==='unknown'?'missing':'service',id),'')
    assert.match(handoffHint(delayed,'receipt',id),/received_at/)
    assert.match(handoffHint(delayed,'ready',id),/ready_at/)
  }
})
