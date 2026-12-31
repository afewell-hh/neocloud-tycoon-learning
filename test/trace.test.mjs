import test from 'node:test'
import assert from 'node:assert/strict'
import {current,records,accepts} from '../src/trace.mjs'

test('Only the named read works, with optional extra spacing',()=>{
  for(const {command} of records){
    assert.ok(accepts('  '+command.replaceAll(' ','  '),command))
    for(const value of ['',command+' | more',command.replace('get','delete'),command.replace('17','04')+' extra'])
      assert.ok(!accepts(value,command))
  }
})

test('A stale link cannot pass even when it is up, nor can a future or unknown observation',()=>{
  for(const time of ['12:07:00','12:10:00'])assert.ok(current('2026-12-30T'+time+'Z'))
  for(const time of ['12:06:59','12:10:01','11:59:59','12:07:60'])assert.ok(!current('2026-12-30T'+time+'Z'))
  for(const value of [undefined,'','2026-12-29T12:09:00Z','bad'])assert.ok(!current(value))
})
